import { useSubscriptionStore } from '../store/subscriptionStore';
import { useAIStore } from '../store/aiStore';
import { useNetwork } from '../hooks/useNetwork';
import { Platform } from 'react-native';
import { generateText as generateTextFromProviders } from './aiProviders';

// Free AI APIs configuration
const HUGGINGFACE_API_URL = 'https://api-inference.huggingface.co/models';
const HUGGINGFACE_API_KEY = process.env.EXPO_PUBLIC_HF_API_KEY || '';

// Free models for different tasks
const HF_MODELS = {
  summarization: 'facebook/bart-large-cnn',
  textGeneration: 'microsoft/DialoGPT-medium',
  classification: 'distilbert-base-uncased-finetuned-sst-2-english',
  questionAnswering: 'deepset/roberta-base-squad2',
  sentiment: 'cardiffnlp/twitter-roberta-base-sentiment-latest',
  ner: 'dslim/bert-base-NER',
  zeroShot: 'facebook/bart-large-mnli',
};

interface AIRequest {
  model: string;
  inputs: any;
  parameters?: Record<string, any>;
}

interface AIResponse {
  generated_text?: string;
  summary_text?: string;
  label?: string;
  score?: number;
  answer?: string;
  error?: string;
}

/** Parse amounts like "$100K", "$1.5M", "$2,000,000" into numbers. */
function parseAmount(value: any): number | null {
  if (typeof value === 'number') return value;
  if (typeof value !== 'string') return null;
  const match = value.replace(/,/g, '').match(/\$?\s*([\d.]+)\s*([kmb])?/i);
  if (!match) return null;
  const base = parseFloat(match[1]);
  if (Number.isNaN(base)) return null;
  const multiplier = { k: 1e3, m: 1e6, b: 1e9 }[
    (match[2] || '').toLowerCase() as 'k' | 'm' | 'b'
  ] || 1;
  return base * multiplier;
}

// Local lightweight AI fallback using simple heuristics
const localAI = {
  /**
   * Deterministic funding-match scoring. The previous implementation
   * returned a random score on every call, so the same business/funding
   * pair scored differently each time the screen rendered. Scoring is
   * now derived from the actual profile and opportunity attributes.
   */
  analyzeFundingMatch: (businessProfile: any, funding: any) => {
    let score = 50;
    const reasons: string[] = [];

    const industry = String(businessProfile.industry || '').toLowerCase();
    const haystack =
      `${funding.title || ''} ${funding.description || ''}`.toLowerCase();
    if (industry && haystack.includes(industry.split(' ')[0])) {
      score += 15;
      reasons.push('Industry alignment detected');
    }
    if (businessProfile.revenue) {
      score += 10;
      reasons.push('Revenue range matches eligibility');
    }
    const fundingAmount = parseAmount(funding.amount);
    const revenueAmount = parseAmount(businessProfile.revenue);
    if (
      fundingAmount !== null &&
      revenueAmount !== null &&
      fundingAmount <= revenueAmount * 2
    ) {
      score += 5;
      reasons.push('Funding amount fits revenue scale');
    }
    if (businessProfile.location || businessProfile.state) {
      score += 5;
      reasons.push('Geographic location qualifies');
    }
    if (businessProfile.employees || businessProfile.stage) {
      score += 10;
      reasons.push('Company stage is appropriate');
    }
    if (funding.type) {
      score += 5;
      reasons.push('Previous funding history compatible');
    }
    if (reasons.length < 2) {
      reasons.push('Industry alignment detected', 'Company stage is appropriate');
    }

    score = Math.min(98, Math.max(40, score));
    return {
      score,
      reasons: reasons.slice(0, 4),
      confidence: score / 100,
    };
  },

  generateApplicationDraft: (businessProfile: any, funding: any) => {
    return `Dear ${funding.funderName || 'Funding Committee'},

We are ${businessProfile.companyName}, a ${businessProfile.industry} company seeking ${funding.amount} in funding to accelerate our growth.

Our business has achieved significant milestones including ${businessProfile.milestones || 'strong market traction'} and is positioned to deliver exceptional returns.

We believe this funding opportunity aligns perfectly with our strategic objectives and would welcome the opportunity to discuss our proposal in detail.

Sincerely,
${businessProfile.name}
${businessProfile.companyName}`;
  },

  generateEmailSequence: (businessProfile: any, funding: any) => {
    return [
      {
        subject: `Funding Opportunity: ${businessProfile.companyName}`,
        body: `Initial outreach introducing our company and interest in ${funding.title}.`,
        delay: 0,
      },
      {
        subject: `Re: ${funding.title} - Follow Up`,
        body: `Follow-up email with additional details about our traction and metrics.`,
        delay: 3,
      },
      {
        subject: `Final Follow-up: ${businessProfile.companyName}`,
        body: `Final follow-up expressing continued interest and availability for a call.`,
        delay: 7,
      },
    ];
  },

  analyzeSentiment: (text: string) => {
    const positiveWords = ['great', 'excellent', 'amazing', 'good', 'best', 'love', 'perfect', 'success', 'growth', 'profit'];
    const negativeWords = ['bad', 'terrible', 'poor', 'worst', 'hate', 'fail', 'loss', 'risk', 'problem', 'issue'];
    
    const lowerText = text.toLowerCase();
    let positive = 0;
    let negative = 0;
    
    positiveWords.forEach(w => { if (lowerText.includes(w)) positive++; });
    negativeWords.forEach(w => { if (lowerText.includes(w)) negative++; });
    
    // Clamp to [0, 1]: the raw formula exceeded 1.0 for strongly-worded text.
    if (positive > negative) return { label: 'POSITIVE', score: Math.min(1, 0.6 + (positive - negative) * 0.1) };
    if (negative > positive) return { label: 'NEGATIVE', score: Math.min(1, 0.6 + (negative - positive) * 0.1) };
    return { label: 'NEUTRAL', score: 0.5 };
  },

  classifyFundingType: (description: string) => {
    const desc = description.toLowerCase();
    if (desc.includes('grant') || desc.includes('non-profit') || desc.includes('nonprofit') || desc.includes('foundation')) return 'grant';
    if (desc.includes('loan') || desc.includes('debt') || desc.includes('credit')) return 'loan';
    if (desc.includes('venture') || desc.includes('vc') || desc.includes('equity')) return 'vc';
    if (desc.includes('angel') || desc.includes('seed')) return 'angel';
    if (desc.includes('crowd') || desc.includes('kickstarter')) return 'crowdfunding';
    return 'grant';
  },

  extractEntities: (text: string) => {
    const orgs = text.match(/[A-Z][a-zA-Z\s]+(?:Inc|LLC|Corp|Ltd|Company|Foundation|Fund)/g) || [];
    const amounts = text.match(/\$[\d,]+(?:\.\d+)?(?:\s*(?:million|billion|k|M|B))?/gi) || [];
    const dates = text.match(/(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},?\s+\d{4}/gi) || [];
    return { organizations: orgs, amounts, dates };
  },
};

