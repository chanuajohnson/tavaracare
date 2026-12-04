DO $$ DECLARE def text; BEGIN
 SELECT pg_get_functiondef('public.create_unified_assignment(uuid,uuid,text,numeric,text,text,uuid)'::regprocedure) INTO def;
 IF position('work_area_match_eligible' IN def)=0 THEN
  def:=replace(def,'BEGIN','BEGIN
  IF assignment_type_param <> ''care_team'' AND NOT app_vetting_private.work_area_match_eligible(target_family_user_id,target_caregiver_id) THEN RAISE EXCEPTION ''Outside caregiver selected work areas''; END IF;'); EXECUTE def;
 END IF;
 SELECT pg_get_functiondef('public.get_caregiver_match_outlook(uuid)'::regprocedure) INTO def;
 def:=replace(def,'FROM profiles p WHERE p.role::text = ''family'' AND coalesce(p.account_status,''active'') = ''active''','FROM profiles p WHERE p.role::text = ''family'' AND coalesce(p.account_status,''active'') = ''active'' AND app_vetting_private.work_area_match_eligible(p.id,uid)');
 def:=replace(def,'a AS (SELECT * FROM f WHERE r IS NOT NULL AND reg = r)','a AS (SELECT * FROM f WHERE (r IS NOT NULL AND reg = r) OR EXISTS(SELECT 1 FROM caregiver_work_areas w WHERE w.professional_id=uid AND w.allowed_areas IS NOT NULL))');
 def:=replace(def,'''region'', r,','''region'', CASE WHEN EXISTS(SELECT 1 FROM caregiver_work_areas w WHERE w.professional_id=uid AND w.allowed_areas IS NOT NULL) THEN ''your selected work areas'' ELSE r END,');
 def:=replace(def,'WHERE l.status = ''active''','WHERE l.status = ''active'' AND app_vetting_private.work_area_match_eligible(l.family_id,uid)'); EXECUTE def;
 SELECT pg_get_functiondef('public.get_family_match_outlook(uuid)'::regprocedure) INTO def;
 def:=replace(def,'FROM profiles p WHERE p.role::text = ''professional'' AND p.available_for_matching IS TRUE AND coalesce(p.account_status,''active'') = ''active''','FROM profiles p WHERE p.role::text = ''professional'' AND p.available_for_matching IS TRUE AND coalesce(p.account_status,''active'') = ''active'' AND app_vetting_private.work_area_match_eligible(uid,p.id)');
 def:=replace(def,'SELECT p.id, coalesce','SELECT p.id, EXISTS(SELECT 1 FROM caregiver_work_areas w WHERE w.professional_id=p.id AND w.allowed_areas IS NOT NULL) exact_areas, coalesce');
 def:=replace(def,'a AS (SELECT * FROM c WHERE r IS NOT NULL AND reg = r)','a AS (SELECT * FROM c WHERE (r IS NOT NULL AND reg = r) OR exact_areas)'); EXECUTE def;
END $$;
CREATE OR REPLACE FUNCTION public.work_area_key(_area text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path=public AS $$
 SELECT nullif(trim(both '_' FROM regexp_replace(lower(translate(regexp_replace(split_part(coalesce(_area,''),' - ',CASE WHEN position(' - ' IN coalesce(_area,''))>0 THEN 2 ELSE 1 END),'[''’.]','','g'),'àáâäèéêëìíîïòóôöùúûüÀÁÂÄÈÉÊËÌÍÎÏÒÓÔÖÙÚÛÜ','aaaaeeeeiiiioooouuuuAAAAEEEEIIIIOOOOUUUU')),'[^a-z0-9]+','_','g')),'')
$$;