import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { ShieldCheck, Clock, Award, CalendarCheck } from "lucide-react";
import hero from "@/assets/hero-clinic.jpg";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10" style={{ background: "var(--gradient-soft)" }} />
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-28">
        <div className="flex flex-col justify-center">
          <span className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
            <span className="h-2 w-2 rounded-full bg-accent" /> Atendimento humanizado desde 2005
          </span>
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Cuidando da sua{" "}
            <span className="bg-clip-text text-transparent" style={{ backgroundImage: "var(--gradient-hero)" }}>
              saúde
            </span>{" "}
            com excelência
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Na Clínica Vida+ unimos tecnologia de ponta e um atendimento próximo
            para cuidar de você e da sua família em todas as fases da vida.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" asChild>
              <a href="#agendar">Agendar consulta</a>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href="#servicos">Nossos serviços</a>
            </Button>
            <Button size="lg" variant="secondary" asChild>
              <Link to="/agendamentos">
                <CalendarCheck className="h-4 w-4" /> Meus agendamentos
              </Link>
            </Button>
          </div>
          <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-border pt-8">
            {[
              { icon: Award, k: "20+", v: "Anos de história" },
              { icon: ShieldCheck, k: "50k+", v: "Pacientes atendidos" },
              { icon: Clock, k: "24/7", v: "Pronto atendimento" },
            ].map(({ icon: Icon, k, v }) => (
              <div key={v}>
                <Icon className="mb-2 h-5 w-5 text-accent" />
                <dt className="text-2xl font-bold text-foreground">{k}</dt>
                <dd className="text-xs text-muted-foreground">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative">
          <div className="absolute -inset-4 -z-10 rounded-[2rem] opacity-30 blur-3xl" style={{ background: "var(--gradient-hero)" }} />
          <img
            src={hero}
            alt="Médico sorridente em corredor da Clínica Vida+"
            width={1600}
            height={1100}
            className="h-full w-full rounded-3xl object-cover shadow-[var(--shadow-soft)]"
          />
        </div>
      </div>
    </section>
  );
}
