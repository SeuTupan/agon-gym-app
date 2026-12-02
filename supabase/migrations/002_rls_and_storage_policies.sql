-- =============================================================================
-- 002_rls_and_storage_policies.sql
-- AGÔN (Odisseia) — Row Level Security, Admin Helper & Storage Bucket Policies
-- Idempotent migration: safe to re-run.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Admin check helper (SECURITY DEFINER avoids RLS recursion on profiles)
-- -----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- -----------------------------------------------------------------------------
-- 2. Enable RLS on all 11 application tables
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.invite_codes enable row level security;
alter table public.exercises enable row level security;
alter table public.routines enable row level security;
alter table public.routine_exercises enable row level security;
alter table public.workout_sessions enable row level security;
alter table public.workout_sets enable row level security;
alter table public.body_measurements enable row level security;
alter table public.social_reactions enable row level security;
alter table public.group_challenges enable row level security;
alter table public.app_notices enable row level security;

-- -----------------------------------------------------------------------------
-- 3. Table Policies
-- -----------------------------------------------------------------------------

-- public.profiles:
--   authenticated SELECT all
--   users UPDATE own row only if role stays unchanged, or admin can update any
drop policy if exists profiles_select_authenticated on public.profiles;
create policy profiles_select_authenticated
  on public.profiles
  for select
  to authenticated
  using (true);

drop policy if exists profiles_update_own_or_admin on public.profiles;
create policy profiles_update_own_or_admin
  on public.profiles
  for update
  to authenticated
  using (
    id = auth.uid()
    or public.is_admin()
  )
  with check (
    (
      id = auth.uid()
      and role = (
        select p.role
        from public.profiles p
        where p.id = auth.uid()
      )
    )
    or public.is_admin()
  );

-- public.invite_codes:
--   admins have full CRUD; signup validation uses SECURITY DEFINER RPC/trigger
drop policy if exists invite_codes_admin_all on public.invite_codes;
create policy invite_codes_admin_all
  on public.invite_codes
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- public.exercises:
--   anon + authenticated SELECT; admins full CRUD
drop policy if exists exercises_select_all on public.exercises;
create policy exercises_select_all
  on public.exercises
  for select
  to anon, authenticated
  using (true);

drop policy if exists exercises_admin_insert on public.exercises;
create policy exercises_admin_insert
  on public.exercises
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists exercises_admin_update on public.exercises;
create policy exercises_admin_update
  on public.exercises
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists exercises_admin_delete on public.exercises;
create policy exercises_admin_delete
  on public.exercises
  for delete
  to authenticated
  using (public.is_admin());

-- public.routines:
--   authenticated SELECT own routines or global templates; admins full CRUD for any member
--   members INSERT/UPDATE/DELETE own non-template routines
drop policy if exists routines_select_own_template_or_admin on public.routines;
create policy routines_select_own_template_or_admin
  on public.routines
  for select
  to authenticated
  using (
    owner_id = auth.uid()
    or is_template = true
    or public.is_admin()
  );

drop policy if exists routines_insert_own_or_admin on public.routines;
create policy routines_insert_own_or_admin
  on public.routines
  for insert
  to authenticated
  with check (
    (owner_id = auth.uid() and is_template = false)
    or public.is_admin()
  );

drop policy if exists routines_update_own_or_admin on public.routines;
create policy routines_update_own_or_admin
  on public.routines
  for update
  to authenticated
  using (
    (owner_id = auth.uid() and is_template = false)
    or public.is_admin()
  )
  with check (
    (owner_id = auth.uid() and is_template = false)
    or public.is_admin()
  );

drop policy if exists routines_delete_own_or_admin on public.routines;
create policy routines_delete_own_or_admin
  on public.routines
  for delete
  to authenticated
  using (
    (owner_id = auth.uid() and is_template = false)
    or public.is_admin()
  );

-- public.routine_exercises:
--   authenticated SELECT own routines' exercises or template exercises; admins full CRUD
--   members INSERT/UPDATE/DELETE exercises inside own non-template routines
drop policy if exists routine_exercises_select_own_template_or_admin on public.routine_exercises;
create policy routine_exercises_select_own_template_or_admin
  on public.routine_exercises
  for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1
      from public.routines r
      where r.id = routine_exercises.routine_id
        and (r.owner_id = auth.uid() or r.is_template = true)
    )
  );

drop policy if exists routine_exercises_insert_own_or_admin on public.routine_exercises;
create policy routine_exercises_insert_own_or_admin
  on public.routine_exercises
  for insert
  to authenticated
  with check (
    public.is_admin()
    or exists (
      select 1
      from public.routines r
      where r.id = routine_exercises.routine_id
        and r.owner_id = auth.uid()
        and r.is_template = false
    )
  );

drop policy if exists routine_exercises_update_own_or_admin on public.routine_exercises;
create policy routine_exercises_update_own_or_admin
  on public.routine_exercises
  for update
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1
      from public.routines r
      where r.id = routine_exercises.routine_id
        and r.owner_id = auth.uid()
        and r.is_template = false
    )
  )
  with check (
    public.is_admin()
    or exists (
      select 1
      from public.routines r
      where r.id = routine_exercises.routine_id
        and r.owner_id = auth.uid()
        and r.is_template = false
    )
  );

drop policy if exists routine_exercises_delete_own_or_admin on public.routine_exercises;
create policy routine_exercises_delete_own_or_admin
  on public.routine_exercises
  for delete
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1
      from public.routines r
      where r.id = routine_exercises.routine_id
        and r.owner_id = auth.uid()
        and r.is_template = false
    )
  );

