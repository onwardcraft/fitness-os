import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable, ActivityIndicator } from "react-native";
import { Redirect, router } from "expo-router";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { Card, H2, Muted, Button } from "../lib/ui";
import { c, sp, radius } from "../lib/theme";

type Step = {
  key: string;
  q: string;
  kind: "number" | "choice";
  unit?: string;
  options?: [string, string][];
};

const STEPS: Step[] = [
  { key: "age", q: "Hey! 👋 I'm your coach. Let's build your plan in a minute. First — how old are you?", kind: "number", unit: "yrs" },
  { key: "heightCm", q: "Nice. How tall are you, in cm?", kind: "number", unit: "cm" },
  { key: "weightKg", q: "And your current weight, in kg?", kind: "number", unit: "kg" },
  { key: "gender", q: "What's your sex? (it changes the calorie math)", kind: "choice", options: [["male", "Male"], ["female", "Female"], ["other", "Other"]] },
  { key: "goal", q: "What's your main goal right now?", kind: "choice", options: [["lose_fat", "Lose fat"], ["build_muscle", "Build muscle"], ["recomp", "Recomp (both)"], ["maintain", "Maintain"]] },
  { key: "experience", q: "How experienced are you with lifting?", kind: "choice", options: [["beginner", "Beginner"], ["intermediate", "Intermediate"], ["advanced", "Advanced"]] },
  { key: "activityLevel", q: "Outside the gym, how active is your day?", kind: "choice", options: [["sedentary", "Sedentary"], ["light", "Light"], ["moderate", "Moderate"], ["active", "Active"], ["very_active", "Very active"]] },
  { key: "daysPerWeek", q: "How many days a week can you realistically train?", kind: "choice", options: [["3", "3 days"], ["4", "4 days"], ["5", "5 days"], ["6", "6 days"]] },
];

type Msg = { role: "coach" | "user"; text: string };

