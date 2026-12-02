import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

import { AgonText } from '@/components/ui';
import type { MuscleSlug } from '@/domain/types';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

export interface MuscleBodyMapProps {
  primaryMuscles: MuscleSlug[];
  secondaryMuscles?: MuscleSlug[];
  scale?: number;
  side?: 'both' | 'front' | 'back';
}

/**
 * Clean zero-warning SVG anatomical silhouette for Expo Web preview.
 * (Android native builds use react-native-body-highlighter in MuscleBodyMap.tsx.)
 */
export function MuscleBodyMap({
  primaryMuscles,
  secondaryMuscles = [],
  scale = 0.85,
  side = 'both',
}: MuscleBodyMapProps) {
  const { theme } = useTheme();
  const primarySet = new Set(primaryMuscles);
  const secondarySet = new Set(secondaryMuscles);

  const fillFor = (slug: MuscleSlug): string => {
    if (primarySet.has(slug)) return theme.brand.cobalt;
    if (secondarySet.has(slug)) return theme.accent.torch;
    return theme.bg.surfaceSubtle;
  };

  const stroke = theme.border.strong;
  const w = Math.round(108 * scale);
  const h = Math.round(210 * scale);

  const renderFront = () => (
    <View style={styles.col}>
      <Svg width={w} height={h} viewBox="0 0 110 215">
        {/* Head */}
        <Circle cx={55} cy={18} r={11} fill={theme.bg.surfaceSubtle} stroke={stroke} strokeWidth={1.4} />
        {/* Shoulders / Deltoids */}
        <Ellipse cx={30} cy={45} rx={9} ry={10} fill={fillFor('deltoids')} stroke={stroke} strokeWidth={1.2} />
        <Ellipse cx={80} cy={45} rx={9} ry={10} fill={fillFor('deltoids')} stroke={stroke} strokeWidth={1.2} />
        {/* Chest */}
        <Path d="M36 39 Q55 34 74 39 L72 60 Q55 64 38 60 Z" fill={fillFor('chest')} stroke={stroke} strokeWidth={1.2} />
        {/* Abs & Obliques */}
        <Rect x={44} y={62} width={22} height={34} rx={5} fill={fillFor('abs')} stroke={stroke} strokeWidth={1.2} />
        <Path d="M38 62 L44 62 L44 96 L39 94 Z" fill={fillFor('obliques')} stroke={stroke} strokeWidth={1} />
        <Path d="M66 62 L72 62 L71 94 L66 96 Z" fill={fillFor('obliques')} stroke={stroke} strokeWidth={1} />
        {/* Biceps & Forearms */}
        <Rect x={22} y={56} width={11} height={24} rx={5} fill={fillFor('biceps')} stroke={stroke} strokeWidth={1.1} />
        <Rect x={77} y={56} width={11} height={24} rx={5} fill={fillFor('biceps')} stroke={stroke} strokeWidth={1.1} />
        <Rect x={20} y={82} width={10} height={24} rx={4} fill={fillFor('forearm')} stroke={stroke} strokeWidth={1.1} />
        <Rect x={80} y={82} width={10} height={24} rx={4} fill={fillFor('forearm')} stroke={stroke} strokeWidth={1.1} />
        {/* Quads */}
        <Path d="M38 100 L53 100 L51 150 L40 150 Z" fill={fillFor('quadriceps')} stroke={stroke} strokeWidth={1.2} />
        <Path d="M57 100 L72 100 L70 150 L59 150 Z" fill={fillFor('quadriceps')} stroke={stroke} strokeWidth={1.2} />
        {/* Calves */}
        <Rect x={40} y={154} width={11} height={38} rx={5} fill={fillFor('calves')} stroke={stroke} strokeWidth={1.1} />
        <Rect x={59} y={154} width={11} height={38} rx={5} fill={fillFor('calves')} stroke={stroke} strokeWidth={1.1} />
      </Svg>
      <AgonText variant="eyebrow" tone="secondary">
        ANTERIOR
      </AgonText>
    </View>
  );

  const renderBack = () => (
    <View style={styles.col}>
      <Svg width={w} height={h} viewBox="0 0 110 215">
        {/* Head */}
        <Circle cx={55} cy={18} r={11} fill={theme.bg.surfaceSubtle} stroke={stroke} strokeWidth={1.4} />
        {/* Trapezius */}
        <Path d="M40 34 L55 29 L70 34 L64 46 L46 46 Z" fill={fillFor('trapezius')} stroke={stroke} strokeWidth={1.2} />
        {/* Upper Back / Lats */}
        <Path d="M35 44 L75 44 L69 86 L41 86 Z" fill={fillFor('upper-back')} stroke={stroke} strokeWidth={1.2} />
        {/* Rear Delts & Triceps */}
        <Ellipse cx={29} cy={46} rx={8} ry={9} fill={fillFor('deltoids')} stroke={stroke} strokeWidth={1.2} />
        <Ellipse cx={81} cy={46} rx={8} ry={9} fill={fillFor('deltoids')} stroke={stroke} strokeWidth={1.2} />
        <Rect x={22} y={56} width={11} height={24} rx={5} fill={fillFor('triceps')} stroke={stroke} strokeWidth={1.1} />
        <Rect x={77} y={56} width={11} height={24} rx={5} fill={fillFor('triceps')} stroke={stroke} strokeWidth={1.1} />
        {/* Glutes */}
        <Ellipse cx={47} cy={99} rx={11} ry={11} fill={fillFor('gluteal')} stroke={stroke} strokeWidth={1.2} />
        <Ellipse cx={63} cy={99} rx={11} ry={11} fill={fillFor('gluteal')} stroke={stroke} strokeWidth={1.2} />
        {/* Hamstrings */}
        <Path d="M38 112 L53 112 L51 150 L40 150 Z" fill={fillFor('hamstring')} stroke={stroke} strokeWidth={1.2} />
        <Path d="M57 112 L72 112 L70 150 L59 150 Z" fill={fillFor('hamstring')} stroke={stroke} strokeWidth={1.2} />
        {/* Calves */}
        <Rect x={40} y={154} width={11} height={38} rx={5} fill={fillFor('calves')} stroke={stroke} strokeWidth={1.1} />
        <Rect x={59} y={154} width={11} height={38} rx={5} fill={fillFor('calves')} stroke={stroke} strokeWidth={1.1} />
      </Svg>
      <AgonText variant="eyebrow" tone="secondary">
        POSTERIOR
      </AgonText>
    </View>
  );

  return (
    <View style={styles.row}>
      {side !== 'back' ? renderFront() : null}
      {side !== 'front' ? renderBack() : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xl,
  },
  col: {
    alignItems: 'center',
    gap: spacing.xs,
  },
});
