import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost, apiUrl } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

export interface WeightLog {
  id: string;
  logDate: string;
  weightKg: number;
  bodyFatPct: number | null;
}

export interface BodyMeasurement {
  id: string;
  logDate: string;
  measurementType: string;
  valueCm: number;
}

export interface ProgressPhoto {
  id: string;
  takenAt: string;
  pose: "front" | "side" | "back";
  status: "pending" | "ready";
}

export interface LiftPR {
  exerciseId: string;
  exerciseName: string;
  bestWeightKg: number;
  bestVolumeKg: number;
  est1RmKg: number;
}

export interface SleepLog {
  logDate: string;
  durationMin: number;
  sleepScore: number | null;
}

export function useWeightLogs() {
  return useQuery({ queryKey: ["body", "weight"], queryFn: () => apiGet<{ weightLogs: WeightLog[] }>("/api/body/weight") });
}

export function useLogWeight() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { logDate: string; weightKg: number; bodyFatPct?: number }) =>
      apiPost("/api/body/weight", input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["body", "weight"] }),
  });
}

export function useMeasurements() {
  return useQuery({
    queryKey: ["body", "measurements"],
    queryFn: () => apiGet<{ measurements: BodyMeasurement[] }>("/api/body/measurements"),
  });
}

export function useLogMeasurement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { logDate: string; measurementType: string; valueCm: number }) =>
      apiPost("/api/body/measurements", input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["body", "measurements"] }),
  });
}

export function useProgressPhotos() {
  return useQuery({ queryKey: ["body", "photos"], queryFn: () => apiGet<{ photos: ProgressPhoto[] }>("/api/body/photos") });
}

function blobToDataUri(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read image"));
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(blob);
  });
}

/**
 * Photos are private — served only through an auth-gated route, not a plain
 * URL an <Image> could hit directly. Fetch via authClient.$fetch (attaches
 * the bearer token) and hand back a data URI Image can render.
 */
export function useAuthedPhotoUri(photoId: string) {
  return useQuery({
    queryKey: ["body", "photo-uri", photoId],
    queryFn: async () => {
      const { data, error } = await authClient.$fetch(apiUrl(`/api/body/photos/${photoId}/image`), { method: "GET" });
      if (error) throw error;
      return blobToDataUri(data as Blob);
    },
    enabled: !!photoId,
    staleTime: Infinity,
  });
}

export function useUploadPhoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { uri: string; pose: "front" | "side" | "back" }) => {
      const form = new FormData();
      form.append("pose", input.pose);
      form.append("file", { uri: input.uri, name: "photo.jpg", type: "image/jpeg" } as any);
      const { data, error } = await authClient.$fetch(apiUrl("/api/body/photos"), { method: "POST", body: form });
      if (error) throw error;
      return data as { photo: ProgressPhoto };
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["body", "photos"] }),
  });
}

export function useStrength() {
  return useQuery({ queryKey: ["body", "strength"], queryFn: () => apiGet<{ lifts: LiftPR[] }>("/api/body/strength") });
}

export function useSleepLogs() {
  return useQuery({ queryKey: ["body", "sleep"], queryFn: () => apiGet<{ sleepLogs: SleepLog[] }>("/api/body/sleep") });
}

export function useLogSleep() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { logDate: string; durationMin: number }) => apiPost("/api/body/sleep", input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["body", "sleep"] }),
  });
}
