import { Component, type ReactNode } from "react";
import { View, Text, StyleSheet } from "react-native";
import { router } from "expo-router";
import { Icon } from "./icons";
import { BigButton, GhostButton } from "./ui";
import { color, font, radius, spacing } from "@/lib/theme";

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

// React error boundaries must be class components — there is no hook
// equivalent. Catches any render crash anywhere in the screen tree (most
// dangerous mid-workout, where the alternative is a blank white screen with
// no way back) and offers a recovery path instead.
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: { componentStack?: string | null }) {
    // TODO: forward to a crash-reporting SDK (Sentry/PostHog) once one is
    // wired up — nothing captures this today.
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  reset = () => this.setState({ error: null });

  goHome = () => {
    this.reset();
    router.replace("/(tabs)/today");
  };

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <View style={s.container}>
        <View style={s.iconWrap}>
          <Icon name="alert" size={32} color={color.rose} />
        </View>
        <Text style={s.title}>Something went wrong</Text>
        <Text style={s.subtitle}>The screen hit an unexpected error. Your logged data is safe — try again or head back to Today.</Text>
        <View style={s.actions}>
          <BigButton label="Try again" onPress={this.reset} />
          <GhostButton label="Go to Today" onPress={this.goHome} />
        </View>
      </View>
    );
  }
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: color.bg,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xxl,
    gap: spacing.sm,
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    backgroundColor: color.card2,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  title: { fontFamily: font.display, fontSize: 22, color: color.text, textAlign: "center" },
  subtitle: { fontFamily: font.body, fontSize: 13.5, color: color.sub, textAlign: "center", marginTop: 4, marginBottom: spacing.xl },
  actions: { width: "100%", gap: spacing.sm },
});
