import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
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
  SlidersHorizontal,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AgonText,
  getCardInnerRadius,
  HalftoneOverlay,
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

  const heroInnerRadius = getCardInnerRadius(radii.xl, spacing.lg);
  const recommendedCode = streak?.nextRecommendedCode ?? 'A';
  const todayRoutine =
    routines.find((r) => r.code.toUpperCase() === recommendedCode) ??
    routines[0];

  const streakLabel =
    streak && streak.currentStreakWeeks > 0
      ? `A CHAMA ARDE · ${streak.currentStreakWeeks} ${streak.currentStreakWeeks === 1 ? 'SEMANA' : 'SEMANAS'}`
      : 'INICIE A CHAMA · META 4X';

  const isSynced = syncStatus === 'synced';

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg.canvas }}
      contentContainerStyle={[
        styles.container,
        {
          paddingTop: insets.top + spacing.lg,
          paddingBottom: insets.bottom + 112,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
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
              styles.statusPill,
              {
                backgroundColor: theme.bg.surfaceSubtle,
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
              styles.shieldPill,
              {
                backgroundColor: theme.bg.surfaceSubtle,
                borderColor: theme.border.hairline,
              },
            ]}
          >
            <Shield
              size={14}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={theme.brand.cobalt}
            />
            <AgonText variant="mono" tone="primary">
              {recoveryShields}
            </AgonText>
          </View>
        </View>
      </View>

      {/* Silent Update Banner (OTA or GitHub APK) */}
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

      {/* Chama da Torre Hero (ref_02) */}
      <SurfaceCard padding={0} radius={radii.xl} style={styles.heroCard}>
        <Image
          source={odysseyAssets.torchTower}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
        />
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: theme.overlay.scrim },
          ]}
        />
        <HalftoneOverlay opacity={0.05} />
        <View style={styles.heroContent}>
          <View style={styles.heroTopRow}>
            <View
              style={[
                styles.torchBadge,
                {
                  backgroundColor: 'rgba(10, 13, 20, 0.72)',
                  borderColor: 'rgba(243, 239, 230, 0.18)',
                },
              ]}
            >
              <Flame
                size={14}
                strokeWidth={opticalOffsets.iconStrokeWidth}
                color={theme.accent.torch}
              />
              <AgonText variant="eyebrow" tone="onDarkScrim">
                {streakLabel}
              </AgonText>
            </View>
            <AgonText variant="mono" tone="onDarkScrim">
              {streak?.completedThisWeek ?? 0}/{weeklyGoal}
            </AgonText>
          </View>

          <View style={styles.heroBottom}>
            <AgonText variant="eyebrow" tone="onDarkScrim">
              {todayRoutine
                ? `${formatScheduledDays(todayRoutine.scheduledDays).toUpperCase()} · 0–1 RIR`
                : 'ANTERIOR / POSTERIOR · 0–1 RIR'}
            </AgonText>
            <AgonText variant="title" tone="onDarkScrim" opticalAlign>
              {todayRoutine?.name ?? 'Treino A — Anterior'}
            </AgonText>
            <AgonText
              variant="caption"
              tone="onDarkScrim"
              style={styles.heroSub}
            >
              {todayRoutine
                ? `${todayRoutine.exercises.length} exercícios · ${todayRoutine.totalValidSets} séries válidas · Modo Placas (+0,5) & kg`
                : '10 exercícios · Modo Placas (+0,5) & kg'}
            </AgonText>

            <View style={styles.stampsRow}>
              {(
                streak?.weekStamps ?? [
                  { key: 'SEG', dayIso: 1, label: 'A', done: false, isToday: false },
                  { key: 'TER', dayIso: 2, label: 'B', done: false, isToday: false },
                  { key: 'QUI', dayIso: 4, label: 'A', done: false, isToday: false },
                  { key: 'SEX', dayIso: 5, label: 'B', done: false, isToday: false },
                ]
              ).map((stamp) => (
                <View
                  key={stamp.key}
                  style={[
                    styles.stampCell,
                    {
                      borderRadius: heroInnerRadius,
                      backgroundColor: stamp.done
                        ? 'rgba(52, 211, 153, 0.22)'
                        : stamp.isToday
                          ? 'rgba(59, 130, 246, 0.28)'
                          : 'rgba(243, 239, 230, 0.12)',
                      borderColor: stamp.done
                        ? 'rgba(52, 211, 153, 0.55)'
                        : stamp.isToday
                          ? 'rgba(59, 130, 246, 0.72)'
                          : 'rgba(243, 239, 230, 0.20)',
                    },
                  ]}
                >
                  <AgonText variant="eyebrow" tone="onDarkScrim">
                    {stamp.key}
                  </AgonText>
                  <AgonText variant="mono" tone="onDarkScrim">
                    {stamp.label}
                  </AgonText>
                </View>
              ))}
            </View>

            <TactileButton
              variant="primary"
              label={
                activeSession
                  ? `Retomar Treino ${activeSession.routineCode}`
                  : `Iniciar Treino ${todayRoutine?.code ?? 'A'}`
              }
              borderRadius={heroInnerRadius}
              opticalOffsetX={opticalOffsets.playIconX}
              leftIcon={
                <Play
                  size={17}
                  strokeWidth={opticalOffsets.iconStrokeWidth}
                  color={theme.ink.onCobalt}
                  fill={theme.ink.onCobalt}
                />
              }
              onPress={() => handleLaunchRoutine(todayRoutine)}
              style={styles.startBtn}
            />
          </View>
        </View>
      </SurfaceCard>

      <View style={styles.sectionHeader}>
        <AgonText variant="eyebrow" tone="secondary">
          MINHAS ROTINAS · ANTERIOR / POSTERIOR 4X
        </AgonText>
        <SlidersHorizontal
          size={16}
          strokeWidth={opticalOffsets.iconStrokeWidth}
          color={theme.ink.secondary}
        />
      </View>

      <View style={styles.routineList}>
        {routines.map((routine) => {
          const isExpanded = expandedRoutineId === routine.id;
          return (
            <SurfaceCard key={routine.id} radius={radii.xl} padding={spacing.lg}>
              <Pressable
                onPress={() =>
                  setExpandedRoutineId(isExpanded ? null : routine.id)
                }
                style={styles.routinePressable}
              >
                <View style={styles.routineTop}>
                  <View style={styles.routineTitleRow}>
                    <AgonText variant="eyebrow" tone="cobalt">
                      {routine.name.toUpperCase()}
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
                          size={12}
                          strokeWidth={opticalOffsets.iconStrokeWidth}
                          color={theme.brand.cobalt}
                        />
                        <AgonText variant="caption" tone="cobalt">
                          Admin
                        </AgonText>
                      </View>
                    ) : null}
                  </View>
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
                </View>

                <AgonText variant="caption" tone="secondary">
                  {formatScheduledDays(routine.scheduledDays)}
                </AgonText>

                {routine.description ? (
                  <AgonText
                    variant="body"
                    tone="secondary"
                    style={styles.routineFocus}
                  >
                    {routine.description}
                  </AgonText>
                ) : null}

                <View
                  style={[
                    styles.routineFooter,
                    { borderTopColor: theme.border.hairline },
                  ]}
                >
                  <AgonText variant="mono" tone="primary">
                    {routine.exercises.length} exercícios
                  </AgonText>
                  <AgonText variant="mono" tone="secondary">
                    {routine.totalValidSets} séries válidas
                  </AgonText>
                </View>
              </Pressable>

              <TactileButton
                variant="secondary"
                label={`Iniciar ${routine.name}`}
                borderRadius={getCardInnerRadius(radii.xl, spacing.lg)}
                opticalOffsetX={opticalOffsets.playIconX}
                leftIcon={
                  <Play
                    size={15}
                    strokeWidth={opticalOffsets.iconStrokeWidth}
                    color={theme.brand.cobalt}
                    fill={theme.brand.cobalt}
                  />
                }
                onPress={() => handleLaunchRoutine(routine)}
                style={{ marginTop: spacing.md }}
              />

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
                        <AgonText variant="mono" tone="cobalt">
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
                          <AgonText variant="mono" tone="secondary">
                            {item.loadUnit === 'plates'
                              ? 'PLACAS'
                              : item.loadUnit.toUpperCase()}
                          </AgonText>
                        </View>
                      </View>

                      <View style={styles.exerciseMetaRow}>
                        <AgonText variant="mono" tone="secondary">
                          {item.includeWarmup ? `W + ${item.targetSets}` : `${item.targetSets}`} séries
                        </AgonText>
                        <AgonText variant="mono" tone="secondary">
                          {item.targetRepsMin}–{item.targetRepsMax} reps
                          {item.isUnilateral ? ' / lado' : ''}
                        </AgonText>
                        <AgonText variant="mono" tone="secondary">
                          {item.restSeconds}s
                        </AgonText>
                      </View>

                      {item.notesFixed ? (
                        <AgonText variant="caption" tone="secondary">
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
    gap: spacing.xl,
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
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1,
    minHeight: 36,
  },
  shieldPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1,
    minHeight: 36,
  },
  heroCard: {
    minHeight: 310,
  },
  heroContent: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'space-between',
    gap: spacing.xl,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  torchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  heroBottom: {
    gap: spacing.sm,
  },
  heroSub: {
    opacity: 0.9,
  },
  stampsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  stampCell: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    gap: 2,
  },
  startBtn: {
    marginTop: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: -spacing.md,
  },
  routineList: {
    gap: spacing.md,
  },
  routinePressable: {
    gap: spacing.xs,
  },
  routineTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  routineTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
    flexWrap: 'wrap',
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
  routineFocus: {
    marginTop: 2,
    marginBottom: spacing.sm,
  },
  routineFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: spacing.md,
    borderTopWidth: 1,
  },
  exerciseList: {
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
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
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.sm,
    borderWidth: 1,
  },
  exerciseMetaRow: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingLeft: 28,
  },
});
