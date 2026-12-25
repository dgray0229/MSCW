import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import {
  mergeCloudSettings,
  sanitizeSettingsForCloud,
  sanitizeTasksForCloud,
  MAX_TASKS_LIMIT,
} from '../lib/cloudSanitizer';
import { useAppStore } from '../store';
import { useFirebaseSync, forceCloudSyncNow } from '../hooks/useFirebaseSync';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

const mockSet = jest.fn().mockResolvedValue(undefined);
const mockOnSnapshot = jest.fn().mockImplementation(() => () => {});

jest.mock('../lib/firebase', () => ({
  db: {
    collection: jest.fn(() => ({
      doc: jest.fn(() => ({
        set: (...args: any[]) => mockSet(...args),
        onSnapshot: (...args: any[]) => mockOnSnapshot(...args),
      })),
    })),
  },
}));

function SyncHarness() {
  useFirebaseSync();
  return null;
}

describe('Security Hardening & Cloud Sanitization Tests', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    mockSet.mockResolvedValue(undefined);
    mockOnSnapshot.mockImplementation(() => () => {});

    act(() => {
      useAppStore.setState({
        _hasHydrated: true,
        tasks: [
          {
            id: 'local-1',
            title: 'User A Private Task',
            points: 3,
            priority: 'must',
            status: 'today',
            completed: false,
            createdAt: '2026-12-25T00:00:00.000Z',
          },
        ],
        focusSessions: [
          {
            id: 's1',
            taskId: 'local-1',
            taskTitle: 'User A Private Task',
            durationSeconds: 300,
            targetSeconds: 1500,
            timestamp: '2026-12-25T00:00:00.000Z',
            completed: false,
            distractionsCount: 0,
            focusScore: 20,
          },
        ],
        distractions: [
          {
            id: 'd1',
            sessionId: 's1',
            timestamp: '2026-12-25T00:00:00.000Z',
            category: 'digital',
          },
        ],
        settings: {
          ...useAppStore.getState().settings,
          isPremium: false,
          user: { uid: 'user-a', email: 'a@example.com', displayName: 'User A' },
          biometricsEnabled: true,
          biometricGracePeriod: 60,
          googleTasksConnected: true,
          calendarConnected: true,
          selectedCalendarId: 'cal-1',
          darkMode: true,
          accentTheme: 'forest',
          dailyCapacity: 10,
          zenDuration: 30,
          currentStreakDays: 4,
        },
      });
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('strips privileged and device-local keys in sanitizeSettingsForCloud', () => {
    const sanitized = sanitizeSettingsForCloud(useAppStore.getState().settings) as Record<string, unknown>;

    expect('isPremium' in sanitized).toBe(false);
    expect('user' in sanitized).toBe(false);
    expect('biometricsEnabled' in sanitized).toBe(false);
    expect('biometricGracePeriod' in sanitized).toBe(false);
    expect('googleTasksConnected' in sanitized).toBe(false);
    expect('calendarConnected' in sanitized).toBe(false);
    expect('selectedCalendarId' in sanitized).toBe(false);
    expect('integrationLogs' in sanitized).toBe(false);
    expect('betaPromoCodeEntered' in sanitized).toBe(false);

    expect(sanitized.dailyCapacity).toBe(10);
    expect(sanitized.accentTheme).toBe('forest');
    expect(sanitized.darkMode).toBe(true);
  });

  it('prevents remote cloud payloads from escalating isPremium or overwriting user/biometrics', () => {
    const local = useAppStore.getState().settings;
    const merged = mergeCloudSettings(local, {
      isPremium: true,
      user: { uid: 'attacker', email: 'evil@example.com', displayName: 'Evil' },
      biometricsEnabled: false,
      googleTasksConnected: false,
      dailyCapacity: 12,
    });

    expect(merged.isPremium).toBe(false);
    expect(merged.user?.uid).toBe('user-a');
    expect(merged.biometricsEnabled).toBe(true);
    expect(merged.googleTasksConnected).toBe(true);
    expect(merged.dailyCapacity).toBe(12);
  });

  it('syncWithCloud never escalates isPremium', () => {
    useAppStore.getState().syncWithCloud([], {
      ...useAppStore.getState().settings,
      isPremium: true,
      dailyCapacity: 14,
    });

    expect(useAppStore.getState().settings.isPremium).toBe(false);
    expect(useAppStore.getState().settings.dailyCapacity).toBe(14);
  });

  it('sanitizeTasksForCloud caps at MAX_TASKS_LIMIT and removes undefined keys', () => {
    const tasks = Array.from({ length: MAX_TASKS_LIMIT + 10 }, (_, idx) => ({
      id: `t-${idx}`,
      title: `Task ${idx}`,
      description: undefined,
      points: 1,
      priority: 'must' as const,
      status: 'backlog' as const,
      completed: false,
      createdAt: '2026-12-25T00:00:00.000Z',
    }));

    const cleaned = sanitizeTasksForCloud(tasks);
    expect(cleaned).toHaveLength(MAX_TASKS_LIMIT);
    expect('description' in cleaned[0]).toBe(false);
  });

  it('resetLocalSession clears private user data while preserving safe UI preferences', () => {
    useAppStore.getState().resetLocalSession();
    const next = useAppStore.getState();

    expect(next.tasks).toEqual([]);
    expect(next.focusSessions).toEqual([]);
    expect(next.distractions).toEqual([]);
    expect(next.settings.user).toBeNull();
    expect(next.settings.isPremium).toBe(false);
    expect(next.settings.currentStreakDays).toBe(0);
    expect(next.settings.googleTasksConnected).toBe(false);
    expect(next.settings.calendarConnected).toBe(false);

    // Safe UI prefs preserved
    expect(next.settings.darkMode).toBe(true);
    expect(next.settings.accentTheme).toBe('forest');
    expect(next.settings.dailyCapacity).toBe(10);
    expect(next.settings.zenDuration).toBe(30);
  });

  it('forceCloudSyncNow writes sanitized full document without merge flag', async () => {
    const ok = await forceCloudSyncNow();
    expect(ok).toBe(true);
    expect(mockSet).toHaveBeenCalledTimes(1);

    const [payload, options] = mockSet.mock.calls[0];
    expect(options).toBeUndefined();
    expect('isPremium' in payload.settings).toBe(false);
    expect('user' in payload.settings).toBe(false);
    expect(payload.tasks).toHaveLength(1);
    expect(typeof payload.lastSyncedAt).toBe('string');
  });

  it('useFirebaseSync resets gating on user switch and never pushes isPremium', async () => {
    let snapshotCallback: ((doc: any) => void) | null = null;
    mockOnSnapshot.mockImplementation((onNext: any) => {
      snapshotCallback = onNext;
      return () => {};
    });

    let renderer: any;
    await act(async () => {
      renderer = TestRenderer.create(<SyncHarness />);
    });

    await act(async () => {
      snapshotCallback?.({
        exists: true,
        data: () => ({
          tasks: [],
          settings: { dailyCapacity: 9, isPremium: true },
          lastSyncedAt: '2026-12-25T00:00:00.000Z',
        }),
      });
    });

    expect(useAppStore.getState().settings.isPremium).toBe(false);
    expect(useAppStore.getState().settings.dailyCapacity).toBe(9);

    // Switch to User B and verify new subscription occurs without leaking stale push state
    await act(async () => {
      useAppStore.getState().resetLocalSession();
      useAppStore.getState().setUser({
        uid: 'user-b',
        email: 'b@example.com',
        displayName: 'User B',
      });
    });

    expect(mockOnSnapshot).toHaveBeenCalledTimes(2);

    await act(async () => {
      snapshotCallback?.({
        exists: false,
      });
      useAppStore.getState().addTask({ title: 'User B Task' });
    });

    await act(async () => {
      jest.advanceTimersByTime(1200);
      await Promise.resolve();
    });

    expect(mockSet).toHaveBeenCalledTimes(1);
    const [pushedPayload] = mockSet.mock.calls[0];
    expect('isPremium' in pushedPayload.settings).toBe(false);
    expect('user' in pushedPayload.settings).toBe(false);

    act(() => {
      renderer.unmount();
    });
  });
});
