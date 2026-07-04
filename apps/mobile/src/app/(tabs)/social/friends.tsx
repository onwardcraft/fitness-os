import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { router } from "expo-router";
import { HeaderPage, Screen, SectionTitle } from "@/components/ui";
import { Icon } from "@/components/icons";
import {
  useFriends,
  useFriendRequests,
  useSuggestedFriends,
  useSendFriendRequest,
  useAcceptFriendRequest,
  useSendNudge,
} from "@/features/social/friends-api";
import { color, font, radius } from "@/lib/theme";

export default function Friends() {
  const { data: friendsData } = useFriends();
  const { data: requestsData } = useFriendRequests();
  const { data: suggestedData } = useSuggestedFriends();
  const sendRequest = useSendFriendRequest();
  const acceptRequest = useAcceptFriendRequest();
  const sendNudge = useSendNudge();

  const friends = friendsData?.friends ?? [];
  const requests = requestsData?.requests ?? [];
  const suggested = suggestedData?.suggestions ?? [];

  return (
    <Screen>
      <HeaderPage title="Friends" onBack={() => router.back()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {requests.length > 0 ? (
          <>
            <SectionTitle>Requests</SectionTitle>
            {requests.map((r) => (
              <View key={r.friendshipId} style={s.row}>
                <View style={s.avatar}>
                  <Text style={s.avatarText}>{r.from.name[0]}</Text>
                </View>
                <Text style={s.rowText}>{r.from.name}</Text>
                <Pressable style={s.acceptBtn} onPress={() => acceptRequest.mutate(r.friendshipId)}>
                  <Text style={s.acceptText}>Accept</Text>
                </Pressable>
              </View>
            ))}
          </>
        ) : null}

        <SectionTitle>Your gym bros</SectionTitle>
        {friends.length === 0 ? (
          <Text style={{ color: color.faint, fontFamily: font.body }}>No friends yet — add someone below.</Text>
        ) : (
          friends.map((f) => (
            <View key={f.id} style={s.row}>
              <View style={s.avatar}>
                <Icon name="flame" color={f.isPeakDayToday ? color.accent : color.faint} size={16} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.rowText}>{f.name}</Text>
                <Text style={s.rowMeta}>
                  {f.isPeakDayToday ? "🔥 Peak day today" : "Resting"} · {f.streak}-day streak
                </Text>
              </View>
              <Pressable style={s.nudgeBtn} onPress={() => sendNudge.mutate({ toUserId: f.id, type: f.isPeakDayToday ? "clap" : "nudge" })}>
                <Text style={s.nudgeText}>{f.isPeakDayToday ? "👏" : "Nudge"}</Text>
              </Pressable>
            </View>
          ))
        )}

        {suggested.length > 0 ? (
          <>
            <SectionTitle>Suggested</SectionTitle>
            {suggested.map((s2) => (
              <View key={s2.id} style={s.row}>
                <View style={s.avatar}>
                  <Icon name="users" color={color.faint} size={16} />
                </View>
                <Text style={s.rowText}>{s2.name}</Text>
                <Pressable style={s.acceptBtn} onPress={() => sendRequest.mutate(s2.id)}>
                  <Icon name="plus" color={color.accent} size={14} />
                </Pressable>
              </View>
            ))}
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.sm,
    padding: 13,
    marginBottom: 8,
  },
  avatar: { width: 36, height: 36, borderRadius: 11, backgroundColor: color.card2, alignItems: "center", justifyContent: "center" },
  avatarText: { fontFamily: font.bodyBold, fontSize: 14, color: color.accent },
  rowText: { flex: 1, fontFamily: font.bodyBold, fontSize: 13.5, color: color.text },
  rowMeta: { fontFamily: font.body, fontSize: 11, color: color.faint, marginTop: 1 },
  acceptBtn: { backgroundColor: color.accent, borderRadius: 99, paddingVertical: 7, paddingHorizontal: 13 },
  acceptText: { fontFamily: font.bodyBold, fontSize: 12, color: color.onAccent },
  nudgeBtn: { backgroundColor: color.card2, borderRadius: 99, paddingVertical: 7, paddingHorizontal: 13 },
  nudgeText: { fontFamily: font.bodySemibold, fontSize: 12, color: color.sub },
});
