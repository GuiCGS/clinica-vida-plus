import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const scheduleAppointmentSchema = z.discriminatedUnion("appointmentType", [
  z.object({
    appointmentType: z.literal("exam"),
    appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data válida"),
    examName: z.string().trim().min(2, "Informe o exame").max(120, "Nome do exame muito longo"),
  }),
  z.object({
    appointmentType: z.literal("consultation"),
    appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data válida"),
    doctorId: z.string().uuid("Selecione um médico"),
  }),
]);

export type PublicDoctor = {
  id: string;
  full_name: string | null;
  specialty: string | null;
  crm: string | null;
};

function ensureFutureOrToday(date: string) {
  const selected = new Date(`${date}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (Number.isNaN(selected.getTime()) || selected < today) {
    throw new Error("Escolha uma data a partir de hoje.");
  }
}

export const getPublicDoctors = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase } = context;
    const { data, error } = await (supabase as any)
      .from("doctor_directory")
      .select("id, full_name, specialty, crm")
      .order("full_name", { ascending: true });

    if (error) {
      throw new Error("Não foi possível carregar os médicos cadastrados.");
    }

    return { doctors: (data ?? []) as PublicDoctor[] };
  });

export const scheduleAppointment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => scheduleAppointmentSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    ensureFutureOrToday(data.appointmentDate);

    const appointment =
      data.appointmentType === "exam"
        ? {
            patient_id: userId,
            appointment_type: "exam",
            appointment_date: data.appointmentDate,
            exam_name: data.examName,
            doctor_id: null,
          }
        : {
            patient_id: userId,
            appointment_type: "consultation",
            appointment_date: data.appointmentDate,
            exam_name: null,
            doctor_id: data.doctorId,
          };

    const { error } = await (supabase as any).from("appointments").insert(appointment);

    if (error) {
      throw new Error("Não foi possível solicitar o agendamento.");
    }

    return { success: true };
  });