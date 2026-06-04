import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { Plus, User, Stethoscope } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

const signInSchema = z.object({
  email: z.string().trim().email("E-mail inválido").max(255),
  password: z.string().min(6, "A senha precisa ter ao menos 6 caracteres").max(72),
});

const patientSchema = signInSchema.extend({
  fullName: z.string().trim().min(2, "Informe seu nome").max(100),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  birthDate: z.string().min(1, "Informe a data de nascimento"),
});

const doctorSchema = signInSchema.extend({
  fullName: z.string().trim().min(2, "Informe seu nome").max(100),
  cpf: z.string().trim().min(11, "CPF inválido").max(14),
  phone: z.string().trim().min(8, "Telefone inválido").max(20),
  crm: z.string().trim().min(3, "Informe o CRM").max(20),
  specialty: z.string().trim().min(2, "Informe a especialidade").max(100),
  birthDate: z.string().min(1, "Informe a data de nascimento"),
});

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar ou cadastrar | Clínica Vida+" },
      { name: "description", content: "Acesse sua conta da Clínica Vida+ ou crie uma nova para agendar consultas." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<"login" | "signup">("login");
  const [signupRole, setSignupRole] = useState<"patient" | "doctor">("patient");

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const parsed = signInSchema.safeParse({
      email: data.get("email"),
      password: data.get("password"),
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword(parsed.data);
    setLoading(false);
    if (error) {
      toast.error(error.message === "Invalid login credentials"
        ? "E-mail ou senha incorretos."
        : error.message);
      return;
    }
    toast.success("Login realizado! Você está online.");
    navigate({ to: "/" });
  };

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);

    const base = {
      email: data.get("email"),
      password: data.get("password"),
      fullName: data.get("fullName"),
    };

    let metadata: Record<string, string> = {};
    let email = "";
    let password = "";

    if (signupRole === "patient") {
      const parsed = patientSchema.safeParse({
        ...base,
        phone: data.get("phone") || "",
        birthDate: data.get("birthDate"),
      });
      if (!parsed.success) {
        toast.error(parsed.error.issues[0].message);
        return;
      }
      email = parsed.data.email;
      password = parsed.data.password;
      metadata = {
        full_name: parsed.data.fullName,
        phone: parsed.data.phone ?? "",
        birth_date: parsed.data.birthDate,
        role: "patient",
      };
    } else {
      const parsed = doctorSchema.safeParse({
        ...base,
        cpf: data.get("cpf"),
        phone: data.get("phone"),
        crm: data.get("crm"),
        specialty: data.get("specialty"),
        birthDate: data.get("birthDate"),
      });
      if (!parsed.success) {
        toast.error(parsed.error.issues[0].message);
        return;
      }
      email = parsed.data.email;
      password = parsed.data.password;
      metadata = {
        full_name: parsed.data.fullName,
        phone: parsed.data.phone,
        cpf: parsed.data.cpf,
        crm: parsed.data.crm,
        specialty: parsed.data.specialty,
        birth_date: parsed.data.birthDate,
        role: "doctor",
      };
    }

    setLoading(true);
    const { data: signUpData, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        data: metadata,
      },
    });
    setLoading(false);
    if (error) {
      toast.error(error.message.includes("registered")
        ? "Este e-mail já está cadastrado."
        : error.message);
      return;
    }
    toast.success("Cadastrado com sucesso! Você está online.");
    if (signUpData.session) {
      navigate({ to: "/" });
    } else {
      setTab("login");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12" style={{ background: "var(--gradient-soft)" }}>
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[var(--shadow-soft)]">
            <Plus className="h-5 w-5" strokeWidth={3} />
          </span>
          <span className="text-xl font-semibold tracking-tight text-foreground">
            Clínica Vida<span className="text-accent">+</span>
          </span>
        </Link>

        <div className="rounded-3xl border border-border bg-card p-8 shadow-[var(--shadow-card)]">
          <Tabs value={tab} onValueChange={(v) => setTab(v as "login" | "signup")}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Entrar</TabsTrigger>
              <TabsTrigger value="signup">Cadastrar</TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="mt-6">
              <form onSubmit={handleSignIn} className="space-y-4" noValidate>
                <div className="grid gap-2">
                  <Label htmlFor="login-email">E-mail</Label>
                  <Input id="login-email" name="email" type="email" autoComplete="email" placeholder="voce@email.com" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="login-password">Senha</Label>
                  <Input id="login-password" name="password" type="password" autoComplete="current-password" placeholder="••••••••" required />
                </div>
                <Button type="submit" size="lg" className="w-full" disabled={loading}>
                  {loading ? "Entrando..." : "Entrar"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup" className="mt-6 space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSignupRole("patient")}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                    signupRole === "patient"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <User className="h-4 w-4" /> Paciente
                </button>
                <button
                  type="button"
                  onClick={() => setSignupRole("doctor")}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                    signupRole === "doctor"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Stethoscope className="h-4 w-4" /> Médico
                </button>
              </div>

              {signupRole === "patient" ? (
                <form onSubmit={handleSignUp} className="space-y-4" noValidate key="patient">
                  <div className="grid gap-2">
                    <Label htmlFor="p-name">Nome completo</Label>
                    <Input id="p-name" name="fullName" placeholder="Seu nome" required />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-2">
                      <Label htmlFor="p-phone">Telefone (opcional)</Label>
                      <Input id="p-phone" name="phone" placeholder="(11) 90000-0000" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="p-birth">Data de nascimento</Label>
                      <Input id="p-birth" name="birthDate" type="date" required />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="p-email">E-mail</Label>
                    <Input id="p-email" name="email" type="email" autoComplete="email" placeholder="voce@email.com" required />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="p-password">Senha</Label>
                    <Input id="p-password" name="password" type="password" autoComplete="new-password" placeholder="Mínimo 6 caracteres" required />
                  </div>
                  <Button type="submit" size="lg" className="w-full" disabled={loading}>
                    {loading ? "Criando conta..." : "Cadastrar como paciente"}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleSignUp} className="space-y-4" noValidate key="doctor">
                  <div className="grid gap-2">
                    <Label htmlFor="d-name">Nome completo</Label>
                    <Input id="d-name" name="fullName" placeholder="Dr(a). Seu nome" required />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-2">
                      <Label htmlFor="d-cpf">CPF</Label>
                      <Input id="d-cpf" name="cpf" placeholder="000.000.000-00" required />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="d-phone">Telefone</Label>
                      <Input id="d-phone" name="phone" placeholder="(11) 90000-0000" required />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-2">
                      <Label htmlFor="d-email">Gmail</Label>
                      <Input id="d-email" name="email" type="email" autoComplete="email" placeholder="voce@gmail.com" required />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="d-birth">Data de nascimento</Label>
                      <Input id="d-birth" name="birthDate" type="date" required />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-2">
                      <Label htmlFor="d-crm">CRM</Label>
                      <Input id="d-crm" name="crm" placeholder="CRM/SP 000000" required />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="d-specialty">Especialidade</Label>
                      <Input id="d-specialty" name="specialty" placeholder="Cardiologia" required />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="d-password">Senha</Label>
                    <Input id="d-password" name="password" type="password" autoComplete="new-password" placeholder="Mínimo 6 caracteres" required />
                  </div>
                  <Button type="submit" size="lg" className="w-full" disabled={loading}>
                    {loading ? "Criando conta..." : "Cadastrar como médico"}
                  </Button>
                </form>
              )}
            </TabsContent>
          </Tabs>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Ao continuar você concorda com nossos termos de uso.
        </p>
      </div>
    </div>
  );
}
