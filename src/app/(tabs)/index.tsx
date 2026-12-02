import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Flame, Play, Shield, SlidersHorizontal } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AgonText,
  getCardInnerRadius,
  HalftoneOverlay,
  SurfaceCard,
  TactileButton,
} from '@/components/ui';
import { odysseyAssets } from '@/theme/assets';
import { useTheme } from '@/theme/ThemeProvider';
import { opticalOffsets, radii, spacing } from '@/theme/tokens';

const WEEK_STAMPS = [
  { key: 'SEG', done: true, label: 'A' },
  { key: 'TER', done: true, label: 'B' },
  { key: 'QUI', done: false, label: 'A' },
  { key: 'SEX', done: false, label: 'B' },
] as const;

const ROUTINES_PREVIEW = [
  {
    id: 'routine-a',
    code: 'TREINO A · ANTERIOR',
    days: 'Segunda e Quinta',
    exercises: 10,
    sets: 23,
    focus: 'Deltoide lateral, Peitoral, Bíceps, Quadríceps',
  },
  {
    id: 'routine-b',
    code: 'TREINO B · POSTERIOR',
    days: 'Terça e Sexta',
    exercises: 11,
    sets: 25,
    focus: 'Deltoide posterior, Dorsal, Tríceps, Cadeia Posterior',
  },
] as const;

export default function TreinoScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const heroInnerRadius = getCardInnerRadius(radii.xl, spacing.lg);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg.canvas }}
      contentContainerStyle={[
        styles.container,
        { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + 112 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View>
          <AgonText variant="eyebrow" tone="secondary">
            OFENSIVA SEMANAL · AGÔN
          </AgonText>
          <AgonText variant="display" opticalAlign>
            Treino
          </AgonText>
        </View>
        <View
          style={[
            styles.shieldPill,
            { backgroundColor: theme.bg.surfaceSubtle, borderColor: theme.border.hairline },
          ]}
        >
          <Shield
            size={14}
            strokeWidth={opticalOffsets.iconStrokeWidth}
            color={theme.brand.cobalt}
          />
          <AgonText variant="mono" tone="primary">
            1
          </AgonText>
        </View>
      </View>

      {/* Chama da Torre Hero (ref_02) */}
      <SurfaceCard padding={0} radius={radii.xl} style={styles.heroCard}>
        <Image
          source={odysseyAssets.torchTower}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
        />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.overlay.scrim }]} />
        <HalftoneOverlay opacity={0.05} />
        <View style={styles.heroContent}>
          <View style={styles.heroTopRow}>
            <View
              style={[
                styles.torchBadge,
                {
                  backgroundColor: 'rgba(10, 13, 20, 0.72)',
                  borderColor: 'rgba(243, 239, 230, 0.18)',
                },
              ]}
            >
              <Flame
                size={14}
                strokeWidth={opticalOffsets.iconStrokeWidth}
                color={theme.accent.torch}
              />
              <AgonText variant="eyebrow" tone="onDarkScrim">
                A CHAMA ARDE · 6 SEMANAS
              </AgonText>
            </View>
            <AgonText variant="mono" tone="onDarkScrim">
              2/4
            </AgonText>
          </View>

          <View style={styles.heroBottom}>
            <AgonText variant="eyebrow" tone="onDarkScrim">
              QUINTA-FEIRA · 0–1 RIR
            </AgonText>
            <AgonText variant="title" tone="onDarkScrim" opticalAlign>
              Treino A — Anterior
            </AgonText>
            <AgonText variant="caption" tone="onDarkScrim" style={styles.heroSub}>
              10 exercícios · Modo Placas (+0,5) & kg · Descanso 105s–180s
            </AgonText>

            <View style={styles.stampsRow}>
              {WEEK_STAMPS.map((stamp) => (
                <View
                  key={stamp.key}
                  style={[
                    styles.stampCell,
                    {
                      borderRadius: heroInnerRadius,
                      backgroundColor: stamp.done
                        ? 'rgba(52, 211, 153, 0.22)'
                        : 'rgba(243, 239, 230, 0.12)',
                      borderColor: stamp.done
                        ? 'rgba(52, 211, 153, 0.55)'
                        : 'rgba(243, 239, 230, 0.20)',
                    },
                  ]}
                >
                  <AgonText variant="eyebrow" tone="onDarkScrim">
                    {stamp.key}
                  </AgonText>
                  <AgonText variant="mono" tone="onDarkScrim">
                    {stamp.label}
                  </AgonText>
                </View>
              ))}
            </View>

            <TactileButton
              variant="primary"
              label="Iniciar Treino A"
              borderRadius={heroInnerRadius}
              opticalOffsetX={opticalOffsets.playIconX}
              leftIcon={
                <Play
                  size={17}
                  strokeWidth={opticalOffsets.iconStrokeWidth}
                  color={theme.ink.onCobalt}
                  fill={theme.ink.onCobalt}
                />
              }
              onPress={() => {
                // Active workout logger wired in Sprint 3
              }}
              style={styles.startBtn}
            />
          </View>
        </View>
      </SurfaceCard>

      <View style={styles.sectionHeader}>
        <AgonText variant="eyebrow" tone="secondary">
          MINHAS ROTINAS · ANTERIOR / POSTERIOR 4X
        </AgonText>
        <SlidersHorizontal
          size={16}
          strokeWidth={opticalOffsets.iconStrokeWidth}
          color={theme.ink.secondary}
        />
      </View>

      <View style={styles.routineList}>
        {ROUTINES_PREVIEW.map((routine) => (
          <SurfaceCard key={routine.id} radius={radii.xl} padding={spacing.lg}>
            <View style={styles.routineTop}>
              <AgonText variant="eyebrow" tone="cobalt">
                {routine.code}
              </AgonText>
              <AgonText variant="caption" tone="secondary">
                {routine.days}
              </AgonText>
            </View>
            <AgonText variant="body" tone="secondary" style={styles.routineFocus}>
              {routine.focus}
            </AgonText>
            <View style={[styles.routineFooter, { borderTopColor: theme.border.hairline }]}>
              <AgonText variant="mono" tone="primary">
                {routine.exercises} exercícios
              </AgonText>
              <AgonText variant="mono" tone="secondary">
                {routine.sets} séries válidas
              </AgonText>
            </View>
          </SurfaceCard>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    gap: spacing.xl,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  shieldPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1,
    minHeight: 36,
  },
  heroCard: {
    minHeight: 310,
  },
  heroContent: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'space-between',
    gap: spacing.xl,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  torchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  heroBottom: {
    gap: spacing.sm,
  },
  heroSub: {
    opacity: 0.9,
  },
  stampsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  stampCell: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    gap: 2,
  },
  startBtn: {
    marginTop: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: -spacing.md,
  },
  routineList: {
    gap: spacing.md,
  },
  routineTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  routineFocus: {
    marginBottom: spacing.md,
  },
  routineFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: spacing.md,
    borderTopWidth: 1,
  },
});
