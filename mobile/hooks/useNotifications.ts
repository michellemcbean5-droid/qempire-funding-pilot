import React, { useEffect, useCallback } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';

export function useNotifications() {
  const registerForPushNotifications = useCallback(async () => {
    if (Platform.OS === 'web') {
      return null;
    }

    if (!Device.isDevice) {
      console.warn('Must use physical device for Push Notifications');
      return null;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('Failed to get push token for push notification!');
      return null;
    }

    const token = await Notifications.getExpoPushTokenAsync({
      projectId: Constants.expoConfig?.extra?.eas?.projectId,
    });

    console.log('Expo Push Token:', token.data);
    return token.data;
  }, []);

  const scheduleLocalNotification = useCallback(
    async (
      title: string,
      body: string,
      data: Record<string, any> = {},
      delaySeconds: number = 0
    ) => {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: 'default',
        },
        trigger: delaySeconds > 0 ? { seconds: delaySeconds } : null,
      });
    },
    []
  );

  const cancelAllNotifications = useCallback(async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }, []);

  useEffect(() => {
    registerForPushNotifications();
  }, [registerForPushNotifications]);

  return {
    registerForPushNotifications,
    scheduleLocalNotification,
    cancelAllNotifications,
  };
}
