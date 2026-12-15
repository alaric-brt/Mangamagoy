import { describe, expect, it } from "vitest";
import { BET_MS, CYCLE_MS, MAX_CRASH, cashout, crashFromUniform, schedule } from "@/lib/rocket-rules";

describe("Fusée partagée", () => {
  it("explose entre ×1 et le plafond", () => {
    expect(crashFromUniform(0)).toBe(1);
    expect(crashFromUniform(0.5)).toBe(1.94);
    expect(crashFromUniform(0.9999999)).toBe(MAX_CRASH);
  });
  it("chaque vol tient dans son cycle", () => {
    const s = schedule(10, MAX_CRASH);
    expect(s.launch).toBe(10 * CYCLE_MS + BET_MS);
    expect(s.end).toBeLessThanOrEqual(11 * CYCLE_MS);
  });
  it("paie le multiplicateur avant l'explosion, rien après", () => {
    const s = schedule(3, 2);
    expect(cashout(3, 2, s.launch - 1)).toEqual({});
    const mid = cashout(3, 2, s.launch + 3000).m!;
    expect(mid).toBeGreaterThan(1.4);
    expect(mid).toBeLessThan(2);
    expect(cashout(3, 2, s.crashAt)).toEqual({ crash: 2 });
  });
});
