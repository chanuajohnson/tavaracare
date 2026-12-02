CREATE OR REPLACE FUNCTION app_vetting_private.caregiver_materials_released(p_caregiver uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT COALESCE(public.family_caregiver_access(p_caregiver)='admin' OR (public.family_caregiver_access(p_caregiver) IN ('family_paid','open_profile') AND (EXISTS(SELECT 1 FROM public.caregiver_open_profile WHERE professional_id=p_caregiver AND status='active') OR EXISTS(SELECT 1 FROM public.care_team_members WHERE family_id=auth.uid() AND caregiver_id=p_caregiver AND status='active'))),false)
$$;
REVOKE ALL ON FUNCTION app_vetting_private.caregiver_materials_released(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION app_vetting_private.caregiver_materials_released(uuid) TO authenticated;
CREATE OR REPLACE FUNCTION public.get_caregiver_vetting_details(p_caregiver uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE v_access text:=public.family_caregiver_access(p_caregiver); v_stage text; v_release boolean;
BEGIN
 IF v_access='locked' OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=p_caregiver AND role='professional') THEN RETURN jsonb_build_object('access','locked'); END IF;
 v_stage:=public.caregiver_review_stage(p_caregiver);
 v_release:=app_vetting_private.caregiver_materials_released(p_caregiver);
 RETURN jsonb_build_object(
 'access',v_access,'stage',v_stage,'materials_released',v_release,
 'full_name',(SELECT full_name FROM public.profiles WHERE id=p_caregiver),
 'phone',(SELECT phone_number FROM public.profiles WHERE id=p_caregiver),
 'active_care',EXISTS(SELECT 1 FROM public.care_team_members WHERE family_id=auth.uid() AND caregiver_id=p_caregiver AND status='active'),
 'documents',COALESCE((SELECT jsonb_agg(jsonb_build_object('document_type',d.document_type,'file_name',d.file_name,'file_path',d.file_path,'created_at',d.created_at,'verification_status',d.verification_status) ORDER BY d.created_at DESC) FROM public.professional_documents d WHERE d.user_id=p_caregiver AND public.caregiver_document_visible(v_access,v_stage,d.document_type) AND (v_release OR (d.document_type='identification' AND v_stage='ready_to_engage'))),'[]'::jsonb),
 'references',CASE WHEN v_release THEN COALESCE((SELECT jsonb_agg(jsonb_build_object('id',r.id,'name',r.reference_name,'relationship',r.reference_relationship,'years_known',r.years_known,'phone',r.reference_phone,'email',r.reference_email,'status',r.status,'verified_at',r.verified_at) ORDER BY r.created_at) FROM public.professional_references r WHERE r.professional_id=p_caregiver),'[]'::jsonb) ELSE '[]'::jsonb END,
 'screening',COALESCE((SELECT jsonb_agg(jsonb_build_object('id',s.id,'title',t.title,'status',s.status,'submitted_at',s.updated_at,'answers',COALESCE((SELECT jsonb_agg(jsonb_build_object('question',COALESCE(a->>'question',t.questions->((a->>'question_index')::int)->>'question'),'text_response',a->>'text_response','transcript',a->>'transcript') ORDER BY ord) FROM jsonb_array_elements(s.responses) WITH ORDINALITY AS answer(a,ord)),'[]'::jsonb)) ORDER BY s.created_at) FROM public.screening_sessions s JOIN public.screening_question_templates t ON t.id=s.template_id WHERE s.professional_id=p_caregiver AND s.status IN ('completed','reviewed')),'[]'::jsonb));
END $$;
REVOKE ALL ON FUNCTION public.get_caregiver_vetting_details(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.get_caregiver_vetting_details(uuid) TO authenticated;
CREATE OR REPLACE FUNCTION app_vetting_private.family_can_view_caregiver_document(p_path text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT EXISTS(SELECT 1 FROM public.professional_documents d WHERE d.file_path=p_path AND public.caregiver_document_visible(public.family_caregiver_access(d.user_id),public.caregiver_review_stage(d.user_id),d.document_type) AND (app_vetting_private.caregiver_materials_released(d.user_id) OR (d.document_type='identification' AND public.caregiver_review_stage(d.user_id)='ready_to_engage')))
$$;
CREATE OR REPLACE FUNCTION app_vetting_private.request_caregiver_match(p_caregiver uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_id uuid;
BEGIN
 IF auth.uid() IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND role='family') OR public.family_caregiver_access(p_caregiver) NOT IN ('family_paid','open_profile') THEN RAISE EXCEPTION 'Confirmed family contact access is required' USING ERRCODE='42501'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=p_caregiver AND role='professional' AND available_for_matching=true) THEN RAISE EXCEPTION 'This caregiver is not available for a new match'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(auth.uid()::text||':'||p_caregiver::text,0));
 SELECT id INTO v_id FROM public.caregiver_chat_requests WHERE family_user_id=auth.uid() AND caregiver_id=p_caregiver AND status IN ('pending','accepted') ORDER BY created_at DESC LIMIT 1;
 IF v_id IS NOT NULL THEN RETURN v_id; END IF;
 INSERT INTO public.caregiver_chat_requests(family_user_id,caregiver_id,initial_message) VALUES(auth.uid(),p_caregiver,'[Family match request] Our family would like to discuss a care arrangement with you. Please review and respond.') RETURNING id INTO v_id;
 RETURN v_id;
END $$;
REVOKE ALL ON FUNCTION app_vetting_private.request_caregiver_match(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION app_vetting_private.request_caregiver_match(uuid) TO authenticated;
CREATE OR REPLACE FUNCTION public.request_caregiver_match(p_caregiver uuid) RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT app_vetting_private.request_caregiver_match(p_caregiver) $$;
REVOKE ALL ON FUNCTION public.request_caregiver_match(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.request_caregiver_match(uuid) TO authenticated;
CREATE OR REPLACE FUNCTION app_vetting_private.get_requesting_family_profiles() RETURNS TABLE(id uuid,full_name text,avatar_url text,location text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT p.id,p.full_name,p.avatar_url,p.location FROM public.profiles p WHERE EXISTS(SELECT 1 FROM public.profiles me WHERE me.id=auth.uid() AND me.role='professional') AND (EXISTS(SELECT 1 FROM public.caregiver_chat_requests r WHERE r.caregiver_id=auth.uid() AND r.family_user_id=p.id) OR EXISTS(SELECT 1 FROM public.caregiver_chat_sessions s WHERE s.caregiver_id=auth.uid()::text AND s.family_user_id=p.id))
$$;
REVOKE ALL ON FUNCTION app_vetting_private.get_requesting_family_profiles() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION app_vetting_private.get_requesting_family_profiles() TO authenticated;
CREATE OR REPLACE FUNCTION public.get_requesting_family_profiles() RETURNS TABLE(id uuid,full_name text,avatar_url text,location text) LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public AS $$ SELECT * FROM app_vetting_private.get_requesting_family_profiles() $$;
REVOKE ALL ON FUNCTION public.get_requesting_family_profiles() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.get_requesting_family_profiles() TO authenticated;