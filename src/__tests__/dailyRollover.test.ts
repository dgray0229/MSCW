import { evaluateDailyRollover, getLocalDateKey } from '../lib/dailyRollover';
import { AppSettings, Task } from '../types';

const baseSettings: AppSettings = {
  isPremium: false,
  dailyCapacity: 8,
  zenDuration: 25,
  hapticsEnabled: true,
  dailyNotificationsEnabled: false,
  zenModeNotifications: true,
  darkMode: false,
  autoArchiveWontTasks: true,
  hasSeenOnboarding: true,
  currentStreakDays: 2,
  longestStreakDays: 3,
  sprintNumber: 1,
  sprintStartDate: '2026-12-20T00:00:00.000Z',
  sprintLengthDays: 7,
  lastEvaluatedDate: '2026-12-24',
};

describe('Daily Rollover & Discipline Streak Engine Tests', () => {
  it('formats local date keys as YYYY-MM-DD', () => {
    expect(getLocalDateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(getLocalDateKey(new Date(2026, 11, 25))).toBe('2026-12-25');
  });

  it('initializes lastEvaluatedDate without modifying tasks or streaks on first run', () => {
    const tasks: Task[] = [
      {
        id: 't1',
        title: 'Task',
        points: 3,
        priority: 'must',
        status: 'today',
        completed: true,
        createdAt: '2026-12-24T08:00:00.000Z',
      },
    ];
    const result = evaluateDailyRollover(
      tasks,
      { ...baseSettings, lastEvaluatedDate: null },
      '2026-12-25'
    );

    expect(result.changed).toBe(true);
    expect(result.tasks).toBe(tasks);
    expect(result.settingsPatch).toEqual({ lastEvaluatedDate: '2026-12-25' });
  });

  it('is idempotent on the same calendar day', () => {
    const result = evaluateDailyRollover([], baseSettings, '2026-12-24');
    expect(result.changed).toBe(false);
  });

  it('increments streak, archives completed today tasks, and rolls over incomplete ones when under capacity', () => {
    const tasks: Task[] = [
      {
        id: 'done-1',
        title: 'Finished Must',
        points: 5,
        priority: 'must',
        status: 'today',
        completed: true,
        createdAt: '2026-12-24T08:00:00.000Z',
      },
      {
        id: 'open-1',
        title: 'Carried Over',
        points: 3,
        priority: 'should',
        status: 'today',
        completed: false,
        rolloverCount: 1,
        createdAt: '2026-12-24T08:00:00.000Z',
      },
      {
        id: 'backlog-1',
        title: 'Untouched Backlog',
        points: 2,
        priority: 'unsorted',
        status: 'backlog',
        completed: false,
        createdAt: '2026-12-24T08:00:00.000Z',
      },
    ];

    const result = evaluateDailyRollover(tasks, baseSettings, '2026-12-25');
    expect(result.changed).toBe(true);
    expect(result.settingsPatch).toEqual({
      currentStreakDays: 3,
      longestStreakDays: 3,
      lastEvaluatedDate: '2026-12-25',
    });

    const archived = result.tasks?.find((t) => t.id === 'done-1');
    const rolled = result.tasks?.find((t) => t.id === 'open-1');
    const backlog = result.tasks?.find((t) => t.id === 'backlog-1');

    expect(archived?.status).toBe('archive');
    expect(archived?.completedAt).toBeDefined();
    expect(rolled?.status).toBe('today');
    expect(rolled?.rolloverCount).toBe(2);
    expect(backlog?.status).toBe('backlog');
    expect(backlog?.rolloverCount).toBeUndefined();
  });

  it('resets streak to 0 when today total points exceed dailyCapacity', () => {
    const tasks: Task[] = [
      {
        id: 'a',
        title: 'Heavy A',
        points: 5,
        priority: 'must',
        status: 'today',
        completed: true,
        createdAt: '2026-12-24T08:00:00.000Z',
      },
      {
        id: 'b',
        title: 'Heavy B',
        points: 5,
        priority: 'should',
        status: 'today',
        completed: false,
        createdAt: '2026-12-24T08:00:00.000Z',
      },
    ];

    const result = evaluateDailyRollover(tasks, baseSettings, '2026-12-25');
    expect(result.settingsPatch?.currentStreakDays).toBe(0);
    expect(result.settingsPatch?.longestStreakDays).toBe(3);
  });
});
