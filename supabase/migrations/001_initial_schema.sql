-- =============================================================================
-- 001_initial_schema.sql
-- AGÔN (Odisseia) — Core PostgreSQL 15+ Schema, Constraints, Triggers & Indexes
-- Idempotent migration: safe to re-run without destructive side effects.
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Trigger helper for automatic updated_at timestamps
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 2. Tables
-- -----------------------------------------------------------------------------

-- User profiles linked 1:1 to Supabase Auth users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text not null,
  avatar_url text,
  role text not null default 'member' check (role in ('admin', 'member')),
  homeric_title text not null default 'Viajante do Egeu',
  preferred_unit text not null default 'kg' check (preferred_unit in ('kg', 'lb')),
  preferred_theme text not null default 'system' check (preferred_theme in ('light', 'dark', 'system')),
  weekly_goal int not null default 4 check (weekly_goal between 1 and 7),
  recovery_shields int not null default 1 check (recovery_shields >= 0),
  expo_push_token text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Invite codes for closed-group signup
create table if not exists public.invite_codes (
  code text primary key,
  created_by uuid references public.profiles(id) on delete set null,
  max_uses int not null default 10 check (max_uses >= 1),
  uses_count int not null default 0 check (uses_count >= 0),
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Exercise catalog (official + optional custom exercises)
create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_pt text not null,
  name_en text,
  primary_muscles text[] not null default '{}',
  secondary_muscles text[] not null default '{}',
  equipment text not null,
  default_load_unit text not null default 'plates' check (default_load_unit in ('kg', 'lb', 'plates')),
  plate_weight_estimate_kg numeric(5,2) check (plate_weight_estimate_kg is null or plate_weight_estimate_kg > 0),
  animation_asset_key text not null,
  instructions_pt text not null,
  cues_pt text[] not null default '{}',
  is_official boolean not null default true,
  created_at timestamptz not null default now()
);

-- Workout routines (global official templates + per-user routines)
create table if not exists public.routines (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete cascade,
  template_key text unique,
  is_template boolean not null default false,
  name text not null,
  code text not null default 'A',
  description text,
  scheduled_days int[] not null default '{}',
  created_by_admin_id uuid references public.profiles(id) on delete set null,
  updated_by_admin_at timestamptz,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Prescribed exercises inside each routine
create table if not exists public.routine_exercises (
  id uuid primary key default gen_random_uuid(),
  routine_id uuid not null references public.routines(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id) on delete restrict,
  sort_order int not null,
  include_warmup boolean not null default false,
  target_sets int not null check (target_sets between 1 and 12),
  target_reps_min int not null check (target_reps_min >= 1),
  target_reps_max int not null check (target_reps_max >= target_reps_min),
  is_unilateral boolean not null default false,
  load_unit text not null default 'plates' check (load_unit in ('kg', 'lb', 'plates')),
  rest_seconds int not null default 120 check (rest_seconds between 15 and 600),
  notes_fixed text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (routine_id, sort_order)
);

-- Completed or in-progress workout sessions
create table if not exists public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  routine_id uuid references public.routines(id) on delete set null,
  routine_name_snapshot text not null,
  routine_code_snapshot text not null default 'A',
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  duration_seconds int not null default 0 check (duration_seconds >= 0),
  total_volume_kg numeric(12,2) not null default 0 check (total_volume_kg >= 0),
  total_valid_sets int not null default 0 check (total_valid_sets >= 0),
  pr_count int not null default 0 check (pr_count >= 0),
  notes text,
  is_recovery_shield boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Individual logged sets inside a workout session
create table if not exists public.workout_sets (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.workout_sessions(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id) on delete restrict,
  exercise_order int not null default 1 check (exercise_order >= 1),
  set_order int not null check (set_order >= 1),
  set_type text not null default 'N' check (set_type in ('W', 'N', 'D', 'F')),
  load_value numeric(7,2) not null default 0 check (load_value >= 0),
  load_unit text not null default 'plates' check (load_unit in ('kg', 'lb', 'plates')),
  estimated_kg numeric(7,2) check (estimated_kg is null or estimated_kg >= 0),
  reps int not null check (reps >= 0),
  rir smallint check (rir is null or rir between 0 and 5),
  is_pr boolean not null default false,
  completed_at timestamptz not null default now()
);

-- Private body measurements and progress photo references
create table if not exists public.body_measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  measured_at date not null default current_date,
  weight_kg numeric(5,2) check (weight_kg is null or weight_kg > 0),
  body_fat_pct numeric(4,2) check (body_fat_pct is null or body_fat_pct between 1 and 80),
  chest_cm numeric(5,2) check (chest_cm is null or chest_cm > 0),
  waist_cm numeric(5,2) check (waist_cm is null or waist_cm > 0),
  arm_right_cm numeric(5,2) check (arm_right_cm is null or arm_right_cm > 0),
  arm_left_cm numeric(5,2) check (arm_left_cm is null or arm_left_cm > 0),
  thigh_right_cm numeric(5,2) check (thigh_right_cm is null or thigh_right_cm > 0),
  thigh_left_cm numeric(5,2) check (thigh_left_cm is null or thigh_left_cm > 0),
  calf_cm numeric(5,2) check (calf_cm is null or calf_cm > 0),
  photo_storage_path text,
  notes text,
  created_at timestamptz not null default now()
);

