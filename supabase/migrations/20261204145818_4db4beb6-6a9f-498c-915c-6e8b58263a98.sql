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
 trial_ok:=my_role='professional' AND EXISTS(SELECT 1 FROM public.caregiver_contact_trials WHERE professional_id=pro AND status='active' AND approved_at<=now() AND expires_at>now())
 AND (EXISTS(SELECT 1 FROM public.profiles WHERE id=fam AND available_for_matching=true)
 OR EXISTS(SELECT 1 FROM public.automatic_assignments WHERE family_user_id=fam AND caregiver_id=pro AND is_active=true)
 OR EXISTS(SELECT 1 FROM public.care_team_members WHERE family_id=fam AND caregiver_id=pro AND status='active'));
 IF NOT (ok OR trial_ok) THEN RETURN QUERY SELECT false,NULL::text,CASE WHEN my_role='professional' THEN 'family_no_access' ELSE 'caregiver_not_open' END; RETURN; END IF;
 RETURN QUERY SELECT true,(SELECT phone_number FROM public.profiles WHERE id=_other_id),CASE WHEN ok THEN 'open' ELSE 'contact_trial' END;
END $$;
REVOKE ALL ON FUNCTION public.get_match_chat_access(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.get_match_chat_access(uuid) TO authenticated;