
CREATE OR REPLACE FUNCTION public.tavara_region(_t text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT CASE
    WHEN _t IS NULL OR btrim(_t) = '' THEN NULL
    WHEN lower(_t) ~ 'tobago|scarborough|crown point|plymouth' THEN 'Tobago'
    WHEN lower(_t) ~ 'sangre grande|valencia|toco|manzanilla|matura' THEN 'East Trinidad'
    WHEN lower(_t) ~ 'san fernando|palmiste|la brea|point fortin|siparia|princes town|penal|marabella|vistabella|gasparillo|fyzabad|debe|moruga|cedros' THEN 'South Trinidad'
    WHEN lower(_t) ~ 'chaguanas|couva|cunupia|freeport|claxton|california|point lisas|carapichaima|enterprise|longdenville' THEN 'Central Trinidad'
    WHEN lower(_t) ~ 'arima|maloney|d.?abadie|tunapuna|curepe|augustine|trincity|arouca|port of spain|diego mar|maraval|belmont|laventille|san juan|barataria|piarco|morvant|el dorado|tacarigua|st joseph|santa cruz|petit valley|carenage|chaguaramas|woodbrook|st james|belle aire|westmoorings|glencoe|marava' THEN 'East-West Corridor'
    ELSE NULL END
$$;

CREATE OR REPLACE FUNCTION public.tavara_tokens(_t text) RETURNS text[] LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT coalesce(array_agg(DISTINCT x) FILTER (WHERE x <> ''), '{}') FROM (
    SELECT CASE
      WHEN t ~ 'flex|live.?in|24|around|on.?demand' THEN 'any'
      WHEN t ~ 'personal|in.?home|bath' THEN 'personal'
      WHEN t ~ 'medic|nurs|wound' THEN 'medical'
      WHEN t ~ 'house|clean' THEN 'household'
      WHEN t ~ 'memory|dementia|cogniti|alzheim' THEN 'memory'
      WHEN t ~ 'mobil' THEN 'mobility'
      WHEN t ~ 'meal|cook' THEN 'meals'
      WHEN t ~ 'compan' THEN 'companion'
      WHEN t ~ 'transport' THEN 'transport'
      WHEN t ~ 'evening|night|6pm|5pm|4pm_' THEN 'evening'
      WHEN t ~ 'sat|sun|weekend' THEN 'weekend'
      WHEN t ~ 'mon|weekday' THEN 'weekday'
      ELSE '' END AS x
    FROM unnest(regexp_split_to_array(lower(coalesce(_t,'')), '[,{}"]+')) t
  ) s
$$;

CREATE OR REPLACE FUNCTION public.get_caregiver_match_outlook()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE me record; r text; sched text[]; care text[];
BEGIN
  SELECT * INTO me FROM profiles WHERE id = auth.uid();
  IF me IS NULL OR (me.role::text <> 'professional' AND NOT has_role(auth.uid(),'admin')) THEN RETURN NULL; END IF;
  r := coalesce(tavara_region(me.location), tavara_region(me.address), tavara_region(array_to_string(me.preferred_work_locations,',')));
  sched := tavara_tokens(coalesce(me.availability::text,'') || ',' || coalesce(me.care_schedule::text,''));
  care := tavara_tokens(coalesce(me.care_services::text,'') || ',' || coalesce(me.specialized_care::text,''));
  RETURN (
    WITH f AS (
      SELECT p.*, coalesce(tavara_region(p.location), tavara_region(p.address)) reg,
        tavara_tokens(p.care_schedule::text) s, tavara_tokens(coalesce(p.care_types::text,'') || ',' || coalesce(p.special_needs::text,'')) c
      FROM profiles p WHERE p.role::text = 'family' AND coalesce(p.account_status,'active') = 'active'
    ), a AS (SELECT * FROM f WHERE r IS NOT NULL AND reg = r)
    SELECT jsonb_build_object(
      'region', r,
      'families_total', (SELECT count(*) FROM f),
      'families_in_area', (SELECT count(*) FROM a),
      'schedule_match', (SELECT count(*) FROM a WHERE 'any' = ANY(s) OR 'any' = ANY(sched) OR s && sched),
      'care_match', (SELECT count(*) FROM a WHERE c && care),
      'paid_families', (SELECT count(DISTINCT l.family_id) FROM family_layer_access l WHERE l.status = 'active'))
  );
END $$;

CREATE OR REPLACE FUNCTION public.get_family_match_outlook()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE me record; r text; sched text[];
BEGIN
  SELECT * INTO me FROM profiles WHERE id = auth.uid();
  IF me IS NULL OR (me.role::text <> 'family' AND NOT has_role(auth.uid(),'admin')) THEN RETURN NULL; END IF;
  r := coalesce(tavara_region(me.location), tavara_region(me.address));
  sched := tavara_tokens(me.care_schedule::text);
  RETURN (
    WITH c AS (
      SELECT p.id, coalesce(tavara_region(p.location), tavara_region(p.address), tavara_region(array_to_string(p.preferred_work_locations,','))) reg,
        tavara_tokens(coalesce(p.availability::text,'') || ',' || coalesce(p.care_schedule::text,'')) s
      FROM profiles p WHERE p.role::text = 'professional' AND p.available_for_matching IS TRUE AND coalesce(p.account_status,'active') = 'active'
    ), a AS (SELECT * FROM c WHERE r IS NOT NULL AND reg = r)
    SELECT jsonb_build_object(
      'region', r,
      'caregivers_total', (SELECT count(*) FROM c),
      'caregivers_in_area', (SELECT count(*) FROM a),
      'schedule_match', (SELECT count(*) FROM a WHERE 'any' = ANY(s) OR 'any' = ANY(sched) OR s && sched),
      'screened', (SELECT count(*) FROM c WHERE EXISTS (SELECT 1 FROM screening_sessions ss WHERE ss.professional_id = c.id AND ss.status = 'completed')
                     AND (SELECT count(*) FROM professional_references pr WHERE pr.professional_id = c.id) >= 2),
      'open_profile', (SELECT count(*) FROM c JOIN caregiver_open_profile o ON o.professional_id = c.id AND o.status = 'active'))
  );
END $$;

REVOKE EXECUTE ON FUNCTION public.get_caregiver_match_outlook() FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.get_family_match_outlook() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_caregiver_match_outlook(), public.get_family_match_outlook() TO authenticated, service_role;
