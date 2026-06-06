import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Pencil, Trash2, Users, Stethoscope, TrendingUp } from "lucide-react";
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
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/hooks/use-auth";
import {
  listUsers,
  updateUser,
  deleteUser,
  type UserRow,
} from "@/lib/users.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/usuarios")({
  component: UsuariosPage,
  head: () => ({
    meta: [
      { title: "Usuários · Clínica Vida+" },
      { name: "description", content: "Gestão de pacientes e médicos cadastrados." },
    ],
  }),
});

function formatDate(date: string | null) {
  if (!date) return "—";
  const [y, m, d] = date.split("-");
  return `${d}/${m}/${y}`;
}

function ageFromBirth(birth: string | null): number | null {
  if (!birth) return null;
  const d = new Date(`${birth}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return age;
}

function StatsCard({
  title,
  list,
}: {
  title: string;
  list: UserRow[];
}) {
  const withAge = list
    .map((u) => ({ u, age: ageFromBirth(u.birth_date) }))
    .filter((x): x is { u: UserRow; age: number } => x.age !== null);
  const oldest = withAge.reduce<typeof withAge[number] | null>(
    (acc, cur) => (!acc || cur.age > acc.age ? cur : acc),
    null,
  );
  const youngest = withAge.reduce<typeof withAge[number] | null>(
    (acc, cur) => (!acc || cur.age < acc.age ? cur : acc),
    null,
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <TrendingUp className="h-4 w-4 text-primary" /> {title}
        </CardTitle>
        <CardDescription>Total cadastrados: {list.length}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div>
          <p className="text-muted-foreground">Mais velho</p>
          <p className="font-semibold">
            {oldest
              ? `${oldest.u.full_name || "Sem nome"} — ${oldest.age} anos`
              : "Sem dados de nascimento"}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Mais novo</p>
          <p className="font-semibold">
            {youngest
              ? `${youngest.u.full_name || "Sem nome"} — ${youngest.age} anos`
              : "Sem dados de nascimento"}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function UserTable({
  rows,
  kind,
  onEdit,
  onDelete,
}: {
  rows: UserRow[];
  kind: "patient" | "doctor";
  onEdit: (u: UserRow) => void;
  onDelete: (u: UserRow) => void;
}) {
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-10 text-center">
        <p className="text-sm text-muted-foreground">
          Nenhum {kind === "patient" ? "paciente" : "médico"} cadastrado.
        </p>
      </div>
    );
  }
  return (
    <div className="rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Nascimento</TableHead>
            <TableHead>Idade</TableHead>
            <TableHead>Telefone</TableHead>
            {kind === "doctor" ? (
              <>
                <TableHead>Especialidade</TableHead>
                <TableHead>CRM</TableHead>
              </>
            ) : (
              <TableHead>CPF</TableHead>
            )}
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((u) => {
            const age = ageFromBirth(u.birth_date);
            return (
              <TableRow key={u.id}>
                <TableCell className="font-medium">{u.full_name || "—"}</TableCell>
                <TableCell>{formatDate(u.birth_date)}</TableCell>
                <TableCell>{age ?? "—"}</TableCell>
                <TableCell>{u.phone || "—"}</TableCell>
                {kind === "doctor" ? (
                  <>
                    <TableCell>{u.specialty || "—"}</TableCell>
                    <TableCell>{u.crm || "—"}</TableCell>
                  </>
                ) : (
                  <TableCell>{u.cpf || "—"}</TableCell>
                )}
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => onEdit(u)}
                      aria-label="Editar"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => onDelete(u)}
                      aria-label="Excluir"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

function UsuariosPage() {
  const { user, loading: authLoading } = useAuth();
  const fetchUsers = useServerFn(listUsers);
  const saveUser = useServerFn(updateUser);
  const removeUser = useServerFn(deleteUser);

  const [patients, setPatients] = useState<UserRow[]>([]);
  const [doctors, setDoctors] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState<UserRow | null>(null);
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    cpf: "",
    birth_date: "",
    specialty: "",
    crm: "",
  });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<UserRow | null>(null);

  const reload = useCallback(() => {
    setLoading(true);
    return fetchUsers()
      .then((res) => {
        setPatients(res.patients);
        setDoctors(res.doctors);
      })
      .catch(() => toast.error("Não foi possível carregar os usuários."))
      .finally(() => setLoading(false));
  }, [fetchUsers]);

  useEffect(() => {
    if (!user) return;
    reload();
  }, [user, reload]);

  const openEdit = (u: UserRow) => {
    setEditing(u);
    setForm({
      full_name: u.full_name || "",
      phone: u.phone || "",
      cpf: u.cpf || "",
      birth_date: u.birth_date || "",
      specialty: u.specialty || "",
      crm: u.crm || "",
    });
  };

  const submitEdit = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await saveUser({
        data: {
          id: editing.id,
          full_name: form.full_name,
          phone: form.phone,
          cpf: form.cpf,
          birth_date: form.birth_date || null,
          specialty: form.specialty,
          crm: form.crm,
        },
      });
      toast.success("Usuário atualizado!");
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
      await removeUser({ data: { id: deleting.id } });
      toast.success("Usuário excluído.");
      setDeleting(null);
      await reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro ao excluir.");
    }
  };

  const isDoctor = editing?.role === "doctor";
  const counts = useMemo(
    () => ({ p: patients.length, d: doctors.length }),
    [patients, doctors],
  );

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <Button asChild variant="ghost" size="sm" className="mb-6">
          <Link to="/">
            <ArrowLeft className="h-4 w-4" /> Voltar
          </Link>
        </Button>
        <h1 className="text-3xl font-bold text-foreground">Usuários cadastrados</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Gerencie pacientes e médicos, edite informações e veja estatísticas.
        </p>

        {authLoading ? (
          <p className="mt-10 text-sm text-muted-foreground">Carregando...</p>
        ) : !user ? (
          <div className="mt-10 rounded-2xl border border-border bg-card p-8 text-center">
            <p className="font-semibold">Entre na sua conta para gerenciar usuários.</p>
            <Button asChild className="mt-5">
              <Link to="/auth">Entrar ou cadastrar</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <StatsCard title="Estatísticas — Pacientes" list={patients} />
              <StatsCard title="Estatísticas — Médicos" list={doctors} />
            </div>

            <Tabs defaultValue="patients" className="mt-8">
              <TabsList className="grid w-full grid-cols-2 sm:w-auto">
                <TabsTrigger value="patients">
                  <Users className="mr-1 h-4 w-4" />
                  Pacientes ({counts.p})
                </TabsTrigger>
                <TabsTrigger value="doctors">
                  <Stethoscope className="mr-1 h-4 w-4" />
                  Médicos ({counts.d})
                </TabsTrigger>
              </TabsList>
              <TabsContent value="patients" className="mt-6">
                {loading ? (
                  <p className="text-sm text-muted-foreground">Carregando...</p>
                ) : (
                  <UserTable
                    rows={patients}
                    kind="patient"
                    onEdit={openEdit}
                    onDelete={setDeleting}
                  />
                )}
              </TabsContent>
              <TabsContent value="doctors" className="mt-6">
                {loading ? (
                  <p className="text-sm text-muted-foreground">Carregando...</p>
                ) : (
                  <UserTable
                    rows={doctors}
                    kind="doctor"
                    onEdit={openEdit}
                    onDelete={setDeleting}
                  />
                )}
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar {isDoctor ? "médico" : "paciente"}</DialogTitle>
            <DialogDescription>Atualize as informações do cadastro.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="u-name">Nome completo</Label>
              <Input
                id="u-name"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="u-birth">Data de nascimento</Label>
              <Input
                id="u-birth"
                type="date"
                value={form.birth_date}
                onChange={(e) => setForm({ ...form, birth_date: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="u-phone">Telefone</Label>
              <Input
                id="u-phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            {isDoctor ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="u-spec">Especialidade</Label>
                  <Input
                    id="u-spec"
                    value={form.specialty}
                    onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="u-crm">CRM</Label>
                  <Input
                    id="u-crm"
                    value={form.crm}
                    onChange={(e) => setForm({ ...form, crm: e.target.value })}
                  />
                </div>
              </>
            ) : (
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="u-cpf">CPF</Label>
                <Input
                  id="u-cpf"
                  value={form.cpf}
                  onChange={(e) => setForm({ ...form, cpf: e.target.value })}
                />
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
            <AlertDialogTitle>Excluir usuário?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação removerá o cadastro permanentemente.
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
