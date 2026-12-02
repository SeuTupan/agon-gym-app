import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
  CloudCheck,
  CloudOff,
  Download,
  LogIn,
  LogOut,
  Moon,
  RefreshCw,
  Ruler,
  ShieldCheck,
  Sun,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AgonText,
  getCardInnerRadius,
  HalftoneOverlay,
  SurfaceCard,
  TactileButton,
  UpdateBanner,
} from '@/components/ui';
import { useAuthStore } from '@/features/auth/authStore';
import {
  type ApkUpdateCheckResult,
  checkGithubApkUpdate,
  downloadAndInstallApk,
  getCurrentAppVersion,
} from '@/services/apkUpdater';
import {
  checkAndFetchOtaUpdate,
  reloadToApplyOta,
} from '@/services/otaUpdater';
import { odysseyAssets } from '@/theme/assets';
import { useTheme } from '@/theme/ThemeProvider';
import { opticalOffsets, radii, spacing } from '@/theme/tokens';

export default function ProfileScreen() {
  const { isDark, mode, setMode, theme } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const status = useAuthStore((s) => s.status);
  const email = useAuthStore((s) => s.email);
  const profile = useAuthStore((s) => s.profile);
  const syncStatus = useAuthStore((s) => s.syncStatus);
  const pendingSyncCount = useAuthStore((s) => s.pendingSyncCount);
  const lastSyncedAt = useAuthStore((s) => s.lastSyncedAt);
  const syncNow = useAuthStore((s) => s.syncNow);
  const signOut = useAuthStore((s) => s.signOut);

  const innerRadius = getCardInnerRadius(radii.xl, spacing.lg);
  const isAdmin = profile?.role === 'admin';
  const isAuthenticated = status === 'authenticated';
  const currentVersion = getCurrentAppVersion();

  const [checkingUpdates, setCheckingUpdates] = useState(false);
  const [otaReady, setOtaReady] = useState(false);
  const [apkUpdate, setApkUpdate] = useState<ApkUpdateCheckResult | null>(null);
  const [updateMsg, setUpdateMsg] = useState<string | null>(null);
  const [downloadPct, setDownloadPct] = useState<number | null>(null);

  const handleCheckUpdates = async () => {
    setCheckingUpdates(true);
    setUpdateMsg(null);
    try {
      const [otaRes, apkRes] = await Promise.all([
        checkAndFetchOtaUpdate(),
        checkGithubApkUpdate(),
      ]);
      setOtaReady(otaRes.downloaded);
      setApkUpdate(apkRes.hasUpdate ? apkRes : null);
      if (otaRes.downloaded) {
        setUpdateMsg('Atualização OTA pronta para aplicar.');
      } else if (apkRes.hasUpdate) {
        setUpdateMsg(`Nova versão nativa ${apkRes.latestVersion} disponível.`);
      } else {
        setUpdateMsg(`AGÔN v${currentVersion} já está atualizado.`);
      }
    } finally {
      setCheckingUpdates(false);
    }
  };

  const handleInstallApk = async () => {
    if (!apkUpdate?.apkDownloadUrl) return;
    setDownloadPct(0);
    const res = await downloadAndInstallApk(
      apkUpdate.apkDownloadUrl,
      apkUpdate.apkName ?? 'agon-update.apk',
      (pct) => setDownloadPct(pct)
    );
    setDownloadPct(null);
    if (!res.ok) {
      Alert.alert(
        'Erro ao atualizar',
        res.error ?? 'Não foi possível abrir o instalador.'
      );
    }
  };

  const formattedSyncTime = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Nunca';

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg.canvas }}
      contentContainerStyle={[
        styles.container,
        {
          paddingTop: insets.top + spacing.lg,
          paddingBottom: insets.bottom + 112,
        },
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
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: theme.overlay.scrim },
          ]}
        />
        <HalftoneOverlay opacity={0.05} />
        <View style={styles.bannerContent}>
          <View style={styles.rolePill}>
            <ShieldCheck
              size={14}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={theme.ink.onDarkScrim}
            />
            <AgonText variant="eyebrow" tone="onDarkScrim">
              {(profile?.homericTitle ?? 'VIAJANTE DO EGEU').toUpperCase()} ·{' '}
              {isAdmin ? 'ADMIN' : 'ATLETA'}
            </AgonText>
          </View>
          <AgonText variant="title" tone="onDarkScrim" opticalAlign>
            {profile?.displayName ?? 'Atleta AGÔN'}
          </AgonText>
          <AgonText variant="caption" tone="onDarkScrim">
            {isAuthenticated
              ? `${email ?? ''} · @${profile?.username ?? 'atleta'}`
              : 'Modo Local Offline · dados salvos no dispositivo'}
          </AgonText>
        </View>
      </SurfaceCard>

      {/* Measurements & Admin Shortcuts */}
      <SurfaceCard radius={radii.xl} padding={spacing.lg} style={styles.themeCard}>
        <AgonText variant="eyebrow" tone="secondary">
          EVOLUÇÃO CORPORAL & GESTÃO
        </AgonText>
        <TactileButton
          variant="secondary"
          label="Medidas Corporais & Fotos Privadas"
          borderRadius={innerRadius}
          leftIcon={
            <Ruler
              size={16}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={theme.brand.cobalt}
            />
          }
          onPress={() => router.push('/measurements')}
        />
        {isAdmin ? (
          <TactileButton
            variant="primary"
            label="Abrir Painel do Admin"
            borderRadius={innerRadius}
            leftIcon={
              <ShieldCheck
                size={16}
                strokeWidth={opticalOffsets.iconStrokeWidth}
                color={theme.ink.onCobalt}
              />
            }
            onPress={() => router.push('/admin')}
          />
        ) : null}
      </SurfaceCard>

      {/* Offline-First Sync Card */}
      <SurfaceCard radius={radii.xl} padding={spacing.lg} style={styles.themeCard}>
        <View style={styles.syncHeader}>
          <AgonText variant="eyebrow" tone="secondary">
            SINCRONIZAÇÃO OFFLINE-FIRST
          </AgonText>
          {syncStatus === 'synced' ? (
            <CloudCheck
              size={16}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={theme.accent.laurel}
            />
          ) : (
            <CloudOff
              size={16}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={theme.ink.secondary}
            />
          )}
        </View>

        <View style={styles.metaRow}>
          <AgonText variant="caption" tone="secondary">
            Estado da fila
          </AgonText>
          <AgonText variant="mono" tone="primary">
            {syncStatus === 'syncing'
              ? 'SINCRONIZANDO...'
              : pendingSyncCount > 0
                ? `${pendingSyncCount} PENDENTES`
                : isAuthenticated
                  ? 'EM DIA'
                  : 'MODO LOCAL'}
          </AgonText>
        </View>

        <View style={styles.metaRow}>
          <AgonText variant="caption" tone="secondary">
            Última sincronização
          </AgonText>
          <AgonText variant="mono" tone="secondary">
            {formattedSyncTime}
          </AgonText>
        </View>

        {isAuthenticated ? (
          <View style={styles.themeButtonsRow}>
            <TactileButton
              variant="secondary"
              label={
                syncStatus === 'syncing' ? 'Sincronizando...' : 'Sincronizar'
              }
              disabled={syncStatus === 'syncing'}
              borderRadius={innerRadius}
              leftIcon={
                <RefreshCw
                  size={16}
                  strokeWidth={opticalOffsets.iconStrokeWidth}
                  color={theme.ink.primary}
                />
              }
              onPress={() => {
                void syncNow();
              }}
              style={styles.flexBtn}
            />
            <TactileButton
              variant="secondary"
              label="Sair"
              borderRadius={innerRadius}
              leftIcon={
                <LogOut
                  size={16}
                  strokeWidth={opticalOffsets.iconStrokeWidth}
                  color={theme.accent.torch}
                />
              }
              onPress={() => {
                void signOut();
              }}
              style={styles.flexBtn}
            />
          </View>
        ) : (
          <TactileButton
            variant="primary"
            label="Entrar ou Usar Código de Convite"
            borderRadius={innerRadius}
            leftIcon={
              <LogIn
                size={16}
                strokeWidth={opticalOffsets.iconStrokeWidth}
                color={theme.ink.onCobalt}
              />
            }
            onPress={() => {
              router.push('/auth');
            }}
            style={{ marginTop: spacing.xs }}
          />
        )}
      </SurfaceCard>

      <SurfaceCard radius={radii.xl} padding={spacing.lg} style={styles.themeCard}>
        <AgonText variant="eyebrow" tone="secondary">
          ESTÉTICA DUAL-THEME · ODISSEIA
        </AgonText>
        <AgonText variant="section">Tema ativo: {theme.label}</AgonText>
        <AgonText variant="caption" tone="secondary">
          Alternância instantânea entre papel travertino diurno e vigília OLED
          noturna.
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
                color={
                  mode === 'light' ? theme.ink.onCobalt : theme.ink.primary
                }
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

      <SurfaceCard
        variant="subtle"
        radius={radii.lg}
        padding={spacing.lg}
        style={styles.metaCard}
      >
        <View style={styles.metaRow}>
          <AgonText variant="caption" tone="secondary">
            Versão nativa
          </AgonText>
          <AgonText variant="mono" tone="primary">
            AGÔN v{currentVersion} ({isDark ? 'DARK' : 'LIGHT'})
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

        {updateMsg ? (
          <AgonText variant="caption" tone="cobalt">
            {updateMsg}
          </AgonText>
        ) : null}

        {otaReady ? (
          <UpdateBanner
            kind="ota"
            onAction={() => {
              void reloadToApplyOta();
            }}
          />
        ) : apkUpdate?.hasUpdate ? (
          <UpdateBanner
            kind="apk"
            versionLabel={apkUpdate.latestVersion}
            downloadingPct={downloadPct}
            onAction={() => {
              void handleInstallApk();
            }}
          />
        ) : null}

        <TactileButton
          variant="secondary"
          label={
            checkingUpdates
              ? 'Verificando OTA e APK...'
              : 'Verificar Atualizações (OTA + APK)'
          }
          disabled={checkingUpdates}
          borderRadius={innerRadius}
          leftIcon={
            <Download
              size={15}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={theme.brand.cobalt}
            />
          }
          onPress={() => {
            void handleCheckUpdates();
          }}
        />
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
  syncHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
