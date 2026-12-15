import { describe, expect, it } from "vitest";
import {
  CITY_BUILDINGS,
  CITY_OFFLINE_HOURS,
  CITY_RANKS,
  claimableCredits,
  collectCity,
  createCity,
  hourlyIncome,
  isBuildingUnlocked,
  settleCity,
  upgradeCost,
} from "../../public/casino/js/city-rules.js";

const HOUR = 3_600_000;

describe("Ma ville", () => {
  it("limits offline production to the 24 hours chosen by the player", () => {
    const city = { ...createCity(0), levels: [1, 0, 0, 0, 0, 0] };
    const settled = settleCity(city, 25 * HOUR);
    expect(CITY_OFFLINE_HOURS).toBe(24);
    expect(claimableCredits(settled)).toBe(6 * 24);
  });

  it("keeps fractional production and only pays whole credits", () => {
    const city = { ...createCity(0), levels: [1, 0, 0, 0, 0, 0] };
    const result = collectCity(city, 900_000);
    expect(result.credits).toBe(1);
    expect(result.city.reserve).toBeCloseTo(0.5);
  });

  it("shows the same construction and first upgrade prices that are charged", () => {
    expect(upgradeCost(CITY_BUILDINGS[0], 0)).toBe(100);
    expect(upgradeCost(CITY_BUILDINGS[0], 1)).toBe(170);
  });

  it("unlocks the market after the first building level", () => {
    expect(isBuildingUnlocked(CITY_BUILDINGS[1], [0, 0, 0, 0, 0, 0])).toBe(false);
    expect(isBuildingUnlocked(CITY_BUILDINGS[1], [1, 0, 0, 0, 0, 0])).toBe(true);
  });

  it("adds every building level to the hourly income", () => {
    expect(hourlyIncome([2, 1, 0, 0, 0, 0])).toBe(32);
    expect(CITY_RANKS.at(-1)?.at).toBe(25);
  });
});
