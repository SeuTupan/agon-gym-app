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

/**
 * Isolated elapsed timer so 1-second ticks NEVER re-render the exercise list or TextInputs!
 */
const WorkoutElapsedTicker = React.memo(function WorkoutElapsedTicker({
  startedAtIso,
}: {
  startedAtIso: string;
}) {
  const [label, setLabel] = useState(() => formatElapsed(startedAtIso));

  useEffect(() => {
    setLabel(formatElapsed(startedAtIso));
    const timer = setInterval(() => {
      setLabel(formatElapsed(startedAtIso));
    }, 1000);
    return () => clearInterval(timer);
  }, [startedAtIso]);

  return (
    <AgonText variant="bodyStrong" tone="primary" tabular>
      {label}
    </AgonText>
  );
});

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
  const { theme, isDark } = useTheme();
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

  const [finishing, setFinishing] = useState(false);
  const [techniqueExercise, setTechniqueExercise] =
    useState<ActiveExerciseItem | null>(null);
  const [swapTarget, setSwapTarget] = useState<ActiveExerciseItem | null>(null);

  const localExercises = useMemo(() => getLocalExercises(), []);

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
      {/* Clean Grounded Top Header */}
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
            <WorkoutElapsedTicker startedAtIso={session.startedAt} />
            <AgonText variant="caption" tone="secondary" tabular>
              · {completedValidSets}{' '}
              {completedValidSets === 1 ? 'série válida' : 'séries válidas'}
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
            size={17}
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

      {/* Scrollable Exercise Cards */}
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + (restActive ? 132 : 48) },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {session.exercises.map((ex, exIndex) => {
          const hasWarmup = ex.sets.some((s) => s.setType === 'W');

          return (
            <SurfaceCard
              key={ex.uid}
              radius={radii.xl}
              padding={spacing.md}
              style={styles.exerciseCard}
            >
              {/* Card Header: Crisp Classical Number Medallion + Title + Technique Info */}
              <View style={styles.exerciseHeader}>
                <Pressable
                  accessibilityLabel={`Ver técnica de ${ex.exercise.namePt}`}
                  onPress={() => setTechniqueExercise(ex)}
                  style={[
                    styles.orderMedallion,
                    {
                      backgroundColor: theme.bg.cobaltTint,
                      borderColor: theme.border.cobalt,
                    },
                  ]}
                >
                  <AgonText variant="bodyStrong" tone="cobalt" tabular>
                    {String(ex.sortOrder).padStart(2, '0')}
                  </AgonText>
                </Pressable>

                <View style={styles.exerciseTitleBlock}>
                  <AgonText variant="section" tone="primary" numberOfLines={2}>
                    {ex.exercise.namePt}
                  </AgonText>
                  <AgonText variant="caption" tone="secondary" tabular>
                    {ex.targetRepsMin}–{ex.targetRepsMax} reps
                    {ex.isUnilateral ? '/lado' : ''} · {ex.restSeconds}s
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

              {/* Compact Utility Strip */}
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
                  <AgonText variant="caption" tone="cobalt">
                    {ex.loadUnit === 'plates'
                      ? 'Placas (+0,5)'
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
                      size={12}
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
                    size={12}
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
                      size={13}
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
                      size={13}
                      strokeWidth={opticalOffsets.iconStrokeWidth}
                      color={theme.ink.primary}
                    />
                  </Pressable>
                </View>
              </View>

              {/* Editorial Left-Border Coaching Note (Zero Heavy Box) */}
              {ex.notesFixed ? (
                <View
                  style={[
                    styles.noteBanner,
                    { borderLeftColor: theme.brand.cobalt },
                  ]}
                >
                  <AgonText variant="caption" tone="secondary">
                    {ex.notesFixed}
                  </AgonText>
                </View>
              ) : null}

              {/* Progression Cue */}
              {ex.progressionHint.ready && ex.progressionHint.messagePt ? (
                <View
                  style={[
                    styles.progressionBanner,
                    {
                      backgroundColor: theme.bg.laurelTint,
                      borderColor: theme.accent.laurel,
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

              {/* STRICT 5-COLUMN HEADER — Pixel-Aligned to Inputs Below */}
              <View
                style={[
                  styles.setHeaderRow,
                  { borderBottomColor: theme.border.hairline },
                ]}
              >
                <AgonText
                  variant="eyebrow"
                  tone="secondary"
                  style={styles.colType}
                >
                  SÉRIE
                </AgonText>
                <AgonText
                  variant="eyebrow"
                  tone="secondary"
                  style={styles.colLoad}
                >
                  CARGA ({ex.loadUnit === 'plates' ? 'PL' : ex.loadUnit.toUpperCase()})
                </AgonText>
                <AgonText
                  variant="eyebrow"
                  tone="secondary"
                  style={styles.colReps}
                >
                  REPS
                </AgonText>
                <AgonText
                  variant="eyebrow"
                  tone="secondary"
                  style={styles.colRir}
                >
                  RIR
                </AgonText>
                <AgonText
                  variant="eyebrow"
                  tone="secondary"
                  style={styles.colOk}
                >
                  OK
                </AgonText>
              </View>

              {/* Clean Hairline-Separated Set Rows (Zero Triple-Nested Borders, Zero Overflow!) */}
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
                          borderBottomColor: theme.border.hairline,
                        },
                      ]}
                    >
                      <View style={styles.setRowMain}>
                        {/* 1. TIPO (34px borderless micro-badge) */}
                        <Pressable
                          onPress={() => cycleSetType(ex.uid, row.id)}
                          style={[
                            styles.typePill,
                            {
                              backgroundColor: isWarmup
                                ? theme.bg.torchTint
                                : 'transparent',
                            },
                          ]}
                        >
                          <AgonText
                            variant="bodyStrong"
                            tone={isWarmup ? 'torch' : 'secondary'}
                            tabular
                          >
                            {setTypeLabel(row.setType, row.warmupLabel)}
                          </AgonText>
                        </Pressable>

                        {/* 2. CARGA STEPPER (Unified Recessed Stationery Surface) */}
                        <View
                          style={[
                            styles.loadStepper,
                            {
                              backgroundColor: theme.bg.surfaceSubtle,
                              borderColor: theme.border.hairline,
                            },
                          ]}
                        >
                          <Pressable
                            accessibilityLabel="Diminuir carga"
                            onPress={() => stepSetLoad(ex.uid, row.id, -1)}
                            style={styles.stepBtn}
                          >
                            <Minus
                              size={13}
                              strokeWidth={2}
                              color={theme.ink.secondary}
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
                              styles.loadInput,
                              { color: theme.ink.primary },
                            ]}
                          />

                          <Pressable
                            accessibilityLabel="Aumentar carga"
                            onPress={() => stepSetLoad(ex.uid, row.id, 1)}
                            style={styles.stepBtn}
                          >
                            <Plus
                              size={13}
                              strokeWidth={2}
                              color={theme.ink.secondary}
                            />
                          </Pressable>
                        </View>

                        {/* 3. REPS (Unified Recessed Stationery Surface) */}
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
                              backgroundColor: theme.bg.surfaceSubtle,
                              borderColor: theme.border.hairline,
                            },
                          ]}
                        />

                        {/* 4. RIR (38px) */}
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
                                !isWarmup && row.rir === 0
                                  ? theme.accent.torch
                                  : theme.border.hairline,
                              opacity: isWarmup ? 0.35 : 1,
                            },
                          ]}
                        >
                          <AgonText
                            variant="caption"
                            tone={!isWarmup && row.rir === 0 ? 'torch' : 'primary'}
                            tabular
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

                        {/* 5. OK CHECK (40px) */}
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
                              size={15}
                              strokeWidth={opticalOffsets.iconStrokeWidth}
                              color={theme.ink.onTorch}
                            />
                          ) : (
                            <Check
                              size={16}
                              strokeWidth={2.25}
                              color={
                                row.completed
                                  ? theme.ink.onLaurel
                                  : theme.ink.secondary
                              }
                            />
                          )}
                        </Pressable>
                      </View>

                      {/* Whisper Subline: Ghost Previous / Warmup Cue / PR */}
                      {row.ghostLoad !== null || row.isPr || row.warmupLabel ? (
                        <View style={styles.setSubRow}>
                          {row.warmupLabel ? (
                            <AgonText variant="caption" tone="muted">
                              {row.warmupLabel === 'W1'
                                ? 'Aquecimento ~50% (6–8 reps)'
                                : 'Potenciação ~80% (2–3 reps)'}
                            </AgonText>
                          ) : row.ghostLoad !== null ? (
                            <AgonText variant="caption" tone="muted" tabular>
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
                                size={11}
                                strokeWidth={opticalOffsets.iconStrokeWidth}
                                color={theme.accent.torch}
                              />
                              <AgonText variant="eyebrow" tone="torch">
                                NOVO PR
                              </AgonText>
                            </View>
                          ) : null}
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>

              {/* Card Footer */}
              <View style={styles.cardFooterRow}>
                <TactileButton
                  variant="secondary"
                  label="+ Série"
                  borderRadius={radii.md}
                  onPress={() => addSet(ex.uid)}
                  style={styles.footerFlexBtn}
                />
                <TactileButton
                  variant="ghost"
                  label={`Descanso ${ex.restSeconds}s`}
                  borderRadius={radii.md}
                  leftIcon={
                    <Timer
                      size={14}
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

      {/* Docked Grounded Bottom Rest Timer Bar (Solid Canvas Apron — Zero Bleed Below!) */}
      {restActive && session.restEndTimestampMs ? (
        <View
          style={[
            styles.restDockBottom,
            {
              backgroundColor: theme.bg.canvas,
              borderTopColor: theme.border.hairline,
              paddingBottom: Math.max(insets.bottom, spacing.md),
            },
          ]}
        >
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

      {/* Technique & Muscle Map Modal (Animated Figure Runs ONLY Here!) */}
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
                    paused={false}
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
    width: 42,
    height: 42,
    borderRadius: radii.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  finishBtn: {
    minHeight: 42,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  scrollContent: {
    padding: spacing.md,
    gap: spacing.lg,
  },
  exerciseCard: {
    gap: spacing.sm,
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
  orderMedallion: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniIconBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  toolChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    height: 32,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  reorderGroup: {
    flexDirection: 'row',
    marginLeft: 'auto',
    gap: 4,
  },
  reorderBtn: {
    width: 32,
    height: 32,
    borderRadius: radii.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteBanner: {
    borderLeftWidth: 2,
    paddingLeft: spacing.sm,
    paddingVertical: 2,
  },
  progressionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.md,
    borderWidth: 1,
  },
  setHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingBottom: 6,
    paddingTop: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  colType: {
    width: 38,
    textAlign: 'center',
  },
  colLoad: {
    flex: 1,
    textAlign: 'center',
  },
  colReps: {
    width: 50,
    textAlign: 'center',
  },
  colRir: {
    width: 38,
    textAlign: 'center',
  },
  colOk: {
    width: 40,
    textAlign: 'center',
  },
  setsList: {
    gap: 0,
  },
  setRowWrap: {
    paddingVertical: 8,
    paddingHorizontal: 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 4,
    borderRadius: radii.sm,
  },
  setRowMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  typePill: {
    width: 38,
    height: 40,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadStepper: {
    flex: 1,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.sm,
    borderWidth: 1,
    overflow: 'hidden',
  },
  stepBtn: {
    width: 28,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadInput: {
    flex: 1,
    minWidth: 32,
    height: 40,
    textAlign: 'center',
    fontFamily: fontFamilies.uiSemiBold,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    paddingHorizontal: 0,
  },
  repsInput: {
    width: 50,
    height: 40,
    borderRadius: radii.sm,
    borderWidth: 1,
    textAlign: 'center',
    fontFamily: fontFamilies.uiSemiBold,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    paddingHorizontal: 0,
  },
  rirPill: {
    width: 38,
    height: 40,
    borderRadius: radii.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 44,
    paddingRight: 4,
  },
  prInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cardFooterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  footerFlexBtn: {
    flex: 1,
    minHeight: 42,
  },
  restDockBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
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
