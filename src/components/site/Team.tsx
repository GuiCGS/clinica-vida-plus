import d1 from "@/assets/doctor-1.jpg";
import d2 from "@/assets/doctor-2.jpg";
import d3 from "@/assets/doctor-3.jpg";

const team = [
  { img: d1, name: "Dra. Ana Souza", role: "Cardiologista", crm: "CRM 12345" },
  { img: d2, name: "Dr. Bruno Lima", role: "Clínico Geral", crm: "CRM 23456" },
  { img: d3, name: "Dra. Helena Reis", role: "Pediatra", crm: "CRM 34567" },
];

export function Team() {
  return (
    <section id="equipe" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-accent">Nossa equipe</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Profissionais em quem você pode confiar
          </h2>
        </div>
        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {team.map((p) => (
            <article key={p.name} className="overflow-hidden rounded-3xl border border-border bg-card shadow-[var(--shadow-card)]">
              <img src={p.img} alt={p.name} width={800} height={900} loading="lazy" className="aspect-[4/5] w-full object-cover" />
              <div className="p-6">
                <h3 className="text-lg font-semibold text-foreground">{p.name}</h3>
                <p className="text-sm text-primary">{p.role}</p>
                <p className="mt-1 text-xs text-muted-foreground">{p.crm}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
