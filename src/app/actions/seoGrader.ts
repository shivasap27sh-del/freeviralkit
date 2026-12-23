'use server';

import { executeAIGeneration, safeParseJsonObject, sanitizeInput } from './core';

export interface SEOResult {
  score: number;
  verdict: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

export async function gradeVideoSEO(title: string, description: string, tags: string) {
  let cleanTitle = '';
  let cleanDesc = '';
  let cleanTags = '';
  try {
    cleanTitle = (title || '').trim() ? sanitizeInput(title, 200) : '';
    cleanDesc = description && description.trim() ? sanitizeInput(description, 5000) : '';
    cleanTags = tags && tags.trim() ? sanitizeInput(tags, 1000) : '';
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid input.';
    return {
      success: false,
      error: message.startsWith('CONTENT_SAFETY:')
        ? 'Your metadata contains terms that violate content safety policies. Please revise and try again.'
        : message,
    };
  }

  if (!cleanTitle && !cleanDesc) {
    return { success: false, error: 'Please enter at least a video title or description to audit.' };
  }

  const topicSeed = cleanTitle || (cleanDesc ? cleanDesc.slice(0, 60) : 'YouTube Video SEO');
  const currentYear = new Date().getFullYear();

  const result = await executeAIGeneration({
    topic: topicSeed,
    systemPrompt: () => `<role>
You are a senior YouTube SEO auditor and search ranking engineer.
You evaluate Video Metadata across 4 critical ranking factors:
1. Title CTR Potential & Mobile Length (Sweet spot: 45-65 characters)
2. Description Search Snippet (Keywords in first 150 characters)
3. User Retention Signals (Timestamps/Chapters present)
4. Cross-Metadata Keyword Synergy (Alignment between Title, Description, and Tags)
</role>`,

    userPrompt: () => `<instruction>
Audit and grade the following YouTube video metadata package:
Title: "${cleanTitle || '(None provided)'}"
Description: "${cleanDesc || '(None provided)'}"
Tags: "${cleanTags || '(None provided)'}"
</instruction>

<scoring_rubric>
- Score 90-100: Flawless mobile-optimized title, keyword-rich first 150 chars in description, chapters included, synergistic tags.
- Score 70-89: Good metadata but missing timestamps, slightly too long title, or weak CTA.
- Score <70: Severely truncated title (>70 chars), empty description, keyword stuffing, or misaligned tags.
</scoring_rubric>

<output_format>
Return ONLY a valid JSON object matching this schema:
{
  "score": 85,
  "verdict": "Strong keyword foundations, but title is 72 characters and will get cut off on smartphones.",
  "strengths": [
    "Primary keyword is placed directly in the first sentence of the description.",
    "Includes relevant community hashtags."
  ],
  "weaknesses": [
    "Title exceeds 65 characters (risk of mobile truncation).",
    "Missing timestamp chapters for Google Key Moments."
  ],
  "recommendations": [
    "Shorten title to: 'How to Build a Fast PC in ${currentYear} (Beginner Guide)'",
    "Add 4-5 chapter timestamps starting with 00:00 Intro."
  ]
}
</output_format>`,
    options: { temperature: 0.2, maxTokens: 800 },
    parseResponse: (text) => {
      const parsed = safeParseJsonObject<SEOResult>(text);
      if (!parsed || typeof parsed.score !== 'number') {
        throw new Error('Failed to parse SEO grade.');
      }
      return parsed;
    },
  });

  return result.success && result.data
    ? { success: true, result: result.data }
    : { success: false, error: result.error || 'Failed to grade SEO.' };
}
