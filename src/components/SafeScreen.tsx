import React from 'react';
import { View, ScrollView, ViewStyle, useWindowDimensions, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AmbientBackground } from './ui/AmbientBackground';

interface SafeScreenProps {
  children: React.ReactNode;
  className?: string;
  style?: ViewStyle;
  scrollable?: boolean;
}

export function SafeScreen({ children, className = 'flex-1 bg-transparent', style, scrollable = true }: SafeScreenProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const horizontalPadding = width >= 1200 ? 32 : width >= 768 ? 24 : 16;
  
  // We apply padding top and padding bottom dynamically based on safe area insets.
  // We leave some baseline padding if the inset is 0 (e.g. on web or standard screens).
  const containerStyle: ViewStyle = {
    paddingTop: insets.top || 16,
    paddingBottom: insets.bottom || 16,
    paddingLeft: Math.max(insets.left, horizontalPadding),
    paddingRight: Math.max(insets.right, horizontalPadding),
    // React Native Web sizes padded views as content-box; account for that here so
    // full-width screens never extend beyond the browser viewport.
    width: Platform.OS === 'web'
      ? Math.max(0, Math.min(width, 1720) - (horizontalPadding * 2))
      : '100%',
    maxWidth: 1720,
    alignSelf: 'center',
    boxSizing: 'border-box',
    ...style,
  };

  // Convert solid background colors to transparent to let the dynamic orbs refract
  const transparentClassName = className.includes('bg-background')
    ? className.replace('bg-background', 'bg-transparent')
    : className;

  const content = scrollable ? (
    <ScrollView 
      className={transparentClassName} 
      contentContainerStyle={containerStyle}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View className={transparentClassName} style={containerStyle}>
      {children}
    </View>
  );

  return (
    <AmbientBackground>
      {content}
    </AmbientBackground>
  );
}
