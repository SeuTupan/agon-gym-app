import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ChevronRight,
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
  const { mode, setMode, theme } = useTheme();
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
        setUpdateMsg('Atualização rápida pronta para aplicar.');
      } else if (apkRes.hasUpdate) {
        setUpdateMsg(`Nova versão ${apkRes.latestVersion} disponível.`);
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
          paddingBottom: insets.bottom + spacing.xxl,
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

      {/* Split Editorial Profile Card (Anchored High to Show Sentinel Plumed Helmet!) */}
      <SurfaceCard padding={0} radius={radii.xl} style={styles.bannerCard}>
        <View style={styles.bannerArtWindow}>
          <Image
            source={odysseyAssets.hopliteSea}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            contentPosition={{ top: '6%', left: '50%' }}
          />
          <LinearGradient
            colors={['rgba(14, 23, 41, 0.04)', 'rgba(14, 23, 41, 0.24)', theme.bg.heroPanel]}
            locations={[0, 0.56, 1]}
            style={StyleSheet.absoluteFill}
          />
        </View>
        <View
          style={[
            styles.bannerContent,
            { backgroundColor: theme.bg.heroPanel },
          ]}
        >
          <View style={styles.rolePill}>
            <ShieldCheck
              size={13}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color="#F5F2EB"
            />
            <AgonText variant="eyebrow" tone="onDarkScrim">
              {(profile?.homericTitle ?? 'VIAJANTE DO EGEU').toUpperCase()} ·{' '}
              {isAdmin ? 'ADMIN' : 'ATLETA'}
            </AgonText>
          </View>
          <View style={styles.identityRow}>
            <View style={[styles.monogramSeal, { backgroundColor: theme.brand.cobalt }]}>
              <AgonText variant="bodyStrong" tone="onCobalt">
                {(profile?.displayName ?? 'AA')
                  .split(/\s+/)
                  .map((p) => p[0] ?? '')
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </AgonText>
            </View>
            <View style={styles.flex}>
              <AgonText variant="title" tone="onDarkScrim" opticalAlign>
                {profile?.displayName ?? 'Atleta AGÔN'}
              </AgonText>
              <AgonText variant="caption" style={styles.heroSub}>
                {isAuthenticated
                  ? `${email ?? ''} · @${profile?.username ?? 'atleta'}`
                  : 'Modo Local · salvo neste dispositivo'}
              </AgonText>
            </View>
          </View>
        </View>
      </SurfaceCard>

      {/* Clean Luxury Grouped Menu */}
      <SurfaceCard radius={radii.xl} padding={0}>
        <Pressable
          onPress={() => router.push('/measurements')}
          style={styles.menuRow}
        >
          <View
            style={[
              styles.menuIconWrap,
              { backgroundColor: theme.bg.cobaltTint },
            ]}
          >
            <Ruler
              size={17}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={theme.brand.cobalt}
            />
          </View>
          <View style={styles.flex}>
            <AgonText variant="bodyStrong" tone="primary">
              Medidas Corporais & Fotos
            </AgonText>
            <AgonText variant="caption" tone="secondary">
              Peso, circunferências e galeria privada
            </AgonText>
          </View>
          <ChevronRight
            size={18}
            strokeWidth={opticalOffsets.iconStrokeWidth}
            color={theme.ink.muted}
          />
        </Pressable>

        {isAdmin ? (
          <Pressable
            onPress={() => router.push('/admin')}
            style={[
              styles.menuRow,
              { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.border.hairline },
            ]}
          >
            <View
              style={[
                styles.menuIconWrap,
                { backgroundColor: theme.bg.torchTint },
              ]}
            >
              <ShieldCheck
                size={17}
                strokeWidth={opticalOffsets.iconStrokeWidth}
                color={theme.accent.torch}
              />
            </View>
            <View style={styles.flex}>
              <AgonText variant="bodyStrong" tone="primary">
                Painel do Admin
              </AgonText>
              <AgonText variant="caption" tone="secondary">
                Editar fichas de amigos, convites e desafios
              </AgonText>
            </View>
            <ChevronRight
              size={18}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={theme.ink.muted}
            />
          </Pressable>
        ) : null}
      </SurfaceCard>

      {/* Dual-Theme Segmented Switcher */}
      <SurfaceCard radius={radii.xl} padding={spacing.lg} style={styles.card}>
        <AgonText variant="eyebrow" tone="secondary">
          APARÊNCIA · ODISSEIA
        </AgonText>

        <View
          style={[
            styles.themeSegment,
            { backgroundColor: theme.bg.surfaceSubtle },
          ]}
        >
          <Pressable
            onPress={() => setMode('light')}
            style={[
              styles.themeOption,
              {
                backgroundColor:
                  mode === 'light' ? theme.brand.cobalt : 'transparent',
              },
            ]}
          >
            <Sun
              size={15}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={
                mode === 'light' ? theme.ink.onCobalt : theme.ink.secondary
              }
            />
            <AgonText
              variant="bodyStrong"
              tone={mode === 'light' ? 'onCobalt' : 'secondary'}
            >
              Mármore & Egeu
            </AgonText>
          </Pressable>

          <Pressable
            onPress={() => setMode('dark')}
            style={[
              styles.themeOption,
              {
                backgroundColor:
                  mode === 'dark' ? theme.brand.cobalt : 'transparent',
              },
            ]}
          >
            <Moon
              size={15}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={mode === 'dark' ? theme.ink.onCobalt : theme.ink.secondary}
            />
            <AgonText
              variant="bodyStrong"
              tone={mode === 'dark' ? 'onCobalt' : 'secondary'}
            >
              Vigília na Torre
            </AgonText>
          </Pressable>
        </View>
      </SurfaceCard>

      {/* Account & Sync Card */}
      <SurfaceCard radius={radii.xl} padding={spacing.lg} style={styles.card}>
        <View style={styles.syncHeader}>
          <AgonText variant="eyebrow" tone="secondary">
            CONTA & SINCRONIZAÇÃO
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
            Estado
          </AgonText>
          <AgonText variant="bodyStrong" tone="primary" tabular>
            {syncStatus === 'syncing'
              ? 'Sincronizando...'
              : pendingSyncCount > 0
                ? `${pendingSyncCount} pendentes`
                : isAuthenticated
                  ? `Em dia (${formattedSyncTime})`
                  : 'Modo Local'}
          </AgonText>
        </View>

        {isAuthenticated ? (
          <View style={styles.btnRow}>
            <TactileButton
              variant="secondary"
              label={
                syncStatus === 'syncing' ? 'Sincronizando...' : 'Sincronizar'
              }
              disabled={syncStatus === 'syncing'}
              borderRadius={radii.md}
              leftIcon={
                <RefreshCw
                  size={15}
                  strokeWidth={opticalOffsets.iconStrokeWidth}
                  color={theme.ink.primary}
                />
              }
              onPress={() => {
                void syncNow();
              }}
              style={styles.flex}
            />
            <TactileButton
              variant="secondary"
              label="Sair"
              borderRadius={radii.md}
              leftIcon={
                <LogOut
                  size={15}
                  strokeWidth={opticalOffsets.iconStrokeWidth}
                  color={theme.accent.torch}
                />
              }
              onPress={() => {
                void signOut();
              }}
              style={styles.flex}
            />
          </View>
        ) : (
          <TactileButton
            variant="primary"
            label="Entrar ou Usar Código de Convite"
            borderRadius={radii.md}
            leftIcon={
              <LogIn
                size={16}
                strokeWidth={opticalOffsets.iconStrokeWidth}
                color={theme.ink.onCobalt}
              />
            }
            onPress={() => router.push('/auth')}
          />
        )}
      </SurfaceCard>

      {/* Update Banner (only when available) */}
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

      {/* Discreet Single-Line Version Footer (No Debug Jargon!) */}
      <Pressable
        disabled={checkingUpdates}
        onPress={() => {
          void handleCheckUpdates();
        }}
        style={styles.versionFooter}
      >
        <Download
          size={13}
          strokeWidth={opticalOffsets.iconStrokeWidth}
          color={theme.ink.muted}
        />
        <AgonText variant="caption" tone="muted" tabular>
          {checkingUpdates
            ? 'Verificando atualizações...'
            : updateMsg ?? `Versão ${currentVersion} · Verificar atualizações`}
        </AgonText>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  flex: {
    flex: 1,
  },
  bannerCard: {
    overflow: 'hidden',
  },
  bannerArtWindow: {
    height: 144,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  monogramSeal: {
    width: 42,
    height: 42,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.lg,
    gap: 4,
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    marginBottom: 4,
  },
  heroSub: {
    color: 'rgba(245, 242, 235, 0.78)',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    minHeight: 68,
  },
  menuIconWrap: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    gap: spacing.md,
  },
  themeSegment: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: radii.md,
    gap: 4,
  },
  themeOption: {
    flex: 1,
    minHeight: 44,
    borderRadius: radii.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  syncHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  btnRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  versionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.sm,
  },
});
