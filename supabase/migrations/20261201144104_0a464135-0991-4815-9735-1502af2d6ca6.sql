CREATE TABLE public.family_caregiver_review_stages (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 family_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 caregiver_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 ready_to_engage boolean NOT NULL DEFAULT false,
 confirmed_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(family_id, caregiver_id)
);
GRANT SELECT ON public.family_caregiver_review_stages TO authenticated;
GRANT ALL ON public.family_caregiver_review_stages TO service_role;
ALTER TABLE public.family_caregiver_review_stages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Families read own review stages" ON public.family_caregiver_review_stages FOR SELECT TO authenticated USING (family_id = (SELECT auth.uid()) OR (SELECT public.has_role(auth.uid(), 'admin')));
CREATE TRIGGER update_family_caregiver_review_stages BEFORE UPDATE ON public.family_caregiver_review_stages FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE FUNCTION public.caregiver_review_stage(p_caregiver uuid) RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT CASE WHEN auth.uid() IS NOT NULL AND (
 EXISTS(SELECT 1 FROM public.family_caregiver_review_stages WHERE family_id=auth.uid() AND caregiver_id=p_caregiver AND ready_to_engage)
 OR EXISTS(SELECT 1 FROM public.care_team_members WHERE family_id=auth.uid() AND caregiver_id=p_caregiver AND status='active')
 ) THEN 'ready_to_engage' ELSE 'vetting' END
