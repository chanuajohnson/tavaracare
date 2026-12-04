CREATE OR REPLACE FUNCTION public.get_public_family_profiles()
 RETURNS TABLE(id uuid, full_name text, location text, care_types text[], care_urgency public.care_urgency, care_schedule text, diagnosed_conditions text, chronic_illness_type text)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
 SELECT p.id, p.full_name,
 COALESCE(NULLIF(btrim(p.location), ''),
 (SELECT NULLIF(trim(parts[array_length(parts, 1)]), '') FROM (SELECT string_to_array(cn.care_location, ',') AS parts) sub),
 (SELECT COALESCE(town, NULLIF(region, 'Trinidad & Tobago')) FROM public.reel_town_region(p.address)),
 'Trinidad & Tobago') AS location,
 p.care_types, p.care_urgency, p.care_schedule, cn.diagnosed_conditions, cn.chronic_illness_type
 FROM public.profiles p LEFT JOIN public.care_needs_family cn ON cn.profile_id=p.id
 WHERE p.role='family' AND p.available_for_matching=true
 ORDER BY p.updated_at DESC;
$function$;