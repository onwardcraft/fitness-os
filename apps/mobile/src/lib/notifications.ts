import { Platform } from "react-native";
import * as Notifications from "expo-notifications";

const REST_TIMER_CHANNEL_ID = "rest-timer";

/** Call once at app startup — controls whether a notification banner shows while the app is foregrounded. */
export function configureNotificationHandler() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

async function ensureAndroidChannel() {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync(REST_TIMER_CHANNEL_ID, {
    name: "Rest timer",
    importance: Notifications.AndroidImportance.HIGH,
  });
}

/**
 * Schedules the "rest's over" notification so it still fires if the user
 * backgrounds the app mid-rest — the in-screen countdown alone throttles or
 * pauses once the app isn't foregrounded. Returns null (schedules nothing)
 * if the user has denied notification permission — the in-app timer still
 * works standalone either way.
 */
export async function scheduleRestOverNotification(seconds: number): Promise<string | null> {
  const granted = await ensurePermission();
  if (!granted) return null;
  await ensureAndroidChannel();

  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Rest's over",
      body: "Time for your next set.",
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: Math.max(1, Math.round(seconds)),
      channelId: REST_TIMER_CHANNEL_ID,
    },
  });
}

export async function cancelRestOverNotification(id: string | null) {
  if (!id) return;
  await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
}
