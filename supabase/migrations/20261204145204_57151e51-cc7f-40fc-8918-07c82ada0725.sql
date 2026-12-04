CREATE TABLE public.caregiver_contact_trials (
 professional_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
 status text NOT NULL DEFAULT 'requested',
 requested_at timestamptz NOT NULL DEFAULT now(),
 approved_at timestamptz,
 expires_at timestamptz,
 approved_by uuid,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.caregiver_contact_trials TO authenticated;
GRANT ALL ON public.caregiver_contact_trials TO service_role;
ALTER TABLE public.caregiver_contact_trials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Caregivers and admins read trial status" ON public.caregiver_contact_trials FOR SELECT TO authenticated USING (professional_id=(select auth.uid()) OR (select public.has_role((select auth.uid()),'admin')));
CREATE TRIGGER caregiver_contact_trials_updated BEFORE UPDATE ON public.caregiver_contact_trials FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.request_my_contact_trial() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND role='professional') THEN RAISE EXCEPTION 'Caregiver sign-in required'; END IF;
 IF EXISTS(SELECT 1 FROM public.caregiver_open_profile WHERE professional_id=auth.uid() AND status='active') THEN RAISE EXCEPTION 'Your paid Open profile is already active'; END IF;
 INSERT INTO public.caregiver_contact_trials(professional_id) VALUES(auth.uid()) ON CONFLICT(professional_id) DO NOTHING;
END $$;
REVOKE ALL ON FUNCTION public.request_my_contact_trial() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.request_my_contact_trial() TO authenticated;

CREATE OR REPLACE FUNCTION public.review_contact_trial(_professional_id uuid, _approve boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT public.has_role(auth.uid(),'admin') OR auth.uid() IS NULL THEN RAISE EXCEPTION 'Admin approval required'; END IF;
 UPDATE public.caregiver_contact_trials SET status=CASE WHEN _approve THEN 'active' ELSE 'declined' END,
 approved_at=CASE WHEN _approve THEN now() ELSE NULL END,
 expires_at=CASE WHEN _approve THEN now()+interval '7 days' ELSE NULL END,
 approved_by=auth.uid()
 WHERE professional_id=_professional_id AND status='requested';
 IF NOT FOUND THEN RAISE EXCEPTION 'No pending trial request'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.review_contact_trial(uuid,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.review_contact_trial(uuid,boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_match_chat_access(_other_id uuid)
 RETURNS TABLE(allowed boolean, phone text, reason text)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE me uuid:=auth.uid(); my_role text; other_role text; fam uuid; pro uuid; ok boolean; trial_ok boolean;
BEGIN
 IF me IS NULL THEN RAISE EXCEPTION 'not signed in'; END IF;
 SELECT role::text INTO my_role FROM public.profiles WHERE id=me;
 SELECT role::text INTO other_role FROM public.profiles WHERE id=_other_id;
 IF my_role='professional' AND other_role='family' THEN fam:=_other_id; pro:=me;
 ELSIF my_role='family' AND other_role='professional' THEN fam:=me; pro:=_other_id;
 ELSE RETURN QUERY SELECT false,NULL::text,'not_a_match'; RETURN; END IF;
 ok:=EXISTS(SELECT 1 FROM public.family_layer_access WHERE family_id=fam AND status='active') OR EXISTS(SELECT 1 FROM public.caregiver_open_profile WHERE professional_id=pro AND status='active');
 trial_ok:=EXISTS(SELECT 1 FROM public.caregiver_contact_trials WHERE professional_id=pro AND status='active' AND approved_at<=now() AND expires_at>now())
 AND (EXISTS(SELECT 1 FROM public.profiles WHERE id=fam AND available_for_matching=true)
 OR EXISTS(SELECT 1 FROM public.automatic_assignments WHERE family_user_id=fam AND caregiver_id=pro AND is_active=true)
 OR EXISTS(SELECT 1 FROM public.care_team_members WHERE family_id=fam AND caregiver_id=pro AND status='active'));
 IF NOT (ok OR trial_ok) THEN RETURN QUERY SELECT false,NULL::text,CASE WHEN my_role='professional' THEN 'family_no_access' ELSE 'caregiver_not_open' END; RETURN; END IF;
 RETURN QUERY SELECT true,(SELECT phone_number FROM public.profiles WHERE id=_other_id),CASE WHEN ok THEN 'open' ELSE 'contact_trial' END;
END $$;
REVOKE ALL ON FUNCTION public.get_match_chat_access(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.get_match_chat_access(uuid) TO authenticated;