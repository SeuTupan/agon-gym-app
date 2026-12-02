import * as Haptics from 'expo-haptics';
import { Flame } from 'lucide-react-native';
import React, { type ComponentRef, useCallback, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AgonText, SurfaceCard } from '@/components/ui';
import type { WorkoutSession } from '@/domain/types';
import { useTheme } from '@/theme/ThemeProvider';
import { opticalOffsets, radii, spacing } from '@/theme/tokens';

export interface ConsistencyHeatmapProps {
  sessions: WorkoutSession[];
  weeks?: number;
}

interface DayAggregate {
  dateKey: string;
  date: Date;
  totalValidSets: number;
  prCount: number;
  sessions: WorkoutSession[];
  isFuture: boolean;
  isToday: boolean;
}

const MONTH_LABELS_PT = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
] as const;

const WEEKDAY_LABELS_PT = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'] as const;

const CELL_SIZE = 13;
const CELL_GAP = 4;
const COLUMN_WIDTH = CELL_SIZE + CELL_GAP;

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(base: Date, days: number): Date {
  const next = new Date(base.getFullYear(), base.getMonth(), base.getDate() + days);
  next.setHours(0, 0, 0, 0);
  return next;
}

function formatDayMonth(date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}`;
}

function withAlpha(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function getIntensityLevel(totalValidSets: number): 0 | 1 | 2 | 3 | 4 {
  if (totalValidSets <= 0) return 0;
  if (totalValidSets <= 6) return 1;
  if (totalValidSets <= 14) return 2;
  if (totalValidSets <= 22) return 3;
  return 4;
}

export function ConsistencyHeatmap({ sessions, weeks = 26 }: ConsistencyHeatmapProps) {
  const { theme } = useTheme();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const didInitialScrollRef = useRef(false);

  const today = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now;
  }, []);

  const todayKey = useMemo(() => toLocalDateKey(today), [today]);

  const { columns, monthHeaders, cellsByKey, totalTrainedDays } = useMemo(() => {
    const sessionMap = new Map<string, WorkoutSession[]>();

    for (const session of sessions) {
      const parsed = new Date(session.startedAt);
      if (Number.isNaN(parsed.getTime())) continue;
      const key = toLocalDateKey(parsed);
      const list = sessionMap.get(key);
      if (list) {
        list.push(session);
      } else {
        sessionMap.set(key, [session]);
      }
    }

    const todayIsoIndex = (today.getDay() + 6) % 7; // Mon=0..Sun=6
    const currentWeekMonday = addDays(today, -todayIsoIndex);
    const clampedWeeks = Math.max(1, weeks);
    const startMonday = addDays(currentWeekMonday, -(clampedWeeks - 1) * 7);

    const builtColumns: DayAggregate[][] = [];
    const builtHeaders: { weekIndex: number; label: string }[] = [];
    const mapByKey = new Map<string, DayAggregate>();
    let trainedDays = 0;
    let lastMonthLabeled = -1;
    let lastLabelCol = -3;

    for (let w = 0; w < clampedWeeks; w += 1) {
      const col: DayAggregate[] = [];
      for (let d = 0; d < 7; d += 1) {
        const cellDate = addDays(startMonday, w * 7 + d);
        const key = toLocalDateKey(cellDate);
        const daySessions = sessionMap.get(key) ?? [];
        const totalValidSets = daySessions.reduce((acc, s) => acc + (s.totalValidSets || 0), 0);
        const prCount = daySessions.reduce((acc, s) => acc + (s.prCount || 0), 0);
        const isFuture = cellDate.getTime() > today.getTime();
        const isToday = key === todayKey;

        if (!isFuture && daySessions.length > 0) {
          trainedDays += 1;
        }

        const cell: DayAggregate = {
          dateKey: key,
          date: cellDate,
          totalValidSets,
          prCount,
          sessions: daySessions,
          isFuture,
          isToday,
        };
        col.push(cell);
        mapByKey.set(key, cell);
      }

      const weekMonth = col[0].date.getMonth();
      if (weekMonth !== lastMonthLabeled && w - lastLabelCol >= 3) {
        builtHeaders.push({ weekIndex: w, label: MONTH_LABELS_PT[weekMonth] });
        lastMonthLabeled = weekMonth;
        lastLabelCol = w;
      }

      builtColumns.push(col);
    }

    return {
      columns: builtColumns,
      monthHeaders: builtHeaders,
      cellsByKey: mapByKey,
      totalTrainedDays: trainedDays,
    };
  }, [sessions, today, todayKey, weeks]);

  const [selectedKey, setSelectedKey] = useState<string>(todayKey);
  const selectedCell = cellsByKey.get(selectedKey) ?? cellsByKey.get(todayKey) ?? null;

  const intensityColors = useMemo(
    () => [
      theme.bg.surfaceSubtle,
      withAlpha(theme.brand.cobalt, 0.25),
      withAlpha(theme.brand.cobalt, 0.5),
      withAlpha(theme.brand.cobalt, 0.75),
      theme.brand.cobalt,
    ],
    [theme.bg.surfaceSubtle, theme.brand.cobalt]
  );

  const handleSelectCell = useCallback((cell: DayAggregate) => {
    if (cell.isFuture) return;
    void Haptics.selectionAsync();
    setSelectedKey(cell.dateKey);
  }, []);

  const handleContentSizeChange = useCallback(() => {
    if (!didInitialScrollRef.current) {
      didInitialScrollRef.current = true;
      scrollRef.current?.scrollToEnd({ animated: false });
    }
  }, []);

  const detailInfo = useMemo(() => {
    if (!selectedCell) return null;
    const dateStr = formatDayMonth(selectedCell.date);
    if (selectedCell.sessions.length === 0) {
      return {
        dateStr,
        isRest: true,
        routineLabel: 'Descanso',
        setsLabel: null,
        prCount: 0,
      };
    }

    const primarySession = selectedCell.sessions[0];
    const routineLabel = primarySession.isRecoveryShield
      ? 'Escudo de Recuperação'
      : primarySession.routineCodeSnapshot
        ? `Treino ${primarySession.routineCodeSnapshot.toUpperCase()}`
        : primarySession.routineNameSnapshot || 'Treino';

    const sets = selectedCell.totalValidSets;
    const setsLabel = `${sets} ${sets === 1 ? 'série válida' : 'séries válidas'}`;

    return {
      dateStr,
      isRest: false,
      routineLabel,
      setsLabel,
      prCount: selectedCell.prCount,
    };
  }, [selectedCell]);

  return (
    <SurfaceCard padding={spacing.lg} radius={radii.xl}>
      <View style={styles.headerRow}>
        <View>
          <AgonText variant="eyebrow" tone="muted">
            CONSTÂNCIA · {weeks} SEMANAS
          </AgonText>
          <AgonText variant="section" style={styles.title}>
            Mapa de Disciplina
          </AgonText>
        </View>
        <View style={[styles.countPill, { backgroundColor: theme.bg.cobaltTint }]}>
          <AgonText variant="mono" tone="cobalt" tabular>
            {totalTrainedDays}
          </AgonText>
          <AgonText variant="caption" tone="cobalt">
            {totalTrainedDays === 1 ? 'dia' : 'dias'}
          </AgonText>
        </View>
      </View>

      <View style={styles.gridRow}>
        <View style={styles.weekdayColumn}>
          <View style={styles.monthSpacer} />
          {WEEKDAY_LABELS_PT.map((label, idx) => (
            <View key={`wd-${idx}`} style={styles.weekdayCell}>
              {idx % 2 === 0 ? (
                <AgonText variant="mono" tone="muted" style={styles.weekdayText}>
                  {label}
                </AgonText>
              ) : null}
            </View>
          ))}
        </View>

        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          onContentSizeChange={handleContentSizeChange}
          contentContainerStyle={styles.scrollContent}
        >
          <View>
            <View style={[styles.monthRow, { width: columns.length * COLUMN_WIDTH }]}>
              {monthHeaders.map((header) => (
                <AgonText
                  key={`${header.label}-${header.weekIndex}`}
                  variant="mono"
                  tone="muted"
                  style={[styles.monthLabel, { left: header.weekIndex * COLUMN_WIDTH }]}
                >
                  {header.label}
                </AgonText>
              ))}
            </View>

            <View style={styles.columnsContainer}>
              {columns.map((weekCol, weekIdx) => (
                <View key={`wk-${weekIdx}`} style={styles.weekColumn}>
                  {weekCol.map((cell) => {
                    const level = cell.isFuture ? 0 : getIntensityLevel(cell.totalValidSets);
                    const hasPr = !cell.isFuture && cell.prCount > 0;
                    const isSelected = selectedKey === cell.dateKey;
                    const cellBg = cell.isFuture ? 'transparent' : intensityColors[level];

                    return (
                      <Pressable
                        key={cell.dateKey}
                        disabled={cell.isFuture}
                        onPress={() => handleSelectCell(cell)}
                        accessibilityRole="button"
                        accessibilityLabel={`${formatDayMonth(cell.date)}, ${cell.totalValidSets} séries válidas`}
                        style={[
                          styles.cell,
                          {
                            backgroundColor: cellBg,
                            borderColor: isSelected
                              ? theme.ink.primary
                              : hasPr
                                ? theme.accent.torch
                                : cell.isFuture
                                  ? theme.border.hairline
                                  : 'transparent',
                            borderWidth: isSelected ? 1.5 : hasPr ? 1.5 : cell.isFuture ? 1 : 0,
                            opacity: cell.isFuture ? 0.35 : 1,
                          },
                        ]}
                      >
                        {hasPr ? (
                          <View
                            style={[
                              styles.prDot,
                              { backgroundColor: theme.accent.torch },
                            ]}
                          />
                        ) : null}
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>

      {detailInfo ? (
        <View
          style={[
            styles.detailStrip,
            {
              backgroundColor: theme.bg.surfaceSubtle,
              borderColor: theme.border.hairline,
            },
          ]}
        >
          <View style={styles.detailLeft}>
            <AgonText variant="mono" tone="primary" tabular style={styles.detailDate}>
              {detailInfo.dateStr}
            </AgonText>
            <AgonText variant="caption" tone="muted">
              ·
            </AgonText>
            {detailInfo.isRest ? (
              <AgonText variant="caption" tone="secondary">
                Descanso
              </AgonText>
            ) : (
              <AgonText variant="caption" tone="primary" numberOfLines={1} style={styles.detailText}>
                {detailInfo.routineLabel} ·{' '}
                <AgonText variant="mono" tone="primary" tabular style={styles.detailMonoInline}>
                  {detailInfo.setsLabel}
                </AgonText>
              </AgonText>
            )}
          </View>

          {!detailInfo.isRest ? (
            <View style={styles.detailPrWrap}>
              {detailInfo.prCount > 0 ? (
                <Flame
                  size={13}
                  color={theme.accent.torch}
                  strokeWidth={opticalOffsets.iconStrokeWidth}
                />
              ) : null}
              <AgonText
                variant="mono"
                tone={detailInfo.prCount > 0 ? 'torch' : 'muted'}
                tabular
                style={styles.detailPrText}
              >
                {detailInfo.prCount} {detailInfo.prCount === 1 ? 'PR' : 'PRs'}
              </AgonText>
            </View>
          ) : null}
        </View>
      ) : null}

      <View style={styles.legendRow}>
        <View style={styles.legendScale}>
          <AgonText variant="caption" tone="muted" style={styles.legendText}>
            Menos
          </AgonText>
          <View style={styles.legendSquares}>
            {[1, 2, 3, 4].map((lvl) => (
              <View
                key={`leg-${lvl}`}
                style={[styles.legendSquare, { backgroundColor: intensityColors[lvl] }]}
              />
            ))}
          </View>
          <AgonText variant="caption" tone="muted" style={styles.legendText}>
            Mais
          </AgonText>
        </View>

        <View style={styles.legendPr}>
          <AgonText variant="caption" tone="muted" style={styles.legendText}>
            ·
          </AgonText>
          <View
            style={[
              styles.legendPrBox,
              {
                backgroundColor: intensityColors[3],
                borderColor: theme.accent.torch,
              },
            ]}
          >
            <View style={[styles.prDotSmall, { backgroundColor: theme.accent.torch }]} />
          </View>
          <AgonText variant="caption" tone="torch" style={styles.legendText}>
            PR
          </AgonText>
        </View>
      </View>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  title: {
    marginTop: 2,
  },
  countPill: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  gridRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  weekdayColumn: {
    width: 18,
    marginRight: spacing.xs,
    gap: CELL_GAP,
  },
  monthSpacer: {
    height: 16,
    marginBottom: 2,
  },
  weekdayCell: {
    height: CELL_SIZE,
    justifyContent: 'center',
  },
  weekdayText: {
    fontSize: 10,
    lineHeight: 12,
  },
  scrollContent: {
    paddingRight: spacing.xs,
  },
  monthRow: {
    height: 16,
    marginBottom: 6,
    position: 'relative',
  },
  monthLabel: {
    position: 'absolute',
    top: 0,
    fontSize: 10,
    lineHeight: 14,
  },
  columnsContainer: {
    flexDirection: 'row',
    gap: CELL_GAP,
  },
  weekColumn: {
    gap: CELL_GAP,
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: 3.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  detailStrip: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  detailLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  detailDate: {
    fontSize: 12,
    lineHeight: 16,
  },
  detailText: {
    flexShrink: 1,
  },
  detailMonoInline: {
    fontSize: 12,
    lineHeight: 16,
  },
  detailPrWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailPrText: {
    fontSize: 12,
    lineHeight: 16,
  },
  legendRow: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  legendScale: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendSquares: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  legendSquare: {
    width: 11,
    height: 11,
    borderRadius: 3,
  },
  legendPr: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendPrBox: {
    width: 11,
    height: 11,
    borderRadius: 3,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prDotSmall: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
  legendText: {
    fontSize: 11,
    lineHeight: 14,
  },
});
