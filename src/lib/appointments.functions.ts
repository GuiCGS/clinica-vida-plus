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

export type AppointmentItem = {
  id: string;
  patient_id: string;
  patient_name: string;
  appointment_date: string;
  exam_name: string | null;
  doctor_id: string | null;
  doctor_name: string | null;
};


type AppointmentInsert = {
  patient_id: string;
  appointment_type: "exam" | "consultation";
  appointment_date: string;
  exam_name: string | null;
  doctor_id: string | null;
};

interface AppointmentDatabaseClient {
  from(table: "doctor_directory"): {
    select(columns: string): {
      order(
        column: string,
        options: { ascending: boolean },
      ): Promise<{ data: PublicDoctor[] | null; error: { message: string } | null }>;
    };
  };
  from(table: "appointments"): {
    insert(values: AppointmentInsert): Promise<{ error: { message: string } | null }>;
  };
}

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
    const db = context.supabase as unknown as AppointmentDatabaseClient;
    const { data, error } = await db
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
    const { userId } = context;
    const db = context.supabase as unknown as AppointmentDatabaseClient;
    ensureFutureOrToday(data.appointmentDate);

    const appointment: AppointmentInsert =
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

    const { error } = await db.from("appointments").insert(appointment);

    if (error) {
      throw new Error("Não foi possível solicitar o agendamento.");
    }

    return { success: true };
  });

export const listAppointments = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: appts, error } = await supabaseAdmin
      .from("appointments")
      .select("id, appointment_type, appointment_date, exam_name, patient_id, doctor_id")
      .order("appointment_date", { ascending: true });

    if (error) {
      throw new Error("Não foi possível carregar os agendamentos.");
    }

    const rows = appts ?? [];
    const patientIds = Array.from(new Set(rows.map((r) => r.patient_id)));
    const doctorIds = Array.from(
      new Set(rows.map((r) => r.doctor_id).filter((v): v is string => Boolean(v))),
    );

    const [{ data: patients }, { data: doctors }] = await Promise.all([
      patientIds.length
        ? supabaseAdmin.from("profiles").select("id, full_name").in("id", patientIds)
        : Promise.resolve({ data: [] as { id: string; full_name: string | null }[] }),
      doctorIds.length
        ? supabaseAdmin
            .from("doctor_directory")
            .select("id, full_name")
            .in("id", doctorIds)
        : Promise.resolve({ data: [] as { id: string; full_name: string | null }[] }),
    ]);

    const patientMap = new Map((patients ?? []).map((p) => [p.id, p.full_name]));
    const doctorMap = new Map((doctors ?? []).map((d) => [d.id, d.full_name]));

    const exams: AppointmentItem[] = [];
    const consultations: AppointmentItem[] = [];

    for (const r of rows) {
      const item: AppointmentItem = {
        id: r.id,
        patient_id: r.patient_id,
        patient_name: patientMap.get(r.patient_id) || "Paciente",
        appointment_date: r.appointment_date,
        exam_name: r.exam_name,
        doctor_id: r.doctor_id,
        doctor_name: r.doctor_id ? doctorMap.get(r.doctor_id) || "Médico" : null,
      };
      if (r.appointment_type === "exam") exams.push(item);
      else consultations.push(item);

    }

    return { exams, consultations };
  });

const updateExamSchema = z.object({
  id: z.string().uuid(),
  appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data válida"),
  examName: z.string().trim().min(2, "Informe o exame").max(120),
});

const updateConsultationSchema = z.object({
  id: z.string().uuid(),
  appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data válida"),
  doctorId: z.string().uuid("Selecione um médico"),
});

export const updateExamAppointment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => updateExamSchema.parse(input))
  .handler(async ({ data, context }) => {
    ensureFutureOrToday(data.appointmentDate);
    const { supabase, userId } = context;
    const { error } = await (supabase as any)
      .from("appointments")
      .update({ appointment_date: data.appointmentDate, exam_name: data.examName })
      .eq("id", data.id)
      .eq("patient_id", userId)
      .eq("appointment_type", "exam");
    if (error) throw new Error("Não foi possível atualizar o exame.");
    return { success: true };
  });

export const updateConsultationAppointment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => updateConsultationSchema.parse(input))
  .handler(async ({ data, context }) => {
    ensureFutureOrToday(data.appointmentDate);
    const { supabase, userId } = context;
    const { error } = await (supabase as any)
      .from("appointments")
      .update({ appointment_date: data.appointmentDate, doctor_id: data.doctorId })
      .eq("id", data.id)
      .eq("patient_id", userId)
      .eq("appointment_type", "consultation");
    if (error) throw new Error("Não foi possível atualizar a consulta.");
    return { success: true };
  });

export const deleteAppointment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { error } = await (supabase as any)
      .from("appointments")
      .delete()
      .eq("id", data.id)
      .eq("patient_id", userId);
    if (error) throw new Error("Não foi possível excluir o agendamento.");
    return { success: true };
  });
