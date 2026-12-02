import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Award,
  Flame,
  Shield,
  Target,
  Trophy,
  WifiOff,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AgonText, SurfaceCard } from '@/components/ui';
import type { LeagueType, PeriodFilter, ReactionType } from '@/domain/types';
import {
  fetchAgoraFeedAndChallenges,
  fetchAgoraLeaderboard,
  subscribeAgoraRealtime,
  toggleSessionReaction,
} from '@/features/agora/agoraApi';
import { ClassicalPodium } from '@/features/agora/components/ClassicalPodium';
import { useAuthStore } from '@/features/auth/authStore';
import { odysseyAssets } from '@/theme/assets';
import { useTheme } from '@/theme/ThemeProvider';
import { opticalOffsets, radii, spacing } from '@/theme/tokens';

const PERIODS: Array<{ id: PeriodFilter; label: string }> = [
  { id: 'week', label: 'Semanal' },
  { id: 'month', label: 'Mensal' },
  { id: 'all', label: 'Geral' },
];

const LEAGUES: Array<{ id: LeagueType; label: string; shortLabel: string; desc: string }> = [
  {
    id: 'consistency',
    label: 'Consistência',
    shortLabel: 'Constância',
    desc: 'Frequência real e semanas com a Chama acesa.',
  },
  {
    id: 'progression_pct',
    label: 'Progressão %',
    shortLabel: 'Progr. %',
    desc: 'Evolução percentual de força (iniciantes e veteranos iguais).',
  },
  {
    id: 'valid_sets_volume',
    label: 'Séries Válidas',
    shortLabel: 'Séries',
    desc: 'Volume efetivo em 0–1 RIR (aquecimentos excluídos).',
  },
  {
    id: 'pr_hunter',
    label: 'Recordes',
    shortLabel: 'PRs',
    desc: 'Quantidade de marcos pessoais quebrados no período.',
  },
];

const REACTIONS: Array<{
  type: ReactionType;
  label: string;
  Icon: typeof Flame;
}> = [
  { type: 'torch', label: 'Tocha', Icon: Flame },
  { type: 'laurel', label: 'Louro', Icon: Award },
  { type: 'shield', label: 'Escudo', Icon: Shield },
];

function formatRelativeTime(iso: string): string {
  const diffMin = Math.max(
    1,
    Math.floor((Date.now() - new Date(iso).getTime()) / 60_000)
  );
  if (diffMin < 60) return `há ${diffMin} min`;
  const hours = Math.floor(diffMin / 60);
  if (hours < 24) return `há ${hours}h`;
  const days = Math.floor(hours / 24);
  return `há ${days}d`;
}

