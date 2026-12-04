CREATE TABLE public.caregiver_work_areas (
 professional_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
 allowed_areas text[], excluded_areas text[] NOT NULL DEFAULT '{}',
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.caregiver_work_areas FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT,UPDATE ON public.caregiver_work_areas TO authenticated;
GRANT ALL ON public.caregiver_work_areas TO service_role;
ALTER TABLE public.caregiver_work_areas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Caregivers and admins read work areas" ON public.caregiver_work_areas FOR SELECT TO authenticated USING(professional_id=(select auth.uid()) OR (select public.has_role((select auth.uid()),'admin')));
CREATE POLICY "Caregivers insert own work areas" ON public.caregiver_work_areas FOR INSERT TO authenticated WITH CHECK(professional_id=(select auth.uid()) AND EXISTS(SELECT 1 FROM public.profiles WHERE id=(select auth.uid()) AND role='professional'));
CREATE POLICY "Caregivers update own work areas" ON public.caregiver_work_areas FOR UPDATE TO authenticated USING(professional_id=(select auth.uid())) WITH CHECK(professional_id=(select auth.uid()));
CREATE TRIGGER caregiver_work_areas_updated BEFORE UPDATE ON public.caregiver_work_areas FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE FUNCTION public.work_area_key(_area text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path=public AS $$
 SELECT nullif(trim(both '_' FROM regexp_replace(lower(regexp_replace(split_part(coalesce(_area,''),' - ',CASE WHEN position(' - ' IN coalesce(_area,''))>0 THEN 2 ELSE 1 END),'[''’.]','','g')),'[^a-z0-9]+','_','g')),'')
$$;
CREATE FUNCTION public.work_area_allowed(_area text,_allowed text[],_excluded text[]) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path=public AS $$
 SELECT CASE WHEN _area IS NULL OR _area IN ('trinidad_tobago','trinidad_and_tobago','trinidad','tobago','east_west_corridor','north','south','central','east','west') THEN _allowed IS NULL AND cardinality(coalesce(_excluded,'{}'))=0
 ELSE NOT (_area=ANY(coalesce(_excluded,'{}'))) AND (_allowed IS NULL OR _area=ANY(_allowed)) END
$$;
CREATE FUNCTION app_vetting_private.family_work_area(_family uuid) RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT public.work_area_key(CASE WHEN lower(coalesce(p.address,'')) LIKE '%maloney%' THEN 'Maloney' ELSE coalesce(nullif(trim(p.location),''),(SELECT nullif(trim(parts[array_length(parts,1)]),'') FROM (SELECT string_to_array(cn.care_location,',') AS parts) sub),(SELECT town FROM public.reel_town_region(p.address))) END)
 FROM public.profiles p LEFT JOIN public.care_needs_family cn ON cn.profile_id=p.id WHERE p.id=_family AND p.role='family' LIMIT 1
$$;
CREATE FUNCTION app_vetting_private.work_area_match_eligible(_family uuid,_professional uuid) RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE pref record;
BEGIN
 IF EXISTS(SELECT 1 FROM public.care_team_members WHERE family_id=_family AND caregiver_id=_professional AND status='active') THEN RETURN true; END IF;
 SELECT * INTO pref FROM public.caregiver_work_areas WHERE professional_id=_professional;
 IF NOT FOUND THEN RETURN true; END IF;
 RETURN public.work_area_allowed(app_vetting_private.family_work_area(_family),pref.allowed_areas,pref.excluded_areas);
END $$;
REVOKE ALL ON FUNCTION app_vetting_private.family_work_area(uuid),app_vetting_private.work_area_match_eligible(uuid,uuid) FROM PUBLIC,anon,authenticated;
CREATE FUNCTION app_vetting_private.get_work_area_match_eligibility(_other_ids uuid[],_viewer_id uuid DEFAULT NULL) RETURNS TABLE(other_id uuid,eligible boolean) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE me uuid:=auth.uid(); kind text;
BEGIN
 IF me IS NULL THEN RAISE EXCEPTION 'Sign-in required'; END IF;
 IF _viewer_id IS NOT NULL AND _viewer_id<>me THEN IF NOT public.has_role(me,'admin') THEN RAISE EXCEPTION 'Admin access required'; END IF; me:=_viewer_id; END IF;
 SELECT role::text INTO kind FROM public.profiles WHERE id=me;
 IF kind='professional' THEN RETURN QUERY SELECT p.id,app_vetting_private.work_area_match_eligible(p.id,me) FROM public.profiles p WHERE p.id=ANY(_other_ids) AND p.role='family';
 ELSIF kind='family' THEN RETURN QUERY SELECT p.id,app_vetting_private.work_area_match_eligible(me,p.id) FROM public.profiles p WHERE p.id=ANY(_other_ids) AND p.role='professional'; END IF;
END $$;
CREATE FUNCTION public.get_work_area_match_eligibility(_other_ids uuid[],_viewer_id uuid DEFAULT NULL) RETURNS TABLE(other_id uuid,eligible boolean) LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT * FROM app_vetting_private.get_work_area_match_eligibility(_other_ids,_viewer_id); $$;
REVOKE ALL ON FUNCTION public.get_work_area_match_eligibility(uuid[],uuid),app_vetting_private.get_work_area_match_eligibility(uuid[],uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.get_work_area_match_eligibility(uuid[],uuid),app_vetting_private.get_work_area_match_eligibility(uuid[],uuid) TO authenticated;
DO $$ DECLARE def text; BEGIN
 SELECT pg_get_functiondef('public.calculate_unified_match_score(uuid,uuid)'::regprocedure) INTO def;
 IF position('work_area_match_eligible' IN def)=0 THEN
 def:=replace(def,'BEGIN','BEGIN
  IF NOT app_vetting_private.work_area_match_eligible(target_family_user_id,target_caregiver_id) THEN
    RETURN jsonb_build_object(''overall_score'',0,''location_score'',0,''eligible'',false,''match_explanation'',''Outside caregiver selected work areas'');
  END IF;'); EXECUTE def; END IF;
 SELECT pg_get_functiondef('public.create_automatic_assignment(uuid,uuid,numeric,numeric,text,text)'::regprocedure) INTO def;
 IF position('work_area_match_eligible' IN def)=0 THEN
 def:=replace(def,'BEGIN','BEGIN
  IF NOT app_vetting_private.work_area_match_eligible(target_family_user_id,target_caregiver_id) THEN RETURN NULL; END IF;'); EXECUTE def; END IF;
 SELECT pg_get_functiondef('public.get_my_best_match_preview(uuid)'::regprocedure) INTO def;
 def:=replace(def,'WHERE aa.caregiver_id = uid AND aa.is_active IS TRUE','WHERE aa.caregiver_id = uid AND aa.is_active IS TRUE AND app_vetting_private.work_area_match_eligible(aa.family_user_id,aa.caregiver_id)');
 def:=replace(def,'WHERE aa.family_user_id = uid AND aa.is_active IS TRUE','WHERE aa.family_user_id = uid AND aa.is_active IS TRUE AND app_vetting_private.work_area_match_eligible(aa.family_user_id,aa.caregiver_id)');
 def:=replace(def,'x.caregiver_id = uid AND x.is_active IS TRUE','x.caregiver_id = uid AND x.is_active IS TRUE AND app_vetting_private.work_area_match_eligible(x.family_user_id,x.caregiver_id)');
 def:=replace(def,'x.family_user_id = uid AND x.is_active IS TRUE','x.family_user_id = uid AND x.is_active IS TRUE AND app_vetting_private.work_area_match_eligible(x.family_user_id,x.caregiver_id)');
 EXECUTE def;
END $$;