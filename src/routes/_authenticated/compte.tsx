import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/compte")({
  head: () => ({ meta: [{ title: "Mon compte — La dernière mise" }, { name: "description", content: "Ton compte La dernière mise : pseudo, solde et déconnexion." }] }),
  component: Compte,
});

type Profile = { pseudo: string; balance: number; suspended: boolean; email: string | null };

function Compte() {
  const { user } = Route.useRouteContext();
  const userId = user.id;
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [pseudo, setPseudo] = useState("");
  const [msg, setMsg] = useState<{ t: string; ok?: boolean } | null>(null);

  useEffect(() => {
    let live = true;
    Promise.all([
      supabase.from("profiles").select("pseudo,balance,suspended,email").eq("id", userId).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", userId),
    ]).then(([{ data: p }, { data: r }]) => {
      if (!live) return;
      if (p) { setProfile(p); setPseudo(p.pseudo); try { localStorage.setItem("orb-pseudo", JSON.stringify(p.pseudo)); } catch { /* ignore */ } }
      setIsAdmin(!!r?.some((x) => x.role === "admin"));
    });
    return () => { live = false; };
  }, [userId]);

  async function savePseudo() {
    const v = pseudo.trim().slice(0, 20);
    if (!v) return;
    const { error } = await supabase.from("profiles").update({ pseudo: v }).eq("id", userId);
    setMsg(error ? { t: "Pseudo non enregistré." } : { t: "Pseudo enregistré.", ok: true });
    if (!error) try { localStorage.setItem("orb-pseudo", JSON.stringify(v)); } catch { /* ignore */ }
  }

  return (
    <div className="min-h-screen bg-background bg-page px-4 py-10 text-foreground">
      <div className="mx-auto max-w-md">
        <a href="/casino/index.html" className="mb-8 inline-flex items-center gap-2 font-display text-sm font-extrabold tracking-[0.14em] text-foreground/90 hover:text-foreground">
          <span className="grid size-9 place-items-center rounded-full bg-brand font-display text-sm text-primary-foreground">D</span> LA DERNIÈRE MISE
        </a>
        <h1 className="mb-6 font-display text-3xl font-extrabold tracking-tight">Mon compte</h1>
        <div className="space-y-6 rounded-3xl border border-border bg-card/80 p-6 shadow-panel backdrop-blur-xl sm:p-8">
          {profile?.suspended && <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-destructive">⛔ Ton compte est suspendu.</div>}
          <div className="grid grid-cols-2 gap-3">
            <Stat label="Solde" value={`${(profile?.balance ?? 0).toLocaleString("fr-FR")} cr.`} />
            <Stat label="E-mail" value={profile?.email ?? user.email ?? "—"} small />
          </div>
          <div className="space-y-2">
            <label htmlFor="pseudo" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Pseudo</label>
            <div className="flex gap-2">
              <input id="pseudo" value={pseudo} maxLength={20} onChange={(e) => setPseudo(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-border bg-background/50 px-4 py-3 text-foreground outline-hidden focus:border-primary focus:ring-3 focus:ring-ring/30" />
              <button onClick={savePseudo} className="shrink-0 rounded-xl bg-secondary px-4 font-bold text-foreground hover:bg-accent">Enregistrer</button>
            </div>
          </div>
          {msg && <p role="status" className={`text-sm ${msg.ok ? "text-success" : "text-destructive"}`}>{msg.t}</p>}
          <div className="flex flex-wrap gap-3">
            <a href="/casino/index.html" className="rounded-xl bg-brand px-5 py-3 font-extrabold text-primary-foreground hover:brightness-110">🎰 Jouer</a>
            {isAdmin && <Link to="/admin" className="rounded-xl border border-primary/50 bg-accent px-5 py-3 font-extrabold text-accent-foreground hover:brightness-110">🛠️ Espace admin</Link>}
            <Link to="/deconnexion" className="rounded-xl border border-border px-5 py-3 font-bold text-muted-foreground hover:bg-accent">Se déconnecter</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div className="min-w-0 rounded-xl bg-background/60 p-4">
      <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`mt-1 truncate font-black ${small ? "text-sm" : "font-display text-xl text-primary-glow"}`}>{value}</div>
    </div>
  );
}
