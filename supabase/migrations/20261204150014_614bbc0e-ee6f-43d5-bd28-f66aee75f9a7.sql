REVOKE ALL ON TABLE public.caregiver_contact_trials FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.caregiver_contact_trials TO authenticated;
GRANT ALL ON TABLE public.caregiver_contact_trials TO service_role;