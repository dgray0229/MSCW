import { BRAND } from '../constants/brand';
import { AppSettings, DistractionRecord, FocusSession, Priority, Task } from '../types';
import { MAX_TASKS_LIMIT, sanitizeSettingsForCloud } from './cloudSanitizer';

export const BACKUP_SCHEMA_VERSION = 1;
const MAX_FOCUS_SESSIONS = 100;
const MAX_DISTRACTIONS = 200;

const VALID_PRIORITIES = new Set<Priority>(['must', 'should', 'could', 'wont', 'unsorted']);
const VALID_STATUSES = new Set<Task['status']>(['backlog', 'sprint', 'today', 'archive']);
const VALID_TYPES = new Set<NonNullable<Task['type']>>([
  'Feature',
  'Bug',
  'Tech Debt',
  'Hotfix',
  'Design',
  'Security',
]);
const VALID_PHASES = new Set<NonNullable<Task['phase']>>(['morning', 'afternoon', 'evening']);
const VALID_DISTRACTION_CATEGORIES = new Set<DistractionRecord['category']>([
  'external',
  'digital',
  'fatigue',
]);

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export interface BackupPayload {
  schemaVersion: number;
  app: string;
  exportedAt: string;
  tasks: Task[];
  settings: Partial<AppSettings>;
  focusSessions: FocusSession[];
  distractions: DistractionRecord[];
}

export interface ValidatedBackupData {
  tasks: Task[];
  settings: Partial<AppSettings>;
  focusSessions: FocusSession[];
  distractions: DistractionRecord[];
}

export type BackupValidationResult =
  | {
      ok: true;
      data: ValidatedBackupData;
      summary: {
        taskCount: number;
        sprintCount: number;
        sessionCount: number;
        skippedTasks: number;
      };
    }
  | {
      ok: false;
      error: string;
    };

function hasPrototypePollutionKeys(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  if (Array.isArray(value)) {
    return value.some(hasPrototypePollutionKeys);
  }
  for (const key of Object.keys(value)) {
    if (FORBIDDEN_KEYS.has(key)) return true;
    if (hasPrototypePollutionKeys((value as Record<string, unknown>)[key])) {
      return true;
    }
  }
  return false;
}

/**
 * Builds a versioned, sanitized backup payload omitting privileged and device-local settings.
 */
export function createBackupPayload(state: {
  tasks: Task[];
  settings: AppSettings;
  focusSessions: FocusSession[];
  distractions: DistractionRecord[];
}): BackupPayload {
  return {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    app: BRAND.name,
    exportedAt: new Date().toISOString(),
    tasks: state.tasks.slice(0, MAX_TASKS_LIMIT),
    settings: sanitizeSettingsForCloud(state.settings),
    focusSessions: (state.focusSessions || []).slice(-MAX_FOCUS_SESSIONS),
    distractions: (state.distractions || []).slice(-MAX_DISTRACTIONS),
  };
}

/**
 * Formats Today's MoSCoW board and active Sprint Backlog as a readable Markdown checklist.
 */
