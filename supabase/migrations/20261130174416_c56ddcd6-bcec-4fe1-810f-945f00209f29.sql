DROP FUNCTION IF EXISTS public.list_reel_caregiver_candidates();
CREATE FUNCTION public.list_reel_caregiver_candidates()
RETURNS TABLE(request_ref text, area text, care_type text, admin_name text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE r record; j jsonb;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Admin access required'; END IF;
  FOR r IN
    SELECT id, full_name FROM public.profiles
    WHERE role = 'professional' AND professional_consent_social = true AND available_for_matching = true
    ORDER BY full_name
  LOOP
    j := public.get_reel_safe_caregiver(public.ensure_reel_ref(r.id));
    request_ref := j->>'requestRef';
    area := j->>'area';
    care_type := COALESCE(j->'qualifications'->>0, j->'skills'->>0, 'Caregiver');
    admin_name := regexp_replace(trim(coalesce(r.full_name,'')), '\s+', ' ', 'g');
    RETURN NEXT;
  END LOOP;
END $$;
REVOKE ALL ON FUNCTION public.list_reel_caregiver_candidates() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.list_reel_caregiver_candidates() TO authenticated;