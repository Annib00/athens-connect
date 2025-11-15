-- Fix the handle_new_user function to properly handle empty birthdate
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (id, first_name, last_name, email, municipality, phone, birthdate)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'first_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'municipality', 'Δήμος Αθηναίων'),
    NEW.raw_user_meta_data->>'phone',
    CASE 
      WHEN NEW.raw_user_meta_data->>'birthdate' IS NULL OR NEW.raw_user_meta_data->>'birthdate' = '' 
      THEN NULL 
      ELSE (NEW.raw_user_meta_data->>'birthdate')::date 
    END
  );
  RETURN NEW;
END;
$function$;