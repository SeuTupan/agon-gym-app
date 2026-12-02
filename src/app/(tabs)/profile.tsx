import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Moon, ShieldCheck, Sun } from 'lucide-react-native';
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

export default function ProfileScreen() {
  const { isDark, mode, setMode, theme } = useTheme();
  const insets = useSafeAreaInsets();
  const innerRadius = getCardInnerRadius(radii.xl, spacing.lg);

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
          ATLETA, MEDIDAS & PREFERÊNCIAS
        </AgonText>
        <AgonText variant="display" opticalAlign>
          Perfil
        </AgonText>
      </View>

      <SurfaceCard padding={0} radius={radii.xl} style={styles.bannerCard}>
        <Image
          source={odysseyAssets.hopliteSea}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
        />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.overlay.scrim }]} />
        <HalftoneOverlay opacity={0.05} />
        <View style={styles.bannerContent}>
          <View style={styles.rolePill}>
            <ShieldCheck
              size={14}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={theme.ink.onDarkScrim}
            />
            <AgonText variant="eyebrow" tone="onDarkScrim">
              GUARDA DA TORRE · ADMIN
            </AgonText>
          </View>
          <AgonText variant="title" tone="onDarkScrim" opticalAlign>
            Atleta AGÔN
          </AgonText>
          <AgonText variant="caption" tone="onDarkScrim">
            Sessão local · sincronize sua conta
          </AgonText>
        </View>
      </SurfaceCard>

      <SurfaceCard radius={radii.xl} padding={spacing.lg} style={styles.themeCard}>
        <AgonText variant="eyebrow" tone="secondary">
          ESTÉTICA DUAL-THEME · ODISSEIA
        </AgonText>
        <AgonText variant="section">
          Tema ativo: {theme.label}
        </AgonText>
        <AgonText variant="caption" tone="secondary">
          Alternância instantânea entre papel travertino diurno e vigília OLED noturna.
        </AgonText>

        <View style={styles.themeButtonsRow}>
          <TactileButton
            variant={mode === 'light' ? 'primary' : 'secondary'}
            label="Mármore & Egeu"
            borderRadius={innerRadius}
            haptic="selection"
            leftIcon={
              <Sun
                size={16}
                strokeWidth={opticalOffsets.iconStrokeWidth}
                color={mode === 'light' ? theme.ink.onCobalt : theme.ink.primary}
              />
            }
            onPress={() => setMode('light')}
            style={styles.flexBtn}
          />
          <TactileButton
            variant={mode === 'dark' ? 'primary' : 'secondary'}
            label="Vigília na Torre"
            borderRadius={innerRadius}
            haptic="selection"
            leftIcon={
              <Moon
                size={16}
                strokeWidth={opticalOffsets.iconStrokeWidth}
                color={mode === 'dark' ? theme.ink.onCobalt : theme.ink.primary}
              />
            }
            onPress={() => setMode('dark')}
            style={styles.flexBtn}
          />
        </View>
      </SurfaceCard>

      <SurfaceCard variant="subtle" radius={radii.lg} padding={spacing.lg} style={styles.metaCard}>
        <View style={styles.metaRow}>
          <AgonText variant="caption" tone="secondary">
            Versão nativa
          </AgonText>
          <AgonText variant="mono" tone="primary">
            AGÔN v1.0.0 ({isDark ? 'DARK' : 'LIGHT'})
          </AgonText>
        </View>
        <View style={styles.metaRow}>
          <AgonText variant="caption" tone="secondary">
            Pacote Android
          </AgonText>
          <AgonText variant="mono" tone="primary">
            com.agon.gym
          </AgonText>
        </View>
      </SurfaceCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    gap: spacing.xl,
  },
  bannerCard: {
    minHeight: 184,
  },
  bannerContent: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'flex-end',
    gap: 4,
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(10, 13, 20, 0.72)',
    marginBottom: spacing.xs,
  },
  themeCard: {
    gap: spacing.sm,
  },
  themeButtonsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  flexBtn: {
    flex: 1,
  },
  metaCard: {
    gap: spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
