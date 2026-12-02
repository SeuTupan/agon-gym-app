import { Activity, Minus, TrendingDown, TrendingUp } from 'lucide-react-native';
import React, { useCallback, useId, useMemo, useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';

import { AgonText, SurfaceCard } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { opticalOffsets, radii, spacing } from '@/theme/tokens';

export interface EvolutionChartPoint {
  label: string;
  value: number;
  isPr?: boolean;
}

export interface EvolutionLineChartProps {
  points: EvolutionChartPoint[];
  unitLabel: string;
  emptyMessage?: string;
}

interface Coord {
  x: number;
  y: number;
  point: EvolutionChartPoint;
}

const CHART_HEIGHT = 172;
const PAD_TOP = 16;
const PAD_BOTTOM = 18;
const PAD_LEFT = 10;
const PAD_RIGHT = 10;

function formatNumber(value: number): string {
  if (Number.isInteger(value)) return String(value);
  return value.toFixed(1).replace('.', ',');
}

/**
 * Smooth cubic Bezier path with clamped horizontal tangents so the curve
 * stays editorial and never overshoots extrema.
 */
function buildSmoothLinePath(coords: Coord[]): string {
  if (coords.length === 0) return '';
  if (coords.length === 1) {
    return `M ${coords[0].x} ${coords[0].y}`;
  }

  let d = `M ${coords[0].x.toFixed(2)} ${coords[0].y.toFixed(2)}`;
  for (let i = 0; i < coords.length - 1; i += 1) {
    const p0 = coords[i];
    const p1 = coords[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX.toFixed(2)} ${p0.y.toFixed(2)}, ${midX.toFixed(2)} ${p1.y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
}

export function EvolutionLineChart({
  points,
  unitLabel,
  emptyMessage = 'Registre mais sessões para acompanhar sua evolução neste exercício.',
}: EvolutionLineChartProps) {
  const { theme } = useTheme();
  const gradientId = useId().replace(/:/g, '');
  const [chartWidth, setChartWidth] = useState(0);

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const nextWidth = Math.floor(event.nativeEvent.layout.width);
    if (nextWidth > 0) {
      setChartWidth((prev) => (prev === nextWidth ? prev : nextWidth));
    }
  }, []);

  const summary = useMemo(() => {
    if (points.length === 0) return null;
    const first = points[0];
    const latest = points[points.length - 1];
    const delta = latest.value - first.value;
    const roundedDelta = Math.round(delta * 10) / 10;
    return {
      latestValue: latest.value,
      latestLabel: latest.label,
      delta: roundedDelta,
      hasDelta: points.length >= 2,
    };
  }, [points]);

  const geometry = useMemo(() => {
    if (points.length === 0 || chartWidth <= 0) return null;

    const values = points.map((p) => p.value);
    const rawMin = Math.min(...values);
    const rawMax = Math.max(...values);
    const span = rawMax - rawMin;

    // Add breathing room vertically so flat series sit cleanly in the middle
    const paddingValue = span === 0 ? Math.max(Math.abs(rawMax) * 0.12, 5) : span * 0.16;
    const minVal = Math.max(0, rawMin - paddingValue);
    const maxVal = rawMax + paddingValue;
    const range = Math.max(maxVal - minVal, 1);

    const innerWidth = Math.max(chartWidth - PAD_LEFT - PAD_RIGHT, 1);
    const innerHeight = CHART_HEIGHT - PAD_TOP - PAD_BOTTOM;
    const baselineY = PAD_TOP + innerHeight;

    const coords: Coord[] = points.map((point, index) => {
      const ratioX = points.length === 1 ? 0.5 : index / (points.length - 1);
      const ratioY = (point.value - minVal) / range;
      return {
        x: PAD_LEFT + ratioX * innerWidth,
        y: baselineY - ratioY * innerHeight,
        point,
      };
    });

    const linePath = buildSmoothLinePath(coords);
    const areaPath =
      coords.length >= 2
        ? `${linePath} L ${coords[coords.length - 1].x.toFixed(2)} ${baselineY.toFixed(2)} L ${coords[0].x.toFixed(2)} ${baselineY.toFixed(2)} Z`
        : '';

    const gridYs = [PAD_TOP, PAD_TOP + innerHeight / 2, baselineY];
    const gridLabels = [maxVal, (maxVal + minVal) / 2, minVal].map((v) =>
      formatNumber(Math.round(v * 10) / 10)
    );

    return {
      coords,
      linePath,
      areaPath,
      gridYs,
      gridLabels,
    };
  }, [chartWidth, points]);

  const xAxisLabels = useMemo(() => {
    if (points.length === 0) return [];
    if (points.length === 1) return [points[0].label];
    if (points.length === 2) return [points[0].label, points[1].label];
    const midIdx = Math.floor((points.length - 1) / 2);
    return [points[0].label, points[midIdx].label, points[points.length - 1].label];
  }, [points]);

  if (points.length === 0 || !summary) {
    return (
      <SurfaceCard padding={spacing.lg} radius={radii.xl}>
        <View style={styles.emptyWrap}>
          <View
            style={[
              styles.emptyIconCircle,
              {
                backgroundColor: theme.bg.surfaceSubtle,
                borderColor: theme.border.hairline,
              },
            ]}
          >
            <Activity
              size={20}
              color={theme.ink.muted}
              strokeWidth={opticalOffsets.iconStrokeWidth}
            />
          </View>
          <AgonText variant="section" style={styles.emptyTitle}>
            Sem registros ainda
          </AgonText>
          <AgonText variant="caption" tone="muted" style={styles.emptySubtitle}>
            {emptyMessage}
          </AgonText>
        </View>
      </SurfaceCard>
    );
  }

  const deltaTone =
    summary.delta > 0 ? 'laurel' : summary.delta < 0 ? 'torch' : 'cobalt';
  const deltaBg =
    summary.delta > 0
      ? theme.bg.laurelTint
      : summary.delta < 0
        ? theme.bg.torchTint
        : theme.bg.cobaltTint;
  const deltaIconColor =
    summary.delta > 0
      ? theme.accent.laurel
      : summary.delta < 0
        ? theme.accent.torch
        : theme.brand.cobalt;
  const deltaPrefix = summary.delta > 0 ? '+' : '';

  return (
    <SurfaceCard padding={spacing.lg} radius={radii.xl}>
      <View style={styles.headerRow}>
        <View>
          <AgonText variant="eyebrow" tone="muted">
            ÚLTIMO REGISTRO · {summary.latestLabel}
          </AgonText>
          <View style={styles.valueRow}>
            <AgonText variant="numeric" tone="primary" tabular>
              {formatNumber(summary.latestValue)}
            </AgonText>
            <AgonText variant="caption" tone="muted" style={styles.unitText}>
              {unitLabel}
            </AgonText>
          </View>
        </View>

        {summary.hasDelta ? (
          <View style={[styles.deltaPill, { backgroundColor: deltaBg }]}>
            {summary.delta > 0 ? (
              <TrendingUp
                size={14}
                color={deltaIconColor}
                strokeWidth={opticalOffsets.iconStrokeWidth}
              />
            ) : summary.delta < 0 ? (
              <TrendingDown
                size={14}
                color={deltaIconColor}
                strokeWidth={opticalOffsets.iconStrokeWidth}
              />
            ) : (
              <Minus
                size={14}
                color={deltaIconColor}
                strokeWidth={opticalOffsets.iconStrokeWidth}
              />
            )}
            <AgonText variant="mono" tone={deltaTone} tabular style={styles.deltaText}>
              {deltaPrefix}
              {formatNumber(summary.delta)} {unitLabel}
            </AgonText>
          </View>
        ) : null}
      </View>

      <View style={styles.chartContainer} onLayout={handleLayout}>
        {geometry && chartWidth > 0 ? (
          <>
            <Svg width={chartWidth} height={CHART_HEIGHT}>
              <Defs>
                <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0%" stopColor={theme.brand.cobalt} stopOpacity="0.24" />
                  <Stop offset="100%" stopColor={theme.brand.cobalt} stopOpacity="0.0" />
                </LinearGradient>
              </Defs>

              {geometry.gridYs.map((y, idx) => (
                <Line
                  key={`grid-${idx}`}
                  x1={PAD_LEFT}
                  y1={y}
                  x2={chartWidth - PAD_RIGHT}
                  y2={y}
                  stroke={theme.border.hairline}
                  strokeWidth={1}
                  strokeDasharray={idx === 2 ? undefined : '3 4'}
                />
              ))}

              {geometry.areaPath ? (
                <Path d={geometry.areaPath} fill={`url(#${gradientId})`} />
              ) : null}

              {geometry.coords.length >= 2 ? (
                <Path
                  d={geometry.linePath}
                  fill="none"
                  stroke={theme.brand.cobalt}
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null}

              {geometry.coords.map((coord, idx) =>
                coord.point.isPr ? (
                  <React.Fragment key={`pt-${idx}`}>
                    <Circle
                      cx={coord.x}
                      cy={coord.y}
                      r={8.5}
                      fill={theme.accent.torch}
                      fillOpacity={0.2}
                    />
                    <Circle
                      cx={coord.x}
                      cy={coord.y}
                      r={4.75}
                      fill={theme.accent.torch}
                      stroke={theme.bg.surface}
                      strokeWidth={2}
                    />
                  </React.Fragment>
                ) : (
                  <Circle
                    key={`pt-${idx}`}
                    cx={coord.x}
                    cy={coord.y}
                    r={3.5}
                    fill={theme.bg.surface}
                    stroke={theme.brand.cobalt}
                    strokeWidth={2}
                  />
                )
              )}
            </Svg>

            <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.yAxisOverlay]}>
              {geometry.gridLabels.map((label, idx) => (
                <AgonText
                  key={`ylabel-${idx}`}
                  variant="mono"
                  tone="muted"
                  tabular
                  style={styles.yAxisText}
                >
                  {label}
                </AgonText>
              ))}
            </View>
          </>
        ) : (
          <View style={styles.chartPlaceholder} />
        )}
      </View>

      <View style={styles.xAxisRow}>
        {xAxisLabels.map((label, idx) => (
          <AgonText
            key={`x-${idx}-${label}`}
            variant="mono"
            tone="muted"
            tabular
            style={styles.xAxisText}
          >
            {label}
          </AgonText>
        ))}
      </View>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 4,
  },
  unitText: {
    fontSize: 13,
  },
  deltaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  deltaText: {
    fontSize: 12,
    lineHeight: 16,
  },
  chartContainer: {
    height: CHART_HEIGHT,
    position: 'relative',
  },
  chartPlaceholder: {
    height: CHART_HEIGHT,
  },
  yAxisOverlay: {
    justifyContent: 'space-between',
    paddingTop: PAD_TOP - 8,
    paddingBottom: PAD_BOTTOM - 6,
    paddingLeft: PAD_LEFT,
  },
  yAxisText: {
    fontSize: 10,
    lineHeight: 12,
    opacity: 0.72,
  },
  xAxisRow: {
    marginTop: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PAD_LEFT,
  },
  xAxisText: {
    fontSize: 11,
    lineHeight: 14,
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  emptyIconCircle: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emptyTitle: {
    textAlign: 'center',
    marginBottom: 4,
  },
  emptySubtitle: {
    textAlign: 'center',
    maxWidth: 260,
  },
});
