import { createFileRoute } from "@tanstack/react-router";
import { CYCLE_MS, cashout, crashFromUniform, schedule } from "@/lib/rocket-rules";

// Fusée partagée : le point d'explosion de chaque vol vient d'un HMAC secret du numéro de vol,
// révélé seulement après l'explosion. Même fusée pour tous, sans base de données.
const headers = { "Cache-Control": "no-store" };
let keyPromise: Promise<CryptoKey> | null = null;
function key() {
  const secret = process.env["SUPABASE_SERVICE_ROLE_KEY"] ?? "";
  keyPromise ??= crypto.subtle.importKey("raw", new TextEncoder().encode("rocket:" + secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return keyPromise;
}
async function crashOf(id: number) {
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", await key(), new TextEncoder().encode(String(id))));
  return crashFromUniform(new DataView(sig.buffer).getUint32(0) / 2 ** 32);
}
async function state(now: number) {
  const id = Math.floor(now / CYCLE_MS);
  const c = await crashOf(id);
  const s = schedule(id, c);
  const history = await Promise.all(Array.from({ length: 8 }, (_, i) => crashOf(id - 1 - i)));
  return { now, id, launch: s.launch, end: s.end, crash: now >= s.crashAt ? c : null, history };
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const Route = createFileRoute("/api/rocket")({
  server: { handlers: {
    GET: async ({ request }) => {
      const wait = Number(new URL(request.url).searchParams.get("wait"));
      let now = Date.now();
      if (Number.isInteger(wait) && wait === Math.floor(now / CYCLE_MS)) {
        // Attente longue : on répond à l'explosion (au plus 20 s, le client relance).
        const left = schedule(wait, await crashOf(wait)).crashAt - now;
        if (left > 0) await sleep(Math.min(left + 20, 20_000));
        now = Date.now();
      }
      return Response.json(await state(now), { headers });
    },
    POST: async ({ request }) => {
      const now = Date.now();
      const body = (await request.json().catch(() => null)) as { id?: unknown } | null;
      const id = Number(body?.id);
      if (!Number.isInteger(id) || id < 0 || id > Math.floor(now / CYCLE_MS)) return Response.json({ error: "vol inconnu" }, { status: 400, headers });
      return Response.json(cashout(id, await crashOf(id), now), { headers });
    },
  } },
});
