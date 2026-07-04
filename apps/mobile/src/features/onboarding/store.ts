import { create } from "zustand";
import type { GeneratedProgram, MacroTargets, OnboardingAnswersInput } from "@fitness-os/shared";

export type OnboardingDraft = Partial<OnboardingAnswersInput>;

export interface PlanResult {
  targets: MacroTargets;
  variants: GeneratedProgram[];
}

interface OnboardingState {
  draft: OnboardingDraft;
  planResult: PlanResult | null;
  patch: (fields: OnboardingDraft) => void;
  setPlanResult: (r: PlanResult) => void;
  reset: () => void;
}

const initialDraft: OnboardingDraft = {
  unitsWeight: "kg",
  unitsLength: "cm",
  gymEquipment: [],
  homeEquipment: [],
  injuryFlags: [],
  dietaryRestrictions: [],
  supplements: [],
  restDayPreference: "spread_evenly",
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
};

export const useOnboardingStore = create<OnboardingState>((set) => ({
  draft: { ...initialDraft },
  planResult: null,
  patch: (fields) => set((s) => ({ draft: { ...s.draft, ...fields } })),
  setPlanResult: (r) => set({ planResult: r }),
  reset: () => set({ draft: { ...initialDraft }, planResult: null }),
}));
