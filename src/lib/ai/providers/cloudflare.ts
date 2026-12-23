import { type AIProvider, type ChatMessage, type GenerateOptions } from './types';

const cfAccountId = (process.env.CLOUDFLARE_ACCOUNT_ID || '').replace(/['"]/g, '').trim();
const cfApiToken = (process.env.CLOUDFLARE_API_TOKEN || '').replace(/['"]/g, '').trim();

export const cloudflareProvider: AIProvider = {
  name: 'Cloudflare Workers AI',
  isConfigured: Boolean(cfAccountId && cfApiToken),
  timeoutMs: 9000,
  async generate(messages: ChatMessage[], options: GenerateOptions, signal?: AbortSignal): Promise<string> {
    if (!cfAccountId || !cfApiToken) throw new Error('Cloudflare Workers AI not configured');

    const models = [
      '@cf/meta/llama-3.2-3b-instruct',
      '@cf/meta/llama-3.2-1b-instruct',
      '@cf/openai/gpt-oss-20b',
      '@cf/zai-org/glm-4.7-flash',
      '@cf/deepseek-ai/deepseek-r1-distill-qwen-32b',
    ];

    let lastErr = '';
    for (const model of models) {
      if (signal?.aborted) break;
      try {
        const timeoutSignal = AbortSignal.timeout(4000);
        const requestSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
        const response = await fetch(
          `https://api.cloudflare.com/client/v4/accounts/${cfAccountId}/ai/v1/chat/completions`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${cfApiToken}`,
            },
            signal: requestSignal,
            body: JSON.stringify({
              model,
              messages,
              max_tokens: options.maxTokens,
              temperature: options.temperature,
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          const choice = data.choices?.[0]?.message;
          // Never fall back to internal reasoning fields so chain-of-thought never leaks to users.
          let content = typeof choice?.content === 'string' ? choice.content : '';
          if (content.includes('</think>')) {
            content = content.split('</think>')[1].trim();
          }
          if (content.trim()) return content.trim();
          lastErr = `Model ${model} returned empty content`;
        } else {
          lastErr = await response.text().catch(() => response.statusText);
        }
      } catch (err: unknown) {
        lastErr = err instanceof Error ? err.message : String(err);
      }
    }
    throw new Error(`Cloudflare all models failed: ${lastErr}`);
  },
};
