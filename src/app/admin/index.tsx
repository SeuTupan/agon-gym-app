import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import {
  AlertTriangle,
  Bell,
  ChevronLeft,
  ChevronRight,
  KeyRound,
  Plus,
  ShieldCheck,
  Target,
  Users,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AgonText, SurfaceCard, TactileButton } from '@/components/ui';
import {
  createAppNotice,
  createGroupChallenge,
  createInviteCode,
  listInviteCodes,
  listMembersWithAdherence,
  toggleInviteCodeActive,
} from '@/features/admin/adminApi';
import { useAuthStore } from '@/features/auth/authStore';
import { useTheme } from '@/theme/ThemeProvider';
import { fontFamilies, opticalOffsets, radii, spacing } from '@/theme/tokens';

type AdminTab = 'members' | 'invites' | 'challenges' | 'notices';

export default function AdminDashboardScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const qc = useQueryClient();

  const userId = useAuthStore((s) => s.userId);
  const profile = useAuthStore((s) => s.profile);
  const isAdmin = profile?.role === 'admin';

  const [tab, setTab] = useState<AdminTab>('members');
  const [newCode, setNewCode] = useState('');
  const [newCodeMaxUses, setNewCodeMaxUses] = useState('15');
  const [challengeTitle, setChallengeTitle] = useState('');
  const [challengeDesc, setChallengeDesc] = useState('');
  const [challengeTarget, setChallengeTarget] = useState('4');
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeBody, setNoticeBody] = useState('');
  const [noticeVersion, setNoticeVersion] = useState('1.0.0');

  const { data: members = [] } = useQuery({
    queryKey: ['admin-members'],
    queryFn: listMembersWithAdherence,
    enabled: isAdmin,
  });

  const { data: invites = [] } = useQuery({
    queryKey: ['admin-invites'],
    queryFn: listInviteCodes,
    enabled: isAdmin,
  });

  if (!isAdmin || !userId) {
    return (
      <View
        style={[
          styles.blockedRoot,
          {
            backgroundColor: theme.bg.canvas,
            paddingTop: insets.top + spacing.xl,
          },
        ]}
      >
        <ShieldCheck
          size={36}
          strokeWidth={opticalOffsets.iconStrokeWidth}
          color={theme.ink.secondary}
        />
        <AgonText variant="title">Acesso restrito ao Admin</AgonText>
        <AgonText variant="body" tone="secondary" style={styles.centered}>
          Este painel requer uma conta com papel `admin` autenticada no Supabase.
        </AgonText>
        <TactileButton
          variant="primary"
          label="Voltar"
          onPress={() => router.back()}
        />
      </View>
    );
  }

  const inputStyle = [
    styles.input,
    {
      backgroundColor: theme.bg.surfaceSubtle,
      borderColor: theme.border.hairline,
      color: theme.ink.primary,
    },
  ];

  const handleCreateInvite = async () => {
    const codeToCreate =
      newCode.trim() ||
      `AGON-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const res = await createInviteCode(
      userId,
      codeToCreate,
      Number.parseInt(newCodeMaxUses, 10) || 15
    );
    if (!res.ok) {
      Alert.alert('Erro', res.error ?? 'Não foi possível gerar o convite.');
      return;
    }
    setNewCode('');
    await qc.invalidateQueries({ queryKey: ['admin-invites'] });
    Alert.alert('Convite gerado', `Código ativo: ${codeToCreate.toUpperCase()}`);
  };

  const handleCreateChallenge = async () => {
    if (!challengeTitle.trim()) {
      Alert.alert('Informe um título para o desafio.');
      return;
    }
    const res = await createGroupChallenge(userId, {
      title: challengeTitle,
      description:
        challengeDesc.trim() || 'Mantenha a Chama acesa nesta semana.',
      metricType: 'sessions',
      targetValue: Number.parseInt(challengeTarget, 10) || 4,
      durationDays: 7,
    });
    if (!res.ok) {
      Alert.alert('Erro', res.error ?? 'Falha ao publicar desafio.');
      return;
    }
    setChallengeTitle('');
    setChallengeDesc('');
    await qc.invalidateQueries({ queryKey: ['agora-feed'] });
    Alert.alert('Publicado', 'Desafio semanal já está visível na Ágora.');
  };

  const handleCreateNotice = async () => {
    if (!noticeTitle.trim() || !noticeBody.trim()) {
      Alert.alert('Preencha título e mensagem do aviso.');
      return;
    }
    const res = await createAppNotice(userId, {
      title: noticeTitle,
      body: noticeBody,
      minVersion: noticeVersion,
      severity: 'update',
    });
    if (!res.ok) {
      Alert.alert('Erro', res.error ?? 'Falha ao publicar aviso.');
      return;
    }
    setNoticeTitle('');
    setNoticeBody('');
    Alert.alert('Aviso publicado', 'Os atletas verão o aviso na sincronização.');
  };

  const TABS: Array<{ id: AdminTab; label: string; Icon: typeof Users }> = [
    { id: 'members', label: 'Atletas', Icon: Users },
    { id: 'invites', label: 'Convites', Icon: KeyRound },
    { id: 'challenges', label: 'Desafios', Icon: Target },
    { id: 'notices', label: 'Avisos', Icon: Bell },
  ];

  return (
    <View style={[styles.root, { backgroundColor: theme.bg.canvas }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + spacing.sm,
            backgroundColor: theme.bg.surface,
            borderBottomColor: theme.border.hairline,
          },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          style={[
            styles.backBtn,
            {
              backgroundColor: theme.bg.surfaceSubtle,
              borderColor: theme.border.hairline,
            },
          ]}
        >
          <ChevronLeft
            size={20}
            strokeWidth={opticalOffsets.iconStrokeWidth}
            color={theme.ink.primary}
          />
        </Pressable>
        <View style={styles.flex}>
          <AgonText variant="eyebrow" tone="cobalt">
            GUARDA DA TORRE · ADMIN
          </AgonText>
          <AgonText variant="title" opticalAlign>
            Painel da Arena
          </AgonText>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing.xxl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Section Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}
        >
          {TABS.map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <Pressable
                key={id}
                onPress={() => setTab(id)}
                style={[
                  styles.tabChip,
                  {
                    backgroundColor: active
                      ? theme.brand.cobalt
                      : theme.bg.surface,
                    borderColor: active
                      ? theme.brand.cobalt
                      : theme.border.hairline,
                  },
                ]}
              >
                <Icon
                  size={15}
                  strokeWidth={opticalOffsets.iconStrokeWidth}
                  color={active ? theme.ink.onCobalt : theme.ink.secondary}
                />
                <AgonText
                  variant="caption"
                  tone={active ? 'onCobalt' : 'secondary'}
                >
                  {label}
                </AgonText>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* MEMBERS & ADHERENCE */}
        {tab === 'members' ? (
          <View style={styles.sectionCol}>
            <AgonText variant="eyebrow" tone="secondary">
              TOQUE EM UM ATLETA PARA EDITAR SUAS FICHAS
            </AgonText>
            {members.map((m) => (
              <SurfaceCard key={m.id} radius={radii.xl} padding={spacing.md}>
                <Pressable
                  onPress={() => router.push(`/admin/member/${m.id}`)}
                  style={styles.memberRow}
                >
                  <View style={styles.flex}>
                    <View style={styles.memberTitleRow}>
                      <AgonText variant="bodyStrong" tone="primary">
                        {m.displayName}
                      </AgonText>
                      {m.isPlateauRisk ? (
                        <View
                          style={[
                            styles.riskBadge,
                            {
                              backgroundColor: theme.bg.torchTint,
                              borderColor: theme.accent.torch,
                            },
                          ]}
                        >
                          <AlertTriangle
                            size={11}
                            strokeWidth={opticalOffsets.iconStrokeWidth}
                            color={theme.accent.torch}
                          />
                          <AgonText variant="caption" tone="primary">
                            Atenção
                          </AgonText>
                        </View>
                      ) : null}
                    </View>
                    <AgonText variant="caption" tone="secondary">
                      @{m.username} · {m.sessionsLast14Days} treinos (14d) ·
                      meta {m.weeklyGoal}x/sem
                    </AgonText>
                  </View>
                  <ChevronRight
                    size={18}
                    strokeWidth={opticalOffsets.iconStrokeWidth}
                    color={theme.ink.secondary}
                  />
                </Pressable>
              </SurfaceCard>
            ))}
          </View>
        ) : null}

        {/* INVITE CODES */}
        {tab === 'invites' ? (
          <View style={styles.sectionCol}>
            <SurfaceCard
              radius={radii.xl}
              padding={spacing.lg}
              style={styles.formCard}
            >
              <AgonText variant="eyebrow" tone="cobalt">
                NOVO CÓDIGO DE CONVITE
              </AgonText>
              <TextInput
                value={newCode}
                onChangeText={setNewCode}
                placeholder="Ex: AGON-TURMA-02 (vazio = automático)"
                placeholderTextColor={theme.ink.muted}
                autoCapitalize="characters"
                style={inputStyle}
              />
              <TextInput
                value={newCodeMaxUses}
                onChangeText={setNewCodeMaxUses}
                placeholder="Limite de usos (ex: 15)"
                placeholderTextColor={theme.ink.muted}
                keyboardType="number-pad"
                style={inputStyle}
              />
              <TactileButton
                variant="primary"
                label="Gerar Convite"
                leftIcon={
                  <Plus
                    size={16}
                    strokeWidth={opticalOffsets.iconStrokeWidth}
                    color={theme.ink.onCobalt}
                  />
                }
                onPress={() => {
                  void handleCreateInvite();
                }}
              />
            </SurfaceCard>

            {invites.map((inv) => (
              <SurfaceCard key={inv.code} radius={radii.lg} padding={spacing.md}>
                <View style={styles.inviteRow}>
                  <View style={styles.flex}>
                    <AgonText variant="mono" tone="primary">
                      {inv.code}
                    </AgonText>
                    <AgonText variant="caption" tone="secondary">
                      {inv.usesCount}/{inv.maxUses} usos ·{' '}
                      {inv.isActive ? 'Ativo' : 'Revogado'}
                    </AgonText>
                  </View>
                  <TactileButton
                    variant="secondary"
                    label={inv.isActive ? 'Revogar' : 'Reativar'}
                    onPress={async () => {
                      await toggleInviteCodeActive(inv.code, !inv.isActive);
                      await qc.invalidateQueries({
                        queryKey: ['admin-invites'],
                      });
                    }}
                    style={styles.smallBtn}
                  />
                </View>
              </SurfaceCard>
            ))}
          </View>
        ) : null}

        {/* CHALLENGES */}
        {tab === 'challenges' ? (
          <SurfaceCard
            radius={radii.xl}
            padding={spacing.lg}
            style={styles.formCard}
          >
            <AgonText variant="eyebrow" tone="torch">
              PUBLICAR DESAFIO SEMANAL NA ÁGORA
            </AgonText>
            <TextInput
              value={challengeTitle}
              onChangeText={setChallengeTitle}
              placeholder="Ex: Semana da Chama Completa (4/4)"
              placeholderTextColor={theme.ink.muted}
              style={inputStyle}
            />
            <TextInput
              value={challengeDesc}
              onChangeText={setChallengeDesc}
              placeholder="Descrição motivacional para o grupo"
              placeholderTextColor={theme.ink.muted}
              multiline
              style={[inputStyle, { minHeight: 80, paddingTop: spacing.md }]}
            />
            <TextInput
              value={challengeTarget}
              onChangeText={setChallengeTarget}
              placeholder="Meta de sessões (ex: 4)"
              placeholderTextColor={theme.ink.muted}
              keyboardType="number-pad"
              style={inputStyle}
            />
            <TactileButton
              variant="primary"
              label="Publicar Desafio"
              onPress={() => {
                void handleCreateChallenge();
              }}
            />
          </SurfaceCard>
        ) : null}

        {/* VERSION NOTICES */}
        {tab === 'notices' ? (
          <SurfaceCard
            radius={radii.xl}
            padding={spacing.lg}
            style={styles.formCard}
          >
            <AgonText variant="eyebrow" tone="cobalt">
              AVISO DE VERSÃO / ATUALIZAÇÃO
            </AgonText>
            <TextInput
              value={noticeTitle}
              onChangeText={setNoticeTitle}
              placeholder="Título do aviso (ex: Nova versão v1.1 disponível)"
              placeholderTextColor={theme.ink.muted}
              style={inputStyle}
            />
            <TextInput
              value={noticeVersion}
              onChangeText={setNoticeVersion}
              placeholder="Versão alvo (ex: 1.1.0)"
              placeholderTextColor={theme.ink.muted}
              style={inputStyle}
            />
            <TextInput
              value={noticeBody}
              onChangeText={setNoticeBody}
              placeholder="Detalhes das novidades ou correções"
              placeholderTextColor={theme.ink.muted}
              multiline
              style={[inputStyle, { minHeight: 88, paddingTop: spacing.md }]}
            />
            <TactileButton
              variant="primary"
              label="Publicar Aviso"
              onPress={() => {
                void handleCreateNotice();
              }}
            />
          </SurfaceCard>
        ) : null}
      </ScrollView>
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
  blockedRoot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  centered: {
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  tabsRow: {
    gap: spacing.sm,
  },
  tabChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  sectionCol: {
    gap: spacing.md,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 48,
  },
  memberTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  riskBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  formCard: {
    gap: spacing.md,
  },
  input: {
    minHeight: opticalOffsets.minTouchTarget,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontFamily: fontFamilies.uiMedium,
    fontSize: 15,
  },
  inviteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  smallBtn: {
    minHeight: 40,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
});
