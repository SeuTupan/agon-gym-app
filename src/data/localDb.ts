import * as Crypto from 'expo-crypto';
import * as SQLite from 'expo-sqlite';

import {
  OFFICIAL_EXERCISES,
  OFFICIAL_ROUTINE_EXERCISES,
  OFFICIAL_TEMPLATE_ROUTINES,
} from '@/domain/officialSeed';
import type {
  Exercise,
  LoadUnit,
  MuscleSlug,
  Profile,
  Routine,
  RoutineExercise,
  RoutineWithExercises,
  SyncQueueItem,
  WorkoutSession,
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
