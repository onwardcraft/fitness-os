import { useState } from "react";
import { router } from "expo-router";
import { Screen, ProgressDots, Heading, Subtext, ToggleRow, BigButton } from "@/components/ui";

// Notification preferences aren't wired to the backend yet (Settings/Phase 4
// scope) — this screen just sets sensible local defaults for now so it isn't
// a dead end in the flow.
export default function NotificationsScreen() {
  const [workoutReminder, setWorkoutReminder] = useState(true);
  const [waterNudges, setWaterNudges] = useState(true);
  const [streakWarning, setStreakWarning] = useState(true);

  return (
    <Screen
      scroll
      footer={<BigButton label="Continue →" onPress={() => router.push("/(onboarding)/targets")} />}
    >
      <ProgressDots count={13} active={10} onBack={() => router.back()} />
      <Heading>Stay on track</Heading>
      <Subtext>You can change these anytime in Settings.</Subtext>

      <ToggleRow title="Workout reminder" subtitle="Nudge before your session" value={workoutReminder} onChange={setWorkoutReminder} />
      <ToggleRow title="Water nudges" subtitle="Every couple hours" value={waterNudges} onChange={setWaterNudges} />
      <ToggleRow title="Streak warning" subtitle="If today's at risk" value={streakWarning} onChange={setStreakWarning} />

    </Screen>
  );
}
