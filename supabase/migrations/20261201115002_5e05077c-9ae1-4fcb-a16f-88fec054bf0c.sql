CREATE TABLE public.family_layer_access (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id uuid NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  layer text NOT NULL CHECK (layer IN ('diy','app_tools','coordination')),
  status text NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','active')),
  payment_reference text,
  paid_at timestamptz,
  unlocked_by uuid,
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.family_layer_access TO authenticated;
GRANT ALL ON public.family_layer_access TO service_role;
ALTER TABLE public.family_layer_access ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Family or admin read layer" ON public.family_layer_access FOR SELECT TO authenticated
  USING (family_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Family requests layer" ON public.family_layer_access FOR INSERT TO authenticated
  WITH CHECK ((family_id = auth.uid() AND status = 'requested' AND paid_at IS NULL AND unlocked_by IS NULL) OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Family changes pending layer" ON public.family_layer_access FOR UPDATE TO authenticated
  USING ((family_id = auth.uid() AND status = 'requested') OR public.has_role(auth.uid(),'admin'))
  WITH CHECK ((family_id = auth.uid() AND status = 'requested' AND paid_at IS NULL AND unlocked_by IS NULL) OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admin deletes layer" ON public.family_layer_access FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER update_family_layer_access_updated_at BEFORE UPDATE ON public.family_layer_access
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();