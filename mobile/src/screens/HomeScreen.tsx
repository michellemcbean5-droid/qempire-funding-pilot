import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  StatusBar,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { SkeletonList } from '../components/SkeletonLoader';
import { EmptyState } from '../components/EmptyState';
import { useFundingStore, FundingOpportunity } from '../store/fundingStore';
import { useSubscriptionStore } from '../store/subscriptionStore';
import { useHaptics } from '../hooks/useHaptics';
import { useNetwork } from '../hooks/useNetwork';
import { aiService } from '../services/aiService';

const FUNDING_TYPES = [
  { key: 'all', label: 'All', icon: 'grid' },
  { key: 'grant', label: 'Grants', icon: 'gift' },
  { key: 'loan', label: 'Loans', icon: 'cash' },
  { key: 'vc', label: 'VC', icon: 'trending-up' },
  { key: 'angel', label: 'Angel', icon: 'people' },
  { key: 'crowdfunding', label: 'Crowd', icon: 'earth' },
];

const MOCK_OPPORTUNITIES: FundingOpportunity[] = [
  {
    id: '1',
    title: 'SBIR Phase I Grant - AI Innovation',
    description: 'Small Business Innovation Research grant for AI/ML technology development. Up to $300K for 6 months.',
    amount: '$300,000',
    deadline: '2025-03-15',
    type: 'grant',
    eligibility: ['US-based', 'Small Business', 'R&D Focus'],
    matchScore: 92,
    url: 'https://sbir.gov',
    status: 'new',
    aiSummary: 'High-match opportunity for AI startups. Fast-track approval available.',
    aiMatchReason: 'Your technology focus aligns with SBIR AI priorities.',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Seed Round - TechVenture Capital',
    description: 'Leading VC firm seeking pre-seed and seed stage technology companies. Ticket size $500K-$2M.',
    amount: '$1,500,000',
    deadline: '2025-02-28',
    type: 'vc',
    eligibility: ['Pre-seed/Seed', 'Technology', 'Revenue $100K+'],
    matchScore: 85,
    url: 'https://techventure.com',
    status: 'new',
    aiSummary: 'Strong fit for your revenue stage and industry.',
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'SBA 7(a) Loan Program',
    description: 'Small Business Administration loan for working capital, equipment, or expansion.',
    amount: '$500,000',
    deadline: '2025-12-31',
    type: 'loan',
    eligibility: ['Small Business', 'Good Credit', 'Business Plan'],
    matchScore: 78,
    url: 'https://sba.gov',
    status: 'new',
    aiSummary: 'Government-backed loan with favorable terms.',
    createdAt: new Date().toISOString(),
  },
  {
    id: '4',
    title: 'Angel Network - CleanTech Focus',
    description: 'Angel investor group focused on clean technology and sustainability startups.',
    amount: '$250,000',
    deadline: '2025-04-01',
    type: 'angel',
    eligibility: ['CleanTech', 'MVP Ready', 'US/Canada'],
    matchScore: 72,
    url: 'https://angelnetwork.com',
    status: 'new',
    createdAt: new Date().toISOString(),
  },
  {
    id: '5',
    title: 'Kickstarter Crowdfunding Campaign',
    description: 'Launch your product with community backing. Platform fee 5%.',
    amount: '$50,000',
    deadline: '2025-06-30',
    type: 'crowdfunding',
    eligibility: ['Consumer Product', 'Prototype', 'Video Ready'],
    matchScore: 65,
    url: 'https://kickstarter.com',
    status: 'new',
    createdAt: new Date().toISOString(),
  },
];

