CREATE OR REPLACE FUNCTION app_vetting_private.family_care_location(_family uuid) RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT CASE WHEN nullif(btrim(cn.care_location),'') IS NOT NULL THEN btrim(cn.care_location) ELSE coalesce(nullif(btrim(p.location),''),nullif(btrim(p.address),'')) END
 FROM public.profiles p LEFT JOIN public.care_needs_family cn ON cn.profile_id=p.id WHERE p.id=_family AND p.role='family' ORDER BY cn.updated_at DESC NULLS LAST LIMIT 1
$$;
REVOKE ALL ON FUNCTION app_vetting_private.family_care_location(uuid) FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION app_vetting_private.family_work_area(_family uuid) RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT public.work_area_key(coalesce((SELECT town FROM public.reel_town_region(app_vetting_private.family_care_location(_family))),app_vetting_private.family_care_location(_family)))
$$;
CREATE OR REPLACE FUNCTION public.get_family_care_area(_user_id uuid DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid:=auth.uid(); loc text; town text; reg text;
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Sign-in required'; END IF;
 IF _user_id IS NOT NULL AND _user_id<>uid THEN IF NOT public.has_role(uid,'admin') THEN RAISE EXCEPTION 'Admin access required'; END IF; uid:=_user_id; END IF;
 loc:=app_vetting_private.family_care_location(uid);
 SELECT t.town INTO town FROM public.reel_town_region(loc) t;
 reg:=public.tavara_region(coalesce(town,loc));
 RETURN jsonb_build_object('community',town,'region',reg,'area_key',app_vetting_private.family_work_area(uid),'needs_clarification',town IS NULL);
END $$;
REVOKE ALL ON FUNCTION public.get_family_care_area(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.get_family_care_area(uuid) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.get_family_match_outlook(_user_id uuid DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE me record; r text; town text; sched text[]; uid uuid;
BEGIN
 uid:=auth.uid(); IF uid IS NULL THEN RAISE EXCEPTION 'Sign-in required'; END IF;
 IF _user_id IS NOT NULL AND _user_id<>uid THEN IF NOT public.has_role(uid,'admin') THEN RAISE EXCEPTION 'Admin access required'; END IF; uid:=_user_id; END IF;
 SELECT * INTO me FROM public.profiles WHERE id=uid;
 IF NOT FOUND OR me.role::text<>'family' THEN RETURN NULL; END IF;
 SELECT t.town INTO town FROM public.reel_town_region(app_vetting_private.family_care_location(uid)) t;
 r:=public.tavara_region(coalesce(town,app_vetting_private.family_care_location(uid)));
 sched:=public.tavara_tokens(me.care_schedule::text);
 RETURN (WITH c AS (
 SELECT p.id, coalesce(public.tavara_region(p.location),public.tavara_region(p.address),public.tavara_region(p.preferred_work_locations)) reg,
 EXISTS(SELECT 1 FROM public.caregiver_work_areas w WHERE w.professional_id=p.id AND app_vetting_private.family_work_area(uid)=ANY(w.allowed_areas)) serves_town,
 public.tavara_tokens(coalesce(p.availability::text,'')||','||coalesce(p.care_schedule::text,'')) s
 FROM public.profiles p WHERE p.role='professional' AND p.available_for_matching IS TRUE AND coalesce(p.account_status,'active')='active' AND app_vetting_private.work_area_match_eligible(uid,p.id)
 ), a AS (SELECT * FROM c WHERE serves_town OR (r IS NOT NULL AND reg=r))
 SELECT jsonb_build_object('region',r,'community',town,'caregivers_total',(SELECT count(*) FROM c),'caregivers_in_area',(SELECT count(*) FROM a),'serves_community',(SELECT count(*) FROM a WHERE serves_town),
 'schedule_match',(SELECT count(*) FROM a WHERE 'any'=ANY(s) OR 'any'=ANY(sched) OR s&&sched),
 'screened',(SELECT count(*) FROM a WHERE (SELECT count(DISTINCT ss.session_type) FROM public.screening_sessions ss WHERE ss.professional_id=a.id AND ss.status='completed')>=6 AND (SELECT count(*) FROM public.professional_references pr WHERE pr.professional_id=a.id)>=2),
 'open_profile',(SELECT count(*) FROM a JOIN public.caregiver_open_profile o ON o.professional_id=a.id AND o.status='active')));
END $$;