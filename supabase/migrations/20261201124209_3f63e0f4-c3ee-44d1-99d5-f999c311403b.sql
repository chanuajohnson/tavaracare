CREATE TABLE public.caregiver_open_profile (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  professional_id uuid NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','active','ended')),
  payment_reference text,
  paid_at timestamptz,
  unlocked_by uuid,
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.caregiver_open_profile TO authenticated;
GRANT ALL ON public.caregiver_open_profile TO service_role;
ALTER TABLE public.caregiver_open_profile ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Caregiver or admin read open profile" ON public.caregiver_open_profile FOR SELECT TO authenticated
  USING (professional_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Caregiver requests open profile" ON public.caregiver_open_profile FOR INSERT TO authenticated
  WITH CHECK ((professional_id = auth.uid() AND status = 'requested' AND paid_at IS NULL AND unlocked_by IS NULL) OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Caregiver edits pending open profile" ON public.caregiver_open_profile FOR UPDATE TO authenticated
  USING ((professional_id = auth.uid() AND status IN ('requested','ended')) OR public.has_role(auth.uid(),'admin'))
  WITH CHECK ((professional_id = auth.uid() AND status = 'requested' AND paid_at IS NULL AND unlocked_by IS NULL) OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admin deletes open profile" ON public.caregiver_open_profile FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER update_caregiver_open_profile_updated_at BEFORE UPDATE ON public.caregiver_open_profile
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();