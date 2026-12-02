import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Pause, Play } from 'lucide-react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { AgonText } from '@/components/ui';
import { getExerciseMedia } from '@/features/exercises/exerciseMedia';
import { useTheme } from '@/theme/ThemeProvider';
import { opticalOffsets, radii, spacing } from '@/theme/tokens';

export interface ExerciseMotionFigureProps {
  animationAssetKey: string;
  size?: number;
  paused?: boolean;
}

/**
 * Real Public-Domain (free-exercise-db / Unlicense) exercise demonstration viewer.
 * - Thumbnail mode (size <= 72): crisp static real photo thumbnail (zero lag in lists).
 * - Technique modal mode (size > 72): full-width 16:10 real start <-> peak contraction
 *   alternating demonstration with Play/Pause toggle & phase badge.
 */
export function ExerciseMotionFigure({
  animationAssetKey,
  size = 48,
  paused = false,
}: ExerciseMotionFigureProps) {
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();
  const media = getExerciseMedia(animationAssetKey);
  const isThumbnail = size <= 72;

  const [showEndFrame, setShowEndFrame] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  const shouldAnimate = !isThumbnail && !paused && !userPaused && !reducedMotion;

  useEffect(() => {
    if (!shouldAnimate) return;
    const id = setInterval(() => {
      setShowEndFrame((prev) => !prev);
    }, 1150);
    return () => clearInterval(id);
  }, [shouldAnimate]);

  if (isThumbnail) {
    return (
      <View
        style={[
          styles.thumbWrap,
          {
            width: size,
            height: size,
            borderRadius: radii.md,
            borderColor: theme.border.hairline,
            backgroundColor: theme.bg.surfaceSubtle,
          },
        ]}
      >
        <Image
          source={media.start}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={120}
        />
      </View>
    );
  }

  return (
    <Pressable
      onPress={() => setShowEndFrame((prev) => !prev)}
      style={[
        styles.viewerWrap,
        {
          height: Math.max(196, size),
          borderRadius: radii.lg,
          borderColor: theme.border.hairline,
          backgroundColor: theme.bg.surfaceSubtle,
        },
      ]}
    >
      <Image
        source={showEndFrame ? media.end : media.start}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        transition={220}
      />

      <View style={styles.overlayBar}>
        <View style={styles.phasePill}>
          <View
            style={[
              styles.phaseDot,
              {
                backgroundColor: showEndFrame
                  ? theme.accent.torch
                  : theme.brand.cobaltActive,
              },
            ]}
          />
          <AgonText variant="eyebrow" tone="onDarkScrim">
            {showEndFrame ? 'CONTRAÇÃO' : 'POSIÇÃO INICIAL'}
          </AgonText>
        </View>

        <Pressable
          accessibilityLabel={userPaused ? 'Reproduzir demonstração' : 'Pausar demonstração'}
          onPress={() => setUserPaused((p) => !p)}
          style={styles.playToggle}
        >
          {userPaused ? (
            <Play
              size={14}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color="#FFFFFF"
              fill="#FFFFFF"
            />
          ) : (
            <Pause
              size={14}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color="#FFFFFF"
            />
          )}
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  thumbWrap: {
    overflow: 'hidden',
    borderWidth: 1,
  },
  viewerWrap: {
    width: '100%',
    overflow: 'hidden',
    borderWidth: 1,
    justifyContent: 'flex-end',
  },
  overlayBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.sm,
  },
  phasePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(9, 12, 18, 0.78)',
  },
  phaseDot: {
    width: 7,
    height: 7,
    borderRadius: 999,
  },
  playToggle: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(9, 12, 18, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
