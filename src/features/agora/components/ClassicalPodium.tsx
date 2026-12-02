import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Award, Crown, Medal, UserPlus } from 'lucide-react-native';

import { AgonText, SurfaceCard } from '@/components/ui';
import type { LeaderboardEntry } from '@/features/agora/agoraApi';
import { useTheme } from '@/theme/ThemeProvider';
import { opticalOffsets, radii, spacing } from '@/theme/tokens';

export interface ClassicalPodiumProps {
  entries: LeaderboardEntry[];
  currentUserId: string | null;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return (parts[0]?.slice(0, 2) ?? 'AG').toUpperCase();
  return `${parts[0]?.[0] ?? 'A'}${parts[1]?.[0] ?? 'G'}`.toUpperCase();
}

export function ClassicalPodium({
  entries,
  currentUserId,
}: ClassicalPodiumProps) {
  const { theme } = useTheme();
  const top3 = entries.slice(0, 3);
  if (top3.length === 0) return null;

  const slots: Array<{
    rank: 1 | 2 | 3;
    entry: LeaderboardEntry | undefined;
    pedestalHeight: number;
  }> = [
    { rank: 2, entry: top3[1], pedestalHeight: 68 },
    { rank: 1, entry: top3[0], pedestalHeight: 92 },
    { rank: 3, entry: top3[2], pedestalHeight: 54 },
  ];

  return (
    <SurfaceCard radius={radii.xl} padding={spacing.lg} style={styles.card}>
      <View style={styles.headerRow}>
        <AgonText variant="eyebrow" tone="secondary">
          PÓDIO DA ÁGORA
        </AgonText>
        <Crown
          size={15}
          strokeWidth={opticalOffsets.iconStrokeWidth}
          color={theme.accent.torch}
        />
      </View>

      <View style={styles.podiumRow}>
        {slots.map(({ rank, entry, pedestalHeight }) => {
          if (!entry) {
            return (
              <View key={rank} style={styles.column}>
                <View
                  style={[
                    styles.avatarCircle,
                    styles.dashedSlot,
                    {
                      borderColor: theme.border.strong,
                      backgroundColor: theme.bg.surfaceSubtle,
                    },
                  ]}
                >
                  <UserPlus
                    size={16}
                    strokeWidth={opticalOffsets.iconStrokeWidth}
                    color={theme.ink.muted}
                  />
                </View>
                <AgonText variant="caption" tone="muted" numberOfLines={1}>
                  Vaga aberta
                </AgonText>
                <AgonText variant="caption" tone="muted">
                  Convide
                </AgonText>
                <View
                  style={[
                    styles.pedestal,
                    styles.dashedSlot,
                    {
                      height: pedestalHeight,
                      backgroundColor: theme.bg.surfaceSubtle,
                      borderColor: theme.border.hairline,
                    },
                  ]}
                >
                  <AgonText variant="bodyStrong" tone="muted" tabular>
                    {rank}º
                  </AgonText>
                </View>
              </View>
            );
          }

          const isFirst = rank === 1;
          const isMe = entry.userId === currentUserId;

          return (
            <View key={entry.userId} style={styles.column}>
              <View
                style={[
                  styles.avatarCircle,
                  {
                    backgroundColor: isFirst
                      ? theme.brand.cobalt
                      : theme.bg.surfaceSubtle,
                    borderColor: isFirst
                      ? theme.accent.torch
                      : isMe
                        ? theme.brand.cobalt
                        : theme.border.strong,
                    borderWidth: isFirst ? 2 : 1,
                  },
                ]}
              >
                <AgonText
                  variant="caption"
                  tone={isFirst ? 'onCobalt' : 'primary'}
                >
                  {getInitials(entry.displayName)}
                </AgonText>
              </View>

              <AgonText
                variant="bodyStrong"
                tone="primary"
                numberOfLines={1}
                style={styles.nameText}
              >
                {entry.displayName.split(' ')[0]}
              </AgonText>

              <AgonText
                variant="caption"
                tone={isFirst ? 'cobalt' : 'secondary'}
                tabular
              >
                {entry.secondaryLabel || String(entry.primaryScore)}
              </AgonText>

              <View
                style={[
                  styles.pedestal,
                  {
                    height: pedestalHeight,
                    backgroundColor: isFirst
                      ? theme.brand.cobalt
                      : theme.bg.surfaceSubtle,
                    borderColor: isFirst
                      ? theme.brand.cobalt
                      : theme.border.hairline,
                  },
                ]}
              >
                {isFirst ? (
                  <Award
                    size={18}
                    strokeWidth={opticalOffsets.iconStrokeWidth}
                    color={theme.ink.onCobalt}
                  />
                ) : (
                  <Medal
                    size={16}
                    strokeWidth={opticalOffsets.iconStrokeWidth}
                    color={theme.ink.secondary}
                  />
                )}
                <AgonText
                  variant="numeric"
                  tone={isFirst ? 'onCobalt' : 'primary'}
                >
                  {rank}º
                </AgonText>
              </View>
            </View>
          );
        })}
      </View>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  podiumRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  column: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dashedSlot: {
    borderStyle: 'dashed',
    borderWidth: 1,
  },
  nameText: {
    textAlign: 'center',
  },
  pedestal: {
    width: '100%',
    borderTopLeftRadius: radii.md,
    borderTopRightRadius: radii.md,
    borderBottomLeftRadius: radii.sm,
    borderBottomRightRadius: radii.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    marginTop: 4,
  },
});
