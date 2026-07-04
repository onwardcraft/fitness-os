import { useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { router } from "expo-router";
import { HeaderPage, Screen, TextField, BigButton, ProgressBar, SectionTitle } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useSquads, useSquad, useCreateSquad, useCreateSquadGoal, useCheerSquad } from "@/features/social/squads-api";
import { color, font, radius, spacing } from "@/lib/theme";

function addDaysIso(iso: string, days: number): string {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export default function SquadScreen() {
  const { data: squadsData } = useSquads();
  const squads = squadsData?.squads ?? [];
  const activeSquadId = squads[0]?.id;
  const { data: squadData } = useSquad(activeSquadId);
  const squad = squadData?.squad;

  const createSquad = useCreateSquad();
  const createGoal = useCreateSquadGoal();
  const cheer = useCheerSquad();
  const [name, setName] = useState("");
  const [cheered, setCheered] = useState(false);

  if (!activeSquadId) {
    return (
      <Screen>
        <HeaderPage title="Squad" onBack={() => router.back()} />
        <Text style={{ color: color.sub, fontFamily: font.body, marginBottom: spacing.md }}>
          Squads share a weekly goal — everyone's effort counts toward one combined number.
        </Text>
        <TextField label="Squad name" value={name} onChangeText={setName} placeholder="Morning Crew" />
        <BigButton label="Create squad" onPress={() => createSquad.mutate(name)} disabled={!name} loading={createSquad.isPending} />
      </Screen>
    );
  }

  if (!squad) return <Screen><HeaderPage title="Squad" onBack={() => router.back()} /></Screen>;

  const pct = squad.goal ? Math.round((squad.goal.totalContribution / squad.goal.targetValue) * 100) : 0;

  return (
    <Screen>
      <HeaderPage
        title={squad.name}
        onBack={() => router.back()}
        rightSlot={
          <Pressable onPress={() => router.push("/(tabs)/social/invite")}>
            <Icon name="share" color={color.sub} size={17} />
          </Pressable>
        }
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {squad.goal ? (
          <View style={s.goalCard}>
            <Text style={s.goalTitle}>{squad.goal.title}</Text>
            <Text style={s.goalMeta}>
              {squad.goal.totalContribution} / {squad.goal.targetValue}
            </Text>
            <ProgressBar pct={pct} />
          </View>
        ) : (
          <View style={s.goalCard}>
            <Text style={s.goalTitle}>No shared goal yet</Text>
            <BigButton
              label="Set: 20 workouts this week"
              onPress={() => {
                const today = new Date().toISOString().slice(0, 10);
                createGoal.mutate({
                  squadId: squad.id,
                  title: "20 workouts this week",
                  metricType: "workouts",
                  targetValue: 20,
                  periodStart: today,
                  periodEnd: addDaysIso(today, 6),
                });
              }}
              loading={createGoal.isPending}
            />
          </View>
        )}

        <Pressable
          style={s.cheerBtn}
          onPress={() => {
            cheer.mutate(squad.id);
            setCheered(true);
          }}
          disabled={cheered}
        >
          <Text style={s.cheerText}>{cheered ? "Cheered 👏" : "Cheer the squad on 👏"}</Text>
        </Pressable>

        <SectionTitle>Members</SectionTitle>
        {[...squad.members]
          .sort((a, b) => b.contribution - a.contribution)
          .map((m) => (
            <View key={m.userId} style={s.memberRow}>
              <View style={s.avatar}>
                <Text style={s.avatarText}>{m.name[0]}</Text>
              </View>
              <Text style={s.memberName}>{m.name}</Text>
              {m.role === "owner" ? <Text style={s.ownerTag}>Owner</Text> : null}
              <Text style={s.memberContribution}>{m.contribution}</Text>
            </View>
          ))}
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  goalCard: { backgroundColor: color.card, borderWidth: 1, borderColor: color.line, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md },
  goalTitle: { fontFamily: font.bodyBold, fontSize: 15, color: color.text },
  goalMeta: { fontFamily: font.body, fontSize: 12, color: color.faint, marginTop: 2 },
  cheerBtn: { backgroundColor: color.card2, borderRadius: 99, paddingVertical: 12, alignItems: "center", marginBottom: spacing.lg },
  cheerText: { fontFamily: font.bodyBold, fontSize: 13.5, color: color.text },
  memberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.sm,
    padding: 12,
    marginBottom: 8,
  },
  avatar: { width: 32, height: 32, borderRadius: 10, backgroundColor: color.card2, alignItems: "center", justifyContent: "center" },
  avatarText: { fontFamily: font.bodyBold, fontSize: 13, color: color.accent },
  memberName: { flex: 1, fontFamily: font.bodyBold, fontSize: 13, color: color.text },
  ownerTag: { fontFamily: font.bodySemibold, fontSize: 10, color: color.faint, marginRight: 8 },
  memberContribution: { fontFamily: font.bodyBold, fontSize: 13, color: color.accent },
});
