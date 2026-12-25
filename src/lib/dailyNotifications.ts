import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { BRAND } from '../constants/brand';

const DAILY_REMINDER_KEY = 'litheDailyReminder';

type DailyReminderKind = 'planning' | 'review';

const REMINDERS: {
  kind: DailyReminderKind;
  hour: number;
  title: string;
  body: string;
}[] = [
  {
    kind: 'planning',
    hour: 8,
    title: `${BRAND.name} · Daily planning`,
    body: 'Choose what matters and commit only what fits your daily capacity.',
  },
  {
    kind: 'review',
    hour: 20,
    title: `${BRAND.name} · Evening review`,
    body: 'Review what mattered, release the rest, and recalibrate tomorrow.',
  },
];

export async function reconcileDailyNotifications(enabled: boolean) {
  if (Platform.OS === 'web') return;

  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const litheReminders = scheduled.filter(
    notification => notification.content.data?.[DAILY_REMINDER_KEY]
  );

  if (!enabled) {
    await Promise.all(
      litheReminders.map(notification =>
        Notifications.cancelScheduledNotificationAsync(notification.identifier)
      )
    );
    return;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  const finalStatus = existingStatus === 'granted'
    ? existingStatus
    : (await Notifications.requestPermissionsAsync()).status;

  if (finalStatus !== 'granted') return;

  const scheduledKinds = new Set(
    litheReminders.map(
      notification => notification.content.data?.[DAILY_REMINDER_KEY] as DailyReminderKind
    )
  );

  await Promise.all(
    REMINDERS.filter(reminder => !scheduledKinds.has(reminder.kind)).map(reminder =>
      Notifications.scheduleNotificationAsync({
        content: {
          title: reminder.title,
          body: reminder.body,
          sound: true,
          data: { [DAILY_REMINDER_KEY]: reminder.kind },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: reminder.hour,
          minute: 0,
        },
      })
    )
  );
}
