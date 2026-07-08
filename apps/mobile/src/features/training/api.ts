import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost, apiPatch, apiUrl } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

export interface ProgramDayExercise {
  id: string;
  exerciseId: string;
  exerciseName: string;
  orderIndex: number;
  targetSets: number;
  targetRepLow: number;
  targetRepHigh: number;
  targetRestSec: number;
  targetWeightKg: number | null;
  isFallback: boolean;
}

export interface ProgramDay {
  id: string;
  name: string;
  dayOrder: number;
  weekdayHint: number | null;
  exercises: ProgramDayExercise[];
}

export interface Program {
  id: string;
  name: string;
  splitType: string;
  daysPerWeek: number;
  days: ProgramDay[];
}

export type SetType = "normal" | "drop" | "amrap" | "failure";

export interface SetLog {
  id: string;
  exerciseLogId: string;
  setIndex: number;
  weightKg: number;
  reps: number;
  rpe: number | null;
  isWarmup: boolean;
  isCompleted: boolean;
  setType: SetType;
}

export interface SessionExerciseLog {
  id: string;
  exerciseId: string;
  exerciseName: string;
  orderIndex: number;
  targetSets: number;
  targetRepLow: number;
  targetRepHigh: number;
  targetRestSec: number;
  targetWeightKg: number | null;
  notes: string | null;
  equipmentRequired: string[];
  sets: SetLog[];
}

export interface Session {
  id: string;
  programDayId: string | null;
  status: "in_progress" | "completed" | "abandoned";
  startedAt: string;
  completedAt: string | null;
  durationSec: number | null;
  totalVolumeKg: number | null;
  totalSets: number | null;
  exerciseLogs: SessionExerciseLog[];
}

export interface OverloadRecommendation {
  exerciseId: string;
  isNewPrWeight: boolean;
  bestWeightKg: number;
  recommendation: { action: "increase" | "hold" | "deload"; nextWeightKg: number; reason: string };
}

export function useActiveProgram() {
  return useQuery({
    queryKey: ["program", "active"],
    queryFn: () => apiGet<{ program: Program | null }>("/api/programs/active"),
  });
}

export interface ProgramSummary {
  id: string;
  name: string;
  splitType: string;
  daysPerWeek: number;
  goal: string;
  experienceLevel: string;
  isActive: boolean;
}

export function usePrograms() {
  return useQuery({
    queryKey: ["programs", "list"],
    queryFn: () => apiGet<{ programs: ProgramSummary[] }>("/api/programs"),
  });
}

export function useProgram(id: string) {
  return useQuery({
    queryKey: ["program", id],
    queryFn: () => apiGet<{ program: Program | null }>(`/api/programs/${id}`),
    enabled: !!id,
  });
}

export function useActivateProgram() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (programId: string) => apiPatch<{ ok: true }>(`/api/programs/${programId}/activate`, {}),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["programs", "list"] });
      qc.invalidateQueries({ queryKey: ["program", "active"] });
    },
  });
}

export function useActiveSession() {
  return useQuery({
    queryKey: ["session", "active"],
    queryFn: () => apiGet<{ session: Session | null }>("/api/sessions/active"),
  });
}

export function useStartSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (programDayId?: string) => apiPost<{ session: Session }>("/api/sessions", { programDayId }),
    onSuccess: (data) => qc.setQueryData(["session", "active"], data),
  });
}

export function useLogSet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      sessionId: string;
      exerciseLogId: string;
      setIndex: number;
      weightKg: number;
      reps: number;
      isWarmup?: boolean;
      isCompleted?: boolean;
      setType?: SetType;
    }) => apiPost<{ set: SetLog }>(`/api/sessions/${input.sessionId}/sets`, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["session", "active"] }),
  });
}

export function useFinishSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { sessionId: string; status: "completed" | "abandoned" }) => {
      const { data, error } = await authClient.$fetch(apiUrl(`/api/sessions/${input.sessionId}`), {
        method: "PATCH",
        body: { status: input.status },
      });
      if (error) throw error;
      return data as { session: Session; recommendations: OverloadRecommendation[] };
    },
    onSuccess: () => {
      qc.setQueryData(["session", "active"], { session: null });
      qc.invalidateQueries({ queryKey: ["sessions", "history"] });
    },
  });
}

export interface ExerciseSummary {
  id: string;
  name: string;
  category: string;
  movementPattern: string;
  equipmentRequired: string[];
  isCompound: boolean;
  difficultyLevel: string;
  matchesEquipment: boolean;
  matchesInjury: boolean;
}

export function useExerciseLibrary(params: { category?: string; search?: string }) {
  const query = new URLSearchParams();
  if (params.category) query.set("category", params.category);
  if (params.search) query.set("search", params.search);
  return useQuery({
    queryKey: ["exercises", params],
    queryFn: () => apiGet<{ exercises: ExerciseSummary[] }>(`/api/exercises?${query.toString()}`),
  });
}

export function useExerciseDetail(id: string) {
  return useQuery({
    queryKey: ["exercise", id],
    queryFn: () => apiGet<{ exercise: any }>(`/api/exercises/${id}`),
    enabled: !!id,
  });
}

export function useExerciseAlternatives(id: string) {
  return useQuery({
    queryKey: ["exercise", id, "alternatives"],
    queryFn: () =>
      apiGet<{ current: { id: string; name: string }; alternatives: (ExerciseSummary & { sameMovementPattern: boolean })[] }>(
        `/api/exercises/${id}/alternatives`,
      ),
    enabled: !!id,
  });
}

export function useWorkoutHistory() {
  return useQuery({
    queryKey: ["sessions", "history"],
    queryFn: () => apiGet<{ sessions: Session[] }>("/api/sessions"),
  });
}
