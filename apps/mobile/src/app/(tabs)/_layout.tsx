import { Tabs } from "expo-router";
import { Platform } from "react-native";
import { BlurView } from "expo-blur";
import { Icon } from "@/components/icons";
import { color, font, layout } from "@/lib/theme";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: color.accent,
        tabBarInactiveTintColor: color.faint,
        tabBarLabelStyle: { fontFamily: font.bodySemibold, fontSize: 9 },
        tabBarStyle: {
          position: "absolute",
          left: 13,
          right: 13,
          bottom: 13,
          // Centre the floating bar on the column width for tablet/desktop web
          // (margin:auto within the left/right box is honoured by react-native-web).
          maxWidth: layout.contentMaxWidth,
          marginHorizontal: "auto",
          height: 64,
          borderRadius: 20,
          borderTopWidth: 0,
          borderWidth: Platform.OS === "web" ? 1 : 0,
          borderColor: color.line,
          backgroundColor: Platform.OS === "android" ? "rgba(20,20,23,0.96)" : "rgba(20,20,23,0.82)",
          elevation: 0,
          ...(Platform.OS === "web"
            ? { boxShadow: "0 12px 32px rgba(0,0,0,0.45)" } as object
            : {
                shadowColor: "#000",
                shadowOpacity: 0.4,
                shadowRadius: 24,
                shadowOffset: { width: 0, height: 12 },
              }),
        },
        tabBarBackground: () =>
          Platform.OS === "ios" ? (
            <BlurView intensity={40} tint="dark" style={{ flex: 1, borderRadius: 20, overflow: "hidden" }} />
          ) : null,
        tabBarItemStyle: { paddingTop: 8 },
      }}
    >
      <Tabs.Screen
        name="today"
        options={{ title: "Today", tabBarIcon: ({ color: c }) => <Icon name="home" color={c as string} size={21} /> }}
      />
      <Tabs.Screen
        name="train"
        options={{ title: "Train", tabBarIcon: ({ color: c }) => <Icon name="dumbbell" color={c as string} size={21} /> }}
      />
      <Tabs.Screen
        name="nutrition"
        options={{ title: "Nutrition", tabBarIcon: ({ color: c }) => <Icon name="fork" color={c as string} size={21} /> }}
      />
      <Tabs.Screen
        name="progress"
        options={{ title: "Progress", tabBarIcon: ({ color: c }) => <Icon name="chart" color={c as string} size={21} /> }}
      />
      <Tabs.Screen
        name="social"
        options={{ title: "Social", tabBarIcon: ({ color: c }) => <Icon name="users" color={c as string} size={21} /> }}
      />
    </Tabs>
  );
}
