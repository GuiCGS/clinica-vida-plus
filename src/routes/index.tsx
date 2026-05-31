import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Hero } from "@/components/site/Hero";
import { Services } from "@/components/site/Services";
import { About } from "@/components/site/About";
import { Team } from "@/components/site/Team";
import { Contact } from "@/components/site/Contact";
import { Footer } from "@/components/site/Footer";
import { Toaster } from "@/components/ui/sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Clínica Vida+ | Cuidando da sua saúde com excelência" },
      { name: "description", content: "Clínica Vida+: atendimento médico humanizado, mais de 20 especialidades, equipe qualificada e exames com tecnologia de ponta." },
      { property: "og:title", content: "Clínica Vida+ | Cuidando da sua saúde com excelência" },
      { property: "og:description", content: "Atendimento médico humanizado, mais de 20 especialidades e exames com tecnologia de ponta." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <Hero />
        <Services />
        <About />
        <Team />
        <Contact />
      </main>
      <Footer />
      <Toaster richColors position="top-center" />
    </div>
  );
}