export function formatMarkdownBriefing(tasks: Task[], settings: AppSettings): string {
  const dateLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const todayTasks = tasks.filter((t) => t.status === 'today');
  const sprintTasks = tasks.filter((t) => t.status === 'sprint' && !t.completed);
  const totalTodayPoints = todayTasks.reduce((sum, t) => sum + (t.points || 0), 0);
  const completedTodayPoints = todayTasks.reduce(
    (sum, t) => sum + (t.completed ? t.points || 0 : 0),
    0
  );

  const formatTaskLine = (task: Task): string => {
    const check = task.completed ? 'x' : ' ';
    const pts = task.points !== null && task.points !== undefined ? ` (${task.points} pt)` : '';
    const tags = task.tags?.length ? ` ${task.tags.map((tag) => `#${tag}`).join(' ')}` : '';
    const phase = task.phase ? ` [${task.phase.toUpperCase()}]` : '';
    return `- [${check}] ${task.title}${pts}${phase}${tags}`;
  };

  const sections: { priority: Priority; heading: string }[] = [
    { priority: 'must', heading: 'Must-Have' },
    { priority: 'should', heading: 'Should-Have' },
    { priority: 'could', heading: 'Could-Have' },
    { priority: 'wont', heading: "Won't-Have" },
    { priority: 'unsorted', heading: 'Unsorted' },
  ];

  const lines: string[] = [
    `# ${BRAND.name} Daily Briefing`,
    `**Date:** ${dateLabel}`,
    `**Sprint:** #${settings.sprintNumber} · **Capacity:** ${completedTodayPoints}/${totalTodayPoints} burned (${settings.dailyCapacity} pt limit)`,
    '',
    '## Today Board',
  ];

  let anyToday = false;
  for (const section of sections) {
    const items = todayTasks.filter((t) => t.priority === section.priority);
    if (items.length === 0) continue;
    anyToday = true;
    lines.push('', `### ${section.heading}`);
    items.forEach((task) => lines.push(formatTaskLine(task)));
  }

  if (!anyToday) {
    lines.push('', '_No tasks scheduled for Today._');
  }

  lines.push('', '## Active Sprint Backlog');
  if (sprintTasks.length === 0) {
    lines.push('', '_Sprint backlog is clear._');
  } else {
    lines.push('');
    sprintTasks.forEach((task) =>
      lines.push(`${formatTaskLine(task)} — ${task.priority.toUpperCase()}`)
    );
  }

  lines.push('', '---', `_Generated by ${BRAND.name} · ${BRAND.descriptor}_`);
  return lines.join('\n');
}

function sanitizeTask(raw: unknown): Task | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;

  if (typeof obj.title !== 'string' || !obj.title.trim()) return null;
  const id =
    typeof obj.id === 'string' && obj.id.trim()
      ? obj.id.trim()
      : Math.random().toString(36).substring(2, 11);

  const priority =
    typeof obj.priority === 'string' && VALID_PRIORITIES.has(obj.priority as Priority)
      ? (obj.priority as Priority)
      : 'unsorted';

  const status =
    typeof obj.status === 'string' && VALID_STATUSES.has(obj.status as Task['status'])
      ? (obj.status as Task['status'])
      : 'backlog';

  const points =
    typeof obj.points === 'number' && Number.isFinite(obj.points) && obj.points >= 0 && obj.points <= 100
      ? obj.points
      : null;

  const subtasks = Array.isArray(obj.subtasks)
    ? obj.subtasks
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
        .filter((s) => typeof s.title === 'string' && s.title.trim().length > 0)
        .slice(0, 50)
        .map((s, idx) => ({
          id: typeof s.id === 'string' && s.id.trim() ? s.id.trim() : `${id}-sub-${idx}`,
          title: (s.title as string).trim(),
          completed: Boolean(s.completed),
        }))
    : [];

  const tags = Array.isArray(obj.tags)
    ? obj.tags
        .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
        .map((t) => t.trim())
        .slice(0, 20)
    : [];

  const task: Task = {
    id,
    title: obj.title.trim().slice(0, 300),
    description: typeof obj.description === 'string' ? obj.description : undefined,
    points,
    priority,
    status,
    completed: Boolean(obj.completed),
    createdAt:
      typeof obj.createdAt === 'string' && obj.createdAt.trim()
        ? obj.createdAt
        : new Date().toISOString(),
    completedAt: typeof obj.completedAt === 'string' ? obj.completedAt : undefined,
    tags,
    type:
      typeof obj.type === 'string' && VALID_TYPES.has(obj.type as NonNullable<Task['type']>)
        ? (obj.type as Task['type'])
        : undefined,
    subtasks,
    phase:
      typeof obj.phase === 'string' && VALID_PHASES.has(obj.phase as NonNullable<Task['phase']>)
        ? (obj.phase as Task['phase'])
        : undefined,
    scheduledDate:
      typeof obj.scheduledDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(obj.scheduledDate)
        ? obj.scheduledDate
        : undefined,
    rolloverCount:
      typeof obj.rolloverCount === 'number' && Number.isFinite(obj.rolloverCount) && obj.rolloverCount >= 0
        ? Math.floor(obj.rolloverCount)
        : 0,
  };

  return task;
}

