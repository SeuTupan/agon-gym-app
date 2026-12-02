import {
  OFFICIAL_EXERCISES,
  OFFICIAL_ROUTINE_EXERCISES,
  OFFICIAL_TEMPLATE_ROUTINES,
} from '@/domain/officialSeed';
import { calculateE1RM } from '@/domain/strengthMath';
import type {
  BodyMeasurement,
  Exercise,
  LoadUnit,
  MuscleSlug,
  Profile,
  RirValue,
  RoutineWithExercises,
  SyncQueueItem,
  WorkoutSession,
  WorkoutSet,
} from '@/domain/types';

export interface ExerciseLoggerHistory {
  lastSessionSets: Array<{
    loadValue: number;
    loadUnit: LoadUnit;
    reps: number;
    rir: RirValue | null;
  }>;
  recentSessionsSets: Array<
    Array<{ loadValue: number; reps: number; rir: number | null }>
  >;
  allHistoryValidSets: Array<{ loadValue: number; reps: number }>;
}

export interface WorkoutSessionDetails {
  session: WorkoutSession;
  sets: Array<WorkoutSet & { exercise?: Exercise }>;
}

export interface MuscleVolumeEntry {
  muscle: MuscleSlug;
  validSets: number;
}

export interface ExerciseEvolutionPoint {
  dateIso: string;
  maxLoad: number;
  loadUnit: LoadUnit;
  bestE1rm: number;
  bestReps: number;
  isPr: boolean;
}

export interface PrMuralEntry {
  exerciseId: string;
  exerciseNamePt: string;
  bestLoad: number;
  loadUnit: LoadUnit;
  bestReps: number;
  bestE1rm: number;
  achievedAt: string;
}

// In-memory repository for Expo Web preview (Android uses native expo-sqlite in localDb.ts)
const webProfiles = new Map<string, Profile>();
const webExercises = new Map<string, Exercise>(
  OFFICIAL_EXERCISES.map((e) => [e.id, e])
);
const webUserRoutines = new Map<string, RoutineWithExercises[]>();
const webSessions: WorkoutSession[] = [];
const webSets: WorkoutSet[] = [];
const webMeasurements: BodyMeasurement[] = [];
const webSyncQueue: SyncQueueItem[] = [];
let nextSyncId = 1;

export function generateUuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function initializeLocalDatabase(): void {
  // Already seeded in memory
}

export function upsertLocalExercises(exercises: Exercise[]): void {
  for (const e of exercises) webExercises.set(e.id, e);
}

export function getLocalExercises(): Exercise[] {
  return Array.from(webExercises.values()).sort((a, b) =>
    a.namePt.localeCompare(b.namePt)
  );
}

export function getLocalRoutinesWithExercises(
  ownerId?: string | null
): RoutineWithExercises[] {
  if (ownerId && webUserRoutines.has(ownerId)) {
    return webUserRoutines.get(ownerId) ?? [];
  }
  return OFFICIAL_TEMPLATE_ROUTINES.map((r) => {
    const items = OFFICIAL_ROUTINE_EXERCISES.filter(
      (re) => re.routineId === r.id
    ).map((re) => ({
      ...re,
      exercise: webExercises.get(re.exerciseId),
    }));
    return {
      ...r,
      exercises: items,
      totalValidSets: items.reduce((sum, i) => sum + i.targetSets, 0),
    };
  });
}

export function replaceLocalUserRoutines(
  ownerId: string,
  routines: RoutineWithExercises[]
): void {
  webUserRoutines.set(ownerId, routines);
}

export function getLocalProfile(userId: string): Profile | null {
  return webProfiles.get(userId) ?? null;
}

export function upsertLocalProfile(profile: Profile): void {
  webProfiles.set(profile.id, profile);
}

export function upsertLocalWorkoutSessions(sessions: WorkoutSession[]): void {
  for (const s of sessions) {
    const idx = webSessions.findIndex((x) => x.id === s.id);
    if (idx >= 0) webSessions[idx] = s;
    else webSessions.push(s);
  }
}

export function getLocalCompletedSessionDates(
  userId?: string | null
): { completedDates: string[]; shieldDates: string[] } {
  const completedDates: string[] = [];
  const shieldDates: string[] = [];
  for (const s of webSessions) {
    if (userId && s.userId !== userId) continue;
    if (!s.endedAt) continue;
    if (s.isRecoveryShield) shieldDates.push(s.startedAt);
    else completedDates.push(s.startedAt);
  }
  return { completedDates, shieldDates };
}

export function enqueueSyncMutation(
  tableName: SyncQueueItem['tableName'],
  operation: SyncQueueItem['operation'],
  recordId: string,
  payload: Record<string, unknown>
): void {
  webSyncQueue.push({
    id: nextSyncId++,
    tableName,
    operation,
    recordId,
    payloadJson: JSON.stringify(payload),
    attempts: 0,
    lastError: null,
    createdAt: new Date().toISOString(),
  });
}

export function getPendingSyncItems(): SyncQueueItem[] {
  return [...webSyncQueue];
}

export function getPendingSyncCount(): number {
  return webSyncQueue.length;
}

export function deleteSyncItem(id: number): void {
  const idx = webSyncQueue.findIndex((x) => x.id === id);
  if (idx >= 0) webSyncQueue.splice(idx, 1);
}

