CREATE OR REPLACE FUNCTION public.list_reel_match_stories()
RETURNS TABLE(id uuid, milestone text, created_at timestamptz, family_ref text, caregiver_ref text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'admins only'; END IF;
  RETURN QUERY
  SELECT m.id, m.milestone, m.created_at,
    CASE WHEN a.role = 'family' THEN a.reel_ref ELSE b.reel_ref END,
    CASE WHEN a.role = 'family' THEN b.reel_ref ELSE a.reel_ref END
  FROM public.match_milestones m
  JOIN public.profiles a ON a.id = m.user_id
  JOIN public.profiles b ON b.id = m.other_id
  ORDER BY m.created_at DESC
  LIMIT 100;
END $$;
REVOKE EXECUTE ON FUNCTION public.list_reel_match_stories() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.list_reel_match_stories() TO authenticated;