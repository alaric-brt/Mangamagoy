import { describe, it, expect } from 'vitest';
import { isWin } from '../../public/casino/js/win-rules.js';
describe('Gagnants', () => {
  it('includes positive net wins', () => { expect(isWin(10, 19)).toBe(true); });
  it('excludes losses', () => { expect(isWin(10, 0)).toBe(false); });
  it('excludes draws', () => { expect(isWin(10, 10)).toBe(false); });
});
