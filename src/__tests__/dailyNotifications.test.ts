import { reconcileDailyNotifications } from '../lib/dailyNotifications';

const mockGetAllScheduledNotificationsAsync = jest.fn();
const mockCancelScheduledNotificationAsync = jest.fn();
const mockGetPermissionsAsync = jest.fn();
const mockRequestPermissionsAsync = jest.fn();
const mockScheduleNotificationAsync = jest.fn();

jest.mock('expo-notifications', () => ({
  SchedulableTriggerInputTypes: { DAILY: 'daily' },
  getAllScheduledNotificationsAsync: (...args: unknown[]) =>
    mockGetAllScheduledNotificationsAsync(...args),
  cancelScheduledNotificationAsync: (...args: unknown[]) =>
    mockCancelScheduledNotificationAsync(...args),
  getPermissionsAsync: (...args: unknown[]) => mockGetPermissionsAsync(...args),
  requestPermissionsAsync: (...args: unknown[]) => mockRequestPermissionsAsync(...args),
  scheduleNotificationAsync: (...args: unknown[]) => mockScheduleNotificationAsync(...args),
}));

jest.mock('react-native', () => ({ Platform: { OS: 'ios' } }));

describe('daily reminder reconciliation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetAllScheduledNotificationsAsync.mockResolvedValue([]);
    mockCancelScheduledNotificationAsync.mockResolvedValue(undefined);
    mockGetPermissionsAsync.mockResolvedValue({ status: 'granted' });
    mockRequestPermissionsAsync.mockResolvedValue({ status: 'granted' });
    mockScheduleNotificationAsync.mockResolvedValue('notification-id');
  });

  it('does not request permission when reminders are disabled', async () => {
    await reconcileDailyNotifications(false);

    expect(mockRequestPermissionsAsync).not.toHaveBeenCalled();
    expect(mockScheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('cancels only Lithe daily reminders when disabled', async () => {
    mockGetAllScheduledNotificationsAsync.mockResolvedValue([
      { identifier: 'planning', content: { data: { litheDailyReminder: 'planning' } } },
      { identifier: 'task-reminder', content: { data: { taskId: 'task-1' } } },
    ]);

    await reconcileDailyNotifications(false);

    expect(mockCancelScheduledNotificationAsync).toHaveBeenCalledWith('planning');
    expect(mockCancelScheduledNotificationAsync).not.toHaveBeenCalledWith('task-reminder');
  });

  it('schedules missing morning and evening reminders once permission is granted', async () => {
    await reconcileDailyNotifications(true);

    expect(mockScheduleNotificationAsync).toHaveBeenCalledTimes(2);
    expect(mockScheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.objectContaining({ data: { litheDailyReminder: 'planning' } }),
      })
    );
  });
});
