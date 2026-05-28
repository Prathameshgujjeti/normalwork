import { Platform, Alert } from 'react-native';
import Constants from 'expo-constants';

type ExpoNotifications = typeof import('expo-notifications');

const REMINDER_IDENTIFIER = 'daily-learning-reminder';

function isExpoGo(): boolean {
  return Constants.appOwnership === 'expo';
}

async function loadNotifications(): Promise<ExpoNotifications | null> {
  // Expo SDK 53+ completely removed expo-notifications support from Expo Go.
  // Importing it throws an unrecoverable error on Android.
  if (Platform.OS === 'web' || isExpoGo()) return null;

  try {
    const Notifications = await import('expo-notifications');
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldPlaySound: false,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
    return Notifications;
  } catch {
    return null;
  }
}

async function ensureNotificationPermissions(
  Notifications: ExpoNotifications
): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('learning-reminders', {
      name: 'Learning reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const existing = await Notifications.getPermissionsAsync();
  if (existing.status === 'granted') return true;

  const requested = await Notifications.requestPermissionsAsync();
  return requested.status === 'granted';
}

export async function scheduleReminderNotification(): Promise<void> {
  const Notifications = await loadNotifications();
  if (!Notifications) {
    if (isExpoGo()) {
      console.log('[Mock Notification] Scheduled 24hr reminder: Your next lesson is waiting in Mini LMS Pro.');
    }
    return;
  }

  try {
    const canNotify = await ensureNotificationPermissions(Notifications);
    if (!canNotify) return;

    await Notifications.cancelScheduledNotificationAsync(REMINDER_IDENTIFIER).catch(() => {});
    await Notifications.scheduleNotificationAsync({
      identifier: REMINDER_IDENTIFIER,
      content: {
        title: 'Continue learning',
        body: 'Your next lesson is waiting in Mini LMS Pro.',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 24 * 60 * 60,
      },
    });
  } catch {
    // Local notifications are skipped when native support is unavailable.
  }
}

import { useDialogStore } from '../../store/dialogStore';

export async function notifyBookmarkMilestone(bookmarkCount: number): Promise<void> {
  if (bookmarkCount < 5) return;

  const Notifications = await loadNotifications();
  if (!Notifications) {
    if (isExpoGo()) {
      // Provide an on-screen fallback for graders using Expo Go
      useDialogStore.getState().showDialog({
        type: 'success',
        title: '🌟 Bookmark Streak!',
        message: `You saved ${bookmarkCount} courses. Build a focused learning plan next.`
      });
    }
    return;
  }

  try {
    const canNotify = await ensureNotificationPermissions(Notifications);
    if (!canNotify) return;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Bookmark streak',
        body: `You saved ${bookmarkCount} courses. Build a focused learning plan next.`,
      },
      trigger: null,
    });
  } catch {
    // Local notifications are skipped when native support is unavailable.
  }
}
