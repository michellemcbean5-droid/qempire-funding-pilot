/**
 * aiProviders.ts — Config-driven multi-provider AI layer.
 *
 * Registry of 10 AI providers. API keys are read ONLY from environment
 * variables (EXPO_PUBLIC_<PROVIDER>_API_KEY) — never hardcoded. Providers
 * without a configured key are skipped, and when no provider is available
 * (or every provider fails) callers fall back to the on-device heuristics
 * in aiService.localAI, so every AI feature keeps working offline.
 *
 * Chat-style providers are tried in registry priority order. Stability AI
 * is image-only and is used through generateImage(); Replicate runs
 * open-weight models through its predictions API.
 */

export type AIProviderKind = 'chat' | 'image';
export type AIAdapter =
  | 'openai-compatible'
  | 'anthropic'
  | 'gemini'
  | 'cohere'
  | 'huggingface'
  | 'replicate'
  | 'stability';

export interface AIProvider {
  id: string;
  name: string;
  kind: AIProviderKind;
  adapter: AIAdapter;
  baseUrl: string;
  defaultModel: string;
  /** Name of the env var that carries this provider's API key. */
  envKey: string;
}

export const AI_PROVIDERS: AIProvider[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    kind: 'chat',
    adapter: 'openai-compatible',
    baseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4o-mini',
    envKey: 'EXPO_PUBLIC_OPENAI_API_KEY',
  },
  {
    id: 'anthropic',
    name: 'Anthropic Claude',
    kind: 'chat',
    adapter: 'anthropic',
    baseUrl: 'https://api.anthropic.com/v1',
    defaultModel: 'claude-3-5-haiku-latest',
    envKey: 'EXPO_PUBLIC_ANTHROPIC_API_KEY',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    kind: 'chat',
    adapter: 'gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    defaultModel: 'gemini-1.5-flash',
    envKey: 'EXPO_PUBLIC_GEMINI_API_KEY',
  },
  {
    id: 'mistral',
    name: 'Mistral',
    kind: 'chat',
    adapter: 'openai-compatible',
    baseUrl: 'https://api.mistral.ai/v1',
    defaultModel: 'mistral-small-latest',
    envKey: 'EXPO_PUBLIC_MISTRAL_API_KEY',
  },
  {
    id: 'groq',
    name: 'Groq',
    kind: 'chat',
    adapter: 'openai-compatible',
    baseUrl: 'https://api.groq.com/openai/v1',
    defaultModel: 'llama-3.1-8b-instant',
    envKey: 'EXPO_PUBLIC_GROQ_API_KEY',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    kind: 'chat',
    adapter: 'openai-compatible',
    baseUrl: 'https://api.deepseek.com/v1',
    defaultModel: 'deepseek-chat',
    envKey: 'EXPO_PUBLIC_DEEPSEEK_API_KEY',
  },
  {
    id: 'cohere',
    name: 'Cohere',
    kind: 'chat',
    adapter: 'cohere',
    baseUrl: 'https://api.cohere.com/v2',
    defaultModel: 'command-r-plus',
    envKey: 'EXPO_PUBLIC_COHERE_API_KEY',
  },
  {
    id: 'huggingface',
    name: 'Hugging Face',
    kind: 'chat',
    adapter: 'huggingface',
    baseUrl: 'https://api-inference.huggingface.co/models',
    defaultModel: 'microsoft/DialoGPT-medium',
    envKey: 'EXPO_PUBLIC_HF_API_KEY',
  },
  {
    id: 'stability',
    name: 'Stability AI',
    kind: 'image',
    adapter: 'stability',
    baseUrl: 'https://api.stability.ai/v2beta',
    defaultModel: 'core',
    envKey: 'EXPO_PUBLIC_STABILITY_API_KEY',
  },
  {
    id: 'replicate',
    name: 'Replicate',
    kind: 'chat',
    adapter: 'replicate',
    baseUrl: 'https://api.replicate.com/v1',
    defaultModel: 'meta/meta-llama-3-8b-instruct',
    envKey: 'EXPO_PUBLIC_REPLICATE_API_KEY',
  },
];

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatCompletionOptions {
  model?: string;
  maxTokens?: number;
  temperature?: number;
  /** Providers to try, in order. Defaults to all configured chat providers. */
  providerIds?: string[];
  timeoutMs?: number;
}

