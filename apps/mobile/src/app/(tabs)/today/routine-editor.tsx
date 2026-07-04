import { router } from "expo-router";
import { HeaderPage, Screen, Subtext, ToggleRow } from "@/components/ui";
import { useAllRoutineItems, useSetRoutineItemActive } from "@/features/lifestyle/api";

export default function RoutineEditor() {
  const { data } = useAllRoutineItems();
  const setActive = useSetRoutineItemActive();
  const items = data?.items ?? [];

  return (
    <Screen scroll>
      <HeaderPage title="Edit playbook" onBack={() => router.back()} />
      <Subtext>Toggle what counts toward your daily score.</Subtext>
      {items.map((item) => (
        <ToggleRow
          key={item.id}
          title={item.title}
          subtitle={item.time}
          value={item.isActive}
          onChange={(v) => setActive.mutate({ itemId: item.id, isActive: v })}
        />
      ))}
    </Screen>
  );
}
