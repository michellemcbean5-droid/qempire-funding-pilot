import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { useAIStore } from '../store/aiStore';
import { useSubscriptionStore } from '../store/subscriptionStore';
import { useHaptics } from '../hooks/useHaptics';
import { aiService } from '../services/aiService';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: string[];
}

const SUGGESTIONS = [
  'Find grants for tech startups',
  'What funding is available for clean energy?',
  'How do I write a winning application?',
  'Compare VC vs angel investment',
  'What documents do I need for an SBA loan?',
];

const QUICK_ACTIONS = [
  { icon: 'search', label: 'Find Funding', action: 'Find funding opportunities for my business' },
  { icon: 'document-text', label: 'Draft Application', action: 'Help me draft a funding application' },
  { icon: 'trending-up', label: 'Market Analysis', action: 'Analyze the funding market for my industry' },
  { icon: 'mail', label: 'Email Outreach', action: 'Write a follow-up email to an investor' },
];

export default function AIScreen() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Hello! I\'m your AI Funding Assistant. I can help you discover funding opportunities, draft applications, analyze markets, and more. What would you like to explore today?',
      timestamp: new Date(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const { canUseFeature, getFeatureLimit, tier } = useSubscriptionStore();
  const { quotaUsed, dailyQuota } = useAIStore();
  const { light, success } = useHaptics();

  const handleSend = useCallback(async (text: string = input) => {
    if (!text.trim()) return;
    if (!canUseFeature('aiGenerations')) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: 'You\'ve reached your AI generation limit. Upgrade to continue using AI features.',
        timestamp: new Date(),
      }]);
      return;
    }

    light();
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Simulate AI processing with local responses based on intent
      let response = '';
      const lowerText = text.toLowerCase();

      if (lowerText.includes('grant') || lowerText.includes('find funding')) {
        response = 'I found several grant opportunities for you:\n\n1. **SBIR Phase I Grant** - $300K for R&D (Deadline: Mar 15)\n2. **NSF Small Business Innovation** - $275K for tech startups\n3. **USDA Rural Development Grant** - Up to $500K for rural businesses\n\nWould you like me to help you prepare an application for any of these?';
      } else if (lowerText.includes('application') || lowerText.includes('draft')) {
        response = 'I can help you draft a compelling funding application. Here\'s a template structure:\n\n**1. Executive Summary** (1 page)\n- Business name, mission, and funding request\n\n**2. Business Description** (2-3 pages)\n- Market opportunity, competitive advantage, traction\n\n**3. Financial Projections** (1-2 pages)\n- Revenue model, use of funds, ROI\n\n**4. Team** (1 page)\n- Key personnel and relevant experience\n\nWould you like me to draft a specific section?';
      } else if (lowerText.includes('market') || lowerText.includes('analysis')) {
        const analysis = await aiService.generateMarketAnalysis('technology');
        response = `Here's a market analysis for your industry:\n\n${analysis}\n\nKey trends: AI/ML funding is up 40% YoY, clean energy grants are expanding, and seed valuations have stabilized. Would you like sector-specific data?`;
      } else if (lowerText.includes('email') || lowerText.includes('outreach')) {
        response = 'Here\'s a professional investor outreach email template:\n\n**Subject:** [Company Name] - [Brief Value Prop]\n\nDear [Investor Name],\n\nI hope this finds you well. I\'m [Your Name], founder of [Company Name], a [industry] company that [one-line value proposition].\n\nWe\'re currently raising [amount] to [specific use of funds]. Given your focus on [relevant sector/stage], I believe we\'d be a strong fit for your portfolio.\n\nWould you be open to a 15-minute call next week? I\'ve attached our one-pager for your review.\n\nBest regards,\n[Your Name]\n\nWould you like me to customize this for a specific investor?';
      } else {
        response = 'I understand you\'re looking for help with funding. I can assist with:\n\n• Finding grants, loans, and VC opportunities\n• Drafting funding applications\n• Analyzing market trends\n• Writing investor outreach emails\n• Preparing pitch decks\n• Reviewing eligibility requirements\n\nWhat specific aspect would you like to focus on?';
      }

      await new Promise<void>((resolve) => setTimeout(() => resolve(), 1500));

      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: response,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
      success();
    } catch (error) {
      setMessages(prev => [...prev, {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: 'I apologize, but I encountered an error processing your request. Please try again or rephrase your question.',
        timestamp: new Date(),
      }]);
    } finally {
      setIsLoading(false);
    }
  }, [input, canUseFeature, light, success]);

  const handleQuickAction = useCallback((action: string) => {
    handleSend(action);
  }, [handleSend]);

  const renderMessage = ({ item }: { item: ChatMessage }) => (
    <View style={[
      styles.messageContainer,
      item.role === 'user' ? styles.userMessage : styles.assistantMessage,
    ]}>
      <View style={[
        styles.messageBubble,
        item.role === 'user' ? styles.userBubble : styles.assistantBubble,
      ]}>
        <Text style={[
          styles.messageText,
          item.role === 'user' ? styles.userText : styles.assistantText,
        ]}>
          {item.content}
        </Text>
      </View>
      <Text style={styles.timestamp}>
        {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </Text>
    </View>
  );

  const quotaPercent = (quotaUsed / dailyQuota) * 100;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>AI Funding Assistant</Text>
        <View style={styles.quotaContainer}>
          <View style={styles.quotaBar}>
            <View style={[styles.quotaFill, { width: `${Math.min(quotaPercent, 100)}%` }]} />
          </View>
          <Text style={styles.quotaText}>{quotaUsed}/{dailyQuota} uses today</Text>
        </View>
      </View>

      {messages.length === 1 && (
        <ScrollView style={styles.suggestionsContainer}>
          <Text style={styles.suggestionsTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            {QUICK_ACTIONS.map((action, index) => (
              <TouchableOpacity
                key={index}
                style={styles.quickActionButton}
                onPress={() => handleQuickAction(action.action)}
              >
                <Ionicons name={action.icon as any} size={24} color="#3b82f6" />
                <Text style={styles.quickActionText}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.suggestionsTitle}>Suggested Questions</Text>
          {SUGGESTIONS.map((suggestion, index) => (
            <TouchableOpacity
              key={index}
              style={styles.suggestionChip}
              onPress={() => handleSend(suggestion)}
            >
              <Ionicons name="chatbubble-outline" size={16} color="#94a3b8" />
              <Text style={styles.suggestionText}>{suggestion}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {messages.length > 1 && (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={item => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.messagesList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />
      )}

      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color="#3b82f6" />
          <Text style={styles.loadingText}>AI is thinking...</Text>
        </View>
      )}

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Ask about funding opportunities..."
            placeholderTextColor="#64748b"
            multiline
            maxLength={500}
            onSubmitEditing={() => handleSend()}
          />
          <TouchableOpacity
            style={[styles.sendButton, !input.trim() && styles.sendButtonDisabled]}
            onPress={() => handleSend()}
            disabled={!input.trim() || isLoading}
          >
            <Ionicons
              name="send"
              size={20}
              color={input.trim() ? '#ffffff' : '#64748b'}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#f8fafc',
    marginBottom: 8,
  },
  quotaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quotaBar: {
    flex: 1,
    height: 4,
    backgroundColor: '#1e293b',
    borderRadius: 2,
    marginRight: 8,
  },
  quotaFill: {
    height: '100%',
    backgroundColor: '#3b82f6',
    borderRadius: 2,
  },
  quotaText: {
    fontSize: 12,
    color: '#94a3b8',
  },
  suggestionsContainer: {
    padding: 16,
  },
  suggestionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f8fafc',
    marginBottom: 12,
    marginTop: 8,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  quickActionButton: {
    width: '48%',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  quickActionText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#cbd5e1',
    marginTop: 8,
  },
  suggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  suggestionText: {
    fontSize: 14,
    color: '#cbd5e1',
    marginLeft: 8,
    flex: 1,
  },
  messagesList: {
    padding: 16,
    paddingBottom: 32,
  },
  messageContainer: {
    marginBottom: 16,
    maxWidth: '85%',
  },
  userMessage: {
    alignSelf: 'flex-end',
  },
  assistantMessage: {
    alignSelf: 'flex-start',
  },
  messageBubble: {
    borderRadius: 16,
    padding: 12,
  },
  userBubble: {
    backgroundColor: '#3b82f6',
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    backgroundColor: '#1e293b',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#334155',
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  userText: {
    color: '#ffffff',
  },
  assistantText: {
    color: '#cbd5e1',
  },
  timestamp: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  loadingText: {
    fontSize: 13,
    color: '#94a3b8',
    marginLeft: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
    backgroundColor: '#0f172a',
  },
  input: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: '#f8fafc',
    fontSize: 14,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: '#334155',
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  sendButtonDisabled: {
    backgroundColor: '#1e293b',
  },
});
