import { create } from 'zustand';
import { Task, AppSettings, FocusSession, DistractionRecord } from './types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { persist, createJSONStorage } from 'zustand/middleware';
import { MAX_TASKS_LIMIT, mergeCloudSettings } from './lib/cloudSanitizer';
import { ValidatedBackupData } from './lib/dataPortability';

export interface UndoEntry {
  id: string;
  label: string;
  previousTasks: Task[];
}

interface AppState {
  _hasHydrated: boolean;
  isSyncing: boolean;
  tasks: Task[];
  settings: AppSettings;
  focusSessions: FocusSession[];
  distractions: DistractionRecord[];
  undoEntry: UndoEntry | null;
  addTask: (task: Partial<Task>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  updateSettings: (updates: Partial<AppSettings>) => void;
  setUser: (user: AppSettings['user']) => void;
  setHasHydrated: (state: boolean) => void;
  setIsSyncing: (state: boolean) => void;
  archiveCompletedTasks: () => void;
  syncWithCloud: (tasks: Task[], settings: AppSettings) => void;
  endSprint: (notes?: string) => void;
  addFocusSession: (session: Omit<FocusSession, 'id' | 'timestamp'>) => void;
  logDistraction: (distraction: Omit<DistractionRecord, 'id' | 'timestamp'>) => void;
  pushUndoSnapshot: (label: string) => void;
  undoLastAction: () => void;
  clearUndo: () => void;
  resetLocalSession: () => void;
  importBackupData: (data: ValidatedBackupData, mode: 'merge' | 'replace') => void;
}

const mockTasks: Task[] = [
  {
    id: '1',
    title: 'Create your first task',
    description: 'Use the Triage or Backlog view to add a task',
    points: 1,
    priority: 'must',
    status: 'today',
    completed: false,
    createdAt: new Date().toISOString(),
    type: 'Feature'
  },
  {
    id: '2',
    title: 'Score your first task',
    description: 'Assign points to represent effort',
    points: 2,
    priority: 'must',
    status: 'today',
    completed: false,
    createdAt: new Date().toISOString(),
    type: 'Feature'
  },
  {
    id: '3',
    title: 'Complete your first task',
    description: 'Tap the checkbox when done!',
    points: 1,
    priority: 'should',
    status: 'sprint',
    completed: false,
    createdAt: new Date().toISOString(),
    type: 'Feature'
  },
  {
    id: '4',
    title: 'Triage your task list',
    description: 'Swipe tasks into priority buckets in the Triage view',
    points: null,
    priority: 'unsorted',
    status: 'backlog',
    completed: false,
    createdAt: new Date().toISOString(),
    type: 'Feature'
  }
];

function cloneTasks(tasks: Task[]): Task[] {
  return tasks.map((task) => ({
    ...task,
    tags: task.tags ? [...task.tags] : undefined,
    subtasks: task.subtasks ? task.subtasks.map((s) => ({ ...s })) : undefined,
  }));
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      _hasHydrated: false,
      isSyncing: false,
      tasks: mockTasks,
      focusSessions: [],
      distractions: [],
      undoEntry: null,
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
        hasSeenOnboarding: false,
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
        lastEvaluatedDate: null,
      },
      addTask: (task) => set((state) => {
        if (state.tasks.length >= MAX_TASKS_LIMIT) {
          const { Alert, Platform } = require('react-native');
          if (Platform.OS !== 'web') {
            Alert.alert(
              "Task Storage Limit Reached",
              "You have reached the maximum limit of 250 tasks. Please delete some archived tasks in Settings -> View Archive to free up space.",
              [{ text: "OK" }]
            );
          } else {
            alert("Task Storage Limit Reached. You have reached the limit of 250 tasks. Please delete archived tasks to free up space.");
          }
          return {};
        }
        return {
          tasks: [
            ...state.tasks,
            {
              id: Math.random().toString(36).substring(2, 11),
              title: task.title || '',
              description: task.description,
              points: task.points !== undefined ? task.points : null,
              priority: task.priority || 'unsorted',
              status: task.status || 'backlog',
              completed: task.completed !== undefined ? task.completed : false,
              createdAt: new Date().toISOString(),
              type: task.type,
              subtasks: task.subtasks || [],
              phase: task.phase,
              scheduledDate: task.scheduledDate,
              completedAt: task.completedAt,
              tags: task.tags || [],
              rolloverCount: task.rolloverCount || 0,
            }
          ]
        };
      }),
      updateTask: (id, updates) => set((state) => ({
        tasks: state.tasks.map((t) => t.id === id ? { ...t, ...updates } : t)
      })),
      deleteTask: (id) => set((state) => ({
        tasks: state.tasks.filter((t) => t.id !== id)
      })),
      updateSettings: (updates) => set((state) => ({
        settings: { ...state.settings, ...updates }
      })),
      setUser: (user) => set((state) => ({
        settings: { ...state.settings, user }
      })),
      setHasHydrated: (state) => set({ _hasHydrated: state }),
      setIsSyncing: (state) => set({ isSyncing: state }),
      archiveCompletedTasks: () => set((state) => ({
        tasks: state.tasks.map((t) =>
          t.status === 'today' && t.completed
            ? { ...t, status: 'archive', completedAt: t.completedAt || new Date().toISOString() }
            : t
        )
      })),
      syncWithCloud: (tasks, settings) => set((state) => ({
        tasks: tasks || state.tasks,
        settings: settings ? mergeCloudSettings(state.settings, settings) : state.settings
      })),
      endSprint: (notes) => set((state) => {
        const todayTasks = state.tasks.filter(t => t.status === 'today');
        const mustTasks = todayTasks.filter(t => t.priority === 'must');
        const completedMusts = mustTasks.filter(t => t.completed).length;
        const totalMusts = mustTasks.length;

        const completedPoints = todayTasks.reduce((sum, t) => sum + (t.completed ? (t.points || 0) : 0), 0);
        const totalPoints = todayTasks.reduce((sum, t) => sum + (t.points || 0), 0);

        const dailyCapacity = state.settings.dailyCapacity;
        const velocityScore = dailyCapacity > 0 ? Math.min(100, Math.round((completedPoints / dailyCapacity) * 100)) : 0;

        const newSprintHistory = {
          id: Math.random().toString(36).substring(2, 11),
          sprintNumber: state.settings.sprintNumber,
          startDate: state.settings.sprintStartDate || new Date().toISOString(),
          endDate: new Date().toISOString(),
          totalPoints,
          completedPoints,
          completedMusts,
          totalMusts,
          velocityScore,
          notes: notes || '',
        };

        const updatedTasks = state.tasks.map((t) => {
          if ((t.status === 'today' || t.status === 'sprint') && t.completed) {
            return { ...t, status: 'archive' as const, completedAt: t.completedAt || new Date().toISOString() };
          }
          if ((t.status === 'today' || t.status === 'sprint') && !t.completed) {
            return { ...t, rolloverCount: (t.rolloverCount || 0) + 1 };
          }
          return t;
        });

        return {
          tasks: updatedTasks,
          settings: {
            ...state.settings,
            sprints: [...(state.settings.sprints || []), newSprintHistory],
            sprintNumber: state.settings.sprintNumber + 1,
            sprintStartDate: new Date().toISOString(),
          }
        };
      }),
      addFocusSession: (session) => set((state) => {
        const nextSessions = [
          ...(state.focusSessions || []),
          {
            ...session,
            id: Math.random().toString(36).substring(2, 11),
            timestamp: new Date().toISOString()
          }
        ];
        if (nextSessions.length > 100) {
          nextSessions.shift();
        }
        return { focusSessions: nextSessions };
      }),
      logDistraction: (distraction) => set((state) => {
        const nextDistractions = [
          ...(state.distractions || []),
          {
            ...distraction,
            id: Math.random().toString(36).substring(2, 11),
            timestamp: new Date().toISOString()
          }
        ];
        if (nextDistractions.length > 200) {
          nextDistractions.shift();
        }
        return { distractions: nextDistractions };
      }),
      pushUndoSnapshot: (label) => set((state) => ({
        undoEntry: {
          id: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          label,
          previousTasks: cloneTasks(state.tasks),
        },
      })),
      undoLastAction: () => set((state) => {
        if (!state.undoEntry) return {};
        return {
          tasks: state.undoEntry.previousTasks,
          undoEntry: null,
        };
      }),
      clearUndo: () => set({ undoEntry: null }),
      resetLocalSession: () => set((state) => ({
        tasks: [],
        focusSessions: [],
        distractions: [],
        undoEntry: null,
        isSyncing: false,
        settings: {
          ...state.settings,
          user: null,
          isPremium: false,
          sprints: [],
          sprintNumber: 1,
          sprintStartDate: new Date().toISOString(),
          currentStreakDays: 0,
          longestStreakDays: 0,
          latestAiCoachMessage: null,
          lastCoachGeneratedDate: null,
          googleTasksConnected: false,
          googleTaskListId: null,
          appleRemindersConnected: false,
          appleRemindersListId: null,
          calendarConnected: false,
          selectedCalendarId: null,
          selectedCalendarName: '',
          lastSyncedIntegrations: null,
          integrationLogs: [],
          lastEvaluatedDate: null,
        },
      })),
      importBackupData: (data, mode) => set((state) => {
        if (mode === 'replace') {
          return {
            tasks: data.tasks.slice(0, MAX_TASKS_LIMIT),
            focusSessions: data.focusSessions.slice(-100),
            distractions: data.distractions.slice(-200),
            settings: mergeCloudSettings(state.settings, data.settings),
            undoEntry: null,
          };
        }

        const existingTaskIds = new Set(state.tasks.map((t) => t.id));
        const newTasks = data.tasks.filter((t) => !existingTaskIds.has(t.id));
        const mergedTasks = [...state.tasks, ...newTasks].slice(0, MAX_TASKS_LIMIT);

        const existingSessionIds = new Set((state.focusSessions || []).map((s) => s.id));
        const newSessions = data.focusSessions.filter((s) => !existingSessionIds.has(s.id));
        const mergedSessions = [...(state.focusSessions || []), ...newSessions].slice(-100);

        const existingDistractionIds = new Set((state.distractions || []).map((d) => d.id));
        const newDistractions = data.distractions.filter((d) => !existingDistractionIds.has(d.id));
        const mergedDistractions = [...(state.distractions || []), ...newDistractions].slice(-200);

        const existingSprints = state.settings.sprints || [];
        const existingSprintIds = new Set(existingSprints.map((s) => s.id));
        const incomingSprints = Array.isArray(data.settings.sprints) ? data.settings.sprints : [];
        const mergedSprints = [
          ...existingSprints,
          ...incomingSprints.filter((s) => s && !existingSprintIds.has(s.id)),
        ];

        const nextSettings = mergeCloudSettings(state.settings, {
          ...data.settings,
          sprints: mergedSprints,
        });

        return {
          tasks: mergedTasks,
          focusSessions: mergedSessions,
          distractions: mergedDistractions,
          settings: nextSettings,
        };
      }),
    }),
    {
      name: 'mscw-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        tasks: state.tasks,
        settings: state.settings,
        focusSessions: state.focusSessions,
        distractions: state.distractions,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
