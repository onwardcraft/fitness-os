import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ProfileUpdateInput } from "@fitness-os/shared";
import { apiGet, apiPatch, apiDelete } from "@/lib/api";

export interface MeProfile {
  sex: "male" | "female" | null;
  birthDate: string | null;
  heightCm: number | null;
  unitsWeight: "kg" | "lb";
  unitsLength: "cm" | "in";
  timezone: string;
  trainingLocation: "gym" | "home" | "both" | null;
  activityLevel: "sedentary" | "light" | "moderate" | "very_active" | null;
  sleepGoalMin: number | null;
  waterGoalMl: number | null;
  dietaryPreference: string | null;
  dietaryRestrictions: string[] | null;
}

export interface Me {
  userId: string;
  name: string | null;
  email: string | null;
  onboardingCompleted: boolean;
  profile: MeProfile | null;
}

export function useMe() {
  return useQuery({ queryKey: ["me"], queryFn: () => apiGet<Me>("/api/me") });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ProfileUpdateInput) => apiPatch<{ ok: true }>("/api/me/profile", input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["me"] }),
  });
}

export function useDeleteAccount() {
  return useMutation({
    mutationFn: () => apiDelete<{ ok: true }>("/api/me"),
  });
}

export interface MeStats {
  workoutsCompleted: number;
  totalVolumeKg: number;
  daysLogged: number;
  peakDays: number;
  currentStreak: number;
  bestStreak: number;
}

export function useMyStats() {
  return useQuery({ queryKey: ["me", "stats"], queryFn: () => apiGet<MeStats>("/api/me/stats") });
}
