import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type UserRow = {
  id: string;
  full_name: string | null;
  phone: string | null;
  cpf: string | null;
  role: string;
  specialty: string | null;
  crm: string | null;
  birth_date: string | null;
  created_at: string;
};

export const listUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("profiles")
      .select("id, full_name, phone, cpf, role, specialty, crm, birth_date, created_at")
      .order("full_name", { ascending: true });
    if (error) throw new Error("Não foi possível carregar os usuários.");

    const all = (data ?? []) as UserRow[];
    return {
      patients: all.filter((u) => u.role !== "doctor"),
      doctors: all.filter((u) => u.role === "doctor"),
    };
  });

const updateUserSchema = z.object({
  id: z.string().uuid(),
  full_name: z.string().trim().min(1).max(120),
  phone: z.string().trim().max(40).optional().nullable(),
  cpf: z.string().trim().max(20).optional().nullable(),
  birth_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .nullable()
    .or(z.literal("")),
  specialty: z.string().trim().max(120).optional().nullable(),
  crm: z.string().trim().max(40).optional().nullable(),
});

export const updateUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => updateUserSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const payload: Record<string, unknown> = {
      full_name: data.full_name,
      phone: data.phone || null,
      cpf: data.cpf || null,
      birth_date: data.birth_date ? data.birth_date : null,
      specialty: data.specialty || null,
      crm: data.crm || null,
    };
    const { error } = await supabaseAdmin
      .from("profiles")
      .update(payload)
      .eq("id", data.id);
    if (error) throw new Error("Não foi possível atualizar o usuário.");
    return { success: true };
  });

export const deleteUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: authErr } = await supabaseAdmin.auth.admin.deleteUser(data.id);
    if (authErr) {
      // fallback: at least remove profile row
      await supabaseAdmin.from("profiles").delete().eq("id", data.id);
    }
    return { success: true };
  });
