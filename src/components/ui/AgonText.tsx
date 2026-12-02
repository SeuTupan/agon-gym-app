import React from 'react';
import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { fontFamilies, opticalOffsets } from '@/theme/tokens';

export type AgonTextVariant =
  | 'display'
  | 'title'
  | 'section'
  | 'body'
  | 'bodyStrong'
  | 'caption'
  | 'eyebrow'
  | 'numeric'
  | 'mono';

export type AgonTextTone =
  | 'primary'
  | 'secondary'
  | 'muted'
  | 'cobalt'
  | 'torch'
  | 'laurel'
  | 'onCobalt'
  | 'onTorch'
  | 'onLaurel'
  | 'onDarkScrim';

export interface AgonTextProps extends TextProps {
  variant?: AgonTextVariant;
  tone?: AgonTextTone;
  tabular?: boolean;
  opticalAlign?: boolean;
}

export function AgonText({
  variant = 'body',
  tone = 'primary',
  tabular = false,
  opticalAlign = false,
  style,
  ...rest
}: AgonTextProps) {
  const { theme } = useTheme();

  const colorMap: Record<AgonTextTone, string> = {
    primary: theme.ink.primary,
    secondary: theme.ink.secondary,
    muted: theme.ink.muted,
    cobalt: theme.brand.cobalt,
    torch: theme.accent.torch,
    laurel: theme.accent.laurel,
    onCobalt: theme.ink.onCobalt,
    onTorch: theme.ink.onTorch,
    onLaurel: theme.ink.onLaurel,
    onDarkScrim: theme.ink.onDarkScrim,
  };

  const isNumericVariant = variant === 'numeric' || variant === 'mono';
  const tabularStyle: TextStyle | undefined =
    tabular || isNumericVariant ? styles.tabular : undefined;
  const opticalStyle: TextStyle | undefined =
    opticalAlign && (variant === 'display' || variant === 'title')
      ? styles.serifOptical
      : undefined;

  return (
    <Text
      style={[variantStyles[variant], { color: colorMap[tone] }, tabularStyle, opticalStyle, style]}
      {...rest}
    />
  );
}

const variantStyles = StyleSheet.create({
  display: {
    fontFamily: fontFamilies.displayBold,
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: -0.68,
  },
  title: {
    fontFamily: fontFamilies.displaySemiBold,
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -0.52,
  },
  section: {
    fontFamily: fontFamilies.uiSemiBold,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.2,
  },
  body: {
    fontFamily: fontFamilies.uiRegular,
    fontSize: 15,
    lineHeight: 22,
  },
  bodyStrong: {
    fontFamily: fontFamilies.uiSemiBold,
    fontSize: 15,
    lineHeight: 22,
  },
  caption: {
    fontFamily: fontFamilies.uiMedium,
    fontSize: 13,
    lineHeight: 18,
  },
  eyebrow: {
    fontFamily: fontFamilies.uiSemiBold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  numeric: {
    fontFamily: fontFamilies.monoBold,
    fontSize: 22,
    lineHeight: 26,
    letterSpacing: -0.3,
  },
  mono: {
    fontFamily: fontFamilies.monoMedium,
    fontSize: 14,
    lineHeight: 18,
  },
});

const styles = StyleSheet.create({
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  serifOptical: {
    marginLeft: opticalOffsets.serifMarginX,
  },
});
