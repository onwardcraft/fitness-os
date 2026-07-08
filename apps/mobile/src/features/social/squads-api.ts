import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost } from "@/lib/api";

export interface SquadMember {
  userId: string;
  name: string;
  role: "owner" | "member";
  contribution: number;
}

export interface SquadGoal {
  id: string;
  title: string;
  metricType: "workouts" | "peak_days";
  targetValue: number;
  periodStart: string;
  periodEnd: string;
  totalContribution: number;
}

export interface Squad {
  id: string;
  name: string;
  ownerUserId: string;
  inviteCode: string;
  members: SquadMember[];
  goal: SquadGoal | null;
}

export interface SquadSummary {
  id: string;
  name: string;
  inviteCode: string;
}

export function useSquads() {
  return useQuery({ queryKey: ["social", "squads"], queryFn: () => apiGet<{ squads: SquadSummary[] }>("/api/social/squads") });
}

export function useSquad(squadId: string | undefined) {
  return useQuery({
    queryKey: ["social", "squads", squadId],
    queryFn: () => apiGet<{ squad: Squad }>(`/api/social/squads/${squadId}`),
    enabled: !!squadId,
  });
}

export function useCreateSquad() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => apiPost<{ squad: Squad }>("/api/social/squads", { name }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["social", "squads"] }),
  });
}

export function useCreateSquadGoal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      squadId: string;
      title: string;
      metricType: SquadGoal["metricType"];
      targetValue: number;
      periodStart: string;
      periodEnd: string;
    }) => apiPost<{ squad: Squad }>(`/api/social/squads/${input.squadId}/goals`, input),
    onSuccess: (_data, vars) => qc.invalidateQueries({ queryKey: ["social", "squads", vars.squadId] }),
  });
}

export function useCheerSquad() {
  return useMutation({
    mutationFn: (squadId: string) => apiPost<{ ok: boolean; cheered: number }>(`/api/social/squads/${squadId}/cheer`, {}),
  });
}
