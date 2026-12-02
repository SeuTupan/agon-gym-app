import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Download, RefreshCw } from 'lucide-react-native';

import { AgonText } from '@/components/ui/AgonText';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import { TactileButton } from '@/components/ui/TactileButton';
import { useTheme } from '@/theme/ThemeProvider';
import { concentricRadius, opticalOffsets, radii, spacing } from '@/theme/tokens';

export interface UpdateBannerProps {
  kind: 'ota' | 'apk';
  versionLabel?: string;
  downloadingPct?: number | null;
  onAction: () => void;
}

export function UpdateBanner({
  kind,
  versionLabel,
  downloadingPct = null,
  onAction,
}: UpdateBannerProps) {
  const { theme } = useTheme();
  const isDownloading =
    downloadingPct !== null && downloadingPct >= 0 && downloadingPct < 100;
  const innerRadius = concentricRadius(radii.xl, spacing.md);

  const isOta = kind === 'ota';
  const title = isOta
    ? 'Atualização rápida pronta'
    : `Nova versão ${versionLabel ?? ''} disponível`;
  const subtitle = isOta
    ? 'Reinicie o AGÔN para aplicar as melhorias imediatamente.'
    : 'Baixe e instale o novo APK oficial sem perder seus treinos locais.';

  const ctaLabel = isDownloading
    ? `Baixando ${Math.round(downloadingPct)}%`
    : isOta
      ? 'Reiniciar agora'
      : 'Baixar APK';

  return (
    <SurfaceCard
      radius={radii.xl}
      padding={spacing.md}
      style={[
        styles.card,
        {
          backgroundColor: isOta ? theme.bg.cobaltTint : theme.bg.torchTint,
          borderColor: isOta ? theme.brand.cobalt : theme.accent.torch,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.flex}>
          <AgonText variant="eyebrow" tone={isOta ? 'cobalt' : 'torch'}>
            {isOta ? 'ATUALIZAÇÃO OTA · EAS' : 'NOVA VERSÃO NATIVA · APK'}
          </AgonText>
          <AgonText variant="bodyStrong" tone="primary">
            {title}
          </AgonText>
          <AgonText variant="caption" tone="secondary">
            {subtitle}
          </AgonText>
        </View>
      </View>

      <TactileButton
        variant={isOta ? 'primary' : 'torch'}
        label={ctaLabel}
        disabled={isDownloading}
        borderRadius={innerRadius}
        leftIcon={
          isOta ? (
            <RefreshCw
              size={15}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={theme.ink.onCobalt}
            />
          ) : (
            <Download
              size={15}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={theme.ink.onTorch}
            />
          )
        }
        onPress={onAction}
        style={styles.btn}
      />
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    gap: spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
  btn: {
    minHeight: 44,
  },
});
