import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme, NavigatorScreenParams, LinkingOptions } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';

import HomeScreen from './src/screens/HomeScreen';
import FundingDetailScreen from './src/screens/FundingDetailScreen';
import PortfolioScreen from './src/screens/PortfolioScreen';
import AIScreen from './src/screens/AIScreen';
import InsightsScreen from './src/screens/InsightsScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import SubscriptionScreen from './src/screens/SubscriptionScreen';
import PaymentHistoryScreen from './src/screens/PaymentHistoryScreen';
import ApplicationEditorScreen from './src/screens/ApplicationEditorScreen';
import AnalyticsScreen from './src/screens/AnalyticsScreen';
import WebViewScreen from './src/screens/WebViewScreen';

import { useNotificationStore } from './src/store/notificationStore';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

export type MainTabParamList = {
  Home: undefined;
  Portfolio: undefined;
  AI: undefined;
  Insights: undefined;
  More: undefined;
};

export type RootStackParamList = {
  Main: NavigatorScreenParams<MainTabParamList>;
  FundingDetail: { id: string };
  Notifications: undefined;
  Profile: undefined;
  Subscription: undefined;
  PaymentHistory: undefined;
  ApplicationEditor: { opportunityId: string };
  Analytics: undefined;
  WebView: { url: string; title?: string };
};

const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['qempire-funding://', 'https://qempire.com'],
  config: {
    screens: {
      Main: {
        screens: {
          Home: 'home',
          Portfolio: 'portfolio',
          AI: 'ai',
          Insights: 'insights',
          More: 'more',
        },
      },
      FundingDetail: 'funding/:id',
      Notifications: 'notifications',
      Profile: 'profile',
      Subscription: 'subscription',
      PaymentHistory: 'payments/history',
      ApplicationEditor: 'apply/:opportunityId',
      Analytics: 'analytics',
      WebView: 'webview',
    },
  },
};

const customDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#0f172a',
    card: '#1e293b',
    text: '#f8fafc',
    border: '#334155',
    primary: '#3b82f6',
    notification: '#3b82f6',
  },
};

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="HomeMain" component={HomeScreen} />
      <Stack.Screen name="FundingDetail" component={FundingDetailScreen} />
      <Stack.Screen name="ApplicationEditor" component={ApplicationEditorScreen} />
      <Stack.Screen name="Subscription" component={SubscriptionScreen} />
    </Stack.Navigator>
  );
}

function PortfolioStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="PortfolioMain" component={PortfolioScreen} />
      <Stack.Screen name="FundingDetail" component={FundingDetailScreen} />
      <Stack.Screen name="ApplicationEditor" component={ApplicationEditorScreen} />
      <Stack.Screen name="Subscription" component={SubscriptionScreen} />
    </Stack.Navigator>
  );
}

function AIStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="AIMain" component={AIScreen} />
      <Stack.Screen name="Subscription" component={SubscriptionScreen} />
    </Stack.Navigator>
  );
}

function InsightsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="InsightsMain" component={InsightsScreen} />
      <Stack.Screen name="Subscription" component={SubscriptionScreen} />
    </Stack.Navigator>
  );
}

function AnalyticsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="AnalyticsMain" component={AnalyticsScreen} />
      <Stack.Screen name="Subscription" component={SubscriptionScreen} />
    </Stack.Navigator>
  );
}

function SettingsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="SettingsMain" component={SettingsScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="Subscription" component={SubscriptionScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="PaymentHistory" component={PaymentHistoryScreen} />
      <Stack.Screen name="Analytics" component={AnalyticsScreen} />
      <Stack.Screen name="WebView" component={WebViewScreen} />
    </Stack.Navigator>
  );
}

function TabBarIcon({ focused, icon, label }: { focused: boolean; icon: string; label: string }) {
  return (
    <View style={styles.tabItem}>
      <Ionicons name={icon as any} size={22} color={focused ? '#3b82f6' : '#64748b'} />
      <Text style={[styles.tabLabel, focused && styles.tabLabelFocused]}>{label}</Text>
      {label === 'More' && <SettingsBadge />}
    </View>
  );
}

function SettingsBadge() {
  const { unreadCount } = useNotificationStore();
  if (unreadCount === 0) return null;
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
    </View>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeStack}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabBarIcon focused={focused} icon={focused ? 'home' : 'home-outline'} label="Home" />
          ),
        }}
      />
      <Tab.Screen
        name="Portfolio"
        component={PortfolioStack}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabBarIcon focused={focused} icon={focused ? 'briefcase' : 'briefcase-outline'} label="Portfolio" />
          ),
        }}
      />
      <Tab.Screen
        name="AI"
        component={AIStack}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabBarIcon focused={focused} icon={focused ? 'sparkles' : 'sparkles-outline'} label="AI" />
          ),
        }}
      />
      <Tab.Screen
        name="Insights"
        component={InsightsStack}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabBarIcon focused={focused} icon={focused ? 'bulb' : 'bulb-outline'} label="Insights" />
          ),
        }}
      />
      <Tab.Screen
        name="More"
        component={SettingsStack}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabBarIcon focused={focused} icon={focused ? 'grid' : 'grid-outline'} label="More" />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer linking={linking} theme={customDarkTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Subscription" component={SubscriptionScreen} />
        <Stack.Screen name="PaymentHistory" component={PaymentHistoryScreen} />
        <Stack.Screen name="FundingDetail" component={FundingDetailScreen} />
        <Stack.Screen name="ApplicationEditor" component={ApplicationEditorScreen} />
        <Stack.Screen name="Analytics" component={AnalyticsScreen} />
        <Stack.Screen name="WebView" component={WebViewScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#1e293b',
    borderTopWidth: 1,
    borderTopColor: '#334155',
    height: 64,
    paddingBottom: 4,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  tabLabel: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
    fontWeight: '500',
  },
  tabLabelFocused: {
    color: '#3b82f6',
    fontWeight: '600',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
});
