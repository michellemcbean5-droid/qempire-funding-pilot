import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface UpgradePromptProps {
  tier: string;
  feature: string;
  onUpgrade: () => void;
  onDismiss: () => void;
  variant?: 'banner' | 'modal' | 'inline';
}

export const UpgradePrompt: React.FC<UpgradePromptProps> = ({
  tier,
  feature,
  onUpgrade,
  onDismiss,
  variant = 'banner',
}) => {
  if (variant === 'inline') {
    return (
      <View style={styles.inlineContainer}>
        <Ionicons name="sparkles" size={20} color="#3b82f6" />
        <Text style={styles.inlineText}>
          Upgrade to Pro for {feature}
        </Text>
        <TouchableOpacity onPress={onUpgrade}>
          <Text style={styles.inlineLink}>Upgrade</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (variant === 'modal') {
    return (
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalIcon}>
            <Ionicons name="rocket" size={40} color="#3b82f6" />
          </View>
          <Text style={styles.modalTitle}>Unlock {feature}</Text>
          <Text style={styles.modalDescription}>
            You're on the {tier} plan. Upgrade to access this powerful feature and more.
          </Text>
          <TouchableOpacity style={styles.modalButton} onPress={onUpgrade}>
            <Text style={styles.modalButtonText}>Upgrade Now</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.modalDismiss} onPress={onDismiss}>
            <Text style={styles.modalDismissText}>Maybe Later</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Banner variant
  return (
    <View style={styles.banner}>
      <Ionicons name="sparkles" size={20} color="#3b82f6" />
      <View style={styles.bannerContent}>
        <Text style={styles.bannerTitle}>Unlock {feature}</Text>
        <Text style={styles.bannerSubtitle}>Upgrade your plan to access this feature</Text>
      </View>
      <TouchableOpacity style={styles.bannerButton} onPress={onUpgrade}>
        <Text style={styles.bannerButtonText}>Upgrade</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={onDismiss}>
        <Ionicons name="close" size={20} color="#94a3b8" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    padding: 12,
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  bannerContent: {
    flex: 1,
    marginLeft: 12,
  },
  bannerTitle: {
    color: '#f8fafc',
    fontSize: 14,
    fontWeight: '600',
  },
  bannerSubtitle: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 2,
  },
  bannerButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 8,
  },
  bannerButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  inlineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    padding: 12,
    borderRadius: 8,
    marginVertical: 8,
  },
  inlineText: {
    color: '#cbd5e1',
    fontSize: 14,
    flex: 1,
    marginLeft: 8,
  },
  inlineLink: {
    color: '#3b82f6',
    fontSize: 14,
    fontWeight: '600',
  },
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    zIndex: 1000,
  },
  modalContainer: {
    backgroundColor: '#1e293b',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  modalIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#f8fafc',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalDescription: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  modalButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  modalDismiss: {
    paddingVertical: 12,
  },
  modalDismissText: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: '600',
  },
});
