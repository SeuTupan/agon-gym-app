import { generateUuid } from '@/data/localDb';
import { isSupabaseConfigured, supabase } from '@/data/supabase';
import type { LoadUnit, RoutineExercise, RoutineWithExercises } from '@/domain/types';

export interface AdminMemberSummary {
  id: string;
  username: string;
  displayName: string;
  role: 'admin' | 'member';
  homericTitle: string;
  weeklyGoal: number;
  sessionsLast14Days: number;
  lastSessionAt: string | null;
  isPlateauRisk: boolean;
}

export interface AdminInviteCode {
  code: string;
  maxUses: number;
  usesCount: number;
  isActive: boolean;
  expiresAt: string | null;
  createdAt: string;
}

interface RawAdminProfile {
  id: string;
  username: string;
  display_name: string;
  role: 'admin' | 'member';
  homeric_title: string;
  weekly_goal: number;
}

export async function listMembersWithAdherence(): Promise<AdminMemberSummary[]> {
  if (!isSupabaseConfigured()) return [];

  const since14d = new Date(Date.now() - 14 * 86_400_000).toISOString();
  const [profilesRes, sessionsRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, username, display_name, role, homeric_title, weekly_goal')
      .order('display_name', { ascending: true }),
    supabase
      .from('workout_sessions')
      .select('user_id, started_at')
      .not('ended_at', 'is', null)
      .eq('is_recovery_shield', false)
      .gte('started_at', since14d)
      .order('started_at', { ascending: false }),
  ]);

  const counts = new Map<string, number>();
  const lastByUser = new Map<string, string>();

  for (const s of (sessionsRes.data ?? []) as Array<{
    user_id: string;
    started_at: string;
  }>) {
    counts.set(s.user_id, (counts.get(s.user_id) ?? 0) + 1);
    if (!lastByUser.has(s.user_id)) {
      lastByUser.set(s.user_id, s.started_at);
    }
  }

  return ((profilesRes.data ?? []) as RawAdminProfile[]).map((p) => {
    const c14 = counts.get(p.id) ?? 0;
    const lastAt = lastByUser.get(p.id) ?? null;
    const daysSinceLast = lastAt
      ? (Date.now() - new Date(lastAt).getTime()) / 86_400_000
      : 99;
    return {
      id: p.id,
      username: p.username,
      displayName: p.display_name,
      role: p.role,
      homericTitle: p.homeric_title,
      weeklyGoal: p.weekly_goal,
      sessionsLast14Days: c14,
      lastSessionAt: lastAt,
      isPlateauRisk: daysSinceLast >= 7 || c14 < Math.max(2, p.weekly_goal),
    };
  });
}

export async function listInviteCodes(): Promise<AdminInviteCode[]> {
  if (!isSupabaseConfigured()) return [];
  const { data } = await supabase
    .from('invite_codes')
    .select('code, max_uses, uses_count, is_active, expires_at, created_at')
    .order('created_at', { ascending: false });

  return (
    (data ?? []) as Array<{
      code: string;
      max_uses: number;
      uses_count: number;
      is_active: boolean;
      expires_at: string | null;
      created_at: string;
    }>
  ).map((r) => ({
    code: r.code,
    maxUses: r.max_uses,
    usesCount: r.uses_count,
    isActive: r.is_active,
    expiresAt: r.expires_at,
    createdAt: r.created_at,
  }));
}

