import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { HeaderPage, Screen, ChoiceCard, TextField, Chip, BigButton } from "@/components/ui";
import { useCreateGoal, useLiftOptions, type Goal } from "@/features/goals/api";

const TYPES: { value: Goal["type"]; title: string; subtitle: string }[] = [
  { value: "weight", title: "Body weight", subtitle: "Track toward a target weight" },
  { value: "lift", title: "A lift", subtitle: "Track toward a target 1RM" },
  { value: "streak", title: "Streak", subtitle: "Track toward N peak days in a row" },
];

export default function AddGoal() {
  const [type, setType] = useState<Goal["type"]>("weight");
  const [title, setTitle] = useState("");
  const [targetValue, setTargetValue] = useState("");
  const [exerciseId, setExerciseId] = useState<string | undefined>();
  const { data: liftOptions } = useLiftOptions();
  const createGoal = useCreateGoal();

  const canSave = title && targetValue && (type !== "lift" || exerciseId);

  const onSave = async () => {
    await createGoal.mutateAsync({ type, title, targetValue: Number(targetValue), exerciseId });
    router.back();
  };

  return (
    <Screen
      scroll
      footer={<BigButton label="Save goal" onPress={onSave} disabled={!canSave} loading={createGoal.isPending} />}
    >
      <HeaderPage title="New goal" onBack={() => router.back()} />
      {TYPES.map((t) => (
        <ChoiceCard key={t.value} title={t.title} subtitle={t.subtitle} selected={type === t.value} onPress={() => setType(t.value)} />
      ))}

      {type === "lift" ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
          {(liftOptions?.options ?? []).map((o) => (
            <Chip key={o.exerciseId} label={o.exerciseName} selected={exerciseId === o.exerciseId} onPress={() => setExerciseId(o.exerciseId)} />
          ))}
        </View>
      ) : null}

      <TextField label="Title" value={title} onChangeText={setTitle} placeholder="Reach 75kg" />
      <TextField
        label={type === "weight" ? "Target (kg)" : type === "lift" ? "Target 1RM (kg)" : "Target (days)"}
        value={targetValue}
        onChangeText={setTargetValue}
        keyboardType="decimal-pad"
      />

    </Screen>
  );
}