$$;
REVOKE ALL ON FUNCTION public.caregiver_review_stage(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.caregiver_review_stage(uuid) TO authenticated,service_role;

CREATE FUNCTION public.caregiver_document_visible(p_access text,p_stage text,p_type text) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path=public AS $$
 SELECT COALESCE(p_access='admin' OR (p_access IN ('family_paid','open_profile') AND (p_type IN ('certificate','police_certificate') OR (p_type='identification' AND p_stage='ready_to_engage'))),false)
$$;
REVOKE ALL ON FUNCTION public.caregiver_document_visible(text,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.caregiver_document_visible(text,text,text) TO authenticated,service_role;

CREATE FUNCTION public.set_caregiver_engagement_ready(p_caregiver uuid,p_ready boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND role='family') OR public.family_caregiver_access(p_caregiver) NOT IN ('family_paid','open_profile') OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=p_caregiver AND role='professional') THEN
 RAISE EXCEPTION 'Family access is required to confirm engagement readiness' USING ERRCODE='42501'; END IF;
 IF p_ready IS NULL THEN RAISE EXCEPTION 'Readiness must be specified'; END IF;
 INSERT INTO public.family_caregiver_review_stages(family_id,caregiver_id,ready_to_engage,confirmed_at)
 VALUES(auth.uid(),p_caregiver,p_ready,CASE WHEN p_ready THEN now() END)
 ON CONFLICT(family_id,caregiver_id) DO UPDATE SET ready_to_engage=EXCLUDED.ready_to_engage,confirmed_at=EXCLUDED.confirmed_at;
END $$;
REVOKE ALL ON FUNCTION public.set_caregiver_engagement_ready(uuid,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.set_caregiver_engagement_ready(uuid,boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_caregiver_vetting_details(p_caregiver uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE v_access text:=public.family_caregiver_access(p_caregiver); v_stage text;
BEGIN
 IF v_access='locked' OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=p_caregiver AND role='professional') THEN RETURN jsonb_build_object('access','locked'); END IF;
 v_stage:=public.caregiver_review_stage(p_caregiver);
 RETURN jsonb_build_object(
 'access',v_access,'stage',v_stage,
 'full_name',(SELECT full_name FROM public.profiles WHERE id=p_caregiver),
 'phone',(SELECT phone_number FROM public.profiles WHERE id=p_caregiver),
 'active_care',EXISTS(SELECT 1 FROM public.care_team_members WHERE family_id=auth.uid() AND caregiver_id=p_caregiver AND status='active'),
 'documents',COALESCE((SELECT jsonb_agg(jsonb_build_object('document_type',d.document_type,'file_name',d.file_name,'file_path',d.file_path,'created_at',d.created_at,'verification_status',d.verification_status) ORDER BY d.created_at DESC) FROM public.professional_documents d WHERE d.user_id=p_caregiver AND public.caregiver_document_visible(v_access,v_stage,d.document_type)),'[]'::jsonb),
 'references',COALESCE((SELECT jsonb_agg(jsonb_build_object('id',r.id,'name',r.reference_name,'relationship',r.reference_relationship,'years_known',r.years_known,'phone',r.reference_phone,'email',r.reference_email,'status',r.status,'verified_at',r.verified_at) ORDER BY r.created_at) FROM public.professional_references r WHERE r.professional_id=p_caregiver),'[]'::jsonb),
 'screening',COALESCE((SELECT jsonb_agg(jsonb_build_object('id',s.id,'title',t.title,'status',s.status,'submitted_at',s.updated_at,'answers',COALESCE((SELECT jsonb_agg(jsonb_build_object('question',COALESCE(a->>'question',t.questions->((a->>'question_index')::int)->>'question'),'text_response',a->>'text_response','transcript',a->>'transcript') ORDER BY ord) FROM jsonb_array_elements(s.responses) WITH ORDINALITY AS answer(a,ord)),'[]'::jsonb)) ORDER BY s.created_at) FROM public.screening_sessions s JOIN public.screening_question_templates t ON t.id=s.template_id WHERE s.professional_id=p_caregiver AND s.status IN ('completed','reviewed')),'[]'::jsonb)
 );
END $$;
REVOKE ALL ON FUNCTION public.get_caregiver_vetting_details(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.get_caregiver_vetting_details(uuid) TO authenticated;

CREATE FUNCTION public.family_can_view_caregiver_document(p_path text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT EXISTS(SELECT 1 FROM public.professional_documents d WHERE d.file_path=p_path AND public.caregiver_document_visible(public.family_caregiver_access(d.user_id),public.caregiver_review_stage(d.user_id),d.document_type))
$$;
REVOKE ALL ON FUNCTION public.family_can_view_caregiver_document(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.family_can_view_caregiver_document(text) TO authenticated;
DROP POLICY "Unlocked families view caregiver documents" ON storage.objects;
CREATE POLICY "Unlocked families view caregiver documents" ON storage.objects FOR SELECT TO authenticated USING (bucket_id='professional-documents' AND public.family_can_view_caregiver_document(name));

DROP POLICY "Authenticated access via token" ON public.screening_sessions;
DROP POLICY "Authenticated update via token" ON public.screening_sessions;
DROP POLICY "Public access via token" ON public.screening_sessions;
DROP POLICY "Public update via token" ON public.screening_sessions;

CREATE FUNCTION public.get_screening_session_by_token(p_token uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE s public.screening_sessions;
BEGIN
 SELECT * INTO s FROM public.screening_sessions WHERE access_token=p_token;
 IF NOT FOUND THEN RETURN NULL; END IF;
 RETURN jsonb_build_object('id',s.id,'professional_id',s.professional_id,'candidate_name',s.candidate_name,'status',s.status,'responses',s.responses,'screening_question_templates',(SELECT jsonb_build_object('questions',questions,'title',title) FROM public.screening_question_templates WHERE id=s.template_id),'siblings',COALESCE((SELECT jsonb_agg(jsonb_build_object('id',ss.id,'status',ss.status) ORDER BY ss.created_at) FROM public.screening_sessions ss WHERE ss.professional_id=s.professional_id),'[]'::jsonb));
END $$;
REVOKE ALL ON FUNCTION public.get_screening_session_by_token(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_screening_session_by_token(uuid) TO anon,authenticated;

CREATE FUNCTION public.save_screening_session_by_token(p_token uuid,p_responses jsonb DEFAULT NULL,p_complete boolean DEFAULT false) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE s public.screening_sessions; v_responses jsonb;
BEGIN
 SELECT * INTO s FROM public.screening_sessions WHERE access_token=p_token FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Invalid screening link' USING ERRCODE='42501'; END IF;
 IF s.status NOT IN ('pending','in_progress') THEN RAISE EXCEPTION 'This screening has already been submitted'; END IF;
 IF p_responses IS NOT NULL THEN
 IF jsonb_typeof(p_responses)<>'array' THEN RAISE EXCEPTION 'Invalid responses'; END IF;
 SELECT COALESCE(jsonb_agg(jsonb_build_object('question_index',ord-1,'question',q->>'question','text_response',COALESCE(p_responses->((ord-1)::int)->>'text_response',''),'voice_url',p_responses->((ord-1)::int)->>'voice_url','transcript',s.responses->((ord-1)::int)->>'transcript','rating',s.responses->((ord-1)::int)->>'rating') ORDER BY ord),'[]'::jsonb) INTO v_responses FROM public.screening_question_templates t CROSS JOIN LATERAL jsonb_array_elements(t.questions) WITH ORDINALITY AS question(q,ord) WHERE t.id=s.template_id;
 ELSE v_responses:=s.responses; END IF;
 UPDATE public.screening_sessions SET responses=v_responses,status=CASE WHEN p_complete THEN 'completed' ELSE 'in_progress' END,updated_at=now() WHERE id=s.id;
END $$;
REVOKE ALL ON FUNCTION public.save_screening_session_by_token(uuid,jsonb,boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.save_screening_session_by_token(uuid,jsonb,boolean) TO anon,authenticated;