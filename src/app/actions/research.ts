'use server';

import { checkRateLimit, executeAIGeneration, safeParseJsonObject, sanitizeInput } from './core';
import {
  fetchYouTubeAutocomplete,
  fetchYouTubeCompetitorSERP,
  type CompetitorVideoSummary,
} from '@/lib/youtubeLiveIntel';

interface ResearchCoreData {
  volume: 'High' | 'Medium' | 'Low';
  competition: 'High' | 'Medium' | 'Low';
  ideas: Array<{ title: string; reason: string }>;
}

export interface ResearchTopicResult {
  success: boolean;
  data?: ResearchCoreData & {
    liveSuggestions: string[];
    competitors: CompetitorVideoSummary[];
  };
  error?: string;
}

export async function researchTopic(niche: string): Promise<ResearchTopicResult> {
  let cleanNiche: string;
  try {
    cleanNiche = sanitizeInput(niche, 200);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid niche topic.';
    return {
      success: false,
      error: message.startsWith('CONTENT_SAFETY:')
        ? 'Your topic contains terms that violate content safety policies. Please try a different query.'
        : message,
    };
  }

  const rateLimit = await checkRateLimit(10, 60 * 1000, 'research');
  if (!rateLimit.allowed) {
    return {
      success: false,
      error: `Rate limit reached. Please wait ${rateLimit.retryAfter} seconds.`,
    };
  }

  const currentYear = new Date().getFullYear();
  const [suggestOutcome, serpOutcome] = await Promise.allSettled([
    fetchYouTubeAutocomplete(cleanNiche),
    fetchYouTubeCompetitorSERP(cleanNiche),
  ]);

  const liveSuggestions = suggestOutcome.status === 'fulfilled' ? suggestOutcome.value : [];
  const competitors = serpOutcome.status === 'fulfilled' ? serpOutcome.value : [];

  const contextSections: string[] = [];
  if (liveSuggestions.length > 0) {
    contextSections.push(
      `Live YouTube Autocomplete Demand Signal (${liveSuggestions.length} real queries):\n- ${liveSuggestions.join('\n- ')}`
    );
  }
  if (competitors.length > 0) {
    const topLines = competitors.map(
      (v) => `- "${v.title}" (${v.charLength} chars, ${v.channel}${v.viewCountText ? `, ${v.viewCountText}` : ''})`
    );
    contextSections.push(`Currently Ranking YouTube Videos:\n${topLines.join('\n')}`);
  }
  const liveIntelContext = contextSections.join('\n\n') || undefined;

  const result = await executeAIGeneration<ResearchCoreData | null>({
    topic: cleanNiche,
    overrideWebContext: liveIntelContext,
    skipRateLimit: true,
    systemPrompt: (context) => `<role>
You are an expert YouTube market analyst and niche monetization strategist.
You identify high-opportunity search vacuums where audience demand is surging but high-quality creator supply is low.
</role>
${context ? `\n<live_youtube_intel>\n${context}\n</live_youtube_intel>` : ''}`,

    userPrompt: (context) => `<instruction>
Perform an in-depth topic & market opportunity analysis for the niche: "${cleanNiche}" (Current year: ${currentYear})
${context ? 'Ground your demand assessment and gap ideas in the live YouTube autocomplete queries and currently ranking videos above.' : ''}
</instruction>

<analysis_requirements>
1. "volume": Overall search interest level ("High", "Medium", or "Low").
2. "competition": Competitor saturation level ("High", "Medium", or "Low").
3. "ideas": Exactly 5 breakout video concepts that target underserved search queries. Avoid duplicating existing ranking titles. For each idea:
   - "title": High-CTR video title (45-65 characters).
   - "reason": Clear strategic rationale explaining the audience search intent and monetization potential (e.g. High AdSense RPM, Affiliate buyer intent, or viral mass appeal).
</analysis_requirements>

<output_format>
Return ONLY a valid JSON object:
{
  "volume": "High",
  "competition": "Medium",
  "ideas": [
    {
      "title": "5 Best Budget Mics for YouTube in ${currentYear}",
      "reason": "High commercial purchase intent with top affiliate commission conversion rates."
    },
    {
      "title": "Why 90% of Beginner Channels Fail in Month 1",
      "reason": "Captures high-volume problem-aware searches with strong viewer retention."
    }
  ]
}
</output_format>`,
    options: { temperature: 0.8, maxTokens: 800 },
    parseResponse: (text) => safeParseJsonObject<ResearchCoreData>(text),
  });

  if (!result.success || !result.data || !Array.isArray(result.data.ideas)) {
    return {
      success: false,
      error: result.error || 'Failed to generate research.',
    };
  }

  return {
    success: true,
    data: {
      ...result.data,
      liveSuggestions,
      competitors,
    },
  };
}
