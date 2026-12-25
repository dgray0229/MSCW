import { AppSettings, Task } from '../types';

export const MAX_TASKS_LIMIT = 250;

export const DEVICE_LOCAL_AND_PRIVILEGED_SETTING_KEYS = [
  'isPremium',
  'user',
  'biometricsEnabled',
  'biometricGracePeriod',
  'googleTasksConnected',
  'googleTaskListId',
  'appleRemindersConnected',
  'appleRemindersListId',
  'calendarConnected',
  'selectedCalendarId',
  'selectedCalendarName',
  'lastSyncedIntegrations',
  'integrationLogs',
  'betaPromoCodeEntered',
] as const;

type PrivilegedOrLocalKey = (typeof DEVICE_LOCAL_AND_PRIVILEGED_SETTING_KEYS)[number];

const EXCLUDED_KEY_SET = new Set<string>(DEVICE_LOCAL_AND_PRIVILEGED_SETTING_KEYS);

/**
 * Removes privileged entitlement/identity fields, device-local preferences,
 * and undefined values before writing settings to Firestore or exporting backups.
 */
export function sanitizeSettingsForCloud(
  settings: Partial<AppSettings>
): Partial<Omit<AppSettings, PrivilegedOrLocalKey>> {
  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(settings)) {
    if (EXCLUDED_KEY_SET.has(key)) continue;
    if (value === undefined) continue;
    sanitized[key] = value;
  }

  return sanitized as Partial<Omit<AppSettings, PrivilegedOrLocalKey>>;
}

/**
 * Safely merges remote cloud settings into local settings while preserving
 * local identity, entitlement status, biometrics, and device integrations.
 */
export function mergeCloudSettings(
  localSettings: AppSettings,
  cloudSettings?: Partial<AppSettings> | null
): AppSettings {
  if (!cloudSettings || typeof cloudSettings !== 'object') {
    return localSettings;
  }

  const safeCloudSettings = sanitizeSettingsForCloud(cloudSettings);
  return {
    ...localSettings,
    ...safeCloudSettings,
  };
}

/**
 * Caps tasks at MAX_TASKS_LIMIT and strips undefined properties so
 * Firestore receives clean, schema-compliant task documents.
 */
export function sanitizeTasksForCloud(tasks: Task[]): Task[] {
  return tasks.slice(0, MAX_TASKS_LIMIT).map((task) => {
    const clean: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(task)) {
      if (value === undefined) continue;
      clean[key] = value;
    }
    return clean as unknown as Task;
  });
}
