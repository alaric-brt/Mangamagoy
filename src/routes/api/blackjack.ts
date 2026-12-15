import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { act, normalize, view, type TableSecret } from "@/lib/blackjack-table";

const body = z.object({
  token: z.string().min(32).max(100),
  pseudo: z.string().max(24).optional(),
  action: z.enum(["bet", "start", "hit", "stand", "double"]).optional(),
  bet: z.number().optional(),
});
const headers = { "Cache-Control": "no-store" };
const rand = () => crypto.getRandomValues(new Uint32Array(1))[0]! / 2 ** 32;
async function hash(t: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

export const Route = createFileRoute("/api/blackjack")({
  server: { handlers: {
    POST: async ({ request }) => {
      // Table publique de jeu virtuel : le jeton aléatoire du navigateur identifie la place, rien de privé n'est renvoyé.
      if (request.headers.get("origin") !== new URL(request.url).origin) return Response.json({ error: "Origine refusée" }, { status: 403 });
      const text = await request.text();
      if (text.length > 1024) return Response.json({ error: "Requête trop longue" }, { status: 413 });
      let parsed;
      try { parsed = body.safeParse(JSON.parse(text)); } catch { return Response.json({ error: "Requête invalide" }, { status: 400 }); }
      if (!parsed.success) return Response.json({ error: "Requête invalide" }, { status: 400 });
      const { token, pseudo, action, bet } = parsed.data;
      const id = await hash(token);
      const name = pseudo?.trim() || "Joueur " + id.slice(0, 4).toUpperCase();
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      for (let attempt = 0; attempt < 6; attempt++) {
        const { data: row, error } = await supabaseAdmin.from("bj_live_tables").select("version,state,secret").eq("id", 1).single();
        if (error || !row) return Response.json({ error: "Table indisponible" }, { status: 503 });
        const now = Date.now();
        const ctx = { state: normalize(row.state), secret: { deck: [], hole: null, ...(row.secret as Partial<TableSecret>) } as TableSecret, now, rand };
        const before = JSON.stringify(ctx.state);
        const err = act(ctx, { id, name, action, bet });
        if (JSON.stringify(ctx.state) !== before) {
          const { data: upd } = await supabaseAdmin.from("bj_live_tables")
            .update({ state: ctx.state as never, secret: ctx.secret as never, version: row.version + 1, updated_at: new Date().toISOString() })
            .eq("id", 1).eq("version", row.version).select("id");
          if (!upd?.length) continue; // un autre joueur a joué en même temps : on rejoue sur l'état à jour
        }
        return Response.json({ ...view(ctx.state, id, now), ...(err ? { error: err } : {}) }, { headers });
      }
      return Response.json({ error: "Table occupée, réessaie." }, { status: 409 });
    },
  } },
});
