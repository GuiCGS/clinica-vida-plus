import { CheckCircle2 } from "lucide-react";

const features = [
  "Equipe médica certificada e em constante atualização",
  "Equipamentos de última geração",
  "Ambiente acolhedor e acessível",
  "Atendimento por convênios e particular",
];

export function About() {
  return (
    <section id="sobre" className="bg-brand-soft/40 py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-accent">Sobre nós</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Saúde feita por pessoas, para pessoas
          </h2>
          <p className="mt-4 text-muted-foreground">
            A Clínica Vida+ nasceu com a missão de transformar o cuidado em saúde
            em uma experiência simples, acolhedora e eficiente. Acreditamos que
            cada paciente merece atenção personalizada e respeito em cada etapa do tratamento.
          </p>
          <ul className="mt-8 space-y-3">
            {features.map((f) => (
              <li key={f} className="flex items-start gap-3 text-sm text-foreground">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                {f}
              </li>
            ))}
          </ul>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            { k: "98%", v: "Satisfação dos pacientes" },
            { k: "120+", v: "Profissionais" },
            { k: "30+", v: "Convênios aceitos" },
            { k: "20", v: "Anos de cuidado" },
          ].map((s) => (
            <div key={s.v} className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)]">
              <div className="text-3xl font-bold text-primary">{s.k}</div>
              <div className="mt-1 text-sm text-muted-foreground">{s.v}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
