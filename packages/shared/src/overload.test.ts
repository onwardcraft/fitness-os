import { describe, expect, it } from "vitest";
import { bestEst1RM, estimate1RM, recommend, sessionVolume } from "./overload";

describe("estimate1RM", () => {
  it("matches the Epley formula", () => {
    expect(estimate1RM(100, 5)).toBeCloseTo(100 * (1 + 5 / 30), 1);
  });
  it("returns the raw weight for a single rep", () => {
    expect(estimate1RM(100, 1)).toBe(100);
  });
  it("returns 0 for zero/negative reps", () => {
    expect(estimate1RM(100, 0)).toBe(0);
  });
});

describe("sessionVolume", () => {
  it("sums weight*reps, excluding warmups", () => {
    const vol = sessionVolume([
      { weightKg: 20, reps: 10, isWarmup: true },
      { weightKg: 60, reps: 8 },
      { weightKg: 60, reps: 8 },
    ]);
    expect(vol).toBe(60 * 8 * 2);
  });
});

describe("bestEst1RM", () => {
  it("takes the max estimated 1RM across working sets", () => {
    const best = bestEst1RM([
      { weightKg: 60, reps: 8 },
      { weightKg: 62.5, reps: 5 },
    ]);
    expect(best).toBeCloseTo(Math.max(estimate1RM(60, 8), estimate1RM(62.5, 5)), 1);
  });
});

describe("recommend", () => {
  it("holds when there is fewer than 2 sessions of history", () => {
    const rec = recommend([{ topWeightKg: 60, repsAtTopWeight: [8, 8, 8], targetRepLow: 8 }], 60, true);
    expect(rec.action).toBe("hold");
    expect(rec.nextWeightKg).toBe(60);
  });

  it("increases by 2.5kg for a compound lift after 2 consecutive hits", () => {
    const history = [
      { topWeightKg: 60, repsAtTopWeight: [8, 8, 9], targetRepLow: 8 },
      { topWeightKg: 60, repsAtTopWeight: [8, 8, 8], targetRepLow: 8 },
    ];
    const rec = recommend(history, 60, true);
    expect(rec.action).toBe("increase");
    expect(rec.nextWeightKg).toBe(62.5);
  });

  it("increases by 1.25kg for an isolation lift after 2 consecutive hits", () => {
    const history = [
      { topWeightKg: 20, repsAtTopWeight: [12, 12], targetRepLow: 10 },
      { topWeightKg: 20, repsAtTopWeight: [12, 11], targetRepLow: 10 },
    ];
    const rec = recommend(history, 20, false);
    expect(rec.action).toBe("increase");
    expect(rec.nextWeightKg).toBe(21.25);
  });

  it("holds after 2 consecutive misses", () => {
    const history = [
      { topWeightKg: 60, repsAtTopWeight: [6, 7], targetRepLow: 8 },
      { topWeightKg: 60, repsAtTopWeight: [7, 7], targetRepLow: 8 },
    ];
    const rec = recommend(history, 60, true);
    expect(rec.action).toBe("hold");
    expect(rec.nextWeightKg).toBe(60);
  });

  it("deloads 10% after 3+ consecutive misses instead of holding forever", () => {
    const history = [
      { topWeightKg: 60, repsAtTopWeight: [8, 8, 8], targetRepLow: 8 },
      { topWeightKg: 60, repsAtTopWeight: [6, 6], targetRepLow: 8 },
      { topWeightKg: 60, repsAtTopWeight: [6, 7], targetRepLow: 8 },
      { topWeightKg: 60, repsAtTopWeight: [7, 7], targetRepLow: 8 },
    ];
    const rec = recommend(history, 60, true);
    expect(rec.action).toBe("deload");
    expect(rec.nextWeightKg).toBe(54);
  });

  it("holds on mixed results", () => {
    const history = [
      { topWeightKg: 60, repsAtTopWeight: [6, 7], targetRepLow: 8 },
      { topWeightKg: 60, repsAtTopWeight: [8, 8], targetRepLow: 8 },
    ];
    const rec = recommend(history, 60, true);
    expect(rec.action).toBe("hold");
  });
});
