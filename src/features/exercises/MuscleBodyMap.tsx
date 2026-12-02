import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Body, { type ExtendedBodyPart, type Slug } from 'react-native-body-highlighter';

import { AgonText } from '@/components/ui/AgonText';
import type { MuscleSlug } from '@/domain/types';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

export interface MuscleBodyMapProps {
  primaryMuscles: MuscleSlug[];
  secondaryMuscles?: MuscleSlug[];
  scale?: number;
  side?: 'both' | 'front' | 'back';
}

function toBodySlug(muscle: MuscleSlug): Slug {
  return muscle;
}

export function MuscleBodyMap({
  primaryMuscles,
  secondaryMuscles = [],
  scale = 0.72,
  side = 'both',
}: MuscleBodyMapProps) {
  const { theme } = useTheme();

  const data = useMemo<ExtendedBodyPart[]>(() => {
    const primarySet = new Set<MuscleSlug>(primaryMuscles);
    const parts: ExtendedBodyPart[] = [];
    const seen = new Set<MuscleSlug>();

    for (const muscle of secondaryMuscles) {
      if (primarySet.has(muscle) || seen.has(muscle)) continue;
      seen.add(muscle);
      parts.push({
        slug: toBodySlug(muscle),
        intensity: 1,
      });
    }

    for (const muscle of primaryMuscles) {
      if (seen.has(muscle)) continue;
      seen.add(muscle);
      parts.push({
        slug: toBodySlug(muscle),
        intensity: 2,
      });
    }

    return parts;
  }, [primaryMuscles, secondaryMuscles]);

  const colors = useMemo<readonly [string, string]>(
    () => [theme.accent.torch, theme.brand.cobalt],
    [theme.accent.torch, theme.brand.cobalt]
  );

  const renderSilhouette = (targetSide: 'front' | 'back', label: string) => (
    <View style={styles.silhouetteColumn}>
      <Body
        data={data}
        side={targetSide}
        scale={scale}
        colors={colors}
        border={theme.border.strong}
        defaultFill={theme.bg.surfaceSubtle}
        defaultStroke={theme.border.hairline}
        defaultStrokeWidth={0.5}
      />
      <AgonText variant="eyebrow" tone="muted" style={styles.sideLabel}>
        {label}
      </AgonText>
    </View>
  );

  return (
    <View style={styles.container}>
      {(side === 'both' || side === 'front') && renderSilhouette('front', 'ANTERIOR')}
      {(side === 'both' || side === 'back') && renderSilhouette('back', 'POSTERIOR')}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  silhouetteColumn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideLabel: {
    marginTop: spacing.xs,
  },
});
