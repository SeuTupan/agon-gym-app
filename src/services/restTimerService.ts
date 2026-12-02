import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

import { kvStorage } from '@/data/kvStorage';

const REST_CHANNEL_ID = 'agon-rest-timer';
const ACTIVE_NOTIF_ID_KEY = 'agon.rest_timer_notif_id';

let handlerConfigured = false;
let channelReady = false;

function configureForegroundHandler(): void {
  if (handlerConfigured) return;
  handlerConfigured = true;
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
  } catch {
    // Ignore in unsupported environments
  }
}

export async function ensureNotificationChannelAndPermission(): Promise<boolean> {
  configureForegroundHandler();
  try {
    if (Platform.OS === 'android' && !channelReady) {
      await Notifications.setNotificationChannelAsync(REST_CHANNEL_ID, {
        name: 'Descanso entre Séries · AGÔN',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 150, 250],
        sound: 'default',
        enableVibrate: true,
        lockscreenVisibility:
          Notifications.AndroidNotificationVisibility.PUBLIC,
      });
      channelReady = true;
    }

    const perms = await Notifications.getPermissionsAsync();
    if (perms.status === 'granted') {
      return true;
    }
    const req = await Notifications.requestPermissionsAsync();
    return req.status === 'granted';
  } catch {
    return false;
  }
}

export async function cancelRestNotification(): Promise<void> {
  try {
    const existingId = kvStorage.getString(ACTIVE_NOTIF_ID_KEY);
    if (existingId) {
      await Notifications.cancelScheduledNotificationAsync(existingId);
      kvStorage.remove(ACTIVE_NOTIF_ID_KEY);
    }
  } catch {
    // Best-effort cancel
  }
}

export async function scheduleRestEndNotification(
  endTimestampMs: number,
  exerciseName: string
): Promise<void> {
  await cancelRestNotification();
  const remainingMs = endTimestampMs - Date.now();
  if (remainingMs < 2000) return;

  const permitted = await ensureNotificationChannelAndPermission();
  if (!permitted) return;

  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Descanso concluído · AGÔN',
        body: `Próxima série de ${exerciseName} — foco em 0–1 RIR.`,
        sound: 'default',
        vibrate: [0, 250, 150, 250],
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(endTimestampMs),
        channelId: Platform.OS === 'android' ? REST_CHANNEL_ID : undefined,
      },
    });
    kvStorage.setString(ACTIVE_NOTIF_ID_KEY, id);
  } catch {
    // Fallback gracefully if notifications unavailable
  }
}
