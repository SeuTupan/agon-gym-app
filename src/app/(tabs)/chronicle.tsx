import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AgonText, HalftoneOverlay, SurfaceCard } from '@/components/ui';
import { odysseyAssets } from '@/theme/assets';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/tokens';

const METRIC_CARDS = [
  { label: 'SÉRIES VÁLIDAS / SEM', value: '48', sub: 'Alvo 0–1 RIR' },
  { label: 'CONSTÂNCIA 30D', value: '94%', sub: '15 de 16 sessões' },
  { label: 'RECORDES NO MÊS', value: '7', sub: 'Placas & e1RM' },
] as const;

export default function ChronicleScreen() {
  const { isDark, theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg.canvas }}>
      <Image
        source={odysseyAssets.coastalLithograph}
        style={[StyleSheet.absoluteFill, { opacity: isDark ? 0.08 : 0.14 }]}
        contentFit="cover"
      />
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + 112 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View>
          <AgonText variant="eyebrow" tone="secondary">
            JORNADA, FREQUÊNCIA & PROGRESSO
          </AgonText>
          <AgonText variant="display" opticalAlign>
            Crônica
          </AgonText>
        </View>

        <SurfaceCard padding={0} radius={radii.xl} style={styles.journeyCard}>
          <Image
            source={odysseyAssets.monumentPath}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
          />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.overlay.scrim }]} />
          <HalftoneOverlay opacity={0.05} />
          <View style={styles.journeyContent}>
            <AgonText variant="eyebrow" tone="onDarkScrim">
              MAPA DE CONSTÂNCIA
            </AgonText>
            <AgonText variant="title" tone="onDarkScrim" opticalAlign>
              A Estrada até a Torre
            </AgonText>
            <AgonText variant="caption" tone="onDarkScrim">
              Heatmap anual, evolução de e1RM/placas e mapa anatômico de volume semanal.
            </AgonText>
          </View>
        </SurfaceCard>

        <View style={styles.metricsGrid}>
          {METRIC_CARDS.map((card) => (
            <SurfaceCard key={card.label} radius={radii.lg} padding={spacing.md} style={styles.metricTile}>
              <AgonText variant="eyebrow" tone="secondary">
                {card.label}
              </AgonText>
              <AgonText variant="numeric" tone="cobalt" style={styles.metricValue}>
                {card.value}
              </AgonText>
              <AgonText variant="caption" tone="secondary">
                {card.sub}
              </AgonText>
            </SurfaceCard>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    gap: spacing.xl,
  },
  journeyCard: {
    minHeight: 192,
  },
  journeyContent: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'flex-end',
    gap: spacing.xs,
  },
  metricsGrid: {
    gap: spacing.md,
  },
  metricTile: {
    gap: 4,
  },
  metricValue: {
    marginTop: 2,
  },
});
