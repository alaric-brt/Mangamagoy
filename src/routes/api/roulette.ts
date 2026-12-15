import { createFileRoute } from "@tanstack/react-router";

// Roulette partagée : une manche par cycle, numéro tiré d'un HMAC secret du numéro de manche,
// révélé seulement une fois les mises fermées. Même bille pour tous, sans base de données.
const CYCLE = 30_000;
const BET = 20_000;
const headers = { "Cache-Control": "no-store" };
async function number(round: number) {
  const secret = process.env["SUPABASE_SERVICE_ROLE_KEY"] ?? "";
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode("roulette:" + secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(String(round))));
  const n = new DataView(sig.buffer).getUint32(0);
  return n % 37; // biais négligeable (2^32 ≫ 37)
}
export const Route = createFileRoute("/api/roulette")({
  server: { handlers: {
    GET: async ({ request }) => {
      const now = Date.now();
      const r = Number(new URL(request.url).searchParams.get("r"));
      let result: number | null = null;
      if (Number.isInteger(r) && r > 0 && now >= r * CYCLE + BET) result = await number(r);
      return Response.json({ now, cycle: CYCLE, bet: BET, number: result }, { headers });
    },
  } },
});
