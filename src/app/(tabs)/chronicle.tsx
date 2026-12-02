import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Trophy } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AgonText, SurfaceCard } from '@/components/ui';
import {
  getLocalExerciseEvolution,
  getLocalExercises,
  getLocalPrMural,
  getLocalSessionsForChronicle,
  getLocalWeeklyMuscleVolume,
} from '@/data/localDb';
import { formatLoadDisplay } from '@/domain/strengthMath';
import type { MuscleSlug } from '@/domain/types';
import { useAuthStore } from '@/features/auth/authStore';
import { ConsistencyHeatmap } from '@/features/chronicle/components/ConsistencyHeatmap';
import {
  type EvolutionChartPoint,
  EvolutionLineChart,
} from '@/features/chronicle/components/EvolutionLineChart';
import { MonthlyCalendarCard } from '@/features/chronicle/components/MonthlyCalendarCard';
import { MuscleBodyMap } from '@/features/exercises/MuscleBodyMap';
import { odysseyAssets } from '@/theme/assets';
import { useTheme } from '@/theme/ThemeProvider';
import { opticalOffsets, radii, spacing } from '@/theme/tokens';

const MUSCLE_LABELS_PT: Record<MuscleSlug, string> = {
  deltoids: 'Deltoides',
  chest: 'Peitoral',
  biceps: 'Bíceps',
  forearm: 'Antebraço',
  quadriceps: 'Quadríceps',
  gluteal: 'Glúteos',
  abs: 'Abdômen',
  'upper-back': 'Dorsal / Costas',
  trapezius: 'Trapézio',
  triceps: 'Tríceps',
  hamstring: 'Posterior de Coxa',
  calves: 'Panturrilhas',
  obliques: 'Oblíquos',
};

