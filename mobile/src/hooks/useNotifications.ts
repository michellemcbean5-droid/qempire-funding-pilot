import { useEffect, useCallback } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { useNotificationStore } from '../store/notificationStore';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export function useNotifications() {
  const { setPushToken, addNotification } = useNotificationStore();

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

    try {
      const token = await Notifications.getExpoPushTokenAsync({
        projectId: Constants.expoConfig?.extra?.eas?.projectId,
      });
      setPushToken(token.data);
      console.log('Expo Push Token:', token.data);
      return token.data;
    } catch (error) {
      console.warn('Error getting push token:', error);
      return null;
    }
  }, [setPushToken]);

  const scheduleLocalNotification = useCallback(
    async (
      title: string,
      body: string,
      data: Record<string, any> = {},
      delaySeconds: number = 0
    ) => {
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: 'default',
          badge: 1,
        },
        trigger:
          delaySeconds > 0
            ? {
                type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
                seconds: delaySeconds,
              }
            : null,
      });

      addNotification({
        id: `local-${id}`,
        title,
        body,
        type: data.type || 'system',
        read: false,
        data,
        createdAt: new Date().toISOString(),
      });

      return id;
    },
    [addNotification]
  );

  const scheduleFundingDeadlineReminder = useCallback(
    async (fundingTitle: string, deadline: string, opportunityId: string) => {
      const deadlineDate = new Date(deadline);
      const now = new Date();
      const daysUntil = Math.ceil((deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      if (daysUntil <= 0) return;

      // Reminder 3 days before
      if (daysUntil > 3) {
        await scheduleLocalNotification(
          `Funding Deadline Approaching`,
          `"${fundingTitle}" deadline is in 3 days. Don't miss out!`,
          { type: 'deadline', opportunityId, screen: 'FundingDetail' },
          (daysUntil - 3) * 24 * 60 * 60
        );
      }

      // Reminder 1 day before
      if (daysUntil > 1) {
        await scheduleLocalNotification(
          `Last Chance: ${fundingTitle}`,
          `Application deadline is tomorrow. Complete your application now!`,
          { type: 'deadline', opportunityId, screen: 'FundingDetail' },
          (daysUntil - 1) * 24 * 60 * 60
        );
      }
    },
    [scheduleLocalNotification]
  );

  const cancelAllNotifications = useCallback(async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    await Notifications.setBadgeCountAsync(0);
  }, []);

  const cancelNotification = useCallback(async (identifier: string) => {
    await Notifications.cancelScheduledNotificationAsync(identifier);
  }, []);

  useEffect(() => {
    registerForPushNotifications();

    // Listen for notification responses (taps)
    const responseSubscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = response.notification.request.content.data;
        console.log('Notification tapped:', data);
        // Navigation will be handled by the navigation ref
      }
    );

    // Listen for received notifications while app is foregrounded
    const receivedSubscription = Notifications.addNotificationReceivedListener(
      (notification) => {
        const { title, body, data } = notification.request.content;
        addNotification({
          id: `received-${Date.now()}`,
          title: title || 'Notification',
          body: body || '',
          type: data?.type || 'system',
          read: false,
          data,
          createdAt: new Date().toISOString(),
        });
      }
    );

    return () => {
      responseSubscription.remove();
      receivedSubscription.remove();
    };
  }, [registerForPushNotifications, addNotification]);

  return {
    registerForPushNotifications,
    scheduleLocalNotification,
    scheduleFundingDeadlineReminder,
    cancelAllNotifications,
    cancelNotification,
  };
}
