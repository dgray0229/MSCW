import { useAppStore } from '../store';
import { Alert, Platform } from 'react-native';

/**
 * Checks if the user is allowed to make another AI request today based on their tier.
 * Increments the count if allowed. Shows a native Alert if they exceed the limit.
 */
export function checkAndIncrementAiLimit(): { allowed: boolean; remaining: number; total: number } {
  const store = useAppStore.getState();
  const isPremium = store.settings.isPremium;
  const maxLimit = isPremium ? 30 : 5;
  const todayStr = new Date().toDateString();
  
  let currentCount = store.settings.aiRequestsTodayCount || 0;
  const lastDate = store.settings.lastAiRequestDate;
  
  // Reset date if it's a new day
  if (lastDate !== todayStr) {
    currentCount = 0;
  }
  
  if (currentCount >= maxLimit) {
    if (Platform.OS !== 'web') {
      Alert.alert(
        "Daily AI Limit Reached",
        `You have used your daily limit of ${maxLimit} AI requests. Lithe is now using local planning mode. Upgrade to Pro or wait until tomorrow!`,
        [{ text: "OK" }]
      );
    } else {
      alert(`Daily AI Limit Reached. You have used your daily limit of ${maxLimit} AI requests. Lithe is now using local planning mode. Upgrade to Pro or wait until tomorrow!`);
    }
    return { allowed: false, remaining: 0, total: maxLimit };
  }
  
  // Increment and save to persisted store
  useAppStore.getState().updateSettings({
    aiRequestsTodayCount: currentCount + 1,
    lastAiRequestDate: todayStr,
  });
  
  return { allowed: true, remaining: maxLimit - (currentCount + 1), total: maxLimit };
}
