import { describe, expect, it } from 'vitest';
import { TOWER_FLOORS, TOWER_LEVELS, floorFactor, safeChance, towerGain, towerMultiplier, trapLayout } from '../../public/casino/js/tower-rules.js';

describe('Tour', () => {
  it('has 4 difficulties', () => { expect(TOWER_LEVELS).toHaveLength(4); });
  it('multiplies the gain again with every floor won', () => {
    for (const level of TOWER_LEVELS) for (let floor = 2; floor <= TOWER_FLOORS; floor += 1)
      expect(towerMultiplier(level, floor) / towerMultiplier(level, floor - 1)).toBeCloseTo(floorFactor(level));
  });
  it('pays more the harder the difficulty, at every floor', () => {
    for (let floor = 1; floor <= TOWER_FLOORS; floor += 1) for (let i = 1; i < TOWER_LEVELS.length; i += 1) {
      expect(towerMultiplier(TOWER_LEVELS[i], floor)).toBeGreaterThan(towerMultiplier(TOWER_LEVELS[i - 1], floor));
      expect(safeChance(TOWER_LEVELS[i])).toBeLessThan(safeChance(TOWER_LEVELS[i - 1]));
    }
  });
  it('pays nothing before the first floor and whole credits after', () => {
    expect(towerGain(10, TOWER_LEVELS[2], 0)).toBe(0);
    expect(towerGain(10, TOWER_LEVELS[2], 1)).toBe(19);
    expect(towerGain(10, TOWER_LEVELS[2], 3)).toBe(77);
  });
  it('never returns more than it risks on average', () => {
    for (const level of TOWER_LEVELS) expect(towerMultiplier(level, 5) * safeChance(level) ** 5).toBeCloseTo(0.97);
  });
  it('puts the trap under the chosen tile only on a loss', () => {
    const extreme = TOWER_LEVELS[3];
    expect(trapLayout(extreme, 1, true)).not.toContain(1);
    expect(trapLayout(extreme, 1, true)).toHaveLength(2);
    expect(trapLayout(extreme, 1, false)).toContain(1);
    expect(trapLayout(extreme, 1, false)).toHaveLength(2);
  });
});
