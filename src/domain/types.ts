export type LoadUnit = 'kg' | 'lb' | 'plates';

export type SetType = 'W' | 'N' | 'D' | 'F';

export type RirValue = 0 | 1 | 2 | 3 | 4 | 5;

export type UserRole = 'admin' | 'member';

export type ReactionType = 'torch' | 'laurel' | 'shield';

export type LeagueType =
  | 'consistency'
  | 'progression_pct'
  | 'valid_sets_volume'
  | 'pr_hunter';

export type PeriodFilter = 'week' | 'month' | 'all';

export type PreferredTheme = 'light' | 'dark' | 'system';

export type SyncState = 'idle' | 'syncing' | 'synced' | 'offline' | 'error';

export type MuscleSlug =
  | 'deltoids'
  | 'chest'
  | 'biceps'
  | 'forearm'
  | 'quadriceps'
  | 'gluteal'
  | 'abs'
  | 'upper-back'
  | 'trapezius'
  | 'triceps'
  | 'hamstring'
  | 'calves'
  | 'obliques';

export interface Profile {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  role: UserRole;
  homericTitle: string;
  preferredUnit: 'kg' | 'lb';
  preferredTheme: PreferredTheme;
  weeklyGoal: number;
  recoveryShields: number;
  expoPushToken: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Exercise {
  id: string;
  slug: string;
  namePt: string;
  nameEn: string | null;
  primaryMuscles: MuscleSlug[];
  secondaryMuscles: MuscleSlug[];
  equipment: string;
  defaultLoadUnit: LoadUnit;
  plateWeightEstimateKg: number | null;
  animationAssetKey: string;
  instructionsPt: string;
  cuesPt: string[];
  isOfficial: boolean;
}

export interface Routine {
  id: string;
  ownerId: string | null;
  templateKey: string | null;
  isTemplate: boolean;
  name: string;
  code: string;
  description: string | null;
  scheduledDays: number[]; // ISO 1=Mon ... 7=Sun
  createdByAdminId: string | null;
  updatedByAdminAt: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface RoutineExercise {
  id: string;
  routineId: string;
  exerciseId: string;
  sortOrder: number;
  includeWarmup: boolean;
  targetSets: number;
  targetRepsMin: number;
  targetRepsMax: number;
  isUnilateral: boolean;
  loadUnit: LoadUnit;
  restSeconds: number;
  notesFixed: string | null;
  exercise?: Exercise;
}

export interface RoutineWithExercises extends Routine {
  exercises: RoutineExercise[];
  totalValidSets: number;
}

export interface WorkoutSession {
  id: string;
  userId: string;
  routineId: string | null;
  routineNameSnapshot: string;
  routineCodeSnapshot: string;
  startedAt: string;
  endedAt: string | null;
  durationSeconds: number;
  totalVolumeKg: number;
  totalValidSets: number;
  prCount: number;
  notes: string | null;
  isRecoveryShield: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WorkoutSet {
  id: string;
  sessionId: string;
  exerciseId: string;
  exerciseOrder: number;
  setOrder: number;
  setType: SetType;
  loadValue: number;
  loadUnit: LoadUnit;
  estimatedKg: number | null;
  reps: number;
  rir: RirValue | null;
  isPr: boolean;
  completedAt: string;
}

export interface BodyMeasurement {
  id: string;
  userId: string;
  measuredAt: string;
  weightKg: number | null;
  bodyFatPct: number | null;
  chestCm: number | null;
  waistCm: number | null;
  armRightCm: number | null;
  armLeftCm: number | null;
  thighRightCm: number | null;
  thighLeftCm: number | null;
  calfCm: number | null;
  photoStoragePath: string | null;
  notes: string | null;
  createdAt: string;
}

export interface SyncQueueItem {
  id: number;
  tableName:
    | 'workout_sessions'
    | 'workout_sets'
    | 'body_measurements'
    | 'social_reactions'
    | 'profiles'
    | 'routines'
    | 'routine_exercises';
  operation: 'upsert' | 'delete';
  recordId: string;
  payloadJson: string;
  attempts: number;
  lastError: string | null;
  createdAt: string;
}

export interface WarmupSetSuggestion {
  label: 'W1' | 'W2';
  percentage: number;
  loadValue: number;
  loadUnit: LoadUnit;
  targetRepsLabel: string;
  notePt: string;
}

export interface ProgressionHint {
  ready: boolean;
  suggestedIncrement: number;
  loadUnit: LoadUnit;
  messagePt: string | null;
}

export interface PRResult {
  isPR: boolean;
  prType: 'load' | 'e1rm' | 'reps' | null;
}

export interface WeekStamp {
  key: 'SEG' | 'TER' | 'QUI' | 'SEX';
  dayIso: number; // 1=Mon, 2=Tue, 4=Thu, 5=Fri
  label: 'A' | 'B';
  done: boolean;
  isToday: boolean;
}

export type StreakStatus = 'completed' | 'on_track' | 'at_risk' | 'broken';

export interface StreakSnapshot {
  completedThisWeek: number;
  weeklyGoal: number;
  currentStreakWeeks: number;
  status: StreakStatus;
  shieldsUsedThisWeek: number;
  weekStamps: WeekStamp[];
  nextRecommendedCode: 'A' | 'B';
}