-- public.workout_sessions:
--   authenticated SELECT all (Ágora & leaderboards); members write own only
drop policy if exists workout_sessions_select_authenticated on public.workout_sessions;
create policy workout_sessions_select_authenticated
  on public.workout_sessions
  for select
  to authenticated
  using (true);

drop policy if exists workout_sessions_insert_own on public.workout_sessions;
create policy workout_sessions_insert_own
  on public.workout_sessions
  for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists workout_sessions_update_own on public.workout_sessions;
create policy workout_sessions_update_own
  on public.workout_sessions
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists workout_sessions_delete_own on public.workout_sessions;
create policy workout_sessions_delete_own
  on public.workout_sessions
  for delete
  to authenticated
  using (user_id = auth.uid());

-- public.workout_sets:
--   authenticated SELECT all; members write sets only for own sessions
drop policy if exists workout_sets_select_authenticated on public.workout_sets;
create policy workout_sets_select_authenticated
  on public.workout_sets
  for select
  to authenticated
  using (true);

drop policy if exists workout_sets_insert_own on public.workout_sets;
create policy workout_sets_insert_own
  on public.workout_sets
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.workout_sessions ws
      where ws.id = workout_sets.session_id
        and ws.user_id = auth.uid()
    )
  );

drop policy if exists workout_sets_update_own on public.workout_sets;
create policy workout_sets_update_own
  on public.workout_sets
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.workout_sessions ws
      where ws.id = workout_sets.session_id
        and ws.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.workout_sessions ws
      where ws.id = workout_sets.session_id
        and ws.user_id = auth.uid()
    )
  );

drop policy if exists workout_sets_delete_own on public.workout_sets;
create policy workout_sets_delete_own
  on public.workout_sets
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.workout_sessions ws
      where ws.id = workout_sets.session_id
        and ws.user_id = auth.uid()
    )
  );

-- public.body_measurements:
--   strictly private to own user_id
drop policy if exists body_measurements_select_own on public.body_measurements;
create policy body_measurements_select_own
  on public.body_measurements
  for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists body_measurements_insert_own on public.body_measurements;
create policy body_measurements_insert_own
  on public.body_measurements
  for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists body_measurements_update_own on public.body_measurements;
create policy body_measurements_update_own
  on public.body_measurements
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists body_measurements_delete_own on public.body_measurements;
create policy body_measurements_delete_own
  on public.body_measurements
  for delete
  to authenticated
  using (user_id = auth.uid());

-- public.social_reactions:
--   authenticated SELECT all; members INSERT/DELETE own reactions
drop policy if exists social_reactions_select_authenticated on public.social_reactions;
create policy social_reactions_select_authenticated
  on public.social_reactions
  for select
  to authenticated
  using (true);

drop policy if exists social_reactions_insert_own on public.social_reactions;
create policy social_reactions_insert_own
  on public.social_reactions
  for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists social_reactions_delete_own on public.social_reactions;
create policy social_reactions_delete_own
  on public.social_reactions
  for delete
  to authenticated
  using (user_id = auth.uid());

-- public.group_challenges:
--   authenticated SELECT; admins full CRUD
drop policy if exists group_challenges_select_authenticated on public.group_challenges;
create policy group_challenges_select_authenticated
  on public.group_challenges
  for select
  to authenticated
  using (true);

drop policy if exists group_challenges_admin_insert on public.group_challenges;
create policy group_challenges_admin_insert
  on public.group_challenges
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists group_challenges_admin_update on public.group_challenges;
create policy group_challenges_admin_update
  on public.group_challenges
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists group_challenges_admin_delete on public.group_challenges;
create policy group_challenges_admin_delete
  on public.group_challenges
  for delete
  to authenticated
  using (public.is_admin());

-- public.app_notices:
--   authenticated SELECT; admins full CRUD
drop policy if exists app_notices_select_authenticated on public.app_notices;
create policy app_notices_select_authenticated
  on public.app_notices
  for select
  to authenticated
  using (true);

drop policy if exists app_notices_admin_insert on public.app_notices;
create policy app_notices_admin_insert
  on public.app_notices
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists app_notices_admin_update on public.app_notices;
create policy app_notices_admin_update
  on public.app_notices
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists app_notices_admin_delete on public.app_notices;
create policy app_notices_admin_delete
  on public.app_notices
  for delete
  to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 4. Storage Buckets & storage.objects Policies
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do update
  set public = excluded.public;

insert into storage.buckets (id, name, public)
values ('progress-photos', 'progress-photos', false)
on conflict (id) do update
  set public = excluded.public;

-- Bucket: 'avatars' (public read, authenticated own-folder insert/update/delete)
drop policy if exists avatars_public_read on storage.objects;
create policy avatars_public_read
  on storage.objects
  for select
  to public
  using (bucket_id = 'avatars');

drop policy if exists avatars_own_insert on storage.objects;
create policy avatars_own_insert
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists avatars_own_update on storage.objects;
create policy avatars_own_update
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists avatars_own_delete on storage.objects;
create policy avatars_own_delete
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Bucket: 'progress-photos' (strictly private own-folder select/insert/update/delete)
drop policy if exists progress_photos_own_select on storage.objects;
create policy progress_photos_own_select
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'progress-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists progress_photos_own_insert on storage.objects;
create policy progress_photos_own_insert
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'progress-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists progress_photos_own_update on storage.objects;
create policy progress_photos_own_update
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'progress-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'progress-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists progress_photos_own_delete on storage.objects;
create policy progress_photos_own_delete
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'progress-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
