import * as Haptics from 'expo-haptics';
import { create } from 'zustand';

import { kvStorage } from '@/data/kvStorage';
import {
  generateUuid,
  getExerciseHistoryForLogger,
  saveCompletedWorkoutSession,
} from '@/data/localDb';
import { queryClient } from '@/data/queryClient';
import {
  calculateWarmupSets,
  detectSetPR,
  estimateKgFromLoad,
  evaluateProgressionHint,
  stepLoad,
} from '@/domain/strengthMath';
import type {
  Exercise,
  LoadUnit,
  ProgressionHint,
  RirValue,
  RoutineWithExercises,
  SetType,
  WarmupSetSuggestion,
  WorkoutSession,
  WorkoutSet,
} from '@/domain/types';
import { useAuthStore } from '@/features/auth/authStore';
import {
  cancelRestNotification,
  scheduleRestEndNotification,
} from '@/services/restTimerService';

const ACTIVE_DRAFT_KEY = 'agon.active_workout_draft';

export interface ActiveSetRow {
  id: string;
  setType: SetType;
  loadValue: number;
  loadUnit: LoadUnit;
  reps: number;
  rir: RirValue | null;
  completed: boolean;
  isPr: boolean;
  prType: 'load' | 'e1rm' | 'reps' | null;
  completedAt: string | null;
  ghostLoad: number | null;
  ghostReps: number | null;
  warmupLabel?: 'W1' | 'W2';
}

export interface ActiveExerciseItem {
  uid: string;
  exerciseId: string;
  exercise: Exercise;
  sortOrder: number;
  includeWarmup: boolean;
  targetSets: number;
  targetRepsMin: number;
  targetRepsMax: number;
  isUnilateral: boolean;
  loadUnit: LoadUnit;
  restSeconds: number;
  notesFixed: string | null;
  progressionHint: ProgressionHint;
  warmupSuggestions: WarmupSetSuggestion[];
  allHistoryValidSets: Array<{ loadValue: number; reps: number }>;
  sets: ActiveSetRow[];
}

export interface ActiveWorkoutSession {
  id: string;
  routineId: string | null;
  routineName: string;
  routineCode: string;
  startedAt: string;
  isMinimized: boolean;
  restEndTimestampMs: number | null;
  restTotalSeconds: number;
  restExerciseName: string | null;
  exercises: ActiveExerciseItem[];
}

interface ActiveWorkoutStoreState {
  session: ActiveWorkoutSession | null;
  hydrateDraft: () => void;
  startWorkout: (routine: RoutineWithExercises, userId?: string | null) => void;
  toggleSetComplete: (exerciseUid: string, setId: string) => void;
  updateSetLoad: (exerciseUid: string, setId: string, value: number) => void;
  stepSetLoad: (exerciseUid: string, setId: string, direction: 1 | -1) => void;
  updateSetReps: (exerciseUid: string, setId: string, reps: number) => void;
  cycleSetType: (exerciseUid: string, setId: string) => void;
  setSetRir: (exerciseUid: string, setId: string, rir: RirValue | null) => void;
  addSet: (exerciseUid: string) => void;
  removeSet: (exerciseUid: string, setId: string) => void;
  toggleExerciseUnit: (exerciseUid: string) => void;
  insertAutoWarmup: (exerciseUid: string) => void;
  moveExercise: (exerciseUid: string, direction: -1 | 1) => void;
  swapExercise: (
    exerciseUid: string,
    replacement: Exercise,
    userId?: string | null
  ) => void;
  startRestTimer: (seconds: number, exerciseName: string) => void;
  adjustRestTimer: (deltaSeconds: number) => void;
  skipRestTimer: () => void;
  minimizeWorkout: () => void;
  expandWorkout: () => void;
  discardWorkout: () => void;
  finishWorkout: (userId: string | null) => Promise<string | null>;
}

const SET_TYPE_CYCLE: SetType[] = ['N', 'D', 'F', 'W'];

let draftPersistTimer: ReturnType<typeof setTimeout> | null = null;

