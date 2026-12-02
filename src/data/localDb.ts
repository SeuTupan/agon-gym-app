import * as Crypto from 'expo-crypto';
import * as SQLite from 'expo-sqlite';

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
  Routine,
  RoutineExercise,
  RoutineWithExercises,
  SetType,
  SyncQueueItem,
  WorkoutSession,
  WorkoutSet,
} from '@/domain/types';

let dbInstance: SQLite.SQLiteDatabase | null = null;
let initialized = false;

export function generateUuid(): string {
  try {
    return Crypto.randomUUID();
  } catch {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.floor(Math.random() * 16);
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }
}

function getDb(): SQLite.SQLiteDatabase {
  if (!dbInstance) {
    dbInstance = SQLite.openDatabaseSync('agon.db');
  }
  return dbInstance;
}

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function initializeLocalDatabase(): void {
  if (initialized) return;
  const db = getDb();

  db.execSync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS local_profiles (
      id TEXT PRIMARY KEY NOT NULL,
      username TEXT NOT NULL,
      display_name TEXT NOT NULL,
      avatar_url TEXT,
      role TEXT NOT NULL DEFAULT 'member',
      homeric_title TEXT NOT NULL DEFAULT 'Viajante do Egeu',
      preferred_unit TEXT NOT NULL DEFAULT 'kg',
      preferred_theme TEXT NOT NULL DEFAULT 'system',
      weekly_goal INTEGER NOT NULL DEFAULT 4,
      recovery_shields INTEGER NOT NULL DEFAULT 1,
      expo_push_token TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS local_exercises (
      id TEXT PRIMARY KEY NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      name_pt TEXT NOT NULL,
      name_en TEXT,
      primary_muscles_json TEXT NOT NULL DEFAULT '[]',
      secondary_muscles_json TEXT NOT NULL DEFAULT '[]',
      equipment TEXT NOT NULL,
      default_load_unit TEXT NOT NULL DEFAULT 'plates',
      plate_weight_estimate_kg REAL,
      animation_asset_key TEXT NOT NULL,
      instructions_pt TEXT NOT NULL,
      cues_pt_json TEXT NOT NULL DEFAULT '[]',
      is_official INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS local_routines (
      id TEXT PRIMARY KEY NOT NULL,
      owner_id TEXT,
      template_key TEXT,
      is_template INTEGER NOT NULL DEFAULT 0,
      name TEXT NOT NULL,
      code TEXT NOT NULL DEFAULT 'A',
      description TEXT,
      scheduled_days_json TEXT NOT NULL DEFAULT '[]',
      created_by_admin_id TEXT,
      updated_by_admin_at TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS local_routine_exercises (
      id TEXT PRIMARY KEY NOT NULL,
      routine_id TEXT NOT NULL,
      exercise_id TEXT NOT NULL,
      sort_order INTEGER NOT NULL,
      include_warmup INTEGER NOT NULL DEFAULT 0,
      target_sets INTEGER NOT NULL,
      target_reps_min INTEGER NOT NULL,
      target_reps_max INTEGER NOT NULL,
      is_unilateral INTEGER NOT NULL DEFAULT 0,
      load_unit TEXT NOT NULL DEFAULT 'plates',
      rest_seconds INTEGER NOT NULL DEFAULT 120,
      notes_fixed TEXT,
      FOREIGN KEY (routine_id) REFERENCES local_routines(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS local_workout_sessions (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      routine_id TEXT,
      routine_name_snapshot TEXT NOT NULL,
      routine_code_snapshot TEXT NOT NULL DEFAULT 'A',
      started_at TEXT NOT NULL,
      ended_at TEXT,
      duration_seconds INTEGER NOT NULL DEFAULT 0,
      total_volume_kg REAL NOT NULL DEFAULT 0,
      total_valid_sets INTEGER NOT NULL DEFAULT 0,
      pr_count INTEGER NOT NULL DEFAULT 0,
      notes TEXT,
      is_recovery_shield INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS local_workout_sets (
      id TEXT PRIMARY KEY NOT NULL,
      session_id TEXT NOT NULL,
      exercise_id TEXT NOT NULL,
      exercise_order INTEGER NOT NULL DEFAULT 1,
      set_order INTEGER NOT NULL,
      set_type TEXT NOT NULL DEFAULT 'N',
      load_value REAL NOT NULL DEFAULT 0,
      load_unit TEXT NOT NULL DEFAULT 'plates',
      estimated_kg REAL,
      reps INTEGER NOT NULL DEFAULT 0,
      rir INTEGER,
      is_pr INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT NOT NULL,
      FOREIGN KEY (session_id) REFERENCES local_workout_sessions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS local_body_measurements (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      measured_at TEXT NOT NULL,
      weight_kg REAL,
      body_fat_pct REAL,
      chest_cm REAL,
      waist_cm REAL,
      arm_right_cm REAL,
      arm_left_cm REAL,
      thigh_right_cm REAL,
      thigh_left_cm REAL,
      calf_cm REAL,
      photo_storage_path TEXT,
      notes TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sync_queue (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      table_name TEXT NOT NULL,
      operation TEXT NOT NULL,
      record_id TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      last_error TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_local_routines_owner ON local_routines(owner_id, sort_order);
    CREATE INDEX IF NOT EXISTS idx_local_re_routine ON local_routine_exercises(routine_id, sort_order);
    CREATE INDEX IF NOT EXISTS idx_local_sessions_user ON local_workout_sessions(user_id, started_at DESC);
    CREATE INDEX IF NOT EXISTS idx_local_sets_session ON local_workout_sets(session_id, exercise_order, set_order);
  `);

  seedOfficialCatalogIfEmpty(db);
  initialized = true;
}

function seedOfficialCatalogIfEmpty(db: SQLite.SQLiteDatabase): void {
  const exCount = db.getFirstSync<{ cnt: number }>(
    'SELECT COUNT(*) AS cnt FROM local_exercises'
  );
  if (!exCount || exCount.cnt === 0) {
    upsertLocalExercises(OFFICIAL_EXERCISES);
  }

  const routineCount = db.getFirstSync<{ cnt: number }>(
    'SELECT COUNT(*) AS cnt FROM local_routines WHERE is_template = 1'
  );
  if (!routineCount || routineCount.cnt === 0) {
    db.withTransactionSync(() => {
      for (const r of OFFICIAL_TEMPLATE_ROUTINES) {
        db.runSync(
          `INSERT OR REPLACE INTO local_routines (
            id, owner_id, template_key, is_template, name, code, description,
            scheduled_days_json, created_by_admin_id, updated_by_admin_at,
            is_active, sort_order, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            r.id,
            r.ownerId,
            r.templateKey,
            r.isTemplate ? 1 : 0,
            r.name,
            r.code,
            r.description,
            JSON.stringify(r.scheduledDays),
            r.createdByAdminId,
            r.updatedByAdminAt,
            r.isActive ? 1 : 0,
            r.sortOrder,
            r.createdAt,
            r.updatedAt,
          ]
        );
      }
      for (const re of OFFICIAL_ROUTINE_EXERCISES) {
        db.runSync(
          `INSERT OR REPLACE INTO local_routine_exercises (
            id, routine_id, exercise_id, sort_order, include_warmup,
            target_sets, target_reps_min, target_reps_max, is_unilateral,
            load_unit, rest_seconds, notes_fixed
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            re.id,
            re.routineId,
            re.exerciseId,
            re.sortOrder,
            re.includeWarmup ? 1 : 0,
            re.targetSets,
            re.targetRepsMin,
            re.targetRepsMax,
            re.isUnilateral ? 1 : 0,
            re.loadUnit,
            re.restSeconds,
            re.notesFixed,
          ]
        );
      }
    });
  }
}

interface RawExerciseRow {
  id: string;
  slug: string;
  name_pt: string;
  name_en: string | null;
  primary_muscles_json: string;
  secondary_muscles_json: string;
  equipment: string;
  default_load_unit: string;
  plate_weight_estimate_kg: number | null;
  animation_asset_key: string;
  instructions_pt: string;
  cues_pt_json: string;
  is_official: number;
}

function mapExerciseRow(row: RawExerciseRow): Exercise {
  return {
    id: row.id,
    slug: row.slug,
    namePt: row.name_pt,
    nameEn: row.name_en,
    primaryMuscles: safeJsonParse<MuscleSlug[]>(row.primary_muscles_json, []),
    secondaryMuscles: safeJsonParse<MuscleSlug[]>(row.secondary_muscles_json, []),
    equipment: row.equipment,
    defaultLoadUnit: row.default_load_unit as LoadUnit,
    plateWeightEstimateKg: row.plate_weight_estimate_kg,
    animationAssetKey: row.animation_asset_key,
    instructionsPt: row.instructions_pt,
    cuesPt: safeJsonParse<string[]>(row.cues_pt_json, []),
    isOfficial: row.is_official === 1,
  };
}

export function upsertLocalExercises(exercises: Exercise[]): void {
  const db = getDb();
  db.withTransactionSync(() => {
    for (const ex of exercises) {
      db.runSync(
        `INSERT OR REPLACE INTO local_exercises (
          id, slug, name_pt, name_en, primary_muscles_json, secondary_muscles_json,
          equipment, default_load_unit, plate_weight_estimate_kg,
          animation_asset_key, instructions_pt, cues_pt_json, is_official
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          ex.id,
          ex.slug,
          ex.namePt,
          ex.nameEn,
          JSON.stringify(ex.primaryMuscles),
          JSON.stringify(ex.secondaryMuscles),
          ex.equipment,
          ex.defaultLoadUnit,
          ex.plateWeightEstimateKg,
          ex.animationAssetKey,
          ex.instructionsPt,
          JSON.stringify(ex.cuesPt),
          ex.isOfficial ? 1 : 0,
        ]
      );
    }
  });
}

export function getLocalExercises(): Exercise[] {
  initializeLocalDatabase();
  const db = getDb();
  const rows = db.getAllSync<RawExerciseRow>(
    'SELECT * FROM local_exercises ORDER BY name_pt ASC'
  );
  return rows.map(mapExerciseRow);
}

interface RawRoutineRow {
  id: string;
  owner_id: string | null;
  template_key: string | null;
  is_template: number;
  name: string;
  code: string;
  description: string | null;
  scheduled_days_json: string;
  created_by_admin_id: string | null;
  updated_by_admin_at: string | null;
  is_active: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

interface RawRoutineExerciseRow {
  id: string;
  routine_id: string;
  exercise_id: string;
  sort_order: number;
  include_warmup: number;
  target_sets: number;
  target_reps_min: number;
  target_reps_max: number;
  is_unilateral: number;
  load_unit: string;
  rest_seconds: number;
  notes_fixed: string | null;
}

export function getLocalRoutinesWithExercises(
  ownerId?: string | null
): RoutineWithExercises[] {
  initializeLocalDatabase();
  const db = getDb();

  let routineRows: RawRoutineRow[] = [];
  if (ownerId) {
    routineRows = db.getAllSync<RawRoutineRow>(
      `SELECT * FROM local_routines
       WHERE owner_id = ? AND is_active = 1
       ORDER BY sort_order ASC, code ASC`,
      [ownerId]
    );
  }

  // Offline / new-account fallback: always show official Anterior/Posterior templates
  if (routineRows.length === 0) {
    routineRows = db.getAllSync<RawRoutineRow>(
      `SELECT * FROM local_routines
       WHERE is_template = 1 AND is_active = 1
       ORDER BY sort_order ASC, code ASC`
    );
  }

  const allExercises = getLocalExercises();
  const exerciseById = new Map<string, Exercise>(
    allExercises.map((e) => [e.id, e])
  );

  return routineRows.map((row): RoutineWithExercises => {
    const routine: Routine = {
      id: row.id,
      ownerId: row.owner_id,
      templateKey: row.template_key,
      isTemplate: row.is_template === 1,
      name: row.name,
      code: row.code,
      description: row.description,
      scheduledDays: safeJsonParse<number[]>(row.scheduled_days_json, []),
      createdByAdminId: row.created_by_admin_id,
      updatedByAdminAt: row.updated_by_admin_at,
      isActive: row.is_active === 1,
      sortOrder: row.sort_order,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };

    const reRows = db.getAllSync<RawRoutineExerciseRow>(
      `SELECT * FROM local_routine_exercises
       WHERE routine_id = ?
       ORDER BY sort_order ASC`,
      [row.id]
    );

    const exercises: RoutineExercise[] = reRows.map((re) => ({
      id: re.id,
      routineId: re.routine_id,
      exerciseId: re.exercise_id,
      sortOrder: re.sort_order,
      includeWarmup: re.include_warmup === 1,
      targetSets: re.target_sets,
      targetRepsMin: re.target_reps_min,
      targetRepsMax: re.target_reps_max,
      isUnilateral: re.is_unilateral === 1,
      loadUnit: re.load_unit as LoadUnit,
      restSeconds: re.rest_seconds,
      notesFixed: re.notes_fixed,
      exercise: exerciseById.get(re.exercise_id),
    }));

    const totalValidSets = exercises.reduce((sum, item) => sum + item.targetSets, 0);

    return {
      ...routine,
      exercises,
      totalValidSets,
    };
  });
}

export function replaceLocalUserRoutines(
  ownerId: string,
  routines: RoutineWithExercises[]
): void {
  initializeLocalDatabase();
  const db = getDb();
  db.withTransactionSync(() => {
    db.runSync(
      'DELETE FROM local_routines WHERE owner_id = ? AND is_template = 0',
      [ownerId]
    );
    for (const r of routines) {
      db.runSync(
        `INSERT OR REPLACE INTO local_routines (
          id, owner_id, template_key, is_template, name, code, description,
          scheduled_days_json, created_by_admin_id, updated_by_admin_at,
          is_active, sort_order, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          r.id,
          r.ownerId,
          r.templateKey,
          r.isTemplate ? 1 : 0,
          r.name,
          r.code,
          r.description,
          JSON.stringify(r.scheduledDays),
          r.createdByAdminId,
          r.updatedByAdminAt,
          r.isActive ? 1 : 0,
          r.sortOrder,
          r.createdAt,
          r.updatedAt,
        ]
      );
      for (const re of r.exercises) {
        db.runSync(
          `INSERT OR REPLACE INTO local_routine_exercises (
            id, routine_id, exercise_id, sort_order, include_warmup,
            target_sets, target_reps_min, target_reps_max, is_unilateral,
            load_unit, rest_seconds, notes_fixed
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            re.id,
            re.routineId,
            re.exerciseId,
            re.sortOrder,
            re.includeWarmup ? 1 : 0,
            re.targetSets,
            re.targetRepsMin,
            re.targetRepsMax,
            re.isUnilateral ? 1 : 0,
            re.loadUnit,
            re.restSeconds,
            re.notesFixed,
          ]
        );
      }
    }
  });
}

interface RawProfileRow {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  role: string;
  homeric_title: string;
  preferred_unit: string;
  preferred_theme: string;
  weekly_goal: number;
  recovery_shields: number;
  expo_push_token: string | null;
  created_at: string;
  updated_at: string;
}

export function getLocalProfile(userId: string): Profile | null {
  initializeLocalDatabase();
  const db = getDb();
  const row = db.getFirstSync<RawProfileRow>(
    'SELECT * FROM local_profiles WHERE id = ?',
    [userId]
  );
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    avatarUrl: row.avatar_url,
    role: row.role === 'admin' ? 'admin' : 'member',
    homericTitle: row.homeric_title,
    preferredUnit: row.preferred_unit === 'lb' ? 'lb' : 'kg',
    preferredTheme:
      row.preferred_theme === 'light' || row.preferred_theme === 'dark'
        ? row.preferred_theme
        : 'system',
    weeklyGoal: row.weekly_goal,
    recoveryShields: row.recovery_shields,
    expoPushToken: row.expo_push_token,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function upsertLocalProfile(profile: Profile): void {
  initializeLocalDatabase();
  const db = getDb();
  db.runSync(
    `INSERT OR REPLACE INTO local_profiles (
      id, username, display_name, avatar_url, role, homeric_title,
      preferred_unit, preferred_theme, weekly_goal, recovery_shields,
      expo_push_token, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      profile.id,
      profile.username,
      profile.displayName,
      profile.avatarUrl,
      profile.role,
      profile.homericTitle,
      profile.preferredUnit,
      profile.preferredTheme,
      profile.weeklyGoal,
      profile.recoveryShields,
      profile.expoPushToken,
      profile.createdAt,
      profile.updatedAt,
    ]
  );
}

export function upsertLocalWorkoutSessions(sessions: WorkoutSession[]): void {
  initializeLocalDatabase();
  const db = getDb();
  db.withTransactionSync(() => {
    for (const s of sessions) {
      db.runSync(
        `INSERT OR REPLACE INTO local_workout_sessions (
          id, user_id, routine_id, routine_name_snapshot, routine_code_snapshot,
          started_at, ended_at, duration_seconds, total_volume_kg,
          total_valid_sets, pr_count, notes, is_recovery_shield,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          s.id,
          s.userId,
          s.routineId,
          s.routineNameSnapshot,
          s.routineCodeSnapshot,
          s.startedAt,
          s.endedAt,
          s.durationSeconds,
          s.totalVolumeKg,
          s.totalValidSets,
          s.prCount,
          s.notes,
          s.isRecoveryShield ? 1 : 0,
          s.createdAt,
          s.updatedAt,
        ]
      );
    }
  });
}

export function getLocalCompletedSessionDates(
  userId?: string | null
): { completedDates: string[]; shieldDates: string[] } {
  initializeLocalDatabase();
  const db = getDb();

  const rows = userId
    ? db.getAllSync<{ started_at: string; is_recovery_shield: number }>(
        `SELECT started_at, is_recovery_shield FROM local_workout_sessions
         WHERE user_id = ? AND ended_at IS NOT NULL
         ORDER BY started_at DESC LIMIT 400`,
        [userId]
      )
    : db.getAllSync<{ started_at: string; is_recovery_shield: number }>(
        `SELECT started_at, is_recovery_shield FROM local_workout_sessions
         WHERE ended_at IS NOT NULL
         ORDER BY started_at DESC LIMIT 400`
      );

  const completedDates: string[] = [];
  const shieldDates: string[] = [];
  for (const r of rows) {
    if (r.is_recovery_shield === 1) {
      shieldDates.push(r.started_at);
    } else {
      completedDates.push(r.started_at);
    }
  }
  return { completedDates, shieldDates };
}

export function enqueueSyncMutation(
  tableName: SyncQueueItem['tableName'],
  operation: SyncQueueItem['operation'],
  recordId: string,
  payload: Record<string, unknown>
): void {
  initializeLocalDatabase();
  const db = getDb();
  db.runSync(
    `INSERT INTO sync_queue (table_name, operation, record_id, payload_json, attempts, created_at)
     VALUES (?, ?, ?, ?, 0, ?)`,
    [tableName, operation, recordId, JSON.stringify(payload), new Date().toISOString()]
  );
}

interface RawSyncRow {
  id: number;
  table_name: string;
  operation: string;
  record_id: string;
  payload_json: string;
  attempts: number;
  last_error: string | null;
  created_at: string;
}

export function getPendingSyncItems(): SyncQueueItem[] {
  initializeLocalDatabase();
  const db = getDb();
  const rows = db.getAllSync<RawSyncRow>(
    'SELECT * FROM sync_queue ORDER BY id ASC LIMIT 100'
  );
  return rows.map((r) => ({
    id: r.id,
    tableName: r.table_name as SyncQueueItem['tableName'],
    operation: r.operation as SyncQueueItem['operation'],
    recordId: r.record_id,
    payloadJson: r.payload_json,
    attempts: r.attempts,
    lastError: r.last_error,
    createdAt: r.created_at,
  }));
}

export function getPendingSyncCount(): number {
  initializeLocalDatabase();
  const db = getDb();
  const row = db.getFirstSync<{ cnt: number }>(
    'SELECT COUNT(*) AS cnt FROM sync_queue'
  );
  return row?.cnt ?? 0;
}

export function deleteSyncItem(id: number): void {
  initializeLocalDatabase();
  const db = getDb();
  db.runSync('DELETE FROM sync_queue WHERE id = ?', [id]);
}

export function recordSyncError(id: number, errorMessage: string): void {
  initializeLocalDatabase();
  const db = getDb();
  db.runSync(
    'UPDATE sync_queue SET attempts = attempts + 1, last_error = ? WHERE id = ?',
    [errorMessage.slice(0, 400), id]
  );
}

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

interface RawHistorySetRow {
  session_id: string;
  load_value: number;
  load_unit: string;
  reps: number;
  rir: number | null;
  started_at: string;
}

export function getExerciseHistoryForLogger(
  exerciseId: string,
  userId?: string | null
): ExerciseLoggerHistory {
  initializeLocalDatabase();
  const db = getDb();

  const rows = userId
    ? db.getAllSync<RawHistorySetRow>(
        `SELECT ws.session_id, ws.load_value, ws.load_unit, ws.reps, ws.rir, s.started_at
         FROM local_workout_sets ws
         INNER JOIN local_workout_sessions s ON s.id = ws.session_id
         WHERE ws.exercise_id = ? AND ws.set_type != 'W' AND s.user_id = ? AND s.ended_at IS NOT NULL
         ORDER BY s.started_at DESC, ws.set_order ASC
         LIMIT 250`,
        [exerciseId, userId]
      )
    : db.getAllSync<RawHistorySetRow>(
        `SELECT ws.session_id, ws.load_value, ws.load_unit, ws.reps, ws.rir, s.started_at
         FROM local_workout_sets ws
         INNER JOIN local_workout_sessions s ON s.id = ws.session_id
         WHERE ws.exercise_id = ? AND ws.set_type != 'W' AND s.ended_at IS NOT NULL
         ORDER BY s.started_at DESC, ws.set_order ASC
         LIMIT 250`,
        [exerciseId]
      );

  const groupedBySession = new Map<string, RawHistorySetRow[]>();
  const sessionOrder: string[] = [];

  for (const row of rows) {
    let list = groupedBySession.get(row.session_id);
    if (!list) {
      list = [];
      groupedBySession.set(row.session_id, list);
      sessionOrder.push(row.session_id);
    }
    list.push(row);
  }

  const lastSessionId = sessionOrder[0];
  const lastSessionSets = (lastSessionId ? groupedBySession.get(lastSessionId) ?? [] : []).map(
    (r) => ({
      loadValue: r.load_value,
      loadUnit: r.load_unit as LoadUnit,
      reps: r.reps,
      rir: r.rir !== null ? (r.rir as RirValue) : null,
    })
  );

  const recentSessionsSets = sessionOrder.slice(0, 2).map((sid) =>
    (groupedBySession.get(sid) ?? []).map((r) => ({
      loadValue: r.load_value,
      reps: r.reps,
      rir: r.rir,
    }))
  );

  const allHistoryValidSets = rows.map((r) => ({
    loadValue: r.load_value,
    reps: r.reps,
  }));

  return {
    lastSessionSets,
    recentSessionsSets,
    allHistoryValidSets,
  };
}

export function saveCompletedWorkoutSession(
  session: WorkoutSession,
  sets: WorkoutSet[],
  enqueueForRemoteSync = true
): void {
  initializeLocalDatabase();
  const db = getDb();

  db.withTransactionSync(() => {
    db.runSync(
      `INSERT OR REPLACE INTO local_workout_sessions (
        id, user_id, routine_id, routine_name_snapshot, routine_code_snapshot,
        started_at, ended_at, duration_seconds, total_volume_kg,
        total_valid_sets, pr_count, notes, is_recovery_shield,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        session.id,
        session.userId,
        session.routineId,
        session.routineNameSnapshot,
        session.routineCodeSnapshot,
        session.startedAt,
        session.endedAt,
        session.durationSeconds,
        session.totalVolumeKg,
        session.totalValidSets,
        session.prCount,
        session.notes,
        session.isRecoveryShield ? 1 : 0,
        session.createdAt,
        session.updatedAt,
      ]
    );

    for (const st of sets) {
      db.runSync(
        `INSERT OR REPLACE INTO local_workout_sets (
          id, session_id, exercise_id, exercise_order, set_order,
          set_type, load_value, load_unit, estimated_kg, reps,
          rir, is_pr, completed_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          st.id,
          st.sessionId,
          st.exerciseId,
          st.exerciseOrder,
          st.setOrder,
          st.setType,
          st.loadValue,
          st.loadUnit,
          st.estimatedKg,
          st.reps,
          st.rir,
          st.isPr ? 1 : 0,
          st.completedAt,
        ]
      );
    }

    if (enqueueForRemoteSync) {
      const nowIso = new Date().toISOString();
      db.runSync(
        `INSERT INTO sync_queue (table_name, operation, record_id, payload_json, attempts, created_at)
         VALUES ('workout_sessions', 'upsert', ?, ?, 0, ?)`,
        [
          session.id,
          JSON.stringify({
            id: session.id,
            user_id: session.userId,
            routine_id: session.routineId,
            routine_name_snapshot: session.routineNameSnapshot,
            routine_code_snapshot: session.routineCodeSnapshot,
            started_at: session.startedAt,
            ended_at: session.endedAt,
            duration_seconds: session.durationSeconds,
            total_volume_kg: session.totalVolumeKg,
            total_valid_sets: session.totalValidSets,
            pr_count: session.prCount,
            notes: session.notes,
            is_recovery_shield: session.isRecoveryShield,
          }),
          nowIso,
        ]
      );

      for (const st of sets) {
        db.runSync(
          `INSERT INTO sync_queue (table_name, operation, record_id, payload_json, attempts, created_at)
           VALUES ('workout_sets', 'upsert', ?, ?, 0, ?)`,
          [
            st.id,
            JSON.stringify({
              id: st.id,
              session_id: st.sessionId,
              exercise_id: st.exerciseId,
              exercise_order: st.exerciseOrder,
              set_order: st.setOrder,
              set_type: st.setType,
              load_value: st.loadValue,
              load_unit: st.loadUnit,
              estimated_kg: st.estimatedKg,
              reps: st.reps,
              rir: st.rir,
              is_pr: st.isPr,
              completed_at: st.completedAt,
            }),
            nowIso,
          ]
        );
      }
    }
  });
}

interface RawSessionDetailRow {
  id: string;
  user_id: string;
  routine_id: string | null;
  routine_name_snapshot: string;
  routine_code_snapshot: string;
  started_at: string;
  ended_at: string | null;
  duration_seconds: number;
  total_volume_kg: number;
  total_valid_sets: number;
  pr_count: number;
  notes: string | null;
  is_recovery_shield: number;
  created_at: string;
  updated_at: string;
}

interface RawSetDetailRow {
  id: string;
  session_id: string;
  exercise_id: string;
  exercise_order: number;
  set_order: number;
  set_type: string;
  load_value: number;
  load_unit: string;
  estimated_kg: number | null;
  reps: number;
  rir: number | null;
  is_pr: number;
  completed_at: string;
}

export interface WorkoutSessionDetails {
  session: WorkoutSession;
  sets: Array<WorkoutSet & { exercise?: Exercise }>;
}

export function getWorkoutSessionDetails(
  sessionId: string
): WorkoutSessionDetails | null {
  initializeLocalDatabase();
  const db = getDb();

  const row = db.getFirstSync<RawSessionDetailRow>(
    'SELECT * FROM local_workout_sessions WHERE id = ?',
    [sessionId]
  );
  if (!row) return null;

  const setRows = db.getAllSync<RawSetDetailRow>(
    `SELECT * FROM local_workout_sets
     WHERE session_id = ?
     ORDER BY exercise_order ASC, set_order ASC`,
    [sessionId]
  );

  const exercisesById = new Map<string, Exercise>(
    getLocalExercises().map((e) => [e.id, e])
  );

  const session: WorkoutSession = {
    id: row.id,
    userId: row.user_id,
    routineId: row.routine_id,
    routineNameSnapshot: row.routine_name_snapshot,
    routineCodeSnapshot: row.routine_code_snapshot,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    durationSeconds: row.duration_seconds,
    totalVolumeKg: row.total_volume_kg,
    totalValidSets: row.total_valid_sets,
    prCount: row.pr_count,
    notes: row.notes,
    isRecoveryShield: row.is_recovery_shield === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

  const sets = setRows.map((st) => ({
    id: st.id,
    sessionId: st.session_id,
    exerciseId: st.exercise_id,
    exerciseOrder: st.exercise_order,
    setOrder: st.set_order,
    setType: st.set_type as SetType,
    loadValue: st.load_value,
    loadUnit: st.load_unit as LoadUnit,
    estimatedKg: st.estimated_kg,
    reps: st.reps,
    rir: st.rir !== null ? (st.rir as RirValue) : null,
    isPr: st.is_pr === 1,
    completedAt: st.completed_at,
    exercise: exercisesById.get(st.exercise_id),
  }));

  return { session, sets };
}

export function getLocalSessionsForChronicle(
  userId?: string | null
): WorkoutSession[] {
  initializeLocalDatabase();
  const db = getDb();

  const cutoff = new Date(Date.now() - 365 * 86_400_000).toISOString();
  const rows = userId
    ? db.getAllSync<RawSessionDetailRow>(
        `SELECT * FROM local_workout_sessions
         WHERE user_id = ? AND ended_at IS NOT NULL AND started_at >= ?
         ORDER BY started_at DESC`,
        [userId, cutoff]
      )
    : db.getAllSync<RawSessionDetailRow>(
        `SELECT * FROM local_workout_sessions
         WHERE ended_at IS NOT NULL AND started_at >= ?
         ORDER BY started_at DESC`,
        [cutoff]
      );

  return rows.map((row) => ({
    id: row.id,
    userId: row.user_id,
    routineId: row.routine_id,
    routineNameSnapshot: row.routine_name_snapshot,
    routineCodeSnapshot: row.routine_code_snapshot,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    durationSeconds: row.duration_seconds,
    totalVolumeKg: row.total_volume_kg,
    totalValidSets: row.total_valid_sets,
    prCount: row.pr_count,
    notes: row.notes,
    isRecoveryShield: row.is_recovery_shield === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

export interface MuscleVolumeEntry {
  muscle: MuscleSlug;
  validSets: number;
}

export function getLocalWeeklyMuscleVolume(
  userId?: string | null
): MuscleVolumeEntry[] {
  initializeLocalDatabase();
  const db = getDb();
  const since = new Date(Date.now() - 7 * 86_400_000).toISOString();

  const rows = userId
    ? db.getAllSync<{ exercise_id: string }>(
        `SELECT ws.exercise_id
         FROM local_workout_sets ws
         INNER JOIN local_workout_sessions s ON s.id = ws.session_id
         WHERE s.user_id = ? AND s.ended_at IS NOT NULL AND s.started_at >= ?
           AND ws.set_type != 'W' AND ws.reps > 0`,
        [userId, since]
      )
    : db.getAllSync<{ exercise_id: string }>(
        `SELECT ws.exercise_id
         FROM local_workout_sets ws
         INNER JOIN local_workout_sessions s ON s.id = ws.session_id
         WHERE s.ended_at IS NOT NULL AND s.started_at >= ?
           AND ws.set_type != 'W' AND ws.reps > 0`,
        [since]
      );

  const exercisesById = new Map<string, Exercise>(
    getLocalExercises().map((e) => [e.id, e])
  );
  const counts = new Map<MuscleSlug, number>();

  for (const row of rows) {
    const ex = exercisesById.get(row.exercise_id);
    if (!ex) continue;
    for (const m of ex.primaryMuscles) {
      counts.set(m, (counts.get(m) ?? 0) + 1);
    }
    for (const m of ex.secondaryMuscles) {
      counts.set(m, (counts.get(m) ?? 0) + 0.5);
    }
  }

  return Array.from(counts.entries())
    .map(([muscle, val]) => ({
      muscle,
      validSets: Math.round(val * 10) / 10,
    }))
    .sort((a, b) => b.validSets - a.validSets);
}

export interface ExerciseEvolutionPoint {
  dateIso: string;
  maxLoad: number;
  loadUnit: LoadUnit;
  bestE1rm: number;
  bestReps: number;
  isPr: boolean;
}

export function getLocalExerciseEvolution(
  exerciseId: string,
  userId?: string | null
): ExerciseEvolutionPoint[] {
  initializeLocalDatabase();
  const db = getDb();

  const rows = userId
    ? db.getAllSync<{
        session_id: string;
        started_at: string;
        load_value: number;
        load_unit: string;
        reps: number;
        is_pr: number;
      }>(
        `SELECT ws.session_id, s.started_at, ws.load_value, ws.load_unit, ws.reps, ws.is_pr
         FROM local_workout_sets ws
         INNER JOIN local_workout_sessions s ON s.id = ws.session_id
         WHERE ws.exercise_id = ? AND s.user_id = ? AND s.ended_at IS NOT NULL
           AND ws.set_type != 'W' AND ws.reps > 0
         ORDER BY s.started_at ASC`,
        [exerciseId, userId]
      )
    : db.getAllSync<{
        session_id: string;
        started_at: string;
        load_value: number;
        load_unit: string;
        reps: number;
        is_pr: number;
      }>(
        `SELECT ws.session_id, s.started_at, ws.load_value, ws.load_unit, ws.reps, ws.is_pr
         FROM local_workout_sets ws
         INNER JOIN local_workout_sessions s ON s.id = ws.session_id
         WHERE ws.exercise_id = ? AND s.ended_at IS NOT NULL
           AND ws.set_type != 'W' AND ws.reps > 0
         ORDER BY s.started_at ASC`,
        [exerciseId]
      );

  const bySession = new Map<string, ExerciseEvolutionPoint>();
  for (const r of rows) {
    const e1rm = calculateE1RM(r.load_value, r.reps);
    const existing = bySession.get(r.session_id);
    if (!existing) {
      bySession.set(r.session_id, {
        dateIso: r.started_at,
        maxLoad: r.load_value,
        loadUnit: r.load_unit as LoadUnit,
        bestE1rm: e1rm,
        bestReps: r.reps,
        isPr: r.is_pr === 1,
      });
    } else {
      if (r.load_value > existing.maxLoad) existing.maxLoad = r.load_value;
      if (e1rm > existing.bestE1rm) {
        existing.bestE1rm = e1rm;
        existing.bestReps = r.reps;
      }
      if (r.is_pr === 1) existing.isPr = true;
    }
  }

  return Array.from(bySession.values()).slice(-16);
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

export function getLocalPrMural(userId?: string | null): PrMuralEntry[] {
  initializeLocalDatabase();
  const db = getDb();

  const rows = userId
    ? db.getAllSync<{
        exercise_id: string;
        load_value: number;
        load_unit: string;
        reps: number;
        completed_at: string;
      }>(
        `SELECT ws.exercise_id, ws.load_value, ws.load_unit, ws.reps, ws.completed_at
         FROM local_workout_sets ws
         INNER JOIN local_workout_sessions s ON s.id = ws.session_id
         WHERE s.user_id = ? AND s.ended_at IS NOT NULL
           AND ws.set_type != 'W' AND ws.reps > 0 AND ws.load_value > 0`,
        [userId]
      )
    : db.getAllSync<{
        exercise_id: string;
        load_value: number;
        load_unit: string;
        reps: number;
        completed_at: string;
      }>(
        `SELECT ws.exercise_id, ws.load_value, ws.load_unit, ws.reps, ws.completed_at
         FROM local_workout_sets ws
         INNER JOIN local_workout_sessions s ON s.id = ws.session_id
         WHERE s.ended_at IS NOT NULL
           AND ws.set_type != 'W' AND ws.reps > 0 AND ws.load_value > 0`
      );

  const exercisesById = new Map<string, Exercise>(
    getLocalExercises().map((e) => [e.id, e])
  );
  const bestByExercise = new Map<string, PrMuralEntry>();

  for (const r of rows) {
    const e1rm = calculateE1RM(r.load_value, r.reps);
    const existing = bestByExercise.get(r.exercise_id);
    if (!existing || e1rm > existing.bestE1rm) {
      bestByExercise.set(r.exercise_id, {
        exerciseId: r.exercise_id,
        exerciseNamePt:
          exercisesById.get(r.exercise_id)?.namePt ?? 'Exercício',
        bestLoad: r.load_value,
        loadUnit: r.load_unit as LoadUnit,
        bestReps: r.reps,
        bestE1rm: e1rm,
        achievedAt: r.completed_at,
      });
    }
  }

  return Array.from(bestByExercise.values()).sort(
    (a, b) => new Date(b.achievedAt).getTime() - new Date(a.achievedAt).getTime()
  );
}

interface RawMeasurementRow {
  id: string;
  user_id: string;
  measured_at: string;
  weight_kg: number | null;
  body_fat_pct: number | null;
  chest_cm: number | null;
  waist_cm: number | null;
  arm_right_cm: number | null;
  arm_left_cm: number | null;
  thigh_right_cm: number | null;
  thigh_left_cm: number | null;
  calf_cm: number | null;
  photo_storage_path: string | null;
  notes: string | null;
  created_at: string;
}

export function getLocalBodyMeasurements(
  userId?: string | null
): BodyMeasurement[] {
  initializeLocalDatabase();
  const db = getDb();

  const rows = userId
    ? db.getAllSync<RawMeasurementRow>(
        `SELECT * FROM local_body_measurements
         WHERE user_id = ?
         ORDER BY measured_at DESC, created_at DESC LIMIT 60`,
        [userId]
      )
    : db.getAllSync<RawMeasurementRow>(
        `SELECT * FROM local_body_measurements
         ORDER BY measured_at DESC, created_at DESC LIMIT 60`
      );

  return rows.map((r) => ({
    id: r.id,
    userId: r.user_id,
    measuredAt: r.measured_at,
    weightKg: r.weight_kg,
    bodyFatPct: r.body_fat_pct,
    chestCm: r.chest_cm,
    waistCm: r.waist_cm,
    armRightCm: r.arm_right_cm,
    armLeftCm: r.arm_left_cm,
    thighRightCm: r.thigh_right_cm,
    thighLeftCm: r.thigh_left_cm,
    calfCm: r.calf_cm,
    photoStoragePath: r.photo_storage_path,
    notes: r.notes,
    createdAt: r.created_at,
  }));
}

export function saveLocalBodyMeasurement(
  m: BodyMeasurement,
  enqueueForRemoteSync = true
): void {
  initializeLocalDatabase();
  const db = getDb();
  db.withTransactionSync(() => {
    db.runSync(
      `INSERT OR REPLACE INTO local_body_measurements (
        id, user_id, measured_at, weight_kg, body_fat_pct,
        chest_cm, waist_cm, arm_right_cm, arm_left_cm,
        thigh_right_cm, thigh_left_cm, calf_cm,
        photo_storage_path, notes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        m.id,
        m.userId,
        m.measuredAt,
        m.weightKg,
        m.bodyFatPct,
        m.chestCm,
        m.waistCm,
        m.armRightCm,
        m.armLeftCm,
        m.thighRightCm,
        m.thighLeftCm,
        m.calfCm,
        m.photoStoragePath,
        m.notes,
        m.createdAt,
      ]
    );

    if (enqueueForRemoteSync) {
      db.runSync(
        `INSERT INTO sync_queue (table_name, operation, record_id, payload_json, attempts, created_at)
         VALUES ('body_measurements', 'upsert', ?, ?, 0, ?)`,
        [
          m.id,
          JSON.stringify({
            id: m.id,
            user_id: m.userId,
            measured_at: m.measuredAt,
            weight_kg: m.weightKg,
            body_fat_pct: m.bodyFatPct,
            chest_cm: m.chestCm,
            waist_cm: m.waistCm,
            arm_right_cm: m.armRightCm,
            arm_left_cm: m.armLeftCm,
            thigh_right_cm: m.thighRightCm,
            thigh_left_cm: m.thighLeftCm,
            calf_cm: m.calfCm,
            photo_storage_path: m.photoStoragePath,
            notes: m.notes,
          }),
          new Date().toISOString(),
        ]
      );
    }
  });
}
