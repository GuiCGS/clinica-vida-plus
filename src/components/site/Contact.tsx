import { useEffect, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CalendarDays, ClipboardList, MapPin, Phone, Mail, Clock, Stethoscope } from "lucide-react";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/use-auth";
import { getPublicDoctors, scheduleAppointment, type PublicDoctor } from "@/lib/appointments.functions";
import { toast } from "sonner";

export function Contact() {
  const { user } = useAuth();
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
      await createAppointment({ data: { appointmentType: "consultation", appointmentDate, doctorId: selectedDoctor } });
      toast.success("Consulta solicitada com sucesso!");
      form.reset();
      setSelectedDoctor("");
      setOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível solicitar a consulta.");
    } finally {
      setScheduling(false);
    }
  };

  return (
    <section id="contato" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-[var(--shadow-card)]">
          <div className="grid lg:grid-cols-2">
            <div id="agendar" className="relative p-8 text-primary-foreground sm:p-12" style={{ background: "var(--gradient-hero)" }}>
              <h2 className="text-3xl font-bold">Agende sua consulta</h2>
              <p className="mt-2 text-primary-foreground/80">
                Entre em contato e cuide da sua saúde hoje mesmo.
              </p>
              <ul className="mt-10 space-y-5 text-sm">
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5" />
                  <span>Av. da Saúde, 1000 — Centro<br />São Paulo, SP</span>
                </li>
                <li className="flex items-center gap-3"><Phone className="h-5 w-5" /> (11) 4000-1234</li>
                <li className="flex items-center gap-3"><Mail className="h-5 w-5" /> contato@clinicavidamais.com.br</li>
                <li className="flex items-center gap-3"><Clock className="h-5 w-5" /> Seg–Sáb · 07h às 20h</li>
              </ul>
            </div>
            <form className="space-y-5 p-8 sm:p-12" onSubmit={handleSubmit} noValidate>
              {sent && (
                <div className="flex items-start gap-3 rounded-xl border border-accent/30 bg-accent/10 p-4 text-sm text-foreground">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  <div>
                    <p className="font-semibold">Pedido enviado!</p>
                    <p className="text-muted-foreground">Nossa equipe entrará em contato em até 24h.</p>
                  </div>
                </div>
              )}
              <div className="grid gap-2">
                <Label htmlFor="nome">Nome completo</Label>
                <Input id="nome" name="nome" placeholder="Seu nome" required />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="email">E-mail</Label>
                  <Input id="email" name="email" type="email" placeholder="voce@email.com" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="tel">Telefone</Label>
                  <Input id="tel" name="tel" placeholder="(11) 90000-0000" />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="msg">Mensagem</Label>
                <Textarea id="msg" name="msg" rows={4} placeholder="Conte-nos como podemos ajudar" />
              </div>
              <Button type="submit" size="lg" className="w-full">Solicitar agendamento</Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
