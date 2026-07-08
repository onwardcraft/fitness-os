import { Stack } from "expo-router";
import { color } from "@/lib/theme";

export default function TrainLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: color.bg },
        animation: "slide_from_right",
      }}
    />
  );
}
