import { Heart, Stethoscope, Baby, Brain, Bone, Eye, Activity, Syringe } from "lucide-react";

const services = [
  { icon: Heart, title: "Cardiologia", desc: "Prevenção e tratamento de doenças cardiovasculares." },
  { icon: Baby, title: "Pediatria", desc: "Cuidado completo para crianças e adolescentes." },
  { icon: Brain, title: "Neurologia", desc: "Diagnóstico e tratamento do sistema nervoso." },
  { icon: Bone, title: "Ortopedia", desc: "Tratamento de lesões, fraturas e dores articulares." },
  { icon: Eye, title: "Oftalmologia", desc: "Exames de vista e cirurgias especializadas." },
  { icon: Stethoscope, title: "Clínica Geral", desc: "Avaliação ampla e encaminhamentos médicos." },
  { icon: Activity, title: "Exames", desc: "Laboratório próprio com resultados rápidos." },
  { icon: Syringe, title: "Vacinação", desc: "Calendário completo para todas as idades." },
];

export function Services() {
  return (
    <section id="servicos" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-accent">Especialidades</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Cuidado completo em um só lugar
          </h2>
          <p className="mt-4 text-muted-foreground">
            Mais de 20 especialidades médicas com profissionais altamente qualificados.
          </p>
        </div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map(({ icon: Icon, title, desc }) => (
            <article
              key={title}
              className="group relative rounded-2xl border border-border bg-card p-6 transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-[var(--shadow-card)]"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="text-base font-semibold text-foreground">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
