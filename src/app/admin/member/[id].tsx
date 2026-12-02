import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  Copy,
  Flame,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AgonText, SurfaceCard, TactileButton } from '@/components/ui';
import { getLocalExercises } from '@/data/localDb';
import type { Exercise, LoadUnit } from '@/domain/types';
import {
  assignOfficialTemplatesToMember,
  createMemberRoutine,
  getMemberRoutinesForAdmin,
  saveMemberRoutineExercises,
} from '@/features/admin/adminApi';
import { useAuthStore } from '@/features/auth/authStore';
import { useTheme } from '@/theme/ThemeProvider';
import { fontFamilies, opticalOffsets, radii, spacing } from '@/theme/tokens';

interface EditableExerciseDraft {
  key: string;
  exerciseId: string;
  includeWarmup: boolean;
  targetSets: number;
  targetRepsMin: number;
  targetRepsMax: number;
  isUnilateral: boolean;
  loadUnit: LoadUnit;
  restSeconds: number;
  notesFixed: string;
}

export default function AdminMemberEditorScreen() {
  const { id: memberId } = useLocalSearchParams<{ id: string }>();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const qc = useQueryClient();

  const adminId = useAuthStore((s) => s.userId);
  const allExercises = useMemo(() => getLocalExercises(), []);
  const exerciseById = useMemo(
    () => new Map<string, Exercise>(allExercises.map((e) => [e.id, e])),
    [allExercises]
  );

  const { data: routines = [] } = useQuery({
    queryKey: ['admin-member-routines', memberId],
    queryFn: () => getMemberRoutinesForAdmin(memberId ?? ''),
    enabled: Boolean(memberId),
  });

  const [selectedRoutineId, setSelectedRoutineId] = useState<string | null>(
    null
  );
  const [draftItems, setDraftItems] = useState<EditableExerciseDraft[]>([]);
  const [saving, setSaving] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const selectedRoutine =
    routines.find((r) => r.id === selectedRoutineId) ?? routines[0] ?? null;

  useEffect(() => {
    if (!selectedRoutine) {
      setDraftItems([]);
      return;
    }
    setSelectedRoutineId(selectedRoutine.id);
    setDraftItems(
      selectedRoutine.exercises.map((re) => ({
        key: re.id,
        exerciseId: re.exerciseId,
        includeWarmup: re.includeWarmup,
        targetSets: re.targetSets,
        targetRepsMin: re.targetRepsMin,
        targetRepsMax: re.targetRepsMax,
        isUnilateral: re.isUnilateral,
        loadUnit: re.loadUnit,
        restSeconds: re.restSeconds,
        notesFixed: re.notesFixed ?? '',
      }))
    );
  }, [selectedRoutine?.id, routines.length]);

  const handleSave = async () => {
    if (!selectedRoutine || !adminId) return;
    setSaving(true);
    try {
      const res = await saveMemberRoutineExercises(
        selectedRoutine.id,
        adminId,
        draftItems
      );
      if (!res.ok) {
        Alert.alert('Erro ao salvar', res.error ?? 'Tente novamente.');
        return;
      }
      await qc.invalidateQueries({
        queryKey: ['admin-member-routines', memberId],
      });
      Alert.alert(
        'Ficha publicada',
        'Alterações gravadas com selo "Atualizada pelo Admin" para o atleta.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCloneOfficial = async () => {
    if (!memberId || !adminId) return;
    const res = await assignOfficialTemplatesToMember(memberId, adminId);
    if (!res.ok) {
      Alert.alert('Erro', res.error ?? 'Falha ao atribuir fichas oficiais.');
      return;
    }
    await qc.invalidateQueries({
      queryKey: ['admin-member-routines', memberId],
    });
    Alert.alert('Atribuído', 'Treino A e Treino B oficiais clonados.');
  };

  const handleCreateCustomRoutine = async () => {
    if (!memberId || !adminId) return;
    const nextLetter = String.fromCharCode(65 + routines.length);
    const res = await createMemberRoutine(memberId, adminId, {
      name: `Treino ${nextLetter} — Personalizado`,
      code: nextLetter,
      description: 'Ficha customizada pelo Admin',
      scheduledDays: [3, 6],
    });
    if (!res.ok) {
      Alert.alert('Erro', res.error ?? 'Falha ao criar ficha.');
      return;
    }
    await qc.invalidateQueries({
      queryKey: ['admin-member-routines', memberId],
    });
    if (res.routineId) setSelectedRoutineId(res.routineId);
  };

  const moveItem = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= draftItems.length) return;
    const copy = [...draftItems];
    const [item] = copy.splice(index, 1);
    if (!item) return;
    copy.splice(target, 0, item);
    setDraftItems(copy);
  };

  const updateItem = (
    index: number,
    patch: Partial<EditableExerciseDraft>
  ) => {
    setDraftItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  };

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
            styles.iconBtn,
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
            EDITOR DE FICHAS · ADMIN
          </AgonText>
          <AgonText variant="section" numberOfLines={1}>
            {selectedRoutine?.name ?? 'Fichas do Atleta'}
          </AgonText>
        </View>
        <TactileButton
          variant="primary"
          label={saving ? '...' : 'Publicar'}
          disabled={saving || !selectedRoutine}
          leftIcon={
            <Save
              size={15}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={theme.ink.onCobalt}
            />
          }
          onPress={() => {
            void handleSave();
          }}
          style={styles.saveBtn}
        />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing.xxl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Routine Selector + Quick Actions */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {routines.map((r) => {
            const active = r.id === selectedRoutine?.id;
            return (
              <Pressable
                key={r.id}
                onPress={() => setSelectedRoutineId(r.id)}
                style={[
                  styles.chip,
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
                <AgonText
                  variant="caption"
                  tone={active ? 'onCobalt' : 'secondary'}
                >
                  {r.name}
                </AgonText>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.actionRow}>
          <TactileButton
            variant="secondary"
            label="Clonar A/B Oficial"
            leftIcon={
              <Copy
                size={14}
                strokeWidth={opticalOffsets.iconStrokeWidth}
                color={theme.brand.cobalt}
              />
            }
            onPress={() => {
              void handleCloneOfficial();
            }}
            style={styles.flex}
          />
          <TactileButton
            variant="secondary"
            label="+ Nova Ficha"
            leftIcon={
              <Plus
                size={14}
                strokeWidth={opticalOffsets.iconStrokeWidth}
                color={theme.ink.primary}
              />
            }
            onPress={() => {
              void handleCreateCustomRoutine();
            }}
            style={styles.flex}
          />
        </View>

        {/* Editable Exercise List */}
        {draftItems.map((item, idx) => {
          const ex = exerciseById.get(item.exerciseId);
          return (
            <SurfaceCard
              key={item.key}
              radius={radii.xl}
              padding={spacing.md}
              style={styles.exCard}
            >
              <View style={styles.exTopRow}>
                <AgonText variant="mono" tone="cobalt">
                  {String(idx + 1).padStart(2, '0')}
                </AgonText>
                <AgonText
                  variant="bodyStrong"
                  tone="primary"
                  style={styles.flex}
                >
                  {ex?.namePt ?? 'Exercício'}
                </AgonText>
                <Pressable
                  onPress={() => moveItem(idx, -1)}
                  style={[
                    styles.miniBtn,
                    { borderColor: theme.border.hairline },
                  ]}
                >
                  <ArrowUp
                    size={14}
                    strokeWidth={opticalOffsets.iconStrokeWidth}
                    color={theme.ink.primary}
                  />
                </Pressable>
                <Pressable
                  onPress={() => moveItem(idx, 1)}
                  style={[
                    styles.miniBtn,
                    { borderColor: theme.border.hairline },
                  ]}
                >
                  <ArrowDown
                    size={14}
                    strokeWidth={opticalOffsets.iconStrokeWidth}
                    color={theme.ink.primary}
                  />
                </Pressable>
                <Pressable
                  onPress={() =>
                    setDraftItems((prev) => prev.filter((_, i) => i !== idx))
                  }
                  style={[
                    styles.miniBtn,
                    { borderColor: theme.border.hairline },
                  ]}
                >
                  <Trash2
                    size={14}
                    strokeWidth={opticalOffsets.iconStrokeWidth}
                    color={theme.accent.torch}
                  />
                </Pressable>
              </View>

              <View style={styles.paramsRow}>
                <Pressable
                  onPress={() =>
                    updateItem(idx, { includeWarmup: !item.includeWarmup })
                  }
                  style={[
                    styles.toggleChip,
                    {
                      backgroundColor: item.includeWarmup
                        ? theme.bg.torchTint
                        : theme.bg.surfaceSubtle,
                      borderColor: item.includeWarmup
                        ? theme.accent.torch
                        : theme.border.hairline,
                    },
                  ]}
                >
                  <Flame
                    size={12}
                    strokeWidth={opticalOffsets.iconStrokeWidth}
                    color={
                      item.includeWarmup
                        ? theme.accent.torch
                        : theme.ink.secondary
                    }
                  />
                  <AgonText variant="mono" tone="primary">
                    W
                  </AgonText>
                </Pressable>

                <Pressable
                  onPress={() =>
                    updateItem(idx, {
                      loadUnit: item.loadUnit === 'plates' ? 'kg' : 'plates',
                    })
                  }
                  style={[
                    styles.toggleChip,
                    {
                      backgroundColor: theme.bg.cobaltTint,
                      borderColor: theme.border.cobalt,
                    },
                  ]}
                >
                  <AgonText variant="mono" tone="cobalt">
                    {item.loadUnit === 'plates' ? 'PLACAS' : 'KG'}
                  </AgonText>
                </Pressable>

                <TextInput
                  value={String(item.targetSets)}
                  onChangeText={(t) =>
                    updateItem(idx, {
                      targetSets: Math.max(1, Number.parseInt(t, 10) || 1),
                    })
                  }
                  keyboardType="number-pad"
                  style={[
                    styles.smallInput,
                    {
                      color: theme.ink.primary,
                      borderColor: theme.border.hairline,
                      backgroundColor: theme.bg.surfaceSubtle,
                    },
                  ]}
                />
                <AgonText variant="caption" tone="secondary">
                  séries
                </AgonText>

                <TextInput
                  value={String(item.restSeconds)}
                  onChangeText={(t) =>
                    updateItem(idx, {
                      restSeconds: Math.max(30, Number.parseInt(t, 10) || 90),
                    })
                  }
                  keyboardType="number-pad"
                  style={[
                    styles.smallInput,
                    {
                      width: 54,
                      color: theme.ink.primary,
                      borderColor: theme.border.hairline,
                      backgroundColor: theme.bg.surfaceSubtle,
                    },
                  ]}
                />
                <AgonText variant="caption" tone="secondary">
                  s
                </AgonText>
              </View>

              <TextInput
                value={item.notesFixed}
                onChangeText={(t) => updateItem(idx, { notesFixed: t })}
                placeholder="Nota fixa do treinador para este exercício..."
                placeholderTextColor={theme.ink.muted}
                style={[
                  styles.noteInput,
                  {
                    color: theme.ink.primary,
                    borderColor: theme.border.hairline,
                    backgroundColor: theme.bg.surfaceSubtle,
                  },
                ]}
              />
            </SurfaceCard>
          );
        })}

        {selectedRoutine ? (
          <TactileButton
            variant="secondary"
            label="Adicionar Exercício do Catálogo"
            leftIcon={
              <Plus
                size={16}
                strokeWidth={opticalOffsets.iconStrokeWidth}
                color={theme.brand.cobalt}
              />
            }
            onPress={() => setPickerOpen(true)}
          />
        ) : null}
      </ScrollView>

      {/* Catalog Picker Modal */}
      <Modal
        visible={pickerOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setPickerOpen(false)}
      >
        <View
          style={[
            styles.modalBackdrop,
            { backgroundColor: theme.overlay.scrimStrong },
          ]}
        >
          <SurfaceCard
            radius={radii.xxl}
            padding={spacing.lg}
            style={styles.modalCard}
          >
            <View style={styles.modalHeader}>
              <AgonText variant="section" style={styles.flex}>
                Selecionar Exercício
              </AgonText>
              <Pressable
                onPress={() => setPickerOpen(false)}
                style={[
                  styles.iconBtn,
                  { borderColor: theme.border.hairline },
                ]}
              >
                <X
                  size={18}
                  strokeWidth={opticalOffsets.iconStrokeWidth}
                  color={theme.ink.primary}
                />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.pickerList}>
                {allExercises.map((ex) => (
                  <Pressable
                    key={ex.id}
                    onPress={() => {
                      setDraftItems((prev) => [
                        ...prev,
                        {
                          key: `${ex.id}-${Date.now()}`,
                          exerciseId: ex.id,
                          includeWarmup: false,
                          targetSets: 2,
                          targetRepsMin: 5,
                          targetRepsMax: 6,
                          isUnilateral: false,
                          loadUnit: ex.defaultLoadUnit,
                          restSeconds: 120,
                          notesFixed: '',
                        },
                      ]);
                      setPickerOpen(false);
                    }}
                    style={[
                      styles.pickerRow,
                      {
                        backgroundColor: theme.bg.surfaceSubtle,
                        borderColor: theme.border.hairline,
                      },
                    ]}
                  >
                    <AgonText variant="bodyStrong" tone="primary">
                      {ex.namePt}
                    </AgonText>
                    <AgonText variant="caption" tone="secondary">
                      {ex.equipment} ·{' '}
                      {ex.defaultLoadUnit === 'plates' ? 'Placas' : 'kg'}
                    </AgonText>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </SurfaceCard>
        </View>
      </Modal>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtn: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  scrollContent: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  chipsRow: {
    gap: spacing.sm,
  },
  chip: {
    minHeight: 42,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  exCard: {
    gap: spacing.sm,
  },
  exTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  miniBtn: {
    width: 34,
    height: 34,
    borderRadius: radii.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paramsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  toggleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    minHeight: 36,
    borderRadius: radii.sm,
    borderWidth: 1,
  },
  smallInput: {
    width: 44,
    height: 36,
    borderRadius: radii.sm,
    borderWidth: 1,
    textAlign: 'center',
    fontFamily: fontFamilies.monoBold,
    fontSize: 14,
  },
  noteInput: {
    minHeight: 42,
    borderRadius: radii.sm,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    fontFamily: fontFamilies.uiRegular,
    fontSize: 13,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.md,
  },
  modalCard: {
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  pickerList: {
    gap: spacing.sm,
  },
  pickerRow: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    gap: 2,
  },
});
