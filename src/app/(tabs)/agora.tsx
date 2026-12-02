import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AgonText, HalftoneOverlay, SurfaceCard } from '@/components/ui';
import { odysseyAssets } from '@/theme/assets';
import { useTheme } from '@/theme/ThemeProvider';
import { opticalOffsets, radii, spacing } from '@/theme/tokens';

const LEAGUES = [
  { id: 'consistency', label: 'Consistência' },
  { id: 'progression', label: 'Progressão %' },
  { id: 'volume', label: 'Séries Válidas' },
  { id: 'prs', label: 'Recordes' },
] as const;

type LeagueId = (typeof LEAGUES)[number]['id'];

export default function AgoraScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [league, setLeague] = useState<LeagueId>('consistency');

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg.canvas }}
      contentContainerStyle={[
        styles.container,
        { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + 112 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View>
        <AgonText variant="eyebrow" tone="secondary">
          COMPETIÇÃO JUSTA ENTRE AMIGOS
        </AgonText>
        <AgonText variant="display" opticalAlign>
          Ágora
        </AgonText>
      </View>

      <SurfaceCard padding={0} radius={radii.xl} style={styles.crestCard}>
        <Image
          source={odysseyAssets.mountedColumn}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
        />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.overlay.scrim }]} />
        <HalftoneOverlay opacity={0.05} />
        <View style={styles.crestContent}>
          <AgonText variant="eyebrow" tone="onDarkScrim">
            TEMPORADA ATUAL · SEMANA 49
          </AgonText>
          <AgonText variant="title" tone="onDarkScrim" opticalAlign>
            4 Ligas Sem Viés de Carga Absoluta
          </AgonText>
          <AgonText variant="caption" tone="onDarkScrim">
            Iniciantes e veteranos competem em pé de igualdade por frequência e evolução relativa.
          </AgonText>
        </View>
      </SurfaceCard>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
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
                styles.chip,
                {
                  backgroundColor: active ? theme.brand.cobalt : theme.bg.surface,
                  borderColor: active ? theme.brand.cobalt : theme.border.hairline,
                },
              ]}
            >
              <AgonText variant="caption" tone={active ? 'onCobalt' : 'secondary'}>
                {item.label}
              </AgonText>
            </Pressable>
          );
        })}
      </ScrollView>

      <SurfaceCard radius={radii.xl} padding={spacing.xl} style={styles.emptyCard}>
        <Image
          source={odysseyAssets.ditherKnight}
          style={styles.ditherArt}
          contentFit="contain"
        />
        <AgonText variant="section" style={styles.centered}>
          Ágora pronta para sincronização
        </AgonText>
        <AgonText variant="body" tone="secondary" style={styles.centered}>
          No Sprint 2 conectaremos o código de convite do grupo no Supabase; no Sprint 4 o pódio ao
          vivo e o feed de reações entram aqui.
        </AgonText>
      </SurfaceCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    gap: spacing.xl,
  },
  crestCard: {
    minHeight: 168,
  },
  crestContent: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'flex-end',
    gap: spacing.xs,
  },
  chipsRow: {
    gap: spacing.sm,
  },
  chip: {
    minHeight: opticalOffsets.minTouchTarget,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    gap: spacing.md,
  },
  ditherArt: {
    width: 140,
    height: 140,
    borderRadius: radii.md,
  },
  centered: {
    textAlign: 'center',
  },
});
