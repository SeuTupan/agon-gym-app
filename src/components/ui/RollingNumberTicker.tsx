import React, { useEffect, useRef } from 'react';
import { StyleSheet, type StyleProp, type TextStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import {
  AgonText,
  type AgonTextTone,
  type AgonTextVariant,
} from '@/components/ui/AgonText';
import { DURATION, EASE_OUT } from '@/theme/motion';

export interface RollingNumberTickerProps {
  value: string;
  variant?: AgonTextVariant;
  tone?: AgonTextTone;
  style?: StyleProp<TextStyle>;
}

const NUDGE_OFFSET_Y = 3.5;
const PULSE_OPACITY = 0.65;

export function RollingNumberTicker({
  value,
  variant = 'numeric',
  tone = 'primary',
  style,
}: RollingNumberTickerProps) {
  const reducedMotion = useReducedMotion();
  const prevValueRef = useRef(value);
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (prevValueRef.current === value) {
      return;
    }
    prevValueRef.current = value;

    if (reducedMotion) {
      translateY.set(0);
      opacity.set(1);
      return;
    }

    translateY.set(NUDGE_OFFSET_Y);
    opacity.set(PULSE_OPACITY);

    translateY.set(
      withTiming(0, {
        duration: DURATION.micro,
        easing: EASE_OUT,
      })
    );
    opacity.set(
      withTiming(1, {
        duration: DURATION.micro,
        easing: EASE_OUT,
      })
    );
  }, [opacity, reducedMotion, translateY, value]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ translateY: translateY.get() }],
  }));

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <AgonText variant={variant} tone={tone} tabular style={style} numberOfLines={1}>
        {value}
      </AgonText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
  },
});