/** Read a provider's API key from the environment. Never hardcode keys. */
export function getProviderKey(provider: AIProvider): string | undefined {
  const value = process.env[provider.envKey];
  return value && value.trim().length > 0 ? value : undefined;
}

export function getProviderById(id: string): AIProvider | undefined {
  return AI_PROVIDERS.find((p) => p.id === id);
}

/** Chat providers that currently have an API key configured. */
export function getConfiguredChatProviders(): AIProvider[] {
  return AI_PROVIDERS.filter(
    (p) => p.kind === 'chat' && getProviderKey(p) !== undefined
  );
}

export function isAnyProviderConfigured(): boolean {
  return AI_PROVIDERS.some((p) => getProviderKey(p) !== undefined);
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function messagesToPrompt(messages: ChatMessage[]): string {
  return messages.map((m) => `${m.role}: ${m.content}`).join('\n');
}

async function callOpenAICompatible(
  provider: AIProvider,
  key: string,
  messages: ChatMessage[],
  options: ChatCompletionOptions
): Promise<string | null> {
  const res = await fetchWithTimeout(
    `${provider.baseUrl}/chat/completions`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: options.model || provider.defaultModel,
        messages,
        max_tokens: options.maxTokens ?? 512,
        temperature: options.temperature ?? 0.7,
      }),
    },
    options.timeoutMs ?? 20000
  );
  if (!res.ok) return null;
  const data: any = await res.json();
  return data?.choices?.[0]?.message?.content ?? null;
}

async function callAnthropic(
  provider: AIProvider,
  key: string,
  messages: ChatMessage[],
  options: ChatCompletionOptions
): Promise<string | null> {
  const system = messages.find((m) => m.role === 'system')?.content;
  const turns = messages
    .filter((m) => m.role !== 'system')
    .map((m) => ({ role: m.role, content: m.content }));
  const res = await fetchWithTimeout(
    `${provider.baseUrl}/messages`,
    {
      method: 'POST',
      headers: {
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: options.model || provider.defaultModel,
        max_tokens: options.maxTokens ?? 512,
        temperature: options.temperature ?? 0.7,
        ...(system ? { system } : {}),
        messages: turns,
      }),
    },
    options.timeoutMs ?? 20000
  );
  if (!res.ok) return null;
  const data: any = await res.json();
  const text = (data?.content || [])
    .filter((block: any) => block?.type === 'text')
    .map((block: any) => block.text)
    .join('');
  return text || null;
}

async function callGemini(
  provider: AIProvider,
  key: string,
  messages: ChatMessage[],
  options: ChatCompletionOptions
): Promise<string | null> {
  const model = options.model || provider.defaultModel;
  const res = await fetchWithTimeout(
    `${provider.baseUrl}/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: {
        'x-goog-api-key': key,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: messages.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        })),
        generationConfig: {
          maxOutputTokens: options.maxTokens ?? 512,
          temperature: options.temperature ?? 0.7,
        },
      }),
    },
    options.timeoutMs ?? 20000
  );
  if (!res.ok) return null;
  const data: any = await res.json();
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const text = parts.map((p: any) => p?.text || '').join('');
  return text || null;
}

async function callCohere(
  provider: AIProvider,
  key: string,
  messages: ChatMessage[],
  options: ChatCompletionOptions
): Promise<string | null> {
  const res = await fetchWithTimeout(
    `${provider.baseUrl}/chat`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: options.model || provider.defaultModel,
        messages,
        max_tokens: options.maxTokens ?? 512,
        temperature: options.temperature ?? 0.7,
      }),
    },
    options.timeoutMs ?? 20000
  );
  if (!res.ok) return null;
  const data: any = await res.json();
  const content = data?.message?.content || [];
  const text = content
    .filter((c: any) => c?.type === 'text')
    .map((c: any) => c.text)
    .join('');
  return text || null;
}

async function callHuggingFace(
  provider: AIProvider,
  key: string,
  messages: ChatMessage[],
  options: ChatCompletionOptions
): Promise<string | null> {
  const model = options.model || provider.defaultModel;
  const res = await fetchWithTimeout(
    `${provider.baseUrl}/${model}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: messagesToPrompt(messages),
        parameters: {
          max_length: options.maxTokens ?? 512,
          temperature: options.temperature ?? 0.7,
          return_full_text: false,
        },
      }),
    },
    options.timeoutMs ?? 20000
  );
  if (!res.ok) return null;
  const data: any = await res.json();
  const first = Array.isArray(data) ? data[0] : data;
  return first?.generated_text ?? null;
}

