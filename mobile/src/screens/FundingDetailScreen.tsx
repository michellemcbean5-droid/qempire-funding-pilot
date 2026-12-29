import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRoute } from '@react-navigation/native';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { SkeletonDetail } from '../components/SkeletonLoader';
import { FeatureGate } from '../components/FeatureGate';
import { UpgradePrompt } from '../components/UpgradePrompt';
import { useFundingStore } from '../store/fundingStore';
import { useSubscriptionStore } from '../store/subscriptionStore';
import { useHaptics } from '../hooks/useHaptics';
import { aiService } from '../services/aiService';

export default function FundingDetailScreen({ navigation }: any) {
  const route = useRoute();
  const { id } = route.params as { id: string };
  const [loading, setLoading] = useState(true);
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const { opportunities, saveOpportunity, unsaveOpportunity, savedOpportunities, updateOpportunityStatus } = useFundingStore();
  const { tier, canUseFeature, isTierAtLeast } = useSubscriptionStore();
  const { success, medium } = useHaptics();

  const opportunity = opportunities.find(o => o.id === id);
  const isSaved = savedOpportunities.includes(id);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    setLoading(true);
    await new Promise<void>((resolve) => setTimeout(() => resolve(), 800));
    
    if (opportunity && canUseFeature('aiGenerations')) {
      try {
        const analysis = await aiService.generateFundingMatch(
          { companyName: 'Demo Corp', industry: 'Technology', revenue: '$1M', employees: '10-50' },
          opportunity
        );
        setAiAnalysis(analysis);
      } catch (e) {
        console.warn('AI analysis failed:', e);
      }
    }
    
    setLoading(false);
  };

  const handleSave = useCallback(() => {
    medium();
    if (isSaved) {
      unsaveOpportunity(id);
    } else {
      saveOpportunity(id);
      success();
    }
  }, [isSaved, id, medium, success, saveOpportunity, unsaveOpportunity]);

  const handleApply = useCallback(() => {
    if (!isTierAtLeast('basic')) {
      setShowUpgrade(true);
      return;
    }
    updateOpportunityStatus(id, 'applied');
    success();
    navigation.navigate('ApplicationEditor', { opportunityId: id });
  }, [id, isTierAtLeast, updateOpportunityStatus, success, navigation]);

  const handleShare = useCallback(async () => {
    if (!opportunity) return;
    try {
      await Share.share({
        message: `Check out this funding opportunity: ${opportunity.title} - ${opportunity.amount}\n${opportunity.url}`,
        title: opportunity.title,
      });
    } catch (e) {
      console.warn('Share failed:', e);
    }
  }, [opportunity]);

  const handleOpenUrl = useCallback(() => {
    if (opportunity?.url) {
      Linking.openURL(opportunity.url);
    }
  }, [opportunity]);

  if (loading) {
    return (
      <View style={styles.container}>
        <SkeletonDetail />
      </View>
    );
  }

  if (!opportunity) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Opportunity not found</Text>
        <Button title="Go Back" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#94a3b8" />
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleSave} style={styles.actionButton}>
            <Ionicons name={isSaved ? 'bookmark' : 'bookmark-outline'} size={22} color={isSaved ? '#3b82f6' : '#94a3b8'} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleShare} style={styles.actionButton}>
            <Ionicons name="share-outline" size={22} color="#94a3b8" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.titleSection}>
        <Badge text={opportunity.type.toUpperCase()} variant="info" size="md" />
        <Text style={styles.title}>{opportunity.title}</Text>
        <Text style={styles.amount}>{opportunity.amount}</Text>
      </View>

      <Card title="Description" icon="document-text" iconColor="#3b82f6">
        <Text style={styles.description}>{opportunity.description}</Text>
      </Card>

      <Card title="Eligibility" icon="checkmark-circle" iconColor="#22c55e">
        {opportunity.eligibility.map((item, index) => (
          <View key={index} style={styles.eligibilityRow}>
            <Ionicons name="checkmark" size={16} color="#22c55e" style={styles.checkIcon} />
            <Text style={styles.eligibilityText}>{item}</Text>
          </View>
        ))}
      </Card>

      <Card title="Deadline" icon="calendar" iconColor="#f59e0b">
        <Text style={styles.deadlineText}>{opportunity.deadline}</Text>
        <Text style={styles.deadlineSubtext}>Applications must be submitted by this date</Text>
      </Card>

      {aiAnalysis && (
        <Card title="AI Match Analysis" icon="sparkles" iconColor="#a855f7" variant="highlighted">
          <View style={styles.scoreContainer}>
            <View style={[styles.scoreCircle, { borderColor: aiAnalysis.score > 80 ? '#22c55e' : '#f59e0b' }]}>
              <Text style={[styles.scoreText, { color: aiAnalysis.score > 80 ? '#22c55e' : '#f59e0b' }]}>
                {aiAnalysis.score}%
              </Text>
            </View>
            <Text style={styles.confidenceText}>
              Confidence: {Math.round(aiAnalysis.confidence * 100)}%
            </Text>
          </View>
          {aiAnalysis.reasons?.map((reason: string, index: number) => (
            <View key={index} style={styles.reasonRow}>
              <Ionicons name="sparkles" size={14} color="#a855f7" style={styles.reasonIcon} />
              <Text style={styles.reasonText}>{reason}</Text>
            </View>
          ))}
          {opportunity.aiMatchReason && (
            <Text style={styles.aiSummary}>{opportunity.aiMatchReason}</Text>
          )}
        </Card>
      )}

      {!aiAnalysis && !isTierAtLeast('basic') && (
        <UpgradePrompt
          tier={tier}
          feature="AI Match Analysis"
          onUpgrade={() => navigation.navigate('Subscription')}
          onDismiss={() => setShowUpgrade(false)}
          variant="banner"
        />
      )}

      <View style={styles.actionSection}>
        <Button
          title="Apply Now"
          onPress={handleApply}
          variant="primary"
          size="lg"
          fullWidth
          icon="send"
        />
        <Button
          title="View Website"
          onPress={handleOpenUrl}
          variant="outline"
          size="md"
          fullWidth
          icon="open-outline"
          style={{ marginTop: 12 }}
        />
      </View>

      {showUpgrade && (
        <UpgradePrompt
          tier={tier}
          feature="Application Submission"
          onUpgrade={() => {
            setShowUpgrade(false);
            navigation.navigate('Subscription');
          }}
          onDismiss={() => setShowUpgrade(false)}
          variant="modal"
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1e293b',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1e293b',
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleSection: {
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#f8fafc',
    marginTop: 12,
    lineHeight: 30,
  },
  amount: {
    fontSize: 18,
    fontWeight: '600',
    color: '#22c55e',
    marginTop: 4,
  },
  description: {
    fontSize: 14,
    color: '#cbd5e1',
    lineHeight: 22,
  },
  eligibilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  checkIcon: {
    marginRight: 8,
    width: 20,
  },
  eligibilityText: {
    fontSize: 14,
    color: '#cbd5e1',
    flex: 1,
  },
  deadlineText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f8fafc',
  },
  deadlineSubtext: {
    fontSize: 13,
    color: '#94a3b8',
    marginTop: 4,
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  scoreCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  scoreText: {
    fontSize: 18,
    fontWeight: '700',
  },
  confidenceText: {
    fontSize: 14,
    color: '#94a3b8',
  },
  reasonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  reasonIcon: {
    marginRight: 8,
    width: 20,
  },
  reasonText: {
    fontSize: 14,
    color: '#cbd5e1',
    flex: 1,
  },
  aiSummary: {
    fontSize: 13,
    color: '#94a3b8',
    fontStyle: 'italic',
    marginTop: 12,
    lineHeight: 20,
  },
  actionSection: {
    marginTop: 24,
  },
  errorText: {
    fontSize: 16,
    color: '#f87171',
    textAlign: 'center',
    marginTop: 40,
  },
});
