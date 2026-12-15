import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin")({
  ssr: false,
  head: () => ({ meta: [{ title: "Admin — La dernière mise" }, { name: "robots", content: "noindex" }] }),
  component: Admin,
});

type Player = { id: string; pseudo: string; email: string | null; balance: number; pending_credit: number; suspended: boolean };
type Win = { id: string; pseudo: string; game: string; profit: number; created_at: string };

function Admin() {
  const [state, setState] = useState<"loading" | "denied" | "ok">("loading");
  const [me, setMe] = useState<string | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [wins, setWins] = useState<Win[]>([]);
  const [eventEnd, setEventEnd] = useState<string | null>(null);
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [minutes, setMinutes] = useState("60");
  const [msg, setMsg] = useState<{ t: string; ok?: boolean } | null>(null);

  async function refresh() {
    const [p, w, e] = await Promise.all([
      supabase.from("profiles").select("id,pseudo,email,balance,pending_credit,suspended").order("created_at", { ascending: false }).limit(200),
      supabase.from("casino_wins").select("id,pseudo,game,profit,created_at").order("created_at", { ascending: false }).limit(50),
      supabase.from("casino_events").select("ends_at").gt("ends_at", new Date().toISOString()).order("ends_at", { ascending: false }).limit(1),
    ]);
    setPlayers(p.data ?? []); setWins(w.data ?? []); setEventEnd(e.data?.[0]?.ends_at ?? null);
  }

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      const u = data.user;
      if (!u) return setState("denied");
      const { data: r } = await supabase.from("user_roles").select("role").eq("user_id", u.id).eq("role", "admin");
      if (!r?.length) return setState("denied");
      setMe(u.id); setState("ok"); refresh();
    });
  }, []);

  async function run(p: PromiseLike<{ error: unknown }>, ok: string) {
    const { error } = await p;
    setMsg(error ? { t: "Action refusée." } : { t: ok, ok: true });
    if (!error) refresh();
  }

  function adjust(id: string, sign: 1 | -1) {
    const n = Math.floor(Number(amounts[id]));
    if (!n || n <= 0) return setMsg({ t: "Montant invalide." });
    run(supabase.rpc("admin_adjust_credits", { _user: id, _delta: sign * n }), sign > 0 ? `+${n} crédits envoyés.` : `-${n} crédits retirés.`);
  }

  if (state === "loading") return <Shell><p className="text-muted-foreground">Chargement…</p></Shell>;
  if (state === "denied") return (
    <Shell>
      <p className="text-muted-foreground">Cet espace est réservé à l'administrateur.</p>
      <Link to="/compte" className="mt-4 inline-block rounded-xl bg-brand px-5 py-3 font-extrabold text-primary-foreground">Mon compte</Link>
    </Shell>
  );

  return (
    <Shell wide>
      {msg && <p className={`mb-4 text-sm ${msg.ok ? "text-success" : "text-destructive"}`}>{msg.t}</p>}
      <section className="mb-8 rounded-3xl border border-border bg-card/80 p-5 shadow-panel sm:p-6">
        <h2 className="mb-3 font-display text-base font-extrabold">Événement gains ×2</h2>
        {eventEnd ? (
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-success">En cours jusqu'à {new Date(eventEnd).toLocaleTimeString("fr-FR")}</span>
            <button onClick={() => run(supabase.rpc("admin_stop_event"), "Événement arrêté.")} className="rounded-xl bg-destructive px-4 py-2 font-bold text-destructive-foreground">Arrêter</button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <input value={minutes} onChange={(e) => setMinutes(e.target.value)} inputMode="numeric" aria-label="Durée en minutes" className="w-24 rounded-xl border border-border bg-background/60 px-3 py-2" />
            <span className="text-muted-foreground">minutes</span>
            <button onClick={() => run(supabase.rpc("admin_start_event", { _minutes: Math.floor(Number(minutes)) }), "Événement lancé.")} className="rounded-xl bg-brand px-4 py-2 font-bold text-primary-foreground">Lancer</button>
          </div>
        )}
      </section>

      <section className="mb-8 rounded-3xl border border-border bg-card/80 p-5 shadow-panel sm:p-6">
        <h2 className="mb-3 font-display text-base font-extrabold">Joueurs ({players.length})</h2>
        <div className="space-y-2">
          {players.map((p) => (
            <div key={p.id} className="grid gap-3 rounded-xl bg-background/60 p-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
              <div className="min-w-0">
                <div className="truncate font-bold">{p.pseudo} {p.suspended && <span className="text-destructive">· suspendu</span>}</div>
                <div className="truncate text-xs text-muted-foreground">{p.email} · {p.balance.toLocaleString("fr-FR")} cr.{p.pending_credit ? ` (en attente ${p.pending_credit})` : ""}</div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input value={amounts[p.id] ?? ""} onChange={(e) => setAmounts({ ...amounts, [p.id]: e.target.value })} placeholder="Montant" inputMode="numeric" aria-label={`Montant pour ${p.pseudo}`} className="w-24 rounded-lg border border-border bg-background/60 px-2 py-1.5 text-sm" />
                <button onClick={() => adjust(p.id, 1)} className="rounded-lg bg-success px-3 py-1.5 text-sm font-bold text-success-foreground">+ Ajouter</button>
                <button onClick={() => adjust(p.id, -1)} className="rounded-lg bg-secondary px-3 py-1.5 text-sm font-bold">− Retirer</button>
                {p.id !== me && (
                  <button onClick={() => run(supabase.rpc("admin_set_suspended", { _user: p.id, _suspended: !p.suspended }), p.suspended ? "Compte réactivé." : "Compte suspendu.")} className={`rounded-lg px-3 py-1.5 text-sm font-bold ${p.suspended ? "bg-secondary text-secondary-foreground" : "bg-destructive text-destructive-foreground"}`}>
                    {p.suspended ? "Réactiver" : "Suspendre"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-border bg-card/80 p-5 shadow-panel sm:p-6">
        <h2 className="mb-3 font-display text-base font-extrabold">Dernières victoires</h2>
        <div className="space-y-2">
          {wins.length === 0 && <p className="text-muted-foreground">Aucune victoire.</p>}
          {wins.map((w) => (
            <div key={w.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-background/60 p-3">
              <div className="min-w-0 truncate text-sm"><b>{w.pseudo}</b> · {w.game} · <span className="text-primary-glow">+{w.profit.toLocaleString("fr-FR")}</span></div>
              <button onClick={() => run(supabase.from("casino_wins").delete().eq("id", w.id), "Victoire supprimée.")} className="shrink-0 rounded-lg bg-destructive/85 px-3 py-1.5 text-sm font-bold text-destructive-foreground">Supprimer</button>
            </div>
          ))}
        </div>
      </section>
    </Shell>
  );
}

function Shell({ children, wide }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="min-h-screen bg-background bg-page px-4 py-10 text-foreground">
      <div className={`mx-auto ${wide ? "max-w-4xl" : "max-w-md"}`}>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <a href="/casino/index.html" className="inline-flex items-center gap-2 font-display text-sm font-extrabold tracking-[0.14em] text-foreground/90 hover:text-foreground">
            <span className="grid size-9 place-items-center rounded-full bg-brand font-display text-sm text-primary-foreground">D</span> LA DERNIÈRE MISE
          </a>
          <Link to="/compte" className="text-sm font-bold text-muted-foreground hover:text-foreground">← Mon compte</Link>
        </div>
        <h1 className="mb-6 font-display text-3xl font-extrabold tracking-tight">Espace admin</h1>
        {children}
      </div>
    </div>
  );
}
