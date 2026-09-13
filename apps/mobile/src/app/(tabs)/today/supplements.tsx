import { View, Text, StyleSheet, Pressable } from "react-native";
import { router } from "expo-router";
import { HeaderPage, Screen } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useRoutine, useCheckRoutineItem } from "@/features/lifestyle/api";
import { localDateString } from "@/lib/dates";
import { color, font, radius } from "@/lib/theme";

export default function Supplements() {
  const today = localDateString();
  const { data } = useRoutine(today);
  const check = useCheckRoutineItem();
  const supplements = (data?.items ?? []).filter((i) => i.type === "supplement");

  return (
    <Screen scroll>
      <HeaderPage title="Supplements" onBack={() => router.back()} />
      {supplements.length === 0 ? (
        <Text style={{ color: color.faint, fontFamily: font.body }}>
          No supplements set up yet — add them from onboarding or the routine editor.
        </Text>
      ) : (
        supplements.map((item) => (
          <View key={item.id} style={[s.row, item.completed && s.rowDone]}>
            <View style={s.icon}>
              <Icon name="drop" color={color.amber} size={16} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[s.title, item.completed && s.titleDone]}>{item.title}</Text>
              <Text style={s.time}>{item.time}</Text>
            </View>
            <Pressable
              style={[s.check, item.completed && s.checkDone]}
              onPress={() => check.mutate({ itemId: item.id, logDate: today, completed: !item.completed })}
              accessibilityRole="button"
              accessibilityLabel={item.completed ? `Mark ${item.title} not taken` : `Mark ${item.title} taken`}
              hitSlop={8}
            >
              {item.completed ? <Icon name="check" color={color.onAccent} size={12} /> : null}
            </Pressable>
          </View>
        ))
      )}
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
  rowDone: { opacity: 0.55 },
  icon: { width: 36, height: 36, borderRadius: 11, backgroundColor: "rgba(244,206,107,0.14)", alignItems: "center", justifyContent: "center" },
  title: { fontFamily: font.bodySemibold, fontSize: 13.5, color: color.text },
  titleDone: { textDecorationLine: "line-through", color: color.faint },
  time: { fontFamily: font.body, fontSize: 11.5, color: color.faint, marginTop: 1 },
  check: { width: 25, height: 25, borderRadius: 8, borderWidth: 2, borderColor: color.line, alignItems: "center", justifyContent: "center" },
  checkDone: { backgroundColor: color.accent, borderColor: color.accent },
});
