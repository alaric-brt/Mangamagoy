// Styles de coins de l'avatar : le premier est offert, puis un nouveau tous les 10 niveaux.
export const CORNER_STEP = 10;
export const CORNERS = [
  { id: 'carre', name: 'Carré' },
  { id: 'arrondi', name: 'Arrondi' },
  { id: 'rond', name: 'Rond' },
  { id: 'biseau', name: 'Biseauté' },
  { id: 'encoche', name: 'Encoché' },
  { id: 'feuille', name: 'Feuille' },
  { id: 'bouclier', name: 'Bouclier' },
];
export const levelFromRounds = rounds => 1 + Math.floor(Math.max(0, rounds) / 10);
export const cornerLevel = index => index === 0 ? 1 : index * CORNER_STEP;
export const unlockedCount = level => Math.min(CORNERS.length, 1 + Math.floor(Math.max(0, level) / CORNER_STEP));
export const isUnlocked = (id, level) => { const i = CORNERS.findIndex(c => c.id === id); return i >= 0 && i < unlockedCount(level); };
export const nextCornerLevel = level => { const n = unlockedCount(level); return n < CORNERS.length ? cornerLevel(n) : null; };
