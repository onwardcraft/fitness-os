import { useState } from "react";
import { router } from "expo-router";
import { HeaderPage, Screen, TextField, BigButton } from "@/components/ui";
import { useCreateFood } from "@/features/nutrition/api";

export default function CreateFood() {
  const [name, setName] = useState("");
  const [servingSize, setServingSize] = useState("100");
  const [servingUnit, setServingUnit] = useState("g");
  const [calories, setCalories] = useState("");
  const [proteinG, setProteinG] = useState("");
  const [carbsG, setCarbsG] = useState("");
  const [fatG, setFatG] = useState("");
  const createFood = useCreateFood();

  const canSave = name && calories;

  const onSave = async () => {
    await createFood.mutateAsync({
      name,
      servingSize: Number(servingSize) || 1,
      servingUnit,
      calories: Number(calories) || 0,
      proteinG: Number(proteinG) || 0,
      carbsG: Number(carbsG) || 0,
      fatG: Number(fatG) || 0,
    });
    router.back();
  };

  return (
    <Screen
      scroll
      footer={<BigButton label="Save food" onPress={onSave} disabled={!canSave} loading={createFood.isPending} />}
    >
      <HeaderPage title="Create food" onBack={() => router.back()} />
      <TextField label="Name" value={name} onChangeText={setName} placeholder="My protein oats" />
      <TextField label="Serving size" value={servingSize} onChangeText={setServingSize} keyboardType="decimal-pad" />
      <TextField label="Serving unit" value={servingUnit} onChangeText={setServingUnit} placeholder="g, ml, scoop…" />
      <TextField label="Calories (kcal)" value={calories} onChangeText={setCalories} keyboardType="decimal-pad" />
      <TextField label="Protein (g)" value={proteinG} onChangeText={setProteinG} keyboardType="decimal-pad" />
      <TextField label="Carbs (g)" value={carbsG} onChangeText={setCarbsG} keyboardType="decimal-pad" />
      <TextField label="Fat (g)" value={fatG} onChangeText={setFatG} keyboardType="decimal-pad" />
    </Screen>
  );
}
