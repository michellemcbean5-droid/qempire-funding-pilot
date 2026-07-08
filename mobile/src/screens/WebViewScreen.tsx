import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../components/Card';
import { Button } from '../components/Button';

export default function WebViewScreen({ route, navigation }: any) {
  const { url, title } = route.params || { url: 'https://qempire.com', title: 'Web View' };

  const handleOpenBrowser = () => {
    Linking.openURL(url);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#94a3b8" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{title || 'Web View'}</Text>
        <TouchableOpacity onPress={handleOpenBrowser} style={styles.openButton}>
          <Ionicons name="open-outline" size={22} color="#94a3b8" />
        </TouchableOpacity>
      </View>

      <View style={styles.webViewContainer}>
        <Card icon="globe" iconColor="#3b82f6" title={title || 'External Link'}>
          <Text style={styles.urlText}>{url}</Text>
          <Text style={styles.description}>
            This content is being displayed in an external browser view.
          </Text>
          <Button
            title="Open in Browser"
            onPress={handleOpenBrowser}
            variant="primary"
            icon="open-outline"
            fullWidth
            style={{ marginTop: 16 }}
          />
        </Card>

        <Card icon="information-circle" iconColor="#f59e0b" title="About External Links">
          <Text style={styles.infoText}>
            For security and performance, external links open in your default browser. 
            Your data stays within the Q-Empire app.
          </Text>
        </Card>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1e293b',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#f8fafc',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 16,
  },
  openButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1e293b',
    justifyContent: 'center',
    alignItems: 'center',
  },
  webViewContainer: {
    flex: 1,
    padding: 16,
  },
  urlText: {
    fontSize: 14,
    color: '#3b82f6',
    marginBottom: 8,
    fontFamily: 'monospace',
  },
  description: {
    fontSize: 14,
    color: '#94a3b8',
    lineHeight: 20,
  },
  infoText: {
    fontSize: 14,
    color: '#cbd5e1',
    lineHeight: 20,
  },
});