export default function HomeScreen({ navigation }: any) {
  const [activeFilter, setActiveFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);
  const { opportunities, addOpportunities, saveOpportunity, savedOpportunities } = useFundingStore();
  const { tier, canUseFeature } = useSubscriptionStore();
  const { success, medium } = useHaptics();
  const { isConnected } = useNetwork();

  const loadOpportunities = useCallback(async () => {
    setLoading(true);
    try {
      // In production, fetch from API
      await new Promise<void>((resolve) => setTimeout(() => resolve(), 1000));
      addOpportunities(MOCK_OPPORTUNITIES);
    } finally {
      setLoading(false);
    }
  }, [addOpportunities]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadOpportunities();
    setRefreshing(false);
  }, [loadOpportunities]);

  const handleSave = useCallback((id: string) => {
    medium();
    if (savedOpportunities.includes(id)) {
      // unsave
    } else {
      saveOpportunity(id);
      success();
    }
  }, [savedOpportunities, saveOpportunity, medium, success]);

  const filteredOpportunities = activeFilter === 'all'
    ? opportunities
    : opportunities.filter(o => o.type === activeFilter);

  const renderOpportunity = ({ item }: { item: FundingOpportunity }) => (
    <Card
      title={item.title}
      subtitle={item.amount}
      icon={FUNDING_TYPES.find(t => t.key === item.type)?.icon}
      iconColor={getTypeColor(item.type)}
      onPress={() => navigation.navigate('FundingDetail', { id: item.id })}
      style={styles.opportunityCard}
    >
      <View style={styles.cardBody}>
        <Text style={styles.description} numberOfLines={2}>
          {item.description}
        </Text>
        <View style={styles.tagsRow}>
          <Badge text={item.type.toUpperCase()} variant="info" size="sm" />
          <Badge text={`${item.matchScore}% match`} variant={item.matchScore > 80 ? 'success' : 'warning'} size="sm" />
          {item.aiSummary && (
            <Badge text="AI" variant="premium" size="sm" icon="sparkles" />
          )}
        </View>
        <View style={styles.footer}>
          <Text style={styles.deadline}>Deadline: {item.deadline}</Text>
          <TouchableOpacity
            onPress={() => handleSave(item.id)}
            style={styles.saveButton}
          >
            <Ionicons
              name={savedOpportunities.includes(item.id) ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color={savedOpportunities.includes(item.id) ? '#3b82f6' : '#94a3b8'}
            />
          </TouchableOpacity>
        </View>
      </View>
    </Card>
  );

  if (!isConnected) {
    return (
      <SafeAreaView style={styles.container}>
        <EmptyState
          icon="wifi-off"
          title="You're Offline"
          description="Funding opportunities are cached locally. Pull down to retry connection."
          actionLabel="Retry Connection"
          onAction={() => onRefresh()}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />
      
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Discover Funding</Text>
            <Text style={styles.subtitle}>
              {opportunities.length} opportunities found
            </Text>
          </View>
          <TouchableOpacity
            style={styles.notificationButton}
            onPress={() => navigation.navigate('Notifications')}
          >
            <Ionicons name="notifications-outline" size={22} color="#94a3b8" />
          </TouchableOpacity>
        </View>

        <View style={styles.filterRow}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={FUNDING_TYPES}
            keyExtractor={item => item.key}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.filterChip,
                  activeFilter === item.key && styles.filterChipActive,
                ]}
                onPress={() => setActiveFilter(item.key)}
              >
                <Ionicons
                  name={item.icon as any}
                  size={14}
                  color={activeFilter === item.key ? '#3b82f6' : '#94a3b8'}
                  style={styles.filterIcon}
                />
                <Text
                  style={[
                    styles.filterText,
                    activeFilter === item.key && styles.filterTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            )}
            contentContainerStyle={styles.filterList}
          />
        </View>
      </View>

      {loading && opportunities.length === 0 ? (
        <SkeletonList count={3} />
      ) : filteredOpportunities.length === 0 ? (
        <EmptyState
          icon="search"
          title="No Opportunities Found"
          description="Try adjusting your filters or discover new funding opportunities."
          actionLabel="Discover Now"
          onAction={loadOpportunities}
        />
      ) : (
        <FlatList
          data={filteredOpportunities}
          keyExtractor={item => item.id}
          renderItem={renderOpportunity}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}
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
    paddingTop: 8,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: '#f8fafc',
  },
  subtitle: {
    fontSize: 14,
    color: '#94a3b8',
    marginTop: 2,
  },
  notificationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1e293b',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  filterRow: {
    marginTop: 8,
  },
  filterList: {
    paddingRight: 16,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    borderColor: '#3b82f6',
  },
  filterIcon: {
    marginRight: 6,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#94a3b8',
  },
  filterTextActive: {
    color: '#3b82f6',
  },
  list: {
    padding: 16,
    paddingBottom: 100,
  },
  opportunityCard: {
    marginBottom: 12,
  },
  cardBody: {
    marginTop: 8,
  },
  description: {
    fontSize: 14,
    color: '#cbd5e1',
    lineHeight: 20,
    marginBottom: 12,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 12,
  },
  deadline: {
    fontSize: 13,
    color: '#94a3b8',
  },
  saveButton: {
    padding: 4,
  },
});