function persistDraft(
  session: ActiveWorkoutSession | null,
  immediate = true
): void {
  if (draftPersistTimer) {
    clearTimeout(draftPersistTimer);
    draftPersistTimer = null;
  }
  if (!session) {
    kvStorage.remove(ACTIVE_DRAFT_KEY);
    return;
  }
  if (immediate) {
    kvStorage.setJSON(ACTIVE_DRAFT_KEY, session);
    return;
  }
  draftPersistTimer = setTimeout(() => {
    kvStorage.setJSON(ACTIVE_DRAFT_KEY, session);
    draftPersistTimer = null;
  }, 250);
}

function buildFallbackExercise(exerciseId: string, unit: LoadUnit): Exercise {
  return {
    id: exerciseId,
    slug: 'exercicio-custom',
    namePt: 'Exercício',
    nameEn: 'Exercise',
    primaryMuscles: ['chest'],
    secondaryMuscles: [],
    equipment: 'Máquina',
    defaultLoadUnit: unit,
    plateWeightEstimateKg: unit === 'plates' ? 5 : null,
    animationAssetKey: 'fig_default',
    instructionsPt: 'Execute com controle na excêntrica e 0–1 RIR.',
    cuesPt: ['Controle excêntrico', 'Amplitude completa'],
    isOfficial: false,
  };
}

function buildActiveExerciseItem(
  exercise: Exercise,
  params: {
    sortOrder: number;
    includeWarmup: boolean;
    targetSets: number;
    targetRepsMin: number;
    targetRepsMax: number;
    isUnilateral: boolean;
    loadUnit: LoadUnit;
    restSeconds: number;
    notesFixed: string | null;
  },
  userId?: string | null
): ActiveExerciseItem {
  const history = getExerciseHistoryForLogger(exercise.id, userId);
  const progressionHint = evaluateProgressionHint(
    history.recentSessionsSets,
    params.targetRepsMax,
    params.loadUnit
  );

  const defaultWorkingLoad =
    history.lastSessionSets[0]?.loadValue ??
    (params.loadUnit === 'plates' ? 5 : 10);

  const warmupSuggestions = calculateWarmupSets(
    defaultWorkingLoad,
    params.loadUnit
  );

  const sets: ActiveSetRow[] = [];

  if (params.includeWarmup && warmupSuggestions.length > 0) {
    for (const w of warmupSuggestions) {
      sets.push({
        id: generateUuid(),
        setType: 'W',
        loadValue: w.loadValue,
        loadUnit: params.loadUnit,
        reps: w.label === 'W1' ? 8 : 3,
        rir: null,
        completed: false,
        isPr: false,
        prType: null,
        completedAt: null,
        ghostLoad: null,
        ghostReps: null,
        warmupLabel: w.label,
      });
    }
  }

  for (let i = 0; i < params.targetSets; i += 1) {
    const ghost = history.lastSessionSets[i] ?? history.lastSessionSets[0] ?? null;
    sets.push({
      id: generateUuid(),
      setType: 'N',
      loadValue: ghost?.loadValue ?? defaultWorkingLoad,
      loadUnit: params.loadUnit,
      reps: ghost?.reps ?? params.targetRepsMin,
      rir: ghost?.rir ?? 1,
      completed: false,
      isPr: false,
      prType: null,
      completedAt: null,
      ghostLoad: ghost?.loadValue ?? null,
      ghostReps: ghost?.reps ?? null,
    });
  }

  return {
    uid: generateUuid(),
    exerciseId: exercise.id,
    exercise,
    sortOrder: params.sortOrder,
    includeWarmup: params.includeWarmup,
    targetSets: params.targetSets,
    targetRepsMin: params.targetRepsMin,
    targetRepsMax: params.targetRepsMax,
    isUnilateral: params.isUnilateral,
    loadUnit: params.loadUnit,
    restSeconds: params.restSeconds,
    notesFixed: params.notesFixed,
    progressionHint,
    warmupSuggestions,
    allHistoryValidSets: history.allHistoryValidSets,
    sets,
  };
}

