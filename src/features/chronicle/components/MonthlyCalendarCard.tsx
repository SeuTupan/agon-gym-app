import * as Haptics from 'expo-haptics';
import { ChevronLeft, ChevronRight, Shield } from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AgonText, SurfaceCard } from '@/components/ui';
import type { WorkoutSession } from '@/domain/types';
import { useTheme } from '@/theme/ThemeProvider';
import { opticalOffsets, radii, spacing } from '@/theme/tokens';

export interface MonthlyCalendarCardProps {
  sessions: WorkoutSession[];
  onSelectSession: (sessionId: string) => void;
}

const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const;

const WEEKDAYS_PT = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'] as const;

interface CalendarDayCell {
  key: string;
  dayNumber: number | null;
  isToday: boolean;
  session: WorkoutSession | null;
}

export function MonthlyCalendarCard({
  sessions,
  onSelectSession,
}: MonthlyCalendarCardProps) {
  const { theme } = useTheme();

  const today = useMemo(() => {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth(),
      day: now.getDate(),
    };
  }, []);

  const [viewYear, setViewYear] = useState(today.year);
  const [viewMonth, setViewMonth] = useState(today.month);

  const handlePrevMonth = useCallback(() => {
    void Haptics.selectionAsync();
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }, [viewMonth]);

  const handleNextMonth = useCallback(() => {
    void Haptics.selectionAsync();
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }, [viewMonth]);

  const { cells, monthSessionCount } = useMemo(() => {
    const sessionByDay = new Map<number, WorkoutSession>();

    for (const session of sessions) {
      const parsed = new Date(session.startedAt);
      if (Number.isNaN(parsed.getTime())) continue;
      if (parsed.getFullYear() !== viewYear || parsed.getMonth() !== viewMonth) continue;

      const day = parsed.getDate();
      const existing = sessionByDay.get(day);
      // Prefer an actual workout over a recovery shield if both exist on the same day
      if (!existing || (existing.isRecoveryShield && !session.isRecoveryShield)) {
        sessionByDay.set(day, session);
      }
    }

    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const leadingEmpty = (firstDayOfMonth.getDay() + 6) % 7; // Mon=0..Sun=6
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const built: CalendarDayCell[] = [];
    for (let i = 0; i < leadingEmpty; i += 1) {
      built.push({
        key: `empty-start-${i}`,
        dayNumber: null,
        isToday: false,
        session: null,
      });
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      built.push({
        key: `${viewYear}-${viewMonth}-${day}`,
        dayNumber: day,
        isToday:
          viewYear === today.year && viewMonth === today.month && day === today.day,
        session: sessionByDay.get(day) ?? null,
      });
    }

    const remainder = built.length % 7;
    if (remainder > 0) {
      for (let i = 0; i < 7 - remainder; i += 1) {
        built.push({
          key: `empty-end-${i}`,
          dayNumber: null,
          isToday: false,
          session: null,
        });
      }
    }

    return {
      cells: built,
      monthSessionCount: sessionByDay.size,
    };
  }, [sessions, today.day, today.month, today.year, viewMonth, viewYear]);

  const handlePressDay = useCallback(
    (session: WorkoutSession) => {
      void Haptics.selectionAsync();
      onSelectSession(session.id);
    },
    [onSelectSession]
  );

  const weeks = useMemo(() => {
    const rows: CalendarDayCell[][] = [];
    for (let i = 0; i < cells.length; i += 7) {
      rows.push(cells.slice(i, i + 7));
    }
    return rows;
  }, [cells]);

  return (
    <SurfaceCard padding={spacing.lg} radius={radii.xl}>
      <View style={styles.header}>
        <View>
          <AgonText variant="eyebrow" tone="muted">
            CALENDÁRIO MENSAL
          </AgonText>
          <AgonText variant="title" opticalAlign style={styles.monthTitle}>
            {MONTH_NAMES_PT[viewMonth]} {viewYear}
          </AgonText>
        </View>

        <View style={styles.switcher}>
          <Pressable
            onPress={handlePrevMonth}
            accessibilityRole="button"
            accessibilityLabel="Mês anterior"
            hitSlop={6}
            style={({ pressed }) => [
              styles.navButton,
              {
                backgroundColor: theme.bg.surfaceSubtle,
                borderColor: theme.border.hairline,
                opacity: pressed ? 0.72 : 1,
              },
            ]}
          >
            <ChevronLeft
              size={18}
              color={theme.ink.primary}
              strokeWidth={opticalOffsets.iconStrokeWidth}
            />
          </Pressable>

          <Pressable
            onPress={handleNextMonth}
            accessibilityRole="button"
            accessibilityLabel="Próximo mês"
            hitSlop={6}
            style={({ pressed }) => [
              styles.navButton,
              {
                backgroundColor: theme.bg.surfaceSubtle,
                borderColor: theme.border.hairline,
                opacity: pressed ? 0.72 : 1,
              },
            ]}
          >
            <ChevronRight
              size={18}
              color={theme.ink.primary}
              strokeWidth={opticalOffsets.iconStrokeWidth}
            />
          </Pressable>
        </View>
      </View>

      <View style={styles.weekdayRow}>
        {WEEKDAYS_PT.map((day) => (
          <View key={day} style={styles.weekdayCell}>
            <AgonText variant="eyebrow" tone="muted" style={styles.weekdayLabel}>
              {day}
            </AgonText>
          </View>
        ))}
      </View>

      <View style={styles.grid}>
        {weeks.map((week, rowIdx) => (
          <View key={`row-${rowIdx}`} style={styles.weekRow}>
            {week.map((cell) => {
              if (cell.dayNumber === null) {
                return <View key={cell.key} style={styles.dayCell} />;
              }

              const session = cell.session;
              const code = (session?.routineCodeSnapshot || 'A').trim().toUpperCase();
              const isRoutineB = !session?.isRecoveryShield && code.startsWith('B');
              const isShield = Boolean(session?.isRecoveryShield);
              const badgeLabel = code.slice(0, 1) || 'A';

              if (!session) {
                return (
                  <View key={cell.key} style={styles.dayCell}>
                    <View
                      style={[
                        styles.dayNumberWrap,
                        cell.isToday && {
                          borderWidth: 1,
                          borderColor: theme.border.cobalt,
                          backgroundColor: theme.bg.cobaltTint,
                        },
                      ]}
                    >
                      <AgonText
                        variant="mono"
                        tone={cell.isToday ? 'cobalt' : 'muted'}
                        tabular
                        style={styles.dayNumberText}
                      >
                        {cell.dayNumber}
                      </AgonText>
                    </View>
                  </View>
                );
              }

              return (
                <Pressable
                  key={cell.key}
                  onPress={() => handlePressDay(session)}
                  accessibilityRole="button"
                  accessibilityLabel={`Dia ${cell.dayNumber}, ${
                    isShield ? 'Escudo de recuperação' : `Treino ${badgeLabel}`
                  }`}
                  style={({ pressed }) => [
                    styles.dayCell,
                    { opacity: pressed ? 0.78 : 1 },
                  ]}
                >
                  <AgonText
                    variant="mono"
                    tone={cell.isToday ? 'cobalt' : 'secondary'}
                    tabular
                    style={styles.trainedDayNumber}
                  >
                    {cell.dayNumber}
                  </AgonText>

                  <View
                    style={[
                      styles.badge,
                      isShield
                        ? {
                            backgroundColor: theme.bg.cobaltTint,
                            borderWidth: 1,
                            borderColor: theme.border.cobalt,
                          }
                        : isRoutineB
                          ? { backgroundColor: theme.accent.laurel }
                          : { backgroundColor: theme.brand.cobalt },
                    ]}
                  >
                    {isShield ? (
                      <Shield
                        size={13}
                        color={theme.brand.cobalt}
                        strokeWidth={opticalOffsets.iconStrokeWidth}
                      />
                    ) : (
                      <AgonText
                        variant="mono"
                        tone={isRoutineB ? 'onLaurel' : 'onCobalt'}
                        style={styles.badgeText}
                      >
                        {badgeLabel}
                      </AgonText>
                    )}

                    {session.prCount > 0 ? (
                      <View
                        style={[
                          styles.prPip,
                          {
                            backgroundColor: theme.accent.torch,
                            borderColor: theme.bg.surface,
                          },
                        ]}
                      />
                    ) : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <View style={[styles.footer, { borderTopColor: theme.border.hairline }]}>
        <View style={styles.legendGroup}>
          <View style={styles.legendItem}>
            <View style={[styles.legendBadge, { backgroundColor: theme.brand.cobalt }]}>
              <AgonText variant="mono" tone="onCobalt" style={styles.legendBadgeText}>
                A
              </AgonText>
            </View>
            <AgonText variant="caption" tone="muted" style={styles.legendLabel}>
              Treino A
            </AgonText>
          </View>

          <View style={styles.legendItem}>
            <View style={[styles.legendBadge, { backgroundColor: theme.accent.laurel }]}>
              <AgonText variant="mono" tone="onLaurel" style={styles.legendBadgeText}>
                B
              </AgonText>
            </View>
            <AgonText variant="caption" tone="muted" style={styles.legendLabel}>
              Treino B
            </AgonText>
          </View>

          <View style={styles.legendItem}>
            <View
              style={[
                styles.legendBadge,
                {
                  backgroundColor: theme.bg.cobaltTint,
                  borderWidth: 1,
                  borderColor: theme.border.cobalt,
                },
              ]}
            >
              <Shield
                size={10}
                color={theme.brand.cobalt}
                strokeWidth={opticalOffsets.iconStrokeWidth}
              />
            </View>
            <AgonText variant="caption" tone="muted" style={styles.legendLabel}>
              Escudo
            </AgonText>
          </View>
        </View>

        <AgonText variant="mono" tone="secondary" tabular style={styles.monthCount}>
          {monthSessionCount} {monthSessionCount === 1 ? 'sessão' : 'sessões'}
        </AgonText>
      </View>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  monthTitle: {
    marginTop: 2,
  },
  switcher: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  navButton: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: spacing.xs,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
  },
  weekdayLabel: {
    fontSize: 10,
    letterSpacing: 0.8,
  },
  grid: {
    gap: 6,
  },
  weekRow: {
    flexDirection: 'row',
  },
  dayCell: {
    flex: 1,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  dayNumberWrap: {
    width: 28,
    height: 28,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNumberText: {
    fontSize: 12,
    lineHeight: 16,
  },
  trainedDayNumber: {
    fontSize: 10,
    lineHeight: 12,
  },
  badge: {
    width: 26,
    height: 26,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badgeText: {
    fontSize: 12,
    lineHeight: 14,
  },
  prPip: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  footer: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  legendGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendBadge: {
    width: 18,
    height: 18,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legendBadgeText: {
    fontSize: 10,
    lineHeight: 12,
  },
  legendLabel: {
    fontSize: 11,
    lineHeight: 14,
  },
  monthCount: {
    fontSize: 12,
    lineHeight: 16,
  },
});