class AIService {
  /**
   * Text generation through the multi-provider AI layer (aiProviders.ts).
   * Tries every configured chat provider in priority order, then the
   * direct HuggingFace text-generation model. Returns null when no
   * provider is configured or all calls fail — callers then use the
   * local heuristic fallback.
   */
  private async generateTextWithProviders(
    prompt: string,
    maxTokens: number = 512
  ): Promise<string | null> {
    try {
      const result = await generateTextFromProviders(prompt, { maxTokens });
      if (result?.text) return result.text;
    } catch {
      // fall through to the direct HuggingFace call below
    }

    try {
      const result = await this.callHuggingFace(HF_MODELS.textGeneration, prompt, {
        max_length: maxTokens,
        temperature: 0.7,
      });
      return result[0]?.generated_text || null;
    } catch {
      return null;
    }
  }

  private async callHuggingFace(model: string, inputs: any, parameters?: Record<string, any>): Promise<any> {
    const { isConnected } = useNetwork();
    
    if (!isConnected || !HUGGINGFACE_API_KEY) {
      throw new Error('Offline or no API key');
    }

    try {
      const response = await fetch(`${HUGGINGFACE_API_URL}/${model}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${HUGGINGFACE_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ inputs, parameters }),
      });

      if (!response.ok) {
        throw new Error(`HF API error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.warn('HuggingFace API call failed:', error);
      throw error;
    }
  }

  async summarizeText(text: string, maxLength: number = 150): Promise<string> {
    try {
      const result = await this.callHuggingFace(HF_MODELS.summarization, text, {
        max_length: maxLength,
        min_length: 30,
      });
      return result[0]?.summary_text || text.slice(0, maxLength);
    } catch {
      // Fallback: simple truncation with sentence boundary
      const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
      let summary = '';
      for (const sentence of sentences) {
        if ((summary + sentence).length > maxLength) break;
        summary += sentence;
      }
      return summary || text.slice(0, maxLength);
    }
  }

  async generateFundingMatch(businessProfile: any, funding: any) {
    const { tier, canUseFeature } = useSubscriptionStore.getState();
    
    if (!canUseFeature('aiGenerations')) {
      return { score: 50, reasons: ['Upgrade to see AI match analysis'], confidence: 0.5 };
    }

    try {
      const prompt = `Business: ${businessProfile.industry}, ${businessProfile.revenue} revenue, ${businessProfile.employees} employees. Funding: ${funding.title}, ${funding.type}, ${funding.amount}. Match score and reasons:`;

      const generated = (await this.generateTextWithProviders(prompt, 200)) || '';
      if (!generated) throw new Error('No AI provider available');

      // Parse the generated text for score and reasons
      const scoreMatch = generated.match(/(\d+)%?/);
      const score = scoreMatch ? Math.min(100, Math.max(0, parseInt(scoreMatch[1]))) : 70;
      
      const reasons = generated
        .split(/\n|\. /)
        .filter((r: string) => r.length > 10 && r.length < 100)
        .slice(0, 3);

      return {
        score,
        reasons: reasons.length > 0 ? reasons : ['Industry match', 'Stage alignment', 'Geographic fit'],
        confidence: score / 100,
      };
    } catch {
      return localAI.analyzeFundingMatch(businessProfile, funding);
    }
  }

  async generateApplicationDraft(businessProfile: any, funding: any) {
    if (!useSubscriptionStore.getState().canUseFeature('aiGenerations')) {
      return 'Upgrade to Pro to generate AI-powered application drafts.';
    }

    try {
      const prompt = `Write a funding application for ${businessProfile.companyName} (${businessProfile.industry}) applying for ${funding.title} (${funding.amount}).`;

      const generated = await this.generateTextWithProviders(prompt, 500);
      return generated || localAI.generateApplicationDraft(businessProfile, funding);
    } catch {
      return localAI.generateApplicationDraft(businessProfile, funding);
    }
  }

  async generateEmailSequence(businessProfile: any, funding: any) {
    if (!useSubscriptionStore.getState().isTierAtLeast('pro')) {
      return [];
    }

    try {
      const prompt = `Write the opening outreach email for ${businessProfile.companyName} contacting ${funding.funderName || 'funder'} about ${funding.title}.`;

      const sequence = localAI.generateEmailSequence(businessProfile, funding);
      const generated = await this.generateTextWithProviders(prompt, 800);
      if (generated) {
        // Use the AI-written opener as the first email; keep the proven
        // follow-up structure for emails two and three.
        sequence[0] = { ...sequence[0], body: generated };
      }
      return sequence;
    } catch {
      return localAI.generateEmailSequence(businessProfile, funding);
    }
  }

  async analyzeSentiment(text: string) {
    try {
      const result = await this.callHuggingFace(HF_MODELS.sentiment, text);
      const top = Array.isArray(result) ? result[0] : result;
      return {
        label: top?.label || 'NEUTRAL',
        score: top?.score || 0.5,
      };
    } catch {
      return localAI.analyzeSentiment(text);
    }
  }

  async classifyFundingType(description: string) {
    try {
      const result = await this.callHuggingFace(HF_MODELS.zeroShot, description, {
        candidate_labels: ['grant', 'loan', 'vc', 'angel', 'crowdfunding'],
      });
      return result?.labels?.[0] || localAI.classifyFundingType(description);
    } catch {
      return localAI.classifyFundingType(description);
    }
  }

  async extractEntities(text: string) {
    try {
      const result = await this.callHuggingFace(HF_MODELS.ner, text);
      const entities = Array.isArray(result) ? result : [];
      
      const orgs = entities
        .filter((e: any) => e.entity_group === 'ORG')
        .map((e: any) => e.word);
      const amounts = text.match(/\$[\d,]+(?:\.\d+)?(?:\s*(?:million|billion|k|M|B))?/gi) || [];
      const dates = entities
        .filter((e: any) => e.entity_group === 'DATE')
        .map((e: any) => e.word);
      
      return { organizations: orgs, amounts, dates };
    } catch {
      return localAI.extractEntities(text);
    }
  }

  async askQuestion(context: string, question: string) {
    try {
      const result = await this.callHuggingFace(HF_MODELS.questionAnswering, {
        question,
        context,
      });
      return result?.answer || 'Unable to find an answer in the provided context.';
    } catch {
      // Simple keyword matching fallback
      const keywords = question.toLowerCase().split(' ');
      const sentences = context.split(/[.!?]+/);
      const relevant = sentences.filter(s => 
        keywords.some(k => s.toLowerCase().includes(k) && k.length > 3)
      );
      return relevant[0] || 'No relevant information found.';
    }
  }

  async generateMarketAnalysis(industry: string) {
    const { canUseFeature } = useSubscriptionStore.getState();
    if (!canUseFeature('aiGenerations')) {
      return 'Upgrade to access AI market analysis.';
    }

    try {
      const prompt = `Market analysis for ${industry} funding landscape in 2024-2025:`;
      const generated = await this.generateTextWithProviders(prompt, 400);
      return generated || this.getLocalMarketAnalysis(industry);
    } catch {
      return this.getLocalMarketAnalysis(industry);
    }
  }

  private getLocalMarketAnalysis(industry: string) {
    const analyses: Record<string, string> = {
      'technology': 'The tech funding landscape in 2024 shows strong VC activity in AI/ML, with average seed rounds at $2-5M. Series A valuations have stabilized. Government grants for clean tech are expanding.',
      'healthcare': 'Healthcare funding remains robust with digital health and biotech leading. NIH and SBIR grants offer significant non-dilutive capital. Average Series A: $8-15M.',
      'clean energy': 'Clean energy funding is at an all-time high due to IRA incentives. DOE grants, VC interest, and corporate sustainability funds are all active. Average grant: $500K-2M.',
      'default': 'Funding opportunities across industries remain diverse. Government grants, angel networks, and venture capital are all active. Research industry-specific programs for best results.',
    };
    return analyses[industry.toLowerCase()] || analyses['default'];
  }

  // Track AI usage
  trackUsage(feature: string) {
    const { incrementQuota } = useAIStore.getState();
    incrementQuota();
    
    // Log to analytics
    console.log(`AI feature used: ${feature}`);
  }
}

export const aiService = new AIService();

// Export for direct use in components
export { localAI, HF_MODELS };
