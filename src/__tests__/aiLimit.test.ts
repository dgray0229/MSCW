import { useAppStore } from '../store';
import { checkAndIncrementAiLimit } from '../lib/aiLimit';
import { Alert } from 'react-native';

// Mock AsyncStorage using react-native-async-storage's standard Jest mock
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Mock Alert from react-native
jest.mock('react-native', () => ({
  Alert: {
    alert: jest.fn(),
  },
  Platform: {
    OS: 'ios',
  },
}));

describe('AI Daily Rate Limiting Utility', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAppStore.setState({
      _hasHydrated: true,
      tasks: [],
      settings: {
        isPremium: false,
        dailyCapacity: 8,
        zenDuration: 25,
        hapticsEnabled: true,
        dailyNotificationsEnabled: false,
        biometricsEnabled: false,
        biometricGracePeriod: 0,
        user: null,
        zenModeNotifications: true,
        darkMode: false,
        autoArchiveWontTasks: true,
        hasSeenOnboarding: true,
        currentStreakDays: 0,
        longestStreakDays: 0,
        latestAiCoachMessage: null,
        lastCoachGeneratedDate: null,
        sprintNumber: 1,
        sprintStartDate: new Date().toISOString(),
        sprintLengthDays: 7,
        googleTasksConnected: false,
        googleTaskListId: null,
        appleRemindersConnected: false,
        appleRemindersListId: null,
        calendarConnected: false,
        selectedCalendarId: null,
        selectedCalendarName: '',
        lastSyncedIntegrations: null,
        integrationLogs: [],
        accentTheme: 'crimson',
        sprints: [],
        feedbackStatus: 'pending',
        feedbackPromptLastShown: null,
        feedbackSnoozeCount: 0,
        aiRequestsTodayCount: 0,
        lastAiRequestDate: null,
        betaPromoCodeEntered: null,
      },
    });
  });

  it('should allow up to 5 requests per day for free tier users', () => {
    // 1-5 requests should succeed
    for (let i = 0; i < 5; i++) {
      const res = checkAndIncrementAiLimit();
      expect(res.allowed).toBe(true);
      expect(res.remaining).toBe(4 - i);
    }
    
    // 6th request should fail
    const res6 = checkAndIncrementAiLimit();
    expect(res6.allowed).toBe(false);
    expect(res6.remaining).toBe(0);
    expect(Alert.alert).toHaveBeenCalled();
  });

  it('should allow up to 30 requests per day for premium users', () => {
    // Make user premium
    useAppStore.setState({
      settings: {
        ...useAppStore.getState().settings,
        isPremium: true,
      },
    });

    // 1-30 requests should succeed
    for (let i = 0; i < 30; i++) {
      const res = checkAndIncrementAiLimit();
      expect(res.allowed).toBe(true);
      expect(res.remaining).toBe(29 - i);
    }
    
    // 31st request should fail
    const res31 = checkAndIncrementAiLimit();
    expect(res31.allowed).toBe(false);
    expect(res31.remaining).toBe(0);
    expect(Alert.alert).toHaveBeenCalled();
  });

  it('should reset count on a new calendar day', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toDateString();

    useAppStore.setState({
      settings: {
        ...useAppStore.getState().settings,
        aiRequestsTodayCount: 5,
        lastAiRequestDate: yesterdayStr,
      },
    });

    // Since date changed, request should succeed and reset count
    const res = checkAndIncrementAiLimit();
    expect(res.allowed).toBe(true);
    expect(res.remaining).toBe(4); // limit resets to 5
    expect(useAppStore.getState().settings.aiRequestsTodayCount).toBe(1);
    expect(useAppStore.getState().settings.lastAiRequestDate).toBe(new Date().toDateString());
  });
});
