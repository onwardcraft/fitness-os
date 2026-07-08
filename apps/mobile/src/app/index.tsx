import { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import { View, ActivityIndicator } from "react-native";
import { useSession } from "@/lib/auth-client";
import { apiGet } from "@/lib/api";
import { color } from "@/lib/theme";

export default function Index() {
  const { data: session, isPending } = useSession();
  const [onboardingCompleted, setOnboardingCompleted] = useState<boolean | null>(null);

  useEffect(() => {
    if (!session) {
      setOnboardingCompleted(null);
      return;
    }
    apiGet<{ onboardingCompleted: boolean }>("/api/me")
      .then((r) => setOnboardingCompleted(r.onboardingCompleted))
      .catch(() => setOnboardingCompleted(false));
  }, [session]);

  if (isPending || (session && onboardingCompleted === null)) {
    return (
      <View style={{ flex: 1, backgroundColor: color.bg, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={color.accent} />
      </View>
    );
  }

  if (!session) return <Redirect href="/(auth)/welcome" />;
  if (!onboardingCompleted) return <Redirect href="/(onboarding)/goal" />;
  return <Redirect href="/(tabs)/today" />;
}
