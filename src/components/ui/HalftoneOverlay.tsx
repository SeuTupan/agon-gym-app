import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';

export interface HalftoneOverlayProps {
  spacing?: number;
  dotRadius?: number;
  opacity?: number;
}

/**
 * Lightweight zero-GPU-stall editorial sheen overlay.
 * Replaces the heavy per-card Skia RuntimeEffect Canvas that caused Android scroll jank.
 */
export function HalftoneOverlay({ opacity = 0.04 }: HalftoneOverlayProps) {
  const { isDark } = useTheme();
  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        {
          borderWidth: 1,
          borderColor: isDark
            ? `rgba(245, 242, 235, ${Math.min(0.14, opacity * 2)})`
            : `rgba(255, 255, 255, ${Math.min(0.22, opacity * 3)})`,
        },
      ]}
    />
  );
}
