import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ChevronDown,
  ChevronUp,
  Flame,
  Play,
  Shield,
  ShieldCheck,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AgonText,
  SurfaceCard,
  TactileButton,
  UpdateBanner,
} from '@/components/ui';
import {
  getLocalCompletedSessionDates,
  getLocalRoutinesWithExercises,
} from '@/data/localDb';
import { computeWeeklyStreak } from '@/domain/streakEngine';
import type { RoutineWithExercises } from '@/domain/types';
import { useAuthStore } from '@/features/auth/authStore';
import { ExerciseMotionFigure } from '@/features/exercises/ExerciseMotionFigure';
import { useActiveWorkoutStore } from '@/features/workout/activeWorkoutStore';
import {
  type ApkUpdateCheckResult,
  checkGithubApkUpdate,
  downloadAndInstallApk,
} from '@/services/apkUpdater';
import {
  checkAndFetchOtaUpdate,
  reloadToApplyOta,
} from '@/services/otaUpdater';
import { odysseyAssets } from '@/theme/assets';
import { useTheme } from '@/theme/ThemeProvider';
import { opticalOffsets, radii, spacing } from '@/theme/tokens';

const DAY_LABELS: Record<number, string> = {
  1: 'Segunda',
  2: 'Terça',
  3: 'Quarta',
  4: 'Quinta',
  5: 'Sexta',
  6: 'Sábado',
  7: 'Domingo',
};

function formatScheduledDays(days: number[]): string {
  if (!days || days.length === 0) return 'Flexível';
  return days.map((d) => DAY_LABELS[d] ?? String(d)).join(' e ');
}

