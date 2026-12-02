import * as Network from 'expo-network';

import type {
  Exercise,
  LoadUnit,
  MuscleSlug,
  Profile,
  RoutineExercise,
  RoutineWithExercises,
  SyncState,
  WorkoutSession,
} from '@/domain/types';

import {
  deleteSyncItem,
  getPendingSyncCount,
  getPendingSyncItems,
  recordSyncError,
  replaceLocalUserRoutines,
  upsertLocalExercises,
  upsertLocalProfile,
  upsertLocalWorkoutSessions,
} from './localDb';
import { isSupabaseConfigured, supabase } from './supabase';

export interface SyncRunResult {
  status: SyncState;
  pendingCount: number;
  syncedAt: string | null;
  errorMessage: string | null;
}

export async function isDeviceOnline(): Promise<boolean> {
  try {
    const state = await Network.getNetworkStateAsync();
    if (state.isConnected === false) return false;
    if (state.isInternetReachable === false) return false;
    return true;
  } catch {
    return false;
  }
}

export async function flushSyncQueue(): Promise<{
  flushed: number;
  remaining: number;
  lastError: string | null;
}> {
  if (!isSupabaseConfigured()) {
    return { flushed: 0, remaining: getPendingSyncCount(), lastError: null };
  }

  const items = getPendingSyncItems();
  let flushed = 0;
  let lastError: string | null = null;

  for (const item of items) {
    try {
      const payload = JSON.parse(item.payloadJson) as Record<string, unknown>;
      if (item.operation === 'delete') {
        const { error } = await supabase
          .from(item.tableName)
          .delete()
          .eq('id', item.recordId);
        if (error) throw new Error(error.message);
      } else {
        const { error } = await supabase
          .from(item.tableName)
          .upsert(payload, { onConflict: 'id' });
        if (error) throw new Error(error.message);
      }
      deleteSyncItem(item.id);
      flushed += 1;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro de sincronização';
      recordSyncError(item.id, msg);
      lastError = msg;
    }
  }

  return { flushed, remaining: getPendingSyncCount(), lastError };
}

interface RemoteProfileRow {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  role: 'admin' | 'member';
  homeric_title: string;
  preferred_unit: 'kg' | 'lb';
  preferred_theme: 'light' | 'dark' | 'system';
  weekly_goal: number;
  recovery_shields: number;
  expo_push_token: string | null;
  created_at: string;
  updated_at: string;
}

interface RemoteExerciseRow {
  id: string;
  slug: string;
  name_pt: string;
  name_en: string | null;
  primary_muscles: string[];
  secondary_muscles: string[];
  equipment: string;
  default_load_unit: LoadUnit;
  plate_weight_estimate_kg: number | null;
  animation_asset_key: string;
  instructions_pt: string;
  cues_pt: string[];
  is_official: boolean;
}

interface RemoteRoutineRow {
  id: string;
  owner_id: string | null;
  template_key: string | null;
  is_template: boolean;
  name: string;
  code: string;
  description: string | null;
  scheduled_days: number[];
  created_by_admin_id: string | null;
  updated_by_admin_at: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  routine_exercises?: Array<{
    id: string;
    routine_id: string;
    exercise_id: string;
    sort_order: number;
    include_warmup: boolean;
    target_sets: number;
    target_reps_min: number;
    target_reps_max: number;
    is_unilateral: boolean;
    load_unit: LoadUnit;
    rest_seconds: number;
    notes_fixed: string | null;
  }>;
}

interface RemoteSessionRow {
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
  is_recovery_shield: boolean;
  created_at: string;
  updated_at: string;
}