/**
 * Safely parses and validates a JSON backup payload (also accepts a raw Task[]).
 * Privileged fields like isPremium and user are always stripped.
 */
export function validateAndParseBackup(rawJson: string): BackupValidationResult {
  if (!rawJson || !rawJson.trim()) {
    return { ok: false, error: 'Paste a backup JSON payload to validate.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Invalid JSON syntax. Please check your backup data.' };
  }

  if (hasPrototypePollutionKeys(parsed)) {
    return { ok: false, error: 'Backup contains disallowed object keys.' };
  }

  let rawTasks: unknown;
  let rawSettings: unknown = {};
  let rawSessions: unknown = [];
  let rawDistractions: unknown = [];

  if (Array.isArray(parsed)) {
    rawTasks = parsed;
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    rawTasks = obj.tasks;
    rawSettings = obj.settings ?? {};
    rawSessions = obj.focusSessions ?? [];
    rawDistractions = obj.distractions ?? [];
  } else {
    return { ok: false, error: 'Backup must be a JSON object or array of tasks.' };
  }

  if (!Array.isArray(rawTasks)) {
    return { ok: false, error: 'Backup is missing a valid "tasks" array.' };
  }

  const sanitizedTasks: Task[] = [];
  let skippedTasks = 0;

  for (const item of rawTasks) {
    if (sanitizedTasks.length >= MAX_TASKS_LIMIT) {
      skippedTasks += 1;
      continue;
    }
    const clean = sanitizeTask(item);
    if (clean) {
      sanitizedTasks.push(clean);
    } else {
      skippedTasks += 1;
    }
  }

  const safeSettings =
    rawSettings && typeof rawSettings === 'object' && !Array.isArray(rawSettings)
      ? sanitizeSettingsForCloud(rawSettings as Partial<AppSettings>)
      : {};

  const focusSessions: FocusSession[] = Array.isArray(rawSessions)
    ? rawSessions
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
        .filter((s) => typeof s.taskTitle === 'string' && typeof s.durationSeconds === 'number')
        .slice(-MAX_FOCUS_SESSIONS)
        .map((s) => ({
          id: typeof s.id === 'string' && s.id ? s.id : Math.random().toString(36).substring(2, 11),
          taskId: typeof s.taskId === 'string' ? s.taskId : '',
          taskTitle: s.taskTitle as string,
          durationSeconds: Math.max(0, Number(s.durationSeconds) || 0),
          targetSeconds: Math.max(1, Number(s.targetSeconds) || 1500),
          timestamp: typeof s.timestamp === 'string' ? s.timestamp : new Date().toISOString(),
          completed: Boolean(s.completed),
          distractionsCount: Math.max(0, Number(s.distractionsCount) || 0),
          focusScore: Math.min(100, Math.max(0, Number(s.focusScore) || 0)),
        }))
    : [];

  const distractions: DistractionRecord[] = Array.isArray(rawDistractions)
    ? rawDistractions
        .filter((d): d is Record<string, unknown> => Boolean(d && typeof d === 'object'))
        .filter(
          (d) =>
            typeof d.category === 'string' &&
            VALID_DISTRACTION_CATEGORIES.has(d.category as DistractionRecord['category'])
        )
        .slice(-MAX_DISTRACTIONS)
        .map((d) => ({
          id: typeof d.id === 'string' && d.id ? d.id : Math.random().toString(36).substring(2, 11),
          sessionId: typeof d.sessionId === 'string' ? d.sessionId : '',
          timestamp: typeof d.timestamp === 'string' ? d.timestamp : new Date().toISOString(),
          category: d.category as DistractionRecord['category'],
        }))
    : [];

  const sprintCount = Array.isArray(safeSettings.sprints) ? safeSettings.sprints.length : 0;

  return {
    ok: true,
    data: {
      tasks: sanitizedTasks,
      settings: safeSettings,
      focusSessions,
      distractions,
    },
    summary: {
      taskCount: sanitizedTasks.length,
      sprintCount,
      sessionCount: focusSessions.length,
      skippedTasks,
    },
  };
}
