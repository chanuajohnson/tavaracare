CREATE TABLE public.family_contact_trials (
 family_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
 status text NOT NULL DEFAULT 'requested', requested_at timestamptz NOT NULL DEFAULT now(),
 approved_at timestamptz, expires_at timestamptz, approved_by uuid,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.family_contact_trials FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.family_contact_trials TO authenticated;
GRANT ALL ON public.family_contact_trials TO service_role;
ALTER TABLE public.family_contact_trials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Families and admins read trial status" ON public.family_contact_trials FOR SELECT TO authenticated USING (family_id=(select auth.uid()) OR (select public.has_role((select auth.uid()),'admin')));
CREATE TRIGGER family_contact_trials_updated BEFORE UPDATE ON public.family_contact_trials FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE FUNCTION app_vetting_private.request_my_family_contact_trial() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND role='family') THEN RAISE EXCEPTION 'Family sign-in required'; END IF;
 IF EXISTS(SELECT 1 FROM public.family_layer_access WHERE family_id=auth.uid() AND status='active') THEN RAISE EXCEPTION 'Your paid family access is already active'; END IF;
 INSERT INTO public.family_contact_trials(family_id) VALUES(auth.uid()) ON CONFLICT(family_id) DO NOTHING;
END $$;
CREATE FUNCTION app_vetting_private.review_family_contact_trial(_family_id uuid,_approve boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Admin approval required'; END IF;
 UPDATE public.family_contact_trials SET status=CASE WHEN _approve THEN 'active' ELSE 'declined' END, approved_at=CASE WHEN _approve THEN now() ELSE NULL END, expires_at=CASE WHEN _approve THEN now()+interval '7 days' ELSE NULL END, approved_by=auth.uid() WHERE family_id=_family_id AND status='requested';
 IF NOT FOUND THEN RAISE EXCEPTION 'No pending trial request'; END IF;
END $$;
CREATE FUNCTION app_vetting_private.admin_start_contact_trial(_user_id uuid,_kind text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Admin approval required'; END IF;
 IF _kind NOT IN ('professional','family') OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=_user_id AND role::text=_kind) THEN RAISE EXCEPTION 'Choose a family or caregiver'; END IF;
 IF _kind='professional' THEN
  IF EXISTS(SELECT 1 FROM public.caregiver_open_profile WHERE professional_id=_user_id AND status='active') THEN RAISE EXCEPTION 'Paid contact access is already active'; END IF;
  INSERT INTO public.caregiver_contact_trials(professional_id,status,approved_at,expires_at,approved_by) VALUES(_user_id,'active',now(),now()+interval '7 days',auth.uid())
  ON CONFLICT(professional_id) DO UPDATE SET status='active',approved_at=now(),expires_at=now()+interval '7 days',approved_by=auth.uid() WHERE caregiver_contact_trials.status='requested';
 ELSE
  IF EXISTS(SELECT 1 FROM public.family_layer_access WHERE family_id=_user_id AND status='active') THEN RAISE EXCEPTION 'Paid contact access is already active'; END IF;
  INSERT INTO public.family_contact_trials(family_id,status,approved_at,expires_at,approved_by) VALUES(_user_id,'active',now(),now()+interval '7 days',auth.uid())
  ON CONFLICT(family_id) DO UPDATE SET status='active',approved_at=now(),expires_at=now()+interval '7 days',approved_by=auth.uid() WHERE family_contact_trials.status='requested';
 END IF;
 IF NOT FOUND THEN RAISE EXCEPTION 'This one-time trial has already been used or reviewed'; END IF;
END $$;
CREATE FUNCTION public.request_my_family_contact_trial() RETURNS void LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT app_vetting_private.request_my_family_contact_trial(); $$;
CREATE FUNCTION public.review_family_contact_trial(_family_id uuid,_approve boolean) RETURNS void LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT app_vetting_private.review_family_contact_trial(_family_id,_approve); $$;
CREATE FUNCTION public.admin_start_contact_trial(_user_id uuid,_kind text) RETURNS void LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT app_vetting_private.admin_start_contact_trial(_user_id,_kind); $$;
REVOKE ALL ON FUNCTION app_vetting_private.request_my_family_contact_trial(),app_vetting_private.review_family_contact_trial(uuid,boolean),app_vetting_private.admin_start_contact_trial(uuid,text),public.request_my_family_contact_trial(),public.review_family_contact_trial(uuid,boolean),public.admin_start_contact_trial(uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION app_vetting_private.request_my_family_contact_trial(),app_vetting_private.review_family_contact_trial(uuid,boolean),app_vetting_private.admin_start_contact_trial(uuid,text),public.request_my_family_contact_trial(),public.review_family_contact_trial(uuid,boolean),public.admin_start_contact_trial(uuid,text) TO authenticated;
CREATE OR REPLACE FUNCTION public.get_match_chat_access(_other_id uuid)
 RETURNS TABLE(allowed boolean, phone text, reason text) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE me uuid:=auth.uid(); my_role text; other_role text; fam uuid; pro uuid; ok boolean; trial_ok boolean;
BEGIN
 IF me IS NULL THEN RAISE EXCEPTION 'not signed in'; END IF;
 SELECT role::text INTO my_role FROM public.profiles WHERE id=me;
 SELECT role::text INTO other_role FROM public.profiles WHERE id=_other_id;
 IF my_role='professional' AND other_role='family' THEN fam:=_other_id; pro:=me;
 ELSIF my_role='family' AND other_role='professional' THEN fam:=me; pro:=_other_id;
 ELSE RETURN QUERY SELECT false,NULL::text,'not_a_match'; RETURN; END IF;
 ok:=EXISTS(SELECT 1 FROM public.family_layer_access WHERE family_id=fam AND status='active') OR EXISTS(SELECT 1 FROM public.caregiver_open_profile WHERE professional_id=pro AND status='active');
 trial_ok:=(my_role='professional' AND EXISTS(SELECT 1 FROM public.caregiver_contact_trials WHERE professional_id=pro AND status='active' AND approved_at<=now() AND expires_at>now())
 AND (EXISTS(SELECT 1 FROM public.profiles WHERE id=fam AND available_for_matching=true) OR EXISTS(SELECT 1 FROM public.automatic_assignments WHERE family_user_id=fam AND caregiver_id=pro AND is_active=true) OR EXISTS(SELECT 1 FROM public.care_team_members WHERE family_id=fam AND caregiver_id=pro AND status='active')))
 OR (my_role='family' AND EXISTS(SELECT 1 FROM public.family_contact_trials WHERE family_id=fam AND status='active' AND approved_at<=now() AND expires_at>now())
 AND (EXISTS(SELECT 1 FROM public.profiles WHERE id=pro AND available_for_matching=true) OR EXISTS(SELECT 1 FROM public.automatic_assignments WHERE family_user_id=fam AND caregiver_id=pro AND is_active=true) OR EXISTS(SELECT 1 FROM public.care_team_members WHERE family_id=fam AND caregiver_id=pro AND status='active')));
 IF NOT (ok OR trial_ok) THEN RETURN QUERY SELECT false,NULL::text,CASE WHEN my_role='professional' THEN 'family_no_access' ELSE 'caregiver_not_open' END; RETURN; END IF;
 RETURN QUERY SELECT true,(SELECT phone_number FROM public.profiles WHERE id=_other_id),CASE WHEN ok THEN 'open' ELSE 'contact_trial' END;
END $$;
REVOKE ALL ON FUNCTION public.get_match_chat_access(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.get_match_chat_access(uuid) TO authenticated;