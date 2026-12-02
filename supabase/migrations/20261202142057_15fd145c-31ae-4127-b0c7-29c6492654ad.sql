CREATE OR REPLACE FUNCTION public.get_caregiver_match_outlook(_user_id uuid DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE me record; r text; sched text[]; care text[]; uid uuid;
BEGIN
  uid := CASE WHEN _user_id IS NOT NULL AND has_role(auth.uid(),'admin') THEN _user_id ELSE auth.uid() END;
  SELECT * INTO me FROM profiles WHERE id = uid;
  IF NOT FOUND OR (me.role::text <> 'professional' AND NOT has_role(auth.uid(),'admin')) THEN RETURN NULL; END IF;
  r := coalesce(tavara_region(me.location), tavara_region(me.address), tavara_region(array_to_string(me.preferred_work_locations,',')));
  sched := tavara_tokens(coalesce(me.availability::text,'') || ',' || coalesce(me.care_schedule::text,''));
  care := tavara_tokens(coalesce(me.care_services::text,'') || ',' || coalesce(me.specialized_care::text,''));
  RETURN (
    WITH f AS (
      SELECT coalesce(tavara_region(p.location), tavara_region(p.address)) reg,
        tavara_tokens(p.care_schedule::text) s, tavara_tokens(coalesce(p.care_types::text,'') || ',' || coalesce(p.special_needs::text,'')) c
      FROM profiles p WHERE p.role::text = 'family' AND coalesce(p.account_status,'active') = 'active'
    ), a AS (SELECT * FROM f WHERE r IS NOT NULL AND reg = r)
    SELECT jsonb_build_object('region', r,
      'families_total', (SELECT count(*) FROM f),
      'families_in_area', (SELECT count(*) FROM a),
      'schedule_match', (SELECT count(*) FROM a WHERE 'any' = ANY(s) OR 'any' = ANY(sched) OR s && sched),
      'care_match', (SELECT count(*) FROM a WHERE c && care),
      'paid_families', (SELECT count(DISTINCT l.family_id) FROM family_layer_access l WHERE l.status = 'active')));
END $$;

CREATE OR REPLACE FUNCTION public.get_family_match_outlook(_user_id uuid DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE me record; r text; sched text[]; uid uuid;
BEGIN
  uid := CASE WHEN _user_id IS NOT NULL AND has_role(auth.uid(),'admin') THEN _user_id ELSE auth.uid() END;
  SELECT * INTO me FROM profiles WHERE id = uid;
  IF NOT FOUND OR (me.role::text <> 'family' AND NOT has_role(auth.uid(),'admin')) THEN RETURN NULL; END IF;
  r := coalesce(tavara_region(me.location), tavara_region(me.address));
  sched := tavara_tokens(me.care_schedule::text);
  RETURN (
    WITH c AS (
      SELECT p.id, coalesce(tavara_region(p.location), tavara_region(p.address), tavara_region(array_to_string(p.preferred_work_locations,','))) reg,
        tavara_tokens(coalesce(p.availability::text,'') || ',' || coalesce(p.care_schedule::text,'')) s
      FROM profiles p WHERE p.role::text = 'professional' AND p.available_for_matching IS TRUE AND coalesce(p.account_status,'active') = 'active'
    ), a AS (SELECT * FROM c WHERE r IS NOT NULL AND reg = r)
    SELECT jsonb_build_object('region', r,
      'caregivers_total', (SELECT count(*) FROM c),
      'caregivers_in_area', (SELECT count(*) FROM a),
      'schedule_match', (SELECT count(*) FROM a WHERE 'any' = ANY(s) OR 'any' = ANY(sched) OR s && sched),
      'screened', (SELECT count(*) FROM c WHERE EXISTS (SELECT 1 FROM screening_sessions ss WHERE ss.professional_id = c.id AND ss.status = 'completed')
                     AND (SELECT count(*) FROM professional_references pr WHERE pr.professional_id = c.id) >= 2),
      'open_profile', (SELECT count(*) FROM c JOIN caregiver_open_profile o ON o.professional_id = c.id AND o.status = 'active')));
END $$;

DROP FUNCTION IF EXISTS public.get_caregiver_match_outlook();
DROP FUNCTION IF EXISTS public.get_family_match_outlook();
REVOKE EXECUTE ON FUNCTION public.get_caregiver_match_outlook(uuid), public.get_family_match_outlook(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_caregiver_match_outlook(uuid), public.get_family_match_outlook(uuid) TO authenticated, service_role;