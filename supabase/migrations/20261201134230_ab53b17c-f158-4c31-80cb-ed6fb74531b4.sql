CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  user_role text;
  admin_code text;
  wa text;
BEGIN
  user_role := COALESCE(new.raw_user_meta_data->>'role', 'family');
  IF user_role = 'admin' THEN
    admin_code := new.raw_user_meta_data->>'admin_code';
    IF admin_code IS NULL OR NOT public.validate_admin_signup_code(admin_code) THEN
      RAISE EXCEPTION 'Invalid admin signup code provided';
    END IF;
  END IF;
  wa := NULLIF(left(regexp_replace(COALESCE(new.raw_user_meta_data->>'phone_number',''), '[^0-9+]', '', 'g'), 20), '');
  INSERT INTO public.profiles (id, role, full_name, first_name, last_name, phone_number, whatsapp_phone, created_at, updated_at)
  VALUES (new.id, user_role::user_role,
    COALESCE(new.raw_user_meta_data->>'full_name', NULL),
    COALESCE(new.raw_user_meta_data->>'first_name', NULL),
    COALESCE(new.raw_user_meta_data->>'last_name', NULL),
    wa, wa, NOW(), NOW());
  RETURN new;
EXCEPTION
  WHEN OTHERS THEN
    RAISE LOG 'Error in handle_new_user: %', SQLERRM;
    RAISE;
END;
$function$;