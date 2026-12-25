import {
  createBackupPayload,
  formatMarkdownBriefing,
  validateAndParseBackup,
} from '../lib/dataPortability';
import { MAX_TASKS_LIMIT } from '../lib/cloudSanitizer';
import { useAppStore } from '../store';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

describe('Data Portability (Backup/Restore & Markdown Briefing) Tests', () => {
  beforeEach(() => {
    useAppStore.setState({
      _hasHydrated: true,
      tasks: [
        {
          id: 'existing-1',
          title: 'Existing Must',
          points: 3,
          priority: 'must',
          status: 'today',
          completed: false,
          tags: ['Work'],
          phase: 'morning',
          createdAt: '2026-12-25T00:00:00.000Z',
        },
        {
          id: 'existing-2',
          title: 'Existing Sprint Item',
          points: 2,
          priority: 'should',
          status: 'sprint',
          completed: false,
          createdAt: '2026-12-25T00:00:00.000Z',
        },
      ],
      focusSessions: [],
      distractions: [],
      settings: {
        ...useAppStore.getState().settings,
        isPremium: false,
        user: { uid: 'real-user', email: 'real@example.com', displayName: 'Real' },
        dailyCapacity: 8,
        sprintNumber: 4,
      },
    });
  });

  it('creates a sanitized backup payload omitting isPremium and user', () => {
    const state = useAppStore.getState();
    const payload = createBackupPayload(state);

    expect(payload.schemaVersion).toBe(1);
    expect(payload.tasks).toHaveLength(2);
    expect('isPremium' in payload.settings).toBe(false);
    expect('user' in payload.settings).toBe(false);
    expect(payload.settings.sprintNumber).toBe(4);
  });

  it('formats a readable Markdown briefing with MoSCoW sections and checkboxes', () => {
    const state = useAppStore.getState();
    const md = formatMarkdownBriefing(state.tasks, state.settings);

    expect(md).toContain('# Lithe Daily Briefing');
    expect(md).toContain('### Must-Have');
    expect(md).toContain('- [ ] Existing Must (3 pt) [MORNING] #Work');
    expect(md).toContain('## Active Sprint Backlog');
    expect(md).toContain('Existing Sprint Item');
  });

  it('rejects malformed JSON and prototype pollution keys', () => {
    expect(validateAndParseBackup('{not json').ok).toBe(false);
    expect(validateAndParseBackup('{"__proto__": {"admin": true}, "tasks": []}').ok).toBe(false);
    expect(validateAndParseBackup('{"tasks": "nope"}').ok).toBe(false);
  });

  it('caps imported tasks at MAX_TASKS_LIMIT and strips privileged settings', () => {
    const oversized = Array.from({ length: MAX_TASKS_LIMIT + 5 }, (_, i) => ({
      id: `imp-${i}`,
      title: `Imported ${i}`,
      points: 1,
      priority: 'could',
      status: 'backlog',
      completed: false,
    }));

    const raw = JSON.stringify({
      schemaVersion: 1,
      tasks: oversized,
      settings: {
        isPremium: true,
        user: { uid: 'spoofed' },
        dailyCapacity: 11,
      },
    });

    const result = validateAndParseBackup(raw);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.summary.taskCount).toBe(MAX_TASKS_LIMIT);
    expect(result.summary.skippedTasks).toBe(5);
    expect('isPremium' in result.data.settings).toBe(false);
    expect('user' in result.data.settings).toBe(false);
    expect(result.data.settings.dailyCapacity).toBe(11);
  });

  it('supports importBackupData in both merge and replace modes without escalating privileges', () => {
    const incoming = validateAndParseBackup(
      JSON.stringify({
        tasks: [
          { id: 'existing-1', title: 'Duplicate Ignored', priority: 'must', status: 'today' },
          { id: 'new-1', title: 'Imported New', priority: 'should', status: 'backlog', points: 2 },
        ],
        settings: {
          isPremium: true,
          dailyCapacity: 12,
        },
        focusSessions: [
          { id: 'fs-1', taskId: 'new-1', taskTitle: 'Imported New', durationSeconds: 600, targetSeconds: 1500, completed: false, distractionsCount: 0, focusScore: 40 },
        ],
        distractions: [],
      })
    );

    expect(incoming.ok).toBe(true);
    if (!incoming.ok) return;

    // Merge mode keeps existing-1 and adds new-1
    useAppStore.getState().importBackupData(incoming.data, 'merge');
    let state = useAppStore.getState();
    expect(state.tasks).toHaveLength(3);
    expect(state.tasks.find((t) => t.id === 'existing-1')?.title).toBe('Existing Must');
    expect(state.tasks.find((t) => t.id === 'new-1')?.title).toBe('Imported New');
    expect(state.settings.isPremium).toBe(false);
    expect(state.settings.user?.uid).toBe('real-user');
    expect(state.settings.dailyCapacity).toBe(12);

    // Replace mode swaps tasks cleanly
    useAppStore.getState().importBackupData(incoming.data, 'replace');
    state = useAppStore.getState();
    expect(state.tasks).toHaveLength(2);
    expect(state.tasks.find((t) => t.id === 'existing-1')?.title).toBe('Duplicate Ignored');
    expect(state.settings.isPremium).toBe(false);
    expect(state.settings.user?.uid).toBe('real-user');
  });
});
