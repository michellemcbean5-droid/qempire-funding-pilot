import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { FeatureGate } from '../components/FeatureGate';
import { UpgradePrompt } from '../components/UpgradePrompt';
import { useFundingStore } from '../store/fundingStore';
import { useSubscriptionStore } from '../store/subscriptionStore';
import { useHaptics } from '../hooks/useHaptics';
import { aiService } from '../services/aiService';
import { useRoute } from '@react-navigation/native';

export default function ApplicationEditorScreen({ navigation }: any) {
  const route = useRoute();
  const { opportunityId } = route.params as { opportunityId: string };
  const [content, setContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const { opportunities, addApplication } = useFundingStore();
  const { tier, isTierAtLeast } = useSubscriptionStore();
  const { success, medium } = useHaptics();

  const opportunity = opportunities.find(o => o.id === opportunityId);

  const handleGenerateAI = useCallback(async () => {
    if (!isTierAtLeast('basic')) {
      setShowUpgrade(true);
      return;
    }

    setIsGenerating(true);
    medium();

    try {
      const draft = await aiService.generateApplicationDraft(
        { companyName: 'Demo Corp', industry: 'Technology', revenue: '$1M', employees: '10-50' },
        opportunity || { title: 'Funding Opportunity', funderName: 'Funder' }
      );
      setContent(draft);
      success();
    } catch (error) {
      Alert.alert('Error', 'Failed to generate application draft. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  }, [isTierAtLeast, opportunity, medium, success]);

  const handleSubmit = useCallback(() => {
    if (!content.trim()) {
      Alert.alert('Error', 'Please write or generate an application before submitting.');
      return;
    }

    if (!isTierAtLeast('basic')) {
      setShowUpgrade(true);
      return;
    }

    addApplication({
      id: `app-${Date.now()}`,
      opportunityId: opportunityId,
      status: 'draft',
      content,
      aiGenerated: isGenerating,
      createdAt: new Date().toISOString(),
    });

    success();
    Alert.alert(
      'Application Saved',
      'Your application has been saved as a draft. You can submit it when ready.',
      [{ text: 'OK', onPress: () => navigation.goBack() }]
    );
  }, [content, opportunityId, isTierAtLeast, isGenerating, addApplication, success, navigation]);

  if (!opportunity) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Opportunity not found</Text>
        <Button title="Go Back" onPress={() => navigation.goBack()} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#94a3b8" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          Application Editor
        </Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <Card
          title={opportunity.title}
          subtitle={opportunity.amount}
          icon="document-text"
          iconColor="#3b82f6"
          style={styles.opportunityCard}
        >
          <View style={styles.tagsRow}>
            <Badge text={opportunity.type.toUpperCase()} variant="info" size="sm" />
            <Badge text={`${opportunity.matchScore}% match`} variant={opportunity.matchScore > 80 ? 'success' : 'warning'} size="sm" />
          </View>
        </Card>

        <View style={styles.editorHeader}>
          <Text style={styles.editorLabel}>Application Content</Text>
          <View style={styles.editorActions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleGenerateAI}
              disabled={isGenerating}
            >
              <Ionicons name="sparkles" size={18} color="#a855f7" />
              <Text style={styles.actionButtonText}>
                {isGenerating ? 'Generating...' : 'AI Draft'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => setContent('')}
            >
              <Ionicons name="trash-outline" size={18} color="#f87171" />
              <Text style={[styles.actionButtonText, { color: '#f87171' }]}>Clear</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TextInput
          style={styles.editor}
          multiline
          value={content}
          onChangeText={setContent}
          placeholder="Write your application here, or tap 'AI Draft' to generate one..."
          placeholderTextColor="#64748b"
          textAlignVertical="top"
        />

        <View style={styles.wordCount}>
          <Text style={styles.wordCountText}>
            {content.split(/\s+/).filter(w => w.length > 0).length} words
          </Text>
        </View>

        <Button
          title="Save as Draft"
          onPress={handleSubmit}
          fullWidth
          icon="save"
          style={{ marginTop: 24 }}
        />

        <Button
          title="Submit Application"
          variant="primary"
          onPress={() => {
            Alert.alert(
              'Submit Application',
              'Are you sure you want to submit this application? This action cannot be undone.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Submit', onPress: handleSubmit },
              ]
            );
          }}
          fullWidth
          icon="send"
          style={{ marginTop: 12 }}
        />
      </ScrollView>

      {showUpgrade && (
        <UpgradePrompt
          tier={tier}
          feature="Application Editor & AI Drafting"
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
  spacer: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  opportunityCard: {
    marginBottom: 16,
  },
  tagsRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
  },
  editorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  editorLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f8fafc',
  },
  editorActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
  },
  actionButtonText: {
    fontSize: 13,
    color: '#a855f7',
    fontWeight: '600',
  },
  editor: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    color: '#f8fafc',
    fontSize: 15,
    lineHeight: 24,
    minHeight: 300,
    borderWidth: 1,
    borderColor: '#334155',
    textAlignVertical: 'top',
  },
  wordCount: {
    alignItems: 'flex-end',
    marginTop: 8,
  },
  wordCountText: {
    fontSize: 12,
    color: '#64748b',
  },
  errorText: {
    fontSize: 16,
    color: '#f87171',
    textAlign: 'center',
    marginTop: 40,
  },
});
