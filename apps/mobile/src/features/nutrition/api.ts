import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost } from "@/lib/api";
import { localDateString } from "@/lib/dates";

export interface MacroTargets {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface Food {
  id: string;
  name: string;
  brand: string | null;
  servingSize: number;
  servingUnit: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  violatesRestriction?: boolean;
}

export interface MealEntry {
  id: string;
  foodId: string;
  foodName: string;
  quantity: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface Meal {
  id: string;
  mealType: "breakfast" | "lunch" | "dinner" | "snack";
  entries: MealEntry[];
}

export interface DaySummary {
  logDate: string;
  targets: MacroTargets | null;
  consumed: MacroTargets;
  meals: Meal[];
}

export function useNutritionDay(date: string = localDateString()) {
  return useQuery({
    queryKey: ["nutrition", "day", date],
    queryFn: () => apiGet<DaySummary>(`/api/nutrition/day?date=${date}`),
  });
}

export function useFoodSearch(search: string) {
  return useQuery({
    queryKey: ["foods", search],
    queryFn: () => apiGet<{ foods: Food[] }>(`/api/nutrition/foods${search ? `?search=${encodeURIComponent(search)}` : ""}`),
  });
}

export function useFoodDetail(id: string) {
  return useQuery({
    queryKey: ["food", id],
    queryFn: () => apiGet<{ food: Food }>(`/api/nutrition/foods/${id}`),
    enabled: !!id,
  });
}

export function useCreateFood() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (food: Partial<Food>) => apiPost<{ food: Food }>("/api/nutrition/foods", food),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["foods"] }),
  });
}

export function useAddMealEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { logDate: string; mealType: Meal["mealType"]; foodId: string; quantity: number }) =>
      apiPost("/api/nutrition/meals/entries", input),
    onSuccess: (_data, vars) => qc.invalidateQueries({ queryKey: ["nutrition", "day", vars.logDate] }),
  });
}

export function useWaterDay(date: string = localDateString()) {
  return useQuery({
    queryKey: ["water", date],
    queryFn: () => apiGet<{ totalMl: number; logs: { id: string; amountMl: number; loggedAt: string }[] }>(
      `/api/nutrition/water?date=${date}`,
    ),
  });
}

export function useAddWater() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (amountMl: number) => apiPost<{ totalMl: number }>("/api/nutrition/water", { amountMl }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["water"] }),
  });
}
