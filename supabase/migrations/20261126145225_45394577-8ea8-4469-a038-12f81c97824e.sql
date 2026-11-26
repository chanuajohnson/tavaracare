ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS heard_about_sources text[] DEFAULT '{}'::text[], ADD COLUMN IF NOT EXISTS heard_about_other text;

CREATE OR REPLACE FUNCTION public.set_profile_heard_about(_sources text[], _other text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  UPDATE public.profiles
     SET heard_about_sources = COALESCE(_sources, '{}'::text[]),
         heard_about_other = NULLIF(trim(COALESCE(_other, '')), ''),
         updated_at = now()
   WHERE id = auth.uid();
END $$;
REVOKE ALL ON FUNCTION public.set_profile_heard_about(text[], text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.set_profile_heard_about(text[], text) TO authenticated;