import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ChevronDown,
  ChevronUp,
  CloudCheck,
  CloudOff,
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
  const syncStatus = useAuthStore((s) => s.syncStatus);
  const pendingSyncCount = useAuthStore((s) => s.pendingSyncCount);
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
      ? `CHAMA ACESA · ${streak.currentStreakWeeks} ${streak.currentStreakWeeks === 1 ? 'SEMANA' : 'SEMANAS'}`
      : 'OFENSIVA · META 4X';

  const isSynced = syncStatus === 'synced';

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
      {/* Top Editorial Header */}
      <View style={styles.headerRow}>
        <View>
          <AgonText variant="eyebrow" tone="secondary">
            OFENSIVA SEMANAL · AGÔN
          </AgonText>
          <AgonText variant="display" opticalAlign>
            Treino
          </AgonText>
        </View>

        <View style={styles.headerPills}>
          <View
            style={[
              styles.metaPill,
              {
                backgroundColor: theme.bg.surface,
                borderColor: theme.border.hairline,
              },
            ]}
          >
            {isSynced ? (
              <CloudCheck
                size={14}
                strokeWidth={opticalOffsets.iconStrokeWidth}
                color={theme.accent.laurel}
              />
            ) : (
              <CloudOff
                size={14}
                strokeWidth={opticalOffsets.iconStrokeWidth}
                color={theme.ink.secondary}
              />
            )}
            <AgonText variant="caption" tone="secondary">
              {isSynced
                ? 'Sync'
                : pendingSyncCount > 0
                  ? `${pendingSyncCount} pend.`
                  : 'Local'}
            </AgonText>
          </View>

          <View
            style={[
              styles.metaPill,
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

      {/* SPLIT EDITORIAL HERO CARD — Unobstructed Art Window + Solid Deep Ink Panel */}
      <SurfaceCard padding={0} radius={radii.xl} style={styles.heroCard}>
        {/* Top Unobstructed Lithograph Window (ref_02 — anchored high to reveal blazing flame!) */}
        <View style={styles.heroArtWindow}>
          <Image
            source={odysseyAssets.torchTower}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            contentPosition={{ top: '10%', left: '50%' }}
          />
          <LinearGradient
            colors={['rgba(14, 23, 41, 0.04)', 'rgba(14, 23, 41, 0.22)', theme.bg.heroPanel]}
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

        {/* Solid Deep Aegean-Obsidian Typography & Action Zone (Zero Text Over Stone!) */}
        <View style={[styles.heroInkFooter, { backgroundColor: theme.bg.heroPanel }]}>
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

      {/* Routines Section */}
      <View style={styles.sectionHeader}>
        <AgonText variant="eyebrow" tone="secondary">
          MINHAS ROTINAS · ANTERIOR / POSTERIOR 4X
        </AgonText>
      </View>

      <View style={styles.routineList}>
        {routines.map((routine) => {
          const isExpanded = expandedRoutineId === routine.id;
          return (
            <SurfaceCard key={routine.id} radius={radii.xl} padding={spacing.lg}>
              <View style={styles.routineRowHeader}>
                <Pressable
                  onPress={() =>
                    setExpandedRoutineId(isExpanded ? null : routine.id)
                  }
                  style={styles.routineTitleArea}
                >
                  <View style={styles.routineEyebrowRow}>
                    <AgonText variant="eyebrow" tone="cobalt">
                      {formatScheduledDays(routine.scheduledDays).toUpperCase()}
                    </AgonText>
                    {routine.updatedByAdminAt ? (
                      <View
                        style={[
                          styles.adminBadge,
                          {
                            backgroundColor: theme.bg.cobaltTint,
                            borderColor: theme.border.cobalt,
                          },
                        ]}
                      >
                        <ShieldCheck
                          size={11}
                          strokeWidth={opticalOffsets.iconStrokeWidth}
                          color={theme.brand.cobalt}
                        />
                        <AgonText variant="caption" tone="cobalt">
                          Admin
                        </AgonText>
                      </View>
                    ) : null}
                  </View>

                  <AgonText variant="section" tone="primary">
                    {routine.name}
                  </AgonText>

                  {routine.description ? (
                    <AgonText
                      variant="caption"
                      tone="secondary"
                      numberOfLines={2}
                    >
                      {routine.description}
                    </AgonText>
                  ) : null}
                </Pressable>

                {/* Crisp Inline Play CTA */}
                <Pressable
                  accessibilityLabel={`Iniciar ${routine.name}`}
                  onPress={() => handleLaunchRoutine(routine)}
                  style={[
                    styles.inlinePlayBtn,
                    { backgroundColor: theme.brand.cobalt },
                  ]}
                >
                  <Play
                    size={16}
                    strokeWidth={opticalOffsets.iconStrokeWidth}
                    color={theme.ink.onCobalt}
                    fill={theme.ink.onCobalt}
                    style={{ marginLeft: 2 }}
                  />
                </Pressable>
              </View>

              <Pressable
                onPress={() =>
                  setExpandedRoutineId(isExpanded ? null : routine.id)
                }
                style={[
                  styles.routineFooter,
                  { borderTopColor: theme.border.hairline },
                ]}
              >
                <AgonText variant="caption" tone="primary" tabular>
                  {routine.exercises.length} exercícios · {routine.totalValidSets}{' '}
                  séries válidas
                </AgonText>
                <View style={styles.expandHint}>
                  <AgonText variant="caption" tone="cobalt">
                    {isExpanded ? 'Ocultar' : 'Ver ficha'}
                  </AgonText>
                  {isExpanded ? (
                    <ChevronUp
                      size={16}
                      strokeWidth={opticalOffsets.iconStrokeWidth}
                      color={theme.brand.cobalt}
                    />
                  ) : (
                    <ChevronDown
                      size={16}
                      strokeWidth={opticalOffsets.iconStrokeWidth}
                      color={theme.brand.cobalt}
                    />
                  )}
                </View>
              </Pressable>

              {isExpanded ? (
                <View
                  style={[
                    styles.exerciseList,
                    { borderTopColor: theme.border.hairline },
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
                      <View style={styles.exerciseRowTop}>
                        <AgonText variant="caption" tone="cobalt" tabular>
                          {String(item.sortOrder).padStart(2, '0')}
                        </AgonText>
                        <AgonText
                          variant="bodyStrong"
                          tone="primary"
                          style={styles.exerciseName}
                        >
                          {item.exercise?.namePt ?? 'Exercício'}
                        </AgonText>
                        <View
                          style={[
                            styles.unitChip,
                            {
                              backgroundColor: theme.bg.surfaceSubtle,
                              borderColor: theme.border.hairline,
                            },
                          ]}
                        >
                          <AgonText variant="eyebrow" tone="secondary">
                            {item.loadUnit === 'plates'
                              ? 'PL'
                              : item.loadUnit.toUpperCase()}
                          </AgonText>
                        </View>
                      </View>

                      <AgonText
                        variant="caption"
                        tone="secondary"
                        tabular
                        style={styles.exerciseMetaText}
                      >
                        {item.includeWarmup
                          ? `W + ${item.targetSets}`
                          : `${item.targetSets}`}{' '}
                        séries · {item.targetRepsMin}–{item.targetRepsMax} reps
                        {item.isUnilateral ? '/lado' : ''} · {item.restSeconds}s
                      </AgonText>

                      {item.notesFixed ? (
                        <AgonText
                          variant="caption"
                          tone="secondary"
                          style={styles.exerciseNoteText}
                        >
                          {item.notesFixed}
                        </AgonText>
                      ) : null}
                    </View>
                  ))}
                </View>
              ) : null}
            </SurfaceCard>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  headerPills: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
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
  routineList: {
    gap: spacing.md,
  },
  routineRowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  routineTitleArea: {
    flex: 1,
    gap: 3,
  },
  routineEyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  adminBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  inlinePlayBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  routineFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  expandHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  exerciseList: {
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
  },
  exerciseRow: {
    paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 4,
  },
  exerciseRowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  exerciseName: {
    flex: 1,
  },
  unitChip: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.sm,
    borderWidth: 1,
  },
  exerciseMetaText: {
    paddingLeft: 24,
  },
  exerciseNoteText: {
    paddingLeft: 24,
    opacity: 0.85,
  },
});
