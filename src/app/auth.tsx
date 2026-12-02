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
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  AlertCircle,
  ArrowRight,
  Flame,
  KeyRound,
  LogIn,
  ShieldCheck,
  WifiOff,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AgonText,
  SurfaceCard,
  TactileButton,
} from '@/components/ui';
import { useAuthStore } from '@/features/auth/authStore';
import { odysseyAssets } from '@/theme/assets';
import { useTheme } from '@/theme/ThemeProvider';
import {
  concentricRadius,
  fontFamilies,
  opticalOffsets,
  radii,
  spacing,
} from '@/theme/tokens';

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

  const innerRadius = concentricRadius(radii.xl, spacing.lg);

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
      backgroundColor: isDark ? theme.bg.canvas : '#FFFFFF',
      borderColor: theme.border.hairline,
      color: theme.ink.primary,
      borderRadius: radii.md,
    },
  ];

  return (
    <View style={[styles.root, { backgroundColor: theme.bg.canvas }]}>
      {/* Bottom-Anchored Mediterranean Coastal Lithograph (ref_08 inspired) */}
      <View pointerEvents="none" style={styles.horizonWrap}>
        <Image
          source={odysseyAssets.coastalLithograph}
          style={[StyleSheet.absoluteFill, { opacity: isDark ? 0.22 : 0.72 }]}
          contentFit="cover"
          contentPosition="bottom"
        />
        <LinearGradient
          colors={[
            theme.bg.canvas,
            isDark ? 'rgba(9, 12, 18, 0.72)' : 'rgba(246, 243, 236, 0.55)',
            'transparent',
          ]}
          locations={[0, 0.42, 1]}
          style={StyleSheet.absoluteFill}
        />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: insets.top + spacing.xxl,
              paddingBottom: insets.bottom + spacing.xxl,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Embossed Heraldic Brand Crest */}
          <View style={styles.headerBlock}>
            <View
              style={[
                styles.heraldicCrest,
                {
                  borderColor: theme.brand.cobalt,
                  backgroundColor: theme.bg.cobaltTint,
                },
              ]}
            >
              <Flame
                size={24}
                strokeWidth={1.9}
                color={theme.brand.cobalt}
              />
            </View>

            <AgonText variant="eyebrow" tone="cobalt">
              ODISSEIA · ARENA DE FORÇA
            </AgonText>

            <AgonText
              variant="display"
              style={styles.brandTitle}
            >
              AGÔN
            </AgonText>

            <AgonText variant="body" tone="secondary" style={styles.subtitle}>
              Disciplina clássica. Registro instantâneo, online ou em modo avião.
            </AgonText>
          </View>

          {/* Crisp Stationery Auth Card */}
          <SurfaceCard radius={radii.xl} padding={spacing.lg} style={styles.card}>
            {/* Refined Segmented Switch */}
            <View
              style={[
                styles.segmentWrap,
                {
                  backgroundColor: theme.bg.surfaceSubtle,
                  borderRadius: radii.md,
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
                    borderRadius: radii.sm,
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
                    borderRadius: radii.sm,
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
              borderRadius={radii.md}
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

          {/* Clean Inline Offline Pill (Lets Coastal Horizon Breathe) */}
          <Pressable
            onPress={handleOffline}
            style={[
              styles.offlinePill,
              {
                backgroundColor: isDark
                  ? 'rgba(17, 22, 34, 0.86)'
                  : 'rgba(255, 255, 255, 0.88)',
                borderColor: theme.border.strong,
              },
            ]}
          >
            <WifiOff
              size={15}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={theme.brand.cobalt}
            />
            <AgonText variant="bodyStrong" tone="primary">
              Treinar Offline (Modo Local)
            </AgonText>
            <ArrowRight
              size={15}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={theme.ink.secondary}
            />
          </Pressable>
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
  horizonWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '38%',
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.xl,
  },
  headerBlock: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  heraldicCrest: {
    width: 56,
    height: 56,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  brandTitle: {
    fontSize: 44,
    lineHeight: 48,
    letterSpacing: -0.9,
  },
  subtitle: {
    textAlign: 'center',
    maxWidth: 300,
  },
  card: {
    gap: spacing.md,
  },
  segmentWrap: {
    flexDirection: 'row',
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  fieldGroup: {
    gap: 6,
  },
  input: {
    minHeight: 48,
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
  offlinePill: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    minHeight: 46,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
});
