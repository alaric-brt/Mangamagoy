import { describe, expect, it } from "vitest";
import { SLOT_PAYS, PAIR_PAYS, linePays, WILD, FREE, MULT, CHEST, FREE_SPINS, CHEST_PAYS, SPECIALS, drawSymbol, evaluateSlots } from "../../public/casino/js/jeux/slots-rules.js";

const T = [0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 5], TM = [8, 15, 30, 80, 300, 1000];
// Grille sans aucune combinaison : chaque test y place ses propres cases.
const blank = () => [0, 3, 5, 7, 1, 2, 4, 6, 8, 0, 3, 5, 7, 1, 2];
const play = (cells) => evaluateSlots(Object.assign(blank(), cells), 100, T, TM);

describe("Machine à sous · cases spéciales", () => {
  it("pays nothing on a grid without any combination", () => {
    expect(play({})).toMatchObject({ gain: 0, freeSpins: 0, chest: null, multiplier: 1 });
  });
  it("lets a joker replace a car on a line", () => {
    const out = play({ 0: 0, 1: WILD, 2: 0 });
    expect(out.wins[0]).toMatchObject({ line: 1, symbol: 0, count: 3 });
    expect(out.gain).toBe(160); // 100 × 8 / 5 lignes
  });
  it("gives 5, 10 and 20 free spins for 3, 4 and 5 free-spin cells anywhere", () => {
    expect(FREE_SPINS).toEqual({ 3: 5, 4: 10, 5: 20 });
    expect(play({ 0: FREE, 7: FREE }).freeSpins).toBe(0);
    expect(play({ 0: FREE, 7: FREE, 14: FREE }).freeSpins).toBe(5);
    expect(play({ 0: FREE, 7: FREE, 14: FREE, 3: FREE }).freeSpins).toBe(10);
    expect(play({ 0: FREE, 7: FREE, 14: FREE, 3: FREE, 9: FREE, 11: FREE }).freeSpins).toBe(20);
  });
  it("doubles line gains for each ×2 cell, up to three cells", () => {
    const line = { 0: 0, 1: 0, 2: 0 };
    expect(play({ ...line, 9: MULT }).gain).toBe(320);
    expect(play({ ...line, 9: MULT, 13: MULT, 14: MULT, 8: MULT }).gain).toBe(1280);
    expect(play({ 9: MULT }).gain).toBe(0);
  });
  it("pays chests anywhere as a multiple of the stake, without the ×2 cells", () => {
    expect(CHEST_PAYS).toEqual({ 3: 3, 4: 15, 5: 50 });
    expect(play({ 3: CHEST, 8: CHEST, 13: CHEST }).gain).toBe(300);
    expect(play({ 3: CHEST, 8: CHEST, 13: CHEST, 9: MULT }).gain).toBe(300);
  });
  it("draws each special cell with its displayed chance", () => {
    const bag = [0];
    expect(drawSymbol(bag, () => 0)).toBe(WILD);
    expect(drawSymbol(bag, () => SPECIALS[WILD].chance)).toBe(FREE);
    const all = Object.values(SPECIALS).reduce((sum, s) => sum + s.chance, 0);
    expect(drawSymbol(bag, () => all - 1e-9)).toBe(CHEST);
    expect(drawSymbol(bag, () => all)).toBe(0);
  });
});

// Voitures : 0-2 communes, 3-4 peu communes, 5-6 rares, 7-8 épiques, 9 légendaire.
const balanced = (cells) => evaluateSlots(Object.assign(blank(), cells), 100, T, SLOT_PAYS);
describe("Machine à sous · gains selon la rareté", () => {
  it("pays more for every rarer car, at least 5 times the previous rarity", () => {
    expect(SLOT_PAYS).toEqual([6, 35, 175, 900, 5000, 25000]);
    for (let tier = 1; tier < SLOT_PAYS.length; tier++) expect(SLOT_PAYS[tier] / SLOT_PAYS[tier - 1]).toBeGreaterThanOrEqual(5);
  });
  it("pays a line of 3 cars ×1.2, ×7, ×35, ×180 and ×1000 the stake from common to legendary", () => {
    expect([0, 1, 2, 3, 4].map((tier) => linePays(tier, 3))).toEqual([1.2, 7, 35, 180, 1000]);
    expect(balanced({ 0: 0, 1: 0, 2: 0 }).gain).toBe(120);
    expect(balanced({ 0: 3, 1: 3, 2: 3, 3: 0 }).gain).toBe(700);
    expect(balanced({ 0: 5, 1: 5, 2: 5, 3: 0 }).gain).toBe(3500);
    expect(balanced({ 0: 7, 1: 7, 2: 7, 3: 0 }).gain).toBe(18000);
    expect(balanced({ 0: 9, 1: 9, 2: 9 }).gain).toBe(100000);
  });
  it("doubles a line of 4 and quadruples a line of 5", () => {
    expect(balanced({ 0: 0, 1: 0, 2: 0, 3: 0, 4: 2 }).gain).toBe(240);
    expect(balanced({ 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 }).gain).toBe(480);
  });
  it("never pays less than the stake on a winning line", () => {
    for (let tier = 0; tier < 5; tier++) expect(linePays(tier, 3)).toBeGreaterThan(1);
  });
  it("refunds the stake for a consolation pair", () => {
    expect(PAIR_PAYS).toBe(1);
    const out = balanced({ 5: 1, 6: 1 });
    expect(out.wins[0]).toMatchObject({ consolation: true, count: 2 });
    expect(out.gain).toBe(100);
  });
});
