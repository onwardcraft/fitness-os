import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { Image } from "expo-image";
import { HeaderPage, Screen, BigButton } from "@/components/ui";
import { useProgressPhotos, useAuthedPhotoUri, useWeightLogs } from "@/features/progress/api";
import { color, font, radius, spacing } from "@/lib/theme";

function Half({ photoId, label }: { photoId?: string; label: string }) {
  const { data: uri, isLoading } = useAuthedPhotoUri(photoId ?? "");
  return (
    <View style={{ flex: 1 }}>
      <View style={s.frame}>
        {!photoId ? null : isLoading || !uri ? <ActivityIndicator color={color.accent} style={{ flex: 1 }} /> : <Image source={{ uri }} style={{ flex: 1 }} contentFit="cover" />}
      </View>
      <Text style={s.frameLabel}>{label}</Text>
    </View>
  );
}

export default function BeforeAfter() {
  const { data: photosData } = useProgressPhotos();
  const { data: weightData } = useWeightLogs();
  const photos = [...(photosData?.photos ?? [])].sort((a, b) => a.takenAt.localeCompare(b.takenAt));
  const oldest = photos[0];
  const newest = photos[photos.length - 1];

  const weights = weightData?.weightLogs ?? [];
  const latestWeight = weights[0]?.weightKg;
  const oldestWeight = weights[weights.length - 1]?.weightKg;
  const delta = latestWeight != null && oldestWeight != null ? latestWeight - oldestWeight : null;

  if (photos.length < 2) {
    return (
      <Screen scroll>
        <HeaderPage title="Before / After" onBack={() => router.back()} />
        <Text style={{ color: color.sub, fontFamily: font.body }}>
          Log at least 2 progress photos to see a before/after comparison.
        </Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <HeaderPage title="Before / After" onBack={() => router.back()} />
      <View style={{ flexDirection: "row", gap: 9 }}>
        <Half photoId={oldest?.id} label={new Date(oldest.takenAt).toLocaleDateString(undefined, { month: "short", year: "2-digit" })} />
        <Half photoId={newest?.id} label={new Date(newest.takenAt).toLocaleDateString(undefined, { month: "short", year: "2-digit" })} />
      </View>
      {delta != null ? (
        <View style={s.hero}>
          <Text style={s.heroLabel}>Change since your first photo</Text>
          <Text style={s.heroBig}>
            {delta <= 0 ? "−" : "+"}
            {Math.abs(delta).toFixed(1)}kg
          </Text>
        </View>
      ) : null}
      <BigButton label="Share transformation →" onPress={() => {}} />
    </Screen>
  );
}

const s = StyleSheet.create({
  frame: { aspectRatio: 3 / 4, borderRadius: radius.sm, backgroundColor: color.card, borderWidth: 1, borderColor: color.line, overflow: "hidden" },
  frameLabel: { fontFamily: font.bodySemibold, fontSize: 12, color: color.faint, textAlign: "center", marginTop: 7 },
  hero: { backgroundColor: color.card, borderWidth: 1, borderColor: color.line, borderRadius: radius.md, padding: spacing.lg, marginTop: spacing.lg, marginBottom: spacing.lg },
  heroLabel: { fontFamily: font.bodyMedium, fontSize: 12, color: color.faint },
  heroBig: { fontFamily: font.display, fontSize: 28, color: color.accent, marginTop: 4 },
});
