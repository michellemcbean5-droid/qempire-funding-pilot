import { useCallback } from 'react';
import { Clipboard } from 'react-native';
import * as ClipboardExpo from 'expo-clipboard';

export function useClipboard() {
  const copy = useCallback(async (text: string) => {
    try {
      await ClipboardExpo.setStringAsync(text);
      return true;
    } catch {
      // Fallback for older RN
      Clipboard.setString(text);
      return true;
    }
  }, []);

  const paste = useCallback(async () => {
    try {
      return await ClipboardExpo.getStringAsync();
    } catch {
      return '';
    }
  }, []);

  return { copy, paste };
}
