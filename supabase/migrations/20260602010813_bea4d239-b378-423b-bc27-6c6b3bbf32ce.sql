CREATE TABLE public.appointments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  patient_id UUID NOT NULL,
  appointment_type TEXT NOT NULL,
  appointment_date DATE NOT NULL,
  exam_name TEXT,
  doctor_id UUID,
  status TEXT NOT NULL DEFAULT 'scheduled',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT appointments_type_check CHECK (appointment_type IN ('exam', 'consultation')),
  CONSTRAINT appointments_status_check CHECK (status IN ('scheduled', 'cancelled')),
  CONSTRAINT appointments_exam_fields_check CHECK (
    (appointment_type = 'exam' AND exam_name IS NOT NULL AND doctor_id IS NULL)
    OR
    (appointment_type = 'consultation' AND doctor_id IS NOT NULL AND exam_name IS NULL)
  )
);

GRANT SELECT, INSERT, UPDATE ON public.appointments TO authenticated;
GRANT ALL ON public.appointments TO service_role;

ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Patients can view their own appointments"
ON public.appointments
FOR SELECT
TO authenticated
USING (auth.uid() = patient_id);

CREATE POLICY "Doctors can view appointments assigned to them"
ON public.appointments
FOR SELECT
TO authenticated
USING (auth.uid() = doctor_id);

CREATE POLICY "Patients can create their own appointments"
ON public.appointments
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = patient_id
  AND status = 'scheduled'
  AND (
    (appointment_type = 'exam' AND exam_name IS NOT NULL AND doctor_id IS NULL)
    OR
    (appointment_type = 'consultation' AND doctor_id IS NOT NULL AND exam_name IS NULL)
  )
);

CREATE POLICY "Patients can cancel their own appointments"
ON public.appointments
FOR UPDATE
TO authenticated
USING (auth.uid() = patient_id)
WITH CHECK (auth.uid() = patient_id AND status = 'cancelled');

CREATE POLICY "Doctors can cancel appointments assigned to them"
ON public.appointments
FOR UPDATE
TO authenticated
USING (auth.uid() = doctor_id)
WITH CHECK (auth.uid() = doctor_id AND status = 'cancelled');

CREATE TRIGGER update_appointments_updated_at
BEFORE UPDATE ON public.appointments
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_appointments_patient_id ON public.appointments(patient_id);
CREATE INDEX idx_appointments_doctor_id ON public.appointments(doctor_id);
CREATE INDEX idx_appointments_date ON public.appointments(appointment_date);

CREATE OR REPLACE FUNCTION public.list_public_doctors()
RETURNS TABLE (
  id UUID,
  full_name TEXT,
  specialty TEXT,
  crm TEXT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.id, p.full_name, p.specialty, p.crm
  FROM public.profiles p
  WHERE p.role = 'doctor'
  ORDER BY p.full_name;
$$;

GRANT EXECUTE ON FUNCTION public.list_public_doctors() TO authenticated;