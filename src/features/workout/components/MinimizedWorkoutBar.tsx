import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { ChevronUp, Timer } from 'lucide-react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { AgonText, RollingNumberTicker } from '@/components/ui';
import { DURATION, EASE_OUT, PRESS_SCALE } from '@/theme/motion';
import { useTheme } from '@/theme/ThemeProvider';
import { concentricRadius, opticalOffsets, radii, spacing } from '@/theme/tokens';

export interface MinimizedWorkoutBarProps {
  routineCode: string;
  routineName: string;
  startedAtIso: string;
  completedSets: number;
  totalSets: number;
  restEndTimestampMs: number | null;
  onExpand: () => void;
}

const BAR_RADIUS = radii.xl;
const BAR_PADDING_Y = spacing.sm;
const BAR_PADDING_X = spacing.md;
const BADGE_RADIUS = concentricRadius(BAR_RADIUS, BAR_PADDING_Y);

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function computeElapsedSeconds(startedAtIso: string): number {
  const startedMs = Date.parse(startedAtIso);
  if (Number.isNaN(startedMs)) {
    return 0;
  }
  return Math.max(0, Math.floor((Date.now() - startedMs) / 1000));
}

function computeRestRemainingSeconds(restEndTimestampMs: number | null): number {
  if (restEndTimestampMs === null) {
    return 0;
  }
  return Math.max(0, Math.ceil((restEndTimestampMs - Date.now()) / 1000));
}

function formatMmSs(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function MinimizedWorkoutBar({
  routineCode,
  routineName,
  startedAtIso,
  completedSets,
  totalSets,
  restEndTimestampMs,
  onExpand,
}: MinimizedWorkoutBarProps) {
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);

  const [elapsedSeconds, setElapsedSeconds] = useState(() =>
    computeElapsedSeconds(startedAtIso)
  );
  const [restRemainingSeconds, setRestRemainingSeconds] = useState(() =>
    computeRestRemainingSeconds(restEndTimestampMs)
  );

  useEffect(() => {
    const syncTimers = () => {
      setElapsedSeconds(computeElapsedSeconds(startedAtIso));
      setRestRemainingSeconds(computeRestRemainingSeconds(restEndTimestampMs));
    };

    syncTimers();
    const tickMs = restEndTimestampMs !== null ? 250 : 1000;
    const intervalId = setInterval(syncTimers, tickMs);
    return () => clearInterval(intervalId);
  }, [restEndTimestampMs, startedAtIso]);

  const handlePressIn = useCallback(() => {
    if (!reducedMotion) {
      scale.set(withTiming(PRESS_SCALE, { duration: DURATION.press, easing: EASE_OUT }));
    }
  }, [reducedMotion, scale]);

  const handlePressOut = useCallback(() => {
    if (!reducedMotion) {
      scale.set(withTiming(1, { duration: DURATION.press, easing: EASE_OUT }));
    }
  }, [reducedMotion, scale]);

  const handlePress = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onExpand();
  }, [onExpand]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const elapsedLabel = formatMmSs(elapsedSeconds);
  const hasActiveRest = restRemainingSeconds > 0;
  const restLabel = hasActiveRest ? formatMmSs(restRemainingSeconds) : '';

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityLabel={`Expandir treino ${routineCode} ${routineName}, ${completedSets} de ${totalSets} séries, tempo decorrido ${elapsedLabel}`}
      style={[
        styles.bar,
        {
          backgroundColor: theme.bg.surfaceElevated,
          borderColor: theme.border.hairline,
          borderRadius: BAR_RADIUS,
        },
        animatedStyle,
      ]}
    >
      <View
        style={[
          styles.badge,
          {
            backgroundColor: theme.brand.cobalt,
            borderRadius: BADGE_RADIUS,
          },
        ]}
      >
        <AgonText variant="bodyStrong" tone="onCobalt" numberOfLines={1}>
          {routineCode}
        </AgonText>
      </View>

      <View style={styles.centerColumn}>
        <AgonText variant="bodyStrong" tone="primary" numberOfLines={1}>
          {routineName}
        </AgonText>
        <View style={styles.metaRow}>
          <AgonText variant="mono" tone="secondary" tabular style={styles.metaMono}>
            {elapsedLabel}
          </AgonText>
          <AgonText variant="caption" tone="muted">
            ·
          </AgonText>
          <AgonText variant="caption" tone="secondary" tabular numberOfLines={1}>
            {`${completedSets}/${totalSets} séries`}
          </AgonText>
        </View>
      </View>

      <View style={styles.rightCluster}>
        {hasActiveRest ? (
          <View
            style={[
              styles.restPill,
              {
                backgroundColor: theme.accent.torch,
                borderRadius: radii.pill,
              },
            ]}
          >
            <Timer
              size={13}
              color={theme.ink.onTorch}
              strokeWidth={opticalOffsets.iconStrokeWidth}
            />
            <RollingNumberTicker
              value={restLabel}
              variant="mono"
              tone="onTorch"
              style={styles.restPillDigits}
            />
          </View>
        ) : null}

        <View style={styles.expandIconBox}>
          <ChevronUp
            size={20}
            color={theme.ink.secondary}
            strokeWidth={opticalOffsets.iconStrokeWidth}
          />
        </View>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: BAR_PADDING_Y,
    paddingHorizontal: BAR_PADDING_X,
    gap: spacing.md,
    borderWidth: 1,
    shadowColor: '#0A0D14',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 14,
    elevation: 5,
  },
  badge: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerColumn: {
    flex: 1,
    gap: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metaMono: {
    fontSize: 12,
    lineHeight: 16,
  },
  rightCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  restPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
  },
  restPillDigits: {
    fontSize: 12,
    lineHeight: 15,
  },
  expandIconBox: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
