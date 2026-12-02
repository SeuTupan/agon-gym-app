interface KVStore {
  getString(key: string): string | undefined;
  set(key: string, value: string): void;
  delete(key: string): void;
}

class MemoryKVStore implements KVStore {
  private readonly store = new Map<string, string>();

  getString(key: string): string | undefined {
    return this.store.get(key);
  }

  set(key: string, value: string): void {
    this.store.set(key, value);
  }

  delete(key: string): void {
    this.store.delete(key);
  }
}

function createBackingStore(): KVStore {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mmkvMod = require('react-native-mmkv') as {
      createMMKV?: (opts?: { id?: string }) => {
        getString: (k: string) => string | undefined;
        set: (k: string, v: string) => void;
        remove?: (k: string) => boolean;
        delete?: (k: string) => void;
      };
      MMKV?: new (opts?: { id?: string }) => {
        getString: (k: string) => string | undefined;
        set: (k: string, v: string) => void;
        delete: (k: string) => void;
      };
    };

    if (typeof mmkvMod.createMMKV === 'function') {
      const instance = mmkvMod.createMMKV({ id: 'agon-kv' });
      return {
        getString: (k) => instance.getString(k),
        set: (k, v) => instance.set(k, v),
        delete: (k) => {
          if (typeof instance.remove === 'function') {
            instance.remove(k);
          } else if (typeof instance.delete === 'function') {
            instance.delete(k);
          }
        },
      };
    }

    if (typeof mmkvMod.MMKV === 'function') {
      const instance = new mmkvMod.MMKV({ id: 'agon-kv' });
      return {
        getString: (k) => instance.getString(k),
        set: (k, v) => instance.set(k, v),
        delete: (k) => instance.delete(k),
      };
    }
  } catch {
    // Safe fallback when native Nitro/MMKV binary is not linked (e.g. Jest / Expo Go)
  }

  return new MemoryKVStore();
}

const backingStore = createBackingStore();

export const kvStorage = {
  getString(key: string): string | undefined {
    return backingStore.getString(key);
  },
  setString(key: string, value: string): void {
    backingStore.set(key, value);
  },
  getJSON<T>(key: string): T | null {
    const raw = backingStore.getString(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },
  setJSON<T>(key: string, value: T): void {
    backingStore.set(key, JSON.stringify(value));
  },
  remove(key: string): void {
    backingStore.delete(key);
  },
};
