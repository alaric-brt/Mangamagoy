// Règles des récompenses : bonus journalier, roue du jour, pertes d'hier.
export const BONUS_AMOUNT = 500;
export const BONUS_PER_DAY = 6;
export const BONUS_COOLDOWN_MS = 120000;
// Le bonus n'est accessible qu'avec moins de 10 pièces.
export const BONUS_BALANCE_LIMIT = 10;
export const CASHBACK_RATE = 0.15;
export function bonusState({ balance, used, cooldownLeft }) {
  if (used >= BONUS_PER_DAY) return 'done';
  if (balance >= BONUS_BALANCE_LIMIT) return 'rich';
  if (cooldownLeft > 0) return 'wait';
  return 'ready';
}
export const cashbackAmount = loss => Math.round(Math.max(0, loss) * CASHBACK_RATE);
// La roue redevient disponible à minuit (heure de l'appareil).
export function msUntilNextDay(now) {
  const next = new Date(now); next.setHours(24, 0, 0, 0);
  return next.getTime() - now.getTime();
}
export function formatCountdown(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const two = n => String(n).padStart(2, '0');
  return `${two(Math.floor(total / 3600))}:${two(Math.floor(total / 60) % 60)}:${two(total % 60)}`;
}