export async function createInviteCode(
  adminId: string,
  code: string,
  maxUses: number
): Promise<{ ok: boolean; error?: string }> {
  const cleanCode = code.trim().toUpperCase();
  if (cleanCode.length < 4) {
    return { ok: false, error: 'Código precisa ter ao menos 4 caracteres.' };
  }
  const { error } = await supabase.from('invite_codes').insert({
    code: cleanCode,
    created_by: adminId,
    max_uses: Math.max(1, Math.min(200, maxUses)),
    is_active: true,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function toggleInviteCodeActive(
  code: string,
  isActive: boolean
): Promise<void> {
  await supabase
    .from('invite_codes')
    .update({ is_active: isActive })
    .eq('code', code);
}

interface RawMemberRoutine {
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

export async function getMemberRoutinesForAdmin(
  memberId: string
): Promise<RoutineWithExercises[]> {
  if (!isSupabaseConfigured()) return [];

  const { data } = await supabase
    .from('routines')
    .select('*, routine_exercises(*)')
    .eq('owner_id', memberId)
    .eq('is_active', true)
    .order('sort_order', { ascending: true });

  return ((data ?? []) as RawMemberRoutine[]).map((r) => {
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
      totalValidSets: items.reduce((s, i) => s + i.targetSets, 0),
    };
  });
}

export async function assignOfficialTemplatesToMember(
  memberId: string,
  adminId: string
): Promise<{ ok: boolean; error?: string }> {
  const { error } = await supabase.rpc('clone_official_routines_for_user', {
    p_target_user_id: memberId,
    p_admin_id: adminId,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function createMemberRoutine(
  memberId: string,
  adminId: string,
  input: { name: string; code: string; description: string; scheduledDays: number[] }
): Promise<{ ok: boolean; routineId?: string; error?: string }> {
  const id = generateUuid();
  const nowIso = new Date().toISOString();
  const { error } = await supabase.from('routines').insert({
    id,
    owner_id: memberId,
    is_template: false,
    name: input.name.trim(),
    code: input.code.trim().toUpperCase() || 'C',
    description: input.description.trim() || null,
    scheduled_days: input.scheduledDays,
    created_by_admin_id: adminId,
    updated_by_admin_at: nowIso,
    is_active: true,
    sort_order: 3,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true, routineId: id };
}

export async function saveMemberRoutineExercises(
  routineId: string,
  adminId: string,
  items: Array<{
    exerciseId: string;
    includeWarmup: boolean;
    targetSets: number;
    targetRepsMin: number;
    targetRepsMax: number;
    isUnilateral: boolean;
    loadUnit: LoadUnit;
    restSeconds: number;
    notesFixed: string | null;
  }>
): Promise<{ ok: boolean; error?: string }> {
  // Replace routine_exercises cleanly and stamp updated_by_admin_at on routine
  const delRes = await supabase
    .from('routine_exercises')
    .delete()
    .eq('routine_id', routineId);
  if (delRes.error) return { ok: false, error: delRes.error.message };

  if (items.length > 0) {
    const rows = items.map((item, idx) => ({
      id: generateUuid(),
      routine_id: routineId,
      exercise_id: item.exerciseId,
      sort_order: idx + 1,
      include_warmup: item.includeWarmup,
      target_sets: Math.max(1, Math.min(12, item.targetSets)),
      target_reps_min: Math.max(1, item.targetRepsMin),
      target_reps_max: Math.max(item.targetRepsMin, item.targetRepsMax),
      is_unilateral: item.isUnilateral,
      load_unit: item.loadUnit,
      rest_seconds: Math.max(30, Math.min(600, item.restSeconds)),
      notes_fixed: item.notesFixed?.trim() || null,
    }));

    const insRes = await supabase.from('routine_exercises').insert(rows);
    if (insRes.error) return { ok: false, error: insRes.error.message };
  }

  const stampRes = await supabase
    .from('routines')
    .update({
      created_by_admin_id: adminId,
      updated_by_admin_at: new Date().toISOString(),
    })
    .eq('id', routineId);

  if (stampRes.error) return { ok: false, error: stampRes.error.message };
  return { ok: true };
}

export async function createGroupChallenge(
  adminId: string,
  input: {
    title: string;
    description: string;
    metricType: 'sessions' | 'valid_sets' | 'prs' | 'streak';
    targetValue: number;
    durationDays: number;
  }
): Promise<{ ok: boolean; error?: string }> {
  const now = new Date();
  const ends = new Date(
    now.getTime() + Math.max(1, input.durationDays) * 86_400_000
  );
  const { error } = await supabase.from('group_challenges').insert({
    title: input.title.trim(),
    description: input.description.trim(),
    metric_type: input.metricType,
    target_value: Math.max(1, input.targetValue),
    starts_at: now.toISOString(),
    ends_at: ends.toISOString(),
    created_by: adminId,
    is_active: true,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function createAppNotice(
  adminId: string,
  input: {
    title: string;
    body: string;
    minVersion: string;
    severity: 'info' | 'update' | 'celebration';
  }
): Promise<{ ok: boolean; error?: string }> {
  const { error } = await supabase.from('app_notices').insert({
    title: input.title.trim(),
    body: input.body.trim(),
    min_version: input.minVersion.trim() || null,
    severity: input.severity,
    is_active: true,
    created_by: adminId,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
