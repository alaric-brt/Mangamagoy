// Gros gain : mise supérieure à 500 crédits et gain d'au moins ×10 la mise.
export const BIG_WIN_MIN_BET = 500;
export const BIG_WIN_MIN_MULT = 10;
export const isBigWin = (stake, gain) => stake > BIG_WIN_MIN_BET && gain >= stake * BIG_WIN_MIN_MULT;
// Paliers de célébration : ×10 gros gain, ×50 énorme, ×100 légendaire.
export const BIG_WIN_TIERS = [
  { min: 100, key: 'legend', label: 'LÉGENDAIRE' },
  { min: 50, key: 'huge', label: 'ÉNORME' },
  { min: 10, key: 'big', label: 'GROS GAIN' },
];
export const bigWinTier = (stake, gain) => isBigWin(stake, gain) ? BIG_WIN_TIERS.find(t => gain >= stake * t.min) : null;
