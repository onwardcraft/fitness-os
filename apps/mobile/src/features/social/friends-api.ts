import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost } from "@/lib/api";

export interface FriendSummary {
  id: string;
  name: string;
  streak: number;
  isPeakDayToday: boolean;
}

export interface FriendRequest {
  friendshipId: string;
  from: FriendSummary;
}

export function useFriends() {
  return useQuery({ queryKey: ["social", "friends"], queryFn: () => apiGet<{ friends: FriendSummary[] }>("/api/social/friends") });
}

export function useFriendRequests() {
  return useQuery({
    queryKey: ["social", "friends", "requests"],
    queryFn: () => apiGet<{ requests: FriendRequest[] }>("/api/social/friends/requests"),
  });
}

export function useSuggestedFriends() {
  return useQuery({
    queryKey: ["social", "friends", "suggested"],
    queryFn: () => apiGet<{ suggestions: { id: string; name: string }[] }>("/api/social/friends/suggested"),
  });
}

export function useSendFriendRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (toUserId: string) => apiPost("/api/social/friends/request", { toUserId }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["social", "friends"] }),
  });
}

export function useAcceptFriendRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (friendshipId: string) => apiPost(`/api/social/friends/${friendshipId}/accept`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["social", "friends"] }),
  });
}

export function useSendNudge() {
  return useMutation({
    mutationFn: (input: { toUserId: string; type: "nudge" | "clap" }) => apiPost("/api/social/friends/nudges", input),
  });
}
