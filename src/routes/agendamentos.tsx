import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CalendarDays, ClipboardList, Stethoscope, ArrowLeft } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { listAppointments, type AppointmentItem } from "@/lib/appointments.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/agendamentos")({
  component: AgendamentosPage,
  head: () => ({
    meta: [
      { title: "Agendamentos · Clínica Vida+" },
      { name: "description", content: "Lista de exames e consultas agendadas." },
    ],
  }),
});

function formatDate(date: string) {
  const [y, m, d] = date.split("-");
  return `${d}/${m}/${y}`;
}

function AppointmentList({
  items,
  type,
}: {
  items: AppointmentItem[];
  type: "exam" | "consultation";
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-10 text-center">
        <p className="text-sm text-muted-foreground">
          Nenhum {type === "exam" ? "exame" : "consulta"} agendado ainda.
        </p>
      </div>
    );
  }
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li
          key={item.id}
          className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              {type === "exam" ? (
                <ClipboardList className="h-5 w-5" />
              ) : (
                <Stethoscope className="h-5 w-5" />
              )}
            </span>
            <div>
              <p className="font-semibold text-foreground">{item.patient_name}</p>
              <p className="text-sm text-muted-foreground">
                {type === "exam"
                  ? item.exam_name || "Exame"
                  : `Consulta com ${item.doctor_name || "Médico"}`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <CalendarDays className="h-4 w-4 text-primary" />
            {formatDate(item.appointment_date)}
          </div>
        </li>
      ))}
    </ul>
  );
}

function AgendamentosPage() {
  const { user, loading: authLoading } = useAuth();
  const fetchList = useServerFn(listAppointments);
  const [exams, setExams] = useState<AppointmentItem[]>([]);
  const [consultations, setConsultations] = useState<AppointmentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setLoading(true);
    fetchList()
      .then((res) => {
        if (!active) return;
        setExams(res.exams);
        setConsultations(res.consultations);
      })
      .catch(() => toast.error("Não foi possível carregar os agendamentos."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [fetchList, user]);

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <Button asChild variant="ghost" size="sm" className="mb-6">
          <Link to="/">
            <ArrowLeft className="h-4 w-4" /> Voltar
          </Link>
        </Button>
        <h1 className="text-3xl font-bold text-foreground">Agendamentos</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Acompanhe os exames e consultas solicitados pelos pacientes.
        </p>

        {authLoading ? (
          <p className="mt-10 text-sm text-muted-foreground">Carregando...</p>
        ) : !user ? (
          <div className="mt-10 rounded-2xl border border-border bg-card p-8 text-center">
            <p className="font-semibold">Entre na sua conta para ver os agendamentos.</p>
            <Button asChild className="mt-5">
              <Link to="/auth">Entrar ou cadastrar</Link>
            </Button>
          </div>
        ) : (
          <Tabs defaultValue="exams" className="mt-8">
            <TabsList className="grid w-full grid-cols-2 sm:w-auto">
              <TabsTrigger value="exams">Exames ({exams.length})</TabsTrigger>
              <TabsTrigger value="consultations">
                Consultas ({consultations.length})
              </TabsTrigger>
            </TabsList>
            <TabsContent value="exams" className="mt-6">
              {loading ? (
                <p className="text-sm text-muted-foreground">Carregando...</p>
              ) : (
                <AppointmentList items={exams} type="exam" />
              )}
            </TabsContent>
            <TabsContent value="consultations" className="mt-6">
              {loading ? (
                <p className="text-sm text-muted-foreground">Carregando...</p>
              ) : (
                <AppointmentList items={consultations} type="consultation" />
              )}
            </TabsContent>
          </Tabs>
        )}
      </div>
    </main>
  );
}