export function recordSyncError(id: number, errorMessage: string): void {
  const item = webSyncQueue.find((x) => x.id === id);
  if (item) {
    item.attempts += 1;
    item.lastError = errorMessage;
  }
}

export function getExerciseHistoryForLogger(
  exerciseId: string,
  userId?: string | null
): ExerciseLoggerHistory {
  const validSessionIds = new Set(
    webSessions
      .filter((s) => (!userId || s.userId === userId) && s.endedAt)
      .map((s) => s.id)
  );
  const matching = webSets.filter(
    (st) =>
      st.exerciseId === exerciseId &&
      st.setType !== 'W' &&
      validSessionIds.has(st.sessionId)
  );
  return {
    lastSessionSets: matching.slice(-3).map((s) => ({
      loadValue: s.loadValue,
      loadUnit: s.loadUnit,
      reps: s.reps,
      rir: s.rir,
    })),
    recentSessionsSets: [],
    allHistoryValidSets: matching.map((s) => ({
      loadValue: s.loadValue,
      reps: s.reps,
    })),
  };
}

export function saveCompletedWorkoutSession(
  session: WorkoutSession,
  sets: WorkoutSet[],
  _enqueueForRemoteSync = true
): void {
  upsertLocalWorkoutSessions([session]);
  for (const st of sets) webSets.push(st);
}

export function getWorkoutSessionDetails(
  sessionId: string
): WorkoutSessionDetails | null {
  const session = webSessions.find((s) => s.id === sessionId);
  if (!session) return null;
  const sets = webSets
    .filter((st) => st.sessionId === sessionId)
    .map((st) => ({ ...st, exercise: webExercises.get(st.exerciseId) }));
  return { session, sets };
}

export function getLocalSessionsForChronicle(
  userId?: string | null
): WorkoutSession[] {
  return webSessions
    .filter((s) => (!userId || s.userId === userId) && s.endedAt)
    .sort(
      (a, b) =>
        new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
    );
}

export function getLocalWeeklyMuscleVolume(
  userId?: string | null
): MuscleVolumeEntry[] {
  const since = Date.now() - 7 * 86_400_000;
  const recentIds = new Set(
    webSessions
      .filter(
        (s) =>
          (!userId || s.userId === userId) &&
          s.endedAt &&
          new Date(s.startedAt).getTime() >= since
      )
      .map((s) => s.id)
  );
  const counts = new Map<MuscleSlug, number>();
  for (const st of webSets) {
    if (!recentIds.has(st.sessionId) || st.setType === 'W') continue;
    const ex = webExercises.get(st.exerciseId);
    if (!ex) continue;
    for (const m of ex.primaryMuscles) counts.set(m, (counts.get(m) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([muscle, validSets]) => ({ muscle, validSets }))
    .sort((a, b) => b.validSets - a.validSets);
}

export function getLocalExerciseEvolution(
  exerciseId: string,
  userId?: string | null
): ExerciseEvolutionPoint[] {
  const sessions = getLocalSessionsForChronicle(userId).reverse();
  const points: ExerciseEvolutionPoint[] = [];
  for (const s of sessions) {
    const sets = webSets.filter(
      (st) =>
        st.sessionId === s.id &&
        st.exerciseId === exerciseId &&
        st.setType !== 'W'
    );
    if (sets.length === 0) continue;
    let maxLoad = 0;
    let bestE1rm = 0;
    let bestReps = 0;
    let isPr = false;
    for (const st of sets) {
      if (st.loadValue > maxLoad) maxLoad = st.loadValue;
      const e1 = calculateE1RM(st.loadValue, st.reps);
      if (e1 > bestE1rm) {
        bestE1rm = e1;
        bestReps = st.reps;
      }
      if (st.isPr) isPr = true;
    }
    points.push({
      dateIso: s.startedAt,
      maxLoad,
      loadUnit: sets[0]?.loadUnit ?? 'plates',
      bestE1rm,
      bestReps,
      isPr,
    });
  }
  return points;
}

export function getLocalPrMural(userId?: string | null): PrMuralEntry[] {
  const validIds = new Set(
    getLocalSessionsForChronicle(userId).map((s) => s.id)
  );
  const best = new Map<string, PrMuralEntry>();
  for (const st of webSets) {
    if (!validIds.has(st.sessionId) || st.setType === 'W') continue;
    const e1rm = calculateE1RM(st.loadValue, st.reps);
    const cur = best.get(st.exerciseId);
    if (!cur || e1rm > cur.bestE1rm) {
      best.set(st.exerciseId, {
        exerciseId: st.exerciseId,
        exerciseNamePt: webExercises.get(st.exerciseId)?.namePt ?? 'Exercício',
        bestLoad: st.loadValue,
        loadUnit: st.loadUnit,
        bestReps: st.reps,
        bestE1rm: e1rm,
        achievedAt: st.completedAt,
      });
    }
  }
  return Array.from(best.values());
}

export function getLocalBodyMeasurements(
  userId?: string | null
): BodyMeasurement[] {
  return webMeasurements.filter((m) => !userId || m.userId === userId);
}

export function saveLocalBodyMeasurement(
  m: BodyMeasurement,
  _enqueueForRemoteSync = true
): void {
  webMeasurements.unshift(m);
}
