import { describe, expect, it } from 'vitest';
import { crateOdds, upgradeChance, EXOTIC, LEGENDARY } from '../../public/casino/js/car-rules.js';
// Caisse La dernière mise : rare, rare, épique, épique, légendaire, exotique.
const LA_DERNIERE_MISE = [2, 2, 3, 3, LEGENDARY, EXOTIC];
describe('Caisses', () => {
  it('keeps the exotic under 0.01 %, event included', () => {
    for (const m of [1, 2]) expect(crateOdds(LA_DERNIERE_MISE, m)[5]).toBeLessThan(0.0001);
    expect(crateOdds([0, 0, 0, 1, 1, EXOTIC])[5]).toBeLessThan(0.0001);
  });
  it('keeps the legendary under 0.5 %', () => { for (const m of [1, 2]) expect(crateOdds(LA_DERNIERE_MISE, m)[4]).toBeLessThan(0.005); });
  it('caps upgrades to exotic under 0.01 %', () => { expect(upgradeChance(240000, 250000, EXOTIC, 2)).toBeLessThan(0.0001); });
});
