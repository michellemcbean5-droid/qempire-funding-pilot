import { MMKV } from 'react-native-mmkv';

export const storage = new MMKV({
  id: 'qempire-storage',
  encryptionKey: 'qempire-secure-storage-key-2024',
});

export const mmkvStorage = {
  setItem: (key: string, value: string) => {
    storage.set(key, value);
  },
  getItem: (key: string): string | null => {
    const value = storage.getString(key);
    return value ?? null;
  },
  removeItem: (key: string) => {
    storage.delete(key);
  },
};
