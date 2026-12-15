import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

// Classement public de jeu virtuel : le jeton aléatoire du navigateur identifie le joueur,
// seul son condensé est stocké et seuls pseudo et scores sont renvoyés.
const MAX = 1_000_000_000_000;
const body = z.object({
  token: z.string().min(32).max(100),
  pseudo: z.string().trim().min(2).max(20),
  balance: z.number().int().min(0).max(MAX),
  best_win: z.number().int().min(0).max(MAX),
  rounds: z.number().int().min(0).max(100_000_000),
});
const SORTS = ["balance", "best_win", "rounds"] as const;
const headers = { "Cache-Control": "no-store" };
async function hash(t: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export const Route = createFileRoute("/api/classement")({
  server: { handlers: {
    GET: async ({ request }) => {
      const raw = new URL(request.url).searchParams.get("by");
      const by = SORTS.find((s) => s === raw) ?? "balance";
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data, error } = await supabaseAdmin.from("leaderboard_players")
        .select("pseudo,balance,best_win,rounds").order(by, { ascending: false }).limit(50);
      if (error) return Response.json({ error: "Classement indisponible" }, { status: 503 });
      return Response.json({ players: data }, { headers: { "Cache-Control": "public, max-age=5" } });
    },
    POST: async ({ request }) => {
      if (request.headers.get("origin") !== new URL(request.url).origin) return Response.json({ error: "Origine refusée" }, { status: 403 });
      const text = await request.text();
      if (text.length > 1024) return Response.json({ error: "Requête trop longue" }, { status: 413 });
      let parsed;
      try { parsed = body.safeParse(JSON.parse(text)); } catch { return Response.json({ error: "Requête invalide" }, { status: 400 }); }
      if (!parsed.success) return Response.json({ error: "Requête invalide" }, { status: 400 });
      const { token, ...scores } = parsed.data;
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { error } = await supabaseAdmin.from("leaderboard_players")
        .upsert({ token_hash: await hash(token), ...scores, updated_at: new Date().toISOString() }, { onConflict: "token_hash" });
      if (error?.code === "23505") return Response.json({ error: "Pseudo déjà pris" }, { status: 409, headers });
      if (error) return Response.json({ error: "Classement indisponible" }, { status: 503, headers });
      return Response.json({ ok: true }, { headers });
    },
  } },
});
