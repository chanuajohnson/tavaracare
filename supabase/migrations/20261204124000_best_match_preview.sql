-- Anonymous "best match" preview from the existing automatic matching system.
-- Returns no names, ids, contact details or free text: only area, care labels,
-- schedule tokens and the match score, so it is safe to show before payment.
CREATE OR REPLACE FUNCTION public.get_my_best_match_preview(_user_id uuid DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid; me record; m record;
BEGIN
  uid := CASE WHEN _user_id IS NOT NULL AND has_role(auth.uid(),'admin') THEN _user_id ELSE auth.uid() END;
  IF uid IS NULL THEN RETURN NULL; END IF;
  SELECT role::text AS role INTO me FROM profiles WHERE id = uid;
  IF NOT FOUND THEN RETURN NULL; END IF;
  IF me.role = 'professional' THEN
    SELECT aa.match_score, aa.shift_compatibility_score,
           coalesce(tavara_region(p.location), tavara_region(p.address)) AS region,
           p.care_types, p.special_needs, p.care_schedule,
           (SELECT count(*) FROM automatic_assignments x WHERE x.caregiver_id = uid AND x.is_active IS TRUE) AS total
      INTO m
      FROM automatic_assignments aa JOIN profiles p ON p.id = aa.family_user_id
     WHERE aa.caregiver_id = uid AND aa.is_active IS TRUE
     ORDER BY aa.match_score DESC NULLS LAST LIMIT 1;
    IF NOT FOUND THEN RETURN jsonb_build_object('kind','caregiver','total',0); END IF;
    RETURN jsonb_build_object('kind','caregiver','total',m.total,'score',round(m.match_score),
      'region',m.region,'care',to_jsonb(coalesce(m.care_types,'{}'::text[])),
      'needs',to_jsonb(coalesce(m.special_needs,'{}'::text[])),'schedule',tavara_tokens(m.care_schedule));
  ELSIF me.role = 'family' THEN
    SELECT aa.match_score,
           coalesce(tavara_region(p.location), tavara_region(p.address), tavara_region(p.preferred_work_locations::text)) AS region,
           p.professional_type, p.years_of_experience,
           EXISTS (SELECT 1 FROM caregiver_open_profile o WHERE o.professional_id = p.id AND o.status = 'active') AS open_profile,
           (SELECT count(*) FROM screening_sessions ss WHERE ss.professional_id = p.id AND ss.status = 'completed') AS sets_done,
           (SELECT count(*) FROM automatic_assignments x WHERE x.family_user_id = uid AND x.is_active IS TRUE) AS total
      INTO m
      FROM automatic_assignments aa JOIN profiles p ON p.id = aa.caregiver_id
     WHERE aa.family_user_id = uid AND aa.is_active IS TRUE
     ORDER BY aa.match_score DESC NULLS LAST LIMIT 1;
    IF NOT FOUND THEN RETURN jsonb_build_object('kind','family','total',0); END IF;
    RETURN jsonb_build_object('kind','family','total',m.total,'score',round(m.match_score),'region',m.region,
      'professional_type',m.professional_type,'experience',m.years_of_experience,
      'open_profile',m.open_profile,'screening_sets_done',m.sets_done);
  END IF;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.get_my_best_match_preview(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_my_best_match_preview(uuid) TO authenticated;
