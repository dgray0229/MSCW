import React, { useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { RotateCcw, X } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '../store';
import { useAccentTheme } from '../hooks/useAccentTheme';
import { useColorScheme } from '../hooks/use-color-scheme';
import { AdaptiveGlass } from './ui/AdaptiveGlass';

const AUTO_DISMISS_MS = 5000;

export function UndoToast() {
  const undoEntry = useAppStore((state) => state.undoEntry);
  const undoLastAction = useAppStore((state) => state.undoLastAction);
  const clearUndo = useAppStore((state) => state.clearUndo);
  const hapticsEnabled = useAppStore((state) => state.settings.hapticsEnabled);
  const theme = useAccentTheme();
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!undoEntry) return;
    const timer = setTimeout(() => {
      clearUndo();
    }, AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [undoEntry, clearUndo]);

  if (!undoEntry) return null;

  const handleUndo = () => {
    if (hapticsEnabled) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    undoLastAction();
  };

  return (
    <Animated.View
      entering={FadeInDown.duration(180)}
      exiting={FadeOutDown.duration(160)}
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: insets.bottom + 76,
        zIndex: 60,
        alignItems: 'center',
      }}
    >
      <AdaptiveGlass
        style={{
          width: '100%',
          maxWidth: 460,
          borderRadius: 20,
          paddingVertical: 12,
          paddingHorizontal: 14,
          borderWidth: 1,
          borderColor: isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(0, 0, 0, 0.1)',
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: isDark ? 0.35 : 0.12,
          shadowRadius: 16,
          elevation: 8,
        }}
      >
        <Text
          className="flex-1 text-xs font-bold text-on-surface"
          numberOfLines={1}
          accessibilityLiveRegion="polite"
        >
          {undoEntry.label}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Undo: ${undoEntry.label}`}
          onPress={handleUndo}
          className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full active:opacity-80"
          style={{ backgroundColor: theme.primary }}
        >
          <RotateCcw size={12} color={theme.onPrimary} />
          <Text
            className="text-xs font-black uppercase tracking-wider"
            style={{ color: theme.onPrimary }}
          >
            Undo
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss undo notification"
          onPress={clearUndo}
          className="p-1.5 rounded-full active:opacity-70"
        >
          <X size={14} color={isDark ? '#cbd5e1' : '#475569'} />
        </Pressable>
      </AdaptiveGlass>
    </Animated.View>
  );
}
