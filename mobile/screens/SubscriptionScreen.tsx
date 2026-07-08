import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Platform,
} from 'react-native';
import { useSubscriptionStore } from '../store/subscriptionStore';

interface SubscriptionScreenProps {
  onClose: () => void;
  onSubscribe: (sku: string) => Promise<void>;
}

const TIERS = [
  {
    id: 'free',
    sku: '',
    name: 'Free',
    price: '$0',
    period: '/month',
    description: 'Get started with basic funding discovery',
    features: [
      '5 funding searches per month',
      'Basic application templates',
      'Community support',
      'Ad-supported experience',
    ],
    cta: 'Current Plan',
    highlighted: false,
  },
  {
    id: 'pro',
    sku: Platform.select({
      ios: 'com.qempire.fundingpilot.pro',
      android: 'com.qempire.fundingpilot.pro',
      default: 'com.qempire.fundingpilot.pro',
    }) || 'com.qempire.fundingpilot.pro',
    name: 'Pro',
    price: '$29',
    period: '/month',
    description: 'Unlock full funding automation power',
    features: [
      'Unlimited funding searches',
      'AI-powered application generation',
      'Bulk submission engine',
      'Automated email outreach',
      'Priority support',
      'No ads',
    ],
    cta: 'Upgrade to Pro',
    highlighted: true,
  },
  {
    id: 'enterprise',
    sku: Platform.select({
      ios: 'com.qempire.fundingpilot.enterprise',
      android: 'com.qempire.fundingpilot.enterprise',
      default: 'com.qempire.fundingpilot.enterprise',
    }) || 'com.qempire.fundingpilot.enterprise',
    name: 'Enterprise',
    price: '$99',
    period: '/month',
    description: 'For teams and agencies managing multiple clients',
    features: [
      'Everything in Pro',
      'Multi-user team seats',
      'Custom AI model training',
      'White-label options',
      'Dedicated account manager',
      'API access',
      'SLA guarantee',
    ],
    cta: 'Contact Sales',
    highlighted: false,
  },
];

const SubscriptionScreen: React.FC<SubscriptionScreenProps> = ({
  onClose,
  onSubscribe,
}) => {
  const { tier } = useSubscriptionStore();
  const [loading, setLoading] = React.useState<string | null>(null);

  const handleSubscribe = async (tierItem: typeof TIERS[0]) => {
    if (tierItem.id === 'free' || tierItem.id === tier) {
      onClose();
      return;
    }
    if (!tierItem.sku) return;

    setLoading(tierItem.id);
    try {
      await onSubscribe(tierItem.sku);
    } finally {
      setLoading(null);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeButtonText}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Choose Your Plan</Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.subtitle}>
          Unlock the full potential of AI-powered funding discovery
        </Text>

        {TIERS.map((tierItem) => (
          <View
            key={tierItem.id}
            style={[
              styles.tierCard,
              tierItem.highlighted && styles.tierCardHighlighted,
              tier === tierItem.id && styles.tierCardActive,
            ]}
          >
            {tierItem.highlighted && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Most Popular</Text>
              </View>
            )}
            {tier === tierItem.id && (
              <View style={[styles.badge, styles.badgeActive]}>
                <Text style={styles.badgeText}>Current</Text>
              </View>
            )}

            <View style={styles.tierHeader}>
              <Text style={styles.tierName}>{tierItem.name}</Text>
              <View style={styles.priceRow}>
                <Text style={styles.price}>{tierItem.price}</Text>
                <Text style={styles.period}>{tierItem.period}</Text>
              </View>
            </View>

            <Text style={styles.description}>{tierItem.description}</Text>

            <View style={styles.featuresList}>
              {tierItem.features.map((feature, index) => (
                <View key={index} style={styles.featureRow}>
                  <Text style={styles.checkmark}>✓</Text>
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={[
                styles.ctaButton,
                tierItem.highlighted && styles.ctaButtonHighlighted,
                tier === tierItem.id && styles.ctaButtonDisabled,
                loading === tierItem.id && styles.ctaButtonLoading,
              ]}
              onPress={() => handleSubscribe(tierItem)}
              disabled={loading === tierItem.id || tier === tierItem.id}
            >
              <Text
                style={[
                  styles.ctaButtonText,
                  tierItem.highlighted && styles.ctaButtonTextHighlighted,
                ]}
              >
                {loading === tierItem.id ? 'Processing...' : tierItem.cta}
              </Text>
            </TouchableOpacity>
          </View>
        ))}

        <Text style={styles.terms}>
          Subscriptions auto-renew. Cancel anytime in your platform store
          settings. Prices exclude applicable taxes.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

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
  closeButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    color: '#94a3b8',
    fontSize: 20,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#f8fafc',
    fontSize: 18,
    fontWeight: '700',
  },
  spacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  tierCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  tierCardHighlighted: {
    borderColor: '#3b82f6',
    borderWidth: 2,
  },
  tierCardActive: {
    borderColor: '#22c55e',
    borderWidth: 1,
  },
  badge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#3b82f6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeActive: {
    backgroundColor: '#22c55e',
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  tierHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  tierName: {
    color: '#f8fafc',
    fontSize: 22,
    fontWeight: '700',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  price: {
    color: '#f8fafc',
    fontSize: 28,
    fontWeight: '700',
  },
  period: {
    color: '#94a3b8',
    fontSize: 14,
    marginLeft: 2,
  },
  description: {
    color: '#94a3b8',
    fontSize: 14,
    marginBottom: 16,
  },
  featuresList: {
    marginBottom: 20,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  checkmark: {
    color: '#22c55e',
    fontSize: 14,
    fontWeight: '700',
    marginRight: 10,
    width: 20,
  },
  featureText: {
    color: '#cbd5e1',
    fontSize: 14,
    flex: 1,
  },
  ctaButton: {
    backgroundColor: '#334155',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  ctaButtonHighlighted: {
    backgroundColor: '#3b82f6',
  },
  ctaButtonDisabled: {
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#22c55e',
  },
  ctaButtonLoading: {
    opacity: 0.7,
  },
  ctaButtonText: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: '700',
  },
  ctaButtonTextHighlighted: {
    color: '#ffffff',
  },
  terms: {
    color: '#475569',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 18,
  },
});

export default SubscriptionScreen;