export default function Onboarding() {
  const { user, loading, refresh } = useAuth();
  const [messages, setMessages] = useState<Msg[]>([{ role: "coach", text: STEPS[0].q }]);
  const [stepIndex, setStepIndex] = useState(0);
  const [profile, setProfile] = useState<Record<string, any>>({});
  const [numInput, setNumInput] = useState("");
  const [phase, setPhase] = useState<"questions" | "plan" | "applying">("questions");
  const [plan, setPlan] = useState<any>(null);
  const [workoutKey, setWorkoutKey] = useState<string | null>(null);
  const [dietKey, setDietKey] = useState<string | null>(null);
  const scroller = useRef<ScrollView>(null);

  useEffect(() => {
    scroller.current?.scrollToEnd({ animated: true });
  }, [messages, phase]);

  if (loading) return <Spin />;
  if (!user) return <Redirect href="/login" />;

  const step = STEPS[stepIndex];

  async function advance(key: string, rawValue: string, label: string) {
    const value = STEPS.find((s) => s.key === key)?.kind === "number" ? Number(rawValue) : rawValue;
    const nextProfile = { ...profile, [key]: value };
    setProfile(nextProfile);
    setMessages((m) => [...m, { role: "user", text: label }]);
    setNumInput("");

    const next = stepIndex + 1;
    if (next < STEPS.length) {
      setStepIndex(next);
      setMessages((m) => [...m, { role: "coach", text: STEPS[next].q }]);
    } else {
      // all questions answered → generate plan
      setMessages((m) => [...m, { role: "coach", text: "Awesome — crunching your numbers and building options… 💪" }]);
      setPhase("plan");
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const data = await api("/api/onboarding/plan", { method: "POST", body: { ...nextProfile, timezone: tz } });
      setPlan(data);
      setWorkoutKey((data as any).workoutOptions.find((o: any) => o.recommended)?.key ?? null);
      setDietKey((data as any).dietOptions.find((o: any) => o.recommended)?.key ?? null);
      setMessages((m) => [
        ...m,
        { role: "coach", text: `Based on a TDEE of ~${(data as any).targets.tdee} kcal, here are your options. I've pre-picked what I'd recommend — change anything, then create your plan.` },
      ]);
    }
  }

  async function createPlan() {
    if (!workoutKey || !dietKey) return;
    setPhase("applying");
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    await api("/api/onboarding/apply", { method: "POST", body: { profile: { ...profile, timezone: tz }, workoutKey, dietKey } });
    await refresh();
    router.replace("/today");
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={styles.header}>
        <Text style={styles.brand}>💪 Let's set you up</Text>
      </View>
      <ScrollView ref={scroller} contentContainerStyle={styles.wrap}>
        <View style={styles.inner}>
          {messages.map((m, i) => (
            <View key={i} style={[styles.bubbleRow, m.role === "user" && { justifyContent: "flex-end" }]}>
              <View style={[styles.bubble, m.role === "user" ? styles.userBubble : styles.coachBubble]}>
                <Text style={m.role === "user" ? styles.userText : styles.coachText}>{m.text}</Text>
              </View>
            </View>
          ))}

          {phase === "plan" && plan && (
            <View style={{ marginTop: sp.md }}>
              <H2>Choose your workout split</H2>
              {plan.workoutOptions.map((o: any) => (
                <SelectCard key={o.key} selected={workoutKey === o.key} onPress={() => setWorkoutKey(o.key)} title={o.name} badge={o.recommended ? "Recommended" : undefined} subtitle={o.summary} />
              ))}
              <H2>Choose your nutrition target</H2>
              {plan.dietOptions.map((o: any) => (
                <SelectCard
                  key={o.key}
                  selected={dietKey === o.key}
                  onPress={() => setDietKey(o.key)}
                  title={o.name}
                  badge={o.recommended ? "Recommended" : undefined}
                  subtitle={`${o.calories} kcal · ${o.proteinG}P / ${o.carbsG}C / ${o.fatG}F — ${o.desc}`}
                />
              ))}
              <View style={{ marginTop: sp.md, marginBottom: sp.xxl }}>
                <Button title={phase === "applying" ? "Creating…" : "✅ Create my plan"} variant="green" onPress={createPlan} disabled={!workoutKey || !dietKey} />
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* input dock */}
      {phase === "questions" && (
        <View style={styles.dock}>
          {step.kind === "number" ? (
            <View style={{ flexDirection: "row", gap: sp.sm, alignItems: "center" }}>
              <TextInput
                value={numInput}
                onChangeText={setNumInput}
                keyboardType="decimal-pad"
                placeholder={`Enter ${step.unit}`}
                placeholderTextColor={c.muted}
                style={styles.numInput}
                onSubmitEditing={() => numInput && advance(step.key, numInput, `${numInput} ${step.unit}`)}
              />
              <View style={{ flex: 1 }}>
                <Button title="Next" onPress={() => numInput && advance(step.key, numInput, `${numInput} ${step.unit}`)} disabled={!numInput} />
              </View>
            </View>
          ) : (
            <View style={styles.chips}>
              {step.options!.map(([val, label]) => (
                <Pressable key={val} style={styles.chip} onPress={() => advance(step.key, val, label)}>
                  <Text style={styles.chipText}>{label}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

function SelectCard({ selected, onPress, title, subtitle, badge }: { selected: boolean; onPress: () => void; title: string; subtitle: string; badge?: string }) {
  return (
    <Pressable onPress={onPress} style={[styles.selectCard, selected && styles.selectCardOn]}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text style={styles.selectTitle}>{title}</Text>
        {badge && <Text style={styles.badge}>{badge}</Text>}
      </View>
      <Muted style={{ marginTop: sp.xs }}>{subtitle}</Muted>
      <View style={[styles.radio, selected && styles.radioOn]} />
    </Pressable>
  );
}

function Spin() {
  return <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: c.bg }}><ActivityIndicator color={c.primary} /></View>;
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: sp.lg, paddingVertical: sp.md, borderBottomWidth: 1, borderBottomColor: c.border },
  brand: { color: c.text, fontWeight: "800", fontSize: 18 },
  wrap: { padding: sp.lg, alignItems: "center" },
  inner: { width: "100%", maxWidth: 640 },
  bubbleRow: { flexDirection: "row", marginBottom: sp.sm },
  bubble: { maxWidth: "85%", padding: sp.md, borderRadius: radius.lg },
  coachBubble: { backgroundColor: c.card, borderWidth: 1, borderColor: c.border, borderTopLeftRadius: 2 },
  userBubble: { backgroundColor: c.primary, borderTopRightRadius: 2 },
  coachText: { color: c.text, fontSize: 15, lineHeight: 21 },
  userText: { color: c.primaryText, fontSize: 15, fontWeight: "600" },
  dock: { padding: sp.lg, borderTopWidth: 1, borderTopColor: c.border, backgroundColor: c.bg },
  numInput: { backgroundColor: c.card, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, paddingHorizontal: sp.md, paddingVertical: sp.md, color: c.text, width: 130, fontSize: 16 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: sp.sm },
  chip: { backgroundColor: c.primaryDim, borderRadius: radius.pill, paddingHorizontal: sp.lg, paddingVertical: sp.md },
  chipText: { color: c.text, fontWeight: "700" },
  selectCard: { backgroundColor: c.card, borderWidth: 1, borderColor: c.border, borderRadius: radius.lg, padding: sp.lg, marginBottom: sp.sm },
  selectCardOn: { borderColor: c.primary, backgroundColor: c.card2 },
  selectTitle: { color: c.text, fontWeight: "800", fontSize: 16 },
  badge: { color: c.green, fontWeight: "800", fontSize: 11, borderWidth: 1, borderColor: c.green, borderRadius: radius.pill, paddingHorizontal: sp.sm, paddingVertical: 2 },
  radio: { position: "absolute", right: sp.lg, bottom: sp.lg, width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: c.border },
  radioOn: { borderColor: c.primary, backgroundColor: c.primary },
});
