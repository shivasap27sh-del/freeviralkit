import { generateWithFallback } from '@/lib/ai/providers';
import { getRedisClient, checkRateLimit } from '@/lib/ai/rateLimiter';
import {
  generateSemanticCacheKey,
  getCachedAIResponse,
  setCachedAIResponse,
  executeSingleFlight,
  calculateAdaptiveTTL,
} from '@/lib/ai/cache';
import { sanitizeAndValidateInput, sanitizeStringArray } from '@/lib/ai/validation';
import {
  safeParseJsonArray,
  safeParseChannelNames,
  safeParseShortsIdeas,
  safeParseJsonObject,
  type ChannelNamesResult,
  type ShortsIdea,
} from '@/lib/ai/parsers';
import {
  checkInputSafety,
  filterAIOutput,
  sanitizeOutput,
  SAFETY_INSTRUCTION,
} from '@/lib/content-safety';

// Re-export sub-modules for backward compatibility across server actions
export {
  checkRateLimit,
  getRedisClient,
  safeParseJsonArray,
  safeParseChannelNames,
  safeParseShortsIdeas,
  safeParseJsonObject,
  checkInputSafety,
  filterAIOutput,
  sanitizeOutput,
  SAFETY_INSTRUCTION,
  generateWithFallback,
  sanitizeAndValidateInput,
  sanitizeStringArray,
};
export type { ChannelNamesResult, ShortsIdea };

const log = (...args: unknown[]) => {
  if (process.env.NODE_ENV !== 'production') console.log(...args);
};

export function sanitizeInput(input: string, maxLength = 200): string {
  return sanitizeAndValidateInput(input, maxLength, 'Topic');
}

export interface ExecuteAIOptions<T> {
  topic: string;
  excludeItems?: string[];
  systemPrompt: string | ((webContext: string) => string);
  userPrompt: string | ((webContext: string, excludes: string[], sanitizedTopic: string) => string);
  options?: { temperature: number; maxTokens: number };
  parseResponse: (text: string) => T;
  overrideWebContext?: string;
  skipRateLimit?: boolean;
  bypassCache?: boolean;
  rateLimitBucket?: string;
  maxTopicLength?: number;
}

export type ExecuteAIResult<T> =
  | { success: true; data: T; cached?: boolean; latencyMs?: number; error?: never }
  | { success: false; error: string; data?: never; retryAfter?: number };

/**
 * Modern Universal Server Action AI Orchestrator
 * Coordinates rate-limiting, multi-tier distributed caching, AI provider pool failover, and safety audits.
 */
export async function executeAIGeneration<T>({
  topic,
  excludeItems = [],
  systemPrompt,
  userPrompt,
  options = { temperature: 0.8, maxTokens: 800 },
  parseResponse,
  overrideWebContext,
  skipRateLimit = false,
  bypassCache,
  rateLimitBucket = 'default',
  maxTopicLength = 250,
}: ExecuteAIOptions<T>): Promise<ExecuteAIResult<T>> {
  const startTime = Date.now();

  try {
    // 1. Validate and sanitize input
    const sanitizedTopic = sanitizeAndValidateInput(topic, maxTopicLength, 'Topic');
    const sanitizedExcludes = sanitizeStringArray(excludeItems, 50, 150);

    // 2. Distributed Sliding-Window Rate Limit Check (skipped only for internal sub-calls already gated by a parent action)
    if (!skipRateLimit) {
      const rateLimit = await checkRateLimit(undefined, undefined, rateLimitBucket);
      if (!rateLimit.allowed) {
        return {
          success: false,
          error: `Rate limit reached. Please wait ${rateLimit.retryAfter} seconds.`,
          retryAfter: rateLimit.retryAfter,
        };
      }
    }

    // 3. Resolve prompts and web context
    const webContext = overrideWebContext !== undefined ? overrideWebContext : '';
    const finalSystemPrompt =
      typeof systemPrompt === 'function' ? systemPrompt(webContext) : systemPrompt;
    const finalUserPrompt =
      typeof userPrompt === 'function'
        ? userPrompt(webContext, sanitizedExcludes, sanitizedTopic)
        : userPrompt;

    // 4. Multi-Tier Semantic Cache Check (callers passing explicit bypassCache: false keep caching even with autocomplete dedupe excludes)
    const shouldBypassCache = bypassCache ?? sanitizedExcludes.length > 0;
    const cacheKey = generateSemanticCacheKey(finalSystemPrompt, finalUserPrompt, sanitizedTopic);
    const cachedResponse = shouldBypassCache ? null : await getCachedAIResponse(cacheKey);

    if (cachedResponse) {
      log(`[Orchestrator] ⚡ Multi-Tier Semantic Cache HIT (${Date.now() - startTime}ms)`);
      const parsed = parseResponse(cachedResponse);
      return {
        success: true,
        data: parsed,
        cached: true,
        latencyMs: Date.now() - startTime,
      };
    }

    // 5. Live Multi-Provider AI Inference with Single-Flight Mutex (Thundering Herd Guard)
    log('[Orchestrator] ❄️ Cache Miss. Executing Single-Flight multi-AI inference pool...');
    const runInference = async () => {
      const generated = await generateWithFallback(
        [
          { role: 'system', content: finalSystemPrompt },
          { role: 'user', content: finalUserPrompt },
        ],
        options
      );

      if (!shouldBypassCache) {
        const ttlSeconds = calculateAdaptiveTTL(sanitizedTopic, overrideWebContext !== undefined);
        setCachedAIResponse(cacheKey, generated, ttlSeconds).catch((err) => {
          console.warn('[Orchestrator] Cache write error:', err?.message || err);
        });
      }

      return generated;
    };
    const responseText = shouldBypassCache
      ? await runInference()
      : await executeSingleFlight(cacheKey, runInference);

    const parsed = parseResponse(responseText);
    return {
      success: true,
      data: parsed,
      cached: false,
      latencyMs: Date.now() - startTime,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'An unexpected error occurred.';
    console.error('[Orchestrator] Error during generation:', message);

    if (message.startsWith('CONTENT_SAFETY:')) {
      return {
        success: false,
        error: 'Your topic contains terms that violate content safety policies. Please try a different query.',
      };
    }

    if (
      message.includes('cannot be empty') ||
      message.includes('valid text string') ||
      message.includes('invalid characters')
    ) {
      return { success: false, error: message };
    }

    return {
      success: false,
      error: 'AI generation is temporarily busy. Please wait a moment and try again.',
    };
  }
}
