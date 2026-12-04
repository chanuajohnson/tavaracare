CREATE TABLE public.screening_answer_edits(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 session_id uuid NOT NULL REFERENCES public.screening_sessions(id) ON DELETE CASCADE,
 professional_id uuid NOT NULL,
 question_index integer NOT NULL,
 question text,
 previous_text text,
 new_text text NOT NULL,
 edited_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.screening_answer_edits TO authenticated;
GRANT ALL ON public.screening_answer_edits TO service_role;
ALTER TABLE public.screening_answer_edits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Caregivers and admins read edit history" ON public.screening_answer_edits FOR SELECT TO authenticated USING (professional_id=(select auth.uid()) OR public.is_current_user_admin());
CREATE INDEX screening_answer_edits_session_idx ON public.screening_answer_edits(session_id,question_index);

CREATE OR REPLACE FUNCTION app_vetting_private.edit_screening_answer(p_session uuid,p_question_index integer,p_text text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE s public.screening_sessions; v_old text; v_q text; v_new text:=btrim(COALESCE(p_text,''));
BEGIN
 SELECT * INTO s FROM public.screening_sessions WHERE id=p_session FOR UPDATE;
 IF NOT FOUND OR auth.uid() IS NULL OR s.professional_id<>auth.uid() THEN RAISE EXCEPTION 'You can only edit your own screening answers' USING ERRCODE='42501'; END IF;
 IF s.status NOT IN ('completed','reviewed') THEN RAISE EXCEPTION 'Finish this set before editing answers'; END IF;
 IF length(v_new)=0 THEN RAISE EXCEPTION 'An edited answer cannot be empty'; END IF;
 IF length(v_new)>5000 THEN RAISE EXCEPTION 'Please keep each answer under 5000 characters'; END IF;
 IF p_question_index<0 OR p_question_index>=jsonb_array_length(s.responses) THEN RAISE EXCEPTION 'Unknown question'; END IF;
 v_old:=COALESCE(NULLIF(btrim(s.responses->p_question_index->>'text_response'),''),s.responses->p_question_index->>'transcript');
 v_q:=s.responses->p_question_index->>'question';
 IF v_old IS NOT DISTINCT FROM v_new THEN RETURN; END IF;
 INSERT INTO public.screening_answer_edits(session_id,professional_id,question_index,question,previous_text,new_text) VALUES(s.id,s.professional_id,p_question_index,v_q,v_old,v_new);
 UPDATE public.screening_sessions SET responses=jsonb_set(jsonb_set(responses,ARRAY[p_question_index::text,'text_response'],to_jsonb(v_new)),ARRAY[p_question_index::text,'edited_at'],to_jsonb(now())) WHERE id=s.id;
END $$;
REVOKE ALL ON FUNCTION app_vetting_private.edit_screening_answer(uuid,integer,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION app_vetting_private.edit_screening_answer(uuid,integer,text) TO authenticated;
CREATE FUNCTION public.edit_screening_answer(p_session uuid,p_question_index integer,p_text text) RETURNS void LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT app_vetting_private.edit_screening_answer(p_session,p_question_index,p_text) $$;
REVOKE ALL ON FUNCTION public.edit_screening_answer(uuid,integer,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.edit_screening_answer(uuid,integer,text) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_caregiver_vetting_details(p_caregiver uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $function$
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
 'screening',COALESCE((SELECT jsonb_agg(jsonb_build_object('id',s.id,'title',t.title,'status',s.status,'submitted_at',s.updated_at,'answers',COALESCE((SELECT jsonb_agg(jsonb_build_object('question',COALESCE(a->>'question',t.questions->((a->>'question_index')::int)->>'question'),'text_response',a->>'text_response','transcript',a->>'transcript','edited_at',a->>'edited_at',
   'edits',COALESCE((SELECT jsonb_agg(jsonb_build_object('previous_text',e.previous_text,'new_text',e.new_text,'edited_at',e.edited_at) ORDER BY e.edited_at) FROM public.screening_answer_edits e WHERE e.session_id=s.id AND e.question_index=(ord-1)::int),'[]'::jsonb)) ORDER BY ord) FROM jsonb_array_elements(s.responses) WITH ORDINALITY AS answer(a,ord)),'[]'::jsonb)) ORDER BY s.created_at) FROM public.screening_sessions s JOIN public.screening_question_templates t ON t.id=s.template_id WHERE s.professional_id=p_caregiver AND s.status IN ('completed','reviewed')),'[]'::jsonb));
END $function$;

CREATE TABLE public.first_visit_plans(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 family_id uuid NOT NULL,
 caregiver_id uuid NOT NULL,
 visit_type text NOT NULL DEFAULT 'trial_visit',
 visit_date date NOT NULL,
 start_time time NOT NULL,
 duration_hours numeric NOT NULL DEFAULT 4,
 family_notes text,
 caregiver_note text,
 checklist jsonb NOT NULL DEFAULT '{}'::jsonb,
 status text NOT NULL DEFAULT 'proposed',
 outcome text,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.first_visit_plans TO authenticated;
GRANT ALL ON public.first_visit_plans TO service_role;
ALTER TABLE public.first_visit_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Families, caregivers and admins read their visit plans" ON public.first_visit_plans FOR SELECT TO authenticated USING (family_id=(select auth.uid()) OR caregiver_id=(select auth.uid()) OR public.is_current_user_admin());
CREATE INDEX first_visit_plans_family_idx ON public.first_visit_plans(family_id);
CREATE INDEX first_visit_plans_caregiver_idx ON public.first_visit_plans(caregiver_id);
CREATE TRIGGER update_first_visit_plans_updated_at BEFORE UPDATE ON public.first_visit_plans FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION app_vetting_private.propose_first_visit(p_caregiver uuid,p_type text,p_date date,p_time time,p_hours numeric,p_notes text,p_checklist jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_id uuid;
BEGIN
 IF auth.uid() IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND role='family') OR public.family_caregiver_access(p_caregiver) NOT IN ('family_paid','open_profile') THEN RAISE EXCEPTION 'Confirmed family contact access is required to plan a visit' USING ERRCODE='42501'; END IF;
 IF p_type NOT IN ('trial_visit','first_care_day') THEN RAISE EXCEPTION 'Choose a trial visit or a first care day'; END IF;
 IF p_date < (now() AT TIME ZONE 'America/Port_of_Spain')::date THEN RAISE EXCEPTION 'Choose today or a later date'; END IF;
 IF p_hours IS NULL OR p_hours<=0 OR p_hours>24 THEN RAISE EXCEPTION 'Choose between 1 and 24 hours'; END IF;
 IF length(COALESCE(p_notes,''))>1000 THEN RAISE EXCEPTION 'Please keep notes under 1000 characters'; END IF;
 UPDATE public.first_visit_plans SET status='cancelled' WHERE family_id=auth.uid() AND caregiver_id=p_caregiver AND status IN ('proposed','new_time_requested');
 INSERT INTO public.first_visit_plans(family_id,caregiver_id,visit_type,visit_date,start_time,duration_hours,family_notes,checklist) VALUES(auth.uid(),p_caregiver,p_type,p_date,p_time,p_hours,NULLIF(btrim(p_notes),''),COALESCE(p_checklist,'{}'::jsonb)) RETURNING id INTO v_id;
 RETURN v_id;
END $$;
CREATE OR REPLACE FUNCTION app_vetting_private.update_first_visit(p_id uuid,p_status text,p_note text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v public.first_visit_plans;
BEGIN
 SELECT * INTO v FROM public.first_visit_plans WHERE id=p_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Visit plan not found' USING ERRCODE='42501'; END IF;
 IF length(COALESCE(p_note,''))>1000 THEN RAISE EXCEPTION 'Please keep notes under 1000 characters'; END IF;
 IF v.caregiver_id=auth.uid() AND p_status IN ('confirmed','new_time_requested') AND v.status IN ('proposed','new_time_requested','confirmed') THEN
  UPDATE public.first_visit_plans SET status=p_status,caregiver_note=NULLIF(btrim(p_note),'') WHERE id=p_id;
 ELSIF v.family_id=auth.uid() AND p_status='cancelled' AND v.status IN ('proposed','new_time_requested','confirmed') THEN
  UPDATE public.first_visit_plans SET status='cancelled',outcome=NULLIF(btrim(p_note),'') WHERE id=p_id;
 ELSIF v.family_id=auth.uid() AND p_status='completed' AND v.status='confirmed' THEN
  UPDATE public.first_visit_plans SET status='completed',outcome=NULLIF(btrim(p_note),'') WHERE id=p_id;
 ELSE RAISE EXCEPTION 'This change is not available for this visit' USING ERRCODE='42501'; END IF;
END $$;
CREATE OR REPLACE FUNCTION app_vetting_private.list_my_first_visits() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT COALESCE(jsonb_agg(jsonb_build_object('id',v.id,'family_id',v.family_id,'caregiver_id',v.caregiver_id,'visit_type',v.visit_type,'visit_date',v.visit_date,'start_time',v.start_time,'duration_hours',v.duration_hours,'family_notes',v.family_notes,'caregiver_note',v.caregiver_note,'checklist',v.checklist,'status',v.status,'outcome',v.outcome,'updated_at',v.updated_at,
  'mine_as',CASE WHEN v.family_id=auth.uid() THEN 'family' ELSE 'caregiver' END,
  'other_name',(SELECT full_name FROM public.profiles WHERE id=CASE WHEN v.family_id=auth.uid() THEN v.caregiver_id ELSE v.family_id END),
  'other_phone',(SELECT phone_number FROM public.profiles WHERE id=CASE WHEN v.family_id=auth.uid() THEN v.caregiver_id ELSE v.family_id END),
  'other_area',(SELECT location FROM public.profiles WHERE id=CASE WHEN v.family_id=auth.uid() THEN v.caregiver_id ELSE v.family_id END)) ORDER BY v.visit_date DESC, v.created_at DESC),'[]'::jsonb)
 FROM public.first_visit_plans v WHERE auth.uid() IS NOT NULL AND (v.family_id=auth.uid() OR v.caregiver_id=auth.uid())
$$;
REVOKE ALL ON FUNCTION app_vetting_private.propose_first_visit(uuid,text,date,time,numeric,text,jsonb),app_vetting_private.update_first_visit(uuid,text,text),app_vetting_private.list_my_first_visits() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION app_vetting_private.propose_first_visit(uuid,text,date,time,numeric,text,jsonb),app_vetting_private.update_first_visit(uuid,text,text),app_vetting_private.list_my_first_visits() TO authenticated;
CREATE FUNCTION public.propose_first_visit(p_caregiver uuid,p_type text,p_date date,p_time time,p_hours numeric,p_notes text,p_checklist jsonb) RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT app_vetting_private.propose_first_visit(p_caregiver,p_type,p_date,p_time,p_hours,p_notes,p_checklist) $$;
CREATE FUNCTION public.update_first_visit(p_id uuid,p_status text,p_note text) RETURNS void LANGUAGE sql SECURITY INVOKER SET search_path=public AS $$ SELECT app_vetting_private.update_first_visit(p_id,p_status,p_note) $$;
CREATE FUNCTION public.list_my_first_visits() RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public AS $$ SELECT app_vetting_private.list_my_first_visits() $$;
REVOKE ALL ON FUNCTION public.propose_first_visit(uuid,text,date,time,numeric,text,jsonb),public.update_first_visit(uuid,text,text),public.list_my_first_visits() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.propose_first_visit(uuid,text,date,time,numeric,text,jsonb),public.update_first_visit(uuid,text,text),public.list_my_first_visits() TO authenticated;