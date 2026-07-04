import { useState } from "react";
import { View, Text, StyleSheet, Share, Alert } from "react-native";
import { router } from "expo-router";
import { HeaderPage, Screen, TextField, BigButton, GhostButton } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useMyInvite, useRedeemInvite } from "@/features/social/invites-api";
import { color, font, radius, spacing } from "@/lib/theme";

export default function Invite() {
  const { data } = useMyInvite();
  const redeem = useRedeemInvite();
  const [code, setCode] = useState("");

  const onShare = async () => {
    if (!data?.invite) return;
    await Share.share({ message: `Join me on Nishaana — use code ${data.invite.code} to add me as a friend.` });
  };

  const onRedeem = async () => {
    try {
      const result = await redeem.mutateAsync(code.trim());
      Alert.alert(
        result.type === "squad" ? "Joined squad!" : "Friend added!",
        result.type === "squad" ? `You joined ${result.squad?.name}.` : `You're now friends with ${result.friend?.name}.`,
      );
      setCode("");
      router.back();
    } catch {
      Alert.alert("Invalid code", "That invite code doesn't look right — check and try again.");
    }
  };

  return (
    <Screen scroll>
      <HeaderPage title="Invite" onBack={() => router.back()} />

      <View style={s.codeCard}>
        <Icon name="share" color={color.accent} size={22} />
        <Text style={s.codeLabel}>Your invite code</Text>
        <Text style={s.code}>{data?.invite.code ?? "—"}</Text>
        <Text style={s.uses}>{data?.invite.usesCount ?? 0} friends joined with this code</Text>
        <BigButton label="Share code" onPress={onShare} />
      </View>

      <Text style={s.sectionTitle}>Have a code?</Text>
      <TextField label="Invite code" value={code} onChangeText={setCode} placeholder="e.g. j7tion" autoCapitalize="none" />
      <GhostButton label="Join" onPress={onRedeem} disabled={!code} loading={redeem.isPending} />
    </Screen>
  );
}

const s = StyleSheet.create({
  codeCard: {
    alignItems: "center",
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.lg,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    gap: 6,
  },
  codeLabel: { fontFamily: font.bodyMedium, fontSize: 12, color: color.faint, marginTop: 4 },
  code: { fontFamily: font.display, fontSize: 30, color: color.text, letterSpacing: 2 },
  uses: { fontFamily: font.body, fontSize: 11.5, color: color.faint, marginBottom: 10 },
  sectionTitle: { fontFamily: font.bodyBold, fontSize: 15, color: color.text, marginBottom: spacing.md },
});