export default function AgoraScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const userId = useAuthStore((s) => s.userId);
  const profile = useAuthStore((s) => s.profile);

  const [period, setPeriod] = useState<PeriodFilter>('week');
  const [league, setLeague] = useState<LeagueType>('consistency');

  const { data: boardData } = useQuery({
    queryKey: ['agora-leaderboard', period, league, userId ?? 'local'],
    queryFn: () => fetchAgoraLeaderboard(period, league, profile, userId),
  });

  const { data: feedData } = useQuery({
    queryKey: ['agora-feed', userId ?? 'local'],
    queryFn: () => fetchAgoraFeedAndChallenges(userId, profile),
  });

  useEffect(() => {
    if (!userId) return;
    return subscribeAgoraRealtime(() => {
      void qc.invalidateQueries({ queryKey: ['agora-leaderboard'] });
      void qc.invalidateQueries({ queryKey: ['agora-feed'] });
    });
  }, [userId, qc]);

  const activeLeagueMeta =
    LEAGUES.find((l) => l.id === league) ?? LEAGUES[0];
  const entries = boardData?.entries ?? [];
  const feed = feedData?.feed ?? [];
  const activeChallenge = feedData?.activeChallenge ?? null;
  const isOffline = boardData?.isOffline ?? false;

  const handleToggleReaction = async (
    sessionId: string,
    type: ReactionType,
    currentlyActive: boolean
  ) => {
    if (!userId) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await toggleSessionReaction(sessionId, userId, type, currentlyActive);
    await qc.invalidateQueries({ queryKey: ['agora-feed'] });
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg.canvas }}
      contentContainerStyle={[
        styles.container,
        {
          paddingTop: insets.top + spacing.lg,
          paddingBottom: insets.bottom + spacing.xxl,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View>
          <AgonText variant="eyebrow" tone="secondary">
            COMPETIÇÃO JUSTA ENTRE AMIGOS
          </AgonText>
          <AgonText variant="display" opticalAlign>
            Ágora
          </AgonText>
        </View>
        {isOffline ? (
          <View
            style={[
              styles.offlinePill,
              {
                backgroundColor: theme.bg.surfaceSubtle,
                borderColor: theme.border.hairline,
              },
            ]}
          >
            <WifiOff
              size={13}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={theme.ink.secondary}
            />
            <AgonText variant="caption" tone="secondary">
              Offline
            </AgonText>
          </View>
        ) : null}
      </View>

      {/* Split Editorial Crest (Unobstructed Knight + Doric Column Art + Solid Ink Panel) */}
      <SurfaceCard padding={0} radius={radii.xl} style={styles.crestCard}>
        <View style={styles.crestArtWindow}>
          <Image
            source={odysseyAssets.mountedColumn}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            contentPosition={{ top: '44%', left: '50%' }}
          />
          <LinearGradient
            colors={['rgba(14, 23, 41, 0.04)', 'rgba(14, 23, 41, 0.25)', theme.bg.heroPanel]}
            locations={[0, 0.58, 1]}
            style={StyleSheet.absoluteFill}
          />
        </View>
        <View style={[styles.crestContent, { backgroundColor: theme.bg.heroPanel }]}>
          <AgonText variant="eyebrow" style={styles.heroEyebrow}>
            LIGA ATIVA · {activeLeagueMeta.label.toUpperCase()}
          </AgonText>
          <AgonText variant="title" tone="onDarkScrim" opticalAlign>
            4 Ligas Sem Viés de Carga Absoluta
          </AgonText>
          <AgonText variant="caption" style={styles.heroSub}>
            {activeLeagueMeta.desc}
          </AgonText>
        </View>
      </SurfaceCard>

      {/* Active Admin Group Challenge */}
      {activeChallenge ? (
        <SurfaceCard
          radius={radii.xl}
          padding={spacing.md}
          style={[
            styles.challengeCard,
            {
              backgroundColor: theme.bg.torchTint,
              borderColor: theme.accent.torch,
            },
          ]}
        >
          <View style={styles.challengeRow}>
            <Target
              size={18}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={theme.accent.torch}
            />
            <View style={styles.flex}>
              <AgonText variant="eyebrow" tone="torch">
                DESAFIO DO GRUPO
              </AgonText>
              <AgonText variant="bodyStrong" tone="primary">
                {activeChallenge.title}
              </AgonText>
              <AgonText variant="caption" tone="secondary">
                {activeChallenge.description}
              </AgonText>
            </View>
          </View>
        </SurfaceCard>
      ) : null}

      {/* Period Filter */}
      <View
        style={[
          styles.periodBar,
          {
            backgroundColor: theme.bg.surfaceSubtle,
            borderColor: theme.border.hairline,
          },
        ]}
      >
        {PERIODS.map((p) => {
          const active = p.id === period;
          return (
            <Pressable
              key={p.id}
              onPress={() => {
                void Haptics.selectionAsync();
                setPeriod(p.id);
              }}
              style={[
                styles.periodBtn,
                {
                  backgroundColor: active
                    ? theme.brand.cobalt
                    : 'transparent',
                },
              ]}
            >
              <AgonText
                variant="caption"
                tone={active ? 'onCobalt' : 'secondary'}
              >
                {p.label}
              </AgonText>
            </Pressable>
          );
        })}
      </View>

      {/* 4 Fair League Chips — Clean Single-Row Bar (Full Podium Visible Above Dock!) */}
      <View style={styles.leagueRow}>
        {LEAGUES.map((item) => {
          const active = item.id === league;
          return (
            <Pressable
              key={item.id}
              onPress={() => {
                void Haptics.selectionAsync();
                setLeague(item.id);
              }}
              style={[
                styles.leagueTile,
                {
                  backgroundColor: active
                    ? theme.brand.cobalt
                    : theme.bg.surface,
                  borderColor: active
                    ? theme.brand.cobalt
                    : theme.border.hairline,
                },
              ]}
            >
              <AgonText
                variant="caption"
                tone={active ? 'onCobalt' : 'secondary'}
                numberOfLines={1}
              >
                {item.shortLabel}
              </AgonText>
            </Pressable>
          );
        })}
      </View>

      {/* Classical Podium */}
      <ClassicalPodium entries={entries} currentUserId={userId} />

      {/* Full Leaderboard Table */}
      <SurfaceCard radius={radii.xl} padding={spacing.lg} style={styles.listCard}>
        <AgonText variant="eyebrow" tone="secondary">
          CLASSIFICAÇÃO COMPLETA
        </AgonText>
        {entries.length === 0 ? (
          <AgonText variant="caption" tone="secondary">
            Nenhum treino registrado neste período ainda.
          </AgonText>
        ) : (
          entries.map((row) => {
            const isMe = row.userId === userId;
            return (
              <View
                key={row.userId}
                style={[
                  styles.rankRow,
                  {
                    borderTopColor: theme.border.hairline,
                    backgroundColor: isMe
                      ? theme.bg.cobaltTint
                      : 'transparent',
                  },
                ]}
              >
                <AgonText
                  variant="mono"
                  tone={row.rankPos <= 3 ? 'cobalt' : 'secondary'}
                  style={styles.rankNum}
                >
                  #{row.rankPos}
                </AgonText>
                <View style={styles.flex}>
                  <AgonText variant="bodyStrong" tone="primary">
                    {row.displayName} {isMe ? '(Você)' : ''}
                  </AgonText>
                  <AgonText variant="caption" tone="secondary">
                    {row.homericTitle} · {row.sessionsCount} sessões ·{' '}
                    {row.prCount} PRs
                  </AgonText>
                </View>
                <AgonText variant="mono" tone="primary">
                  {row.secondaryLabel || String(row.primaryScore)}
                </AgonText>
              </View>
            );
          })
        )}
      </SurfaceCard>

      {/* Realtime Group Activity Feed */}
      <View style={styles.feedSection}>
        <AgonText variant="eyebrow" tone="secondary">
          FEED REALTIME DA ARENA
        </AgonText>

        {feed.length === 0 ? (
          <SurfaceCard radius={radii.xl} padding={spacing.lg}>
            <AgonText variant="body" tone="secondary">
              Conclua seu primeiro treino para iluminar o feed do grupo.
            </AgonText>
          </SurfaceCard>
        ) : (
          feed.map((item) => (
            <SurfaceCard
              key={item.id}
              radius={radii.xl}
              padding={spacing.lg}
              style={styles.feedCard}
            >
              <View style={styles.feedTopRow}>
                <View style={styles.flex}>
                  <AgonText variant="bodyStrong" tone="primary">
                    {item.displayName}
                  </AgonText>
                  <AgonText variant="caption" tone="secondary">
                    {item.routineName} · {formatRelativeTime(item.startedAt)}
                  </AgonText>
                </View>
                {item.prCount > 0 ? (
                  <View
                    style={[
                      styles.prBadge,
                      {
                        backgroundColor: theme.bg.torchTint,
                        borderColor: theme.accent.torch,
                      },
                    ]}
                  >
                    <Trophy
                      size={12}
                      strokeWidth={opticalOffsets.iconStrokeWidth}
                      color={theme.accent.torch}
                    />
                    <AgonText variant="mono" tone="primary">
                      {item.prCount} PR
                    </AgonText>
                  </View>
                ) : null}
              </View>

              <View style={styles.feedStatsRow}>
                <AgonText variant="mono" tone="cobalt">
                  {item.totalValidSets} séries válidas
                </AgonText>
                <AgonText variant="mono" tone="secondary">
                  {Math.round(item.totalVolumeKg).toLocaleString('pt-BR')} kg
                  est.
                </AgonText>
                <AgonText variant="mono" tone="secondary">
                  {Math.max(1, Math.round(item.durationSeconds / 60))} min
                </AgonText>
              </View>

              {/* Tactile Reactions */}
              <View style={styles.reactionsRow}>
                {REACTIONS.map(({ type, label, Icon }) => {
                  const active = item.myReactions.includes(type);
                  const count = item.reactions[type];
                  return (
                    <Pressable
                      key={type}
                      disabled={!userId}
                      onPress={() => {
                        void handleToggleReaction(item.id, type, active);
                      }}
                      style={[
                        styles.reactionPill,
                        {
                          backgroundColor: active
                            ? theme.bg.cobaltTint
                            : theme.bg.surfaceSubtle,
                          borderColor: active
                            ? theme.brand.cobalt
                            : theme.border.hairline,
                        },
                      ]}
                    >
                      <Icon
                        size={14}
                        strokeWidth={opticalOffsets.iconStrokeWidth}
                        color={
                          active
                            ? type === 'torch'
                              ? theme.accent.torch
                              : theme.brand.cobalt
                            : theme.ink.secondary
                        }
                      />
                      <AgonText
                        variant="caption"
                        tone={active ? 'primary' : 'secondary'}
                      >
                        {label}
                      </AgonText>
                      {count > 0 ? (
                        <AgonText variant="mono" tone="primary">
                          {count}
                        </AgonText>
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </SurfaceCard>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  flex: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  offlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  crestCard: {
    overflow: 'hidden',
  },
  crestArtWindow: {
    height: 142,
  },
  crestContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.lg,
    gap: 4,
  },
  heroEyebrow: {
    color: 'rgba(245, 242, 235, 0.68)',
  },
  heroSub: {
    color: 'rgba(245, 242, 235, 0.78)',
  },
  challengeCard: {
    borderWidth: 1,
  },
  challengeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  periodBar: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: 4,
  },
  periodBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  leagueRow: {
    flexDirection: 'row',
    gap: 6,
  },
  leagueTile: {
    flex: 1,
    minHeight: 38,
    paddingHorizontal: 6,
    borderRadius: radii.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listCard: {
    gap: spacing.sm,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderRadius: radii.sm,
  },
  rankNum: {
    width: 34,
  },
  feedSection: {
    gap: spacing.md,
  },
  feedCard: {
    gap: spacing.sm,
  },
  feedTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  prBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  feedStatsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  reactionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: 4,
  },
  reactionPill: {
    flex: 1,
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
});
