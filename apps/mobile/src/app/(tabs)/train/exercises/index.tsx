import { useState } from "react";
import { View, Text, StyleSheet, FlatList, Pressable } from "react-native";
import { router } from "expo-router";
import { HeaderPage, Screen, Chip, TextField } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useExerciseLibrary } from "@/features/training/api";
import { color, font, radius } from "@/lib/theme";

const CATEGORIES = ["chest", "back", "shoulders", "legs", "arms", "core"];

export default function ExerciseLibrary() {
  const [category, setCategory] = useState<string | undefined>();
  const [search, setSearch] = useState("");
  const { data } = useExerciseLibrary({ category, search: search || undefined });

  return (
    <Screen scroll={false}>
      <HeaderPage title="Exercise library" onBack={() => router.back()} />
      <TextField label="Search" value={search} onChangeText={setSearch} placeholder="Search exercises…" />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
        <Chip label="All" selected={!category} onPress={() => setCategory(undefined)} />
        {CATEGORIES.map((c) => (
          <Chip key={c} label={c[0].toUpperCase() + c.slice(1)} selected={category === c} onPress={() => setCategory(c)} />
        ))}
      </View>
      <FlatList
        data={data?.exercises ?? []}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
        renderItem={({ item }) => (
          <Pressable style={s.row} onPress={() => router.push(`/(tabs)/train/exercises/${item.id}`)}>
            <View style={[s.icon, !item.matchesEquipment && s.iconDim]}>
              <Icon name="dumbbell" color={item.matchesEquipment ? color.accent : color.faint} size={16} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.name}>{item.name}</Text>
              <Text style={s.meta}>
                {item.category} {item.matchesEquipment ? "· matches your gym ✦" : "· different equipment"}
              </Text>
            </View>
            <Icon name="chevron" color={color.faint} size={16} />
          </Pressable>
        )}
      />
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
  icon: { width: 36, height: 36, borderRadius: 11, backgroundColor: "rgba(255,122,61,0.14)", alignItems: "center", justifyContent: "center" },
  iconDim: { backgroundColor: color.card2 },
  name: { fontFamily: font.bodyBold, fontSize: 13.5, color: color.text, textTransform: "capitalize" },
  meta: { fontFamily: font.body, fontSize: 11, color: color.faint, marginTop: 1, textTransform: "capitalize" },
});
