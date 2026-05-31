import { Plus } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-brand-soft/30">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Plus className="h-4 w-4" strokeWidth={3} />
          </span>
          <span className="text-sm font-semibold text-foreground">
            Clínica Vida<span className="text-accent">+</span>
          </span>
        </div>
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} Clínica Vida+. Todos os direitos reservados.
        </p>
      </div>
    </footer>
  );
}
