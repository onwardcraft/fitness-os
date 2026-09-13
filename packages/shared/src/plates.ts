/**
 * Standard-gym barbell loading. Greedy from largest to smallest plate is
 * optimal here because standard plate denominations form a canonical set
 * (each is a multiple pattern of the smaller ones) — no need for a full
 * knapsack search.
 */

export const STANDARD_BAR_KG = 20;
export const STANDARD_PLATES_KG = [25, 20, 15, 10, 5, 2.5, 1.25];

export interface PlateLoadout {
  /** One side of the bar, largest plate first. */
  perSide: number[];
  totalKg: number;
  /** False when totalKg can't exactly hit the target (e.g. below bar weight, or an odd increment the plate set can't make). */
  achievable: boolean;
}

export function calculatePlateLoadout(
  targetWeightKg: number,
  barWeightKg: number = STANDARD_BAR_KG,
  availablePlatesKg: number[] = STANDARD_PLATES_KG,
): PlateLoadout {
  const perSideTarget = Math.max(0, (targetWeightKg - barWeightKg) / 2);
  const sorted = [...availablePlatesKg].sort((a, b) => b - a);

  const perSide: number[] = [];
  let remaining = perSideTarget;
  for (const plate of sorted) {
    while (remaining - plate > -1e-9) {
      perSide.push(plate);
      remaining -= plate;
    }
  }

  const totalKg = Math.round((barWeightKg + perSide.reduce((sum, p) => sum + p, 0) * 2) * 100) / 100;
  return { perSide, totalKg, achievable: Math.abs(totalKg - targetWeightKg) < 0.01 };
}
