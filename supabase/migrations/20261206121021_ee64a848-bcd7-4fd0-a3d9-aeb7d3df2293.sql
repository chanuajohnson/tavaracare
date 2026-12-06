ALTER FUNCTION public.get_family_care_area(uuid) SET SCHEMA app_vetting_private;
CREATE FUNCTION public.get_family_care_area(_user_id uuid DEFAULT NULL) RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public AS $$ SELECT app_vetting_private.get_family_care_area(_user_id); $$;
REVOKE ALL ON FUNCTION public.get_family_care_area(uuid),app_vetting_private.get_family_care_area(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.get_family_care_area(uuid),app_vetting_private.get_family_care_area(uuid) TO authenticated,service_role;