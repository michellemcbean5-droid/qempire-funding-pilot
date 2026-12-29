import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { SkeletonList } from '../components/SkeletonLoader';
import { EmptyState } from '../components/EmptyState';
import { Tabs } from '../components/Tabs';
import { FeatureGate } from '../components/FeatureGate';
import { UpgradePrompt } from '../components/UpgradePrompt';
import { useAIStore } from '../store/aiStore';
import { useSubscriptionStore } from '../store/subscriptionStore';
import { useHaptics } from '../hooks/useHaptics';
import { aiService } from '../services/aiService';

const TABS = [
  { key: 'all', label: 'All', icon: 'grid' },
  { key: 'funding_match', label: 'Matches', icon: 'checkmark-circle' },
  { key: 'market_analysis', label: 'Market', icon: 'trending-up' },
  { key: 'application_tip', label: 'Tips', icon: 'bulb' },
];

const MOCK_INSIGHTS = [
  {
    id: '1',
    type: 'funding_match' as const,
    title: 'High-Match Grant Opportunity',
    content: 'SBIR Phase I Grant for AI Innovation matches your profile at 92%. Your technology focus and revenue stage align perfectly with eligibility criteria.',
    confidence: 0.92,
    source: 'hybrid' as const,
    read: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    type: 'market_analysis' as const,
    title: 'Clean Energy Funding Surge',
    content: 'Clean energy funding is at an all-time high due to IRA incentives. DOE grants, VC interest, and corporate sustainability funds are all active. Average grant: $500K-2M.',
    confidence: 0.85,
    source: 'huggingface' as const,
    read: false,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: '3',
    type: 'application_tip' as const,
    title: 'Application Tip: Highlight Metrics',
    content: 'Applications with specific metrics (revenue growth %, user count, market size) have 3x higher approval rates. Include quantifiable achievements in your executive summary.',
    confidence: 0.88,
    source: 'local' as const,
    read: true,
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: '4',
    type: 'deadline_reminder' as const,
    title: 'Deadline: TechVenture Capital',
    content: 'TechVenture Capital seed round closes in 7 days. Your application is 80% complete. Finish the financial projections section to submit.',
    confidence: 0.95,
    source: 'local' as const,
    read: false,
    createdAt: new Date(Date.now() - 43200000).toISOString(),
  },
  {
    id: '5',
    type: 'competitor_alert' as const,
    title: 'Competitor Funding Alert',
    content: '3 competitors in your industry raised $15M+ in Q2 2024. Market validation is strong. Consider accelerating your fundraising timeline.',
    confidence: 0.78,
    source: 'hybrid' as const,
    read: false,
    createdAt: new Date(Date.now() - 259200000).toISOString(),
  },
];

