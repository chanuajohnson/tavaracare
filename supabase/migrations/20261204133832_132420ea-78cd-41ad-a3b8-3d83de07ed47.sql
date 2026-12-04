CREATE OR REPLACE FUNCTION public.get_match_chat_access(_other_id uuid)
RETURNS TABLE(allowed boolean, phone text, reason text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  me uuid := auth.uid();
  my_role text; other_role text;
  fam uuid; pro uuid; ok boolean;
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'not signed in'; END IF;
  SELECT role::text INTO my_role FROM profiles WHERE id = me;
  SELECT role::text INTO other_role FROM profiles WHERE id = _other_id;
  IF my_role = 'professional' AND other_role = 'family' THEN fam := _other_id; pro := me;
  ELSIF my_role = 'family' AND other_role = 'professional' THEN fam := me; pro := _other_id;
  ELSE RETURN QUERY SELECT false, NULL::text, 'not_a_match'; RETURN; END IF;

  ok := EXISTS (SELECT 1 FROM family_layer_access WHERE family_id = fam AND status = 'active')
     OR EXISTS (SELECT 1 FROM caregiver_open_profile WHERE professional_id = pro AND status = 'active');

  IF NOT ok THEN
    RETURN QUERY SELECT false, NULL::text,
      CASE WHEN my_role = 'professional' THEN 'family_no_access' ELSE 'caregiver_not_open' END;
    RETURN;
  END IF;
  RETURN QUERY SELECT true, (SELECT phone_number FROM profiles WHERE id = _other_id), 'open';
END $$;
REVOKE ALL ON FUNCTION public.get_match_chat_access(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_match_chat_access(uuid) TO authenticated;