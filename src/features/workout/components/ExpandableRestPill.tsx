import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { FastForward, Timer } from 'lucide-react-native';
import Svg, { Circle } from 'react-native-svg';

import { AgonText } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { opticalOffsets, radii, spacing } from '@/theme/tokens';

export interface ExpandableRestPillProps {
  endTimestampMs: number;
  totalSeconds: number;
  exerciseName: string;
  onAdjust: (deltaSeconds: number) => void;
  onSkip: () => void;
  onFinish?: () => void;
}

const RING_SIZE = 34;
const RING_STROKE = 2.8;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function computeRemainingSeconds(endTimestampMs: number): number {
  return Math.max(0, Math.ceil((endTimestampMs - Date.now()) / 1000));
}

function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Grounded Aegean-Cobalt rest dock bar with instant 1-tap -15s / +15s / Pular controls
 * and zero truncated exercise names.
 */
export function ExpandableRestPill({
  endTimestampMs,
  totalSeconds,
  onAdjust,
  onSkip,
  onFinish,
}: ExpandableRestPillProps) {
  const { theme } = useTheme();
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
    computeRemainingSeconds(endTimestampMs)
  );

  const finishedEndTsRef = useRef<number | null>(null);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  useEffect(() => {
    const tick = () => {
      const nextRemaining = computeRemainingSeconds(endTimestampMs);
      setRemainingSeconds(nextRemaining);

      if (nextRemaining === 0 && finishedEndTsRef.current !== endTimestampMs) {
        finishedEndTsRef.current = endTimestampMs;
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onFinishRef.current?.();
      }
    };

    tick();
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  }, [endTimestampMs]);

  const isUrgent = remainingSeconds <= 5 && remainingSeconds > 0;
  const safeTotal = Math.max(1, totalSeconds);
  const progress = Math.max(0, Math.min(1, remainingSeconds / safeTotal));
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress);
  const bg = isUrgent ? theme.accent.torch : theme.bg.heroPanel;

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: bg,
          borderColor: isUrgent
            ? 'rgba(255,255,255,0.28)'
            : 'rgba(255,255,255,0.14)',
        },
      ]}
    >
      <View style={styles.leftCluster}>
        <View style={styles.ringWrapper}>
          <Svg width={RING_SIZE} height={RING_SIZE}>
            <Circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              stroke="rgba(255,255,255,0.18)"
              strokeWidth={RING_STROKE}
              fill="none"
            />
            <Circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              stroke={isUrgent ? '#FFFFFF' : '#3B82F6'}
              strokeWidth={RING_STROKE}
              strokeDasharray={`${RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="none"
              transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
            />
          </Svg>
          <View style={styles.ringIconCenter} pointerEvents="none">
            <Timer
              size={14}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color="#FFFFFF"
            />
          </View>
        </View>

        <View>
          <AgonText variant="eyebrow" style={styles.eyebrow}>
            {isUrgent ? 'PREPARE-SE' : 'DESCANSO'}
          </AgonText>
          <AgonText
            variant="section"
            tone="onDarkScrim"
            tabular
            style={styles.clockText}
          >
            {formatClock(remainingSeconds)}
          </AgonText>
        </View>
      </View>

      {/* Instant 1-Tap Quick Actions */}
      <View style={styles.actionsRow}>
        <Pressable
          onPress={() => onAdjust(-15)}
          style={styles.quickBtn}
        >
          <AgonText variant="caption" tone="onDarkScrim" tabular>
            -15s
          </AgonText>
        </Pressable>
        <Pressable
          onPress={() => onAdjust(15)}
          style={styles.quickBtn}
        >
          <AgonText variant="caption" tone="onDarkScrim" tabular>
            +15s
          </AgonText>
        </Pressable>
        <Pressable
          onPress={onSkip}
          style={[
            styles.skipBtn,
            { backgroundColor: isUrgent ? '#090C12' : theme.brand.cobalt },
          ]}
        >
          <FastForward
            size={13}
            strokeWidth={opticalOffsets.iconStrokeWidth}
            color="#FFFFFF"
          />
          <AgonText variant="caption" tone="onDarkScrim">
            Pular
          </AgonText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: radii.xl,
    borderWidth: 1,
    gap: spacing.sm,
    shadowColor: '#000',
    shadowOpacity: 0.24,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  leftCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  ringWrapper: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringIconCenter: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: {
    color: 'rgba(245, 242, 235, 0.72)',
    fontSize: 9,
  },
  clockText: {
    fontSize: 18,
    lineHeight: 22,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  quickBtn: {
    minHeight: 36,
    paddingHorizontal: 10,
    borderRadius: radii.md,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipBtn: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: radii.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    justifyContent: 'center',
  },
});
