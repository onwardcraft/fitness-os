import { useEffect, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { router } from "expo-router";
import { HeaderPage, Screen, SectionTitle, TextField, BigButton, GhostButton, SmallButton } from "@/components/ui";
import { useMe, useUpdateProfile, useDeleteAccount } from "@/features/me/api";
import { authClient } from "@/lib/auth-client";
import { queryClient } from "@/lib/query-client";
import { color, font, radius, spacing } from "@/lib/theme";

export default function Account() {
  const { data } = useMe();
  const update = useUpdateProfile();
  const del = useDeleteAccount();
  const [name, setName] = useState("");
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (data?.name) setName(data.name);
  }, [data?.name]);

  const onSignOut = async () => {
    await authClient.signOut();
    queryClient.clear();
    router.replace("/(auth)/welcome");
  };

  const onDelete = async () => {
    await del.mutateAsync();
    await authClient.signOut().catch(() => {});
    queryClient.clear();
    router.replace("/(auth)/welcome");
  };

  const nameChanged = !!name && name !== data?.name;

  return (
    <Screen scroll>
      <HeaderPage title="Account & data" onBack={() => router.back()} />

      <SectionTitle>Display name</SectionTitle>
      <TextField label="Name" value={name} onChangeText={setName} placeholder="Your name" autoCapitalize="words" />
      <SmallButton
        label={update.isSuccess && !nameChanged ? "Saved" : "Save name"}
        variant={nameChanged ? "solid" : "ghost"}
        disabled={!nameChanged || update.isPending}
        onPress={() => update.mutate({ name })}
      />

      <View style={{ height: spacing.xl }} />
      <SectionTitle>Session</SectionTitle>
      <GhostButton label="Sign out" onPress={onSignOut} />

      <View style={{ height: spacing.xl }} />
      <SectionTitle>Danger zone</SectionTitle>
      <View style={s.danger}>
        <Text style={s.dangerTitle}>Delete account</Text>
        <Text style={s.dangerBody}>
          Permanently deletes your account and all data — workouts, nutrition, photos, progress. This cannot be undone.
        </Text>
        {confirming ? (
          <View style={{ gap: 8 }}>
            <BigButton
              label={del.isPending ? "Deleting…" : "Yes, delete everything"}
              loading={del.isPending}
              onPress={onDelete}
            />
            <GhostButton label="Cancel" onPress={() => setConfirming(false)} />
          </View>
        ) : (
          <Text style={s.deleteLink} onPress={() => setConfirming(true)}>
            Delete my account
          </Text>
        )}
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  danger: {
    backgroundColor: "rgba(255,157,166,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,157,166,0.25)",
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: 8,
  },
  dangerTitle: { fontFamily: font.bodyBold, fontSize: 15, color: color.rose },
  dangerBody: { fontFamily: font.body, fontSize: 12.5, color: color.sub, lineHeight: 18, marginBottom: 6 },
  deleteLink: { fontFamily: font.bodyBold, fontSize: 13.5, color: color.rose, paddingVertical: 6 },
});
