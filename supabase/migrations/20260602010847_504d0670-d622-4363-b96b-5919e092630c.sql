REVOKE EXECUTE ON FUNCTION public.list_public_doctors() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.list_public_doctors() FROM anon;
REVOKE EXECUTE ON FUNCTION public.list_public_doctors() FROM authenticated;
DROP FUNCTION public.list_public_doctors();

CREATE TABLE public.doctor_directory (
  id UUID NOT NULL PRIMARY KEY,
  full_name TEXT,
  specialty TEXT,
  crm TEXT,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

GRANT SELECT ON public.doctor_directory TO authenticated;
GRANT ALL ON public.doctor_directory TO service_role;

ALTER TABLE public.doctor_directory ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Signed-in users can view doctor directory"
ON public.doctor_directory
FOR SELECT
TO authenticated
USING (true);

INSERT INTO public.doctor_directory (id, full_name, specialty, crm)
SELECT id, full_name, specialty, crm
FROM public.profiles
WHERE role = 'doctor'
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  specialty = EXCLUDED.specialty,
  crm = EXCLUDED.crm,
  updated_at = now();

CREATE OR REPLACE FUNCTION public.sync_doctor_directory()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    DELETE FROM public.doctor_directory WHERE id = OLD.id;
    RETURN OLD;
  END IF;

  IF NEW.role = 'doctor' THEN
    INSERT INTO public.doctor_directory (id, full_name, specialty, crm, updated_at)
    VALUES (NEW.id, NEW.full_name, NEW.specialty, NEW.crm, now())
    ON CONFLICT (id) DO UPDATE SET
      full_name = EXCLUDED.full_name,
      specialty = EXCLUDED.specialty,
      crm = EXCLUDED.crm,
      updated_at = now();
  ELSE
    DELETE FROM public.doctor_directory WHERE id = NEW.id;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.sync_doctor_directory() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.sync_doctor_directory() FROM anon;
REVOKE EXECUTE ON FUNCTION public.sync_doctor_directory() FROM authenticated;

CREATE TRIGGER sync_doctor_directory_after_profile_change
AFTER INSERT OR UPDATE OR DELETE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.sync_doctor_directory();