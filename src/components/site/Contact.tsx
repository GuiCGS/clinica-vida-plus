import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CalendarDays, CalendarCheck, ClipboardList, MapPin, Phone, Mail, Clock, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/hooks/use-auth";
import {
  getPublicDoctors,
  scheduleAppointment,
  type PublicDoctor,
} from "@/lib/appointments.functions";
import { toast } from "sonner";

export function Contact() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fetchDoctors = useServerFn(getPublicDoctors);
  const createAppointment = useServerFn(scheduleAppointment);
  const [open, setOpen] = useState(false);
  const [doctors, setDoctors] = useState<PublicDoctor[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    if (!open || !user) return;

    let active = true;
    setLoadingDoctors(true);
    fetchDoctors()
      .then((result) => {
        if (active) setDoctors(result.doctors);
      })
      .catch(() => toast.error("Não foi possível carregar os médicos cadastrados."))
      .finally(() => {
        if (active) setLoadingDoctors(false);
      });

    return () => {
      active = false;
    };
  }, [fetchDoctors, open, user]);

  const handleExamSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) {
      toast.error("Faça login para solicitar um agendamento.");
      return;
    }

    const form = event.currentTarget;
    const data = new FormData(form);
    const appointmentDate = String(data.get("examDate") || "");
    const examName = String(data.get("examName") || "").trim();

    setScheduling(true);
    try {
      await createAppointment({ data: { appointmentType: "exam", appointmentDate, examName } });
      toast.success("Agendamento de exame solicitado com sucesso!");
      form.reset();
      setOpen(false);
      navigate({ to: "/agendamentos" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível solicitar o exame.");
    } finally {
      setScheduling(false);
    }
  };

  const handleConsultationSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) {
      toast.error("Faça login para solicitar um agendamento.");
      return;
    }

    const form = event.currentTarget;
    const data = new FormData(form);
    const appointmentDate = String(data.get("consultationDate") || "");

    if (!selectedDoctor) {
      toast.error("Selecione um médico para continuar.");
      return;
    }

    setScheduling(true);
    try {
      await createAppointment({
        data: { appointmentType: "consultation", appointmentDate, doctorId: selectedDoctor },
      });
      toast.success("Consulta solicitada com sucesso!");
      form.reset();
      setSelectedDoctor("");
      setOpen(false);
      navigate({ to: "/agendamentos" });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Não foi possível solicitar a consulta.",
      );
    } finally {
      setScheduling(false);
    }
  };

  return (
    <section id="contato" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-[var(--shadow-card)]">
          <div className="grid lg:grid-cols-2">
            <div
              id="agendar"
              className="relative p-8 text-primary-foreground sm:p-12"
              style={{ background: "var(--gradient-hero)" }}
            >
              <h2 className="text-3xl font-bold">Agende sua consulta</h2>
              <p className="mt-2 text-primary-foreground/80">
                Entre em contato e cuide da sua saúde hoje mesmo.
              </p>
              <ul className="mt-10 space-y-5 text-sm">
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5" />
                  <span>
                    Av. da Saúde, 1000 — Centro
                    <br />
                    São Paulo, SP
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="h-5 w-5" /> (11) 4000-1234
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="h-5 w-5" /> contato@clinicavidamais.com.br
                </li>
                <li className="flex items-center gap-3">
                  <Clock className="h-5 w-5" /> Seg–Sáb · 07h às 20h
                </li>
              </ul>
            </div>
            <div className="flex flex-col justify-center gap-6 p-8 sm:p-12">
              <div>
                <p className="text-sm font-semibold uppercase text-primary">Atendimento online</p>
                <h3 className="mt-2 text-3xl font-bold text-foreground">
                  Solicite seu agendamento
                </h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  Escolha entre exame laboratorial ou consulta médica e informe a melhor data para
                  atendimento.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-border bg-background p-4">
                  <ClipboardList className="h-6 w-6 text-primary" />
                  <p className="mt-3 font-semibold text-foreground">Agendamento de exames</p>
                  <p className="mt-1 text-sm text-muted-foreground">Data e tipo de exame.</p>
                </div>
                <div className="rounded-2xl border border-border bg-background p-4">
                  <Stethoscope className="h-6 w-6 text-primary" />
                  <p className="mt-3 font-semibold text-foreground">Agendamento de consulta</p>
                  <p className="mt-1 text-sm text-muted-foreground">Data e médico cadastrado.</p>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Dialog open={open} onOpenChange={setOpen}>
                  <DialogTrigger asChild>
                    <Button type="button" size="lg" className="w-full">
                      <CalendarDays className="h-4 w-4" /> Solicitar agendamento
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Solicitar agendamento</DialogTitle>
                    <DialogDescription>
                      Separe seu pedido por exame ou consulta e acompanhe o retorno da clínica.
                    </DialogDescription>
                  </DialogHeader>

                  {!user ? (
                    <div className="rounded-2xl border border-border bg-muted/40 p-5 text-center">
                      <p className="font-semibold text-foreground">
                        Entre na sua conta para agendar.
                      </p>
                      <p className="mt-2 text-sm text-muted-foreground">
                        O agendamento precisa ficar vinculado ao seu cadastro de paciente.
                      </p>
                      <Button asChild className="mt-5">
                        <Link to="/auth">Entrar ou cadastrar</Link>
                      </Button>
                    </div>
                  ) : (
                    <Tabs defaultValue="exam" className="w-full">
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="exam">Agendamento de exames</TabsTrigger>
                        <TabsTrigger value="consultation">Agendamento de consulta</TabsTrigger>
                      </TabsList>

                      <TabsContent value="exam" className="mt-5">
                        <form className="space-y-4" onSubmit={handleExamSubmit} noValidate>
                          <div className="grid gap-2">
                            <Label htmlFor="examDate">Data</Label>
                            <Input id="examDate" name="examDate" type="date" min={today} required />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="examName">Qual foi o exame?</Label>
                            <Input
                              id="examName"
                              name="examName"
                              placeholder="Ex.: Hemograma, glicemia, raio-x"
                              required
                            />
                          </div>
                          <Button type="submit" className="w-full" disabled={scheduling}>
                            {scheduling ? "Solicitando..." : "Solicitar exame"}
                          </Button>
                        </form>
                      </TabsContent>

                      <TabsContent value="consultation" className="mt-5">
                        <form className="space-y-4" onSubmit={handleConsultationSubmit} noValidate>
                          <div className="grid gap-2">
                            <Label htmlFor="consultationDate">Data</Label>
                            <Input
                              id="consultationDate"
                              name="consultationDate"
                              type="date"
                              min={today}
                              required
                            />
                          </div>
                          <div className="grid gap-2">
                            <Label>Médico cadastrado</Label>
                            <Select
                              value={selectedDoctor}
                              onValueChange={setSelectedDoctor}
                              disabled={loadingDoctors || doctors.length === 0}
                            >
                              <SelectTrigger>
                                <SelectValue
                                  placeholder={
                                    loadingDoctors ? "Carregando médicos..." : "Selecione um médico"
                                  }
                                />
                              </SelectTrigger>
                              <SelectContent>
                                {doctors.map((doctor) => (
                                  <SelectItem key={doctor.id} value={doctor.id}>
                                    {doctor.full_name || "Médico"} —{" "}
                                    {doctor.specialty || "Especialidade não informada"}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            {!loadingDoctors && doctors.length === 0 && (
                              <p className="text-sm text-muted-foreground">
                                Nenhum médico cadastrado no momento.
                              </p>
                            )}
                          </div>
                          <Button
                            type="submit"
                            className="w-full"
                            disabled={scheduling || loadingDoctors || doctors.length === 0}
                          >
                            {scheduling ? "Solicitando..." : "Marcar consulta"}
                          </Button>
                        </form>
                      </TabsContent>
                    </Tabs>
                  )}
                </DialogContent>
              </Dialog>
                <Button size="lg" variant="secondary" asChild className="w-full">
                  <Link to="/agendamentos">
                    <CalendarCheck className="h-4 w-4" /> Meus agendamentos
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
