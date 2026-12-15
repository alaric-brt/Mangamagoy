import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AuthShell, Field } from "@/components/AuthShell";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [
    { title: "Connexion — La dernière mise" },
    { name: "description", content: "Connecte-toi ou crée ton compte pour entrer dans le casino La dernière mise." },
    { property: "og:title", content: "Connexion — La dernière mise" },
    { property: "og:description", content: "Connecte-toi ou crée ton compte pour entrer dans le casino La dernière mise." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Auth,
});

// The casino is static HTML outside the router, so entering it is a full page load.
const CASINO = "/casino/index.html";

function Auth() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pseudo, setPseudo] = useState("");
  const [msg, setMsg] = useState<{ t: string; ok?: boolean } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Also covers the return from the confirmation e-mail link.
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ href: CASINO, reloadDocument: true, replace: true });
    });
  }, [navigate]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg({ t: error.message.includes("confirm") ? "Confirme d'abord ton adresse avec le lien reçu par e-mail." : "E-mail ou mot de passe incorrect." });
      else return navigate({ href: CASINO, reloadDocument: true, replace: true });
    } else {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth`, data: { pseudo: pseudo.trim().slice(0, 20) } },
      });
      if (error) setMsg({ t: error.message.includes("assword") ? "Mot de passe trop faible ou déjà compromis : choisis-en un autre (6 caractères minimum)." : "Inscription impossible. Vérifie ton e-mail." });
      else if (data.session) return navigate({ href: CASINO, reloadDocument: true, replace: true });
      else setMsg({ t: "Compte créé ! Clique sur le lien reçu par e-mail pour l'activer, puis connecte-toi.", ok: true });
    }
    setLoading(false);
  }

  return (
    <AuthShell title={mode === "in" ? "Connexion" : "Inscription"}>
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-muted-foreground">Un compte est nécessaire pour entrer dans le casino. Crédits virtuels, aucun argent réel.</p>
        <div className="grid grid-cols-2 rounded-xl bg-background/50 p-1">
          {(["in", "up"] as const).map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => { setMode(m); setMsg(null); }} className={`rounded-lg py-2 text-sm font-bold transition ${mode === m ? "bg-brand text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              {m === "in" ? "Connexion" : "Créer un compte"}
            </button>
          ))}
        </div>
        {mode === "up" && <Field label="Pseudo" value={pseudo} onChange={setPseudo} maxLength={20} required />}
        <Field label="E-mail" type="email" autoComplete="email" value={email} onChange={setEmail} required />
        <Field label="Mot de passe" type="password" autoComplete={mode === "in" ? "current-password" : "new-password"} value={password} onChange={setPassword} required minLength={6} />
        <button disabled={loading} className="w-full rounded-xl bg-brand py-3 font-extrabold text-primary-foreground transition hover:brightness-110 disabled:opacity-50">
          {loading ? "…" : mode === "in" ? "Se connecter" : "Créer mon compte"}
        </button>
        {msg && <p role="status" className={`text-sm ${msg.ok ? "text-success" : "text-destructive"}`}>{msg.t}</p>}
      </form>
    </AuthShell>
  );
}