export default function InsightsScreen({ navigation }: any) {
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const { insights, addInsight, markInsightRead } = useAIStore();
  const { tier, isTierAtLeast, canUseFeature } = useSubscriptionStore();
  const { success, medium } = useHaptics();

  const loadInsights = async () => {
    setLoading(true);
    await new Promise<void>((resolve) => setTimeout(() => resolve(), 1000));
    MOCK_INSIGHTS.forEach(insight => {
      if (!insights.find(i => i.id === insight.id)) {
        addInsight(insight);
      }
    });
    setLoading(false);
  };

  useEffect(() => {
    loadInsights();
  }, []);

  const handleMarkRead = (id: string) => {
    medium();
    markInsightRead(id);
  };

  const handleGenerateInsight = async () => {
    if (!canUseFeature('aiGenerations')) {
      setShowUpgrade(true);
      return;
    }
    medium();
    setLoading(true);
    
    try {
      const analysis = await aiService.generateMarketAnalysis('technology');
      const newInsight = {
        id: `insight-${Date.now()}`,
        type: 'market_analysis' as const,
        title: 'AI-Generated Market Analysis',
        content: analysis,
        confidence: 0.82,
        source: 'huggingface' as const,
        read: false,
        createdAt: new Date().toISOString(),
      };
      addInsight(newInsight);
      success();
    } catch (e) {
      console.warn('Insight generation failed:', e);
    } finally {
      setLoading(false);
    }
  };

  const filteredInsights = insights.filter(insight => {
    if (activeTab === 'all') return true;
    return insight.type === activeTab;
  });

  const unreadCount = insights.filter(i => !i.read).length;

  const renderInsight = ({ item }: { item: any }) => {
    const isUnread = !item.read;
    const icon = getInsightIcon(item.type);
    const color = getInsightColor(item.type);

    return (
      <TouchableOpacity
        style={[
          styles.insightItem,
          isUnread && styles.unreadItem,
        ]}
        onPress={() => handleMarkRead(item.id)}
      >
        <View style={[styles.iconContainer, { backgroundColor: `${color}15` }]}>
          <Ionicons name={icon} size={22} color={color} />
        </View>
        <View style={styles.insightContent}>
          <View style={styles.insightHeader}>
            <Text style={[styles.insightTitle, isUnread && styles.unreadText]}>
              {item.title}
            </Text>
            {isUnread && <View style={styles.unreadDot} />}
          </View>
          <Text style={styles.insightBody} numberOfLines={3}>
            {item.content}
          </Text>
          <View style={styles.insightFooter}>
            <Badge
              text={item.source.toUpperCase()}
              variant={item.source === 'huggingface' ? 'premium' : item.source === 'hybrid' ? 'info' : 'default'}
              size="sm"
            />
            <Text style={styles.confidenceText}>
              {Math.round(item.confidence * 100)}% confidence
            </Text>
            <Text style={styles.timestamp}>
              {new Date(item.createdAt).toLocaleDateString()}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.title}>AI Insights</Text>
            <Text style={styles.subtitle}>
              {unreadCount} unread insights
            </Text>
          </View>
          <TouchableOpacity
            style={styles.generateButton}
            onPress={handleGenerateInsight}
          >
            <Ionicons name="sparkles" size={20} color="#a855f7" />
          </TouchableOpacity>
        </View>
      </View>

      <Tabs tabs={TABS} activeTab={activeTab} onChange={setActiveTab} variant="pills" />

      {loading && insights.length === 0 ? (
        <SkeletonList count={3} />
      ) : filteredInsights.length === 0 ? (
        <EmptyState
          icon="bulb"
          title="No Insights Yet"
          description="AI insights will appear here as you use the app. Generate your first insight to get started."
          actionLabel="Generate Insight"
          onAction={handleGenerateInsight}
        />
      ) : (
        <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
          {filteredInsights.map(insight => (
            <View key={insight.id}>
              {renderInsight({ item: insight })}
            </View>
          ))}
        </ScrollView>
      )}

      {showUpgrade && (
        <UpgradePrompt
          tier={tier}
          feature="AI Insight Generation"
          onUpgrade={() => {
            setShowUpgrade(false);
            navigation.navigate('Subscription');
          }}
          onDismiss={() => setShowUpgrade(false)}
          variant="modal"
        />
      )}
    </SafeAreaView>
  );
}

function getInsightIcon(type: string): any {
  const icons: Record<string, string> = {
    funding_match: 'checkmark-circle',
    market_analysis: 'trending-up',
    application_tip: 'bulb',
    deadline_reminder: 'alarm',
    competitor_alert: 'warning',
  };
  return icons[type] || 'information-circle';
}

function getInsightColor(type: string): string {
  const colors: Record<string, string> = {
    funding_match: '#22c55e',
    market_analysis: '#3b82f6',
    application_tip: '#f59e0b',
    deadline_reminder: '#ef4444',
    competitor_alert: '#a855f7',
  };
  return colors[type] || '#3b82f6';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#f8fafc',
  },
  subtitle: {
    fontSize: 14,
    color: '#94a3b8',
    marginTop: 2,
  },
  generateButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(168, 85, 247, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#a855f7',
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  insightItem: {
    flexDirection: 'row',
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  unreadItem: {
    borderColor: '#3b82f6',
    backgroundColor: 'rgba(59, 130, 246, 0.05)',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  insightContent: {
    flex: 1,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  insightTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#94a3b8',
    flex: 1,
  },
  unreadText: {
    color: '#f8fafc',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3b82f6',
    marginLeft: 8,
  },
  insightBody: {
    fontSize: 14,
    color: '#cbd5e1',
    lineHeight: 20,
    marginBottom: 12,
  },
  insightFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  confidenceText: {
    fontSize: 12,
    color: '#64748b',
  },
  timestamp: {
    fontSize: 12,
    color: '#64748b',
  },
});
