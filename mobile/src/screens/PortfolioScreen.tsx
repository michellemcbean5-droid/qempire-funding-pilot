import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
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
import { useFundingStore } from '../store/fundingStore';
import { useSubscriptionStore } from '../store/subscriptionStore';
import { useHaptics } from '../hooks/useHaptics';
import { useNotifications } from '../hooks/useNotifications';

const TABS = [
  { key: 'all', label: 'All', icon: 'grid' },
  { key: 'saved', label: 'Saved', icon: 'bookmark' },
  { key: 'applied', label: 'Applied', icon: 'send' },
  { key: 'funded', label: 'Funded', icon: 'checkmark-circle' },
];

export default function PortfolioScreen({ navigation }: any) {
  const [activeTab, setActiveTab] = useState('all');
  const { opportunities, applications, savedOpportunities, isLoading } = useFundingStore();
  const { tier } = useSubscriptionStore();
  const { success } = useHaptics();
  const { scheduleLocalNotification } = useNotifications();

  const filteredOpportunities = opportunities.filter((opp) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'saved') return savedOpportunities.includes(opp.id);
    if (activeTab === 'applied') return opp.status === 'applied' || opp.status === 'under_review';
    if (activeTab === 'funded') return opp.status === 'funded';
    return true;
  });

  const handleScheduleReminder = useCallback(async (opportunity: any) => {
    success();
    await scheduleLocalNotification(
      `Deadline Reminder: ${opportunity.title}`,
      `Don't forget to submit your application for ${opportunity.title} before ${opportunity.deadline}!`,
      { type: 'deadline', opportunityId: opportunity.id, screen: 'FundingDetail' },
      24 * 60 * 60 // 24 hours
    );
  }, [success, scheduleLocalNotification]);

  const renderItem = ({ item }: { item: any }) => (
    <Card
      title={item.title}
      subtitle={item.amount}
      icon="briefcase"
      iconColor={getStatusColor(item.status)}
      onPress={() => navigation.navigate('FundingDetail', { id: item.id })}
      style={styles.card}
    >
      <View style={styles.cardBody}>
        <View style={styles.tagsRow}>
          <Badge text={item.type.toUpperCase()} variant="info" size="sm" />
          <Badge text={item.status.replace('_', ' ').toUpperCase()} variant={getStatusVariant(item.status)} size="sm" />
          <Badge text={`${item.matchScore}% match`} variant={item.matchScore > 80 ? 'success' : 'warning'} size="sm" />
        </View>
        <Text style={styles.deadline} numberOfLines={1}>
          Deadline: {item.deadline}
        </Text>
        {item.status === 'saved' && (
          <Button
            title="Set Reminder"
            variant="outline"
            size="sm"
            icon="alarm"
            onPress={() => handleScheduleReminder(item)}
            style={{ marginTop: 12 }}
          />
        )}
      </View>
    </Card>
  );

  const stats = {
    total: opportunities.length,
    saved: savedOpportunities.length,
    applied: opportunities.filter(o => o.status === 'applied' || o.status === 'under_review').length,
    funded: opportunities.filter(o => o.status === 'funded').length,
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Portfolio</Text>
        <Text style={styles.subtitle}>Track your funding journey</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.saved}</Text>
          <Text style={styles.statLabel}>Saved</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.applied}</Text>
          <Text style={styles.statLabel}>Applied</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.funded}</Text>
          <Text style={styles.statLabel}>Funded</Text>
        </View>
      </View>

      <Tabs tabs={TABS} activeTab={activeTab} onChange={setActiveTab} variant="pills" />

      {isLoading ? (
        <SkeletonList count={3} />
      ) : filteredOpportunities.length === 0 ? (
        <EmptyState
          icon="folder-open"
          title="No Opportunities"
          description={
            activeTab === 'saved'
              ? "Save funding opportunities to track them here."
              : activeTab === 'applied'
              ? "Apply to funding opportunities to see them here."
              : "Discover funding opportunities to build your portfolio."
          }
          actionLabel="Discover Now"
          onAction={() => navigation.navigate('Home')}
        />
      ) : (
        <FlatList
          data={filteredOpportunities}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    new: '#3b82f6',
    saved: '#f59e0b',
    applied: '#a855f7',
    under_review: '#ec4899',
    approved: '#22c55e',
    rejected: '#ef4444',
    funded: '#22c55e',
  };
  return colors[status] || '#3b82f6';
}

function getStatusVariant(status: string): any {
  const variants: Record<string, any> = {
    new: 'info',
    saved: 'warning',
    applied: 'premium',
    under_review: 'premium',
    approved: 'success',
    rejected: 'error',
    funded: 'success',
  };
  return variants[status] || 'default';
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
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: '#f8fafc',
  },
  statLabel: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 2,
  },
  list: {
    padding: 16,
    paddingBottom: 100,
  },
  card: {
    marginBottom: 12,
  },
  cardBody: {
    marginTop: 8,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  deadline: {
    fontSize: 13,
    color: '#94a3b8',
  },
});
