import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  Check,
  CheckCircle2,
  ChevronDown,
  Flame,
  Info,
  Minus,
  Plus,
  Timer,
  Trash2,
  TrendingUp,
  Trophy,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AgonText,
  RollingNumberTicker,
  SurfaceCard,
  TactileButton,
} from '@/components/ui';
import { getLocalExercises } from '@/data/localDb';
import { formatLoadDisplay } from '@/domain/strengthMath';
import type { Exercise, RirValue, SetType } from '@/domain/types';
import { useAuthStore } from '@/features/auth/authStore';
import { getSwapCandidatesForExercise } from '@/features/exercises/catalogFallback';
import { ExerciseMotionFigure } from '@/features/exercises/ExerciseMotionFigure';
import { MuscleBodyMap } from '@/features/exercises/MuscleBodyMap';
import {
  type ActiveExerciseItem,
  useActiveWorkoutStore,
} from '@/features/workout/activeWorkoutStore';
import { ExpandableRestPill } from '@/features/workout/components/ExpandableRestPill';
import { useTheme } from '@/theme/ThemeProvider';
import {
  concentricRadius,
  fontFamilies,
  opticalOffsets,
  radii,
  spacing,
} from '@/theme/tokens';

function formatElapsed(startedAtIso: string): string {
  const diffSec = Math.max(
    0,
    Math.floor((Date.now() - new Date(startedAtIso).getTime()) / 1000)
  );
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function parseLocaleNumber(text: string): number {
  const normalized = text.replace(',', '.').replace(/[^0-9.]/g, '');
  const val = Number.parseFloat(normalized);
  return Number.isFinite(val) ? val : 0;
}

function nextRirValue(current: RirValue | null): RirValue {
  if (current === null || current >= 2) return 0;
  if (current === 0) return 1;
  return 2;
}

function setTypeLabel(type: SetType, warmupLabel?: 'W1' | 'W2'): string {
  if (type === 'W' && warmupLabel) return warmupLabel;
  return type;
}

export default function ActiveWorkoutScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const userId = useAuthStore((s) => s.userId);
  const session = useActiveWorkoutStore((s) => s.session);
  const toggleSetComplete = useActiveWorkoutStore((s) => s.toggleSetComplete);
  const updateSetLoad = useActiveWorkoutStore((s) => s.updateSetLoad);
  const stepSetLoad = useActiveWorkoutStore((s) => s.stepSetLoad);
  const updateSetReps = useActiveWorkoutStore((s) => s.updateSetReps);
  const cycleSetType = useActiveWorkoutStore((s) => s.cycleSetType);
  const setSetRir = useActiveWorkoutStore((s) => s.setSetRir);
  const addSet = useActiveWorkoutStore((s) => s.addSet);
  const toggleExerciseUnit = useActiveWorkoutStore((s) => s.toggleExerciseUnit);
  const insertAutoWarmup = useActiveWorkoutStore((s) => s.insertAutoWarmup);
  const moveExercise = useActiveWorkoutStore((s) => s.moveExercise);
  const swapExercise = useActiveWorkoutStore((s) => s.swapExercise);
  const startRestTimer = useActiveWorkoutStore((s) => s.startRestTimer);
  const adjustRestTimer = useActiveWorkoutStore((s) => s.adjustRestTimer);
  const skipRestTimer = useActiveWorkoutStore((s) => s.skipRestTimer);
  const minimizeWorkout = useActiveWorkoutStore((s) => s.minimizeWorkout);
  const discardWorkout = useActiveWorkoutStore((s) => s.discardWorkout);
  const finishWorkout = useActiveWorkoutStore((s) => s.finishWorkout);

  const [elapsedLabel, setElapsedLabel] = useState('00:00');
  const [finishing, setFinishing] = useState(false);
  const [techniqueExercise, setTechniqueExercise] =
    useState<ActiveExerciseItem | null>(null);
  const [swapTarget, setSwapTarget] = useState<ActiveExerciseItem | null>(null);

  const localExercises = useMemo(() => getLocalExercises(), []);

  useEffect(() => {
    if (!session) return;
    setElapsedLabel(formatElapsed(session.startedAt));
    const timer = setInterval(() => {
      setElapsedLabel(formatElapsed(session.startedAt));
    }, 1000);
    return () => clearInterval(timer);
  }, [session?.startedAt]);

  if (!session) {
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
        <AgonText variant="title">Nenhum treino em andamento</AgonText>
        <TactileButton
          variant="primary"
          label="Voltar para Treino"
          onPress={() => router.replace('/(tabs)')}
        />
      </View>
    );
  }

  const completedValidSets = session.exercises.reduce(
    (sum, ex) =>
      sum + ex.sets.filter((s) => s.completed && s.setType !== 'W').length,
    0
  );

  const restActive =
    session.restEndTimestampMs !== null &&
    session.restEndTimestampMs > Date.now();

  const handleMinimize = () => {
    minimizeWorkout();
    router.back();
  };

  const handleDiscard = () => {
    Alert.alert(
      'Descartar treino?',
      'As séries registradas nesta sessão serão removidas.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Descartar',
          style: 'destructive',
          onPress: () => {
            discardWorkout();
            router.replace('/(tabs)');
          },
        },
      ]
    );
  };

  const handleFinish = async () => {
    if (completedValidSets === 0) {
      Alert.alert(
        'Nenhuma série válida marcada',
        'Marque ao menos 1 série concluída antes de gravar a Crônica do Treino.'
      );
      return;
    }
    setFinishing(true);
    try {
      const savedId = await finishWorkout(userId);
      if (savedId) {
        router.replace(`/workout/chronicle/${savedId}`);
      }
    } finally {
      setFinishing(false);
    }
  };

  const swapCandidates: Exercise[] = swapTarget
    ? getSwapCandidatesForExercise(swapTarget.exercise, localExercises)
    : [];

  return (
    <View style={[styles.root, { backgroundColor: theme.bg.canvas }]}>
      {/* Top Sticky Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + spacing.sm,
            backgroundColor: theme.bg.surface,
            borderBottomColor: theme.border.hairline,
          },
        ]}
      >
        <Pressable
          accessibilityLabel="Minimizar treino"
          onPress={handleMinimize}
          style={[
            styles.iconBtn,
            {
              backgroundColor: theme.bg.surfaceSubtle,
              borderColor: theme.border.hairline,
            },
          ]}
        >
          <ChevronDown
            size={20}
            strokeWidth={opticalOffsets.iconStrokeWidth}
            color={theme.ink.primary}
          />
        </Pressable>

        <View style={styles.headerCenter}>
          <AgonText variant="eyebrow" tone="cobalt" numberOfLines={1}>
            {session.routineName.toUpperCase()}
          </AgonText>
          <View style={styles.headerStatsRow}>
            <RollingNumberTicker
              value={elapsedLabel}
              variant="mono"
              tone="primary"
            />
            <AgonText variant="caption" tone="secondary">
              · {completedValidSets} séries válidas
            </AgonText>
          </View>
        </View>

        <Pressable
          accessibilityLabel="Descartar treino"
          onPress={handleDiscard}
          style={[
            styles.iconBtn,
            {
              backgroundColor: theme.bg.surfaceSubtle,
              borderColor: theme.border.hairline,
            },
          ]}
        >
          <Trash2
            size={18}
            strokeWidth={opticalOffsets.iconStrokeWidth}
            color={theme.ink.secondary}
          />
        </Pressable>

        <TactileButton
          variant="primary"
          label={finishing ? '...' : 'Finalizar'}
          disabled={finishing}
          borderRadius={radii.md}
          leftIcon={
            <CheckCircle2
              size={15}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={theme.ink.onCobalt}
            />
          }
          onPress={() => {
            void handleFinish();
          }}
          style={styles.finishBtn}
        />
      </View>

      {/* Live Rest Timer Pill (Skia circular arc) */}
      {restActive && session.restEndTimestampMs ? (
        <View style={styles.restPillContainer}>
          <ExpandableRestPill
            endTimestampMs={session.restEndTimestampMs}
            totalSeconds={session.restTotalSeconds}
            exerciseName={session.restExerciseName ?? 'Descanso'}
            onAdjust={adjustRestTimer}
            onSkip={skipRestTimer}
            onFinish={skipRestTimer}
          />
        </View>
      ) : null}

      {/* Scrollable Exercise Cards */}
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing.xxl * 2 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {session.exercises.map((ex, exIndex) => {
          const innerRadius = concentricRadius(radii.xl, spacing.md);
          const hasWarmup = ex.sets.some((s) => s.setType === 'W');

          return (
            <SurfaceCard
              key={ex.uid}
              radius={radii.xl}
              padding={spacing.md}
              style={styles.exerciseCard}
            >
              {/* Card Header: Figure + Title + Order */}
              <View style={styles.exerciseHeader}>
                <Pressable
                  accessibilityLabel={`Ver técnica de ${ex.exercise.namePt}`}
                  onPress={() => setTechniqueExercise(ex)}
                >
                  <ExerciseMotionFigure
                    animationAssetKey={ex.exercise.animationAssetKey}
                    size={56}
                  />
                </Pressable>

                <View style={styles.exerciseTitleBlock}>
                  <View style={styles.exerciseIndexRow}>
                    <AgonText variant="mono" tone="cobalt">
                      {String(ex.sortOrder).padStart(2, '0')}
                    </AgonText>
                    <AgonText variant="caption" tone="secondary">
                      {ex.targetRepsMin}–{ex.targetRepsMax} reps
                      {ex.isUnilateral ? ' / lado' : ''} · {ex.restSeconds}s
                    </AgonText>
                  </View>
                  <AgonText variant="section" tone="primary" numberOfLines={2}>
                    {ex.exercise.namePt}
                  </AgonText>
                </View>

                <Pressable
                  accessibilityLabel="Detalhes do exercício"
                  onPress={() => setTechniqueExercise(ex)}
                  style={[
                    styles.miniIconBtn,
                    {
                      backgroundColor: theme.bg.surfaceSubtle,
                      borderColor: theme.border.hairline,
                    },
                  ]}
                >
                  <Info
                    size={16}
                    strokeWidth={opticalOffsets.iconStrokeWidth}
                    color={theme.brand.cobalt}
                  />
                </Pressable>
              </View>

              {/* Toolbar: Unit Toggle, W1/W2, Reorder, Swap Machine */}
              <View style={styles.toolbarRow}>
                <Pressable
                  onPress={() => toggleExerciseUnit(ex.uid)}
                  style={[
                    styles.toolChip,
                    {
                      backgroundColor: theme.bg.cobaltTint,
                      borderColor: theme.border.cobalt,
                    },
                  ]}
                >
                  <AgonText variant="mono" tone="cobalt">
                    {ex.loadUnit === 'plates'
                      ? 'PLACAS (+0,5)'
                      : ex.loadUnit.toUpperCase()}
                  </AgonText>
                </Pressable>

                {!hasWarmup ? (
                  <Pressable
                    onPress={() => insertAutoWarmup(ex.uid)}
                    style={[
                      styles.toolChip,
                      {
                        backgroundColor: theme.bg.surfaceSubtle,
                        borderColor: theme.border.hairline,
                      },
                    ]}
                  >
                    <Flame
                      size={13}
                      strokeWidth={opticalOffsets.iconStrokeWidth}
                      color={theme.accent.torch}
                    />
                    <AgonText variant="caption" tone="primary">
                      + W1/W2
                    </AgonText>
                  </Pressable>
                ) : null}

                <Pressable
                  onPress={() => setSwapTarget(ex)}
                  style={[
                    styles.toolChip,
                    {
                      backgroundColor: theme.bg.surfaceSubtle,
                      borderColor: theme.border.hairline,
                    },
                  ]}
                >
                  <ArrowLeftRight
                    size={13}
                    strokeWidth={opticalOffsets.iconStrokeWidth}
                    color={theme.ink.secondary}
                  />
                  <AgonText variant="caption" tone="secondary">
                    Trocar
                  </AgonText>
                </Pressable>

                <View style={styles.reorderGroup}>
                  <Pressable
                    disabled={exIndex === 0}
                    onPress={() => moveExercise(ex.uid, -1)}
                    style={[
                      styles.reorderBtn,
                      {
                        backgroundColor: theme.bg.surfaceSubtle,
                        borderColor: theme.border.hairline,
                        opacity: exIndex === 0 ? 0.35 : 1,
                      },
                    ]}
                  >
                    <ArrowUp
                      size={14}
                      strokeWidth={opticalOffsets.iconStrokeWidth}
                      color={theme.ink.primary}
                    />
                  </Pressable>
                  <Pressable
                    disabled={exIndex === session.exercises.length - 1}
                    onPress={() => moveExercise(ex.uid, 1)}
                    style={[
                      styles.reorderBtn,
                      {
                        backgroundColor: theme.bg.surfaceSubtle,
                        borderColor: theme.border.hairline,
                        opacity:
                          exIndex === session.exercises.length - 1 ? 0.35 : 1,
                      },
                    ]}
                  >
                    <ArrowDown
                      size={14}
                      strokeWidth={opticalOffsets.iconStrokeWidth}
                      color={theme.ink.primary}
                    />
                  </Pressable>
                </View>
              </View>

              {/* Fixed Coaching Note */}
              {ex.notesFixed ? (
                <View
                  style={[
                    styles.noteBanner,
                    {
                      backgroundColor: theme.bg.surfaceSubtle,
                      borderColor: theme.border.hairline,
                      borderRadius: innerRadius,
                    },
                  ]}
                >
                  <AgonText variant="caption" tone="secondary">
                    {ex.notesFixed}
                  </AgonText>
                </View>
              ) : null}

              {/* Progression Hint Cue */}
              {ex.progressionHint.ready && ex.progressionHint.messagePt ? (
                <View
                  style={[
                    styles.progressionBanner,
                    {
                      backgroundColor: theme.bg.laurelTint,
                      borderColor: theme.accent.laurel,
                      borderRadius: innerRadius,
                    },
                  ]}
                >
                  <TrendingUp
                    size={14}
                    strokeWidth={opticalOffsets.iconStrokeWidth}
                    color={theme.accent.laurel}
                  />
                  <AgonText variant="caption" tone="primary">
                    {ex.progressionHint.messagePt}
                  </AgonText>
                </View>
              ) : null}

              {/* Set Grid Header */}
              <View style={styles.setHeaderRow}>
                <AgonText
                  variant="eyebrow"
                  tone="secondary"
                  style={{ width: 42 }}
                >
                  TIPO
                </AgonText>
                <AgonText
                  variant="eyebrow"
                  tone="secondary"
                  style={{ flex: 1, textAlign: 'center' }}
                >
                  CARGA ({ex.loadUnit === 'plates' ? 'PL' : ex.loadUnit.toUpperCase()})
                </AgonText>
                <AgonText
                  variant="eyebrow"
                  tone="secondary"
                  style={{ width: 52, textAlign: 'center' }}
                >
                  REPS
                </AgonText>
                <AgonText
                  variant="eyebrow"
                  tone="secondary"
                  style={{ width: 42, textAlign: 'center' }}
                >
                  RIR
                </AgonText>
                <AgonText
                  variant="eyebrow"
                  tone="secondary"
                  style={{ width: 44, textAlign: 'center' }}
                >
                  OK
                </AgonText>
              </View>

              {/* Set Rows */}
              <View style={styles.setsList}>
                {ex.sets.map((row) => {
                  const isWarmup = row.setType === 'W';
                  const rowBg = row.completed
                    ? row.isPr
                      ? theme.bg.torchTint
                      : theme.bg.laurelTint
                    : 'transparent';

                  return (
                    <View
                      key={row.id}
                      style={[
                        styles.setRowWrap,
                        {
                          backgroundColor: rowBg,
                          borderRadius: innerRadius,
                          borderColor: row.completed
                            ? row.isPr
                              ? theme.accent.torch
                              : theme.accent.laurel
                            : theme.border.hairline,
                        },
                      ]}
                    >
                      <View style={styles.setRowMain}>
                        {/* Set Type Pill */}
                        <Pressable
                          onPress={() => cycleSetType(ex.uid, row.id)}
                          style={[
                            styles.typePill,
                            {
                              backgroundColor: isWarmup
                                ? theme.bg.torchTint
                                : theme.bg.surfaceSubtle,
                              borderColor: isWarmup
                                ? theme.accent.torch
                                : theme.border.hairline,
                            },
                          ]}
                        >
                          <AgonText
                            variant="mono"
                            tone={isWarmup ? 'torch' : 'primary'}
                          >
                            {setTypeLabel(row.setType, row.warmupLabel)}
                          </AgonText>
                        </Pressable>

                        {/* Load Stepper (- / Input / +) */}
                        <View style={styles.loadStepper}>
                          <Pressable
                            accessibilityLabel="Diminuir carga"
                            onPress={() => stepSetLoad(ex.uid, row.id, -1)}
                            style={[
                              styles.stepBtn,
                              {
                                backgroundColor: theme.bg.surfaceSubtle,
                                borderColor: theme.border.hairline,
                              },
                            ]}
                          >
                            <Minus
                              size={14}
                              strokeWidth={opticalOffsets.iconStrokeWidth}
                              color={theme.ink.primary}
                            />
                          </Pressable>

                          <TextInput
                            value={
                              Number.isInteger(row.loadValue)
                                ? String(row.loadValue)
                                : row.loadValue.toFixed(1).replace('.', ',')
                            }
                            onChangeText={(txt) =>
                              updateSetLoad(
                                ex.uid,
                                row.id,
                                parseLocaleNumber(txt)
                              )
                            }
                            keyboardType="decimal-pad"
                            selectTextOnFocus
                            style={[
                              styles.numInput,
                              {
                                color: theme.ink.primary,
                                backgroundColor: theme.bg.surface,
                                borderColor: theme.border.hairline,
                              },
                            ]}
                          />

                          <Pressable
                            accessibilityLabel="Aumentar carga"
                            onPress={() => stepSetLoad(ex.uid, row.id, 1)}
                            style={[
                              styles.stepBtn,
                              {
                                backgroundColor: theme.bg.surfaceSubtle,
                                borderColor: theme.border.hairline,
                              },
                            ]}
                          >
                            <Plus
                              size={14}
                              strokeWidth={opticalOffsets.iconStrokeWidth}
                              color={theme.ink.primary}
                            />
                          </Pressable>
                        </View>

                        {/* Reps Input */}
                        <TextInput
                          value={row.reps > 0 ? String(row.reps) : ''}
                          onChangeText={(txt) =>
                            updateSetReps(
                              ex.uid,
                              row.id,
                              Math.round(parseLocaleNumber(txt))
                            )
                          }
                          placeholder={String(ex.targetRepsMin)}
                          placeholderTextColor={theme.ink.muted}
                          keyboardType="number-pad"
                          selectTextOnFocus
                          style={[
                            styles.repsInput,
                            {
                              color: theme.ink.primary,
                              backgroundColor: theme.bg.surface,
                              borderColor: theme.border.hairline,
                            },
                          ]}
                        />

                        {/* RIR Selector */}
                        <Pressable
                          disabled={isWarmup}
                          onPress={() =>
                            setSetRir(ex.uid, row.id, nextRirValue(row.rir))
                          }
                          style={[
                            styles.rirPill,
                            {
                              backgroundColor: theme.bg.surfaceSubtle,
                              borderColor:
                                row.rir === 0
                                  ? theme.accent.torch
                                  : theme.border.hairline,
                              opacity: isWarmup ? 0.35 : 1,
                            },
                          ]}
                        >
                          <AgonText
                            variant="mono"
                            tone={row.rir === 0 ? 'torch' : 'primary'}
                          >
                            {isWarmup
                              ? '—'
                              : row.rir === null
                                ? '1'
                                : row.rir >= 2
                                  ? '2+'
                                  : String(row.rir)}
                          </AgonText>
                        </Pressable>

                        {/* Check Complete */}
                        <Pressable
                          accessibilityLabel="Marcar série concluída"
                          onPress={() => toggleSetComplete(ex.uid, row.id)}
                          style={[
                            styles.checkBtn,
                            {
                              backgroundColor: row.completed
                                ? row.isPr
                                  ? theme.accent.torch
                                  : theme.accent.laurel
                                : theme.bg.surfaceSubtle,
                              borderColor: row.completed
                                ? 'transparent'
                                : theme.border.strong,
                            },
                          ]}
                        >
                          {row.completed && row.isPr ? (
                            <Trophy
                              size={16}
                              strokeWidth={opticalOffsets.iconStrokeWidth}
                              color={theme.ink.onTorch}
                            />
                          ) : (
                            <Check
                              size={17}
                              strokeWidth={2.2}
                              color={
                                row.completed
                                  ? theme.ink.onLaurel
                                  : theme.ink.secondary
                              }
                            />
                          )}
                        </Pressable>
                      </View>

                      {/* Ghost Previous / PR Sub-row */}
                      {row.ghostLoad !== null || row.isPr || row.warmupLabel ? (
                        <View style={styles.setSubRow}>
                          {row.warmupLabel ? (
                            <AgonText variant="caption" tone="secondary">
                              {row.warmupLabel === 'W1'
                                ? 'Aquecimento ~50% (6–8 reps fáceis)'
                                : 'Potenciação ~80% (2–3 reps rápidas)'}
                            </AgonText>
                          ) : row.ghostLoad !== null ? (
                            <AgonText variant="caption" tone="secondary">
                              Anterior:{' '}
                              {formatLoadDisplay(row.ghostLoad, row.loadUnit)} ×{' '}
                              {row.ghostReps ?? ex.targetRepsMin}
                            </AgonText>
                          ) : (
                            <View />
                          )}

                          {row.isPr ? (
                            <View style={styles.prInline}>
                              <Trophy
                                size={12}
                                strokeWidth={opticalOffsets.iconStrokeWidth}
                                color={theme.accent.torch}
                              />
                              <AgonText variant="eyebrow" tone="primary">
                                NOVO RECORDE (PR)
                              </AgonText>
                            </View>
                          ) : null}
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>

              {/* Card Footer: + Série + Manual Rest */}
              <View style={styles.cardFooterRow}>
                <TactileButton
                  variant="secondary"
                  label="+ Série"
                  borderRadius={innerRadius}
                  onPress={() => addSet(ex.uid)}
                  style={styles.footerFlexBtn}
                />
                <TactileButton
                  variant="ghost"
                  label={`Descanso ${ex.restSeconds}s`}
                  borderRadius={innerRadius}
                  leftIcon={
                    <Timer
                      size={15}
                      strokeWidth={opticalOffsets.iconStrokeWidth}
                      color={theme.brand.cobalt}
                    />
                  }
                  onPress={() =>
                    startRestTimer(ex.restSeconds, ex.exercise.namePt)
                  }
                  style={styles.footerFlexBtn}
                />
              </View>
            </SurfaceCard>
          );
        })}
      </ScrollView>

      {/* Technique & Muscle Map Modal */}
      <Modal
        visible={techniqueExercise !== null}
        animationType="slide"
        transparent
        onRequestClose={() => setTechniqueExercise(null)}
      >
        <View
          style={[
            styles.modalBackdrop,
            { backgroundColor: theme.overlay.scrimStrong },
          ]}
        >
          <SurfaceCard
            radius={radii.xxl}
            padding={spacing.lg}
            style={styles.modalCard}
          >
            {techniqueExercise ? (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.modalHeader}>
                  <View style={styles.flex}>
                    <AgonText variant="eyebrow" tone="cobalt">
                      EXECUÇÃO & ANATOMIA
                    </AgonText>
                    <AgonText variant="title" opticalAlign>
                      {techniqueExercise.exercise.namePt}
                    </AgonText>
                  </View>
                  <Pressable
                    onPress={() => setTechniqueExercise(null)}
                    style={[
                      styles.iconBtn,
                      {
                        backgroundColor: theme.bg.surfaceSubtle,
                        borderColor: theme.border.hairline,
                      },
                    ]}
                  >
                    <X
                      size={18}
                      strokeWidth={opticalOffsets.iconStrokeWidth}
                      color={theme.ink.primary}
                    />
                  </Pressable>
                </View>

                <View style={styles.figureCenter}>
                  <ExerciseMotionFigure
                    animationAssetKey={
                      techniqueExercise.exercise.animationAssetKey
                    }
                    size={168}
                  />
                </View>

                <AgonText variant="body" tone="primary" style={styles.modalDesc}>
                  {techniqueExercise.exercise.instructionsPt}
                </AgonText>

                {techniqueExercise.exercise.cuesPt.length > 0 ? (
                  <View style={styles.cuesRow}>
                    {techniqueExercise.exercise.cuesPt.map((cue) => (
                      <View
                        key={cue}
                        style={[
                          styles.cueChip,
                          {
                            backgroundColor: theme.bg.cobaltTint,
                            borderColor: theme.border.cobalt,
                          },
                        ]}
                      >
                        <AgonText variant="caption" tone="cobalt">
                          {cue}
                        </AgonText>
                      </View>
                    ))}
                  </View>
                ) : null}

                <View style={styles.muscleMapWrap}>
                  <MuscleBodyMap
                    primaryMuscles={techniqueExercise.exercise.primaryMuscles}
                    secondaryMuscles={
                      techniqueExercise.exercise.secondaryMuscles
                    }
                    scale={0.72}
                  />
                </View>
              </ScrollView>
            ) : null}
          </SurfaceCard>
        </View>
      </Modal>

      {/* Swap Busy Machine Modal */}
      <Modal
        visible={swapTarget !== null}
        animationType="slide"
        transparent
        onRequestClose={() => setSwapTarget(null)}
      >
        <View
          style={[
            styles.modalBackdrop,
            { backgroundColor: theme.overlay.scrimStrong },
          ]}
        >
          <SurfaceCard
            radius={radii.xxl}
            padding={spacing.lg}
            style={styles.modalCard}
          >
            {swapTarget ? (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.modalHeader}>
                  <View style={styles.flex}>
                    <AgonText variant="eyebrow" tone="torch">
                      MÁQUINA OCUPADA · SUBSTITUIR
                    </AgonText>
                    <AgonText variant="section">
                      Trocar {swapTarget.exercise.namePt}
                    </AgonText>
                  </View>
                  <Pressable
                    onPress={() => setSwapTarget(null)}
                    style={[
                      styles.iconBtn,
                      {
                        backgroundColor: theme.bg.surfaceSubtle,
                        borderColor: theme.border.hairline,
                      },
                    ]}
                  >
                    <X
                      size={18}
                      strokeWidth={opticalOffsets.iconStrokeWidth}
                      color={theme.ink.primary}
                    />
                  </Pressable>
                </View>

                <View style={styles.swapList}>
                  {swapCandidates.map((cand) => (
                    <Pressable
                      key={cand.id}
                      onPress={() => {
                        swapExercise(swapTarget.uid, cand, userId);
                        setSwapTarget(null);
                      }}
                      style={[
                        styles.swapRow,
                        {
                          backgroundColor: theme.bg.surfaceSubtle,
                          borderColor: theme.border.hairline,
                        },
                      ]}
                    >
                      <View style={styles.flex}>
                        <AgonText variant="bodyStrong" tone="primary">
                          {cand.namePt}
                        </AgonText>
                        <AgonText variant="caption" tone="secondary">
                          {cand.equipment} ·{' '}
                          {cand.defaultLoadUnit === 'plates'
                            ? 'Placas'
                            : cand.defaultLoadUnit.toUpperCase()}
                        </AgonText>
                      </View>
                      <ArrowLeftRight
                        size={16}
                        strokeWidth={opticalOffsets.iconStrokeWidth}
                        color={theme.brand.cobalt}
                      />
                    </Pressable>
                  ))}
                </View>
              </ScrollView>
            ) : null}
          </SurfaceCard>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  emptyRoot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
  },
  headerCenter: {
    flex: 1,
    gap: 2,
  },
  headerStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  finishBtn: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  restPillContainer: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  scrollContent: {
    padding: spacing.md,
    gap: spacing.lg,
  },
  exerciseCard: {
    gap: spacing.md,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  exerciseTitleBlock: {
    flex: 1,
    gap: 2,
  },
  exerciseIndexRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  miniIconBtn: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  toolChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: 1,
    minHeight: 34,
  },
  reorderGroup: {
    flexDirection: 'row',
    marginLeft: 'auto',
    gap: 4,
  },
  reorderBtn: {
    width: 34,
    height: 34,
    borderRadius: radii.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteBanner: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
  },
  progressionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
  },
  setHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 4,
    marginBottom: -spacing.xs,
  },
  setsList: {
    gap: spacing.xs,
  },
  setRowWrap: {
    borderWidth: 1,
    padding: 6,
    gap: 4,
  },
  setRowMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  typePill: {
    width: 42,
    height: 44,
    borderRadius: radii.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadStepper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stepBtn: {
    width: 34,
    height: 44,
    borderRadius: radii.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numInput: {
    flex: 1,
    height: 44,
    borderRadius: radii.sm,
    borderWidth: 1,
    textAlign: 'center',
    fontFamily: fontFamilies.monoBold,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  repsInput: {
    width: 52,
    height: 44,
    borderRadius: radii.sm,
    borderWidth: 1,
    textAlign: 'center',
    fontFamily: fontFamilies.monoBold,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  rirPill: {
    width: 42,
    height: 44,
    borderRadius: radii.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  prInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cardFooterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  footerFlexBtn: {
    flex: 1,
    minHeight: 44,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.md,
  },
  modalCard: {
    maxHeight: '84%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  figureCenter: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  modalDesc: {
    marginBottom: spacing.md,
  },
  cuesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  cueChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  muscleMapWrap: {
    alignItems: 'center',
    paddingTop: spacing.sm,
  },
  swapList: {
    gap: spacing.sm,
  },
  swapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 1,
    minHeight: 56,
  },
});
