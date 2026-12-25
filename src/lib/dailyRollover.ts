import { AppSettings, Task } from '../types';

export interface DailyRolloverResult {
  changed: boolean;
  tasks?: Task[];
  settingsPatch?: Partial<AppSettings>;
}

/**
 * Returns local calendar date key formatted as YYYY-MM-DD.
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Evaluates whether a new local calendar day has begun since lastEvaluatedDate.
 * Pure helper: does not mutate input arrays or objects.
 */
export function evaluateDailyRollover(
  tasks: Task[],
  settings: AppSettings,
  todayKey: string = getLocalDateKey()
): DailyRolloverResult {
  const lastEvaluated = settings.lastEvaluatedDate;

  if (!lastEvaluated) {
    return {
      changed: true,
      tasks,
      settingsPatch: {
        lastEvaluatedDate: todayKey,
      },
    };
  }

  if (lastEvaluated >= todayKey) {
    return { changed: false };
  }

  const todayTasks = tasks.filter((t) => t.status === 'today');
  const totalTodayPoints = todayTasks.reduce((sum, t) => sum + (t.points || 0), 0);
  const completedTodayCount = todayTasks.filter((t) => t.completed).length;

  let nextCurrentStreak = settings.currentStreakDays || 0;
  let nextLongestStreak = settings.longestStreakDays || 0;

  if (totalTodayPoints > settings.dailyCapacity) {
    nextCurrentStreak = 0;
  } else if (completedTodayCount > 0) {
    nextCurrentStreak += 1;
    nextLongestStreak = Math.max(nextLongestStreak, nextCurrentStreak);
  }

  const nowIso = new Date().toISOString();
  const nextTasks: Task[] = tasks.map((task) => {
    if (task.status !== 'today') {
      return task;
    }

    if (task.completed) {
      return {
        ...task,
        status: 'archive',
        completedAt: task.completedAt || nowIso,
      };
    }

    return {
      ...task,
      rolloverCount: (task.rolloverCount || 0) + 1,
    };
  });

  return {
    changed: true,
    tasks: nextTasks,
    settingsPatch: {
      currentStreakDays: nextCurrentStreak,
      longestStreakDays: nextLongestStreak,
      lastEvaluatedDate: todayKey,
    },
  };
}
