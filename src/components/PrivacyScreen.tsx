import React, { useEffect, useState, useRef, useCallback } from 'react';
import { View, Text, Pressable, AppState, AppStateStatus, Platform } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { Lock } from 'lucide-react-native';
import { useAppStore } from '../store';
import { useAccentTheme } from '../hooks/useAccentTheme';
import { BRAND } from '../constants/brand';

export function PrivacyScreen({ children }: { children: React.ReactNode }) {
  const biometricsEnabled = useAppStore((state) => state.settings.biometricsEnabled);
  const gracePeriod = useAppStore((state) => state.settings.biometricGracePeriod) || 0;
  const theme = useAccentTheme();

  const shouldEnforceLock = Boolean(biometricsEnabled && Platform.OS !== 'web');

  const [isAuthenticated, setIsAuthenticated] = useState(!shouldEnforceLock);
  const [isObscured, setIsObscured] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const backgroundTimeRef = useRef<number | null>(null);
  const isPromptingRef = useRef(false);

  const authenticate = useCallback(async () => {
    if (Platform.OS === 'web' || isPromptingRef.current) return;
    isPromptingRef.current = true;
    setAuthError(null);
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: `Unlock ${BRAND.name}`,
        fallbackLabel: 'Use Passcode',
      });
      if (result.success) {
        setIsAuthenticated(true);
        setIsObscured(false);
      } else {
        setIsAuthenticated(false);
        setAuthError('Authentication was canceled or did not match. Tap below to try again.');
      }
    } catch {
      setIsAuthenticated(false);
      setAuthError('Biometric authentication is unavailable right now. Please try again.');
    } finally {
      isPromptingRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (!shouldEnforceLock) {
      setIsAuthenticated(true);
      setIsObscured(false);
      setAuthError(null);
      return;
    }

    if (!isAuthenticated) {
      void authenticate();
    }

    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'background' || nextAppState === 'inactive') {
        setIsObscured(true);
        if (backgroundTimeRef.current === null) {
          backgroundTimeRef.current = Date.now();
        }
      } else if (nextAppState === 'active') {
        const timeSpentBackground = backgroundTimeRef.current
          ? (Date.now() - backgroundTimeRef.current) / 1000
          : Infinity;

        backgroundTimeRef.current = null;

        if (timeSpentBackground > gracePeriod) {
          setIsAuthenticated(false);
          setIsObscured(false);
          void authenticate();
        } else {
          setIsAuthenticated(true);
          setIsObscured(false);
        }
      }
    });

    return () => {
      subscription.remove();
    };
  }, [shouldEnforceLock, gracePeriod, authenticate]);

  if (shouldEnforceLock && (isObscured || !isAuthenticated)) {
    return (
      <View className="flex-1 bg-background items-center justify-center p-8">
        <View
          className="p-6 rounded-full border"
          style={{
            backgroundColor: `${theme.primary}1a`,
            borderColor: `${theme.primary}33`,
          }}
        >
          <Lock size={48} color={theme.primary} />
        </View>
        <Text className="text-3xl font-black text-on-surface mt-6 mb-2">
          {isObscured ? BRAND.name : 'Locked'}
        </Text>
        <Text className="text-on-surface-variant text-center mb-6 max-w-xs font-semibold leading-relaxed">
          {isObscured
            ? 'Your workspace is hidden while the app is inactive.'
            : `${BRAND.name} requires biometric authentication to protect your private goals and tasks.`}
        </Text>
        {!isObscured && authError ? (
          <Text className="text-xs font-bold text-center mb-6 max-w-xs" style={{ color: theme.primary }}>
            {authError}
          </Text>
        ) : null}
        {!isObscured ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Unlock ${BRAND.name}`}
            onPress={() => {
              void authenticate();
            }}
            className="px-8 py-4 rounded-full shadow-md active:opacity-80"
            style={{ backgroundColor: theme.primary }}
          >
            <Text
              className="font-black uppercase tracking-widest text-sm"
              style={{ color: theme.onPrimary }}
            >
              Unlock App
            </Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  return <>{children}</>;
}
