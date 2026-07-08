import { View, Text, StyleSheet } from "react-native";
import { Link, router } from "expo-router";
import Svg, { Path } from "react-native-svg";
import { Screen, BigButton } from "@/components/ui";
import { color, font, spacing } from "@/lib/theme";

export default function Welcome() {
  return (
    <Screen
      footer={
        <>
          <BigButton label="Get started →" onPress={() => router.push("/(auth)/sign-up")} />
          <Link href="/(auth)/log-in" style={s.loginLink}>
            <Text style={s.loginText}>
              Already have an account? <Text style={s.loginTextAccent}>Log in</Text>
            </Text>
          </Link>
        </>
      }
    >
      <View style={s.center}>
        <View style={s.badge}>
          <Svg width={44} height={44} viewBox="0 0 24 24" fill="none">
            <Path
              d="M12 3c1 4-3 5-3 9a3 3 0 0 0 6 0c0-1-1-2-1-3 2 1 3 3 3 5a6 6 0 0 1-12 0c0-5 5-7 7-11z"
              stroke={color.onAccent}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill={color.onAccent}
            />
          </Svg>
        </View>
        <Text style={s.title}>Nishaana</Text>
        <Text style={s.lede}>
          Daily playbook, training that adapts to your gear, and progress that actually adds up.
        </Text>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.xl, paddingHorizontal: spacing.md },
  badge: {
    width: 88,
    height: 88,
    borderRadius: 27,
    backgroundColor: color.accent,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: color.accent,
    shadowOpacity: 0.6,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 14 },
    elevation: 10,
  },
  title: { fontFamily: font.display, fontSize: 32, color: color.text, textAlign: "center" },
  lede: { fontFamily: font.body, fontSize: 14, color: color.sub, textAlign: "center", lineHeight: 21, maxWidth: 260 },
  loginLink: { alignSelf: "center", marginTop: spacing.md, marginBottom: spacing.lg },
  loginText: { fontFamily: font.bodyMedium, fontSize: 13, color: color.faint },
  loginTextAccent: { color: color.accent, fontFamily: font.bodyBold },
});
