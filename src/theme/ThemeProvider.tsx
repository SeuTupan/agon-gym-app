import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { kvStorage } from '@/data/kvStorage';
import { DURATION, EASE_OUT } from '@/theme/motion';
import { darkTheme, lightTheme, type ThemeMode, type ThemeTokens } from '@/theme/tokens';

const THEME_STORAGE_KEY = 'agon.theme.mode';

interface ThemeContextValue {
  mode: ThemeMode;
  theme: ThemeTokens;
  isDark: boolean;
  setMode: (next: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readInitialTheme(): ThemeMode {
  const stored = kvStorage.getString(THEME_STORAGE_KEY);
  return stored === 'dark' ? 'dark' : 'light';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(readInitialTheme);
  const reducedMotion = useReducedMotion();
  const flashOpacity = useSharedValue(0);

  const setMode = useCallback(
    (next: ThemeMode) => {
      if (next === mode) return;
      kvStorage.setString(THEME_STORAGE_KEY, next);
      setModeState(next);

      if (!reducedMotion) {
        flashOpacity.set(
          withSequence(
            withTiming(0.18, { duration: Math.round(DURATION.themeCrossfade * 0.4), easing: EASE_OUT }),
            withTiming(0, { duration: Math.round(DURATION.themeCrossfade * 0.6), easing: EASE_OUT })
          )
        );
      }
    },
    [flashOpacity, mode, reducedMotion]
  );

  const toggleTheme = useCallback(() => {
    setMode(mode === 'light' ? 'dark' : 'light');
  }, [mode, setMode]);

  const theme = mode === 'dark' ? darkTheme : lightTheme;

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      theme,
      isDark: mode === 'dark',
      setMode,
      toggleTheme,
    }),
    [mode, theme, setMode, toggleTheme]
  );

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: flashOpacity.get(),
  }));

  return (
    <ThemeContext.Provider value={value}>
      <View style={[styles.container, { backgroundColor: theme.bg.canvas }]}>
        {children}
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { backgroundColor: theme.bg.canvas }, overlayStyle]}
        />
      </View>
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
