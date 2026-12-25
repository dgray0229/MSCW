import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, KeyboardAvoidingView, Platform, ScrollView, useWindowDimensions } from 'react-native';
import { useColorScheme } from '../hooks/use-color-scheme';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '../store';
import { SafeScreen } from '../components/SafeScreen';
import { ChevronRight, ArrowRight, X, ShieldCheck, Flame, GitPullRequest, Palette } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAccentTheme, ACCENT_THEMES, AccentTheme } from '../hooks/useAccentTheme';
import { BRAND, LITHE_LOOP } from '../constants/brand';

export default function OnboardingPage() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = useAccentTheme();
  const { width } = useWindowDimensions();
  const slideStyle = { width: Math.min(384, Math.max(260, width - 64)) };
  
  const [step, setStep] = useState(0);
  const [capacity, setCapacity] = useState(8);
  const [firstTask, setFirstTask] = useState('');
  const [hasAcceptedTerms, setHasAcceptedTerms] = useState(false);
  
  const settings = useAppStore(state => state.settings);
  const updateSettings = useAppStore(state => state.updateSettings);
  const addTask = useAppStore(state => state.addTask);

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStep(prev => Math.min(4, prev + 1));
  };

  const handleSkip = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    updateSettings({ hasSeenOnboarding: true });
  };

  const handleFinish = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateSettings({ hasSeenOnboarding: true, dailyCapacity: capacity });
    if (firstTask.trim().length > 0) {
      addTask({
        title: firstTask.trim(),
        points: null,
        priority: 'must',
        status: 'today',
      });
    }
  };

  return (
    <SafeScreen className="flex-1 bg-background relative" scrollable={false}>
      <View
        testID="onboarding-safe-actions"
        className="flex-row items-center justify-between z-10 pb-2"
      >
        <Pressable 
          accessibilityRole="button"
          accessibilityLabel="Sign In"
          accessibilityHint="Go to cloud synchronization screen"
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push('/auth' as any);
          }}
          className="flex-row items-center gap-1.5 px-4 py-2 rounded-full border focus-visible:ring-2 focus-visible:outline-none"
          style={{ backgroundColor: theme.primary + '15', borderColor: theme.primary + '30' }}
        >
          <Text className="font-black text-sm uppercase tracking-wider" style={{ color: theme.primary }}>Sign In</Text>
        </Pressable>
        <Pressable 
          accessibilityRole="button"
          accessibilityLabel="Skip Onboarding"
          accessibilityHint="Skip setup and go directly to today's board"
          onPress={handleSkip}
          className="flex-row items-center gap-1 bg-surface-container-high px-4 py-2 rounded-full border border-outline-variant focus-visible:ring-2 focus-visible:outline-none"
        >
          <Text className="text-on-surface font-bold text-sm">Skip</Text>
          <X size={16} color={isDark ? '#cbd5e1' : '#475569'} />
        </Pressable>
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        className="flex-1"
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <View className="flex-1 items-center justify-center px-6 py-4">
            
            {/* Slide 0: Core Philosophy */}
            {step === 0 && (
              <View className="items-center" style={slideStyle}>
                <View className="w-24 h-24 rounded-full items-center justify-center mb-8" style={{ backgroundColor: theme.primary + '15' }}>
                  <ShieldCheck size={48} color={theme.primary} />
                </View>
                <Text className="text-xs font-black uppercase tracking-[3px] mb-3" style={{ color: theme.primary }}>{BRAND.name}</Text>
                <Text className="text-4xl font-black text-on-surface text-center mb-4 tracking-tight">The Lithe Loop</Text>
                <Text className="text-lg text-on-surface-variant text-center mb-10 leading-relaxed font-semibold">
                  {BRAND.tagline} Capture, weigh, cut, commit, focus, and review your way to a realistic day.
                </Text>
                <Text className="text-xs text-on-surface-variant text-center uppercase tracking-widest font-bold">
                  {LITHE_LOOP.map((loopStep) => loopStep.label).join('  ·  ')}
                </Text>
              </View>
            )}

            {/* Slide 1: Fibonacci Estimation */}
            {step === 1 && (
              <View className="items-center" style={slideStyle}>
                <View className="w-24 h-24 rounded-full items-center justify-center mb-8" style={{ backgroundColor: theme.primary + '15' }}>
                  <Flame size={48} color={theme.primary} />
                </View>
                <Text className="text-4xl font-black text-on-surface text-center mb-4 tracking-tight">Weigh the Work</Text>
                <Text className="text-lg text-on-surface-variant text-center mb-10 leading-relaxed font-semibold">
                  Compare effort before you commit. Simple Fibonacci points—1, 2, 3, 5, or 8—help every must fit your daily capacity.
                </Text>
              </View>
            )}

            {/* Slide 2: MoSCoW Prioritization */}
            {step === 2 && (
              <View className="items-center" style={slideStyle}>
                <View className="w-24 h-24 rounded-full items-center justify-center mb-8" style={{ backgroundColor: theme.primary + '15' }}>
                  <GitPullRequest size={48} color={theme.primary} />
                </View>
                <Text className="text-4xl font-black text-on-surface text-center mb-4 tracking-tight">Make the Cut</Text>
                <Text className="text-lg text-on-surface-variant text-center mb-10 leading-relaxed font-semibold">
                  {"Choose work by impact. Musts earn today; Shoulds and Coulds stay flexible; anything else can leave the day without guilt."}
                </Text>
              </View>
            )}

            {/* Slide 3: Theme Personalization */}
            {step === 3 && (
              <View className="items-center" style={slideStyle}>
                <View className="w-24 h-24 rounded-full items-center justify-center mb-8" style={{ backgroundColor: theme.primary + '15' }}>
                  <Palette size={48} color={theme.primary} />
                </View>
                <Text className="text-4xl font-black text-on-surface text-center mb-4 tracking-tight">Accent Theme</Text>
                <Text className="text-lg text-on-surface-variant text-center mb-8 leading-relaxed font-semibold">
                  Choose a style that matches your style. This accent color themes navigation highlights, buttons, and focus modes.
                </Text>
                
                <View className="w-full flex-row flex-wrap gap-3 justify-center mb-6">
                  {Object.entries(ACCENT_THEMES).map(([key, config]) => {
                    const themeKey = key as AccentTheme;
                    const isSelected = settings.accentTheme === themeKey || (!settings.accentTheme && themeKey === 'crimson');
                    const dotColor = isDark ? config.dark.primary : config.light.primary;
                    
                    return (
                      <Pressable
                        key={themeKey}
                        accessibilityRole="button"
                        accessibilityLabel={`Select ${config.name} Theme`}
                        accessibilityState={{ selected: isSelected }}
                        onPress={() => {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                          updateSettings({ accentTheme: themeKey });
                        }}
                        className={`p-3.5 rounded-2xl border-2 flex-col justify-between items-center w-[45%] active:opacity-90 ${
                          isSelected 
                            ? 'bg-surface-container shadow-sm' 
                            : 'border-outline-variant bg-surface-container-low'
                        }`}
                        style={isSelected ? { borderColor: dotColor } : { borderColor: 'transparent' }}
                      >
                        <View style={{ backgroundColor: dotColor }} className="w-5 h-5 rounded-full mb-2" />
                        <Text style={isSelected ? { color: dotColor } : undefined} className={`font-black text-xs text-center ${isSelected ? '' : 'text-on-surface'}`}>
                          {config.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}

            {/* Slide 4: Setup */}
            {step === 4 && (
              <View className="items-center" style={slideStyle}>
                <Text className="text-3xl font-black text-on-surface text-center mb-3 tracking-tight">Set Your Daily Capacity</Text>
                <Text className="text-sm text-on-surface-variant text-center mb-8">Commit only what fits. You can recalibrate this anytime.</Text>
                
                <View className="w-full bg-surface-container-lowest p-6 rounded-3xl border border-outline-variant shadow-sm mb-6">
                  <Text className="font-bold text-on-surface mb-2">Daily Point Limit</Text>
                  <View className="flex-row items-center gap-4">
                    <Pressable 
                      accessibilityRole="button"
                      accessibilityLabel="Decrease capacity limit"
                      onPress={() => { Haptics.selectionAsync(); setCapacity(Math.max(1, capacity - 1)); }}
                      className="w-12 h-12 bg-surface-container-high rounded-full items-center justify-center active:opacity-75 focus-visible:ring-2 focus-visible:outline-none"
                    >
                      <Text className="text-2xl text-on-surface font-black">-</Text>
                    </Pressable>
                    <Text className="text-3xl font-black flex-1 text-center" style={{ color: theme.primary }}>{capacity}</Text>
                    <Pressable 
                      accessibilityRole="button"
                      accessibilityLabel="Increase capacity limit"
                      onPress={() => { Haptics.selectionAsync(); setCapacity(Math.min(40, capacity + 1)); }}
                      className="w-12 h-12 bg-surface-container-high rounded-full items-center justify-center active:opacity-75 focus-visible:ring-2 focus-visible:outline-none"
                    >
                      <Text className="text-2xl text-on-surface font-black">+</Text>
                    </Pressable>
                  </View>
                </View>

                <View className="w-full bg-surface-container-lowest p-6 rounded-3xl border border-outline-variant shadow-sm mb-10">
                  <Text className="font-bold text-on-surface mb-2">{"Your First \"Must-Have\""}</Text>
                  <TextInput
                    accessibilityLabel="First Must-Have Task Name Input"
                    accessibilityHint="Enter the name of your first must-have task"
                    className="bg-background text-on-surface text-lg px-4 py-3 rounded-xl border border-outline-variant focus-visible:ring-2 focus-visible:outline-none"
                    placeholder="E.g., Finalize project roadmap"
                    placeholderTextColor={isDark ? '#94A3B8' : '#64748B'}
                    value={firstTask}
                    onChangeText={setFirstTask}
                    onSubmitEditing={hasAcceptedTerms ? handleFinish : undefined}
                  />
                </View>

                <Pressable 
                  accessibilityRole="checkbox"
                  accessibilityLabel="Accept Terms of Service and Privacy Policy"
                  accessibilityState={{ checked: hasAcceptedTerms }}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setHasAcceptedTerms(!hasAcceptedTerms);
                  }}
                  className="flex-row items-center justify-center gap-3 w-full mb-8 px-4"
                >
                  <View 
                    className="w-6 h-6 rounded border items-center justify-center"
                    style={hasAcceptedTerms ? { backgroundColor: theme.primary, borderColor: theme.primary } : { backgroundColor: 'transparent', borderColor: isDark ? '#475569' : '#cbd5e1' }}
                  >
                    {hasAcceptedTerms && <ShieldCheck size={14} color="white" />}
                  </View>
                  <Text className="text-xs text-on-surface-variant flex-1 flex-wrap font-semibold leading-relaxed">
                    I accept the <Text className="font-bold underline" style={{ color: theme.primary }}>Terms of Service</Text> and <Text className="font-bold underline" style={{ color: theme.primary }}>Privacy Policy</Text>.
                  </Text>
                </Pressable>
              </View>
            )}

            {/* Pagination & Next */}
            <View className="flex-row items-center justify-between mt-6" style={slideStyle}>
              <View className="flex-row gap-2">
                {[0, 1, 2, 3, 4].map(i => (
                  <View 
                    key={i} 
                    className="h-2 rounded-full transition-all"
                    style={{
                      width: i === step ? 24 : 8,
                      backgroundColor: i === step ? theme.primary : (isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.08)')
                    }}
                  />
                ))}
              </View>

              {step < 4 ? (
                <Pressable 
                  accessibilityRole="button"
                  accessibilityLabel="Go to next slide"
                  onPress={handleNext}
                  className="px-6 py-4 rounded-full flex-row items-center gap-2 active:opacity-80 focus-visible:ring-4 focus-visible:outline-none"
                  style={{ backgroundColor: theme.primary }}
                >
                  <Text className="text-on-primary font-black uppercase tracking-wider text-sm">Next</Text>
                  <ChevronRight size={18} color="#ffffff" />
                </Pressable>
              ) : (
                <Pressable 
                  accessibilityRole="button"
                  accessibilityLabel="Finish onboarding and launch app"
                  onPress={hasAcceptedTerms ? handleFinish : undefined}
                  className="px-6 py-4 rounded-full flex-row items-center gap-2 focus-visible:ring-4 focus-visible:outline-none"
                  style={hasAcceptedTerms ? { backgroundColor: theme.primary } : { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)' }}
                >
                  <Text 
                    className="font-black uppercase tracking-wider text-sm"
                    style={hasAcceptedTerms ? { color: '#ffffff' } : { color: isDark ? '#64748b' : '#94a3b8' }}
                  >
                    Launch
                  </Text>
                  <ArrowRight size={18} color={hasAcceptedTerms ? '#ffffff' : (isDark ? '#64748b' : '#94a3b8')} />
                </Pressable>
              )}
            </View>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeScreen>
  );
}