export const useActiveWorkoutStore = create<ActiveWorkoutStoreState>(
  (set, get) => ({
    session: null,

    hydrateDraft: () => {
      const saved = kvStorage.getJSON<ActiveWorkoutSession>(ACTIVE_DRAFT_KEY);
      if (saved && Array.isArray(saved.exercises)) {
        // Clear expired rest timer cleanly on restore
        const now = Date.now();
        const restActive =
          saved.restEndTimestampMs !== null && saved.restEndTimestampMs > now;
        set({
          session: {
            ...saved,
            restEndTimestampMs: restActive ? saved.restEndTimestampMs : null,
          },
        });
      }
    },

    startWorkout: (routine, userId) => {
      const items: ActiveExerciseItem[] = routine.exercises.map((re) => {
        const ex = re.exercise ?? buildFallbackExercise(re.exerciseId, re.loadUnit);
        return buildActiveExerciseItem(
          ex,
          {
            sortOrder: re.sortOrder,
            includeWarmup: re.includeWarmup,
            targetSets: re.targetSets,
            targetRepsMin: re.targetRepsMin,
            targetRepsMax: re.targetRepsMax,
            isUnilateral: re.isUnilateral,
            loadUnit: re.loadUnit,
            restSeconds: re.restSeconds,
            notesFixed: re.notesFixed,
          },
          userId
        );
      });

      const nextSession: ActiveWorkoutSession = {
        id: generateUuid(),
        routineId: routine.isTemplate ? null : routine.id,
        routineName: routine.name,
        routineCode: routine.code,
        startedAt: new Date().toISOString(),
        isMinimized: false,
        restEndTimestampMs: null,
        restTotalSeconds: 120,
        restExerciseName: null,
        exercises: items,
      };

      persistDraft(nextSession);
      set({ session: nextSession });
    },

    toggleSetComplete: (exerciseUid, setId) => {
      const current = get().session;
      if (!current) return;

      let shouldStartRest = false;
      let restSeconds = 120;
      let restExerciseName = '';
      let triggeredPr = false;

      const nextExercises = current.exercises.map((ex) => {
        if (ex.uid !== exerciseUid) return ex;
        restSeconds = ex.restSeconds;
        restExerciseName = ex.exercise.namePt;

        const completedPriorInSession = ex.sets
          .filter((s) => s.id !== setId && s.completed && s.setType !== 'W')
          .map((s) => ({ loadValue: s.loadValue, reps: s.reps }));

        const combinedHistory = [
          ...ex.allHistoryValidSets,
          ...completedPriorInSession,
        ];

        const nextSets = ex.sets.map((row) => {
          if (row.id !== setId) return row;
          const nextCompleted = !row.completed;
          if (!nextCompleted) {
            return {
              ...row,
              completed: false,
              isPr: false,
              prType: null,
              completedAt: null,
            };
          }

          shouldStartRest = true;
          const pr = detectSetPR(
            {
              setType: row.setType,
              loadValue: row.loadValue,
              reps: row.reps,
            },
            combinedHistory
          );
          if (pr.isPR) triggeredPr = true;

          return {
            ...row,
            completed: true,
            isPr: pr.isPR,
            prType: pr.prType,
            completedAt: new Date().toISOString(),
          };
        });

        return { ...ex, sets: nextSets };
      });

      const nextEndMs = shouldStartRest
        ? Date.now() + restSeconds * 1000
        : current.restEndTimestampMs;

      const nextSession: ActiveWorkoutSession = {
        ...current,
        exercises: nextExercises,
        restEndTimestampMs: nextEndMs,
        restTotalSeconds: shouldStartRest
          ? restSeconds
          : current.restTotalSeconds,
        restExerciseName: shouldStartRest
          ? restExerciseName
          : current.restExerciseName,
      };

      persistDraft(nextSession);
      set({ session: nextSession });

      if (shouldStartRest && nextEndMs) {
        if (triggeredPr) {
          void Haptics.notificationAsync(
            Haptics.NotificationFeedbackType.Success
          );
        } else {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
        void scheduleRestEndNotification(nextEndMs, restExerciseName);
      } else {
        void Haptics.selectionAsync();
      }
    },

    updateSetLoad: (exerciseUid, setId, value) => {
      const current = get().session;
      if (!current) return;
      const safeVal = Number.isFinite(value) && value >= 0 ? value : 0;
      const nextSession: ActiveWorkoutSession = {
        ...current,
        exercises: current.exercises.map((ex) =>
          ex.uid !== exerciseUid
            ? ex
            : {
                ...ex,
                sets: ex.sets.map((s) =>
                  s.id === setId ? { ...s, loadValue: safeVal } : s
                ),
              }
        ),
      };
      persistDraft(nextSession, false);
      set({ session: nextSession });
    },

    stepSetLoad: (exerciseUid, setId, direction) => {
      const current = get().session;
      if (!current) return;
      void Haptics.selectionAsync();
      const nextSession: ActiveWorkoutSession = {
        ...current,
        exercises: current.exercises.map((ex) =>
          ex.uid !== exerciseUid
            ? ex
            : {
                ...ex,
                sets: ex.sets.map((s) =>
                  s.id === setId
                    ? {
                        ...s,
                        loadValue: stepLoad(s.loadValue, s.loadUnit, direction),
                      }
                    : s
                ),
              }
        ),
      };
      persistDraft(nextSession);
      set({ session: nextSession });
    },

    updateSetReps: (exerciseUid, setId, reps) => {
      const current = get().session;
      if (!current) return;
      const safeReps = Number.isFinite(reps) && reps >= 0 ? Math.round(reps) : 0;
      const nextSession: ActiveWorkoutSession = {
        ...current,
        exercises: current.exercises.map((ex) =>
          ex.uid !== exerciseUid
            ? ex
            : {
                ...ex,
                sets: ex.sets.map((s) =>
                  s.id === setId ? { ...s, reps: safeReps } : s
                ),
              }
        ),
      };
      persistDraft(nextSession, false);
      set({ session: nextSession });
    },

    cycleSetType: (exerciseUid, setId) => {
      const current = get().session;
      if (!current) return;
      void Haptics.selectionAsync();
      const nextSession: ActiveWorkoutSession = {
        ...current,
        exercises: current.exercises.map((ex) =>
          ex.uid !== exerciseUid
            ? ex
            : {
                ...ex,
                sets: ex.sets.map((s) => {
                  if (s.id !== setId) return s;
                  const idx = SET_TYPE_CYCLE.indexOf(s.setType);
                  const nextType =
                    SET_TYPE_CYCLE[(idx + 1) % SET_TYPE_CYCLE.length] ?? 'N';
                  return {
                    ...s,
                    setType: nextType,
                    isPr: nextType === 'W' ? false : s.isPr,
                    prType: nextType === 'W' ? null : s.prType,
                  };
                }),
              }
        ),
      };
      persistDraft(nextSession);
      set({ session: nextSession });
    },

    setSetRir: (exerciseUid, setId, rir) => {
      const current = get().session;
      if (!current) return;
      void Haptics.selectionAsync();
      const nextSession: ActiveWorkoutSession = {
        ...current,
        exercises: current.exercises.map((ex) =>
          ex.uid !== exerciseUid
            ? ex
            : {
                ...ex,
                sets: ex.sets.map((s) => (s.id === setId ? { ...s, rir } : s)),
              }
        ),
      };
      persistDraft(nextSession);
      set({ session: nextSession });
    },

    addSet: (exerciseUid) => {
      const current = get().session;
      if (!current) return;
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const nextSession: ActiveWorkoutSession = {
        ...current,
        exercises: current.exercises.map((ex) => {
          if (ex.uid !== exerciseUid) return ex;
          const lastWorking =
            [...ex.sets].reverse().find((s) => s.setType !== 'W') ??
            ex.sets[ex.sets.length - 1];
          const newSet: ActiveSetRow = {
            id: generateUuid(),
            setType: 'N',
            loadValue:
              lastWorking?.loadValue ?? (ex.loadUnit === 'plates' ? 5 : 10),
            loadUnit: ex.loadUnit,
            reps: lastWorking?.reps ?? ex.targetRepsMin,
            rir: 1,
            completed: false,
            isPr: false,
            prType: null,
            completedAt: null,
            ghostLoad: lastWorking?.ghostLoad ?? null,
            ghostReps: lastWorking?.ghostReps ?? null,
          };
          return { ...ex, sets: [...ex.sets, newSet] };
        }),
      };
      persistDraft(nextSession);
      set({ session: nextSession });
    },

    removeSet: (exerciseUid, setId) => {
      const current = get().session;
      if (!current) return;
      const nextSession: ActiveWorkoutSession = {
        ...current,
        exercises: current.exercises.map((ex) => {
          if (ex.uid !== exerciseUid) return ex;
          if (ex.sets.length <= 1) return ex;
          return { ...ex, sets: ex.sets.filter((s) => s.id !== setId) };
        }),
      };
      persistDraft(nextSession);
      set({ session: nextSession });
    },

    toggleExerciseUnit: (exerciseUid) => {
      const current = get().session;
      if (!current) return;
      void Haptics.selectionAsync();
      const nextSession: ActiveWorkoutSession = {
        ...current,
        exercises: current.exercises.map((ex) => {
          if (ex.uid !== exerciseUid) return ex;
          const nextUnit: LoadUnit = ex.loadUnit === 'plates' ? 'kg' : 'plates';
          return {
            ...ex,
            loadUnit: nextUnit,
            sets: ex.sets.map((s) =>
              s.completed ? s : { ...s, loadUnit: nextUnit }
            ),
          };
        }),
      };
      persistDraft(nextSession);
      set({ session: nextSession });
    },

    insertAutoWarmup: (exerciseUid) => {
      const current = get().session;
      if (!current) return;
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const nextSession: ActiveWorkoutSession = {
        ...current,
        exercises: current.exercises.map((ex) => {
          if (ex.uid !== exerciseUid) return ex;
          const firstWorking = ex.sets.find((s) => s.setType !== 'W');
          const baseLoad =
            firstWorking?.loadValue ?? (ex.loadUnit === 'plates' ? 6 : 12);
          const suggestions = calculateWarmupSets(baseLoad, ex.loadUnit);
          const warmups: ActiveSetRow[] = suggestions.map((w) => ({
            id: generateUuid(),
            setType: 'W',
            loadValue: w.loadValue,
            loadUnit: ex.loadUnit,
            reps: w.label === 'W1' ? 8 : 3,
            rir: null,
            completed: false,
            isPr: false,
            prType: null,
            completedAt: null,
            ghostLoad: null,
            ghostReps: null,
            warmupLabel: w.label,
          }));
          return {
            ...ex,
            warmupSuggestions: suggestions,
            sets: [...warmups, ...ex.sets.filter((s) => s.setType !== 'W')],
          };
        }),
      };
      persistDraft(nextSession);
      set({ session: nextSession });
    },

    moveExercise: (exerciseUid, direction) => {
      const current = get().session;
      if (!current) return;
      const idx = current.exercises.findIndex((e) => e.uid === exerciseUid);
      const targetIdx = idx + direction;
      if (idx < 0 || targetIdx < 0 || targetIdx >= current.exercises.length) {
        return;
      }
      void Haptics.selectionAsync();
      const copy = [...current.exercises];
      const [moved] = copy.splice(idx, 1);
      if (!moved) return;
      copy.splice(targetIdx, 0, moved);
      const reindexed = copy.map((item, i) => ({ ...item, sortOrder: i + 1 }));
      const nextSession: ActiveWorkoutSession = {
        ...current,
        exercises: reindexed,
      };
      persistDraft(nextSession);
      set({ session: nextSession });
    },

    swapExercise: (exerciseUid, replacement, userId) => {
      const current = get().session;
      if (!current) return;
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const nextSession: ActiveWorkoutSession = {
        ...current,
        exercises: current.exercises.map((ex) => {
          if (ex.uid !== exerciseUid) return ex;
          return buildActiveExerciseItem(
            replacement,
            {
              sortOrder: ex.sortOrder,
              includeWarmup: ex.includeWarmup,
              targetSets: ex.targetSets,
              targetRepsMin: ex.targetRepsMin,
              targetRepsMax: ex.targetRepsMax,
              isUnilateral: ex.isUnilateral,
              loadUnit: replacement.defaultLoadUnit,
              restSeconds: ex.restSeconds,
              notesFixed: `Substituto de ${ex.exercise.namePt}`,
            },
            userId
          );
        }),
      };
      persistDraft(nextSession);
      set({ session: nextSession });
    },

    startRestTimer: (seconds, exerciseName) => {
      const current = get().session;
      if (!current) return;
      const safeSec = Math.max(10, seconds);
      const endMs = Date.now() + safeSec * 1000;
      const nextSession: ActiveWorkoutSession = {
        ...current,
        restEndTimestampMs: endMs,
        restTotalSeconds: safeSec,
        restExerciseName: exerciseName,
      };
      persistDraft(nextSession);
      set({ session: nextSession });
      void scheduleRestEndNotification(endMs, exerciseName);
    },

    adjustRestTimer: (deltaSeconds) => {
      const current = get().session;
      if (!current || !current.restEndTimestampMs) return;
      void Haptics.selectionAsync();
      const nextEnd = Math.max(
        Date.now() + 3000,
        current.restEndTimestampMs + deltaSeconds * 1000
      );
      const nextTotal = Math.max(15, current.restTotalSeconds + deltaSeconds);
      const nextSession: ActiveWorkoutSession = {
        ...current,
        restEndTimestampMs: nextEnd,
        restTotalSeconds: nextTotal,
      };
      persistDraft(nextSession);
      set({ session: nextSession });
      void scheduleRestEndNotification(
        nextEnd,
        current.restExerciseName ?? 'Série'
      );
    },

    skipRestTimer: () => {
      const current = get().session;
      if (!current) return;
      void Haptics.selectionAsync();
      const nextSession: ActiveWorkoutSession = {
        ...current,
        restEndTimestampMs: null,
      };
      persistDraft(nextSession);
      set({ session: nextSession });
      void cancelRestNotification();
    },

    minimizeWorkout: () => {
      const current = get().session;
      if (!current) return;
      const nextSession: ActiveWorkoutSession = {
        ...current,
        isMinimized: true,
      };
      persistDraft(nextSession);
      set({ session: nextSession });
    },

    expandWorkout: () => {
      const current = get().session;
      if (!current) return;
      const nextSession: ActiveWorkoutSession = {
        ...current,
        isMinimized: false,
      };
      persistDraft(nextSession);
      set({ session: nextSession });
    },

    discardWorkout: () => {
      void cancelRestNotification();
      persistDraft(null);
      set({ session: null });
    },

    finishWorkout: async (userId) => {
      const current = get().session;
      if (!current) return null;

      await cancelRestNotification();

      const endedAt = new Date().toISOString();
      const startedMs = new Date(current.startedAt).getTime();
      const durationSeconds = Math.max(
        60,
        Math.round((Date.now() - startedMs) / 1000)
      );

      const completedSets: WorkoutSet[] = [];
      let totalValidSets = 0;
      let totalVolumeKg = 0;
      let prCount = 0;

      for (const ex of current.exercises) {
        let setOrder = 1;
        for (const s of ex.sets) {
          if (!s.completed) continue;
          const estKg = estimateKgFromLoad(
            s.loadValue,
            s.loadUnit,
            ex.exercise.plateWeightEstimateKg
          );
          if (s.setType !== 'W') {
            totalValidSets += 1;
            totalVolumeKg += estKg * s.reps;
            if (s.isPr) prCount += 1;
          }
          completedSets.push({
            id: s.id,
            sessionId: current.id,
            exerciseId: ex.exerciseId,
            exerciseOrder: ex.sortOrder,
            setOrder,
            setType: s.setType,
            loadValue: s.loadValue,
            loadUnit: s.loadUnit,
            estimatedKg: estKg,
            reps: s.reps,
            rir: s.rir,
            isPr: s.setType === 'W' ? false : s.isPr,
            completedAt: s.completedAt ?? endedAt,
          });
          setOrder += 1;
        }
      }

      const effectiveUserId = userId ?? 'local-offline-athlete';
      const sessionRecord: WorkoutSession = {
        id: current.id,
        userId: effectiveUserId,
        routineId: current.routineId,
        routineNameSnapshot: current.routineName,
        routineCodeSnapshot: current.routineCode,
        startedAt: current.startedAt,
        endedAt,
        durationSeconds,
        totalVolumeKg: Math.round(totalVolumeKg * 100) / 100,
        totalValidSets,
        prCount,
        notes: null,
        isRecoveryShield: false,
        createdAt: current.startedAt,
        updatedAt: endedAt,
      };

      saveCompletedWorkoutSession(
        sessionRecord,
        completedSets,
        Boolean(userId)
      );

      persistDraft(null);
      set({ session: null });

      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await queryClient.invalidateQueries({ queryKey: ['streak'] });
      await queryClient.invalidateQueries({ queryKey: ['routines'] });

      if (userId) {
        void useAuthStore.getState().syncNow();
      }

      return sessionRecord.id;
    },
  })
);
