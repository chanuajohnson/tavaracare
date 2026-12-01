CREATE OR REPLACE FUNCTION app_vetting_private.get_screening_session_by_token(p_token uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE s public.screening_sessions;
BEGIN
 SELECT * INTO s FROM public.screening_sessions WHERE access_token=p_token;
 IF NOT FOUND THEN RETURN NULL; END IF;
 RETURN jsonb_build_object('id',s.id,'professional_id',s.professional_id,'candidate_name',s.candidate_name,'status',s.status,
 'responses',COALESCE((SELECT jsonb_agg(answer - 'rating' ORDER BY ord) FROM jsonb_array_elements(s.responses) WITH ORDINALITY AS r(answer,ord)),'[]'::jsonb),
 'screening_question_templates',(SELECT jsonb_build_object('questions',questions,'title',title) FROM public.screening_question_templates WHERE id=s.template_id),
 'siblings',COALESCE((SELECT jsonb_agg(jsonb_build_object('id',ss.id,'status',ss.status) ORDER BY ss.created_at) FROM public.screening_sessions ss WHERE ss.professional_id=s.professional_id),'[]'::jsonb));
END $$;
DO $$
DECLARE v_sessions jsonb; v_session jsonb; v_result jsonb; v_count integer:=0;
BEGIN
 SELECT jsonb_agg(jsonb_build_object('token',access_token,'status',status,'answer_count',jsonb_array_length(responses))) INTO v_sessions FROM public.screening_sessions WHERE professional_id='7bf35068-c122-4213-abc2-f9df03d47413';
 SET LOCAL ROLE anon;
 FOR v_session IN SELECT value FROM jsonb_array_elements(v_sessions) LOOP
  v_result:=public.get_screening_session_by_token((v_session->>'token')::uuid);
  IF v_result IS NULL OR v_result->>'status'<>v_session->>'status' OR jsonb_array_length(v_result->'responses')<>(v_session->>'answer_count')::integer OR jsonb_array_length(v_result->'screening_question_templates'->'questions')=0 THEN RAISE EXCEPTION 'Signed-out screening-link read regression failed'; END IF;
  IF EXISTS(SELECT 1 FROM jsonb_array_elements(v_result->'responses') AS r WHERE r ? 'rating') THEN RAISE EXCEPTION 'Private screening rating was exposed'; END IF;
  v_count:=v_count+1;
 END LOOP;
 RESET ROLE;
 IF v_count<>6 THEN RAISE EXCEPTION 'Expected six assigned screening sets'; END IF;
END $$;