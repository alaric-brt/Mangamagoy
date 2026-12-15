// Règles partagées de « Ma ville » : les montants affichés et versés utilisent ces fonctions.
export const CITY_MAX_LEVEL = 10;
export const CITY_OFFLINE_HOURS = 24;
export const CITY_STORAGE_KEY = "orb-city";

export const CITY_BUILDINGS = Object.freeze([
  {
    id: "cafe",
    name: "Café du coin",
    description: "Le premier commerce de ta ville. Ses clients ne désemplissent pas.",
    baseCost: 100,
    income: 6,
    unlock: 0,
  },
  {
    id: "marche",
    name: "Marché couvert",
    description: "Des étals animés qui attirent les habitants du quartier.",
    baseCost: 500,
    income: 20,
    unlock: 1,
  },
  {
    id: "immeuble",
    name: "Immeuble",
    description: "Des logements qui font grandir la population et les loyers.",
    baseCost: 2000,
    income: 60,
    unlock: 3,
  },
  {
    id: "hotel",
    name: "Grand hôtel",
    description: "Un établissement de standing ouvert jour et nuit.",
    baseCost: 8000,
    income: 180,
    unlock: 6,
  },
  {
    id: "usine",
    name: "Usine moderne",
    description: "Une production automatisée pour une métropole qui accélère.",
    baseCost: 30000,
    income: 500,
    unlock: 10,
  },
  {
    id: "tour",
    name: "Tour Horizon",
    description: "Le symbole de ta capitale, avec ses bureaux dans les nuages.",
    baseCost: 120000,
    income: 1500,
    unlock: 15,
  },
]);

export const CITY_RANKS = Object.freeze([
  { name: "Hameau", at: 0 },
  { name: "Village", at: 1 },
  { name: "Commune", at: 3 },
  { name: "Ville", at: 6 },
  { name: "Métropole", at: 10 },
  { name: "Capitale", at: 15 },
  { name: "Mégalopole", at: 25 },
]);

export function createCity(now = Date.now()) {
  return { name: "Nouvelle Mise", levels: CITY_BUILDINGS.map(() => 0), reserve: 0, updatedAt: now };
}

export function normalizeCity(value, now = Date.now()) {
  const source = value && typeof value === "object" ? value : {};
  const levels = CITY_BUILDINGS.map((_, index) => {
    const level = Math.floor(Number(source.levels?.[index]) || 0);
    return Math.max(0, Math.min(CITY_MAX_LEVEL, level));
  });
  const savedTime = Number(source.updatedAt);
  const reserve = Number(source.reserve);
  const name = typeof source.name === "string" ? source.name.trim().slice(0, 24) : "";
  return {
    name: name || "Nouvelle Mise",
    levels,
    reserve: Number.isFinite(reserve) ? Math.max(0, reserve) : 0,
    updatedAt: Number.isFinite(savedTime) && savedTime > 0 ? Math.min(savedTime, now) : now,
  };
}

export function totalLevels(levels) {
  return CITY_BUILDINGS.reduce((total, _, index) => total + (levels[index] || 0), 0);
}

export function hourlyIncome(levels) {
  return CITY_BUILDINGS.reduce(
    (total, building, index) => total + building.income * (levels[index] || 0),
    0,
  );
}

export function upgradeCost(building, currentLevel) {
  if (
    !building ||
    !Number.isInteger(currentLevel) ||
    currentLevel < 0 ||
    currentLevel >= CITY_MAX_LEVEL
  )
    return null;
  return Math.max(5, Math.round((building.baseCost * 1.7 ** currentLevel) / 5) * 5);
}

export function isBuildingUnlocked(building, levels) {
  return totalLevels(levels) >= building.unlock;
}

export function cityRank(levels) {
  const total = totalLevels(levels);
  let current = CITY_RANKS[0];
  for (const rank of CITY_RANKS) if (total >= rank.at) current = rank;
  const index = CITY_RANKS.indexOf(current);
  return { ...current, total, next: CITY_RANKS[index + 1] || null };
}

// La réserve conserve les fractions de crédit : aucune production n'est perdue entre deux affichages.
export function settleCity(city, now = Date.now()) {
  const elapsed = Math.max(0, now - city.updatedAt);
  const rate = hourlyIncome(city.levels);
  const capacity = rate * CITY_OFFLINE_HOURS;
  const produced = (rate * elapsed) / 3_600_000;
  return { ...city, reserve: Math.min(capacity, city.reserve + produced), updatedAt: now };
}

export function claimableCredits(city) {
  return Math.floor(city.reserve + 1e-9);
}

export function collectCity(city, now = Date.now()) {
  const settled = settleCity(city, now);
  const credits = claimableCredits(settled);
  return { city: { ...settled, reserve: settled.reserve - credits }, credits };
}
