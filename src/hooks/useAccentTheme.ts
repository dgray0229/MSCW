import { useColorScheme } from './use-color-scheme';
import { useAppStore } from '../store';

export type AccentTheme = 'crimson' | 'forest' | 'cosmic' | 'amber';

export interface ThemeColors {
  theme: AccentTheme;
  primary: string;
  onPrimary: string;
  secondary: string;
  onSecondary: string;
  tertiary: string;
  onTertiary: string;
  bgPrimary: string;
  textPrimary: string;
  borderPrimary: string;
  tint: string;
  primaryContainer: string;
  primaryBgOpacity: string;
}

interface PaletteSet {
  primary: string;
  onPrimary: string;
  secondary: string;
  onSecondary: string;
  tertiary: string;
  onTertiary: string;
}

export const ACCENT_THEMES: Record<AccentTheme, {
  name: string;
  light: PaletteSet;
  dark: PaletteSet;
  bgPrimary: string;
  textPrimary: string;
  borderPrimary: string;
  tint: string;
  primaryContainer: string;
  primaryBgOpacity: string;
}> = {
  crimson: {
    name: 'Crimson Rose',
    light: {
      primary: '#b61722',
      onPrimary: '#ffffff',
      secondary: '#804e00',
      onSecondary: '#ffffff',
      tertiary: '#00685f',
      onTertiary: '#ffffff',
    },
    dark: {
      primary: '#ffb4a9',
      onPrimary: '#69000b',
      secondary: '#ffb86f',
      onSecondary: '#472a00',
      tertiary: '#51dbc9',
      onTertiary: '#003732',
    },
    bgPrimary: 'bg-primary',
    textPrimary: 'text-primary',
    borderPrimary: 'border-primary',
    tint: 'bg-red-500/[0.08] dark:bg-red-950/20',
    primaryContainer: 'bg-red-500/[0.08] dark:bg-red-950/20 border-red-500/20 dark:border-red-950/30',
    primaryBgOpacity: 'bg-red-500/5 dark:bg-red-950/10',
  },
  forest: {
    name: 'Forest Zen',
    light: {
      primary: '#00685f',
      onPrimary: '#ffffff',
      secondary: '#804e00',
      onSecondary: '#ffffff',
      tertiary: '#b61722',
      onTertiary: '#ffffff',
    },
    dark: {
      primary: '#51dbc9',
      onPrimary: '#003732',
      secondary: '#ffb86f',
      onSecondary: '#472a00',
      tertiary: '#ffb4a9',
      onTertiary: '#69000b',
    },
    bgPrimary: 'bg-[#00685f] dark:bg-[#51dbc9]',
    textPrimary: 'text-[#00685f] dark:text-[#51dbc9]',
    borderPrimary: 'border-[#00685f] dark:border-[#51dbc9]',
    tint: 'bg-teal-500/[0.08] dark:bg-teal-950/20',
    primaryContainer: 'bg-teal-500/[0.08] dark:bg-teal-950/20 border-teal-500/20 dark:border-teal-950/30',
    primaryBgOpacity: 'bg-teal-500/5 dark:bg-teal-950/10',
  },
  cosmic: {
    name: 'Cosmic Indigo',
    light: {
      primary: '#6d28d9',
      onPrimary: '#ffffff',
      secondary: '#0369a1',
      onSecondary: '#ffffff',
      tertiary: '#be123c',
      onTertiary: '#ffffff',
    },
    dark: {
      primary: '#c084fc',
      onPrimary: '#3b0764',
      secondary: '#7dd3fc',
      onSecondary: '#082f49',
      tertiary: '#fda4af',
      onTertiary: '#4c0519',
    },
    bgPrimary: 'bg-[#6d28d9] dark:bg-[#c084fc]',
    textPrimary: 'text-[#6d28d9] dark:text-[#c084fc]',
    borderPrimary: 'border-[#6d28d9] dark:border-[#c084fc]',
    tint: 'bg-violet-500/[0.08] dark:bg-violet-950/20',
    primaryContainer: 'bg-violet-500/[0.08] dark:bg-violet-950/20 border-violet-500/20 dark:border-violet-950/30',
    primaryBgOpacity: 'bg-violet-500/5 dark:bg-violet-950/10',
  },
  amber: {
    name: 'Amber Gold',
    light: {
      primary: '#b45309',
      onPrimary: '#ffffff',
      secondary: '#047857',
      onSecondary: '#ffffff',
      tertiary: '#1d4ed8',
      onTertiary: '#ffffff',
    },
    dark: {
      primary: '#fbbf24',
      onPrimary: '#451a03',
      secondary: '#34d399',
      onSecondary: '#022c22',
      tertiary: '#60a5fa',
      onTertiary: '#172554',
    },
    bgPrimary: 'bg-[#b45309] dark:bg-[#fbbf24]',
    textPrimary: 'text-[#b45309] dark:text-[#fbbf24]',
    borderPrimary: 'border-[#b45309] dark:border-[#fbbf24]',
    tint: 'bg-amber-500/[0.08] dark:bg-amber-950/20',
    primaryContainer: 'bg-amber-500/[0.08] dark:bg-amber-950/20 border-amber-500/20 dark:border-amber-950/30',
    primaryBgOpacity: 'bg-amber-500/5 dark:bg-amber-950/10',
  },
};

export function useAccentTheme(): ThemeColors {
  const colorScheme = useColorScheme();
  const accentTheme = useAppStore((state) => state.settings.accentTheme) || 'crimson';
  const isDark = colorScheme === 'dark';

  const themeConfig = ACCENT_THEMES[accentTheme] || ACCENT_THEMES.crimson;
  const activeColors = isDark ? themeConfig.dark : themeConfig.light;

  return {
    theme: accentTheme,
    primary: activeColors.primary,
    onPrimary: activeColors.onPrimary,
    secondary: activeColors.secondary,
    onSecondary: activeColors.onSecondary,
    tertiary: activeColors.tertiary,
    onTertiary: activeColors.onTertiary,
    bgPrimary: themeConfig.bgPrimary,
    textPrimary: themeConfig.textPrimary,
    borderPrimary: themeConfig.borderPrimary,
    tint: themeConfig.tint,
    primaryContainer: themeConfig.primaryContainer,
    primaryBgOpacity: themeConfig.primaryBgOpacity,
  };
}
