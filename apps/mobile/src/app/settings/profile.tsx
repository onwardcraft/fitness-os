import { useEffect, useState } from "react";
import { View, Alert } from "react-native";
import { router } from "expo-router";
import type { ActivityLevel, DietaryPreference, ProfileUpdateInput } from "@fitness-os/shared";
import { HeaderPage, Screen, SectionTitle, TextField, Chip, SegmentedControl, BigButton } from "@/components/ui";
import { useMe, useUpdateProfile } from "@/features/me/api";
import { color } from "@/lib/theme";

const ACTIVITY: { value: ActivityLevel; label: string }[] = [
  { value: "sedentary", label: "Sedentary" },
  { value: "light", label: "Light" },
  { value: "moderate", label: "Moderate" },
  { value: "very_active", label: "Very active" },
];
const DIETS: DietaryPreference[] = ["omnivore", "vegetarian", "vegan", "pescatarian", "halal", "kosher"];

export default function EditProfile() {
  const { data } = useMe();
  const update = useUpdateProfile();
  const [form, setForm] = useState<ProfileUpdateInput>({});

  useEffect(() => {
    if (data?.profile && Object.keys(form).length === 0) {
      setForm({
        unitsWeight: data.profile.unitsWeight,
        unitsLength: data.profile.unitsLength,
        heightCm: data.profile.heightCm ?? undefined,
        activityLevel: data.profile.activityLevel ?? undefined,
        sleepGoalMin: data.profile.sleepGoalMin ?? undefined,
        waterGoalMl: data.profile.waterGoalMl ?? undefined,
        dietaryPreference: (data.profile.dietaryPreference as DietaryPreference) ?? undefined,
      });
    }
  }, [data]);

  const patch = (f: Partial<ProfileUpdateInput>) => setForm((s) => ({ ...s, ...f }));

  const onSave = async () => {
    try {
      await update.mutateAsync(form);
      router.back();
    } catch {
      Alert.alert("Couldn't save", "Please check your entries and try again.");
    }
  };

  return (
    <Screen scroll>
      <HeaderPage title="Profile & targets" onBack={() => router.back()} />

      <SectionTitle>Units</SectionTitle>
      <SegmentedControl
        options={[
          { label: "kg / cm", value: "metric" },
          { label: "lb / in", value: "imperial" },
        ]}
        value={form.unitsWeight === "lb" ? "imperial" : "metric"}
        onChange={(v) =>
          patch(v === "imperial" ? { unitsWeight: "lb", unitsLength: "in" } : { unitsWeight: "kg", unitsLength: "cm" })
        }
      />

      <TextField
        label={`Height (${form.unitsLength ?? "cm"})`}
        value={form.heightCm ? String(form.heightCm) : ""}
        onChangeText={(t) => patch({ heightCm: Number(t) || undefined })}
        keyboardType="decimal-pad"
        placeholder="180"
      />

      <SectionTitle>Activity level</SectionTitle>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
        {ACTIVITY.map((a) => (
          <Chip key={a.value} label={a.label} selected={form.activityLevel === a.value} onPress={() => patch({ activityLevel: a.value })} />
        ))}
      </View>

      <SectionTitle>Daily targets</SectionTitle>
      <TextField
        label="Sleep (hours per night)"
        value={form.sleepGoalMin ? String(form.sleepGoalMin / 60) : ""}
        onChangeText={(t) => patch({ sleepGoalMin: t ? Math.round(Number(t) * 60) : undefined })}
        keyboardType="decimal-pad"
        placeholder="8"
      />
      <TextField
        label="Water (liters per day)"
        value={form.waterGoalMl ? (form.waterGoalMl / 1000).toFixed(1) : ""}
        onChangeText={(t) => patch({ waterGoalMl: t ? Math.round(Number(t) * 1000) : undefined })}
        keyboardType="decimal-pad"
        placeholder="2.8"
      />

      <SectionTitle>Diet</SectionTitle>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
        {DIETS.map((d) => (
          <Chip
            key={d}
            label={d[0].toUpperCase() + d.slice(1)}
            selected={form.dietaryPreference === d}
            onPress={() => patch({ dietaryPreference: d })}
          />
        ))}
      </View>

      <View style={{ height: 12 }} />
      <BigButton label="Save changes" onPress={onSave} loading={update.isPending} />
    </Screen>
  );
}
