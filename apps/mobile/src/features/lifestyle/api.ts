import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPatch, apiPost } from "@/lib/api";

export interface RoutineItem {
  id: string;
  time: string;
  title: string;
  type: "wakeup" | "water" | "supplement" | "workout" | "sleep" | "custom";
  emoji: string | null;
  isActive: boolean;
  completed: boolean;
}

export interface DailyScore {
  done: number;
  total: number;
  pct: number;
  isPeakDay: boolean;
}

export interface Streak {
  streakType: string;
  currentCount: number;
  bestCount: number;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function useRoutine(date: string = today()) {
  return useQuery({
    queryKey: ["lifestyle", "routine", date],
    queryFn: () => apiGet<{ logDate: string; items: RoutineItem[]; score: DailyScore | null }>(`/api/lifestyle/routine?date=${date}`),
  });
}

export function useCheckRoutineItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { itemId: string; logDate: string; completed: boolean }) =>
      apiPost<{ score: DailyScore; streak: Streak }>(`/api/lifestyle/routine/${input.itemId}/check`, {
        logDate: input.logDate,
        completed: input.completed,
      }),
    onSuccess: (_data, vars) => qc.invalidateQueries({ queryKey: ["lifestyle", "routine", vars.logDate] }),
  });
}

export function useAllRoutineItems() {
  return useQuery({
    queryKey: ["lifestyle", "routine-items"],
    queryFn: () => apiGet<{ items: RoutineItem[] }>("/api/lifestyle/routine-items"),
  });
}

export function useSetRoutineItemActive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { itemId: string; isActive: boolean }) =>
      apiPatch(`/api/lifestyle/routine-items/${input.itemId}`, { isActive: input.isActive }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["lifestyle", "routine-items"] });
      qc.invalidateQueries({ queryKey: ["lifestyle", "routine"] });
    },
  });
}

export function useStreaks() {
  return useQuery({ queryKey: ["lifestyle", "streaks"], queryFn: () => apiGet<{ streaks: Streak[] }>("/api/lifestyle/streaks") });
}

export interface DailyScoreRow extends DailyScore {
  logDate: string;
}

export function useDailyScoreHistory(days = 14) {
  return useQuery({
    queryKey: ["lifestyle", "daily-scores", days],
    queryFn: () => apiGet<{ dailyScores: DailyScoreRow[] }>(`/api/lifestyle/daily-scores?days=${days}`),
  });
}

export interface ActivityLog {
  logDate: string;
  steps: number;
  activeMinutes: number | null;
}

export function useActivity() {
  return useQuery({ queryKey: ["lifestyle", "activity"], queryFn: () => apiGet<{ activityLogs: ActivityLog[] }>("/api/lifestyle/activity") });
}

export function useLogActivity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { logDate: string; steps: number; activeMinutes?: number }) => apiPost("/api/lifestyle/activity", input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["lifestyle", "activity"] }),
  });
}
