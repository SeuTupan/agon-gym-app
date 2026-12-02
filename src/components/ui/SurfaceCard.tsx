import React from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { concentricRadius, radii, spacing } from '@/theme/tokens';

export type SurfaceCardVariant = 'default' | 'subtle' | 'cobalt' | 'torch';

export interface SurfaceCardProps extends ViewProps {
  variant?: SurfaceCardVariant;
  radius?: number;
  padding?: number;
  noBorder?: boolean;
}

export function SurfaceCard({
  variant = 'default',
  radius = radii.xl,
  padding = spacing.lg,
  noBorder = false,
  style,
  children,
  ...rest
}: SurfaceCardProps) {
  const { theme, isDark } = useTheme();

  const backgroundColor =
    variant === 'subtle'
      ? theme.bg.surfaceSubtle
      : variant === 'cobalt'
        ? theme.bg.cobaltTint
        : variant === 'torch'
          ? theme.bg.torchTint
          : theme.bg.surface;

  const borderColor =
    variant === 'cobalt'
      ? theme.border.cobalt
      : theme.border.hairline;

  const lightShadow =
    !isDark && variant === 'default'
      ? {
          shadowColor: '#111318',
          shadowOpacity: 0.05,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
          elevation: 2,
        }
      : undefined;

  return (
    <View
      style={[
        styles.base,
        lightShadow,
        {
          backgroundColor,
          borderRadius: radius,
          padding,
          borderWidth: noBorder ? 0 : 1,
          borderColor: noBorder ? 'transparent' : borderColor,
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}

export function getCardInnerRadius(outerRadius = radii.xl, padding = spacing.lg): number {
  return concentricRadius(outerRadius, padding);
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
});
