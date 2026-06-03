import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  CalendarDays,
  ClipboardList,
  Stethoscope,
  ArrowLeft,
  Pencil,
  Trash2,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/hooks/use-auth";
import {
  listAppointments,
  updateExamAppointment,
  updateConsultationAppointment,
  deleteAppointment,
  getPublicDoctors,
  type AppointmentItem,
  type PublicDoctor,
} from "@/lib/appointments.functions";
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
  canEditId,
  onEdit,
  onDelete,
}: {
  items: AppointmentItem[];
  type: "exam" | "consultation";
  canEditId: string | undefined;
  onEdit: (item: AppointmentItem) => void;
  onDelete: (item: AppointmentItem) => void;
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
      {items.map((item) => {
        const isOwner = canEditId === item.patient_id;
        return (
          <li
            key={item.id}
            className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between"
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
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <CalendarDays className="h-4 w-4 text-primary" />
                {formatDate(item.appointment_date)}
              </div>
              {isOwner && (
                <div className="flex items-center gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => onEdit(item)}
                    aria-label="Editar"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => onDelete(item)}
                    aria-label="Excluir"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function AgendamentosPage() {
  const { user, loading: authLoading } = useAuth();
  const fetchList = useServerFn(listAppointments);
  const fetchDoctors = useServerFn(getPublicDoctors);
  const updateExam = useServerFn(updateExamAppointment);
  const updateConsultation = useServerFn(updateConsultationAppointment);
  const removeAppointment = useServerFn(deleteAppointment);

  const [exams, setExams] = useState<AppointmentItem[]>([]);
  const [consultations, setConsultations] = useState<AppointmentItem[]>([]);
  const [doctors, setDoctors] = useState<PublicDoctor[]>([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState<
    { type: "exam" | "consultation"; item: AppointmentItem } | null
  >(null);
  const [editDate, setEditDate] = useState("");
  const [editExam, setEditExam] = useState("");
  const [editDoctor, setEditDoctor] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState<AppointmentItem | null>(null);

  const reload = useCallback(() => {
    setLoading(true);
    return fetchList()
      .then((res) => {
        setExams(res.exams);
        setConsultations(res.consultations);
      })
      .catch(() => toast.error("Não foi possível carregar os agendamentos."))
      .finally(() => setLoading(false));
  }, [fetchList]);

  useEffect(() => {
    if (!user) return;
    reload();
    fetchDoctors()
      .then((res) => setDoctors(res.doctors))
      .catch(() => undefined);
  }, [user, reload, fetchDoctors]);

  const openEdit = (type: "exam" | "consultation", item: AppointmentItem) => {
    setEditing({ type, item });
    setEditDate(item.appointment_date);
    setEditExam(item.exam_name || "");
    setEditDoctor(item.doctor_id || "");
  };

  const submitEdit = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      if (editing.type === "exam") {
        await updateExam({
          data: { id: editing.item.id, appointmentDate: editDate, examName: editExam },
        });
      } else {
        await updateConsultation({
          data: { id: editing.item.id, appointmentDate: editDate, doctorId: editDoctor },
        });
      }
      toast.success("Agendamento atualizado!");
      setEditing(null);
      await reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro ao atualizar.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await removeAppointment({ data: { id: deleting.id } });
      toast.success("Agendamento excluído.");
      setDeleting(null);
      await reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro ao excluir.");
    }
  };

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
          Acompanhe, edite ou exclua os exames e consultas solicitados.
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
                <AppointmentList
                  items={exams}
                  type="exam"
                  canEditId={user.id}
                  onEdit={(i) => openEdit("exam", i)}
                  onDelete={(i) => setDeleting(i)}
                />
              )}
            </TabsContent>
            <TabsContent value="consultations" className="mt-6">
              {loading ? (
                <p className="text-sm text-muted-foreground">Carregando...</p>
              ) : (
                <AppointmentList
                  items={consultations}
                  type="consultation"
                  canEditId={user.id}
                  onEdit={(i) => openEdit("consultation", i)}
                  onDelete={(i) => setDeleting(i)}
                />
              )}
            </TabsContent>
          </Tabs>
        )}
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Editar {editing?.type === "exam" ? "exame" : "consulta"}
            </DialogTitle>
            <DialogDescription>Atualize os dados do agendamento.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-date">Data</Label>
              <Input
                id="edit-date"
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
              />
            </div>
            {editing?.type === "exam" ? (
              <div className="space-y-2">
                <Label htmlFor="edit-exam">Exame</Label>
                <Input
                  id="edit-exam"
                  value={editExam}
                  onChange={(e) => setEditExam(e.target.value)}
                  placeholder="Ex: Hemograma"
                />
              </div>
            ) : (
              <div className="space-y-2">
                <Label>Médico</Label>
                <Select value={editDoctor} onValueChange={setEditDoctor}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um médico" />
                  </SelectTrigger>
                  <SelectContent>
                    {doctors.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.full_name}
                        {d.specialty ? ` — ${d.specialty}` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancelar
            </Button>
            <Button onClick={submitEdit} disabled={saving}>
              {saving ? "Salvando..." : "Salvar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir agendamento?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
