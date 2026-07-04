import { View, Text, StyleSheet, Pressable } from "react-native";
import { router, type Href } from "expo-router";
import { HeaderPage, Screen, SectionTitle } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useMe } from "@/features/me/api";
import { color, font, radius, spacing } from "@/lib/theme";

type IconName = React.ComponentProps<typeof Icon>["name"];

function Row({ icon, title, value, onPress }: { icon: IconName; title: string; value?: string; onPress: () => void }) {
  return (
    <Pressable style={s.row} onPress={onPress}>
      <View style={s.rowIcon}>
        <Icon name={icon} color={color.accent} size={17} />
      </View>
      <Text style={s.rowTitle}>{title}</Text>
      <View style={s.rowRight}>
        {value ? <Text style={s.rowValue}>{value}</Text> : null}
        <Icon name="chevron" color={color.faint} size={16} />
      </View>
    </Pressable>
  );
}

export default function Settings() {
  const { data } = useMe();

  return (
    <Screen scroll>
      <HeaderPage title="Settings" onBack={() => router.back()} />

      <View style={s.profileCard}>
        <View style={s.avatar}>
          <Text style={s.avatarText}>{(data?.name ?? "?").slice(0, 1).toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.name}>{data?.name ?? "—"}</Text>
          <Text style={s.email}>{data?.email ?? ""}</Text>
        </View>
      </View>

      <SectionTitle>Your plan</SectionTitle>
      <Row icon="target" title="Profile & targets" onPress={() => router.push("/settings/profile")} />
      <Row icon="dumbbell" title="Programs" onPress={() => router.push("/(tabs)/train/programs" as Href)} />
      <Row icon="trophy" title="Achievements" onPress={() => router.push("/(tabs)/progress/achievements" as Href)} />

      <SectionTitle>Preferences</SectionTitle>
      <Row icon="clock" title="Notifications" onPress={() => router.push("/settings/notifications")} />
      <Row icon="flame" title="Subscription" value="Free" onPress={() => router.push("/settings/subscription")} />

      <SectionTitle>Account</SectionTitle>
      <Row icon="users" title="Account & data" onPress={() => router.push("/settings/account")} />
    </Screen>
  );
}

const s = StyleSheet.create({
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.sm,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 99,
    backgroundColor: color.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontFamily: font.display, fontSize: 22, color: color.onAccent },
  name: { fontFamily: font.bodyBold, fontSize: 16, color: color.text },
  email: { fontFamily: font.body, fontSize: 12.5, color: color.faint, marginTop: 2 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.sm,
    paddingVertical: 13,
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "rgba(255,122,61,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  rowTitle: { flex: 1, fontFamily: font.bodySemibold, fontSize: 14, color: color.text },
  rowRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  rowValue: { fontFamily: font.bodyMedium, fontSize: 12.5, color: color.faint },
});
