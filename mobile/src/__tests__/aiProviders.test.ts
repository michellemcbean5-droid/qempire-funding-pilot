import {
  AI_PROVIDERS,
  getProviderById,
  getProviderKey,
  getConfiguredChatProviders,
  isAnyProviderConfigured,
  chatCompletion,
  generateText,
  generateImage,
} from '../services/aiProviders';

const ENV_KEYS = AI_PROVIDERS.map((p) => p.envKey);

describe('AI provider registry', () => {
  const savedEnv: Record<string, string | undefined> = {};

  beforeEach(() => {
    ENV_KEYS.forEach((k) => {
      savedEnv[k] = process.env[k];
      delete process.env[k];
    });
    jest.restoreAllMocks();
  });

  afterEach(() => {
    ENV_KEYS.forEach((k) => {
      if (savedEnv[k] === undefined) delete process.env[k];
      else process.env[k] = savedEnv[k];
    });
  });

  it('registers exactly 10 providers with unique ids', () => {
    expect(AI_PROVIDERS).toHaveLength(10);
    const ids = AI_PROVIDERS.map((p) => p.id);
    expect(new Set(ids).size).toBe(10);
    expect(ids).toEqual(
      expect.arrayContaining([
        'openai',
        'anthropic',
        'gemini',
        'mistral',
        'groq',
        'deepseek',
        'cohere',
        'huggingface',
        'stability',
        'replicate',
      ])
    );
  });

  it('every provider declares an env key placeholder and no hardcoded key material', () => {
    for (const provider of AI_PROVIDERS) {
      expect(provider.envKey).toMatch(/^EXPO_PUBLIC_[A-Z_]+_API_KEY$/);
      expect(provider.baseUrl).toMatch(/^https:\/\//);
      // Registry entries must never carry key-shaped values.
      expect(JSON.stringify(provider)).not.toMatch(/sk-[A-Za-z0-9]/);
    }
  });

  it('marks Stability AI as the only image provider', () => {
    const imageProviders = AI_PROVIDERS.filter((p) => p.kind === 'image');
    expect(imageProviders.map((p) => p.id)).toEqual(['stability']);
  });

  it('reports no providers configured when env is empty', () => {
    expect(isAnyProviderConfigured()).toBe(false);
    expect(getConfiguredChatProviders()).toHaveLength(0);
    expect(getProviderKey(getProviderById('openai')!)).toBeUndefined();
  });

  it('treats blank env values as unconfigured', () => {
    process.env.EXPO_PUBLIC_OPENAI_API_KEY = '   ';
    expect(getProviderKey(getProviderById('openai')!)).toBeUndefined();
    expect(isAnyProviderConfigured()).toBe(false);
  });

  it('chatCompletion returns null when nothing is configured (local fallback signal)', async () => {
    const result = await chatCompletion([{ role: 'user', content: 'hello' }]);
    expect(result).toBeNull();
  });

  it('generateImage returns null when Stability is not configured', async () => {
    await expect(generateImage('a rocket')).resolves.toBeNull();
  });

  it('routes to the OpenAI-compatible adapter when a key is set', async () => {
    process.env.EXPO_PUBLIC_OPENAI_API_KEY = 'test-key';
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: 'AI says hello' } }],
      }),
    });
    globalThis.fetch = fetchMock as any;

    const result = await generateText('Say hello');
    expect(result).toEqual({ text: 'AI says hello', providerId: 'openai' });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.openai.com/v1/chat/completions');
    expect(init.headers.Authorization).toBe('Bearer test-key');
  });

  it('falls through to the next provider when the first one fails', async () => {
    process.env.EXPO_PUBLIC_OPENAI_API_KEY = 'test-key';
    process.env.EXPO_PUBLIC_GROQ_API_KEY = 'groq-key';
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 500, json: async () => ({}) })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: 'from groq' } }],
        }),
      });
    globalThis.fetch = fetchMock as any;

    const result = await generateText('hi');
    expect(result).toEqual({ text: 'from groq', providerId: 'groq' });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('parses Anthropic message blocks', async () => {
    process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY = 'claude-key';
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        content: [
          { type: 'text', text: 'Claude ' },
          { type: 'text', text: 'reply' },
        ],
      }),
    });
    globalThis.fetch = fetchMock as any;

    const result = await generateText('hi', { providerIds: ['anthropic'] });
    expect(result).toEqual({ text: 'Claude reply', providerId: 'anthropic' });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.anthropic.com/v1/messages');
    expect(init.headers['x-api-key']).toBe('claude-key');
  });

  it('parses Gemini candidates', async () => {
    process.env.EXPO_PUBLIC_GEMINI_API_KEY = 'gemini-key';
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: 'Gemini reply' }] } }],
      }),
    });
    globalThis.fetch = fetchMock as any;

    const result = await generateText('hi', { providerIds: ['gemini'] });
    expect(result).toEqual({ text: 'Gemini reply', providerId: 'gemini' });
    expect(fetchMock.mock.calls[0][0]).toContain(':generateContent');
  });

  it('parses Cohere v2 chat responses', async () => {
    process.env.EXPO_PUBLIC_COHERE_API_KEY = 'cohere-key';
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        message: { content: [{ type: 'text', text: 'Cohere reply' }] },
      }),
    });
    globalThis.fetch = fetchMock as any;

    const result = await generateText('hi', { providerIds: ['cohere'] });
    expect(result).toEqual({ text: 'Cohere reply', providerId: 'cohere' });
  });

  it('returns null when every configured provider errors', async () => {
    process.env.EXPO_PUBLIC_OPENAI_API_KEY = 'test-key';
    globalThis.fetch = jest.fn().mockRejectedValue(new Error('network down')) as any;
    await expect(generateText('hi')).resolves.toBeNull();
  });
});
