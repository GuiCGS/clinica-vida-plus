import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export function Contact() {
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
            <form className="space-y-5 p-8 sm:p-12" onSubmit={(e) => e.preventDefault()}>
              <div className="grid gap-2">
                <Label htmlFor="nome">Nome completo</Label>
                <Input id="nome" placeholder="Seu nome" required />
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="email">E-mail</Label>
                  <Input id="email" type="email" placeholder="voce@email.com" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="tel">Telefone</Label>
                  <Input id="tel" placeholder="(11) 90000-0000" />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="msg">Mensagem</Label>
                <Textarea id="msg" rows={4} placeholder="Conte-nos como podemos ajudar" />
              </div>
              <Button type="submit" size="lg" className="w-full">Solicitar agendamento</Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
