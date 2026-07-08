import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Platform,
  Alert,
  Text,
  TouchableOpacity,
} from 'react-native';
import { WebView } from 'react-native-webview';
import * as Linking from 'expo-linking';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { MobileAds } from 'react-native-google-mobile-ads';
import { useNotifications } from './hooks/useNotifications';
import { useIAP } from './hooks/useIAP';
import { useSubscriptionStore } from './store/subscriptionStore';
import AdBanner from './components/AdBanner';
import SubscriptionScreen from './screens/SubscriptionScreen';

// Configure push notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// AdMob Test IDs (replace with production IDs before release)
const AD_UNIT_IDS = {
  ios: 'ca-app-pub-3940256099942544/2934735716',
  android: 'ca-app-pub-3940256099942544/6300978111',
};

const WEB_APP_URL = __DEV__
  ? 'http://localhost:5173'
  : 'https://qempire-funding-pilot.vercel.app';

export default function App() {
  const webViewRef = useRef<WebView>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSubscription, setShowSubscription] = useState(false);
  const { tier } = useSubscriptionStore();

  const { scheduleLocalNotification } = useNotifications();
  const { requestSubscription } = useIAP();

  // Initialize AdMob
  useEffect(() => {
    if (tier === 'free') {
      MobileAds().initialize().catch(console.warn);
    }
  }, [tier]);

  // Handle deep links
  useEffect(() => {
    const subscription = Linking.addEventListener('url', (event) => {
      const { url } = event;
      if (url && webViewRef.current) {
        // Navigate WebView to deep link path
        const path = url.replace('qempire-funding://', '/');
        webViewRef.current.injectJavaScript(`
          window.history.pushState(null, null, '${path}');
          window.dispatchEvent(new PopStateEvent('popstate'));
        `);
      }
    });

    // Handle initial URL
    Linking.getInitialURL().then((url) => {
      if (url && webViewRef.current) {
        const path = url.replace('qempire-funding://', '/');
        webViewRef.current.injectJavaScript(`
          window.history.pushState(null, null, '${path}');
          window.dispatchEvent(new PopStateEvent('popstate'));
        `);
      }
    });

    return () => subscription.remove();
  }, []);

  // Handle push notification taps
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = response.notification.request.content.data;
        if (data?.url && webViewRef.current) {
          webViewRef.current.injectJavaScript(`
            window.location.href = '${data.url}';
          `);
        }
      }
    );

    return () => subscription.remove();
  }, []);

  // Post native capabilities to WebView
  const handleWebViewMessage = (event: any) => {
    try {
      const message = JSON.parse(event.nativeEvent.data);
      switch (message.type) {
        case 'REQUEST_SUBSCRIPTION':
          setShowSubscription(true);
          break;
        case 'SCHEDULE_NOTIFICATION':
          scheduleLocalNotification(
            message.title,
            message.body,
            message.data,
            message.delaySeconds
          );
          break;
        case 'GET_TIER':
          webViewRef.current?.injectJavaScript(`
            window.postMessage(JSON.stringify({ type: 'TIER_RESPONSE', tier: '${tier}' }), '*');
          `);
          break;
      }
    } catch (e) {
      console.warn('WebView message parse error:', e);
    }
  };

  const injectedJavaScript = `
    window.__NATIVE_BRIDGE__ = {
      tier: '${tier}',
      platform: '${Platform.OS}',
      version: '${Constants.expoConfig?.version || '1.0.0'}',
      requestSubscription: () => {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'REQUEST_SUBSCRIPTION' }));
      },
      scheduleNotification: (title, body, data, delaySeconds) => {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'SCHEDULE_NOTIFICATION',
          title,
          body,
          data,
          delaySeconds
        }));
      },
      getTier: () => {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'GET_TIER' }));
        return new Promise((resolve) => {
          const handler = (event) => {
            const msg = JSON.parse(event.data);
            if (msg.type === 'TIER_RESPONSE') {
              window.removeEventListener('message', handler);
              resolve(msg.tier);
            }
          };
          window.addEventListener('message', handler);
        });
      }
    };
    true;
  `;

  const handleReload = () => {
    setError(null);
    setLoading(true);
    webViewRef.current?.reload();
  };

  if (showSubscription) {
    return (
      <SubscriptionScreen
        onClose={() => setShowSubscription(false)}
        onSubscribe={async (sku) => {
          try {
            await requestSubscription(sku);
            setShowSubscription(false);
            Alert.alert('Success', 'Subscription activated!');
          } catch (err) {
            Alert.alert('Error', 'Subscription failed. Please try again.');
          }
        }}
      />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#0f172a"
      />
      <View style={styles.webviewContainer}>
        <WebView
          ref={webViewRef}
          source={{ uri: WEB_APP_URL }}
          style={styles.webview}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          onError={(syntheticEvent) => {
            const { nativeEvent } = syntheticEvent;
            setError(nativeEvent.description || 'Failed to load');
            setLoading(false);
          }}
          onMessage={handleWebViewMessage}
          injectedJavaScript={injectedJavaScript}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          cacheEnabled={true}
          pullToRefreshEnabled={true}
          allowsBackForwardNavigationGestures={true}
          startInLoadingState={true}
          renderError={(errorName) => (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>Failed to load</Text>
              <Text style={styles.errorSubtext}>{errorName}</Text>
              <TouchableOpacity style={styles.retryButton} onPress={handleReload}>
                <Text style={styles.retryButtonText}>Retry</Text>
              </TouchableOpacity>
            </View>
          )}
        />
        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#3b82f6" />
          </View>
        )}
      </View>
      {tier === 'free' && Platform.OS !== 'web' && (
        <AdBanner
          unitId={
            Platform.OS === 'ios'
              ? AD_UNIT_IDS.ios
              : AD_UNIT_IDS.android
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  webviewContainer: {
    flex: 1,
    position: 'relative',
  },
  webview: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    padding: 24,
  },
  errorText: {
    color: '#f87171',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  errorSubtext: {
    color: '#94a3b8',
    fontSize: 14,
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
