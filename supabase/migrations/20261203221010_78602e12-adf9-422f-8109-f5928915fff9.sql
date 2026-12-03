CREATE OR REPLACE FUNCTION public.ensure_my_screening_sessions()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid uuid := auth.uid();
  _name text;
  _base timestamptz;
  _n integer := 0;
  _t record;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not signed in'; END IF;
  SELECT full_name INTO _name FROM profiles WHERE id = _uid AND role = 'professional';
  IF NOT FOUND THEN RETURN 0; END IF;
  SELECT greatest(coalesce(max(created_at), now()), now()) INTO _base FROM screening_sessions WHERE professional_id = _uid;
  FOR _t IN
    SELECT t.id FROM screening_question_templates t
    WHERE t.is_active
      AND NOT EXISTS (SELECT 1 FROM screening_sessions s WHERE s.professional_id = _uid AND s.template_id = t.id)
    ORDER BY array_position(ARRAY[
      'c39d2ebf-1bb3-47d3-aea5-4dc3a346e0d5','0c99a87b-7da7-4e33-9a32-db1d8147a875','f192f7c5-c92a-45fd-a548-2557432f4c4c',
      '64dfe278-768c-445a-b11a-f68b03fd163c','f67e1190-8c60-4d81-8d2f-aa6493bedeb2','0cd6b05d-5c02-4ee2-84f6-c3a173f62fdb']::uuid[], t.id) NULLS LAST, t.created_at
  LOOP
    _n := _n + 1;
    INSERT INTO screening_sessions (template_id, professional_id, candidate_name, status, created_at)
    VALUES (_t.id, _uid, coalesce(nullif(_name,''), 'Caregiver'), 'pending', _base + make_interval(secs => _n));
  END LOOP;
  RETURN _n;
END $$;
REVOKE EXECUTE ON FUNCTION public.ensure_my_screening_sessions() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.ensure_my_screening_sessions() TO authenticated;