export default function ChronicleScreen() {
  const { isDark, theme } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const userId = useAuthStore((s) => s.userId);
  const weeklyGoal = useAuthStore((s) => s.profile?.weeklyGoal ?? 4);

  const exercises = useMemo(() => getLocalExercises(), []);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>(
    exercises[0]?.id ?? ''
  );
  const [metricMode, setMetricMode] = useState<'e1rm' | 'load'>('e1rm');

  const { data: sessions = [] } = useQuery({
    queryKey: ['chronicle-sessions', userId ?? 'local'],
    queryFn: () => getLocalSessionsForChronicle(userId),
  });

  const { data: muscleVolume = [] } = useQuery({
    queryKey: ['chronicle-muscle-volume', userId ?? 'local'],
    queryFn: () => getLocalWeeklyMuscleVolume(userId),
  });

  const { data: prMural = [] } = useQuery({
    queryKey: ['chronicle-pr-mural', userId ?? 'local'],
    queryFn: () => getLocalPrMural(userId),
  });

  const { data: evolution = [] } = useQuery({
    queryKey: ['chronicle-evolution', selectedExerciseId, userId ?? 'local'],
    queryFn: () => getLocalExerciseEvolution(selectedExerciseId, userId),
    enabled: Boolean(selectedExerciseId),
  });

  const kpis = useMemo(() => {
    const now = Date.now();
    const weekAgo = now - 7 * 86_400_000;
    const monthAgo = now - 30 * 86_400_000;

    let validSets7d = 0;
    let sessions30d = 0;
    let totalPrs30d = 0;

    for (const s of sessions) {
      const ts = new Date(s.startedAt).getTime();
      if (ts >= weekAgo && !s.isRecoveryShield) {
        validSets7d += s.totalValidSets;
      }
      if (ts >= monthAgo && !s.isRecoveryShield) {
        sessions30d += 1;
        totalPrs30d += s.prCount;
      }
    }

    const expected30d = Math.max(4, Math.round((weeklyGoal / 7) * 30));
    const adherencePct = Math.min(
      100,
      Math.round((sessions30d / expected30d) * 100)
    );

    return {
      validSets7d,
      sessions30d,
      expected30d,
      adherencePct,
      totalPrs30d,
    };
  }, [sessions, weeklyGoal]);

  const selectedExercise = exercises.find((e) => e.id === selectedExerciseId);

  const chartPoints: EvolutionChartPoint[] = useMemo(
    () =>
      evolution.map((pt) => ({
        label: new Date(pt.dateIso).toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
        }),
        value: metricMode === 'e1rm' ? pt.bestE1rm : pt.maxLoad,
        isPr: pt.isPr,
      })),
    [evolution, metricMode]
  );

  const primaryWorkedMuscles = muscleVolume
    .filter((m) => m.validSets >= 3)
    .map((m) => m.muscle);
  const secondaryWorkedMuscles = muscleVolume
    .filter((m) => m.validSets > 0 && m.validSets < 3)
    .map((m) => m.muscle);
  const maxMuscleSets = Math.max(1, muscleVolume[0]?.validSets ?? 1);

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg.canvas }}>
      <ScrollView
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: insets.top + spacing.lg,
            paddingBottom: insets.bottom + spacing.xxl,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View>
          <AgonText variant="eyebrow" tone="secondary">
            JORNADA, FREQUÊNCIA & PROGRESSO
          </AgonText>
          <AgonText variant="display" opticalAlign>
            Crônica
          </AgonText>
        </View>

        {/* Split Editorial Journey Banner (Zero White Text Over Clouds!) */}
        <SurfaceCard padding={0} radius={radii.xl} style={styles.journeyCard}>
          <View
            style={[
              styles.journeyArtWindow,
              { backgroundColor: theme.brand.cobaltDeep },
            ]}
          >
            <Image
              source={odysseyAssets.monumentPath}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              contentPosition={{ top: '12%', left: '50%' }}
            />
            <LinearGradient
              colors={['rgba(14, 23, 41, 0.04)', 'rgba(14, 23, 41, 0.25)', theme.bg.heroPanel]}
              locations={[0, 0.56, 1]}
              style={StyleSheet.absoluteFill}
            />
          </View>
          <View
            style={[
              styles.journeyContent,
              { backgroundColor: theme.bg.heroPanel },
            ]}
          >
            <AgonText variant="eyebrow" style={styles.heroEyebrow} tabular>
              MAPA DE CONSTÂNCIA · {sessions.length}{' '}
              {sessions.length === 1 ? 'SESSÃO' : 'SESSÕES'}
            </AgonText>
            <AgonText variant="title" tone="onDarkScrim" opticalAlign>
              A Estrada até a Torre
            </AgonText>
            <AgonText variant="caption" style={styles.heroSub}>
              Heatmap semestral, calendário A/B, mapa muscular semanal e mural
              de recordes.
            </AgonText>
          </View>
        </SurfaceCard>

        {/* Live 3-KPI Architectural Triptych */}
        <View style={styles.kpiRow}>
          <SurfaceCard radius={radii.lg} padding={spacing.md} style={styles.kpiTile}>
            <AgonText variant="eyebrow" tone="secondary">
              SÉRIES 7D
            </AgonText>
            <AgonText variant="title" tone="cobalt" tabular style={styles.kpiNum}>
              {kpis.validSets7d}
            </AgonText>
            <AgonText variant="caption" tone="secondary">
              0–1 RIR
            </AgonText>
          </SurfaceCard>

          <SurfaceCard radius={radii.lg} padding={spacing.md} style={styles.kpiTile}>
            <AgonText variant="eyebrow" tone="secondary">
              CONSTÂNCIA
            </AgonText>
            <AgonText variant="title" tone="primary" tabular style={styles.kpiNum}>
              {kpis.adherencePct}%
            </AgonText>
            <AgonText variant="caption" tone="secondary" tabular>
              {kpis.sessions30d}/{kpis.expected30d} (30d)
            </AgonText>
          </SurfaceCard>

          <SurfaceCard radius={radii.lg} padding={spacing.md} style={styles.kpiTile}>
            <AgonText variant="eyebrow" tone="secondary">
              PRs (30D)
            </AgonText>
            <AgonText variant="title" tone="torch" tabular style={styles.kpiNum}>
              {kpis.totalPrs30d}
            </AgonText>
            <AgonText variant="caption" tone="secondary">
              Recordes
            </AgonText>
          </SurfaceCard>
        </View>

        {/* GitHub-Style 6-Month Heatmap */}
        <ConsistencyHeatmap sessions={sessions} weeks={26} />

        {/* Interactive Monthly Calendar */}
        <MonthlyCalendarCard
          sessions={sessions}
          onSelectSession={(sessionId) =>
            router.push(`/workout/chronicle/${sessionId}`)
          }
        />

        {/* Weekly Muscle Volume Map */}
        <SurfaceCard radius={radii.xl} padding={spacing.lg} style={styles.blockCard}>
          <AgonText variant="eyebrow" tone="secondary">
            VOLUME MUSCULAR SEMANAL (ÚLTIMOS 7 DIAS)
          </AgonText>

          <MuscleBodyMap
            primaryMuscles={primaryWorkedMuscles}
            secondaryMuscles={secondaryWorkedMuscles}
            scale={0.76}
          />

          {muscleVolume.length === 0 ? (
            <AgonText variant="caption" tone="secondary">
              Conclua um treino para iluminar seu mapa anatômico semanal.
            </AgonText>
          ) : (
            <View style={styles.barsList}>
              {muscleVolume.slice(0, 8).map((entry) => (
                <View key={entry.muscle} style={styles.barRow}>
                  <View style={styles.barLabelRow}>
                    <AgonText variant="caption" tone="primary">
                      {MUSCLE_LABELS_PT[entry.muscle] ?? entry.muscle}
                    </AgonText>
                    <AgonText variant="mono" tone="cobalt">
                      {entry.validSets} séries
                    </AgonText>
                  </View>
                  <View
                    style={[
                      styles.barTrack,
                      { backgroundColor: theme.bg.surfaceSubtle },
                    ]}
                  >
                    <View
                      style={[
                        styles.barFill,
                        {
                          width: `${Math.max(8, Math.round((entry.validSets / maxMuscleSets) * 100))}%`,
                          backgroundColor: theme.brand.cobalt,
                        },
                      ]}
                    />
                  </View>
                </View>
              ))}
            </View>
          )}
        </SurfaceCard>

        {/* Exercise Evolution Chart */}
        <SurfaceCard radius={radii.xl} padding={spacing.lg} style={styles.blockCard}>
          <View style={styles.evoHeader}>
            <AgonText variant="eyebrow" tone="secondary">
              EVOLUÇÃO POR EXERCÍCIO
            </AgonText>
            <View style={styles.metricToggle}>
              <Pressable
                onPress={() => setMetricMode('e1rm')}
                style={[
                  styles.togglePill,
                  {
                    backgroundColor:
                      metricMode === 'e1rm'
                        ? theme.brand.cobalt
                        : theme.bg.surfaceSubtle,
                  },
                ]}
              >
                <AgonText
                  variant="caption"
                  tone={metricMode === 'e1rm' ? 'onCobalt' : 'secondary'}
                >
                  e1RM
                </AgonText>
              </Pressable>
              <Pressable
                onPress={() => setMetricMode('load')}
                style={[
                  styles.togglePill,
                  {
                    backgroundColor:
                      metricMode === 'load'
                        ? theme.brand.cobalt
                        : theme.bg.surfaceSubtle,
                  },
                ]}
              >
                <AgonText
                  variant="caption"
                  tone={metricMode === 'load' ? 'onCobalt' : 'secondary'}
                >
                  Carga
                </AgonText>
              </Pressable>
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.exChipsRow}
          >
            {exercises.map((ex) => {
              const active = ex.id === selectedExerciseId;
              return (
                <Pressable
                  key={ex.id}
                  onPress={() => setSelectedExerciseId(ex.id)}
                  style={[
                    styles.exChip,
                    {
                      backgroundColor: active
                        ? theme.brand.cobalt
                        : theme.bg.surfaceSubtle,
                      borderColor: active
                        ? theme.brand.cobalt
                        : theme.border.hairline,
                    },
                  ]}
                >
                  <AgonText
                    variant="caption"
                    tone={active ? 'onCobalt' : 'secondary'}
                    numberOfLines={1}
                  >
                    {ex.namePt}
                  </AgonText>
                </Pressable>
              );
            })}
          </ScrollView>

          <EvolutionLineChart
            points={chartPoints}
            unitLabel={
              selectedExercise?.defaultLoadUnit === 'plates'
                ? metricMode === 'e1rm'
                  ? 'pl (e1RM)'
                  : 'pl'
                : metricMode === 'e1rm'
                  ? 'kg (e1RM)'
                  : 'kg'
            }
            emptyMessage="Registre ao menos 1 sessão deste exercício para visualizar a curva de evolução."
          />
        </SurfaceCard>

        {/* PR Mural */}
        <SurfaceCard radius={radii.xl} padding={spacing.lg} style={styles.blockCard}>
          <View style={styles.prTitleRow}>
            <Trophy
              size={16}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={theme.accent.torch}
            />
            <AgonText variant="eyebrow" tone="torch">
              MURAL DE RECORDES PESSOAIS (PRs)
            </AgonText>
          </View>

          {prMural.length === 0 ? (
            <AgonText variant="caption" tone="secondary">
              Seus melhores levantamentos em placas e kg aparecerão gravados
              aqui após o primeiro treino.
            </AgonText>
          ) : (
            prMural.slice(0, 12).map((pr) => (
              <View
                key={pr.exerciseId}
                style={[
                  styles.prRow,
                  { borderTopColor: theme.border.hairline },
                ]}
              >
                <View style={styles.flex}>
                  <AgonText variant="bodyStrong" tone="primary">
                    {pr.exerciseNamePt}
                  </AgonText>
                  <AgonText variant="caption" tone="secondary">
                    e1RM {pr.bestE1rm.toFixed(1).replace('.', ',')}{' '}
                    {pr.loadUnit === 'plates' ? 'pl' : pr.loadUnit}
                  </AgonText>
                </View>
                <AgonText variant="mono" tone="cobalt">
                  {formatLoadDisplay(pr.bestLoad, pr.loadUnit)} × {pr.bestReps}
                </AgonText>
              </View>
            ))
          )}
        </SurfaceCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  flex: {
    flex: 1,
  },
  journeyCard: {
    overflow: 'hidden',
  },
  journeyArtWindow: {
    height: 174,
  },
  journeyContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.lg,
    gap: 4,
  },
  heroEyebrow: {
    color: 'rgba(245, 242, 235, 0.68)',
  },
  heroSub: {
    color: 'rgba(245, 242, 235, 0.78)',
  },
  kpiRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  kpiTile: {
    flex: 1,
    gap: 2,
  },
  kpiNum: {
    fontSize: 30,
    lineHeight: 34,
  },
  blockCard: {
    gap: spacing.md,
  },
  barsList: {
    gap: spacing.sm,
  },
  barRow: {
    gap: 4,
  },
  barLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  barTrack: {
    height: 8,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: radii.pill,
  },
  evoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metricToggle: {
    flexDirection: 'row',
    gap: 6,
  },
  togglePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  exChipsRow: {
    gap: spacing.xs,
  },
  exChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radii.pill,
    borderWidth: 1,
    maxWidth: 210,
  },
  prTitleRow: {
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
});
