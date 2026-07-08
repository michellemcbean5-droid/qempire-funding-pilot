import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Tabs } from '../components/Tabs';
import { useAnalyticsStore } from '../store/analyticsStore';
import { useSubscriptionStore } from '../store/subscriptionStore';
import { useFundingStore } from '../store/fundingStore';
import { useAuthStore } from '../store/authStore';

const TABS = [
  { key: 'overview', label: 'Overview', icon: 'stats-chart' },
  { key: 'funding', label: 'Funding', icon: 'cash' },
  { key: 'ai', label: 'AI Usage', icon: 'sparkles' },
  { key: 'activity', label: 'Activity', icon: 'pulse' },
];

export default function AnalyticsScreen({ navigation }: any) {
  const [activeTab, setActiveTab] = React.useState('overview');
  const summary = useAnalyticsStore((state) => state.getSummary());
  const { tier } = useSubscriptionStore();
  const { opportunities, applications } = useFundingStore();
  const { user } = useAuthStore();

  const totalFundingAmount = opportunities.reduce((sum, opp) => {
    const amount = parseInt(opp.amount.replace(/[^0-9]/g, '')) || 0;
    return sum + amount;
  }, 0);

  const fundedAmount = opportunities
    .filter(o => o.status === 'funded')
    .reduce((sum, opp) => {
      const amount = parseInt(opp.amount.replace(/[^0-9]/g, '')) || 0;
      return sum + amount;
    }, 0);

  const successRate = applications.length > 0
    ? Math.round((applications.filter(a => a.status === 'approved').length / applications.length) * 100)
    : 0;

  const renderOverview = () => (
    <View>
      <View style={styles.statsGrid}>
        <Card style={styles.statCard}>
          <Ionicons name="cash-outline" size={24} color="#22c55e" />
          <Text style={styles.statValue}>${(totalFundingAmount / 1000000).toFixed(1)}M</Text>
          <Text style={styles.statLabel}>Total Opportunities</Text>
        </Card>
        <Card style={styles.statCard}>
          <Ionicons name="checkmark-circle-outline" size={24} color="#3b82f6" />
          <Text style={styles.statValue}>{successRate}%</Text>
          <Text style={styles.statLabel}>Success Rate</Text>
        </Card>
        <Card style={styles.statCard}>
          <Ionicons name="document-text-outline" size={24} color="#a855f7" />
          <Text style={styles.statValue}>{applications.length}</Text>
          <Text style={styles.statLabel}>Applications</Text>
        </Card>
        <Card style={styles.statCard}>
          <Ionicons name="trending-up-outline" size={24} color="#f59e0b" />
          <Text style={styles.statValue}>${(fundedAmount / 1000).toFixed(0)}K</Text>
          <Text style={styles.statLabel}>Funded</Text>
        </Card>
      </View>

      <Card title="Conversion Funnel" icon="funnel" iconColor="#3b82f6" style={styles.funnelCard}>
        {Object.entries(summary.conversionFunnel).map(([step, count], index) => (
          <View key={step} style={styles.funnelRow}>
            <View style={styles.funnelStep}>
              <Text style={styles.funnelStepNumber}>{index + 1}</Text>
              <Text style={styles.funnelStepName}>
                {step.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </Text>
            </View>
            <View style={styles.funnelBarContainer}>
              <View style={[styles.funnelBar, { width: `${Math.min((count / Math.max(...Object.values(summary.conversionFunnel))) * 100, 100)}%` }]} />
              <Text style={styles.funnelCount}>{count}</Text>
            </View>
          </View>
        ))}
      </Card>
    </View>
  );

  const renderFunding = () => (
    <View>
      <Card title="Funding by Type" icon="pie-chart" iconColor="#22c55e" style={styles.sectionCard}>
        {['grant', 'loan', 'vc', 'angel', 'crowdfunding'].map(type => {
          const count = opportunities.filter(o => o.type === type).length;
          const total = opportunities.length || 1;
          return (
            <View key={type} style={styles.fundingTypeRow}>
              <Text style={styles.fundingTypeLabel}>{type.charAt(0).toUpperCase() + type.slice(1)}</Text>
              <View style={styles.fundingBarContainer}>
                <View style={[styles.fundingBar, { width: `${(count / total) * 100}%`, backgroundColor: getTypeColor(type) }]} />
              </View>
              <Text style={styles.fundingTypeCount}>{count}</Text>
            </View>
          );
        })}
      </Card>

      <Card title="Top Opportunities" icon="star" iconColor="#f59e0b" style={styles.sectionCard}>
        {opportunities.slice(0, 5).map(opp => (
          <View key={opp.id} style={styles.opportunityRow}>
            <Text style={styles.oppTitle} numberOfLines={1}>{opp.title}</Text>
            <Badge text={`${opp.matchScore}%`} variant={opp.matchScore > 80 ? 'success' : 'warning'} size="sm" />
          </View>
        ))}
      </Card>
    </View>
  );

  const renderAIUsage = () => (
    <View>
      <Card title="AI Feature Usage" icon="sparkles" iconColor="#a855f7" style={styles.sectionCard}>
        {Object.entries(summary.featureUsage).map(([feature, count]) => (
          <View key={feature} style={styles.aiUsageRow}>
            <Text style={styles.aiUsageLabel}>{feature.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</Text>
            <Text style={styles.aiUsageCount}>{count} uses</Text>
          </View>
        ))}
        {Object.keys(summary.featureUsage).length === 0 && (
          <Text style={styles.emptyText}>No AI usage data yet. Start using AI features to see analytics.</Text>
        )}
      </Card>
    </View>
  );

  const renderActivity = () => (
    <View>
      <Card title="Screen Views" icon="eye" iconColor="#3b82f6" style={styles.sectionCard}>
        {Object.entries(summary.screenViews).map(([screen, count]) => (
          <View key={screen} style={styles.activityRow}>
            <Text style={styles.activityLabel}>{screen.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</Text>
            <Text style={styles.activityCount}>{count} views</Text>
          </View>
        ))}
        {Object.keys(summary.screenViews).length === 0 && (
          <Text style={styles.emptyText}>No activity data yet. Navigate through the app to generate analytics.</Text>
        )}
      </Card>

      <Card title="Session Stats" icon="time" iconColor="#94a3b8" style={styles.sectionCard}>
        <View style={styles.sessionRow}>
          <Text style={styles.sessionLabel}>Total Events</Text>
          <Text style={styles.sessionValue}>{summary.totalEvents}</Text>
        </View>
        <View style={styles.sessionRow}>
          <Text style={styles.sessionLabel}>Sessions</Text>
          <Text style={styles.sessionValue}>{summary.sessions}</Text>
        </View>
      </Card>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Analytics</Text>
        <Text style={styles.subtitle}>Track your funding performance</Text>
      </View>

      <Tabs tabs={TABS} activeTab={activeTab} onChange={setActiveTab} variant="underline" />

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'funding' && renderFunding()}
        {activeTab === 'ai' && renderAIUsage()}
        {activeTab === 'activity' && renderActivity()}
      </ScrollView>
    </SafeAreaView>
  );
}

function getTypeColor(type: string): string {
  const colors: Record<string, string> = {
    grant: '#22c55e',
    loan: '#3b82f6',
    vc: '#a855f7',
    angel: '#f59e0b',
    crowdfunding: '#ec4899',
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
    paddingTop: 16,
    paddingBottom: 8,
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
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    width: '47%',
    alignItems: 'center',
    padding: 16,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#f8fafc',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
  },
  funnelCard: {
    marginBottom: 16,
  },
  funnelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  funnelStep: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 120,
  },
  funnelStepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#3b82f6',
    color: '#ffffff',
    textAlign: 'center',
    lineHeight: 24,
    fontSize: 12,
    fontWeight: '700',
    marginRight: 8,
  },
  funnelStepName: {
    fontSize: 13,
    color: '#cbd5e1',
    flex: 1,
  },
  funnelBarContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  funnelBar: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3b82f6',
    marginRight: 8,
  },
  funnelCount: {
    fontSize: 13,
    color: '#94a3b8',
    minWidth: 30,
  },
  sectionCard: {
    marginBottom: 16,
  },
  fundingTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  fundingTypeLabel: {
    width: 100,
    fontSize: 13,
    color: '#cbd5e1',
  },
  fundingBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: '#1e293b',
    borderRadius: 4,
    marginRight: 8,
  },
  fundingBar: {
    height: '100%',
    borderRadius: 4,
  },
  fundingTypeCount: {
    fontSize: 13,
    color: '#94a3b8',
    minWidth: 24,
  },
  opportunityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  oppTitle: {
    fontSize: 14,
    color: '#cbd5e1',
    flex: 1,
    marginRight: 8,
  },
  aiUsageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  aiUsageLabel: {
    fontSize: 14,
    color: '#cbd5e1',
  },
  aiUsageCount: {
    fontSize: 14,
    color: '#94a3b8',
    fontWeight: '600',
  },
  activityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  activityLabel: {
    fontSize: 14,
    color: '#cbd5e1',
  },
  activityCount: {
    fontSize: 14,
    color: '#94a3b8',
    fontWeight: '600',
  },
  sessionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  sessionLabel: {
    fontSize: 14,
    color: '#cbd5e1',
  },
  sessionValue: {
    fontSize: 14,
    color: '#3b82f6',
    fontWeight: '700',
  },
  emptyText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    paddingVertical: 20,
  },
});
