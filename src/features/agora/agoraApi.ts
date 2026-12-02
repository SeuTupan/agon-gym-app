import {
  enqueueSyncMutation,
  generateUuid,
  getLocalSessionsForChronicle,
} from '@/data/localDb';
import { isSupabaseConfigured, supabase } from '@/data/supabase';
import { isDeviceOnline } from '@/data/syncEngine';
import type {
  LeagueType,
  PeriodFilter,
  Profile,
  ReactionType,
} from '@/domain/types';

export interface LeaderboardEntry {
  rankPos: number;
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  homericTitle: string;
  primaryScore: number;
  secondaryLabel: string;
  sessionsCount: number;
  validSetsCount: number;
  prCount: number;
  progressionPct: number;
  streakWeeks: number;
}

export interface GroupChallengeItem {
  id: string;
  title: string;
  description: string;
  metricType: 'sessions' | 'valid_sets' | 'prs' | 'streak';
  targetValue: number;
  startsAt: string;
  endsAt: string;
}

export interface FeedSessionItem {
  id: string;
  userId: string;
  displayName: string;
  username: string;
  homericTitle: string;
  routineName: string;
  routineCode: string;
  startedAt: string;
  durationSeconds: number;
  totalValidSets: number;
  totalVolumeKg: number;
  prCount: number;
  reactions: Record<ReactionType, number>;
  myReactions: ReactionType[];
}

interface RpcLeaderboardRow {
  rank_pos: number;
  user_id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  homeric_title: string;
  primary_score: number;
  secondary_label: string;
  sessions_count: number;
  valid_sets_count: number;
  pr_count: number;
  progression_pct: number;
  streak_weeks: number;
}

function buildOfflineLeaderboard(
  period: PeriodFilter,
  league: LeagueType,
  profile: Profile | null,
  localUserId: string | null
): LeaderboardEntry[] {
  const sessions = getLocalSessionsForChronicle(localUserId);
  const cutoffMs =
    period === 'week'
      ? Date.now() - 7 * 86_400_000
      : period === 'month'
        ? Date.now() - 30 * 86_400_000
        : 0;

  const filtered = sessions.filter(
    (s) => !s.isRecoveryShield && new Date(s.startedAt).getTime() >= cutoffMs
  );

  const sessionsCount = filtered.length;
  const validSetsCount = filtered.reduce((acc, s) => acc + s.totalValidSets, 0);
  const prCount = filtered.reduce((acc, s) => acc + s.prCount, 0);

  const primaryScore =
    league === 'consistency'
      ? sessionsCount
      : league === 'valid_sets_volume'
        ? validSetsCount
        : league === 'pr_hunter'
          ? prCount
          : 0;

  const secondaryLabel =
    league === 'consistency'
      ? `${sessionsCount} sessões`
      : league === 'valid_sets_volume'
        ? `${validSetsCount} séries válidas`
        : league === 'pr_hunter'
          ? `${prCount} recordes`
          : 'Modo local';

  return [
    {
      rankPos: 1,
      userId: localUserId ?? 'local-offline-athlete',
      username: profile?.username ?? 'atleta.local',
      displayName: profile?.displayName ?? 'Atleta AGÔN',
      avatarUrl: profile?.avatarUrl ?? null,
      homericTitle: profile?.homericTitle ?? 'Viajante do Egeu',
      primaryScore,
      secondaryLabel,
      sessionsCount,
      validSetsCount,
      prCount,
      progressionPct: 0,
      streakWeeks: 0,
    },
  ];
}

export async function fetchAgoraLeaderboard(
  period: PeriodFilter,
  league: LeagueType,
  profile: Profile | null,
  localUserId: string | null
): Promise<{ entries: LeaderboardEntry[]; isOffline: boolean }> {
  const online = await isDeviceOnline();
  if (!online || !isSupabaseConfigured() || !localUserId) {
    return {
      entries: buildOfflineLeaderboard(period, league, profile, localUserId),
      isOffline: true,
    };
  }

  const { data, error } = await supabase.rpc('get_agora_leaderboard', {
    p_period: period,
    p_league: league,
  });

  if (error || !Array.isArray(data)) {
    return {
      entries: buildOfflineLeaderboard(period, league, profile, localUserId),
      isOffline: true,
    };
  }

  const entries: LeaderboardEntry[] = (data as RpcLeaderboardRow[]).map(
    (row) => ({
      rankPos: Number(row.rank_pos ?? 1),
      userId: row.user_id,
      username: row.username,
      displayName: row.display_name,
      avatarUrl: row.avatar_url,
      homericTitle: row.homeric_title,
      primaryScore: Number(row.primary_score ?? 0),
      secondaryLabel: row.secondary_label ?? '',
      sessionsCount: Number(row.sessions_count ?? 0),
      validSetsCount: Number(row.valid_sets_count ?? 0),
      prCount: Number(row.pr_count ?? 0),
      progressionPct: Number(row.progression_pct ?? 0),
      streakWeeks: Number(row.streak_weeks ?? 0),
    })
  );

  return { entries, isOffline: false };
}

interface RawFeedSession {
  id: string;
  user_id: string;
  routine_name_snapshot: string;
  routine_code_snapshot: string;
  started_at: string;
  duration_seconds: number;
  total_valid_sets: number;
  total_volume_kg: number;
  pr_count: number;
  profiles?: {
    display_name: string;
    username: string;
    homeric_title: string;
  } | null;
  social_reactions?: Array<{
    user_id: string;
    reaction_type: ReactionType;
  }>;
}

