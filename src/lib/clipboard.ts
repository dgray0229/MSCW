import { Clipboard, Platform } from 'react-native';

/**
 * Cross-platform clipboard helper that uses navigator.clipboard on web
 * when available and falls back safely to React Native's Clipboard API.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (Platform.OS === 'web') {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fall through to legacy Clipboard fallback
    }
  }

  try {
    Clipboard.setString(text);
    return true;
  } catch {
    return false;
  }
}
