import React, { useCallback } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type GestureResponderEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { AgonText, type AgonTextTone } from '@/components/ui/AgonText';
import { DURATION, EASE_OUT, PRESS_SCALE } from '@/theme/motion';
import { useTheme } from '@/theme/ThemeProvider';
import { opticalOffsets, radii, spacing } from '@/theme/tokens';

export type TactileButtonVariant = 'primary' | 'secondary' | 'ghost' | 'torch';

export interface TactileButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  label?: string;
  variant?: TactileButtonVariant;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  opticalOffsetX?: number;
  borderRadius?: number;
  haptic?: 'selection' | 'light' | 'medium' | 'none';
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function TactileButton({
  label,
  variant = 'primary',
  leftIcon,
  rightIcon,
  opticalOffsetX = 0,
  borderRadius = radii.md,
  haptic = 'light',
  disabled,
  onPressIn,
  onPressOut,
  onPress,
  style,
  children,
  ...rest
}: TactileButtonProps) {
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);

  const handlePressIn = useCallback(
    (e: GestureResponderEvent) => {
      if (!reducedMotion) {
        scale.set(withTiming(PRESS_SCALE, { duration: DURATION.press, easing: EASE_OUT }));
      }
      onPressIn?.(e);
    },
    [onPressIn, reducedMotion, scale]
  );

  const handlePressOut = useCallback(
    (e: GestureResponderEvent) => {
      if (!reducedMotion) {
        scale.set(withTiming(1, { duration: DURATION.press, easing: EASE_OUT }));
      }
      onPressOut?.(e);
    },
    [onPressOut, reducedMotion, scale]
  );

  const handlePress = useCallback(
    (e: GestureResponderEvent) => {
      if (haptic === 'selection') {
        void Haptics.selectionAsync();
      } else if (haptic === 'light') {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } else if (haptic === 'medium') {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      onPress?.(e);
    },
    [haptic, onPress]
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const bgColor =
    variant === 'primary'
      ? theme.brand.cobalt
      : variant === 'torch'
        ? theme.accent.torch
        : variant === 'secondary'
          ? theme.bg.surfaceSubtle
          : 'transparent';

  const borderColor =
    variant === 'secondary'
      ? theme.border.hairline
      : variant === 'ghost'
        ? theme.border.strong
        : 'transparent';

  const textTone: AgonTextTone =
    variant === 'primary'
      ? 'onCobalt'
      : variant === 'torch'
        ? 'onTorch'
        : 'primary';

  return (
    <AnimatedPressable
      disabled={disabled}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      pressRetentionOffset={{ top: 12, bottom: 12, left: 12, right: 12 }}
      style={[
        styles.button,
        {
          backgroundColor: bgColor,
          borderColor,
          borderWidth: variant === 'secondary' || variant === 'ghost' ? 1 : 0,
          borderRadius,
          opacity: disabled ? 0.45 : 1,
        },
        animatedStyle,
        style,
      ]}
      {...rest}
    >
      {children ? (
        children
      ) : (
        <View style={styles.content}>
          {leftIcon ? (
            <View style={{ transform: [{ translateX: opticalOffsetX }] }}>{leftIcon}</View>
          ) : null}
          {label ? (
            <AgonText variant="bodyStrong" tone={textTone} numberOfLines={1}>
              {label}
            </AgonText>
          ) : null}
          {rightIcon ? <View>{rightIcon}</View> : null}
        </View>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: opticalOffsets.minTouchTarget,
    minWidth: opticalOffsets.minTouchTarget,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
});
