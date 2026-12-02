import React, { useMemo, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import {
  CheckCircle2,
  Clock,
  Dumbbell,
  Flame,
  Share2,
  Trophy,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ViewShot, { captureRef } from 'react-native-view-shot';

import {
  AgonText,
  getCardInnerRadius,
  HalftoneOverlay,
  SurfaceCard,
  TactileButton,
} from '@/components/ui';
import { getWorkoutSessionDetails } from '@/data/localDb';
import { formatLoadDisplay } from '@/domain/strengthMath';
import type { MuscleSlug } from '@/domain/types';
import { useAuthStore } from '@/features/auth/authStore';
import { MuscleBodyMap } from '@/features/exercises/MuscleBodyMap';
import { odysseyAssets } from '@/theme/assets';
import { useTheme } from '@/theme/ThemeProvider';
import { opticalOffsets, radii, spacing } from '@/theme/tokens';

function formatDurationMinutes(seconds: number): string {
  const mins = Math.max(1, Math.round(seconds / 60));
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export default function WorkoutChronicleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);
  const shareCardRef = useRef<React.ComponentRef<typeof ViewShot>>(null);
  const [sharing, setSharing] = useState(false);

  const details = useMemo(() => {
    if (!id) return null;
    return getWorkoutSessionDetails(id);
  }, [id]);

  const { primaryMuscles, secondaryMuscles, prSets } = useMemo(() => {
    const primary = new Set<MuscleSlug>();
    const secondary = new Set<MuscleSlug>();
    const prs: NonNullable<typeof details>['sets'] = [];

    if (details) {
      for (const st of details.sets) {
        if (st.setType === 'W') continue;
        if (st.isPr) prs.push(st);
        if (st.exercise) {
          for (const m of st.exercise.primaryMuscles) primary.add(m);
          for (const m of st.exercise.secondaryMuscles) {
            if (!primary.has(m)) secondary.add(m);
          }
        }
      }
    }

    return {
      primaryMuscles: Array.from(primary),
      secondaryMuscles: Array.from(secondary),
      prSets: prs,
    };
  }, [details]);

  const handleShareCard = async () => {
    if (!shareCardRef.current) return;
    setSharing(true);
    try {
      const uri = await captureRef(shareCardRef, {
        format: 'png',
        quality: 0.95,
      });
      const available = await Sharing.isAvailableAsync();
      if (!available) {
        Alert.alert(
          'Compartilhamento indisponível',
          'Este dispositivo não suporta compartilhamento nativo.'
        );
        return;
      }
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: 'Compartilhar Crônica do Treino · AGÔN',
      });
    } catch {
      Alert.alert(
        'Não foi possível gerar o cartão',
        'Tente novamente em alguns segundos.'
      );
    } finally {
      setSharing(false);
    }
  };

  if (!details) {
    return (
      <View
        style={[
          styles.emptyRoot,
          {
            backgroundColor: theme.bg.canvas,
            paddingTop: insets.top + spacing.xl,
          },
        ]}
      >
        <AgonText variant="title">Crônica não encontrada</AgonText>
        <TactileButton
          variant="primary"
          label="Voltar à Arena"
          onPress={() => router.replace('/(tabs)')}
        />
      </View>
    );
  }

  const { session } = details;
  const formattedDate = new Date(session.startedAt).toLocaleDateString(
    'pt-BR',
    {
      weekday: 'long',
      day: '2-digit',
      month: 'short',
    }
  );
  const innerRadius = getCardInnerRadius(radii.xl, spacing.lg);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg.canvas }}
      contentContainerStyle={[
        styles.container,
        {
          paddingTop: insets.top + spacing.lg,
          paddingBottom: insets.bottom + spacing.xxl,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Celebratory Hero */}
      <SurfaceCard padding={0} radius={radii.xl} style={styles.heroCard}>
        <Image
          source={odysseyAssets.warriorLion}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
        />
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: theme.overlay.scrimStrong },
          ]}
        />
        <HalftoneOverlay opacity={0.05} />
        <View style={styles.heroContent}>
          <View style={styles.heroBadge}>
            <Flame
              size={14}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={theme.accent.torch}
            />
            <AgonText variant="eyebrow" tone="onDarkScrim">
              CRÔNICA GRAVADA · ODISSEIA
            </AgonText>
          </View>
          <AgonText variant="display" tone="onDarkScrim" opticalAlign>
            {session.routineNameSnapshot}
          </AgonText>
          <AgonText variant="caption" tone="onDarkScrim">
            {formattedDate} · {profile?.displayName ?? 'Atleta AGÔN'}
          </AgonText>
        </View>
      </SurfaceCard>

      {/* 4 Key Stats Grid */}
      <View style={styles.statsGrid}>
        <SurfaceCard radius={radii.lg} padding={spacing.md} style={styles.statTile}>
          <Clock
            size={16}
            strokeWidth={opticalOffsets.iconStrokeWidth}
            color={theme.brand.cobalt}
          />
          <AgonText variant="numeric" tone="primary">
            {formatDurationMinutes(session.durationSeconds)}
          </AgonText>
          <AgonText variant="eyebrow" tone="secondary">
            DURAÇÃO
          </AgonText>
        </SurfaceCard>

        <SurfaceCard radius={radii.lg} padding={spacing.md} style={styles.statTile}>
          <CheckCircle2
            size={16}
            strokeWidth={opticalOffsets.iconStrokeWidth}
            color={theme.accent.laurel}
          />
          <AgonText variant="numeric" tone="primary">
            {session.totalValidSets}
          </AgonText>
          <AgonText variant="eyebrow" tone="secondary">
            SÉRIES VÁLIDAS
          </AgonText>
        </SurfaceCard>

        <SurfaceCard radius={radii.lg} padding={spacing.md} style={styles.statTile}>
          <Dumbbell
            size={16}
            strokeWidth={opticalOffsets.iconStrokeWidth}
            color={theme.brand.cobalt}
          />
          <AgonText variant="numeric" tone="primary">
            {Math.round(session.totalVolumeKg).toLocaleString('pt-BR')} kg
          </AgonText>
          <AgonText variant="eyebrow" tone="secondary">
            TONELAGEM EST.
          </AgonText>
        </SurfaceCard>

        <SurfaceCard radius={radii.lg} padding={spacing.md} style={styles.statTile}>
          <Trophy
            size={16}
            strokeWidth={opticalOffsets.iconStrokeWidth}
            color={theme.accent.torch}
          />
          <AgonText variant="numeric" tone="primary">
            {session.prCount}
          </AgonText>
          <AgonText variant="eyebrow" tone="secondary">
            RECORDES (PR)
          </AgonText>
        </SurfaceCard>
      </View>

      {/* PR Highlights */}
      {prSets.length > 0 ? (
        <SurfaceCard radius={radii.xl} padding={spacing.lg} style={styles.cardBlock}>
          <View style={styles.prHeader}>
            <Trophy
              size={16}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={theme.accent.torch}
            />
            <AgonText variant="eyebrow" tone="torch">
              MARCOS SUPERADOS NESTA SESSÃO
            </AgonText>
          </View>
          {prSets.map((st) => (
            <View
              key={st.id}
              style={[
                styles.prRow,
                { borderTopColor: theme.border.hairline },
              ]}
            >
              <AgonText variant="bodyStrong" tone="primary" style={styles.flex}>
                {st.exercise?.namePt ?? 'Exercício'}
              </AgonText>
              <AgonText variant="mono" tone="torch">
                {formatLoadDisplay(st.loadValue, st.loadUnit)} × {st.reps}
              </AgonText>
            </View>
          ))}
        </SurfaceCard>
      ) : null}

      {/* Worked Muscles Map */}
      {primaryMuscles.length > 0 ? (
        <SurfaceCard radius={radii.xl} padding={spacing.lg} style={styles.cardBlock}>
          <AgonText variant="eyebrow" tone="secondary">
            MAPA ANATÔMICO DA SESSÃO
          </AgonText>
          <MuscleBodyMap
            primaryMuscles={primaryMuscles}
            secondaryMuscles={secondaryMuscles}
            scale={0.76}
          />
        </SurfaceCard>
      ) : null}

      {/* 9:16 Shareable Editorial Card (ViewShot) */}
      <View style={styles.shareSection}>
        <AgonText variant="eyebrow" tone="secondary">
          CARTÃO COMPARTILHÁVEL · 9:16
        </AgonText>

        <ViewShot
          ref={shareCardRef}
          options={{ format: 'png', quality: 0.95 }}
          style={styles.shareShotWrap}
        >
          <View style={styles.shareCard916}>
            <Image
              source={odysseyAssets.monumentPath}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
            />
            <View
              style={[
                StyleSheet.absoluteFill,
                { backgroundColor: 'rgba(10, 13, 20, 0.70)' },
              ]}
            />
            <HalftoneOverlay opacity={0.06} />

            <View style={styles.shareInner}>
              <View style={styles.shareTop}>
                <AgonText variant="eyebrow" tone="onDarkScrim">
                  AGÔN · ODISSEIA LITOGRÁFICA
                </AgonText>
                <AgonText variant="caption" tone="onDarkScrim">
                  {formattedDate.toUpperCase()}
                </AgonText>
              </View>

              <View style={styles.shareMiddle}>
                <AgonText variant="display" tone="onDarkScrim" opticalAlign>
                  {session.routineNameSnapshot}
                </AgonText>
                <AgonText variant="body" tone="onDarkScrim">
                  {profile?.displayName ?? 'Atleta AGÔN'} ·{' '}
                  {profile?.homericTitle ?? 'Viajante do Egeu'}
                </AgonText>

                <View style={styles.shareMetricsRow}>
                  <View style={styles.shareMetricBox}>
                    <AgonText variant="numeric" tone="onDarkScrim">
                      {session.totalValidSets}
                    </AgonText>
                    <AgonText variant="eyebrow" tone="onDarkScrim">
                      SÉRIES
                    </AgonText>
                  </View>
                  <View style={styles.shareMetricBox}>
                    <AgonText variant="numeric" tone="onDarkScrim">
                      {Math.round(session.totalVolumeKg).toLocaleString('pt-BR')}
                    </AgonText>
                    <AgonText variant="eyebrow" tone="onDarkScrim">
                      KG EST.
                    </AgonText>
                  </View>
                  <View style={styles.shareMetricBox}>
                    <AgonText variant="numeric" tone="onDarkScrim">
                      {session.prCount}
                    </AgonText>
                    <AgonText variant="eyebrow" tone="onDarkScrim">
                      PRs
                    </AgonText>
                  </View>
                </View>
              </View>

              <View style={styles.shareFooter}>
                <AgonText variant="mono" tone="onDarkScrim">
                  {formatDurationMinutes(session.durationSeconds)} · 0–1 RIR
                </AgonText>
                <AgonText variant="eyebrow" tone="onDarkScrim">
                  COM.AGON.GYM
                </AgonText>
              </View>
            </View>
          </View>
        </ViewShot>
      </View>

      {/* Actions */}
      <View style={styles.actionsCol}>
        <TactileButton
          variant="primary"
          label={sharing ? 'Gerando imagem...' : 'Compartilhar Crônica (9:16)'}
          disabled={sharing}
          borderRadius={innerRadius}
          leftIcon={
            <Share2
              size={17}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={theme.ink.onCobalt}
            />
          }
          onPress={() => {
            void handleShareCard();
          }}
        />
        <TactileButton
          variant="secondary"
          label="Voltar à Arena"
          borderRadius={innerRadius}
          onPress={() => router.replace('/(tabs)')}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    gap: spacing.xl,
  },
  emptyRoot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  flex: {
    flex: 1,
  },
  heroCard: {
    minHeight: 196,
  },
  heroContent: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'flex-end',
    gap: spacing.xs,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(10, 13, 20, 0.72)',
    marginBottom: spacing.xs,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  statTile: {
    width: '48.5%',
    gap: 4,
  },
  cardBlock: {
    gap: spacing.md,
  },
  prHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  prRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  shareSection: {
    gap: spacing.sm,
  },
  shareShotWrap: {
    borderRadius: radii.xl,
    overflow: 'hidden',
  },
  shareCard916: {
    width: '100%',
    aspectRatio: 9 / 16,
    borderRadius: radii.xl,
    overflow: 'hidden',
  },
  shareInner: {
    flex: 1,
    padding: spacing.xl,
    justifyContent: 'space-between',
  },
  shareTop: {
    gap: 4,
  },
  shareMiddle: {
    gap: spacing.md,
  },
  shareMetricsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  shareMetricBox: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: 'rgba(243, 239, 230, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(243, 239, 230, 0.24)',
    alignItems: 'center',
    gap: 2,
  },
  shareFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(243, 239, 230, 0.22)',
    paddingTop: spacing.md,
  },
  actionsCol: {
    gap: spacing.sm,
  },
});
