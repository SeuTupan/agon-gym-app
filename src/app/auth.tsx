import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
  AlertCircle,
  KeyRound,
  LogIn,
  ShieldCheck,
  WifiOff,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AgonText,
  getCardInnerRadius,
  HalftoneOverlay,
  SurfaceCard,
  TactileButton,
} from '@/components/ui';
import { useAuthStore } from '@/features/auth/authStore';
import { odysseyAssets } from '@/theme/assets';
import { useTheme } from '@/theme/ThemeProvider';
import { fontFamilies, opticalOffsets, radii, spacing } from '@/theme/tokens';

type AuthMode = 'login' | 'signup';

export default function AuthScreen() {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const signInWithEmail = useAuthStore((s) => s.signInWithEmail);
  const signUpWithInvite = useAuthStore((s) => s.signUpWithInvite);
  const enterOfflineMode = useAuthStore((s) => s.enterOfflineMode);

  const [mode, setMode] = useState<AuthMode>('login');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const innerRadius = getCardInnerRadius(radii.xl, spacing.lg);

  const handleSubmit = async () => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res =
        mode === 'login'
          ? await signInWithEmail(email, password)
          : await signUpWithInvite({
              displayName,
              username,
              email,
              password,
              inviteCode,
            });
      if (!res.ok) {
        setErrorMsg(res.error ?? 'Não foi possível concluir a autenticação.');
      } else {
        router.replace('/(tabs)');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleOffline = () => {
    enterOfflineMode();
    router.replace('/(tabs)');
  };

  const inputStyle = [
    styles.input,
    {
      backgroundColor: theme.bg.surfaceSubtle,
      borderColor: theme.border.hairline,
      color: theme.ink.primary,
      borderRadius: innerRadius,
    },
  ];

  return (
    <View style={[styles.root, { backgroundColor: theme.bg.canvas }]}>
      <Image
        source={odysseyAssets.coastalLithograph}
        style={[StyleSheet.absoluteFill, { opacity: isDark ? 0.12 : 0.18 }]}
        contentFit="cover"
      />
      <HalftoneOverlay opacity={0.04} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: insets.top + spacing.xl,
              paddingBottom: insets.bottom + spacing.xxl,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Crest Header */}
          <View style={styles.headerBlock}>
            <View
              style={[
                styles.crestWrap,
                {
                  borderColor: theme.border.strong,
                  backgroundColor: theme.bg.surface,
                },
              ]}
            >
              <Image
                source={odysseyAssets.ditherKnight}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
              />
            </View>
            <AgonText variant="eyebrow" tone="cobalt">
              ARENA FECHADA · ODISSEIA LITOGRÁFICA
            </AgonText>
            <AgonText variant="display" opticalAlign>
              AGÔN
            </AgonText>
            <AgonText variant="caption" tone="secondary" style={styles.subtitle}>
              Força, constância e competição justa entre amigos — 100% funcional
              mesmo em Modo Avião.
            </AgonText>
          </View>

          {/* Main Auth Card */}
          <SurfaceCard radius={radii.xl} padding={spacing.lg} style={styles.card}>
            {/* Segmented Mode Toggle */}
            <View
              style={[
                styles.segmentWrap,
                {
                  backgroundColor: theme.bg.surfaceSubtle,
                  borderColor: theme.border.hairline,
                  borderRadius: innerRadius,
                },
              ]}
            >
              <Pressable
                onPress={() => {
                  setMode('login');
                  setErrorMsg(null);
                }}
                style={[
                  styles.segmentBtn,
                  {
                    borderRadius: Math.max(4, innerRadius - 4),
                    backgroundColor:
                      mode === 'login' ? theme.brand.cobalt : 'transparent',
                  },
                ]}
              >
                <LogIn
                  size={15}
                  strokeWidth={opticalOffsets.iconStrokeWidth}
                  color={
                    mode === 'login' ? theme.ink.onCobalt : theme.ink.secondary
                  }
                />
                <AgonText
                  variant="bodyStrong"
                  tone={mode === 'login' ? 'onCobalt' : 'secondary'}
                >
                  Entrar
                </AgonText>
              </Pressable>

              <Pressable
                onPress={() => {
                  setMode('signup');
                  setErrorMsg(null);
                }}
                style={[
                  styles.segmentBtn,
                  {
                    borderRadius: Math.max(4, innerRadius - 4),
                    backgroundColor:
                      mode === 'signup' ? theme.brand.cobalt : 'transparent',
                  },
                ]}
              >
                <KeyRound
                  size={15}
                  strokeWidth={opticalOffsets.iconStrokeWidth}
                  color={
                    mode === 'signup' ? theme.ink.onCobalt : theme.ink.secondary
                  }
                />
                <AgonText
                  variant="bodyStrong"
                  tone={mode === 'signup' ? 'onCobalt' : 'secondary'}
                >
                  Convite
                </AgonText>
              </Pressable>
            </View>

            {mode === 'signup' ? (
              <>
                <View style={styles.fieldGroup}>
                  <AgonText variant="eyebrow" tone="secondary">
                    CÓDIGO DE CONVITE
                  </AgonText>
                  <TextInput
                    value={inviteCode}
                    onChangeText={setInviteCode}
                    placeholder="AGON-ODISSEIA-2026"
                    placeholderTextColor={theme.ink.muted}
                    autoCapitalize="characters"
                    autoCorrect={false}
                    style={[inputStyle, styles.monoInput]}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <AgonText variant="eyebrow" tone="secondary">
                    NOME DO ATLETA
                  </AgonText>
                  <TextInput
                    value={displayName}
                    onChangeText={setDisplayName}
                    placeholder="Como aparecerá na Ágora"
                    placeholderTextColor={theme.ink.muted}
                    autoCapitalize="words"
                    style={inputStyle}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <AgonText variant="eyebrow" tone="secondary">
                    USUÁRIO (@)
                  </AgonText>
                  <TextInput
                    value={username}
                    onChangeText={setUsername}
                    placeholder="ex: ulisses.forca"
                    placeholderTextColor={theme.ink.muted}
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={[inputStyle, styles.monoInput]}
                  />
                </View>
              </>
            ) : null}

            <View style={styles.fieldGroup}>
              <AgonText variant="eyebrow" tone="secondary">
                E-MAIL
              </AgonText>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="voce@exemplo.com"
                placeholderTextColor={theme.ink.muted}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                style={inputStyle}
              />
            </View>

            <View style={styles.fieldGroup}>
              <AgonText variant="eyebrow" tone="secondary">
                SENHA
              </AgonText>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Mínimo 6 caracteres"
                placeholderTextColor={theme.ink.muted}
                secureTextEntry
                autoCapitalize="none"
                style={inputStyle}
              />
            </View>

            {errorMsg ? (
              <View
                style={[
                  styles.errorBox,
                  {
                    backgroundColor: theme.bg.torchTint,
                    borderColor: theme.accent.torch,
                    borderRadius: innerRadius,
                  },
                ]}
              >
                <AlertCircle
                  size={16}
                  strokeWidth={opticalOffsets.iconStrokeWidth}
                  color={theme.accent.torch}
                />
                <AgonText variant="caption" tone="primary" style={styles.flex}>
                  {errorMsg}
                </AgonText>
              </View>
            ) : null}

            <TactileButton
              variant="primary"
              label={
                submitting
                  ? 'Conectando...'
                  : mode === 'login'
                    ? 'Entrar na Arena'
                    : 'Criar Conta com Convite'
              }
              disabled={submitting}
              borderRadius={innerRadius}
              leftIcon={
                <ShieldCheck
                  size={17}
                  strokeWidth={opticalOffsets.iconStrokeWidth}
                  color={theme.ink.onCobalt}
                />
              }
              onPress={() => {
                void handleSubmit();
              }}
              style={styles.submitBtn}
            />
          </SurfaceCard>

          {/* Offline-First Escape Hatch */}
          <SurfaceCard
            variant="subtle"
            radius={radii.lg}
            padding={spacing.md}
            style={styles.offlineCard}
          >
            <AgonText variant="caption" tone="secondary">
              Sem sinal na academia? Seus 21 exercícios oficiais (Treino A e B)
              já estão gravados no dispositivo.
            </AgonText>
            <TactileButton
              variant="secondary"
              label="Treinar Offline (Modo Local)"
              borderRadius={radii.md}
              leftIcon={
                <WifiOff
                  size={16}
                  strokeWidth={opticalOffsets.iconStrokeWidth}
                  color={theme.ink.primary}
                />
              }
              onPress={handleOffline}
            />
          </SurfaceCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.xl,
  },
  headerBlock: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  crestWrap: {
    width: 72,
    height: 72,
    borderRadius: radii.xl,
    overflow: 'hidden',
    borderWidth: 1,
    marginBottom: spacing.xs,
  },
  subtitle: {
    textAlign: 'center',
    maxWidth: 320,
  },
  card: {
    gap: spacing.md,
  },
  segmentWrap: {
    flexDirection: 'row',
    padding: 4,
    borderWidth: 1,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  fieldGroup: {
    gap: 6,
  },
  input: {
    minHeight: opticalOffsets.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    fontFamily: fontFamilies.uiMedium,
    fontSize: 15,
  },
  monoInput: {
    fontFamily: fontFamilies.monoMedium,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderWidth: 1,
  },
  submitBtn: {
    marginTop: spacing.xs,
  },
  offlineCard: {
    gap: spacing.sm,
  },
});