-- Ágora peer reactions on workout sessions
create table if not exists public.social_reactions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.workout_sessions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reaction_type text not null check (reaction_type in ('torch', 'laurel', 'shield')),
  created_at timestamptz not null default now(),
  unique (session_id, user_id, reaction_type)
);

-- Cooperative group challenges managed by admins
create table if not exists public.group_challenges (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  metric_type text not null check (metric_type in ('sessions', 'valid_sets', 'prs', 'streak')),
  target_value numeric(10,2) not null check (target_value > 0),
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  created_by uuid references public.profiles(id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- In-app announcements and OTA/release notices
create table if not exists public.app_notices (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  min_version text,
  severity text not null default 'info' check (severity in ('info', 'update', 'celebration')),
  is_active boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 3. updated_at Triggers
-- -----------------------------------------------------------------------------
drop trigger if exists trg_profiles_set_updated_at on public.profiles;
create trigger trg_profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

drop trigger if exists trg_routines_set_updated_at on public.routines;
create trigger trg_routines_set_updated_at
  before update on public.routines
  for each row
  execute function public.set_updated_at();

drop trigger if exists trg_routine_exercises_set_updated_at on public.routine_exercises;
create trigger trg_routine_exercises_set_updated_at
  before update on public.routine_exercises
  for each row
  execute function public.set_updated_at();

drop trigger if exists trg_workout_sessions_set_updated_at on public.workout_sessions;
create trigger trg_workout_sessions_set_updated_at
  before update on public.workout_sessions
  for each row
  execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. B-Tree Indexes
-- -----------------------------------------------------------------------------
create index if not exists idx_workout_sessions_user_started
  on public.workout_sessions (user_id, started_at desc);

create index if not exists idx_workout_sessions_started_at
  on public.workout_sessions (started_at desc);

create index if not exists idx_workout_sets_session_order
  on public.workout_sets (session_id, exercise_order, set_order);

create index if not exists idx_workout_sets_exercise_completed
  on public.workout_sets (exercise_id, completed_at desc);

create index if not exists idx_routines_owner_order
  on public.routines (owner_id, sort_order);

create index if not exists idx_routine_exercises_routine_order
  on public.routine_exercises (routine_id, sort_order);

create index if not exists idx_routine_exercises_exercise
  on public.routine_exercises (exercise_id);

create index if not exists idx_body_measurements_user_measured
  on public.body_measurements (user_id, measured_at desc);

create index if not exists idx_social_reactions_session
  on public.social_reactions (session_id);
