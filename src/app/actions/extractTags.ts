'use server';

import { checkRateLimit } from '@/lib/ai/rateLimiter';
import {
  decodeHtmlEntities,
  extractJsonObjectAfterMarker,
  VIDEO_ID_REGEX,
} from '@/lib/youtubeLiveIntel';

export interface ExtractTagsResult {
  success: boolean;
  videoId?: string;
  title?: string;
  channel?: string;
  tags?: string[];
  error?: string;
}

const ALLOWED_YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
]);

const EXTRACT_TIMEOUT_MS = 4000;

function extractValidatedVideoId(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (VIDEO_ID_REGEX.test(trimmed)) return trimmed;

  // Support bare host inputs (e.g. "youtu.be/abc...") without allowing arbitrary URLs
  const hasScheme = /^https?:\/\//i.test(trimmed);
  const candidateUrl = hasScheme ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidateUrl);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_YOUTUBE_HOSTS.has(host)) return null;

  let candidateId: string | null = null;
  const segments = parsed.pathname.split('/').filter(Boolean);

  if (host === 'youtu.be') {
    candidateId = segments[0] ?? null;
  } else if (parsed.pathname === '/watch') {
    candidateId = parsed.searchParams.get('v');
  } else if (['shorts', 'embed', 'v', 'live'].includes(segments[0] ?? '')) {
    candidateId = segments[1] ?? null;
  }

  return candidateId && VIDEO_ID_REGEX.test(candidateId) ? candidateId : null;
}

export async function extractYouTubeTagsAction(urlOrId: string): Promise<ExtractTagsResult> {
  if (!urlOrId || typeof urlOrId !== 'string') {
    return { success: false, error: 'Please enter a valid YouTube URL or Video ID' };
  }

  const videoId = extractValidatedVideoId(urlOrId);
  if (!videoId) {
    return {
      success: false,
      error: 'Please enter a valid youtube.com / youtu.be URL or 11-character Video ID',
    };
  }

  const rateLimit = await checkRateLimit(15, 60 * 1000, 'extract');
  if (!rateLimit.allowed) {
    return {
      success: false,
      error: `Rate limit reached. Please wait ${rateLimit.retryAfter} seconds before inspecting another video.`,
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), EXTRACT_TIMEOUT_MS);

  try {
    // Strictly construct URL against allowlisted host using validated 11-char ID
    const watchUrl = new URL('https://www.youtube.com/watch');
    watchUrl.searchParams.set('v', videoId);

    const res = await fetch(watchUrl.toString(), {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return {
        success: true,
        videoId,
        tags: [],
        title: 'YouTube Video',
      };
    }

    const html = await res.text();

    // 1. Parse meta keywords
    let tags: string[] = [];
    const metaKeywordsMatch = html.match(/<meta\s+name="keywords"\s+content="([^"]*)"/i);
    if (metaKeywordsMatch?.[1]) {
      tags = decodeHtmlEntities(metaKeywordsMatch[1])
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
    }

    // 2. Fallback: Linear-scanned ytInitialPlayerResponse keywords JSON
    if (tags.length === 0) {
      const playerJson = extractJsonObjectAfterMarker(html, 'ytInitialPlayerResponse');
      const videoDetails = playerJson?.videoDetails as { keywords?: unknown } | undefined;
      if (Array.isArray(videoDetails?.keywords)) {
        tags = videoDetails.keywords
          .filter((k): k is string => typeof k === 'string')
          .map((t) => t.trim())
          .filter(Boolean);
      }
    }

    // Extract and decode title & channel
    const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
    const decodedTitle = titleMatch?.[1]
      ? decodeHtmlEntities(titleMatch[1]).replace(/\s*-\s*YouTube\s*$/i, '').trim()
      : '';
    const title = decodedTitle || 'YouTube Video';

    const channelMatch = html.match(/<link\s+itemprop="name"\s+content="([^"]*)"/i);
    const channel = channelMatch?.[1] ? decodeHtmlEntities(channelMatch[1]).trim() : undefined;

    return {
      success: true,
      videoId,
      title,
      channel,
      tags: Array.from(new Set(tags)).slice(0, 50),
    };
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === 'AbortError';
    return {
      success: false,
      error: isTimeout
        ? 'Request timed out. Please try again.'
        : 'Unable to inspect tags for this video right now. Please try again.',
    };
  } finally {
    clearTimeout(timer);
  }
}
