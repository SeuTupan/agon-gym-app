import { z } from 'zod';
import { create } from 'zustand';

import { kvStorage } from '@/data/kvStorage';
import {
  getLocalProfile,
  getPendingSyncCount,
  initializeLocalDatabase,
} from '@/data/localDb';
import { queryClient } from '@/data/queryClient';
import { isSupabaseConfigured, supabase } from '@/data/supabase';
import { runFullSync } from '@/data/syncEngine';
import type { Profile, SyncState } from '@/domain/types';

const OFFLINE_FLAG_KEY = 'agon.offline_local';
const LAST_SYNC_KEY = 'agon.last_synced_at';

export type AuthStatus =
  | 'loading'
  | 'authenticated'
  | 'offline_local'
  | 'unauthenticated';

const signInSchema = z.object({
  email: z.string().trim().email('Informe um e-mail válido.'),
  password: z.string().min(6, 'A senha deve ter ao menos 6 caracteres.'),
});

const signUpSchema = z.object({
  displayName: z.string().trim().min(2, 'Informe seu nome (mín. 2 letras).'),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9._-]{3,24}$/,
      'Usuário: 3–24 caracteres (letras minúsculas, números, . _ -).'
    ),
  email: z.string().trim().email('Informe um e-mail válido.'),
  password: z.string().min(6, 'A senha deve ter ao menos 6 caracteres.'),
  inviteCode: z
    .string()
    .trim()
    .min(4, 'Informe o código de convite da Arena.'),
});

export interface SignUpInput {
  displayName: string;
  username: string;
  email: string;
  password: string;
  inviteCode: string;
}

interface AuthActionResult {
  ok: boolean;
  error?: string;
}

interface AuthStoreState {
  status: AuthStatus;
  userId: string | null;
  email: string | null;
  profile: Profile | null;
  syncStatus: SyncState;
  pendingSyncCount: number;
  lastSyncedAt: string | null;
  syncError: string | null;

  bootstrapAuth: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<AuthActionResult>;
  signUpWithInvite: (input: SignUpInput) => Promise<AuthActionResult>;
  enterOfflineMode: () => void;
  syncNow: () => Promise<void>;
  signOut: () => Promise<void>;
}

function makeOfflineProfile(): Profile {
  const now = new Date().toISOString();
  return {
    id: 'local-offline-athlete',
    username: 'atleta.local',
    displayName: 'Atleta AGÔN',
    avatarUrl: null,
    role: 'member',
    homericTitle: 'Viajante do Egeu',
    preferredUnit: 'kg',
    preferredTheme: 'system',
    weeklyGoal: 4,
    recoveryShields: 1,
    expoPushToken: null,
    createdAt: now,
    updatedAt: now,
  };
}

