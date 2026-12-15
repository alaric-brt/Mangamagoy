// Règles partagées de la machine à sous : les gains affichés et versés utilisent ces fonctions.
export const COLUMNS = 5;
export const ROWS = 3;
export const LINES = [
  [0, 1, 2, 3, 4],
  [5, 6, 7, 8, 9],
  [10, 11, 12, 13, 14],
  [0, 6, 12, 8, 4],
  [10, 6, 2, 8, 14],
];

// Cases spéciales : elles ne sont pas des voitures et apparaissent n'importe où sur la grille.
export const WILD = 100; // Joker : remplace n'importe quelle voiture sur une ligne.
export const FREE = 101; // Tour gratuit : 3 ou plus n'importe où offrent des tours gratuits.
export const MULT = 102; // ×2 : double tous les gains de lignes du tour (cumulable 3 fois).
export const CHEST = 103; // Coffre : 3 ou plus n'importe où paient un bonus immédiat.
export const SPECIALS = Object.freeze({
  [WILD]: { key: "wild", icon: "⭐", name: "JOKER", chance: 0.012 },
  [FREE]: { key: "free", icon: "🎁", name: "TOUR GRATUIT", chance: 0.03 },
  [MULT]: { key: "mult", icon: "×2", name: "GAINS ×2", chance: 0.01 },
  [CHEST]: { key: "chest", icon: "💰", name: "COFFRE", chance: 0.025 },
});
export const isSpecial = (symbol) => symbol >= WILD;
// Nombre de cases identiques n'importe où → récompense (5 ou plus comptent comme 5).
export const FREE_SPINS = Object.freeze({ 3: 5, 4: 10, 5: 20 });
export const CHEST_PAYS = Object.freeze({ 3: 3, 4: 15, 5: 50 });
export const MULT_MAX_CELLS = 3;
// Une ligne faite uniquement de jokers paie comme cette voiture (McLaren F1, légendaire).
export const WILD_LINE_SYMBOL = 9;
// Gains selon la rareté : multiplicateur d'une ligne de 3 voitures (réparti sur les 5 lignes),
// de Commune à Exotique. Chaque rareté paie environ 5 à 6 fois plus que la précédente.
export const SLOT_PAYS = Object.freeze([6, 35, 175, 900, 5000, 25000]);
// 4 voitures alignées doublent le gain de la ligne, 5 le quadruplent.
export const COUNT_BONUS = Object.freeze({ 3: 1, 4: 2, 5: 4 });
// Paire de consolation : la mise est simplement remboursée.
export const PAIR_PAYS = 1;
// Gain d'une ligne, en multiple de la mise totale (ce que la légende affiche).
export const linePays = (tier, count, multipliers = SLOT_PAYS) => (multipliers[tier] * COUNT_BONUS[count]) / LINES.length;

// Tire une case : d'abord les cases spéciales selon leur chance, sinon une voiture du sac.
export function drawSymbol(bag, random = Math.random) {
  let roll = random();
  for (const id of [WILD, FREE, MULT, CHEST]) {
    if (roll < SPECIALS[id].chance) return id;
    roll -= SPECIALS[id].chance;
  }
  return bag[Math.floor(random() * bag.length)];
}

const countOf = (symbols, id) => symbols.reduce((total, symbol) => total + (symbol === id ? 1 : 0), 0);
const cellsOf = (symbols, id) => symbols.flatMap((symbol, index) => (symbol === id ? [index] : []));

export function evaluateSlots(symbols, stake, tiers, multipliers) {
  if (symbols.length !== COLUMNS * ROWS) throw new Error("La grille doit contenir 15 symboles.");
  const wins = [];
  LINES.forEach((line, index) => {
    let symbol = null;
    let count = 0;
    for (const cell of line) {
      const current = symbols[cell];
      if (current === WILD) count++;
      else if (isSpecial(current)) break;
      else if (symbol === null || current === symbol) {
        symbol = current;
        count++;
      } else break;
    }
    if (count < 3) return;
    if (symbol === null) symbol = WILD_LINE_SYMBOL;
    const multiplier = multipliers[tiers[symbol]] * COUNT_BONUS[count];
    const gain = Math.floor((stake * multiplier) / LINES.length);
    wins.push({ line: index + 1, cells: line.slice(0, count), symbol, count, multiplier, gain });
  });
  // Lot de consolation : une paire de voitures dans les 3 premières cases du milieu.
  if (!wins.length) {
    const middle = LINES[1].slice(0, 3);
    for (let i = 0; i < middle.length; i++) {
      if (isSpecial(symbols[middle[i]])) continue;
      const match = middle.slice(i + 1).find((cell) => symbols[cell] === symbols[middle[i]]);
      if (match === undefined) continue;
      wins.push({ line: 2, cells: [middle[i], match], symbol: symbols[match], count: 2, multiplier: PAIR_PAYS, gain: Math.floor(stake * PAIR_PAYS), consolation: true });
      break;
    }
  }
  // Cases ×2 : chaque case double les gains de lignes, jusqu'à 3 cases (×8).
  const multCells = cellsOf(symbols, MULT);
  const multiplier = wins.length ? 2 ** Math.min(MULT_MAX_CELLS, multCells.length) : 1;
  if (multiplier > 1) wins.forEach((win) => (win.gain *= multiplier));
  const lineGain = wins.reduce((sum, win) => sum + win.gain, 0);
  // Coffres et tours gratuits : comptés n'importe où sur la grille.
  const chestCells = cellsOf(symbols, CHEST);
  const chestPay = CHEST_PAYS[Math.min(5, chestCells.length)] || 0;
  const chest = chestPay ? { cells: chestCells, count: chestCells.length, pays: chestPay, gain: Math.floor(stake * chestPay) } : null;
  const freeCells = cellsOf(symbols, FREE);
  const freeSpins = FREE_SPINS[Math.min(5, freeCells.length)] || 0;
  return {
    wins,
    lineGain,
    multiplier,
    multCells: multiplier > 1 ? multCells : [],
    chest,
    freeSpins,
    freeCells: freeSpins ? freeCells : [],
    gain: lineGain + (chest ? chest.gain : 0),
  };
}

// Compare deux tirages (événement ×2 : le meilleur des deux est gardé).
export const slotScore = (outcome, stake) => outcome.gain + outcome.freeSpins * stake;
