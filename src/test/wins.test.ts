import { describe, it, expect } from 'vitest';
import { winSchema } from '../lib/wins-schema';
describe('Victoire publique', () => {
  const win = { id: '12345678-1234-4234-8234-123456789012', pseudo: 'Joueur', game: 'Tour', stake: 10, profit: 9 };
  it('accepts a positive virtual profit', () => { expect(winSchema.safeParse(win).success).toBe(true); });
  it('rejects a loss', () => { expect(winSchema.safeParse({ ...win, profit: -5 }).success).toBe(false); });
  it('rejects a refunded stake', () => { expect(winSchema.safeParse({ ...win, profit: 0 }).success).toBe(false); });
});
