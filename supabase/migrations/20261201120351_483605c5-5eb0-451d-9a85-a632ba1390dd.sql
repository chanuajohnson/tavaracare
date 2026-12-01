CREATE OR REPLACE FUNCTION public.get_reel_growth_stats()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE out jsonb;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Admin access required'; END IF;
  SELECT jsonb_build_object(
    'counts', (SELECT jsonb_object_agg(role, n) FROM (SELECT role::text, count(*) n FROM profiles WHERE role IN ('family','professional','community') GROUP BY role) x),
    'regions', (SELECT coalesce(jsonb_agg(jsonb_build_object('region', region, 'n', n) ORDER BY n DESC), '[]'::jsonb) FROM (
        SELECT (SELECT region FROM reel_town_region(p.address)) region, count(*) n
        FROM profiles p WHERE role IN ('family','professional')
        GROUP BY 1) r WHERE region IS NOT NULL AND region <> 'Trinidad & Tobago'),
    'needs', (SELECT coalesce(jsonb_agg(jsonb_build_object('need', c, 'n', n) ORDER BY n DESC), '[]'::jsonb) FROM (
        SELECT c, count(*) n FROM profiles p, unnest(coalesce(p.care_types,'{}')) c
        WHERE role = 'family' AND c ~ '^[a-z_]+$' GROUP BY c ORDER BY 2 DESC LIMIT 6) k)
  ) INTO out;
  RETURN out;
END $$;
REVOKE EXECUTE ON FUNCTION public.get_reel_growth_stats() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_reel_growth_stats() TO authenticated;