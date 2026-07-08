import { useCallback } from 'react';
import { Haptics } from 'react-native';
import * as HapticsExpo from 'expo-haptics';

export function useHaptics() {
  const light = useCallback(() => {
    try {
      HapticsExpo.impactAsync(HapticsExpo.ImpactFeedbackStyle.Light);
    } catch {
      // Fallback silently
    }
  }, []);

  const medium = useCallback(() => {
    try {
      HapticsExpo.impactAsync(HapticsExpo.ImpactFeedbackStyle.Medium);
    } catch {
      // Fallback silently
    }
  }, []);

  const heavy = useCallback(() => {
    try {
      HapticsExpo.impactAsync(HapticsExpo.ImpactFeedbackStyle.Heavy);
    } catch {
      // Fallback silently
    }
  }, []);

  const success = useCallback(() => {
    try {
      HapticsExpo.notificationAsync(HapticsExpo.NotificationFeedbackType.Success);
    } catch {
      // Fallback silently
    }
  }, []);

  const error = useCallback(() => {
    try {
      HapticsExpo.notificationAsync(HapticsExpo.NotificationFeedbackType.Error);
    } catch {
      // Fallback silently
    }
  }, []);

  return { light, medium, heavy, success, error };
}
