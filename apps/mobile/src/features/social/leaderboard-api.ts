import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";

export interface LeaderboardEntry {
  userId: string;
  name: string;
  points: number;
  isMe: boolean;
}

export function useLeaderboard(params: { scope: "friends" | "squad"; squadId?: string; period: "week" | "month" }) {
  const query = new URLSearchParams({ scope: params.scope, period: params.period });
  if (params.squadId) query.set("squadId", params.squadId);
  return useQuery({
    queryKey: ["social", "leaderboard", params],
    queryFn: () => apiGet<{ entries: LeaderboardEntry[] }>(`/api/social/leaderboard?${query.toString()}`),
  });
}
