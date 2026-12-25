import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppStore } from '../store';
import { useColorScheme } from '../hooks/use-color-scheme';
import { useAccentTheme } from '../hooks/useAccentTheme';
import { AdaptiveGlass } from './ui/AdaptiveGlass';
import { SafeScreen } from './SafeScreen';
import { LogIn, Sparkles, CheckCircle2, Lock } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

interface AuthGateProps {
  children: React.ReactNode;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  isPremiumOnly?: boolean;
}

export function AuthGate({ children, title, description, icon: Icon, isPremiumOnly = false }: AuthGateProps) {
  const router = useRouter();
  const settings = useAppStore(state => state.settings);
  const colorScheme = useColorScheme();
  const theme = useAccentTheme();
  const isDark = colorScheme === 'dark';

  const isAuthenticated = !!settings.user;
  const isPremium = settings.isPremium;

  const handleSignInPress = () => {
    if (settings.hapticsEnabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.push('/auth' as any);
  };

  const handlePremiumPress = () => {
    if (settings.hapticsEnabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.push('/paywall' as any);
  };

  // Case 1: Requires Auth, and user is not authenticated
  if (!isAuthenticated) {
    return (
      <SafeScreen className="flex-1" scrollable={true}>
        <View className="flex-1 justify-center items-center py-12 px-4 max-w-md mx-auto w-full">
          <AdaptiveGlass className="w-full p-6 rounded-[32px] border border-outline-variant shadow-xl items-center gap-6">
            <View className="bg-primary/10 p-5 rounded-full border border-primary/20">
              <Icon size={40} color={theme.primary} />
            </View>

            <View className="items-center text-center gap-2">
              <Text className="text-2xl font-black text-on-surface text-center tracking-tight">
                {title}
              </Text>
              <Text className="text-sm text-on-surface-variant text-center leading-relaxed">
                {description}
              </Text>
            </View>

            <View className="w-full h-[1px] bg-slate-200/30 dark:bg-slate-800/30" />

            {/* Cloud Sync Benefit Checklist */}
            <View className="w-full gap-3">
              <View className="flex-row gap-3 items-start">
                <CheckCircle2 size={16} color={theme.primary} className="mt-0.5" />
                <Text className="text-xs font-semibold text-on-surface-variant leading-normal flex-1">
                  Keep your sprint data backed up in real-time.
                </Text>
              </View>
              <View className="flex-row gap-3 items-start">
                <CheckCircle2 size={16} color={theme.primary} className="mt-0.5" />
                <Text className="text-xs font-semibold text-on-surface-variant leading-normal flex-1">
                  Synchronize seamlessly between your phone, tablet, and web.
                </Text>
              </View>
              <View className="flex-row gap-3 items-start">
                <CheckCircle2 size={16} color={theme.primary} className="mt-0.5" />
                <Text className="text-xs font-semibold text-on-surface-variant leading-normal flex-1">
                  Secure your personal constraints and task velocity reports.
                </Text>
              </View>
            </View>

            <Pressable
              onPress={handleSignInPress}
              className="bg-primary py-4 rounded-xl items-center justify-center flex-row gap-2 active:opacity-90 shadow-md w-full"
              style={{ backgroundColor: theme.primary }}
            >
              <LogIn size={16} color="#ffffff" />
              <Text className="text-on-primary font-black uppercase tracking-wider text-sm">
                Sign In to Unlock
              </Text>
            </Pressable>
          </AdaptiveGlass>
        </View>
      </SafeScreen>
    );
  }

  // Case 2: Authenticated, but requires Premium and user is not premium
  if (isPremiumOnly && !isPremium) {
    return (
      <SafeScreen className="flex-1" scrollable={true}>
        <View className="flex-1 justify-center items-center py-12 px-4 max-w-md mx-auto w-full">
          <AdaptiveGlass className="w-full p-6 rounded-[32px] border border-outline-variant shadow-xl items-center gap-6">
            <View className="bg-amber-500/15 p-5 rounded-full border border-amber-500/30">
              <Lock size={40} color="#f59e0b" />
            </View>

            <View className="items-center text-center gap-2">
              <Text className="text-2xl font-black text-on-surface text-center tracking-tight">
                Premium Feature
              </Text>
              <Text className="text-sm text-on-surface-variant text-center leading-relaxed">
                This section contains advanced tools and history reports reserved for Lithe Pro members.
              </Text>
            </View>

            <View className="w-full h-[1px] bg-slate-200/30 dark:bg-slate-800/30" />

            {/* Premium Benefits checklist */}
            <View className="w-full gap-3">
              <View className="flex-row gap-3 items-start">
                <Sparkles size={16} color="#f59e0b" className="mt-0.5" />
                <Text className="text-xs font-semibold text-on-surface-variant leading-normal flex-1">
                  Access comprehensive historical task archives.
                </Text>
              </View>
              <View className="flex-row gap-3 items-start">
                <Sparkles size={16} color="#f59e0b" className="mt-0.5" />
                <Text className="text-xs font-semibold text-on-surface-variant leading-normal flex-1">
                  Integrate calendars and import events.
                </Text>
              </View>
              <View className="flex-row gap-3 items-start">
                <Sparkles size={16} color="#f59e0b" className="mt-0.5" />
                <Text className="text-xs font-semibold text-on-surface-variant leading-normal flex-1">
                  Connect third-party task suites (Google/Apple).
                </Text>
              </View>
            </View>

            <Pressable
              onPress={handlePremiumPress}
              className="bg-amber-500 py-4 rounded-xl items-center justify-center flex-row gap-2 active:opacity-90 shadow-md w-full"
            >
              <Sparkles size={16} color="#ffffff" />
              <Text className="text-white font-black uppercase tracking-wider text-sm">
                Upgrade to Premium
              </Text>
            </Pressable>
          </AdaptiveGlass>
        </View>
      </SafeScreen>
    );
  }

  // Case 3: Fully authorized
  return <>{children}</>;
}
