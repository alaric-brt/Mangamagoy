import { describe, expect, it } from 'vitest';
import { isBigWin } from '../../public/casino/js/big-win-rules.js';
describe('Gros gain', () => {
  it('needs a bet above 500', () => { expect(isBigWin(500, 50000)).toBe(false); expect(isBigWin(501, 5010)).toBe(true); });
  it('needs at least ×10', () => { expect(isBigWin(1000, 9999)).toBe(false); expect(isBigWin(1000, 10000)).toBe(true); });
});
import { bigWinTier } from '../../public/casino/js/big-win-rules.js';
describe('Paliers de gros gain', () => {
  it('has no tier below a big win', () => { expect(bigWinTier(400, 400000)).toBeNull(); expect(bigWinTier(1000, 9000)).toBeNull(); });
  it('×10 is a big win, ×50 huge, ×100 legendary', () => {
    expect(bigWinTier(1000, 10000).label).toBe('GROS GAIN');
    expect(bigWinTier(1000, 49999).key).toBe('big');
    expect(bigWinTier(1000, 50000).label).toBe('ÉNORME');
    expect(bigWinTier(1000, 100000).label).toBe('LÉGENDAIRE');
  });
});
