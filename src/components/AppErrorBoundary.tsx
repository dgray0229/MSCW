import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { AlertTriangle, RotateCcw } from 'lucide-react-native';
import { BRAND } from '../constants/brand';

interface AppErrorBoundaryProps {
  children: React.ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  showDetails: boolean;
}

export class AppErrorBoundary extends React.Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  constructor(props: AppErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      showDetails: false,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<AppErrorBoundaryState> {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    if (__DEV__) {
      console.error('AppErrorBoundary caught error:', error);
    }
  }

  private handleReset = () => {
    this.setState({
      hasError: false,
      errorMessage: '',
      showDetails: false,
    });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <View className="flex-1 bg-background items-center justify-center p-8">
        <View className="w-16 h-16 rounded-full bg-primary/10 border border-primary/20 items-center justify-center mb-5">
          <AlertTriangle size={32} color="#b61722" />
        </View>
        <Text className="text-2xl font-black text-on-surface text-center mb-2 tracking-tight">
          Something went wrong
        </Text>
        <Text className="text-sm text-on-surface-variant text-center max-w-xs leading-relaxed mb-6">
          {BRAND.name} hit an unexpected error while displaying this screen. Your saved data is safe.
        </Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Reload Screen"
          onPress={this.handleReset}
          className="bg-primary px-7 py-3.5 rounded-full flex-row items-center gap-2 active:opacity-85 mb-4"
        >
          <RotateCcw size={16} color="#ffffff" />
          <Text className="text-on-primary font-black uppercase tracking-wider text-xs">
            Reload Screen
          </Text>
        </Pressable>

        {this.state.errorMessage ? (
          <View className="w-full max-w-sm items-center">
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                this.setState((prev) => ({ showDetails: !prev.showDetails }))
              }
              className="py-1.5 px-3"
            >
              <Text className="text-xs font-bold text-on-surface-variant underline">
                {this.state.showDetails ? 'Hide technical details' : 'Show technical details'}
              </Text>
            </Pressable>
            {this.state.showDetails ? (
              <View className="w-full mt-2 p-3 rounded-2xl bg-surface-container border border-outline-variant/50">
                <Text className="text-xs font-mono text-on-surface-variant">
                  {this.state.errorMessage}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}
      </View>
    );
  }
}