export default function TreinoScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const userId = useAuthStore((s) => s.userId);
  const profile = useAuthStore((s) => s.profile);
  const activeSession = useActiveWorkoutStore((s) => s.session);
  const startWorkout = useActiveWorkoutStore((s) => s.startWorkout);
  const expandWorkout = useActiveWorkoutStore((s) => s.expandWorkout);

  const handleLaunchRoutine = (routine: RoutineWithExercises | undefined) => {
    if (activeSession) {
      expandWorkout();
      router.push('/workout/active');
      return;
    }
    if (!routine) return;
    startWorkout(routine, userId);
    router.push('/workout/active');
  };

  const [expandedRoutineId, setExpandedRoutineId] = useState<string | null>(
    null
  );
  const [otaReady, setOtaReady] = useState(false);
  const [apkUpdate, setApkUpdate] = useState<ApkUpdateCheckResult | null>(null);
  const [downloadPct, setDownloadPct] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      const [otaRes, apkRes] = await Promise.all([
        checkAndFetchOtaUpdate(),
        checkGithubApkUpdate(),
      ]);
      if (!active) return;
      if (otaRes.downloaded) setOtaReady(true);
      if (apkRes.hasUpdate) setApkUpdate(apkRes);
    })();
    return () => {
      active = false;
    };
  }, []);

  const weeklyGoal = profile?.weeklyGoal ?? 4;
  const recoveryShields = profile?.recoveryShields ?? 1;

  const { data: routines = [] } = useQuery<RoutineWithExercises[]>({
    queryKey: ['routines', userId ?? 'local'],
    queryFn: () => getLocalRoutinesWithExercises(userId),
  });

  const { data: streak } = useQuery({
    queryKey: ['streak', userId ?? 'local', weeklyGoal],
    queryFn: () => {
      const { completedDates, shieldDates } =
        getLocalCompletedSessionDates(userId);
      return computeWeeklyStreak(completedDates, shieldDates, weeklyGoal);
    },
  });

  const recommendedCode = streak?.nextRecommendedCode ?? 'A';
  const todayRoutine =
    routines.find((r) => r.code.toUpperCase() === recommendedCode) ??
    routines[0];

  const streakLabel =
    streak && streak.currentStreakWeeks > 0
      ? `CHAMA ACESA · ${streak.currentStreakWeeks} SEM`
      : 'OFENSIVA · META 4X';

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
      {/* Clean Calm Luxury Header (Zero Debug/Local Pills!) */}
      <View style={styles.headerRow}>
        <View>
          <AgonText variant="eyebrow" tone="cobalt">
            AGÔN · ODISSEIA
          </AgonText>
          <AgonText variant="display" opticalAlign>
            Treino
          </AgonText>
        </View>

        <View
          style={[
            styles.shieldPill,
            {
              backgroundColor: theme.bg.surface,
              borderColor: theme.border.hairline,
            },
          ]}
        >
          <Shield
            size={14}
            strokeWidth={opticalOffsets.iconStrokeWidth}
            color={theme.brand.cobalt}
          />
          <AgonText variant="bodyStrong" tone="primary" tabular>
            {recoveryShields}
          </AgonText>
        </View>
      </View>

      {/* Silent Update Banner */}
      {otaReady ? (
        <UpdateBanner
          kind="ota"
          onAction={() => {
            void reloadToApplyOta();
          }}
        />
      ) : apkUpdate?.hasUpdate && apkUpdate.apkDownloadUrl ? (
        <UpdateBanner
          kind="apk"
          versionLabel={apkUpdate.latestVersion}
          downloadingPct={downloadPct}
          onAction={() => {
            if (!apkUpdate.apkDownloadUrl) return;
            setDownloadPct(0);
            void downloadAndInstallApk(
              apkUpdate.apkDownloadUrl,
              apkUpdate.apkName ?? 'agon-update.apk',
              (pct) => setDownloadPct(pct)
            ).finally(() => setDownloadPct(null));
          }}
        />
      ) : null}

      {/* COMMANDING EDITORIAL HERO CARD (Today's Workout) */}
      <SurfaceCard padding={0} radius={radii.xl} style={styles.heroCard}>
        <View style={styles.heroArtWindow}>
          <Image
            source={odysseyAssets.torchTower}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            contentPosition={{ top: '10%', left: '50%' }}
          />
          <LinearGradient
            colors={[
              'rgba(14, 23, 41, 0.04)',
              'rgba(14, 23, 41, 0.22)',
              theme.bg.heroPanel,
            ]}
            locations={[0, 0.56, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.heroTopBadges}>
            <View style={styles.torchBadge}>
              <Flame
                size={13}
                strokeWidth={opticalOffsets.iconStrokeWidth}
                color="#F97316"
              />
              <AgonText variant="eyebrow" tone="onDarkScrim">
                {streakLabel}
              </AgonText>
            </View>

            <View style={styles.goalBadge}>
              <AgonText variant="bodyStrong" tone="onDarkScrim" tabular>
                {streak?.completedThisWeek ?? 0}/{weeklyGoal}
              </AgonText>
            </View>
          </View>
        </View>

        <View
          style={[
            styles.heroInkFooter,
            { backgroundColor: theme.bg.heroPanel },
          ]}
        >
          <View style={styles.heroTitleBlock}>
            <AgonText variant="eyebrow" style={styles.heroEyebrow}>
              {todayRoutine
                ? `${formatScheduledDays(todayRoutine.scheduledDays).toUpperCase()} · 0–1 RIR`
                : 'ANTERIOR / POSTERIOR · 0–1 RIR'}
            </AgonText>
            <AgonText variant="title" tone="onDarkScrim" opticalAlign>
              {todayRoutine?.name ?? 'Treino A — Anterior'}
            </AgonText>
            <AgonText
              variant="caption"
              style={styles.heroSub}
              numberOfLines={1}
              tabular
            >
              {todayRoutine
                ? `${todayRoutine.exercises.length} exercícios · ${todayRoutine.totalValidSets} séries · Placas (+0,5)`
                : '10 exercícios · 22 séries · Placas (+0,5)'}
            </AgonText>
          </View>

          <View style={styles.stampsRow}>
            {(
              streak?.weekStamps ?? [
                { key: 'SEG', dayIso: 1, label: 'A', done: false, isToday: false },
                { key: 'TER', dayIso: 2, label: 'B', done: false, isToday: false },
                { key: 'QUI', dayIso: 4, label: 'A', done: false, isToday: false },
                { key: 'SEX', dayIso: 5, label: 'B', done: false, isToday: false },
              ]
            ).map((stamp, idx) => {
              const isNextTarget =
                stamp.isToday ||
                (!stamp.done &&
                  (streak?.completedThisWeek ?? 0) === 0 &&
                  idx === 0);
              return (
                <View
                  key={stamp.key}
                  style={[
                    styles.stampCell,
                    {
                      backgroundColor: stamp.done
                        ? 'rgba(52, 211, 153, 0.16)'
                        : isNextTarget
                          ? 'rgba(37, 99, 235, 0.26)'
                          : 'rgba(255, 255, 255, 0.06)',
                      borderColor: stamp.done
                        ? 'rgba(52, 211, 153, 0.55)'
                        : isNextTarget
                          ? '#3B82F6'
                          : 'rgba(255, 255, 255, 0.12)',
                      borderWidth: isNextTarget ? 1.5 : 1,
                    },
                  ]}
                >
                  {isNextTarget ? <View style={styles.activeDot} /> : null}
                  <AgonText variant="eyebrow" style={styles.stampDayText}>
                    {stamp.key}
                  </AgonText>
                  <AgonText variant="bodyStrong" tone="onDarkScrim">
                    {stamp.label}
                  </AgonText>
                </View>
              );
            })}
          </View>

          <TactileButton
            variant="primary"
            label={
              activeSession
                ? `Retomar Treino ${activeSession.routineCode}`
                : `Iniciar Treino ${todayRoutine?.code ?? 'A'}`
            }
            borderRadius={radii.md}
            opticalOffsetX={opticalOffsets.playIconX}
            leftIcon={
              <Play
                size={16}
                strokeWidth={opticalOffsets.iconStrokeWidth}
                color={theme.ink.onCobalt}
                fill={theme.ink.onCobalt}
              />
            }
            onPress={() => handleLaunchRoutine(todayRoutine)}
          />
        </View>
      </SurfaceCard>

      {/* CLEAN GROUPED PROGRAM LIST (Zero Triple-Duplication!) */}
      <View style={styles.sectionHeader}>
        <AgonText variant="eyebrow" tone="secondary">
          PROGRAMA ANTERIOR / POSTERIOR
        </AgonText>
      </View>

      <SurfaceCard radius={radii.xl} padding={0}>
        {routines.map((routine, rIdx) => {
          const isExpanded = expandedRoutineId === routine.id;
          const isHeroRoutine = routine.id === todayRoutine?.id;
          return (
            <View
              key={routine.id}
              style={
                rIdx > 0
                  ? {
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: theme.border.hairline,
                    }
                  : undefined
              }
            >
              <View style={styles.programRow}>
                <Pressable
                  onPress={() =>
                    setExpandedRoutineId(isExpanded ? null : routine.id)
                  }
                  style={styles.programRowLeft}
                >
                  <View
                    style={[
                      styles.codeBadge,
                      {
                        backgroundColor: isHeroRoutine
                          ? theme.brand.cobalt
                          : theme.bg.cobaltTint,
                      },
                    ]}
                  >
                    <AgonText
                      variant="bodyStrong"
                      tone={isHeroRoutine ? 'onCobalt' : 'cobalt'}
                    >
                      {routine.code}
                    </AgonText>
                  </View>

                  <View style={styles.flex}>
                    <View style={styles.programTitleRow}>
                      <AgonText variant="bodyStrong" tone="primary">
                        {routine.name}
                      </AgonText>
                      {routine.updatedByAdminAt ? (
                        <ShieldCheck
                          size={13}
                          strokeWidth={opticalOffsets.iconStrokeWidth}
                          color={theme.brand.cobalt}
                        />
                      ) : null}
                    </View>
                    <AgonText variant="caption" tone="secondary" tabular>
                      {formatScheduledDays(routine.scheduledDays)} ·{' '}
                      {routine.exercises.length} ex · {routine.totalValidSets}{' '}
                      séries
                    </AgonText>
                  </View>
                </Pressable>

                <View style={styles.programRowActions}>
                  {!isHeroRoutine ? (
                    <Pressable
                      accessibilityLabel={`Iniciar ${routine.name}`}
                      onPress={() => handleLaunchRoutine(routine)}
                      style={[
                        styles.smallPlayBtn,
                        { backgroundColor: theme.bg.cobaltTint },
                      ]}
                    >
                      <Play
                        size={14}
                        strokeWidth={opticalOffsets.iconStrokeWidth}
                        color={theme.brand.cobalt}
                        fill={theme.brand.cobalt}
                        style={{ marginLeft: 1 }}
                      />
                    </Pressable>
                  ) : null}

                  <Pressable
                    accessibilityLabel="Ver exercícios"
                    onPress={() =>
                      setExpandedRoutineId(isExpanded ? null : routine.id)
                    }
                    style={styles.chevronBtn}
                  >
                    {isExpanded ? (
                      <ChevronUp
                        size={18}
                        strokeWidth={opticalOffsets.iconStrokeWidth}
                        color={theme.ink.secondary}
                      />
                    ) : (
                      <ChevronDown
                        size={18}
                        strokeWidth={opticalOffsets.iconStrokeWidth}
                        color={theme.ink.secondary}
                      />
                    )}
                  </Pressable>
                </View>
              </View>

              {isExpanded ? (
                <View
                  style={[
                    styles.exerciseList,
                    {
                      borderTopColor: theme.border.hairline,
                      backgroundColor: theme.bg.surfaceSubtle,
                    },
                  ]}
                >
                  {routine.exercises.map((item) => (
                    <View
                      key={item.id}
                      style={[
                        styles.exerciseRow,
                        { borderBottomColor: theme.border.hairline },
                      ]}
                    >
                      <ExerciseMotionFigure
                        animationAssetKey={
                          item.exercise?.animationAssetKey ?? 'fig_default'
                        }
                        size={38}
                        paused
                      />
                      <View style={styles.flex}>
                        <AgonText
                          variant="bodyStrong"
                          tone="primary"
                          numberOfLines={1}
                        >
                          {item.exercise?.namePt ?? 'Exercício'}
                        </AgonText>
                        <AgonText variant="caption" tone="secondary" tabular>
                          {item.includeWarmup
                            ? `W + ${item.targetSets}`
                            : `${item.targetSets}`}{' '}
                          séries · {item.targetRepsMin}–{item.targetRepsMax} reps
                          {' · '}
                          {item.loadUnit === 'plates' ? 'Placas' : 'kg'}
                        </AgonText>
                      </View>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          );
        })}
      </SurfaceCard>
    </ScrollView>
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  shieldPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    height: 36,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  heroCard: {
    overflow: 'hidden',
  },
  heroArtWindow: {
    height: 194,
    justifyContent: 'flex-start',
  },
  heroTopBadges: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
  },
  torchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(9, 12, 18, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  goalBadge: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(9, 12, 18, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  heroInkFooter: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.lg,
    gap: spacing.md,
  },
  heroTitleBlock: {
    gap: 3,
  },
  heroEyebrow: {
    color: 'rgba(245, 242, 235, 0.68)',
  },
  heroSub: {
    color: 'rgba(245, 242, 235, 0.78)',
  },
  stampsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  stampCell: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radii.md,
    alignItems: 'center',
    borderWidth: 1,
    gap: 2,
    position: 'relative',
  },
  activeDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: '#F97316',
  },
  stampDayText: {
    color: 'rgba(245, 242, 235, 0.68)',
    fontSize: 10,
  },
  sectionHeader: {
    marginTop: spacing.xs,
    marginBottom: -spacing.sm,
  },
  programRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.sm,
  },
  programRowLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  codeBadge: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  programTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  programRowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  smallPlayBtn: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevronBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exerciseList: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
