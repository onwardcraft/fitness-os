import { describe, expect, it } from "vitest";
import { calculatePlateLoadout, STANDARD_BAR_KG } from "./plates";

describe("calculatePlateLoadout", () => {
  it("splits a round total evenly per side", () => {
    const loadout = calculatePlateLoadout(100);
    expect(loadout.perSide).toEqual([25, 15]);
    expect(loadout.totalKg).toBe(100);
    expect(loadout.achievable).toBe(true);
  });

  it("handles a fractional-plate target", () => {
    const loadout = calculatePlateLoadout(62.5);
    expect(loadout.perSide).toEqual([20, 1.25]);
    expect(loadout.totalKg).toBe(62.5);
    expect(loadout.achievable).toBe(true);
  });

  it("returns an empty per-side load for bar-only weight", () => {
    const loadout = calculatePlateLoadout(STANDARD_BAR_KG);
    expect(loadout.perSide).toEqual([]);
    expect(loadout.totalKg).toBe(STANDARD_BAR_KG);
    expect(loadout.achievable).toBe(true);
  });

  it("flags a target below the bar weight as unachievable rather than going negative", () => {
    const loadout = calculatePlateLoadout(15);
    expect(loadout.perSide).toEqual([]);
    expect(loadout.totalKg).toBe(STANDARD_BAR_KG);
    expect(loadout.achievable).toBe(false);
  });

  it("respects a custom bar weight and plate set", () => {
    const loadout = calculatePlateLoadout(50, 15, [10, 5]);
    // (50-15)/2 = 17.5 per side -> 10 + 5 = 15, 2.5 short (not in the set)
    expect(loadout.perSide).toEqual([10, 5]);
    expect(loadout.totalKg).toBe(45);
    expect(loadout.achievable).toBe(false);
  });
});
