import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Canvas, Path, Skia } from '@shopify/react-native-skia';
import * as Haptics from 'expo-haptics';
import { ChevronDown, Minus, Plus, SkipForward, Timer } from 'lucide-react-native';
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { AgonText, RollingNumberTicker, TactileButton } from '@/components/ui';
import { DURATION, EASE_OUT, PRESS_SCALE, SPRING_SNAPPY } from '@/theme/motion';
import { useTheme } from '@/theme/ThemeProvider';
import { concentricRadius, opticalOffsets, radii, spacing } from '@/theme/tokens';

export interface ExpandableRestPillProps {
  endTimestampMs: number;
  totalSeconds: number;
  exerciseName: string;
  onAdjust: (deltaSeconds: number) => void;
  onSkip: () => void;
  onFinish?: () => void;
}

const OUTER_RADIUS = radii.xl;
const CONTAINER_PADDING = spacing.md;
const INNER_RADIUS = concentricRadius(OUTER_RADIUS, CONTAINER_PADDING);

const RING_SIZE = 40;
const RING_STROKE = 2.75;
const RING_INSET = RING_STROKE / 2;
const RING_DIAMETER = RING_SIZE - RING_STROKE;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function computeRemainingSeconds(endTimestampMs: number): number {
  return Math.max(0, Math.ceil((endTimestampMs - Date.now()) / 1000));
}