interface RawChallengeRow {
  id: string;
  title: string;
  description: string;
  metric_type: 'sessions' | 'valid_sets' | 'prs' | 'streak';
  target_value: number;
  starts_at: string;
  ends_at: string;
}

export async function fetchAgoraFeedAndChallenges(
  currentUserId: string | null,
  fallbackProfile: Profile | null
): Promise<{
  feed: FeedSessionItem[];
  activeChallenge: GroupChallengeItem | null;
  isOffline: boolean;
}> {
  const online = await isDeviceOnline();
  if (!online || !isSupabaseConfigured() || !currentUserId) {
    const localSessions = getLocalSessionsForChronicle(currentUserId).slice(
      0,
      10
    );
    return {
      feed: localSessions.map((s) => ({
        id: s.id,
        userId: s.userId,
        displayName: fallbackProfile?.displayName ?? 'Atleta AGÔN',
        username: fallbackProfile?.username ?? 'atleta.local',
        homericTitle: fallbackProfile?.homericTitle ?? 'Viajante do Egeu',
        routineName: s.routineNameSnapshot,
        routineCode: s.routineCodeSnapshot,
        startedAt: s.startedAt,
        durationSeconds: s.durationSeconds,
        totalValidSets: s.totalValidSets,
        totalVolumeKg: s.totalVolumeKg,
        prCount: s.prCount,
        reactions: { torch: 0, laurel: 0, shield: 0 },
        myReactions: [],
      })),
      activeChallenge: null,
      isOffline: true,
    };
  }

  const [sessionsRes, challengeRes] = await Promise.all([
    supabase
      .from('workout_sessions')
      .select(
        'id, user_id, routine_name_snapshot, routine_code_snapshot, started_at, duration_seconds, total_valid_sets, total_volume_kg, pr_count, profiles(display_name, username, homeric_title), social_reactions(user_id, reaction_type)'
      )
      .not('ended_at', 'is', null)
      .eq('is_recovery_shield', false)
      .order('started_at', { ascending: false })
      .limit(20),
    supabase
      .from('group_challenges')
      .select('id, title, description, metric_type, target_value, starts_at, ends_at')
      .eq('is_active', true)
      .gte('ends_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle<RawChallengeRow>(),
  ]);

  const feed: FeedSessionItem[] = (
    (sessionsRes.data ?? []) as unknown as RawFeedSession[]
  ).map((row) => {
    const counts: Record<ReactionType, number> = {
      torch: 0,
      laurel: 0,
      shield: 0,
    };
    const mine: ReactionType[] = [];
    for (const r of row.social_reactions ?? []) {
      if (r.reaction_type in counts) {
        counts[r.reaction_type] += 1;
      }
      if (r.user_id === currentUserId) {
        mine.push(r.reaction_type);
      }
    }

    return {
      id: row.id,
      userId: row.user_id,
      displayName: row.profiles?.display_name ?? 'Atleta',
      username: row.profiles?.username ?? 'atleta',
      homericTitle: row.profiles?.homeric_title ?? 'Viajante do Egeu',
      routineName: row.routine_name_snapshot,
      routineCode: row.routine_code_snapshot,
      startedAt: row.started_at,
      durationSeconds: row.duration_seconds,
      totalValidSets: row.total_valid_sets,
      totalVolumeKg: Number(row.total_volume_kg ?? 0),
      prCount: row.pr_count,
      reactions: counts,
      myReactions: mine,
    };
  });

  const activeChallenge: GroupChallengeItem | null = challengeRes.data
    ? {
        id: challengeRes.data.id,
        title: challengeRes.data.title,
        description: challengeRes.data.description,
        metricType: challengeRes.data.metric_type,
        targetValue: Number(challengeRes.data.target_value),
        startsAt: challengeRes.data.starts_at,
        endsAt: challengeRes.data.ends_at,
      }
    : null;

  return { feed, activeChallenge, isOffline: false };
}

export async function toggleSessionReaction(
  sessionId: string,
  userId: string,
  reactionType: ReactionType,
  currentlyActive: boolean
): Promise<void> {
  const online = await isDeviceOnline();
  if (!online || !isSupabaseConfigured()) {
    if (!currentlyActive) {
      const id = generateUuid();
      enqueueSyncMutation('social_reactions', 'upsert', id, {
        id,
        session_id: sessionId,
        user_id: userId,
        reaction_type: reactionType,
      });
    }
    return;
  }

  if (currentlyActive) {
    await supabase
      .from('social_reactions')
      .delete()
      .eq('session_id', sessionId)
      .eq('user_id', userId)
      .eq('reaction_type', reactionType);
  } else {
    await supabase.from('social_reactions').upsert(
      {
        id: generateUuid(),
        session_id: sessionId,
        user_id: userId,
        reaction_type: reactionType,
      },
      { onConflict: 'session_id,user_id,reaction_type' }
    );
  }
}

export function subscribeAgoraRealtime(onChange: () => void): () => void {
  if (!isSupabaseConfigured()) return () => {};

  const channel = supabase
    .channel('agora-live-updates')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'workout_sessions' },
      () => onChange()
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'social_reactions' },
      () => onChange()
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}
