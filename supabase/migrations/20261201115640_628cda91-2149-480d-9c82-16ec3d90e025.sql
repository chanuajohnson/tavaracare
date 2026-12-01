CREATE OR REPLACE FUNCTION public.get_reel_screening_sets(ref text)
RETURNS TABLE(set_title text, summary text, status text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE pid uuid; fname text; first text;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Admin access required'; END IF;
  SELECT id, trim(coalesce(full_name,'')) INTO pid, fname FROM profiles
   WHERE reel_ref = ref AND role = 'professional' AND professional_consent_social = true;
  IF pid IS NULL THEN RETURN; END IF;
  first := split_part(fname, ' ', 1);
  RETURN QUERY
  SELECT coalesce(t.title, 'Screening'),
         regexp_replace(
           regexp_replace(
             CASE WHEN fname <> '' THEN replace(coalesce(s.ai_summary,''), fname, 'This caregiver') ELSE coalesce(s.ai_summary,'') END,
             CASE WHEN first <> '' THEN '\m' || first || '\M' ELSE '$^' END, 'This caregiver', 'gi'),
           '\m(\d{2}) ?-?year-old\M', 'experienced', 'gi'),
         s.status
  FROM screening_sessions s
  LEFT JOIN screening_question_templates t ON t.id = s.template_id
  WHERE s.professional_id = pid AND s.status IN ('completed','reviewed') AND s.ai_summary IS NOT NULL
  ORDER BY s.created_at;
END $$;
REVOKE EXECUTE ON FUNCTION public.get_reel_screening_sets(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_reel_screening_sets(text) TO authenticated;