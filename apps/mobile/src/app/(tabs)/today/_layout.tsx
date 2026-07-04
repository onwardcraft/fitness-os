import { Stack } from "expo-router";
import { color } from "@/lib/theme";

export default function TodayLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="quick-add" options={{ presentation: "modal" }} />
    </Stack>
  );
}
