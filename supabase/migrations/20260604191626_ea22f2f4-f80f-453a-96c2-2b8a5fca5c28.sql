ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS birth_date date;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone, role, cpf, crm, specialty, birth_date)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.raw_user_meta_data ->> 'phone',
    COALESCE(NEW.raw_user_meta_data ->> 'role', 'patient'),
    NEW.raw_user_meta_data ->> 'cpf',
    NEW.raw_user_meta_data ->> 'crm',
    NEW.raw_user_meta_data ->> 'specialty',
    NULLIF(NEW.raw_user_meta_data ->> 'birth_date', '')::date
  );
  RETURN NEW;
END;
$function$;