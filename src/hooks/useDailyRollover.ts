import { useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useAppStore } from '../store';
import { evaluateDailyRollover } from '../lib/dailyRollover';

function runRolloverCheck() {
  const state = useAppStore.getState();
  if (!state._hasHydrated) return;

  const result = evaluateDailyRollover(state.tasks, state.settings);
  if (!result.changed) return;

  useAppStore.setState((current) => ({
    tasks: result.tasks ?? current.tasks,
    settings: result.settingsPatch
      ? { ...current.settings, ...result.settingsPatch }
      : current.settings,
  }));
}

export function useDailyRollover() {
  const hasHydrated = useAppStore((state) => state._hasHydrated);

  useEffect(() => {
    if (!hasHydrated) return;

    runRolloverCheck();

    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        runRolloverCheck();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [hasHydrated]);
}
