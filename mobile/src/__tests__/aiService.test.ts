import { aiService, localAI } from '../src/services/aiService';

describe('AIService', () => {
  describe('localAI', () => {
    it('should analyze funding match', () => {
      const result = localAI.analyzeFundingMatch(
        { industry: 'Technology', revenue: '$1M', employees: '10-50' },
        { title: 'Test Grant', type: 'grant', amount: '$100K' }
      );
      expect(result.score).toBeGreaterThanOrEqual(60);
      expect(result.score).toBeLessThanOrEqual(100);
      expect(result.reasons.length).toBeGreaterThan(0);
      expect(result.confidence).toBeGreaterThan(0);
    });

    it('should generate application draft', () => {
      const draft = localAI.generateApplicationDraft(
        { companyName: 'Test Corp', industry: 'Technology', milestones: '100K users' },
        { funderName: 'Test Funder', title: 'Test Grant' }
      );
      expect(draft).toContain('Test Corp');
      expect(draft).toContain('Test Funder');
      expect(draft.length).toBeGreaterThan(100);
    });

    it('should generate email sequence', () => {
      const emails = localAI.generateEmailSequence(
        { companyName: 'Test Corp' },
        { title: 'Test Grant', funderName: 'Test Funder' }
      );
      expect(emails).toHaveLength(3);
      expect(emails[0].subject).toContain('Test Corp');
    });

    it('should analyze sentiment', () => {
      const positive = localAI.analyzeSentiment('This is great and amazing');
      expect(positive.label).toBe('POSITIVE');
      
      const negative = localAI.analyzeSentiment('This is terrible and bad');
      expect(negative.label).toBe('NEGATIVE');
      
      const neutral = localAI.analyzeSentiment('This is a statement');
      expect(neutral.label).toBe('NEUTRAL');
    });

    it('should classify funding type', () => {
      expect(localAI.classifyFundingType('This is a government grant for research')).toBe('grant');
      expect(localAI.classifyFundingType('Business loan for expansion')).toBe('loan');
      expect(localAI.classifyFundingType('Venture capital investment')).toBe('vc');
      expect(localAI.classifyFundingType('Angel investor seed round')).toBe('angel');
      expect(localAI.classifyFundingType('Kickstarter crowdfunding campaign')).toBe('crowdfunding');
    });

    it('should extract entities', () => {
      const entities = localAI.extractEntities('Apple Inc received $5M from Sequoia Capital on January 15, 2024');
      expect(entities.organizations.length).toBeGreaterThan(0);
      expect(entities.amounts.length).toBeGreaterThan(0);
    });
  });

  describe('aiService', () => {
    it('should have summarizeText method', () => {
      expect(typeof aiService.summarizeText).toBe('function');
    });

    it('should have generateFundingMatch method', () => {
      expect(typeof aiService.generateFundingMatch).toBe('function');
    });

    it('should have generateApplicationDraft method', () => {
      expect(typeof aiService.generateApplicationDraft).toBe('function');
    });

    it('should have analyzeSentiment method', () => {
      expect(typeof aiService.analyzeSentiment).toBe('function');
    });

    it('should have askQuestion method', () => {
      expect(typeof aiService.askQuestion).toBe('function');
    });

    it('should have generateMarketAnalysis method', () => {
      expect(typeof aiService.generateMarketAnalysis).toBe('function');
    });

    it('should fallback to local analysis for market analysis', async () => {
      const result = await aiService.generateMarketAnalysis('technology');
      expect(result.length).toBeGreaterThan(50);
      expect(result).toContain('tech');
    });

    it('should fallback to local analysis for healthcare', async () => {
      const result = await aiService.generateMarketAnalysis('healthcare');
      expect(result.length).toBeGreaterThan(50);
      expect(result).toContain('health');
    });

    it('should fallback to local analysis for clean energy', async () => {
      const result = await aiService.generateMarketAnalysis('clean energy');
      expect(result.length).toBeGreaterThan(50);
      expect(result).toContain('energy');
    });
  });
});
