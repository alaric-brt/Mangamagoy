import type { InputHTMLAttributes, ReactNode } from "react";

export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background bg-page px-4 py-10 text-foreground">
      <div className="mx-auto max-w-md">
        <div className="mb-8 inline-flex items-center gap-2 font-display text-sm font-extrabold tracking-[0.14em] text-foreground/90">
          <span className="grid size-9 place-items-center rounded-full bg-brand font-display text-sm text-primary-foreground">D</span> LA DERNIÈRE MISE
        </div>
        <h1 className="mb-6 font-display text-3xl font-extrabold tracking-tight">{title}</h1>
        <div className="rounded-3xl border border-border bg-card/80 p-6 shadow-panel backdrop-blur-xl sm:p-8">{children}</div>
      </div>
    </div>
  );
}

export function Field({ label, onChange, ...rest }: { label: string; onChange: (v: string) => void } & Omit<InputHTMLAttributes<HTMLInputElement>, "onChange">) {
  return (
    <label className="block space-y-2">
      <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</span>
      <input {...rest} onChange={(e) => onChange(e.target.value)} className="w-full rounded-xl border border-border bg-background/50 px-4 py-3 text-foreground outline-hidden focus:border-primary focus:ring-3 focus:ring-ring/30" />
    </label>
  );
}
