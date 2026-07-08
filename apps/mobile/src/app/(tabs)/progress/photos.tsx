import { View, Text, StyleSheet, Pressable, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import { HeaderPage, Screen } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useProgressPhotos, useUploadPhoto, useAuthedPhotoUri, type ProgressPhoto } from "@/features/progress/api";
import { color, font, radius, spacing } from "@/lib/theme";

function PhotoTile({ photo }: { photo: ProgressPhoto }) {
  const { data: uri, isLoading } = useAuthedPhotoUri(photo.id);
  return (
    <View style={s.tile}>
      {isLoading || !uri ? (
        <ActivityIndicator color={color.accent} style={{ flex: 1 }} />
      ) : (
        <Image source={{ uri }} style={{ flex: 1 }} contentFit="cover" />
      )}
      <Text style={s.tileDate}>{new Date(photo.takenAt).toLocaleDateString(undefined, { month: "short" })}</Text>
    </View>
  );
}

export default function ProgressPhotos() {
  const { data } = useProgressPhotos();
  const upload = useUploadPhoto();

  const onPick = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.8 });
    if (result.canceled || !result.assets[0]) return;
    await upload.mutateAsync({ uri: result.assets[0].uri, pose: "front" });
  };

  return (
    <Screen scroll>
      <HeaderPage
        title="Progress photos"
        onBack={() => router.back()}
        rightSlot={<Icon name="camera" color={color.sub} size={18} />}
      />
      <View style={s.privacyRow}>
        <Icon name="check" color={color.accent} size={16} />
        <Text style={s.privacyText}>Private by default — only you can see these</Text>
      </View>
        <View style={s.grid}>
          {(data?.photos ?? []).map((photo) => (
            <PhotoTile key={photo.id} photo={photo} />
          ))}
          <Pressable
            style={[s.tile, s.addTile]}
            onPress={onPick}
            disabled={upload.isPending}
            accessibilityRole="button"
            accessibilityLabel="Add progress photo"
            accessibilityState={{ busy: upload.isPending }}
          >
            {upload.isPending ? <ActivityIndicator color={color.accent} /> : <Icon name="camera" color={color.faint} size={22} />}
          </Pressable>
        </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  privacyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: color.card,
    borderRadius: radius.sm,
    padding: 12,
    marginBottom: spacing.md,
  },
  privacyText: { fontFamily: font.bodyMedium, fontSize: 12, color: color.sub, flex: 1 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  tile: {
    width: "48%",
    aspectRatio: 3 / 4,
    borderRadius: radius.sm,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    overflow: "hidden",
    justifyContent: "flex-end",
    padding: 10,
  },
  tileDate: { fontFamily: font.bodySemibold, fontSize: 12, color: "#fff" },
  addTile: { alignItems: "center", justifyContent: "center" },
});