function formatMmSs(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function ExpandableRestPill({
  endTimestampMs,
  totalSeconds,
  exerciseName,
  onAdjust,
  onSkip,
  onFinish,
}: ExpandableRestPillProps) {
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();

  const [expanded, setExpanded] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    computeRemainingSeconds(endTimestampMs)
  );

  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;
  const finishedForTimestampRef = useRef<number | null>(null);

  const pressScale = useSharedValue(1);
  const chevronRotation = useSharedValue(0);
  const arcProgress = useSharedValue(
    Math.max(0, Math.min(1, remainingSeconds / Math.max(1, totalSeconds)))
  );

  useEffect(() => {
    const syncRemaining = () => {
      const next = computeRemainingSeconds(endTimestampMs);
      setRemainingSeconds(next);

      if (next === 0 && finishedForTimestampRef.current !== endTimestampMs) {
        finishedForTimestampRef.current = endTimestampMs;
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onFinishRef.current?.();
      }
    };

    syncRemaining();
    const intervalId = setInterval(syncRemaining, 250);
    return () => clearInterval(intervalId);
  }, [endTimestampMs]);

  const progress = Math.max(0, Math.min(1, remainingSeconds / Math.max(1, totalSeconds)));

  useEffect(() => {
    if (reducedMotion) {
      arcProgress.set(progress);
    } else {
      arcProgress.set(
        withTiming(progress, {
          duration: 220,
          easing: EASE_OUT,
        })
      );
    }
  }, [arcProgress, progress, reducedMotion]);

  useEffect(() => {
    const targetDeg = expanded ? 180 : 0;
    if (reducedMotion) {
      chevronRotation.set(targetDeg);
    } else {
      chevronRotation.set(withSpring(targetDeg, SPRING_SNAPPY));
    }
  }, [chevronRotation, expanded, reducedMotion]);

  const ringPath = useMemo(() => {
    return Skia.PathBuilder.Make()
      .addArc(
        {
          x: RING_INSET,
          y: RING_INSET,
          width: RING_DIAMETER,
          height: RING_DIAMETER,
        },
        -90,
        359.999
      )
      .build();
  }, []);

  const handleToggleExpand = useCallback(() => {
    void Haptics.selectionAsync();
    setExpanded((prev) => !prev);
  }, []);

  const handlePressIn = useCallback(() => {
    if (!reducedMotion) {
      pressScale.set(withTiming(PRESS_SCALE, { duration: DURATION.press, easing: EASE_OUT }));
    }
  }, [pressScale, reducedMotion]);

  const handlePressOut = useCallback(() => {
    if (!reducedMotion) {
      pressScale.set(withTiming(1, { duration: DURATION.press, easing: EASE_OUT }));
    }
  }, [pressScale, reducedMotion]);

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.get() }],
  }));

  const chevronAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${chevronRotation.get()}deg` }],
  }));

  const isUrgent = remainingSeconds <= 5;
  const accentColor = isUrgent ? theme.accent.torch : theme.brand.cobalt;
  const borderColor = isUrgent ? theme.accent.torch : theme.border.cobalt;
  const formattedTime = formatMmSs(remainingSeconds);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.bg.surfaceElevated,
          borderColor,
          borderRadius: OUTER_RADIUS,
        },
      ]}
    >
      <AnimatedPressable
        onPress={handleToggleExpand}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityLabel={`Descanso ${formattedTime} para ${exerciseName}. Toque para ${
          expanded ? 'recolher' : 'expandir'
        } controles.`}
        style={[styles.headerRow, headerAnimatedStyle]}
      >
        <View style={styles.ringWrapper}>
          <Canvas style={styles.ringCanvas}>
            <Path
              path={ringPath}
              style="stroke"
              strokeWidth={RING_STROKE}
              color={theme.border.hairline}
            />
            <Path
              path={ringPath}
              style="stroke"
              strokeWidth={RING_STROKE}
              strokeCap="round"
              color={accentColor}
              start={0}
              end={arcProgress}
            />
          </Canvas>
          <View pointerEvents="none" style={styles.ringIconCenter}>
            <Timer
              size={16}
              color={accentColor}
              strokeWidth={opticalOffsets.iconStrokeWidth}
            />
          </View>
        </View>

        <View style={styles.infoColumn}>
          <View style={styles.timeRow}>
            <RollingNumberTicker
              value={formattedTime}
              variant="numeric"
              tone={isUrgent ? 'torch' : 'primary'}
              style={styles.timerDigits}
            />
            <AgonText
              variant="eyebrow"
              tone={isUrgent ? 'torch' : 'muted'}
              style={styles.restLabel}
            >
              DESCANSO
            </AgonText>
          </View>
          <AgonText variant="caption" tone="secondary" numberOfLines={1}>
            {exerciseName}
          </AgonText>
        </View>

        <Animated.View style={[styles.chevronBox, chevronAnimatedStyle]}>
          <ChevronDown
            size={18}
            color={theme.ink.secondary}
            strokeWidth={opticalOffsets.iconStrokeWidth}
          />
        </Animated.View>
      </AnimatedPressable>

      {expanded ? (
        <Animated.View
          entering={reducedMotion ? undefined : FadeIn.duration(DURATION.micro)}
          exiting={reducedMotion ? undefined : FadeOut.duration(DURATION.press)}
          style={[
            styles.controlsRow,
            {
              borderTopColor: theme.border.hairline,
            },
          ]}
        >
          <TactileButton
            variant="secondary"
            haptic="selection"
            borderRadius={INNER_RADIUS}
            onPress={() => onAdjust(-15)}
            accessibilityLabel="Reduzir 15 segundos"
            style={[styles.controlButton, { borderColor: theme.border.hairline }]}
            leftIcon={
              <Minus
                size={15}
                color={theme.ink.primary}
                strokeWidth={opticalOffsets.iconStrokeWidth}
              />
            }
            label="15s"
          />

          <TactileButton
            variant="secondary"
            haptic="selection"
            borderRadius={INNER_RADIUS}
            onPress={() => onAdjust(15)}
            accessibilityLabel="Adicionar 15 segundos"
            style={[styles.controlButton, { borderColor: theme.border.hairline }]}
            leftIcon={
              <Plus
                size={15}
                color={theme.ink.primary}
                strokeWidth={opticalOffsets.iconStrokeWidth}
              />
            }
            label="15s"
          />

          <TactileButton
            variant="secondary"
            haptic="light"
            borderRadius={INNER_RADIUS}
            onPress={onSkip}
            accessibilityLabel="Pular descanso"
            style={[
              styles.controlButton,
              {
                borderColor: isUrgent ? theme.accent.torch : theme.border.hairline,
                backgroundColor: isUrgent ? theme.bg.torchTint : theme.bg.surfaceSubtle,
              },
            ]}
          >
            <View style={styles.skipContent}>
              <SkipForward
                size={15}
                color={isUrgent ? theme.accent.torch : theme.ink.primary}
                strokeWidth={opticalOffsets.iconStrokeWidth}
              />
              <AgonText
                variant="bodyStrong"
                tone={isUrgent ? 'torch' : 'primary'}
                numberOfLines={1}
              >
                Pular
              </AgonText>
            </View>
          </TactileButton>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    padding: CONTAINER_PADDING,
    gap: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 44,
  },
  ringWrapper: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCanvas: {
    width: RING_SIZE,
    height: RING_SIZE,
  },
  ringIconCenter: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoColumn: {
    flex: 1,
    gap: 2,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  timerDigits: {
    fontSize: 20,
    lineHeight: 24,
  },
  restLabel: {
    letterSpacing: 1,
  },
  chevronBox: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
  },
  controlButton: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  skipContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
});
