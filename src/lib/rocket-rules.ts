// Règles de la fusée partagée : pures, testées, utilisées par /api/rocket.
// Un vol par cycle fixe : mises pendant BET_MS, décollage, explosion, puis courte pause.
export const RS = 0.12; // même vitesse de montée que rocket.js : m = e^(RS·s)
export const CYCLE_MS = 40_000;
export const BET_MS = 8_000;
export const SHOW_MS = 3_000;
export const MAX_CRASH = 25;
export const EDGE = 0.97;

/** Point d'explosion à partir d'un tirage uniforme u ∈ [0,1). */
export function crashFromUniform(u: number) {
  const c = Math.floor((EDGE / (1 - u)) * 100) / 100;
  return Math.min(MAX_CRASH, Math.max(1, c));
}
export const flightMs = (crash: number) => (Math.log(crash) / RS) * 1000;
export const multiplierAt = (ms: number) => Math.exp((RS * ms) / 1000);

export function schedule(id: number, crash: number) {
  const launch = id * CYCLE_MS + BET_MS;
  const crashAt = launch + flightMs(crash);
  return { launch, crashAt, end: crashAt + SHOW_MS };
}

/** Résultat d'un encaissement demandé à l'instant now (horloge serveur). */
export function cashout(id: number, crash: number, now: number): { m?: number; crash?: number } {
  const { launch, crashAt } = schedule(id, crash);
  if (now < launch) return {};
  if (now >= crashAt) return { crash };
  return { m: Math.min(crash, Math.floor(multiplierAt(now - launch) * 100) / 100) };
}