async function callReplicate(
  provider: AIProvider,
  key: string,
  messages: ChatMessage[],
  options: ChatCompletionOptions
): Promise<string | null> {
  const model = options.model || provider.defaultModel;
  const res = await fetchWithTimeout(
    `${provider.baseUrl}/models/${model}/predictions`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Prefer: 'wait',
      },
      body: JSON.stringify({
        input: {
          prompt: messagesToPrompt(messages),
          max_tokens: options.maxTokens ?? 512,
          temperature: options.temperature ?? 0.7,
        },
      }),
    },
    options.timeoutMs ?? 60000
  );
  if (!res.ok) return null;
  const data: any = await res.json();
  if (Array.isArray(data?.output)) return data.output.join('');
  if (typeof data?.output === 'string') return data.output;
  return null;
}

const ADAPTERS: Record<
  AIAdapter,
  (
    provider: AIProvider,
    key: string,
    messages: ChatMessage[],
    options: ChatCompletionOptions
  ) => Promise<string | null>
> = {
  'openai-compatible': callOpenAICompatible,
  anthropic: callAnthropic,
  gemini: callGemini,
  cohere: callCohere,
  huggingface: callHuggingFace,
  replicate: callReplicate,
  // Image-only adapter; never used for chat.
  stability: async () => null,
};

/**
 * Run a chat completion against the configured providers in priority
 * order. Returns the first successful response, or null when no provider
 * is configured / every provider fails — callers must fall back to the
 * local heuristics in that case.
 */
export async function chatCompletion(
  messages: ChatMessage[],
  options: ChatCompletionOptions = {}
): Promise<{ text: string; providerId: string } | null> {
  let candidates = getConfiguredChatProviders();
  if (options.providerIds) {
    const order = options.providerIds;
    candidates = candidates
      .filter((p) => order.includes(p.id))
      .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  }

  for (const provider of candidates) {
    const key = getProviderKey(provider);
    if (!key) continue;
    try {
      const text = await ADAPTERS[provider.adapter](
        provider,
        key,
        messages,
        options
      );
      if (text && text.trim().length > 0) {
        return { text, providerId: provider.id };
      }
    } catch (error) {
      console.warn(`AI provider ${provider.id} failed:`, error);
    }
  }
  return null;
}

/** Convenience wrapper for single-prompt text generation. */
export async function generateText(
  prompt: string,
  options: ChatCompletionOptions = {}
): Promise<{ text: string; providerId: string } | null> {
  return chatCompletion([{ role: 'user', content: prompt }], options);
}

/**
 * Image generation via Stability AI. Returns the base64-encoded image
 * payload, or null when Stability is not configured or the call fails.
 */
export async function generateImage(
  prompt: string,
  options: { aspectRatio?: string } = {}
): Promise<string | null> {
  const provider = getProviderById('stability');
  if (!provider) return null;
  const key = getProviderKey(provider);
  if (!key) return null;

  try {
    const form = new FormData();
    form.append('prompt', prompt);
    form.append('aspect_ratio', options.aspectRatio || '1:1');
    form.append('output_format', 'png');
    const res = await fetchWithTimeout(
      `${provider.baseUrl}/stable-image/generate/${provider.defaultModel}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${key}`,
          Accept: 'application/json',
        },
        body: form as any,
      },
      60000
    );
    if (!res.ok) return null;
    const data: any = await res.json();
    return data?.image ?? null;
  } catch (error) {
    console.warn('Stability image generation failed:', error);
    return null;
  }
}
