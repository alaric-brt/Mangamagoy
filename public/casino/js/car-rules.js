// Règles des voitures, partagées par les caisses, le garage, l'upgrade et les tests.
// Valeur d'une voiture en crédits (de la plus commune à l'exotique) : prix de revente au garage et points pour l'upgrade.
export const CAR_VALUES = [5, 10, 15, 30, 60, 100, 250, 600, 1200, 8000, 250000];
export const LEGENDARY = 4;
export const EXOTIC = 5;
export const EXOTIC_ID = 10;
// La légendaire reste toujours sous 0,5 % et l'exotique sous 0,01 %, en caisse comme à l'upgrade, événement ×2 compris.
export const LEGENDARY_CAP = 0.004;
export const EXOTIC_CAP = 0.00009;
const LEGENDARY_WEIGHT = 0.3;
const EXOTIC_WEIGHT = 0.005;
// Poids des 5 voitures d'une caisse, de la plus courante à la plus rare (l'exotique en 6e place a son propre poids).
export const CRATE_WEIGHTS = [64, 24, 9, 2.5, 0.5];
export const carValue = (id) => CAR_VALUES[id] ?? 0;
export const sellPrice = carValue;
// tiers = rareté de chaque voiture de la caisse ; l'événement double le poids des rares et épiques.
export function crateOdds(tiers, multiplier = 1) {
  const weights = tiers.map((tier, slot) => tier === EXOTIC ? EXOTIC_WEIGHT : tier === LEGENDARY ? LEGENDARY_WEIGHT : (CRATE_WEIGHTS[slot] ?? 0) * (tier >= 2 ? multiplier : 1));
  const total = weights.reduce((a, b) => a + b, 0);
  return weights.map((weight) => weight / total);
}
// Chance de réussir un upgrade : 97 % du rapport valeur sacrifiée / valeur visée, 95 % au plus hors événement.
export function upgradeChance(stake, target, tier, multiplier = 1) {
  if (!(stake > 0) || !(target > stake)) return 0;
  const chance = Math.min(multiplier === 2 ? 1 : 0.95, (0.97 * stake / target) * multiplier);
  return tier === EXOTIC ? Math.min(EXOTIC_CAP, chance) : tier === LEGENDARY ? Math.min(LEGENDARY_CAP, chance) : chance;
}
