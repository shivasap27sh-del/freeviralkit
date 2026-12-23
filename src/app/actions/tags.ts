'use server';

import { checkRateLimit, executeAIGeneration, safeParseJsonArray, sanitizeInput } from './core';
import { enforceTagBudget, fetchYouTubeAutocomplete } from '@/lib/youtubeLiveIntel';

export type TagsSource = 'live-youtube' | 'ai-fallback';

export interface GenerateTagsResult {
  success: boolean;
  tags?: string[];
  liveTags?: string[];
  semanticTags?: string[];
  source?: TagsSource;
  error?: string;
}

const MAX_LIVE_TAGS_IN_BUDGET = 10;

export async function generateTagsOnly(
  topic: string,
  excludeTags: string[] = [],
  niche?: string,
  webContext?: string,
  skipRateLimit = false
): Promise<GenerateTagsResult> {
  // Validate before hitting external YouTube suggest endpoint so unsafe/empty input fails fast
  let cleanTopic: string;
  try {
    cleanTopic = sanitizeInput(topic, 250);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid topic.';
    return {
      success: false,
      source: 'ai-fallback',
      error: message.startsWith('CONTENT_SAFETY:')
        ? 'Your topic contains terms that violate content safety policies. Please try a different query.'
        : message,
    };
  }

  if (!skipRateLimit) {
    const rateLimit = await checkRateLimit(10, 60 * 1000, 'tags');
    if (!rateLimit.allowed) {
      return {
        success: false,
        source: 'ai-fallback',
        error: `Rate limit reached. Please wait ${rateLimit.retryAfter} seconds.`,
      };
    }
  }

  const excludedSet = new Set(excludeTags.map((t) => t.trim().toLowerCase()).filter(Boolean));
  const rawLiveSuggestions = await fetchYouTubeAutocomplete(cleanTopic);
  const candidateLiveTags = rawLiveSuggestions
    .filter((tag) => !excludedSet.has(tag))
    .slice(0, MAX_LIVE_TAGS_IN_BUDGET);

  const liveContext =
    rawLiveSuggestions.length > 0
      ? `Real YouTube Search Autocomplete Queries:\n- ${rawLiveSuggestions.join('\n- ')}`
      : '';
  const combinedWebContext = [webContext?.trim(), liveContext].filter(Boolean).join('\n\n') || undefined;

  const result = await executeAIGeneration({
    topic: cleanTopic,
    excludeItems: [...excludeTags, ...candidateLiveTags],
    overrideWebContext: combinedWebContext,
    skipRateLimit: true,
    bypassCache: excludeTags.length > 0,
    systemPrompt: (context) => `<role>
You are an expert YouTube metadata engineer who specializes in search optimization and suggested-video algorithm placement.
You understand how YouTube's search neural network connects exact user queries, voice searches, and related ecosystem tags.
</role>

<context>
${niche ? `Niche Focus: "${niche}". Use genuine insider keywords and search phrases specific to ${niche}.` : 'General YouTube Audience.'}
${context ? `Current Trending & Live Search Context:\n${context}` : ''}
</context>`,

    userPrompt: (_context, excludes) => `<instruction>
Generate 14-18 complementary high-performing YouTube search tags for: "${cleanTopic}"
</instruction>

<tag_structure>
Follow this 4-tier discovery structure:
1. Exact search phrases not already covered by the live autocomplete seed list.
2. Voice & question searches ("how to...", "why is...", "is it worth it...").
3. Adjacent suggested tags that place this video next to top competitor videos in the "Up Next" sidebar.
4. Long-tail ultra-specific multi-word phrases and natural variations.
</tag_structure>

<strict_rules>
- Keep tags concise and high-signal so the combined package fits under 485 characters (YouTube's hard ceiling is 500).
- All lowercase. No # hashtag symbols.
- BANNED FILLER: Never include useless spam tags like "viral", "trending", "fyp", "best video", "youtube".
- Only include "shorts" if the topic specifically targets short-form content.
${excludes.length > 0 ? `- DO NOT repeat any of these existing tags: ${JSON.stringify(excludes)}` : ''}
</strict_rules>

<output_format>
Return ONLY a valid JSON array of strings.
["tag one", "tag two", "how to do something"]
</output_format>
[Variation Seed: ${Math.random().toString(36).substring(2, 10)}]`,
    options: { temperature: 0.75, maxTokens: 600 },
    parseResponse: safeParseJsonArray,
  });

  if (!result.success || !result.data) {
    return {
      success: false,
      tags: [],
      liveTags: [],
      semanticTags: [],
      source: 'ai-fallback',
      error: result.error || 'Failed to generate tags.',
    };
  }

  const budgeted = enforceTagBudget(candidateLiveTags, result.data, 485);
  return {
    success: true,
    tags: budgeted.allTags,
    liveTags: budgeted.liveTags,
    semanticTags: budgeted.semanticTags,
    source: budgeted.liveTags.length > 0 ? 'live-youtube' : 'ai-fallback',
  };
}
