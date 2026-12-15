// Règles de la Tour, partagées par le jeu et les tests.
// Chaque étage a des cases sûres et des pièges ; plus la difficulté est dure, moins il y a de cases sûres et plus chaque étage rapporte.
export const TOWER_FLOORS = 12;
export const TOWER_EDGE = 0.97;
export const TOWER_LEVELS = [
  { id: 'facile', name: 'Facile', tiles: 4, traps: 1 },
  { id: 'moyen', name: 'Moyen', tiles: 3, traps: 1 },
  { id: 'difficile', name: 'Difficile', tiles: 2, traps: 1 },
  { id: 'extreme', name: 'Extrême', tiles: 3, traps: 2 },
];
export const towerLevel = (id) => TOWER_LEVELS.find((level) => level.id === id) ?? TOWER_LEVELS[0];
export const safeChance = (level) => (level.tiles - level.traps) / level.tiles;
// Ce que chaque étage gagné multiplie en plus.
export const floorFactor = (level) => 1 / safeChance(level);
// Multiplicateur de la mise après « floors » étages gagnés (0 étage : rien à encaisser).
export const towerMultiplier = (level, floors) => floors < 1 ? 0 : TOWER_EDGE * floorFactor(level) ** Math.min(floors, TOWER_FLOORS);
export const towerGain = (bet, level, floors) => Math.floor(bet * towerMultiplier(level, floors) + 1e-9);
// Place les pièges d'un étage une fois la case choisie : « safe » dit si la case choisie est sûre.
export function trapLayout(level, chosen, safe, random = Math.random) {
  const others = Array.from({ length: level.tiles }, (_, i) => i).filter((i) => i !== chosen);
  for (let i = others.length - 1; i > 0; i -= 1) { const j = Math.floor(random() * (i + 1)); [others[i], others[j]] = [others[j], others[i]]; }
  return safe ? others.slice(0, level.traps) : [chosen, ...others.slice(0, level.traps - 1)];
}
