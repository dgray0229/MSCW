import { useEffect, useRef } from 'react';
import { useAppStore } from '../store';
import { db } from '../lib/firebase';
import { sanitizeSettingsForCloud, sanitizeTasksForCloud } from '../lib/cloudSanitizer';

const CLOUD_SYNC_DEBOUNCE_MS = 1200;

/**
 * Forces an immediate sanitized push of the signed-in user's tasks and settings to Firestore.
 */
export async function forceCloudSyncNow(): Promise<boolean> {
  const store = useAppStore.getState();
  const uid = store.settings.user?.uid;
  if (!uid) {
    return false;
  }

  try {
    store.setIsSyncing(true);
    await db.collection('users').doc(uid).set({
      tasks: sanitizeTasksForCloud(store.tasks),
      settings: sanitizeSettingsForCloud(store.settings),
      lastSyncedAt: new Date().toISOString(),
    });
    return true;
  } catch (e) {
    console.error('Firebase Force Sync Error:', e);
    return false;
  } finally {
    store.setIsSyncing(false);
  }
}

export function useFirebaseSync() {
  const tasks = useAppStore((state) => state.tasks);
  const settings = useAppStore((state) => state.settings);
  const user = settings.user;
  const hasHydrated = useAppStore((state) => state._hasHydrated);
  const setIsSyncing = useAppStore((state) => state.setIsSyncing);
  const syncWithCloud = useAppStore((state) => state.syncWithCloud);

  const initialPullCompleted = useRef(false);
  const lastSyncedState = useRef<string>('');
  const activeUidRef = useRef<string | null>(null);

  // Reset sync gating whenever the authenticated account changes
  useEffect(() => {
    const nextUid = user?.uid ?? null;
    if (activeUidRef.current !== nextUid) {
      activeUidRef.current = nextUid;
      initialPullCompleted.current = false;
      lastSyncedState.current = '';
    }
  }, [user?.uid]);

  // 1. PUSH to Cloud (sanitized, debounced):
  useEffect(() => {
    if (!initialPullCompleted.current || !user?.uid || !hasHydrated) {
      return;
    }

    const sanitizedTasks = sanitizeTasksForCloud(tasks);
    const sanitizedSettings = sanitizeSettingsForCloud(settings);
    const currentStateStr = JSON.stringify({
      tasks: sanitizedTasks,
      settings: sanitizedSettings,
    });

    if (currentStateStr === lastSyncedState.current) {
      return;
    }

    const targetUid = user.uid;

    const syncToCloud = async () => {
      try {
        setIsSyncing(true);
        lastSyncedState.current = currentStateStr;
        await db.collection('users').doc(targetUid).set({
          tasks: sanitizedTasks,
          settings: sanitizedSettings,
          lastSyncedAt: new Date().toISOString(),
        });
      } catch (e) {
        console.error('Firebase Sync Push Error:', e);
        if (lastSyncedState.current === currentStateStr) {
          lastSyncedState.current = '';
        }
      } finally {
        setIsSyncing(false);
      }
    };

    const timeout = setTimeout(() => {
      void syncToCloud();
    }, CLOUD_SYNC_DEBOUNCE_MS);

    return () => clearTimeout(timeout);
  }, [tasks, settings, user?.uid, hasHydrated, setIsSyncing]);

  // 2. PULL/SYNC from Cloud (Real-time):
  useEffect(() => {
    if (!user?.uid || !hasHydrated) {
      return;
    }

    const targetUid = user.uid;
    initialPullCompleted.current = false;
    lastSyncedState.current = '';

    const unsubscribe = db.collection('users').doc(targetUid).onSnapshot(
      (doc) => {
        try {
          const docExists = typeof doc.exists === 'function' ? (doc.exists as Function)() : doc.exists;
          if (docExists) {
            const data = doc.data();
            if (data) {
              const currentStore = useAppStore.getState();

              let mergedTasks = sanitizeTasksForCloud(Array.isArray(data.tasks) ? data.tasks : []);
              const incomingSettings = sanitizeSettingsForCloud(data.settings || {});

              // Merge local guest tasks with cloud tasks only on first pull for this user
              if (!initialPullCompleted.current) {
                const cloudTaskIds = new Set(mergedTasks.map((t: any) => t.id));
                const guestTasks = sanitizeTasksForCloud(
                  currentStore.tasks.filter((t) => !cloudTaskIds.has(t.id))
                );

                if (guestTasks.length > 0) {
                  console.log(`Merging ${guestTasks.length} guest tasks into cloud database.`);
                  mergedTasks = [...mergedTasks, ...guestTasks].slice(0, 250);
                }
              }

              const localSanitizedTasks = sanitizeTasksForCloud(currentStore.tasks);
              const tasksChanged = JSON.stringify(localSanitizedTasks) !== JSON.stringify(mergedTasks);

              let settingsChanged = false;
              for (const key of Object.keys(incomingSettings)) {
                const typedKey = key as keyof typeof incomingSettings;
                if (
                  JSON.stringify(currentStore.settings[typedKey]) !==
                  JSON.stringify(incomingSettings[typedKey])
                ) {
                  settingsChanged = true;
                  break;
                }
              }

              if (tasksChanged || settingsChanged) {
                syncWithCloud(mergedTasks, incomingSettings as any);

                const updatedStore = useAppStore.getState();
                const remoteTasksCount = Array.isArray(data.tasks) ? data.tasks.length : 0;
                if (!initialPullCompleted.current && mergedTasks.length > remoteTasksCount) {
                  lastSyncedState.current = JSON.stringify({
                    tasks: sanitizeTasksForCloud(data.tasks || []),
                    settings: incomingSettings,
                  });
                } else {
                  lastSyncedState.current = JSON.stringify({
                    tasks: sanitizeTasksForCloud(updatedStore.tasks),
                    settings: sanitizeSettingsForCloud(updatedStore.settings),
                  });
                }
                console.log('Merged real-time cloud payload into local store!', data.lastSyncedAt);
              } else {
                lastSyncedState.current = JSON.stringify({
                  tasks: localSanitizedTasks,
                  settings: sanitizeSettingsForCloud(currentStore.settings),
                });
              }
            } else {
              const currentStore = useAppStore.getState();
              lastSyncedState.current = JSON.stringify({
                tasks: sanitizeTasksForCloud(currentStore.tasks),
                settings: sanitizeSettingsForCloud(currentStore.settings),
              });
            }
          } else {
            console.log('No cloud profile found. Initializing cloud database with local guest tasks.');
            lastSyncedState.current = '';
          }
        } catch (e) {
          console.error('Firebase Real-time Sync Error:', e);
        } finally {
          initialPullCompleted.current = true;
        }
      },
      (error) => {
        console.error('Firebase Real-time Subscription Error:', error);
        initialPullCompleted.current = true;
      }
    );

    return () => unsubscribe();
  }, [user?.uid, hasHydrated, syncWithCloud]);
}
