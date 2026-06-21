/** Shared DTO types the API returns and the client consumes. */

export interface TodayGoal {
  current: number;
  target: number;
}

export interface TodayExercise {
  exerciseId: string;
  dayExerciseId: string;
  name: string;
  category: string;
  isCompound: boolean;
  targetSets: number;
  targetReps: number;
  restSeconds: number;
  lastTime: { topWeightKg: number; reps: number; date: string } | null;
  recommendation: { action: string; toKg?: number; reason: string } | null;
}

export interface TodayPayload {
  date: string;
  dayName: string;
  isRestDay: boolean;
  activeSessionId: string | null;
  workout: { dayId: string | null; exercises: TodayExercise[] };
  goals: {
    calories: TodayGoal;
    protein: TodayGoal;
    water: TodayGoal;
  };
  summary: { workoutCompleted: boolean; latestWeightKg: number | null };
}

export interface ApiError {
  error: string;
  detail?: string;
  fields?: Record<string, string>;
}
