import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Share,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Tabs } from '../components/Tabs';
import { useSubscriptionStore } from '../store/subscriptionStore';
import { useAuthStore } from '../store/authStore';
import { useClipboard } from '../hooks/useClipboard';
import { useHaptics } from '../hooks/useHaptics';
import StripePaymentSheet from '../components/payment/StripePaymentSheet';
import { getAmountForTier, getCurrencyForTier, recordLocalPayment } from '../api/stripePayments';

const TABS = [
  { key: 'tiers', label: 'Plans', icon: 'layers' },
  { key: 'promo', label: 'Promo Code', icon: 'ticket' },
  { key: 'referral', label: 'Referrals', icon: 'people' },
  { key: 'master', label: 'Master Code', icon: 'key' },
];

const TIERS = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    period: '/month',
    description: 'Get started with basic funding discovery',
    features: [
      '5 funding searches per month',
      'Basic application templates',
      'Community support',
      'Ad-supported experience',
      'Basic AI assistant (10/day)',
    ],
    cta: 'Current Plan',
    highlighted: false,
    color: '#64748b',
  },
  {
    id: 'basic',
    name: 'Basic',
    price: '$9.99',
    period: '/month',
    description: 'Essential tools for serious funding seekers',
    features: [
      '50 funding searches per month',
      'AI application drafts',
      'Email outreach templates',
      'Priority support',
      'No ads',
      'AI assistant (100/day)',
      'Document storage (20 files)',
    ],
    cta: 'Upgrade to Basic',
    highlighted: false,
    color: '#3b82f6',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$29.99',
    period: '/month',
    description: 'Unlock full funding automation power',
    features: [
      'Unlimited funding searches',
      'AI-powered application generation',
      'Bulk submission engine',
      'Automated email outreach sequences',
      'Priority support with 24h response',
      'AI assistant (1000/day)',
      'Document storage (100 files)',
      'Market analysis reports',
      'Deadline reminders',
    ],
    cta: 'Upgrade to Pro',
    highlighted: true,
    color: '#a855f7',
  },
  {
    id: 'elite',
    name: 'Elite',
    price: '$99.99',
    period: '/month',
    description: 'For teams and agencies managing multiple clients',
    features: [
      'Everything in Pro',
      'Multi-user team seats (up to 10)',
      'Custom AI model training',
      'White-label options',
      'Dedicated account manager',
      'API access (unlimited)',
      'SLA guarantee (99.9% uptime)',
      'Advanced analytics dashboard',
      'Custom integrations',
      'Quarterly strategy reviews',
    ],
    cta: 'Contact Sales',
    highlighted: false,
    color: '#22c55e',
  },
];

