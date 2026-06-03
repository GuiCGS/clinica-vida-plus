
DROP POLICY IF EXISTS "Patients can cancel their own appointments" ON public.appointments;
DROP POLICY IF EXISTS "Doctors can cancel appointments assigned to them" ON public.appointments;

CREATE POLICY "Patients can update their own appointments"
ON public.appointments
FOR UPDATE
TO authenticated
USING (auth.uid() = patient_id)
WITH CHECK (
  auth.uid() = patient_id
  AND (
    (appointment_type = 'exam' AND exam_name IS NOT NULL AND doctor_id IS NULL)
    OR (appointment_type = 'consultation' AND doctor_id IS NOT NULL AND exam_name IS NULL)
  )
);

CREATE POLICY "Patients can delete their own appointments"
ON public.appointments
FOR DELETE
TO authenticated
USING (auth.uid() = patient_id);
