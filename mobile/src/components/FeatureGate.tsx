import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface FeatureGateProps {
  requiredTier: 'free' | 'basic' | 'pro' | 'elite';
  currentTier: string;
  featureName: string;
  onUpgrade: () => void;
  children: React.ReactNode;
}

const TIER_ORDER = ['free', 'basic', 'pro', 'elite'];

export const FeatureGate: React.FC<FeatureGateProps> = ({
  requiredTier,
  currentTier,
  featureName,
  onUpgrade,
  children,
}) => {
  const currentIndex = TIER_ORDER.indexOf(currentTier);
  const requiredIndex = TIER_ORDER.indexOf(requiredTier);

  if (currentIndex >= requiredIndex) {
    return <>{children}</>;
  }

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Ionicons name="lock-closed" size={32} color="#3b82f6" />
      </View>
      <Text style={styles.title}>Premium Feature</Text>
      <Text style={styles.description}>
        {featureName} requires a {requiredTier.charAt(0).toUpperCase() + requiredTier.slice(1)} subscription or higher.
      </Text>
      <TouchableOpacity style={styles.button} onPress={onUpgrade}>
        <Text style={styles.buttonText}>Upgrade to Unlock</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#0f172a',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#f8fafc',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  button: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
