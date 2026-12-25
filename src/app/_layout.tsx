import '../lib/polyfills';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Tabs } from 'expo-router';
import { View, Platform } from 'react-native';
import { useColorScheme } from '../hooks/use-color-scheme';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { firebaseAuth } from '../lib/firebase';
import { useFirebaseSync } from '../hooks/useFirebaseSync';
import { useIntegrationSync } from '../hooks/useIntegrationSync';
import { useCalendarGraduation } from '../hooks/useCalendarGraduation';
import { useDailyRollover } from '../hooks/useDailyRollover';
import { PrivacyScreen } from '../components/PrivacyScreen';
import { AppErrorBoundary } from '../components/AppErrorBoundary';
import { UndoToast } from '../components/UndoToast';
import { initRevenueCat, syncRevenueCatUser } from '../lib/purchases';
import { vars } from 'nativewind';
import '../../global.css';

import { List, GitPullRequest, LayoutDashboard, Settings, TrendingUp, CalendarDays, Layers } from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import { useAppStore } from '../store';
import { useAccentTheme } from '../hooks/useAccentTheme';
import OnboardingPage from './onboarding';
import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import { FeedbackPrompt } from '../components/FeedbackPrompt';
import { reconcileDailyNotifications } from '../lib/dailyNotifications';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

const CustomDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#111315',
    card: '#191C1F',
    text: '#F5EFE6',
    border: '#34383C',
    notification: '#B61722',
  },
};

const CustomDefaultTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#F6F2EA',
    card: '#FFFDF8',
    text: '#201D1A',
    border: '#D8D0C5',
    notification: '#B61722',
  },
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const hasHydrated = useAppStore(state => state._hasHydrated);
  const setUser = useAppStore(state => state.setUser);
  const hasSeenOnboarding = useAppStore(state => state.settings.hasSeenOnboarding);
  const theme = useAccentTheme();
  const dailyNotificationsEnabled = useAppStore(state => state.settings.dailyNotificationsEnabled);

  // Initialize the background Sync Engines
  useFirebaseSync();
  useIntegrationSync();
  useCalendarGraduation();
  useDailyRollover();

  // Synchronize Firebase Auth state natively with Zustand Memory
  useEffect(() => {
    const subscriber = firebaseAuth.onAuthStateChanged((firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
        });
        void syncRevenueCatUser(firebaseUser.uid);
      } else {
        setUser(null);
        void syncRevenueCatUser(null);
      }
    });
    return subscriber;
  }, []);

  // Synchronize document.documentElement class list and dynamic accent CSS vars on Web
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const root = document.documentElement;
      if (colorScheme === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
      root.style.setProperty('--color-primary', theme.primary);
      root.style.setProperty('--color-on-primary', theme.onPrimary);
      root.style.setProperty('--color-secondary', theme.secondary);
      root.style.setProperty('--color-on-secondary', theme.onSecondary);
      root.style.setProperty('--color-tertiary', theme.tertiary);
      root.style.setProperty('--color-on-tertiary', theme.onTertiary);
    }
  }, [colorScheme, theme.primary, theme.onPrimary, theme.secondary, theme.onSecondary, theme.tertiary, theme.onTertiary]);

  const dynamicThemeVars =
    Platform.OS !== 'web' && typeof vars === 'function'
      ? vars({
          '--color-primary': theme.primary,
          '--color-on-primary': theme.onPrimary,
          '--color-secondary': theme.secondary,
          '--color-on-secondary': theme.onSecondary,
          '--color-tertiary': theme.tertiary,
          '--color-on-tertiary': theme.onTertiary,
        })
      : undefined;

  useEffect(() => {
    async function configureRevenueCat() {
      await initRevenueCat();
    }

    if (hasHydrated) {
      configureRevenueCat();
    }
  }, [hasHydrated]);

  useEffect(() => {
    if (!hasHydrated) return;
    void reconcileDailyNotifications(dailyNotificationsEnabled).catch(error => {
      if (__DEV__) console.warn('Could not reconcile daily reminders:', error);
    });
  }, [dailyNotificationsEnabled, hasHydrated]);

  if (!hasHydrated) {
    return <View style={{ flex: 1, backgroundColor: colorScheme === 'dark' ? '#111315' : '#F6F2EA' }} />;
  }

  if (!hasSeenOnboarding) {
    return (
      <AppErrorBoundary>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <SafeAreaProvider initialMetrics={initialWindowMetrics}>
            <PrivacyScreen>
              <View
                className={colorScheme === 'dark' ? 'dark flex-1' : 'flex-1'}
                style={dynamicThemeVars}
              >
                <OnboardingPage />
              </View>
            </PrivacyScreen>
          </SafeAreaProvider>
        </GestureHandlerRootView>
      </AppErrorBoundary>
    );
  }
  
  return (
    <AppErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider initialMetrics={initialWindowMetrics}>
          <PrivacyScreen>
            <View
              className={colorScheme === 'dark' ? 'dark flex-1' : 'flex-1'}
              style={dynamicThemeVars}
            >
              <ThemeProvider value={colorScheme === 'dark' ? CustomDarkTheme : CustomDefaultTheme}>
              <Tabs screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: theme.primary,
          tabBarInactiveTintColor: colorScheme === 'dark' ? '#94A3B8' : '#64748B',
          tabBarBackground: () => (
            <BlurView
              tint="systemMaterial"
              intensity={85}
              style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
            />
          ),
          tabBarStyle: {
            position: 'absolute',
            backgroundColor: 'transparent',
            borderTopColor: colorScheme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)',
            elevation: 0,
            borderTopWidth: 0.5,
          }
        }}>
          <Tabs.Screen 
            name="index" 
            options={{
              title: 'Today',
              tabBarIcon: ({ color }) => <LayoutDashboard color={color} />
            }} 
          />
          <Tabs.Screen 
            name="calendar" 
            options={{
              title: 'Calendar',
              tabBarIcon: ({ color }) => <CalendarDays color={color} />
            }} 
          />
          <Tabs.Screen 
            name="sprint" 
            options={{
              title: 'Sprint',
              tabBarIcon: ({ color }) => <Layers color={color} />
            }} 
          />
          <Tabs.Screen 
            name="backlog" 
            options={{
              title: 'Backlog',
              tabBarIcon: ({ color }) => <List color={color} />
            }} 
          />
          <Tabs.Screen 
            name="triage" 
            options={{
              title: 'Triage',
              tabBarIcon: ({ color }) => <GitPullRequest color={color} />
            }} 
          />
          <Tabs.Screen 
            name="zen" 
            options={{
              href: null, // Hides it from the tab bar
              headerShown: false,
              tabBarStyle: { display: 'none' }
            }} 
          />
          <Tabs.Screen 
            name="archive" 
            options={{
              href: null, // Hides it from the tab bar
              headerShown: false,
              tabBarStyle: { display: 'none' }
            }} 
          />
          <Tabs.Screen 
            name="onboarding" 
            options={{
              href: null, // Hides it from the tab bar
              headerShown: false,
              tabBarStyle: { display: 'none' }
            }} 
          />
          <Tabs.Screen 
            name="paywall" 
            options={{
              href: null, // Hides it from the tab bar
              headerShown: false,
              tabBarStyle: { display: 'none' }
            }} 
          />
          <Tabs.Screen 
            name="auth" 
            options={{
              href: null, // Hides it from the tab bar
              headerShown: false,
              tabBarStyle: { display: 'none' }
            }} 
          />
          <Tabs.Screen 
            name="analytics" 
            options={{
              title: 'Analytics',
              tabBarIcon: ({ color }) => <TrendingUp color={color} />
            }} 
          />
          <Tabs.Screen 
            name="explore" 
            options={{
              title: 'Settings',
              tabBarIcon: ({ color }) => <Settings color={color} />
            }} 
          />
          </Tabs>
          <FeedbackPrompt />
          <UndoToast />
        </ThemeProvider>
        </View>
      </PrivacyScreen>
    </SafeAreaProvider>
    </GestureHandlerRootView>
    </AppErrorBoundary>
  );
}
