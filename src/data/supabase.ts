import { createClient } from '@supabase/supabase-js';

import { kvStorage } from './kvStorage';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export function isSupabaseConfigured(): boolean {
  return (
    SUPABASE_URL.startsWith('https://') &&
    SUPABASE_ANON_KEY.length > 20
  );
}

const mmkvAuthStorage = {
  getItem: (key: string): string | null => kvStorage.getString(key) ?? null,
  setItem: (key: string, value: string): void => {
    kvStorage.setString(key, value);
  },
  removeItem: (key: string): void => {
    kvStorage.remove(key);
  },
};

export const supabase = createClient(
  isSupabaseConfigured() ? SUPABASE_URL : 'https://placeholder.supabase.co',
  isSupabaseConfigured() ? SUPABASE_ANON_KEY : 'placeholder-anon-key-not-configured',
  {
    auth: {
      storage: mmkvAuthStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);
