import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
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
  ChevronDown,
  Flame,
  Info,
  Minus,
  MoreHorizontal,
  Plus,
  Repeat,
  Trash2,
  TrendingUp,
  Trophy,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AgonText, SurfaceCard, TactileButton } from '@/components/ui';
import { getLocalExercises } from '@/data/localDb';
import { estimateKgFromLoad, formatLoadDisplay } from '@/domain/strengthMath';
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
 * Isolated elapsed timer so 1-second ticks NEVER re-render the exercise list.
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
    <AgonText variant="bodyStrong" tone="cobalt" tabular>
      {label}
    </AgonText>
  );
});

function parseLocaleNumber(text: string): number {
  const normalized = text.replace(',', '.').replace(/[^0-9.]/g, '');
  const val = Number.parseFloat(normalized);
  return Number.isFinite(val) ? val : 0;
}

function setTypeLabel(type: SetType, warmupLabel?: 'W1' | 'W2', index?: number): string {
  if (type === 'W') return warmupLabel ?? 'W';
  if (type === 'D') return 'D';
  if (type === 'F') return 'F';
  return String(index ?? 1);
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
  const adjustRestTimer = useActiveWorkoutStore((s) => s.adjustRestTimer);
  const skipRestTimer = useActiveWorkoutStore((s) => s.skipRestTimer);
  const minimizeWorkout = useActiveWorkoutStore((s) => s.minimizeWorkout);
  const discardWorkout = useActiveWorkoutStore((s) => s.discardWorkout);
  const finishWorkout = useActiveWorkoutStore((s) => s.finishWorkout);

  const [finishing, setFinishing] = useState(false);
  const [focusedSetKey, setFocusedSetKey] = useState<string | null>(null);
  const [expandedNotes, setExpandedNotes] = useState<Record<string, boolean>>({});
  const [menuExercise, setMenuExercise] = useState<{
    item: ActiveExerciseItem;
    index: number;
  } | null>(null);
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

  let completedValidSets = 0;
  let totalVolumeKg = 0;
  for (const ex of session.exercises) {
    for (const s of ex.sets) {
      if (s.completed && s.setType !== 'W') {
        completedValidSets += 1;
        totalVolumeKg +=
          estimateKgFromLoad(
            s.loadValue,
            s.loadUnit,
            ex.exercise.plateWeightEstimateKg
          ) * s.reps;
      }
    }
  }

  const restActive =
    session.restEndTimestampMs !== null &&
    session.restEndTimestampMs > Date.now();

  const handleMinimize = () => {
    minimizeWorkout();
    router.back();
  };

  const handleDiscard = () => {
    const doDiscard = () => {
      discardWorkout();
      router.replace('/(tabs)');
    };
    if (Platform.OS === 'web') {
      doDiscard();
      return;
    }
    Alert.alert(
      'Descartar treino?',
      'As séries registradas nesta sessão serão removidas.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Descartar', style: 'destructive', onPress: doDiscard },
      ]
    );
  };

  const handleFinish = async () => {
    if (completedValidSets === 0) {
      if (Platform.OS !== 'web') {
        Alert.alert(
          'Nenhuma série válida marcada',
          'Marque ao menos 1 série concluída antes de finalizar.'
        );
      }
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
      {/* HEVY-CLEAN MINIMAL HEADER */}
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
          style={styles.headerBackBtn}
        >
          <ChevronDown
            size={22}
            strokeWidth={opticalOffsets.iconStrokeWidth}
            color={theme.ink.primary}
          />
        </Pressable>

        <AgonText variant="section" tone="primary" numberOfLines={1} style={styles.flex}>
          {session.routineName}
        </AgonText>

        <TactileButton
          variant="primary"
          label={finishing ? '...' : 'Finalizar'}
          disabled={finishing}
          borderRadius={radii.pill}
          onPress={() => {
            void handleFinish();
          }}
          style={styles.finishPill}
        />
      </View>

      {/* HEVY LIVE TELEMETRY RIBBON (Duração | Volume | Séries) */}
      <View
        style={[
          styles.telemetryBar,
          {
            backgroundColor: theme.bg.surface,
            borderBottomColor: theme.border.hairline,
          },
        ]}
      >
        <View style={styles.telemetryCol}>
          <AgonText variant="eyebrow" tone="muted">
            DURAÇÃO
          </AgonText>
          <WorkoutElapsedTicker startedAtIso={session.startedAt} />
        </View>
        <View style={[styles.telemetryDiv, { backgroundColor: theme.border.hairline }]} />
        <View style={styles.telemetryCol}>
          <AgonText variant="eyebrow" tone="muted">
            VOLUME
          </AgonText>
          <AgonText variant="bodyStrong" tone="primary" tabular>
            {Math.round(totalVolumeKg).toLocaleString('pt-BR')} kg
          </AgonText>
        </View>
        <View style={[styles.telemetryDiv, { backgroundColor: theme.border.hairline }]} />
        <View style={styles.telemetryCol}>
          <AgonText variant="eyebrow" tone="muted">
            SÉRIES
          </AgonText>
          <AgonText variant="bodyStrong" tone="primary" tabular>
            {completedValidSets}
          </AgonText>
        </View>
      </View>

      {/* SCROLLABLE HEVY-STYLE EXERCISE BLOCKS */}
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + (restActive ? 120 : 48) },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {session.exercises.map((ex, exIndex) => {
          const isNoteExpanded = Boolean(expandedNotes[ex.uid]);
          let workingCounter = 0;

          return (
            <SurfaceCard
              key={ex.uid}
              radius={radii.xl}
              padding={spacing.md}
              style={styles.exerciseCard}
            >
              {/* CLEAN EXERCISE HEADER: Real Photo + Bold Cobalt Title + Single `···` Menu */}
              <View style={styles.exerciseHeader}>
                <Pressable
                  accessibilityLabel={`Ver demonstração de ${ex.exercise.namePt}`}
                  onPress={() => setTechniqueExercise(ex)}
                >
                  <ExerciseMotionFigure
                    animationAssetKey={ex.exercise.animationAssetKey}
                    size={46}
                    paused
                  />
                </Pressable>

                <Pressable
                  onPress={() => setTechniqueExercise(ex)}
                  style={styles.exerciseTitleBlock}
                >
                  <AgonText
                    variant="bodyStrong"
                    tone="cobalt"
                    numberOfLines={2}
                    style={styles.exerciseNameText}
                  >
                    {ex.exercise.namePt}
                  </AgonText>
                  <AgonText variant="caption" tone="secondary" tabular>
                    {ex.targetRepsMin}–{ex.targetRepsMax} reps
                    {ex.isUnilateral ? '/lado' : ''} ·{' '}
                    {ex.loadUnit === 'plates' ? 'Placas (+0,5)' : ex.loadUnit.toUpperCase()}
                  </AgonText>
                </Pressable>

                <Pressable
                  accessibilityLabel="Opções do exercício"
                  onPress={() => setMenuExercise({ item: ex, index: exIndex })}
                  style={styles.moreBtn}
                >
                  <MoreHorizontal
                    size={20}
                    strokeWidth={opticalOffsets.iconStrokeWidth}
                    color={theme.ink.secondary}
                  />
                </Pressable>
              </View>

              {/* Subtle 1-Line Collapsible Coaching Note */}
              {ex.notesFixed ? (
                <Pressable
                  onPress={() =>
                    setExpandedNotes((prev) => ({
                      ...prev,
                      [ex.uid]: !prev[ex.uid],
                    }))
                  }
                  style={styles.noteLine}
                >
                  <AgonText
                    variant="caption"
                    tone="secondary"
                    numberOfLines={isNoteExpanded ? undefined : 1}
                  >
                    {ex.notesFixed}
                  </AgonText>
                </Pressable>
              ) : null}

              {/* Progression Cue */}
              {ex.progressionHint.ready && ex.progressionHint.messagePt ? (
                <View
                  style={[
                    styles.progressionBanner,
                    { backgroundColor: theme.bg.laurelTint },
                  ]}
                >
                  <TrendingUp
                    size={13}
                    strokeWidth={opticalOffsets.iconStrokeWidth}
                    color={theme.accent.laurel}
                  />
                  <AgonText variant="caption" tone="primary">
                    {ex.progressionHint.messagePt}
                  </AgonText>
                </View>
              ) : null}

              {/* HEVY-EXACT 5-COLUMN BORDERLESS TABLE HEADER */}
              <View style={styles.tableHeader}>
                <AgonText variant="eyebrow" tone="muted" style={styles.colSet}>
                  SÉRIE
                </AgonText>
                <AgonText variant="eyebrow" tone="muted" style={styles.colPrev}>
                  ANTERIOR
                </AgonText>
                <AgonText variant="eyebrow" tone="muted" style={styles.colLoad}>
                  {ex.loadUnit === 'plates' ? 'PLACAS' : ex.loadUnit.toUpperCase()}
                </AgonText>
                <AgonText variant="eyebrow" tone="muted" style={styles.colReps}>
                  REPS
                </AgonText>
                <View style={styles.colCheck}>
                  <Check size={13} strokeWidth={2.2} color={theme.ink.muted} />
                </View>
              </View>

              {/* CLEAN HEVY SET ROWS */}
              <View style={styles.rowsContainer}>
                {ex.sets.map((row) => {
                  const isWarmup = row.setType === 'W';
                  if (!isWarmup) workingCounter += 1;
                  const rowKey = `${ex.uid}:${row.id}`;
                  const isFocused = focusedSetKey === rowKey;

                  const rowBg = row.completed
                    ? row.isPr
                      ? theme.bg.torchTint
                      : theme.bg.laurelTint
                    : 'transparent';

                  const prevText =
                    row.ghostLoad !== null
                      ? `${formatLoadDisplay(row.ghostLoad, row.loadUnit).replace(' pl', '')} × ${row.ghostReps ?? ex.targetRepsMin}`
                      : '—';

                  return (
                    <View
                      key={row.id}
                      style={[
                        styles.setBlock,
                        { backgroundColor: rowBg },
                      ]}
                    >
                      <View style={styles.setRow}>
                        {/* 1. SET BADGE (34px) */}
                        <Pressable
                          onPress={() => cycleSetType(ex.uid, row.id)}
                          style={styles.colSet}
                        >
                          <View
                            style={[
                              styles.setBadge,
                              {
                                backgroundColor: isWarmup
                                  ? theme.bg.torchTint
                                  : 'transparent',
                              },
                            ]}
                          >
                            <AgonText
                              variant="bodyStrong"
                              tone={isWarmup ? 'torch' : 'primary'}
                              tabular
                            >
                              {setTypeLabel(row.setType, row.warmupLabel, workingCounter)}
                            </AgonText>
                          </View>
                        </Pressable>

                        {/* 2. PREVIOUS (68px) */}
                        <Pressable
                          onPress={() =>
                            setFocusedSetKey(isFocused ? null : rowKey)
                          }
                          style={styles.colPrev}
                        >
                          <AgonText
                            variant="caption"
                            tone="muted"
                            tabular
                            numberOfLines={1}
                            style={styles.prevText}
                          >
                            {prevText}
                          </AgonText>
                        </Pressable>

                        {/* 3. LOAD INPUT (flex: 1, clean pill, NO crammed +/-!) */}
                        <View style={styles.colLoad}>
                          <TextInput
                            value={
                              Number.isInteger(row.loadValue)
                                ? String(row.loadValue)
                                : row.loadValue.toFixed(1).replace('.', ',')
                            }
                            onFocus={() => setFocusedSetKey(rowKey)}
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
                              styles.pillInput,
                              {
                                backgroundColor: theme.bg.surfaceSubtle,
                                borderColor: isFocused
                                  ? theme.brand.cobalt
                                  : 'transparent',
                                color: theme.ink.primary,
                              },
                            ]}
                          />
                        </View>

                        {/* 4. REPS INPUT (60px, matching clean pill) */}
                        <View style={styles.colReps}>
                          <TextInput
                            value={row.reps > 0 ? String(row.reps) : ''}
                            onFocus={() => setFocusedSetKey(rowKey)}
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
                              styles.pillInput,
                              {
                                backgroundColor: theme.bg.surfaceSubtle,
                                borderColor: isFocused
                                  ? theme.brand.cobalt
                                  : 'transparent',
                                color: theme.ink.primary,
                              },
                            ]}
                          />
                        </View>

                        {/* 5. CHECK SQUARE (38px) */}
                        <View style={styles.colCheck}>
                          <Pressable
                            accessibilityLabel="Marcar série concluída"
                            onPress={() => {
                              setFocusedSetKey(null);
                              toggleSetComplete(ex.uid, row.id);
                            }}
                            style={[
                              styles.checkSquare,
                              {
                                backgroundColor: row.completed
                                  ? row.isPr
                                    ? theme.accent.torch
                                    : theme.accent.laurel
                                  : theme.bg.surfaceSubtle,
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
                                strokeWidth={2.4}
                                color={
                                  row.completed
                                    ? theme.ink.onLaurel
                                    : theme.ink.muted
                                }
                              />
                            )}
                          </Pressable>
                        </View>
                      </View>

                      {/* CONTEXTUAL QUICK-ADJUST STRIP (Appears ONLY on the Active Focused Row!) */}
                      {isFocused ? (
                        <View
                          style={[
                            styles.quickStrip,
                            {
                              backgroundColor: theme.bg.surfaceSubtle,
                              borderColor: theme.border.hairline,
                            },
                          ]}
                        >
                          <Pressable
                            onPress={() => stepSetLoad(ex.uid, row.id, -1)}
                            style={[
                              styles.quickStepBtn,
                              { backgroundColor: theme.bg.surface },
                            ]}
                          >
                            <Minus size={12} strokeWidth={2.2} color={theme.ink.primary} />
                            <AgonText variant="caption" tone="primary" tabular>
                              {row.loadUnit === 'plates' ? '0,5' : '2'}
                            </AgonText>
                          </Pressable>

                          <Pressable
                            onPress={() => stepSetLoad(ex.uid, row.id, 1)}
                            style={[
                              styles.quickStepBtn,
                              { backgroundColor: theme.bg.surface },
                            ]}
                          >
                            <Plus size={12} strokeWidth={2.2} color={theme.ink.primary} />
                            <AgonText variant="caption" tone="primary" tabular>
                              {row.loadUnit === 'plates' ? '0,5' : '2'}
                            </AgonText>
                          </Pressable>

                          {!isWarmup ? (
                            <View style={styles.rirGroup}>
                              {([0, 1, 2] as RirValue[]).map((val) => {
                                const selected = row.rir === val;
                                return (
                                  <Pressable
                                    key={val}
                                    onPress={() => setSetRir(ex.uid, row.id, val)}
                                    style={[
                                      styles.rirChip,
                                      {
                                        backgroundColor: selected
                                          ? theme.brand.cobalt
                                          : theme.bg.surface,
                                      },
                                    ]}
                                  >
                                    <AgonText
                                      variant="caption"
                                      tone={selected ? 'onCobalt' : 'secondary'}
                                      tabular
                                    >
                                      {val === 2 ? '2+ RIR' : `${val} RIR`}
                                    </AgonText>
                                  </Pressable>
                                );
                              })}
                            </View>
                          ) : null}
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>

              {/* SINGLE CLEAN FULL-WIDTH "+ Adicionar Série" BAR */}
              <Pressable
                onPress={() => addSet(ex.uid)}
                style={[
                  styles.addSetBar,
                  { backgroundColor: theme.bg.surfaceSubtle },
                ]}
              >
                <Plus
                  size={15}
                  strokeWidth={2.1}
                  color={theme.ink.primary}
                />
                <AgonText variant="bodyStrong" tone="primary">
                  Adicionar Série
                </AgonText>
              </Pressable>
            </SurfaceCard>
          );
        })}

        {/* Clean Discard Link at Bottom of Workout */}
        <Pressable onPress={handleDiscard} style={styles.discardFooterBtn}>
          <Trash2
            size={15}
            strokeWidth={opticalOffsets.iconStrokeWidth}
            color={theme.accent.torch}
          />
          <AgonText variant="bodyStrong" tone="torch">
            Descartar Treino
          </AgonText>
        </Pressable>
      </ScrollView>

      {/* GROUNDED BOTTOM REST BAR */}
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

      {/* EXERCISE OPTIONS ACTION SHEET (`···`) */}
      <Modal
        visible={menuExercise !== null}
        animationType="fade"
        transparent
        onRequestClose={() => setMenuExercise(null)}
      >
        <Pressable
          onPress={() => setMenuExercise(null)}
          style={[
            styles.modalBackdrop,
            { backgroundColor: theme.overlay.scrimStrong },
          ]}
        >
          <SurfaceCard
            radius={radii.xxl}
            padding={spacing.lg}
            style={styles.sheetCard}
          >
            {menuExercise ? (
              <View style={styles.sheetList}>
                <AgonText variant="section" tone="primary" style={styles.sheetTitle}>
                  {menuExercise.item.exercise.namePt}
                </AgonText>

                <Pressable
                  onPress={() => {
                    const target = menuExercise.item;
                    setMenuExercise(null);
                    setTechniqueExercise(target);
                  }}
                  style={[styles.sheetRow, { borderTopColor: theme.border.hairline }]}
                >
                  <Info size={18} strokeWidth={1.85} color={theme.brand.cobalt} />
                  <AgonText variant="bodyStrong" tone="primary">
                    Ver Demonstração & Músculos
                  </AgonText>
                </Pressable>

                <Pressable
                  onPress={() => {
                    toggleExerciseUnit(menuExercise.item.uid);
                    setMenuExercise(null);
                  }}
                  style={[styles.sheetRow, { borderTopColor: theme.border.hairline }]}
                >
                  <Repeat size={18} strokeWidth={1.85} color={theme.brand.cobalt} />
                  <AgonText variant="bodyStrong" tone="primary">
                    Alternar Unidade ({menuExercise.item.loadUnit === 'plates' ? 'Placas → kg' : 'kg → Placas'})
                  </AgonText>
                </Pressable>

                <Pressable
                  onPress={() => {
                    insertAutoWarmup(menuExercise.item.uid);
                    setMenuExercise(null);
                  }}
                  style={[styles.sheetRow, { borderTopColor: theme.border.hairline }]}
                >
                  <Flame size={18} strokeWidth={1.85} color={theme.accent.torch} />
                  <AgonText variant="bodyStrong" tone="primary">
                    Gerar Aquecimento W1 (50%) e W2 (80%)
                  </AgonText>
                </Pressable>

                <Pressable
                  onPress={() => {
                    const target = menuExercise.item;
                    setMenuExercise(null);
                    setSwapTarget(target);
                  }}
                  style={[styles.sheetRow, { borderTopColor: theme.border.hairline }]}
                >
                  <ArrowLeftRight size={18} strokeWidth={1.85} color={theme.ink.primary} />
                  <AgonText variant="bodyStrong" tone="primary">
                    Trocar Exercício (Máquina Ocupada)
                  </AgonText>
                </Pressable>

                {menuExercise.index > 0 ? (
                  <Pressable
                    onPress={() => {
                      moveExercise(menuExercise.item.uid, -1);
                      setMenuExercise(null);
                    }}
                    style={[styles.sheetRow, { borderTopColor: theme.border.hairline }]}
                  >
                    <ArrowUp size={18} strokeWidth={1.85} color={theme.ink.secondary} />
                    <AgonText variant="bodyStrong" tone="primary">
                      Mover para Cima
                    </AgonText>
                  </Pressable>
                ) : null}

                {menuExercise.index < session.exercises.length - 1 ? (
                  <Pressable
                    onPress={() => {
                      moveExercise(menuExercise.item.uid, 1);
                      setMenuExercise(null);
                    }}
                    style={[styles.sheetRow, { borderTopColor: theme.border.hairline }]}
                  >
                    <ArrowDown size={18} strokeWidth={1.85} color={theme.ink.secondary} />
                    <AgonText variant="bodyStrong" tone="primary">
                      Mover para Baixo
                    </AgonText>
                  </Pressable>
                ) : null}
              </View>
            ) : null}
          </SurfaceCard>
        </Pressable>
      </Modal>

      {/* REAL PHOTO DEMONSTRATION & MUSCLE MAP MODAL */}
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
                      EXECUÇÃO REAL & ANATOMIA
                    </AgonText>
                    <AgonText variant="title" opticalAlign>
                      {techniqueExercise.exercise.namePt}
                    </AgonText>
                  </View>
                  <Pressable
                    onPress={() => setTechniqueExercise(null)}
                    style={[
                      styles.closeBtn,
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

                <View style={styles.demoViewerWrap}>
                  <ExerciseMotionFigure
                    animationAssetKey={
                      techniqueExercise.exercise.animationAssetKey
                    }
                    size={212}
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

      {/* SWAP BUSY MACHINE MODAL */}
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
                      styles.closeBtn,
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
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerBackBtn: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  finishPill: {
    minHeight: 36,
    paddingHorizontal: 18,
    paddingVertical: 6,
  },
  telemetryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
  },
  telemetryCol: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  telemetryDiv: {
    width: 1,
    height: 24,
  },
  scrollContent: {
    padding: spacing.md,
    gap: spacing.md,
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
  exerciseNameText: {
    fontSize: 16,
    lineHeight: 20,
  },
  moreBtn: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteLine: {
    paddingVertical: 2,
  },
  progressionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radii.sm,
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 4,
    paddingBottom: 2,
  },
  colSet: {
    width: 44,
    alignItems: 'center',
    textAlign: 'center',
  },
  colPrev: {
    width: 60,
    alignItems: 'center',
    textAlign: 'center',
  },
  colLoad: {
    flex: 1,
    textAlign: 'center',
  },
  colReps: {
    width: 62,
    textAlign: 'center',
  },
  colCheck: {
    width: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowsContainer: {
    gap: 4,
  },
  setBlock: {
    borderRadius: radii.md,
    paddingVertical: 4,
    paddingHorizontal: 2,
    gap: 6,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  setBadge: {
    width: 30,
    height: 30,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prevText: {
    textAlign: 'center',
  },
  pillInput: {
    height: 38,
    borderRadius: radii.sm,
    borderWidth: 1.5,
    textAlign: 'center',
    fontFamily: fontFamilies.uiSemiBold,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    paddingHorizontal: 4,
  },
  checkSquare: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 6,
    borderRadius: radii.md,
    borderWidth: 1,
    marginTop: 2,
  },
  quickStepBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 10,
    height: 32,
    borderRadius: radii.sm,
  },
  rirGroup: {
    flexDirection: 'row',
    marginLeft: 'auto',
    gap: 4,
  },
  rirChip: {
    paddingHorizontal: 8,
    height: 32,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addSetBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 40,
    borderRadius: radii.md,
    marginTop: 4,
  },
  discardFooterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.md,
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
  sheetCard: {
    gap: spacing.xs,
  },
  sheetList: {
    gap: 2,
  },
  sheetTitle: {
    marginBottom: spacing.sm,
  },
  sheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  modalCard: {
    maxHeight: '86%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  demoViewerWrap: {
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
