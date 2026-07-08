import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost } from "@/lib/api";

export interface Invite {
  id: string;
  code: string;
  usesCount: number;
}

export function useMyInvite() {
  return useQuery({ queryKey: ["social", "invites", "mine"], queryFn: () => apiGet<{ invite: Invite }>("/api/social/invites/mine") });
}

export function useRedeemInvite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (code: string) =>
      apiPost<{ type: "squad" | "friend"; squad?: { name: string }; friend?: { name: string } }>("/api/social/invites/redeem", { code }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["social", "friends"] });
      qc.invalidateQueries({ queryKey: ["social", "squads"] });
    },
  });
}
