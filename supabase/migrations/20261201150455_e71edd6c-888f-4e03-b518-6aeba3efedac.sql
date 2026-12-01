CREATE OR REPLACE FUNCTION public.caregiver_document_visible(p_access text,p_stage text,p_type text) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path=public AS $$
 SELECT COALESCE(p_access='admin' OR (p_access IN ('family_paid','open_profile') AND (p_type IN ('certificate','police_certificate','background_check') OR (p_type='identification' AND p_stage='ready_to_engage'))),false)
$$;
DO $$
DECLARE v_session record; v_result jsonb; v_count integer:=0;
BEGIN
 FOR v_session IN SELECT access_token,status,jsonb_array_length(responses) AS answer_count FROM public.screening_sessions WHERE professional_id='7bf35068-c122-4213-abc2-f9df03d47413' LOOP
  v_result:=public.get_screening_session_by_token(v_session.access_token);
  IF v_result IS NULL OR v_result->>'status'<>v_session.status OR jsonb_array_length(v_result->'responses')<>v_session.answer_count OR jsonb_array_length(v_result->'screening_question_templates'->'questions')=0 THEN RAISE EXCEPTION 'Existing screening link regression failed'; END IF;
  v_count:=v_count+1;
 END LOOP;
 IF v_count<>6 THEN RAISE EXCEPTION 'Expected six assigned screening sets'; END IF;
END $$;