export default function SubscriptionScreen({ navigation }: any) {
  const [activeTab, setActiveTab] = useState('tiers');
  const [promoCode, setPromoCode] = useState('');
  const [masterCode, setMasterCode] = useState('');
  const [promoError, setPromoError] = useState('');
  const [promoSuccess, setPromoSuccess] = useState('');
  const [stripeError, setStripeError] = useState('');
  const { tier, applyPromoCode, verifyMasterCode, referralInfo, setReferralInfo, setTier } = useSubscriptionStore();
  const { user } = useAuthStore();
  const { copy } = useClipboard();
  const { success, medium } = useHaptics();

  const handlePromoSubmit = useCallback(() => {
    medium();
    setPromoError('');
    setPromoSuccess('');
    
    if (!promoCode.trim()) {
      setPromoError('Please enter a promo code');
      return;
    }

    const result = applyPromoCode(promoCode);
    if (result) {
      success();
      setPromoSuccess('Promo code applied successfully! Your tier has been upgraded.');
      setPromoCode('');
    } else {
      setPromoError('Invalid or expired promo code. Please try again.');
    }
  }, [promoCode, applyPromoCode, medium, success]);

  const handleMasterCodeSubmit = useCallback(() => {
    medium();
    setPromoError('');
    setPromoSuccess('');

    if (!masterCode.trim()) {
      setPromoError('Please enter the master access code');
      return;
    }

    const result = verifyMasterCode(masterCode);
    if (result) {
      success();
      setPromoSuccess('Master access verified! Elite tier unlocked.');
      setMasterCode('');
    } else {
      setPromoError('Invalid master code. Please contact support.');
    }
  }, [masterCode, verifyMasterCode, medium, success]);

  const handleReferralShare = useCallback(async () => {
    const code = referralInfo?.code || generateReferralCode();
    if (!referralInfo) {
      setReferralInfo({ code, referralsCount: 0, rewardsEarned: 0 });
    }
    
    try {
      await Share.share({
        message: `Get 50% off your first month of Q-Empire FundingPilot with my referral code: ${code}. AI-powered funding discovery for your business!`,
      });
      success();
    } catch (e) {
      // User cancelled share
    }
  }, [referralInfo, setReferralInfo, success]);

  const handleCopyReferral = useCallback(async () => {
    const code = referralInfo?.code || generateReferralCode();
    if (!referralInfo) {
      setReferralInfo({ code, referralsCount: 0, rewardsEarned: 0 });
    }
    await copy(code);
    success();
  }, [referralInfo, setReferralInfo, copy, success]);

  const handleStripeSuccess = useCallback((paymentIntentId: string, tierItem: typeof TIERS[0]) => {
    success();
    setTier(tierItem.id as any);
    recordLocalPayment({
      id: 'pay_' + Date.now(),
      paymentIntentId,
      amount: getAmountForTier(tierItem.id),
      currency: getCurrencyForTier(tierItem.id),
      status: 'succeeded',
      createdAt: new Date().toISOString(),
      description: `${tierItem.name} Subscription`,
    });
    Alert.alert('Payment Successful', `You are now subscribed to ${tierItem.name}!`);
    setStripeError('');
  }, [success, setTier]);

  const handleStripeError = useCallback((error: Error) => {
    setStripeError(error.message || 'Payment failed. Please try again.');
  }, []);

  const renderTierCard = (tierItem: typeof TIERS[0]) => {
    const isCurrent = tier === tierItem.id;
    
    return (
      <Card
        key={tierItem.id}
        variant={tierItem.highlighted ? 'highlighted' : 'default'}
        style={[
          styles.tierCard,
          isCurrent && styles.currentTierCard,
        ]}
      >
        {isCurrent && (
          <View style={[styles.currentBadge, { backgroundColor: tierItem.color }]}>
            <Text style={styles.currentBadgeText}>Current</Text>
          </View>
        )}
        
        <View style={styles.tierHeader}>
          <Text style={[styles.tierName, { color: tierItem.color }]}>
            {tierItem.name}
          </Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>{tierItem.price}</Text>
            <Text style={styles.period}>{tierItem.period}</Text>
          </View>
        </View>

        <Text style={styles.tierDescription}>{tierItem.description}</Text>

        <View style={styles.featuresList}>
          {tierItem.features.map((feature, index) => (
            <View key={index} style={styles.featureRow}>
              <Ionicons name="checkmark-circle" size={16} color={tierItem.color} />
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}
        </View>

        {tierItem.id !== 'free' && !isCurrent && (
          <View style={styles.stripeContainer}>
            <StripePaymentSheet
              amount={getAmountForTier(tierItem.id)}
              currency={getCurrencyForTier(tierItem.id)}
              label={`${tierItem.name} Subscription`}
              onSuccess={(id) => handleStripeSuccess(id, tierItem)}
              onError={handleStripeError}
              testMode={true}
            />
          </View>
        )}

        {stripeError && tierItem.id !== 'free' && !isCurrent && (
          <Text style={styles.stripeError}>{stripeError}</Text>
        )}

        <Button
          title={isCurrent ? 'Current Plan' : tierItem.cta}
          variant={isCurrent ? 'secondary' : tierItem.highlighted ? 'primary' : 'outline'}
          fullWidth
          disabled={isCurrent}
          onPress={() => {
            if (!isCurrent) {
              Alert.alert(
                'Upgrade',
                `Upgrade to ${tierItem.name}?`,
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Upgrade', onPress: () => {
                    // In production, initiate IAP
                    success();
                    Alert.alert('Success', `Upgraded to ${tierItem.name}!`);
                  }},
                ]
              );
            }
          }}
        />
      </Card>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack?.()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#94a3b8" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Subscription</Text>
        <View style={styles.spacer} />
      </View>

      <View style={styles.currentTierBanner}>
        <Badge text={tier.toUpperCase()} variant={
          tier === 'elite' ? 'success' : tier === 'pro' ? 'premium' : tier === 'basic' ? 'info' : 'default'
        } size="lg" />
        <Text style={styles.currentTierText}>
          You are on the {tier.charAt(0).toUpperCase() + tier.slice(1)} plan
        </Text>
      </View>

      <Tabs tabs={TABS} activeTab={activeTab} onChange={setActiveTab} variant="underline" />

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {activeTab === 'tiers' && (
          <View>
            {TIERS.map(renderTierCard)}
          </View>
        )}

        {activeTab === 'promo' && (
          <Card title="Redeem Promo Code" icon="ticket" iconColor="#f59e0b">
            <Text style={styles.promoDescription}>
              Have a promo code? Enter it below to unlock discounts or temporary tier upgrades.
            </Text>
            <TextInput
              style={styles.promoInput}
              value={promoCode}
              onChangeText={setPromoCode}
              placeholder="Enter promo code (e.g., FUNDING50)"
              placeholderTextColor="#64748b"
              autoCapitalize="characters"
              maxLength={20}
            />
            {promoError ? <Text style={styles.errorText}>{promoError}</Text> : null}
            {promoSuccess ? <Text style={styles.successText}>{promoSuccess}</Text> : null}
            <Button
              title="Apply Code"
              onPress={handlePromoSubmit}
              fullWidth
              icon="checkmark"
            />
            <View style={styles.promoHints}>
              <Text style={styles.hintText}>Available codes:</Text>
              <Text style={styles.hintCode}>FUNDING50 - 50% off Pro</Text>
              <Text style={styles.hintCode}>STARTUP2024 - Free Basic (14 days)</Text>
              <Text style={styles.hintCode}>QEMPIREPRO - 30% off Pro</Text>
            </View>
          </Card>
        )}

        {activeTab === 'referral' && (
          <Card title="Refer & Earn" icon="people" iconColor="#22c55e">
            <Text style={styles.promoDescription}>
              Share your referral code with friends and earn rewards. Each successful referral gives you 1 free month of Pro!
            </Text>
            <View style={styles.referralCodeBox}>
              <Text style={styles.referralCode}>
                {referralInfo?.code || generateReferralCode()}
              </Text>
              <TouchableOpacity onPress={handleCopyReferral} style={styles.copyButton}>
                <Ionicons name="copy" size={20} color="#3b82f6" />
              </TouchableOpacity>
            </View>
            <View style={styles.referralStats}>
              <View style={styles.referralStat}>
                <Text style={styles.referralStatNumber}>{referralInfo?.referralsCount || 0}</Text>
                <Text style={styles.referralStatLabel}>Referrals</Text>
              </View>
              <View style={styles.referralStat}>
                <Text style={styles.referralStatNumber}>{referralInfo?.rewardsEarned || 0}</Text>
                <Text style={styles.referralStatLabel}>Months Earned</Text>
              </View>
            </View>
            <Button
              title="Share Referral Code"
              onPress={handleReferralShare}
              fullWidth
              icon="share"
              variant="secondary"
            />
          </Card>
        )}

        {activeTab === 'master' && (
          <Card title="Master Access" icon="key" iconColor="#a855f7">
            <Text style={styles.promoDescription}>
              Enter your master access code to unlock Elite tier features. This is for authorized personnel only.
            </Text>
            <TextInput
              style={styles.promoInput}
              value={masterCode}
              onChangeText={setMasterCode}
              placeholder="Enter master access code"
              placeholderTextColor="#64748b"
              secureTextEntry
              autoCapitalize="none"
            />
            {promoError ? <Text style={styles.errorText}>{promoError}</Text> : null}
            {promoSuccess ? <Text style={styles.successText}>{promoSuccess}</Text> : null}
            <Button
              title="Verify Master Code"
              onPress={handleMasterCodeSubmit}
              fullWidth
              icon="shield-checkmark"
              variant="premium"
            />
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function generateReferralCode(): string {
  return 'REF-' + Math.random().toString(36).substring(2, 8).toUpperCase();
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
  },
  spacer: {
    width: 40,
  },
  currentTierBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: '#1e293b',
    gap: 8,
  },
  currentTierText: {
    fontSize: 14,
    color: '#cbd5e1',
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  tierCard: {
    marginBottom: 16,
  },
  currentTierCard: {
    borderColor: '#22c55e',
    borderWidth: 2,
  },
  currentBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  currentBadgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  tierHeader: {
    marginBottom: 8,
  },
  tierName: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  price: {
    fontSize: 28,
    fontWeight: '700',
    color: '#f8fafc',
  },
  period: {
    fontSize: 14,
    color: '#94a3b8',
    marginLeft: 4,
  },
  tierDescription: {
    fontSize: 14,
    color: '#94a3b8',
    marginBottom: 16,
    lineHeight: 20,
  },
  featuresList: {
    marginBottom: 20,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  featureText: {
    color: '#cbd5e1',
    fontSize: 14,
    marginLeft: 10,
    flex: 1,
  },
  promoDescription: {
    fontSize: 14,
    color: '#94a3b8',
    marginBottom: 16,
    lineHeight: 20,
  },
  stripeContainer: {
    marginBottom: 12,
  },
  stripeError: {
    color: '#f87171',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 12,
  },
  promoInput: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: '#f8fafc',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 12,
  },
  errorText: {
    color: '#f87171',
    fontSize: 13,
    marginBottom: 12,
  },
  successText: {
    color: '#22c55e',
    fontSize: 13,
    marginBottom: 12,
  },
  promoHints: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  hintText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f8fafc',
    marginBottom: 8,
  },
  hintCode: {
    fontSize: 13,
    color: '#94a3b8',
    marginBottom: 4,
    fontFamily: 'monospace',
  },
  referralCodeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 16,
  },
  referralCode: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: '#f8fafc',
    fontFamily: 'monospace',
  },
  copyButton: {
    padding: 8,
  },
  referralStats: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 12,
  },
  referralStat: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  referralStatNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#f8fafc',
  },
  referralStatLabel: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
  },
});
