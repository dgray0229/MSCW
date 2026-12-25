export const BRAND = {
  name: 'Lithe',
  pronunciation: 'lythe',
  descriptor: 'Daily capacity planner',
  storeName: 'Lithe: Daily Capacity Planner',
  tagline: 'Less to carry. More that matters.',
  promise: 'A lighter way to choose what deserves today.',
  positioning:
    'Lithe helps you weigh, remove, and defer tasks until your day holds only a realistic set of high-impact commitments.',
  premiumName: 'Lithe Pro',
  syncName: 'Lithe Sync',
} as const;

export const LITHE_LOOP = [
  { id: 'capture', label: 'Capture', description: 'Gather everything competing for your attention.' },
  { id: 'weigh', label: 'Weigh', description: 'Compare each task by impact and effort.' },
  { id: 'cut', label: 'Cut', description: 'Remove low-value work or defer it without guilt.' },
  { id: 'commit', label: 'Commit', description: 'Choose only what fits your daily capacity.' },
  { id: 'focus', label: 'Focus', description: 'Give one meaningful task your full attention.' },
  { id: 'review', label: 'Review', description: 'Learn from the day and recalibrate tomorrow.' },
] as const;

export type LitheLoopStep = (typeof LITHE_LOOP)[number];
