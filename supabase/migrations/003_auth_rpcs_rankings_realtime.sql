-- =============================================================================
-- 003_auth_rpcs_rankings_realtime.sql
-- AGÔN (Odisseia) — Invite Validation, Signup Trigger, Routine Cloning,
--                   Ágora Leaderboards & Realtime Publication
-- Idempotent migration: safe to re-run.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Validate Invite Code (callable pre-signup by anon and authenticated)
-- -----------------------------------------------------------------------------
create or replace function public.validate_invite_code(p_code text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_normalized text;
  v_invite public.invite_codes%rowtype;
begin
  v_normalized := nullif(upper(trim(coalesce(p_code, ''))), '');

  if v_normalized is null then
    return jsonb_build_object(
      'valid', false,
      'reason', 'empty_code',
      'message', 'Informe o código de convite da Arena.',
      'code', null
    );
  end if;

  select ic.*
  into v_invite
  from public.invite_codes ic
  where upper(trim(ic.code)) = v_normalized
  limit 1;

  if not found then
    return jsonb_build_object(
      'valid', false,
      'reason', 'not_found',
      'message', 'Código de convite não encontrado.',
      'code', v_normalized
    );
  end if;

  if not v_invite.is_active then
    return jsonb_build_object(
      'valid', false,
      'reason', 'inactive',
      'message', 'Este código de convite foi desativado.',
      'code', v_invite.code
    );
  end if;

  if v_invite.expires_at is not null and v_invite.expires_at <= now() then
    return jsonb_build_object(
      'valid', false,
      'reason', 'expired',
      'message', 'Este código de convite expirou.',
      'code', v_invite.code,
      'expires_at', v_invite.expires_at
    );
  end if;

  if v_invite.uses_count >= v_invite.max_uses then
    return jsonb_build_object(
      'valid', false,
      'reason', 'exhausted',
      'message', 'Este código de convite já atingiu o limite de usos.',
      'code', v_invite.code,
      'max_uses', v_invite.max_uses,
      'uses_count', v_invite.uses_count
    );
  end if;

  return jsonb_build_object(
    'valid', true,
    'reason', null,
    'message', 'Código de convite válido.',
    'code', v_invite.code,
    'remaining_uses', v_invite.max_uses - v_invite.uses_count,
    'expires_at', v_invite.expires_at
  );
end;
$$;

revoke all on function public.validate_invite_code(text) from public;
grant execute on function public.validate_invite_code(text) to anon, authenticated;

-- -----------------------------------------------------------------------------
-- 2. Clone Official Template Routines (Treino A & Treino B) for a User
--    Returns the number of routines cloned.
-- -----------------------------------------------------------------------------
create or replace function public.clone_official_routines_for_user(
  p_target_user_id uuid,
  p_admin_id uuid default null
)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_caller_uid uuid;
  v_caller_is_admin boolean;
  v_is_admin_invocation boolean;
  v_effective_admin_id uuid;
  v_has_active_routines boolean;
  v_base_sort int;
  v_tpl record;
  v_new_routine_id uuid;
  v_cloned_count int := 0;
begin
  if p_target_user_id is null then
    raise exception 'Target user id is required' using errcode = 'invalid_parameter_value';
  end if;

  v_caller_uid := auth.uid();
  v_caller_is_admin := public.is_admin();

  -- When invoked via authenticated RPC, only the user themselves or an admin may clone
  if v_caller_uid is not null and v_caller_uid <> p_target_user_id and not v_caller_is_admin then
    raise exception 'Unauthorized to clone routines for another user'
      using errcode = 'insufficient_privilege';
  end if;

  v_is_admin_invocation := v_caller_is_admin
    or (p_admin_id is not null and (v_caller_uid is null or pg_trigger_depth() > 0));

  v_effective_admin_id := case
    when v_caller_is_admin then coalesce(p_admin_id, v_caller_uid)
    when v_caller_uid is null then p_admin_id
    else null
  end;

  select exists (
    select 1
    from public.routines r
    where r.owner_id = p_target_user_id
      and r.is_active = true
  )
  into v_has_active_routines;

  if v_has_active_routines and not v_is_admin_invocation then
    return 0;
  end if;

  select coalesce(max(r.sort_order), 0)
  into v_base_sort
  from public.routines r
  where r.owner_id = p_target_user_id;

  for v_tpl in
    select r.*
    from public.routines r
    where r.is_template = true
      and r.is_active = true
      and r.template_key in ('official-a-anterior', 'official-b-posterior')
    order by r.sort_order asc
  loop
    insert into public.routines (
      owner_id,
      template_key,
      is_template,
      name,
      code,
      description,
      scheduled_days,
      created_by_admin_id,
      updated_by_admin_at,
      is_active,
      sort_order
    )
    values (
      p_target_user_id,
      null,
      false,
      v_tpl.name,
      v_tpl.code,
      v_tpl.description,
      v_tpl.scheduled_days,
      v_effective_admin_id,
      case when v_effective_admin_id is not null then now() else null end,
      true,
      v_base_sort + v_tpl.sort_order
    )
    returning id into v_new_routine_id;

    insert into public.routine_exercises (
      routine_id,
      exercise_id,
      sort_order,
      include_warmup,
      target_sets,
      target_reps_min,
      target_reps_max,
      is_unilateral,
      load_unit,
      rest_seconds,
      notes_fixed
    )
    select
      v_new_routine_id,
      re.exercise_id,
      re.sort_order,
      re.include_warmup,
      re.target_sets,
      re.target_reps_min,
      re.target_reps_max,
      re.is_unilateral,
      re.load_unit,
      re.rest_seconds,
      re.notes_fixed
    from public.routine_exercises re
    where re.routine_id = v_tpl.id
    order by re.sort_order asc;

    v_cloned_count := v_cloned_count + 1;
  end loop;

  return v_cloned_count;
end;
$$;

revoke all on function public.clone_official_routines_for_user(uuid, uuid) from public;
grant execute on function public.clone_official_routines_for_user(uuid, uuid) to authenticated;

-- -----------------------------------------------------------------------------
-- 3. Auth Signup Trigger: Enforce Invite Code, Create Profile, Clone Routines
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_meta jsonb;
  v_invite_code text;
  v_consumed_code text;
  v_has_profiles boolean;
  v_raw_username text;
  v_base_username text;
  v_username text;
  v_display_name text;
  v_suffix int := 0;
begin
  v_meta := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_invite_code := nullif(upper(trim(coalesce(v_meta ->> 'invite_code', ''))), '');

  if v_invite_code is not null then
    -- Atomically claim a single invite slot under row lock
    update public.invite_codes ic
    set uses_count = ic.uses_count + 1
    where upper(trim(ic.code)) = v_invite_code
      and ic.is_active = true
      and (ic.expires_at is null or ic.expires_at > now())
      and ic.uses_count < ic.max_uses
    returning ic.code into v_consumed_code;

    if v_consumed_code is null then
      raise exception 'Invalid, expired, or exhausted invite code: %', v_invite_code
        using errcode = 'check_violation';
    end if;
  else
    -- Serialize first-user bootstrap check so only an empty profiles table skips invite code
    perform pg_advisory_xact_lock(hashtext('agon_profiles_bootstrap'));

    select exists (select 1 from public.profiles)
    into v_has_profiles;

    if v_has_profiles then
      raise exception 'Invite code is required to register'
        using errcode = 'check_violation';
    end if;
  end if;

  -- Build collision-safe lowercase username
  v_raw_username := coalesce(
    nullif(trim(v_meta ->> 'username'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'atleta'
  );

  v_base_username := translate(
    lower(trim(v_raw_username)),
    'áàãâäéèêëíìîïóòõôöúùûüçñ',
    'aaaaaeeeeiiiiooooouuuucn'
  );
  v_base_username := regexp_replace(v_base_username, '[^a-z0-9._-]', '', 'g');
  v_base_username := trim(both '.-_' from v_base_username);

  if v_base_username is null or length(v_base_username) = 0 then
    v_base_username := 'atleta';
  end if;

  v_username := left(v_base_username, 24);
  while exists (
    select 1
    from public.profiles p
    where lower(p.username) = v_username
  ) loop
    v_suffix := v_suffix + 1;
    if v_suffix = 1 then
      v_username := left(v_base_username, 17) || '_' || substr(replace(new.id::text, '-', ''), 1, 6);
    else
      v_username := left(v_base_username, 14) || '_' || substr(replace(new.id::text, '-', ''), 1, 4) || v_suffix::text;
    end if;
  end loop;

  v_display_name := coalesce(
    nullif(trim(v_meta ->> 'display_name'), ''),
    nullif(trim(v_meta ->> 'full_name'), ''),
    initcap(replace(v_base_username, '_', ' '))
  );

  insert into public.profiles (
    id,
    username,
    display_name
  )
  values (
    new.id,
    v_username,
    v_display_name
  )
  on conflict (id) do nothing;

  perform public.clone_official_routines_for_user(new.id, null);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 4. Ágora Fair Leaderboard RPC (4 leagues x 3 time windows)
-- -----------------------------------------------------------------------------
create or replace function public.get_agora_leaderboard(
  p_period text default 'week',
  p_league text default 'consistency'
)
returns table (
  rank_pos int,
  user_id uuid,
  username text,
  display_name text,
  avatar_url text,
  homeric_title text,
  primary_score numeric,
  secondary_label text,
  sessions_count int,
  valid_sets_count int,
  pr_count int,
  progression_pct numeric,
  streak_weeks int
)
language sql
stable
security definer
set search_path = public
as $$
  with params as (
    select
      case lower(trim(coalesce(p_period, 'week')))
        when 'month' then now() - interval '30 days'
        when 'all' then null::timestamptz
        else now() - interval '7 days'
      end as since_ts,
      case lower(trim(coalesce(p_league, 'consistency')))
        when 'progression_pct' then 'progression_pct'
        when 'valid_sets_volume' then 'valid_sets_volume'
        when 'pr_hunter' then 'pr_hunter'
        else 'consistency'
      end as league_key,
      date_trunc('week', now() at time zone 'America/Sao_Paulo')::date as cur_week
  ),
  session_set_counts as (
    select
      wset.session_id,
      count(*)::int as total_rows,
      count(*) filter (where wset.set_type in ('N', 'D', 'F') and wset.reps > 0)::int as valid_sets,
      count(*) filter (where wset.is_pr = true and wset.set_type <> 'W')::int as pr_sets
    from public.workout_sets wset
    group by wset.session_id
  ),
  period_stats as (
    select
      ws.user_id,
      count(*) filter (where ws.is_recovery_shield = false)::int as sessions_count,
      coalesce(
        sum(
          case
            when coalesce(ssc.total_rows, 0) > 0 then ssc.valid_sets
            else ws.total_valid_sets
          end
        ) filter (where ws.is_recovery_shield = false),
        0
      )::int as valid_sets_count,
      coalesce(
        sum(
          case
            when coalesce(ssc.total_rows, 0) > 0 then ssc.pr_sets
            else ws.pr_count
          end
        ) filter (where ws.is_recovery_shield = false),
        0
      )::int as pr_count
    from public.workout_sessions ws
    cross join params prm
    left join session_set_counts ssc on ssc.session_id = ws.id
    where ws.ended_at is not null
      and (prm.since_ts is null or ws.started_at >= prm.since_ts)
    group by ws.user_id
  ),
  session_exercise_e1rm as (
    select
      ws.user_id,
      wset.exercise_id,
      ws.id as session_id,
      ws.started_at,
      max(
        case
          when wset.reps = 1 then
            coalesce(
              wset.estimated_kg,
              case
                when wset.load_unit = 'lb' then wset.load_value * 0.45359237
                when wset.load_unit = 'plates' and ex.plate_weight_estimate_kg is not null
                  then wset.load_value * ex.plate_weight_estimate_kg
                else wset.load_value
              end
            )
          else
            coalesce(
              wset.estimated_kg,
              case
                when wset.load_unit = 'lb' then wset.load_value * 0.45359237
                when wset.load_unit = 'plates' and ex.plate_weight_estimate_kg is not null
                  then wset.load_value * ex.plate_weight_estimate_kg
                else wset.load_value
              end
            ) * (1.0 + least(wset.reps, 30)::numeric / 30.0)
        end
      ) as session_best_e1rm
    from public.workout_sets wset
    join public.workout_sessions ws on ws.id = wset.session_id
    join public.exercises ex on ex.id = wset.exercise_id
    where ws.ended_at is not null
      and ws.is_recovery_shield = false
      and wset.set_type in ('N', 'D', 'F')
      and wset.reps > 0
      and wset.load_value > 0
    group by ws.user_id, wset.exercise_id, ws.id, ws.started_at
  ),
  exercise_progression as (
    select
      see.user_id,
      see.exercise_id,
      case
        when prm.since_ts is null then
          case
            when count(*) >= 2
              and (array_agg(see.session_best_e1rm order by see.started_at asc))[1] > 0
            then
              (
                (
                  max(see.session_best_e1rm)
                  - (array_agg(see.session_best_e1rm order by see.started_at asc))[1]
                )
                / (array_agg(see.session_best_e1rm order by see.started_at asc))[1]
              ) * 100.0
            else null
          end
        else
          case
            when max(see.session_best_e1rm) filter (where see.started_at >= prm.since_ts) is not null
              and coalesce(
                max(see.session_best_e1rm) filter (where see.started_at < prm.since_ts),
                case
                  when count(*) filter (where see.started_at >= prm.since_ts) >= 2
                  then (
                    array_agg(see.session_best_e1rm order by see.started_at asc)
                    filter (where see.started_at >= prm.since_ts)
                  )[1]
                  else null
                end
              ) > 0
            then
              (
                (
                  max(see.session_best_e1rm) filter (where see.started_at >= prm.since_ts)
                  - coalesce(
                    max(see.session_best_e1rm) filter (where see.started_at < prm.since_ts),
                    (
                      array_agg(see.session_best_e1rm order by see.started_at asc)
                      filter (where see.started_at >= prm.since_ts)
                    )[1]
                  )
                )
                / coalesce(
                  max(see.session_best_e1rm) filter (where see.started_at < prm.since_ts),
                  (
                    array_agg(see.session_best_e1rm order by see.started_at asc)
                    filter (where see.started_at >= prm.since_ts)
                  )[1]
                )
              ) * 100.0
            else null
          end
      end as ex_prog_pct
    from session_exercise_e1rm see
    cross join params prm
    group by see.user_id, see.exercise_id, prm.since_ts
  ),
  progression_stats as (
    select
      ep.user_id,
      round(coalesce(avg(ep.ex_prog_pct), 0), 1)::numeric as progression_pct
    from exercise_progression ep
    where ep.ex_prog_pct is not null
    group by ep.user_id
  ),
  weekly_rollup as (
    select
      ws.user_id,
      date_trunc('week', ws.started_at at time zone 'America/Sao_Paulo')::date as week_start,
      count(*) filter (where ws.is_recovery_shield = false)::int as non_shield_sessions,
      bool_or(ws.is_recovery_shield) as has_shield
    from public.workout_sessions ws
    where ws.ended_at is not null
       or ws.is_recovery_shield = true
    group by
      ws.user_id,
      date_trunc('week', ws.started_at at time zone 'America/Sao_Paulo')::date
  ),
  qualified_weeks as (
    select
      wr.user_id,
      wr.week_start
    from weekly_rollup wr
    join public.profiles p on p.id = wr.user_id
    cross join params prm
    where wr.week_start <= prm.cur_week
      and (wr.non_shield_sessions >= p.weekly_goal or wr.has_shield)
  ),
  user_anchor_week as (
    select
      p.id as user_id,
      case
        when exists (
          select 1
          from qualified_weeks qw
          where qw.user_id = p.id
            and qw.week_start = prm.cur_week
        ) then prm.cur_week
        else (prm.cur_week - 7)
      end as anchor_week
    from public.profiles p
    cross join params prm
  ),
  numbered_qualified_weeks as (
    select
      qw.user_id,
      qw.week_start,
      uaw.anchor_week,
      row_number() over (partition by qw.user_id order by qw.week_start desc)::int as rn
    from qualified_weeks qw
    join user_anchor_week uaw on uaw.user_id = qw.user_id
    where qw.week_start <= uaw.anchor_week
  ),
  streak_stats as (
    select
      nqw.user_id,
      count(*)::int as streak_weeks
    from numbered_qualified_weeks nqw
    where nqw.week_start = nqw.anchor_week - ((nqw.rn - 1) * 7)
    group by nqw.user_id
  ),
  combined as (
    select
      p.id as user_id,
      p.username,
      p.display_name,
      p.avatar_url,
      p.homeric_title,
      coalesce(ps.sessions_count, 0)::int as sessions_count,
      coalesce(ps.valid_sets_count, 0)::int as valid_sets_count,
      coalesce(ps.pr_count, 0)::int as pr_count,
      coalesce(pgs.progression_pct, 0)::numeric as progression_pct,
      coalesce(ss.streak_weeks, 0)::int as streak_weeks,
      prm.league_key
    from public.profiles p
    cross join params prm
    left join period_stats ps on ps.user_id = p.id
    left join progression_stats pgs on pgs.user_id = p.id
    left join streak_stats ss on ss.user_id = p.id
  )
  select
    row_number() over (
      order by
        case c.league_key
          when 'progression_pct' then c.progression_pct
          when 'valid_sets_volume' then c.valid_sets_count::numeric
          when 'pr_hunter' then c.pr_count::numeric
          else c.sessions_count::numeric
        end desc,
        case c.league_key
          when 'consistency' then c.streak_weeks::numeric
          when 'progression_pct' then c.pr_count::numeric
          when 'valid_sets_volume' then c.sessions_count::numeric
          else c.progression_pct
        end desc,
        c.valid_sets_count desc,
        c.sessions_count desc,
        c.username asc
    )::int as rank_pos,
    c.user_id,
    c.username,
    c.display_name,
    c.avatar_url,
    c.homeric_title,
    case c.league_key
      when 'progression_pct' then c.progression_pct
      when 'valid_sets_volume' then c.valid_sets_count::numeric
      when 'pr_hunter' then c.pr_count::numeric
      else c.sessions_count::numeric
    end as primary_score,
    case c.league_key
      when 'progression_pct' then c.pr_count::text || ' PRs · ' || c.valid_sets_count::text || ' séries'
      when 'valid_sets_volume' then c.sessions_count::text || ' treinos · ' || c.pr_count::text || ' PRs'
      when 'pr_hunter' then round(c.progression_pct, 1)::text || '% prog. · ' || c.valid_sets_count::text || ' séries'
      else c.streak_weeks::text || ' sem. seguidas · ' || c.valid_sets_count::text || ' séries'
    end as secondary_label,
    c.sessions_count,
    c.valid_sets_count,
    c.pr_count,
    c.progression_pct,
    c.streak_weeks
  from combined c
  order by rank_pos asc;
$$;

revoke all on function public.get_agora_leaderboard(text, text) from public;
grant execute on function public.get_agora_leaderboard(text, text) to authenticated;

-- -----------------------------------------------------------------------------
-- 5. Supabase Realtime Publication for Ágora Feed & Reactions
-- -----------------------------------------------------------------------------
do $$
begin
  if exists (
    select 1
    from pg_publication
    where pubname = 'supabase_realtime'
  ) then
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'workout_sessions'
    ) then
      alter publication supabase_realtime add table public.workout_sessions;
    end if;

    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'social_reactions'
    ) then
      alter publication supabase_realtime add table public.social_reactions;
    end if;
  end if;
end;
$$;
