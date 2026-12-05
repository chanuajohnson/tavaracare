CREATE TABLE public.match_milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  other_id uuid,
  milestone text NOT NULL,
  note text,
  recorded_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX match_milestones_user_idx ON public.match_milestones(user_id, created_at DESC);
CREATE INDEX match_milestones_other_idx ON public.match_milestones(other_id);
GRANT SELECT, INSERT, DELETE ON public.match_milestones TO authenticated;
GRANT ALL ON public.match_milestones TO service_role;
ALTER TABLE public.match_milestones ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners and admins read milestones" ON public.match_milestones FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Owners and admins add milestones" ON public.match_milestones FOR INSERT TO authenticated
  WITH CHECK (((select auth.uid()) = user_id OR (select public.has_role((select auth.uid()), 'admin')))
    AND milestone IN ('contacted','spoke','not_a_fit_hours','not_a_fit_location','not_a_fit_other','visit_arranged','care_started')
    AND (note IS NULL OR length(note) <= 280));
CREATE POLICY "Owners and admins remove milestones" ON public.match_milestones FOR DELETE TO authenticated
  USING ((select auth.uid()) = user_id OR (select public.has_role((select auth.uid()), 'admin')));