export const useAuthStore = create<AuthStoreState>((set, get) => ({
  status: 'loading',
  userId: null,
  email: null,
  profile: null,
  syncStatus: 'idle',
  pendingSyncCount: 0,
  lastSyncedAt: kvStorage.getString(LAST_SYNC_KEY) ?? null,
  syncError: null,

  bootstrapAuth: async () => {
    initializeLocalDatabase();
    const pending = getPendingSyncCount();

    if (isSupabaseConfigured()) {
      try {
        const { data } = await supabase.auth.getSession();
        const session = data.session;
        if (session?.user) {
          const cached = getLocalProfile(session.user.id);
          set({
            status: 'authenticated',
            userId: session.user.id,
            email: session.user.email ?? null,
            profile: cached,
            pendingSyncCount: pending,
          });
          void get().syncNow();
          return;
        }
      } catch {
        // Offline or unreadable session: fall through to local mode check
      }
    }

    if (kvStorage.getString(OFFLINE_FLAG_KEY) === '1') {
      set({
        status: 'offline_local',
        userId: null,
        email: null,
        profile: makeOfflineProfile(),
        syncStatus: 'offline',
        pendingSyncCount: pending,
      });
      return;
    }

    set({
      status: 'unauthenticated',
      userId: null,
      email: null,
      profile: null,
      pendingSyncCount: pending,
    });
  },

  signInWithEmail: async (email, password) => {
    const parsed = signInSchema.safeParse({ email, password });
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? 'Dados inválidos.',
      };
    }

    if (!isSupabaseConfigured()) {
      return {
        ok: false,
        error: 'Supabase não configurado neste build. Use o Modo Local Offline.',
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      return {
        ok: false,
        error: error?.message ?? 'Não foi possível entrar. Verifique e-mail e senha.',
      };
    }

    kvStorage.remove(OFFLINE_FLAG_KEY);
    const cached = getLocalProfile(data.user.id);
    set({
      status: 'authenticated',
      userId: data.user.id,
      email: data.user.email ?? parsed.data.email,
      profile: cached,
      syncError: null,
    });

    await get().syncNow();
    await queryClient.invalidateQueries();
    return { ok: true };
  },

  signUpWithInvite: async (input) => {
    const parsed = signUpSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? 'Verifique os campos preenchidos.',
      };
    }

    if (!isSupabaseConfigured()) {
      return {
        ok: false,
        error: 'Supabase não configurado neste build. Use o Modo Local Offline.',
      };
    }

    const normalizedCode = parsed.data.inviteCode.toUpperCase();

    const { data: inviteData, error: inviteError } = await supabase.rpc(
      'validate_invite_code',
      { p_code: normalizedCode }
    );

    if (inviteError) {
      return {
        ok: false,
        error: 'Não foi possível validar o código de convite agora.',
      };
    }

    const verdict = inviteData as { valid?: boolean; message?: string } | null;
    if (!verdict?.valid) {
      return {
        ok: false,
        error: verdict?.message ?? 'Código de convite inválido ou expirado.',
      };
    }

    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: {
          display_name: parsed.data.displayName,
          username: parsed.data.username,
          invite_code: normalizedCode,
        },
      },
    });

    if (error || !data.user) {
      return {
        ok: false,
        error: error?.message ?? 'Falha ao criar conta. Tente outro nome de usuário.',
      };
    }

    kvStorage.remove(OFFLINE_FLAG_KEY);
    set({
      status: 'authenticated',
      userId: data.user.id,
      email: data.user.email ?? parsed.data.email,
      profile: getLocalProfile(data.user.id),
      syncError: null,
    });

    await get().syncNow();
    await queryClient.invalidateQueries();
    return { ok: true };
  },

  enterOfflineMode: () => {
    initializeLocalDatabase();
    kvStorage.setString(OFFLINE_FLAG_KEY, '1');
    set({
      status: 'offline_local',
      userId: null,
      email: null,
      profile: makeOfflineProfile(),
      syncStatus: 'offline',
      pendingSyncCount: getPendingSyncCount(),
    });
  },

  syncNow: async () => {
    const { userId, status } = get();
    if (status !== 'authenticated' || !userId) {
      set({
        syncStatus: 'offline',
        pendingSyncCount: getPendingSyncCount(),
      });
      return;
    }

    set({ syncStatus: 'syncing', syncError: null });
    const res = await runFullSync(userId);
    const refreshedProfile = getLocalProfile(userId);

    if (res.syncedAt) {
      kvStorage.setString(LAST_SYNC_KEY, res.syncedAt);
    }

    set({
      profile: refreshedProfile ?? get().profile,
      syncStatus: res.status,
      pendingSyncCount: res.pendingCount,
      lastSyncedAt: res.syncedAt ?? get().lastSyncedAt,
      syncError: res.errorMessage,
    });

    await queryClient.invalidateQueries({ queryKey: ['routines'] });
    await queryClient.invalidateQueries({ queryKey: ['streak'] });
  },

  signOut: async () => {
    kvStorage.remove(OFFLINE_FLAG_KEY);
    if (isSupabaseConfigured()) {
      try {
        await supabase.auth.signOut();
      } catch {
        // Ignore network errors on sign out
      }
    }
    set({
      status: 'unauthenticated',
      userId: null,
      email: null,
      profile: null,
      syncStatus: 'idle',
      syncError: null,
    });
    await queryClient.invalidateQueries();
  },
}));
