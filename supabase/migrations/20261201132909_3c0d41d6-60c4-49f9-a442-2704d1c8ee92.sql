CREATE OR REPLACE FUNCTION public.family_caregiver_access(p_caregiver uuid)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE
    WHEN auth.uid() IS NULL THEN 'locked'
    WHEN public.has_role(auth.uid(),'admin') THEN 'admin'
    WHEN NOT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'family') THEN 'locked'
    WHEN EXISTS (SELECT 1 FROM family_layer_access WHERE family_id = auth.uid() AND status = 'active') THEN 'family_paid'
    WHEN EXISTS (SELECT 1 FROM caregiver_open_profile WHERE professional_id = p_caregiver AND status = 'active') THEN 'open_profile'
    ELSE 'locked' END
$$;
REVOKE EXECUTE ON FUNCTION public.family_caregiver_access(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.family_caregiver_access(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_caregiver_vetting_details(p_caregiver uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v_access text := public.family_caregiver_access(p_caregiver);
BEGIN
  IF v_access = 'locked' THEN RETURN jsonb_build_object('access','locked'); END IF;
  RETURN jsonb_build_object(
    'access', v_access,
    'phone', (SELECT phone_number FROM profiles WHERE id = p_caregiver AND role = 'professional'),
    'documents', COALESCE((SELECT jsonb_agg(jsonb_build_object('document_type',document_type,'file_name',file_name,'file_path',file_path,'created_at',created_at) ORDER BY created_at DESC)
       FROM professional_documents WHERE user_id = p_caregiver), '[]'::jsonb));
END $$;
REVOKE EXECUTE ON FUNCTION public.get_caregiver_vetting_details(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_caregiver_vetting_details(uuid) TO authenticated;

CREATE POLICY "Unlocked families view caregiver documents" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'professional-documents'
  AND (storage.foldername(name))[2] ~ '^[0-9a-f-]{36}$'
  AND public.family_caregiver_access(((storage.foldername(name))[2])::uuid) IN ('family_paid','open_profile'));