export async function pullRemoteState(userId: string): Promise<Profile | null> {
  if (!isSupabaseConfigured()) return null;

  let loadedProfile: Profile | null = null;

  const [profileRes, exercisesRes, routinesRes, sessionsRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle<RemoteProfileRow>(),
    supabase.from('exercises').select('*').order('name_pt', { ascending: true }),
    supabase
      .from('routines')
      .select('*, routine_exercises(*)')
      .eq('owner_id', userId)
      .eq('is_active', true)
      .order('sort_order', { ascending: true }),
    supabase
      .from('workout_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('started_at', { ascending: false })
      .limit(120),
  ]);

  if (profileRes.data) {
    const p = profileRes.data;
    loadedProfile = {
      id: p.id,
      username: p.username,
      displayName: p.display_name,
      avatarUrl: p.avatar_url,
      role: p.role,
      homericTitle: p.homeric_title,
      preferredUnit: p.preferred_unit,
      preferredTheme: p.preferred_theme,
      weeklyGoal: p.weekly_goal,
      recoveryShields: p.recovery_shields,
      expoPushToken: p.expo_push_token,
      createdAt: p.created_at,
      updatedAt: p.updated_at,
    };
    upsertLocalProfile(loadedProfile);
  }

  if (exercisesRes.data && exercisesRes.data.length > 0) {
    const mappedExercises: Exercise[] = (
      exercisesRes.data as RemoteExerciseRow[]
    ).map((e) => ({
      id: e.id,
      slug: e.slug,
      namePt: e.name_pt,
      nameEn: e.name_en,
      primaryMuscles: (e.primary_muscles ?? []) as MuscleSlug[],
      secondaryMuscles: (e.secondary_muscles ?? []) as MuscleSlug[],
      equipment: e.equipment,
      defaultLoadUnit: e.default_load_unit,
      plateWeightEstimateKg: e.plate_weight_estimate_kg,
      animationAssetKey: e.animation_asset_key,
      instructionsPt: e.instructions_pt,
      cuesPt: e.cues_pt ?? [],
      isOfficial: e.is_official,
    }));
    upsertLocalExercises(mappedExercises);
  }

  if (routinesRes.data && routinesRes.data.length > 0) {
    const mappedRoutines: RoutineWithExercises[] = (
      routinesRes.data as RemoteRoutineRow[]
    ).map((r) => {
      const items: RoutineExercise[] = (r.routine_exercises ?? [])
        .slice()
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((re) => ({
          id: re.id,
          routineId: re.routine_id,
          exerciseId: re.exercise_id,
          sortOrder: re.sort_order,
          includeWarmup: re.include_warmup,
          targetSets: re.target_sets,
          targetRepsMin: re.target_reps_min,
          targetRepsMax: re.target_reps_max,
          isUnilateral: re.is_unilateral,
          loadUnit: re.load_unit,
          restSeconds: re.rest_seconds,
          notesFixed: re.notes_fixed,
        }));

      return {
        id: r.id,
        ownerId: r.owner_id,
        templateKey: r.template_key,
        isTemplate: r.is_template,
        name: r.name,
        code: r.code,
        description: r.description,
        scheduledDays: r.scheduled_days ?? [],
        createdByAdminId: r.created_by_admin_id,
        updatedByAdminAt: r.updated_by_admin_at,
        isActive: r.is_active,
        sortOrder: r.sort_order,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
        exercises: items,
        totalValidSets: items.reduce((sum, i) => sum + i.targetSets, 0),
      };
    });
    replaceLocalUserRoutines(userId, mappedRoutines);
  }

  if (sessionsRes.data && sessionsRes.data.length > 0) {
    const mappedSessions: WorkoutSession[] = (
      sessionsRes.data as RemoteSessionRow[]
    ).map((s) => ({
      id: s.id,
      userId: s.user_id,
      routineId: s.routine_id,
      routineNameSnapshot: s.routine_name_snapshot,
      routineCodeSnapshot: s.routine_code_snapshot,
      startedAt: s.started_at,
      endedAt: s.ended_at,
      durationSeconds: s.duration_seconds,
      totalVolumeKg: Number(s.total_volume_kg ?? 0),
      totalValidSets: s.total_valid_sets,
      prCount: s.pr_count,
      notes: s.notes,
      isRecoveryShield: s.is_recovery_shield,
      createdAt: s.created_at,
      updatedAt: s.updated_at,
    }));
    upsertLocalWorkoutSessions(mappedSessions);
  }

  return loadedProfile;
}

export async function runFullSync(userId: string): Promise<SyncRunResult> {
  const online = await isDeviceOnline();
  if (!online || !isSupabaseConfigured()) {
    return {
      status: 'offline',
      pendingCount: getPendingSyncCount(),
      syncedAt: null,
      errorMessage: null,
    };
  }

  try {
    const pushRes = await flushSyncQueue();
    await pullRemoteState(userId);
    const remaining = getPendingSyncCount();
    return {
      status: pushRes.lastError && remaining > 0 ? 'error' : 'synced',
      pendingCount: remaining,
      syncedAt: new Date().toISOString(),
      errorMessage: pushRes.lastError,
    };
  } catch (err) {
    return {
      status: 'error',
      pendingCount: getPendingSyncCount(),
      syncedAt: null,
      errorMessage:
        err instanceof Error ? err.message : 'Falha ao sincronizar dados',
    };
  }
}
