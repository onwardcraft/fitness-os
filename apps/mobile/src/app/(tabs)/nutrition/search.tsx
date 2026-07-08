import { useState } from "react";
import { View, Text, StyleSheet, FlatList, Pressable } from "react-native";
import { router } from "expo-router";
import { HeaderPage, Screen, TextField } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useFoodSearch } from "@/features/nutrition/api";
import { color, font, radius } from "@/lib/theme";

export default function FoodSearch() {
  const [search, setSearch] = useState("");
  const { data } = useFoodSearch(search);

  return (
    <Screen scroll={false}>
      <HeaderPage
        title="Add food"
        onBack={() => router.back()}
      />
      <TextField label="Search" value={search} onChangeText={setSearch} placeholder="Search foods…" />
      <Pressable style={s.createRow} onPress={() => router.push("/(tabs)/nutrition/create-food")}>
        <Icon name="plus" color={color.accent} size={16} />
        <Text style={s.createText}>Create a custom food</Text>
      </Pressable>
      <FlatList
        data={data?.foods ?? []}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
        renderItem={({ item }) => (
          <Pressable style={s.row} onPress={() => router.push(`/(tabs)/nutrition/food/${item.id}`)}>
            <View style={{ flex: 1 }}>
              <Text style={s.name}>{item.name}</Text>
              <Text style={s.meta}>
                {item.servingSize}
                {item.servingUnit} · {Math.round(item.calories)} kcal · {Math.round(item.proteinG)}g P
                {item.violatesRestriction ? " · ⚠️ contains a food you avoid" : ""}
              </Text>
            </View>
            <Icon name="plus" color={color.accent} size={16} />
          </Pressable>
        )}
      />
    </Screen>
  );
}

const s = StyleSheet.create({
  createRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 10, marginBottom: 8 },
  createText: { fontFamily: font.bodySemibold, fontSize: 13, color: color.accent },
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
  name: { fontFamily: font.bodyBold, fontSize: 13.5, color: color.text },
  meta: { fontFamily: font.body, fontSize: 11, color: color.faint, marginTop: 2 },
});
