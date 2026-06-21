import React from "react";
import { Text, View, Pressable, StyleSheet, ViewStyle, TextStyle } from "react-native";
import { usePathname, router } from "expo-router";
import { c, sp, radius } from "./theme";
import { useAuth } from "./auth";

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function H1({ children }: { children: React.ReactNode }) {
  return <Text style={styles.h1}>{children}</Text>;
}
export function H2({ children }: { children: React.ReactNode }) {
  return <Text style={styles.h2}>{children}</Text>;
}
export function Muted({ children, style }: { children: React.ReactNode; style?: TextStyle }) {
  return <Text style={[styles.muted, style]}>{children}</Text>;
}

export function Button({
  title,
  onPress,
  variant = "primary",
  disabled,
}: {
  title: string;
  onPress: () => void;
  variant?: "primary" | "ghost" | "green";
  disabled?: boolean;
}) {
  const bg = variant === "primary" ? c.primary : variant === "green" ? c.green : "transparent";
  const border = variant === "ghost" ? c.border : "transparent";
  // Dark text on bright fills (premium + AA contrast); light text on ghost.
  const fg = variant === "ghost" ? c.text : c.primaryText;
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: bg, borderColor: border, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
      ]}
    >
      <Text style={[styles.btnText, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}

export function ProgressBar({ value, target, color = c.primary }: { value: number; target: number; color?: string }) {
  const pct = target > 0 ? Math.min(1, value / target) : 0;
  return (
    <View style={styles.barTrack}>
      <View style={[styles.barFill, { width: `${pct * 100}%`, backgroundColor: color }]} />
    </View>
  );
}

const TABS = [
  { href: "/today", label: "Today" },
  { href: "/workout", label: "Workout" },
  { href: "/nutrition", label: "Nutrition" },
  { href: "/progress", label: "Progress" },
];

export function NavBar() {
  const pathname = usePathname();
  const { logout } = useAuth();
  return (
    <View style={styles.nav}>
      <Text style={styles.brand}>💪 Fitness OS</Text>
      <View style={styles.navTabs}>
        {TABS.map((t) => {
          const active = pathname === t.href;
          return (
            <Pressable key={t.href} onPress={() => router.replace(t.href as any)}>
              <Text style={[styles.navTab, active && styles.navTabActive]}>{t.label}</Text>
            </Pressable>
          );
        })}
        <Pressable onPress={() => logout()}>
          <Text style={[styles.navTab, { color: c.muted }]}>Logout</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: c.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: c.border,
    padding: sp.lg,
    marginBottom: sp.md,
  },
  h1: { color: c.text, fontSize: 26, fontWeight: "800", marginBottom: sp.xs },
  h2: { color: c.text, fontSize: 18, fontWeight: "700", marginBottom: sp.sm },
  muted: { color: c.muted, fontSize: 14 },
  btn: {
    paddingVertical: sp.md,
    paddingHorizontal: sp.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  btnText: { fontWeight: "700", fontSize: 15 },
  barTrack: { height: 10, backgroundColor: c.card2, borderRadius: radius.pill, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: radius.pill },
  nav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: sp.lg,
    paddingVertical: sp.md,
    borderBottomWidth: 1,
    borderBottomColor: c.border,
    backgroundColor: c.bg,
    flexWrap: "wrap",
    gap: sp.sm,
  },
  brand: { color: c.text, fontWeight: "800", fontSize: 18 },
  navTabs: { flexDirection: "row", alignItems: "center", gap: sp.lg, flexWrap: "wrap" },
  navTab: { color: c.text, fontSize: 15, fontWeight: "600" },
  navTabActive: { color: c.primary },
});
