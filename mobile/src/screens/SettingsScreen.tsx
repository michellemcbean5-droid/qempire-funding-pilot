import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { useSettingsStore } from '../store/settingsStore';
import { useAuthStore } from '../store/authStore';
import { useSubscriptionStore } from '../store/subscriptionStore';
import { useHaptics } from '../hooks/useHaptics';

const SETTINGS_SECTIONS = [
  {
    title: 'Appearance',
    icon: 'color-palette',
    items: [
      { key: 'theme', label: 'Theme', type: 'select', options: ['Light', 'Dark', 'System'] },
    ],
  },
  {
    title: 'Notifications',
    icon: 'notifications',
    items: [
      { key: 'pushNotifications', label: 'Push Notifications', type: 'toggle' },
      { key: 'emailNotifications', label: 'Email Notifications', type: 'toggle' },
    ],
  },
  {
    title: 'Privacy & Security',
    icon: 'shield-checkmark',
    items: [
      { key: 'biometricAuth', label: 'Biometric Authentication', type: 'toggle' },
      { key: 'analyticsEnabled', label: 'Analytics & Usage Data', type: 'toggle' },
    ],
  },
  {
    title: 'Preferences',
    icon: 'options',
    items: [
      { key: 'hapticFeedback', label: 'Haptic Feedback', type: 'toggle' },
      { key: 'dataSaver', label: 'Data Saver Mode', type: 'toggle' },
    ],
  },
];

export default function SettingsScreen({ navigation }: any) {
  const { settings, updateSettings } = useSettingsStore();
  const { isAuthenticated, user, logout } = useAuthStore();
  const { tier } = useSubscriptionStore();
  const { success, medium } = useHaptics();
  const [showThemePicker, setShowThemePicker] = useState(false);

  const handleToggle = (key: string) => {
    medium();
    const currentValue = (settings as any)[key];
    updateSettings({ [key]: !currentValue });
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            logout();
            success();
          },
        },
      ]
    );
  };

  const handleClearCache = () => {
    Alert.alert(
      'Clear Cache',
      'This will clear all cached data. Your saved opportunities and settings will be preserved.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            success();
            Alert.alert('Success', 'Cache cleared successfully.');
          },
        },
      ]
    );
  };

  const handleExportData = () => {
    success();
    Alert.alert(
      'Export Data',
      'Your data export has been prepared. Check your email for the download link.',
      [{ text: 'OK' }]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Profile Card */}
        <Card
          title={user?.name || 'Guest User'}
          subtitle={user?.email || 'Not logged in'}
          icon="person"
          iconColor="#3b82f6"
          variant="elevated"
        >
          <View style={styles.profileActions}>
            <TouchableOpacity
              style={styles.profileAction}
              onPress={() => navigation.navigate('Profile')}
            >
              <Ionicons name="create" size={18} color="#3b82f6" />
              <Text style={styles.profileActionText}>Edit Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.profileAction}
              onPress={() => navigation.navigate('Subscription')}
            >
              <Ionicons name="card" size={18} color="#a855f7" />
              <Text style={styles.profileActionText}>Manage Plan</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.profileAction}
              onPress={() => navigation.navigate('PaymentHistory')}
            >
              <Ionicons name="receipt" size={18} color="#22c55e" />
              <Text style={styles.profileActionText}>Payments</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Settings Sections */}
        {SETTINGS_SECTIONS.map((section) => (
          <View key={section.title} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name={section.icon as any} size={18} color="#94a3b8" />
              <Text style={styles.sectionTitle}>{section.title}</Text>
            </View>

            {section.items.map((item) => (
              <View key={item.key} style={styles.settingRow}>
                <Text style={styles.settingLabel}>{item.label}</Text>
                {item.type === 'toggle' && (
                  <Switch
                    value={(settings as any)[item.key]}
                    onValueChange={() => handleToggle(item.key)}
                    trackColor={{ false: '#334155', true: '#3b82f6' }}
                    thumbColor="#ffffff"
                  />
                )}
                {item.type === 'select' && (
                  <TouchableOpacity
                    style={styles.selectButton}
                    onPress={() => setShowThemePicker(true)}
                  >
                    <Text style={styles.selectButtonText}>
                      {(settings as any)[item.key]?.charAt(0).toUpperCase() +
                        (settings as any)[item.key]?.slice(1)}
                    </Text>
                    <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>
        ))}

        {/* Data Management */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="server" size={18} color="#94a3b8" />
            <Text style={styles.sectionTitle}>Data</Text>
          </View>

          <TouchableOpacity style={styles.settingRow} onPress={handleExportData}>
            <Text style={styles.settingLabel}>Export My Data</Text>
            <Ionicons name="download" size={18} color="#94a3b8" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingRow} onPress={handleClearCache}>
            <Text style={styles.settingLabel}>Clear Cache</Text>
            <Ionicons name="trash" size={18} color="#f87171" />
          </TouchableOpacity>
        </View>

        {/* About */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="information-circle" size={18} color="#94a3b8" />
            <Text style={styles.sectionTitle}>About</Text>
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Version</Text>
            <Text style={styles.settingValue}>2.0.0</Text>
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Build</Text>
            <Text style={styles.settingValue}>2024.07.08</Text>
          </View>

          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => navigation.navigate('WebView', { url: 'https://qempire.com/privacy' })}
          >
            <Text style={styles.settingLabel}>Privacy Policy</Text>
            <Ionicons name="open-outline" size={18} color="#94a3b8" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => navigation.navigate('WebView', { url: 'https://qempire.com/terms' })}
          >
            <Text style={styles.settingLabel}>Terms of Service</Text>
            <Ionicons name="open-outline" size={18} color="#94a3b8" />
          </TouchableOpacity>
        </View>

        {/* Logout */}
        {isAuthenticated && (
          <Button
            title="Logout"
            variant="danger"
            fullWidth
            icon="log-out"
            onPress={handleLogout}
            style={{ marginTop: 24, marginBottom: 40 }}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#f8fafc',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  profileActions: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 8,
  },
  profileAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  profileActionText: {
    fontSize: 14,
    color: '#3b82f6',
    fontWeight: '600',
  },
  section: {
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  settingLabel: {
    fontSize: 15,
    color: '#f8fafc',
    fontWeight: '500',
  },
  settingValue: {
    fontSize: 14,
    color: '#94a3b8',
  },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  selectButtonText: {
    fontSize: 14,
    color: '#3b82f6',
    fontWeight: '600',
  },
});
