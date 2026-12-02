import React, { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Camera, ChevronLeft, Lock, Save } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AgonText, SurfaceCard, TactileButton } from '@/components/ui';
import {
  generateUuid,
  getLocalBodyMeasurements,
  saveLocalBodyMeasurement,
} from '@/data/localDb';
import { isSupabaseConfigured, supabase } from '@/data/supabase';
import { isDeviceOnline } from '@/data/syncEngine';
import type { BodyMeasurement } from '@/domain/types';
import { useAuthStore } from '@/features/auth/authStore';
import {
  type EvolutionChartPoint,
  EvolutionLineChart,
} from '@/features/chronicle/components/EvolutionLineChart';
import { useTheme } from '@/theme/ThemeProvider';
import { fontFamilies, opticalOffsets, radii, spacing } from '@/theme/tokens';

function parseOptionalNumber(raw: string): number | null {
  const cleaned = raw.trim().replace(',', '.');
  if (!cleaned) return null;
  const n = Number.parseFloat(cleaned);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null;
}

export default function MeasurementsScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const qc = useQueryClient();

  const userId = useAuthStore((s) => s.userId);
  const syncNow = useAuthStore((s) => s.syncNow);

  const [weightKg, setWeightKg] = useState('');
  const [bodyFatPct, setBodyFatPct] = useState('');
  const [chestCm, setChestCm] = useState('');
  const [waistCm, setWaistCm] = useState('');
  const [armRightCm, setArmRightCm] = useState('');
  const [thighRightCm, setThighRightCm] = useState('');
  const [calfCm, setCalfCm] = useState('');
  const [notes, setNotes] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const { data: measurements = [] } = useQuery({
    queryKey: ['body-measurements', userId ?? 'local'],
    queryFn: () => getLocalBodyMeasurements(userId),
  });

  const weightPoints: EvolutionChartPoint[] = useMemo(
    () =>
      measurements
        .slice()
        .reverse()
        .filter((m) => m.weightKg !== null)
        .map((m) => ({
          label: new Date(m.measuredAt).toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
          }),
          value: m.weightKg ?? 0,
        })),
    [measurements]
  );

  const handlePickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        'Permissão necessária',
        'Permita acesso à galeria para anexar uma foto privada de evolução.'
      );
      return;
    }

    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: true,
    });

    if (!res.canceled && res.assets[0]?.uri) {
      setPhotoUri(res.assets[0].uri);
    }
  };

  const handleSave = async () => {
    const w = parseOptionalNumber(weightKg);
    const bf = parseOptionalNumber(bodyFatPct);
    const ch = parseOptionalNumber(chestCm);
    const wa = parseOptionalNumber(waistCm);
    const arm = parseOptionalNumber(armRightCm);
    const th = parseOptionalNumber(thighRightCm);
    const cf = parseOptionalNumber(calfCm);

    if (!w && !bf && !ch && !wa && !arm && !th && !cf && !photoUri) {
      Alert.alert('Preencha ao menos uma medida ou anexe uma foto.');
      return;
    }

    setSaving(true);
    try {
      const id = generateUuid();
      let storagePath: string | null = photoUri;

      if (photoUri && userId && isSupabaseConfigured() && (await isDeviceOnline())) {
        try {
          const resp = await fetch(photoUri);
          const blob = await resp.blob();
          const remotePath = `${userId}/${id}.jpg`;
          const { error } = await supabase.storage
            .from('progress-photos')
            .upload(remotePath, blob, {
              contentType: 'image/jpeg',
              upsert: true,
            });
          if (!error) {
            storagePath = remotePath;
          }
        } catch {
          // Keep local URI if offline upload fails
        }
      }

      const nowIso = new Date().toISOString();
      const record: BodyMeasurement = {
        id,
        userId: userId ?? 'local-offline-athlete',
        measuredAt: nowIso.slice(0, 10),
        weightKg: w,
        bodyFatPct: bf,
        chestCm: ch,
        waistCm: wa,
        armRightCm: arm,
        armLeftCm: null,
        thighRightCm: th,
        thighLeftCm: null,
        calfCm: cf,
        photoStoragePath: storagePath,
        notes: notes.trim() || null,
        createdAt: nowIso,
      };

      saveLocalBodyMeasurement(record, Boolean(userId));
      await qc.invalidateQueries({ queryKey: ['body-measurements'] });
      if (userId) void syncNow();

      setWeightKg('');
      setBodyFatPct('');
      setChestCm('');
      setWaistCm('');
      setArmRightCm('');
      setThighRightCm('');
      setCalfCm('');
      setNotes('');
      setPhotoUri(null);
      Alert.alert('Medidas salvas', 'Registro gravado com privacidade total.');
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = [
    styles.input,
    {
      backgroundColor: theme.bg.surfaceSubtle,
      borderColor: theme.border.hairline,
      color: theme.ink.primary,
    },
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
            PRIVADO · APENAS VOCÊ VÊ
          </AgonText>
          <AgonText variant="title" opticalAlign>
            Medidas & Fotos
          </AgonText>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing.xxl },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Weight Evolution Chart */}
        <SurfaceCard radius={radii.xl} padding={spacing.lg} style={styles.card}>
          <AgonText variant="eyebrow" tone="secondary">
            EVOLUÇÃO DO PESO CORPORAL
          </AgonText>
          <EvolutionLineChart
            points={weightPoints}
            unitLabel="kg"
            emptyMessage="Registre seu peso abaixo para acompanhar a curva corporal."
          />
        </SurfaceCard>

        {/* New Measurement Form */}
        <SurfaceCard radius={radii.xl} padding={spacing.lg} style={styles.card}>
          <View style={styles.privacyRow}>
            <Lock
              size={14}
              strokeWidth={opticalOffsets.iconStrokeWidth}
              color={theme.accent.laurel}
            />
            <AgonText variant="caption" tone="secondary">
              Bucket privado `progress-photos` protegido por RLS por usuário.
            </AgonText>
          </View>

          <View style={styles.gridRow}>
            <View style={styles.flex}>
              <AgonText variant="eyebrow" tone="secondary">
                PESO (KG)
              </AgonText>
              <TextInput
                value={weightKg}
                onChangeText={setWeightKg}
                placeholder="78,5"
                placeholderTextColor={theme.ink.muted}
                keyboardType="decimal-pad"
                style={inputStyle}
              />
            </View>
            <View style={styles.flex}>
              <AgonText variant="eyebrow" tone="secondary">
                GORDURA (%)
              </AgonText>
              <TextInput
                value={bodyFatPct}
                onChangeText={setBodyFatPct}
                placeholder="14,0"
                placeholderTextColor={theme.ink.muted}
                keyboardType="decimal-pad"
                style={inputStyle}
              />
            </View>
          </View>

          <View style={styles.gridRow}>
            <View style={styles.flex}>
              <AgonText variant="eyebrow" tone="secondary">
                PEITO (CM)
              </AgonText>
              <TextInput
                value={chestCm}
                onChangeText={setChestCm}
                placeholder="102"
                placeholderTextColor={theme.ink.muted}
                keyboardType="decimal-pad"
                style={inputStyle}
              />
            </View>
            <View style={styles.flex}>
              <AgonText variant="eyebrow" tone="secondary">
                CINTURA (CM)
              </AgonText>
              <TextInput
                value={waistCm}
                onChangeText={setWaistCm}
                placeholder="80"
                placeholderTextColor={theme.ink.muted}
                keyboardType="decimal-pad"
                style={inputStyle}
              />
            </View>
          </View>

          <View style={styles.gridRow}>
            <View style={styles.flex}>
              <AgonText variant="eyebrow" tone="secondary">
                BRAÇO (CM)
              </AgonText>
              <TextInput
                value={armRightCm}
                onChangeText={setArmRightCm}
                placeholder="38,5"
                placeholderTextColor={theme.ink.muted}
                keyboardType="decimal-pad"
                style={inputStyle}
              />
            </View>
            <View style={styles.flex}>
              <AgonText variant="eyebrow" tone="secondary">
                COXA (CM)
              </AgonText>
              <TextInput
                value={thighRightCm}
                onChangeText={setThighRightCm}
                placeholder="58"
                placeholderTextColor={theme.ink.muted}
                keyboardType="decimal-pad"
                style={inputStyle}
              />
            </View>
            <View style={styles.flex}>
              <AgonText variant="eyebrow" tone="secondary">
                PANTUR.
              </AgonText>
              <TextInput
                value={calfCm}
                onChangeText={setCalfCm}
                placeholder="39"
                placeholderTextColor={theme.ink.muted}
                keyboardType="decimal-pad"
                style={inputStyle}
              />
            </View>
          </View>

          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Notas (jejum, pós-treino, fase de bulking/cutting)"
            placeholderTextColor={theme.ink.muted}
            style={inputStyle}
          />

          {photoUri ? (
            <Image
              source={{ uri: photoUri }}
              style={styles.photoPreview}
              contentFit="cover"
            />
          ) : null}

          <View style={styles.gridRow}>
            <TactileButton
              variant="secondary"
              label={photoUri ? 'Trocar Foto' : 'Foto Privada'}
              leftIcon={
                <Camera
                  size={16}
                  strokeWidth={opticalOffsets.iconStrokeWidth}
                  color={theme.ink.primary}
                />
              }
              onPress={() => {
                void handlePickPhoto();
              }}
              style={styles.flex}
            />
            <TactileButton
              variant="primary"
              label={saving ? 'Salvando...' : 'Registrar'}
              disabled={saving}
              leftIcon={
                <Save
                  size={16}
                  strokeWidth={opticalOffsets.iconStrokeWidth}
                  color={theme.ink.onCobalt}
                />
              }
              onPress={() => {
                void handleSave();
              }}
              style={styles.flex}
            />
          </View>
        </SurfaceCard>

        {/* History */}
        <SurfaceCard radius={radii.xl} padding={spacing.lg} style={styles.card}>
          <AgonText variant="eyebrow" tone="secondary">
            HISTÓRICO ({measurements.length})
          </AgonText>
          {measurements.length === 0 ? (
            <AgonText variant="caption" tone="secondary">
              Nenhuma medição registrada ainda.
            </AgonText>
          ) : (
            measurements.map((m) => (
              <View
                key={m.id}
                style={[
                  styles.histRow,
                  { borderTopColor: theme.border.hairline },
                ]}
              >
                <AgonText variant="mono" tone="secondary">
                  {m.measuredAt}
                </AgonText>
                <AgonText variant="mono" tone="primary">
                  {m.weightKg ? `${m.weightKg} kg` : '—'}
                  {m.bodyFatPct ? ` · ${m.bodyFatPct}%` : ''}
                  {m.waistCm ? ` · Cint ${m.waistCm}cm` : ''}
                </AgonText>
              </View>
            ))
          )}
        </SurfaceCard>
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
  card: {
    gap: spacing.md,
  },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  input: {
    minHeight: 46,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    marginTop: 4,
    fontFamily: fontFamilies.monoMedium,
    fontSize: 15,
  },
  photoPreview: {
    width: '100%',
    height: 180,
    borderRadius: radii.lg,
  },
  histRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
