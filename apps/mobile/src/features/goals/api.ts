import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost, apiDelete } from "@/lib/api";

export interface Goal {
  id: string;
  type: "weight" | "lift" | "streak" | "custom";
  title: string;
  exerciseId: string | null;
  targetValue: number;
  startValue: number | null;
  currentValue: number | null;
  progressPct: number;
  targetDate: string | null;
  achievedAt: string | null;
}

export interface LiftOption {
  exerciseId: string;
  exerciseName: string;
  bestWeightKg: number;
}

export function useGoals() {
  return useQuery({ queryKey: ["goals"], queryFn: () => apiGet<{ goals: Goal[] }>("/api/goals") });
}

export function useLiftOptions() {
  return useQuery({ queryKey: ["goals", "lift-options"], queryFn: () => apiGet<{ options: LiftOption[] }>("/api/goals/lift-options") });
}

export function useCreateGoal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { type: Goal["type"]; title: string; targetValue: number; exerciseId?: string; targetDate?: string }) =>
      apiPost<{ goal: Goal }>("/api/goals", input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["goals"] }),
  });
}

export function useDeleteGoal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiDelete(`/api/goals/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["goals"] }),
  });
}
