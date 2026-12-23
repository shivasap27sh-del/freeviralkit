import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const originalEnv = { ...process.env };

describe('P1 AI provider hardening', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.restoreAllMocks();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('geminiProvider uses x-goog-api-key header, forwards AbortSignal, and redacts API key in errors', async () => {
    process.env.GEMINI_API_KEY = 'secret-gemini-test-key-123';
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('Bad key secret-gemini-test-key-123', { status: 403 })
    );

    const { geminiProvider } = await import('./providers/gemini');
    const controller = new AbortController();

    await expect(
      geminiProvider.generate(
        [{ role: 'user', content: 'hi' }],
        { temperature: 0.7, maxTokens: 100 },
        controller.signal
      )
    ).rejects.toThrow(/\[REDACTED\]/);

    const [url, init] = fetchSpy.mock.calls[0];
    expect(String(url)).not.toContain('secret-gemini-test-key-123');
    expect(String(url)).not.toContain('key=');
    expect((init?.headers as Record<string, string>)['x-goog-api-key']).toBe('secret-gemini-test-key-123');
    expect(init?.signal).toBeDefined();
  });

  it('cloudflareProvider does not leak reasoning_content when content is empty', async () => {
    process.env.CLOUDFLARE_ACCOUNT_ID = 'acct-123';
    process.env.CLOUDFLARE_API_TOKEN = 'tok-123';
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [{ message: { content: '', reasoning_content: 'secret chain of thought' } }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const { cloudflareProvider } = await import('./providers/cloudflare');
    await expect(
      cloudflareProvider.generate([{ role: 'user', content: 'test' }], { temperature: 0.5, maxTokens: 50 })
    ).rejects.toThrow(/Cloudflare all models failed/);
  });

  it('openRouterProvider does not leak reasoning when content is empty', async () => {
    process.env.OPENROUTER_API_KEY = 'or-key-123';
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [{ message: { content: '', reasoning: 'internal scratchpad' } }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const { openRouterProvider } = await import('./providers/openrouter');
    await expect(
      openRouterProvider.generate([{ role: 'user', content: 'test' }], { temperature: 0.5, maxTokens: 50 })
    ).rejects.toThrow(/OpenRouter all fallback models failed/);
  });
});
