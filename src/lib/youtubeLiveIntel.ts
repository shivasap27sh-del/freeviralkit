/**
 * Live YouTube Search Autocomplete & Competitor SERP Intelligence.
 * Pure parsers are exported for deterministic unit testing; network fetchers
 * enforce strict HTTPS host allowlists, timeouts, bounded TTL caches, and
 * graceful empty-array fallbacks so outages never block AI generation.
 */

export interface CompetitorVideoSummary {
  videoId: string;
  title: string;
  charLength: number;
  channel: string;
  viewCountText: string;
  publishedText: string;
}

export interface TagBudgetResult {
  liveTags: string[];
  semanticTags: string[];
  allTags: string[];
}

export const VIDEO_ID_REGEX = /^[\w-]{11}$/;

const SUGGEST_ENDPOINT = 'https://suggestqueries.google.com/complete/search';
const SUGGEST_HOST = 'suggestqueries.google.com';
const YOUTUBE_SEARCH_ENDPOINT = 'https://www.youtube.com/results';
const YOUTUBE_HOST = 'www.youtube.com';

const MAX_SUGGESTIONS = 20;
const MAX_SUGGESTION_LENGTH = 80;
const MAX_COMPETITORS = 8;
const MAX_QUERY_LENGTH = 120;

const SUGGEST_TIMEOUT_MS = 1500;
const SERP_TIMEOUT_MS = 2500;

const SUGGEST_CACHE_MAX = 200;
const SUGGEST_CACHE_TTL_MS = 30 * 60 * 1000;
const SERP_CACHE_MAX = 100;
const SERP_CACHE_TTL_MS = 60 * 60 * 1000;

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

const NAMED_ENTITIES: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const suggestCache = new Map<string, CacheEntry<string[]>>();
const serpCache = new Map<string, CacheEntry<CompetitorVideoSummary[]>>();

function readCache<T>(cache: Map<string, CacheEntry<T>>, key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() >= entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.value;
}

function writeCache<T>(
  cache: Map<string, CacheEntry<T>>,
  key: string,
  value: T,
  maxEntries: number,
  ttlMs: number
): void {
  const now = Date.now();
  if (cache.size >= maxEntries && !cache.has(key)) {
    for (const [k, entry] of cache) {
      if (now >= entry.expiresAt) cache.delete(k);
    }
  }
  while (cache.size >= maxEntries && !cache.has(key)) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey === undefined) break;
    cache.delete(oldestKey);
  }
  cache.set(key, { value, expiresAt: now + ttlMs });
}

/**
 * Decodes common named, decimal, and hex HTML entities safely.
 */
export function decodeHtmlEntities(input: string): string {
  if (!input || typeof input !== 'string') return '';
  return input.replace(/&(#x[\da-fA-F]+|#\d+|amp|lt|gt|quot|apos|nbsp);/g, (match, entity: string) => {
    if (entity.startsWith('#x')) {
      const code = Number.parseInt(entity.slice(2), 16);
      return code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }
    if (entity.startsWith('#')) {
      const code = Number.parseInt(entity.slice(1), 10);
      return code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }
    return NAMED_ENTITIES[entity] ?? match;
  });
}

function cleanTagToken(raw: string): string {
  // Decode entities first, then strip bounded HTML tags and YouTube-breaking delimiters
  return decodeHtmlEntities(raw)
    .replace(/<[^<>]{1,100}>/g, ' ')
    .replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200D\uFEFF]/g, '')
    .replace(/[#<>,]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Safely parses YouTube autocomplete responses (plain JSON array or JSONP wrapper).
 * Handles both string items and tuple items like `["suggestion", 0, [512]]`.
 */
export function parseYouTubeSuggestResponse(raw: string): string[] {
  if (!raw || typeof raw !== 'string') return [];

  const firstBracket = raw.indexOf('[');
  const lastBracket = raw.lastIndexOf(']');
  if (firstBracket === -1 || lastBracket <= firstBracket) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.slice(firstBracket, lastBracket + 1));
  } catch {
    return [];
  }

  if (!Array.isArray(parsed) || !Array.isArray(parsed[1])) return [];

  const results: string[] = [];
  const seen = new Set<string>();

  for (const entry of parsed[1]) {
    const rawCandidate =
      typeof entry === 'string'
        ? entry
        : Array.isArray(entry) && typeof entry[0] === 'string'
        ? entry[0]
        : null;
    if (!rawCandidate) continue;

    const clean = cleanTagToken(rawCandidate);
    if (clean.length < 2 || clean.length > MAX_SUGGESTION_LENGTH) continue;
    if (!/[a-z0-9]/.test(clean) || seen.has(clean)) continue;

    seen.add(clean);
    results.push(clean);
    if (results.length >= MAX_SUGGESTIONS) break;
  }

  return results;
}

/**
 * Extracts a JSON object assigned to a JS variable marker (e.g. `ytInitialData`)
 * using a linear brace-depth scanner instead of backtracking regexes.
 */
export function extractJsonObjectAfterMarker(
  html: string,
  marker: string
): Record<string, unknown> | null {
  if (!html || typeof html !== 'string' || !marker) return null;

  let searchFrom = 0;
  while (searchFrom < html.length) {
    const markerIdx = html.indexOf(marker, searchFrom);
    if (markerIdx === -1) return null;
    searchFrom = markerIdx + marker.length;

    let pos = searchFrom;
    while (pos < html.length && /\s/.test(html[pos])) pos++;
    if (html[pos] !== '=') continue;
    pos++;
    while (pos < html.length && /\s/.test(html[pos])) pos++;
    if (html[pos] !== '{') continue;

    const start = pos;
    let depth = 0;
    let inString = false;
    let escaped = false;

    for (let i = start; i < html.length; i++) {
      const ch = html[i];
      if (inString) {
        if (escaped) {
          escaped = false;
        } else if (ch === '\\') {
          escaped = true;
        } else if (ch === '"') {
          inString = false;
        }
        continue;
      }
      if (ch === '"') {
        inString = true;
      } else if (ch === '{') {
        depth++;
      } else if (ch === '}') {
        depth--;
        if (depth === 0) {
          try {
            const parsed: unknown = JSON.parse(html.slice(start, i + 1));
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
              return parsed as Record<string, unknown>;
            }
          } catch {
            // Keep scanning in case an earlier marker occurred inside inline text
          }
          break;
        }
      }
    }
  }

  return null;
}

function extractYouTubeText(field: unknown): string {
  if (!field || typeof field !== 'object') return '';
  const record = field as Record<string, unknown>;
  if (typeof record.simpleText === 'string') {
    return record.simpleText.replace(/\s+/g, ' ').trim();
  }
  if (Array.isArray(record.runs)) {
    return record.runs
      .map((run) => (run && typeof run === 'object' && typeof (run as { text?: unknown }).text === 'string'
        ? (run as { text: string }).text
        : ''))
      .join('')
      .replace(/\s+/g, ' ')
      .trim();
  }
  return '';
}

/**
 * Extracts up to 8 unique public video summaries from YouTube search HTML `ytInitialData`.
 */
export function parseYouTubeSearchHtml(html: string): CompetitorVideoSummary[] {
  const initialData = extractJsonObjectAfterMarker(html, 'ytInitialData');
  if (!initialData) return [];

  const videos: CompetitorVideoSummary[] = [];
  const seenIds = new Set<string>();
  const stack: Array<{ node: unknown; depth: number }> = [{ node: initialData, depth: 0 }];
  let visited = 0;

  while (stack.length > 0 && videos.length < MAX_COMPETITORS && visited < 40_000) {
    const current = stack.pop();
    if (!current || current.depth > 24 || !current.node || typeof current.node !== 'object') continue;
    visited++;

    if (Array.isArray(current.node)) {
      // Push in reverse so earlier DOM/search-result entries are processed first
      for (let i = current.node.length - 1; i >= 0; i--) {
        stack.push({ node: current.node[i], depth: current.depth + 1 });
      }
      continue;
    }

    const obj = current.node as Record<string, unknown>;
    if (obj.videoRenderer && typeof obj.videoRenderer === 'object') {
      const vr = obj.videoRenderer as Record<string, unknown>;
      const videoId = typeof vr.videoId === 'string' ? vr.videoId : '';
      const title = extractYouTubeText(vr.title);
      if (VIDEO_ID_REGEX.test(videoId) && title && !seenIds.has(videoId)) {
        seenIds.add(videoId);
        videos.push({
          videoId,
          title,
          charLength: title.length,
          channel:
            extractYouTubeText(vr.ownerText) ||
            extractYouTubeText(vr.longBylineText) ||
            extractYouTubeText(vr.shortBylineText) ||
            'Unknown Channel',
          viewCountText:
            extractYouTubeText(vr.viewCountText) ||
            extractYouTubeText(vr.shortViewCountText),
          publishedText: extractYouTubeText(vr.publishedTimeText),
        });
      }
      continue;
    }

    const values = Object.values(obj);
    for (let i = values.length - 1; i >= 0; i--) {
      if (values[i] && typeof values[i] === 'object') {
        stack.push({ node: values[i], depth: current.depth + 1 });
      }
    }
  }

  return videos;
}

async function fetchTextWithTimeout(url: string, timeoutMs: number): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': BROWSER_UA,
        'Accept-Language': 'en-US,en;q=0.9',
      },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function normalizeQuery(query: string): string {
  if (!query || typeof query !== 'string') return '';
  return query.replace(/\s+/g, ' ').trim().slice(0, MAX_QUERY_LENGTH);
}

/**
 * Fetches live YouTube Search autocomplete suggestions using root + intent modifiers.
 */
export async function fetchYouTubeAutocomplete(query: string): Promise<string[]> {
  const cleanQuery = normalizeQuery(query);
  if (!cleanQuery) return [];

  const cacheKey = cleanQuery.toLowerCase();
  const cached = readCache(suggestCache, cacheKey);
  if (cached) return cached;

  const queries = [
    cleanQuery,
    /^how\b/i.test(cleanQuery) ? `best ${cleanQuery}` : `how ${cleanQuery}`,
    `${cleanQuery} vs`,
  ];

  const settled = await Promise.allSettled(
    queries.map((q) => {
      const url = new URL(SUGGEST_ENDPOINT);
      if (url.protocol !== 'https:' || url.hostname !== SUGGEST_HOST) {
        return Promise.resolve(null);
      }
      url.searchParams.set('client', 'youtube');
      url.searchParams.set('ds', 'yt');
      url.searchParams.set('hl', 'en');
      url.searchParams.set('q', q);
      return fetchTextWithTimeout(url.toString(), SUGGEST_TIMEOUT_MS);
    })
  );

  const merged: string[] = [];
  const seen = new Set<string>();
  for (const outcome of settled) {
    if (outcome.status !== 'fulfilled' || !outcome.value) continue;
    for (const suggestion of parseYouTubeSuggestResponse(outcome.value)) {
      if (seen.has(suggestion)) continue;
      seen.add(suggestion);
      merged.push(suggestion);
      if (merged.length >= MAX_SUGGESTIONS) break;
    }
    if (merged.length >= MAX_SUGGESTIONS) break;
  }

  if (merged.length > 0) {
    writeCache(suggestCache, cacheKey, merged, SUGGEST_CACHE_MAX, SUGGEST_CACHE_TTL_MS);
  }
  return merged;
}

/**
 * Fetches up to 8 currently ranking videos from YouTube Search results.
 */
export async function fetchYouTubeCompetitorSERP(query: string): Promise<CompetitorVideoSummary[]> {
  const cleanQuery = normalizeQuery(query);
  if (!cleanQuery) return [];

  const cacheKey = cleanQuery.toLowerCase();
  const cached = readCache(serpCache, cacheKey);
  if (cached) return cached;

  const url = new URL(YOUTUBE_SEARCH_ENDPOINT);
  if (url.protocol !== 'https:' || url.hostname !== YOUTUBE_HOST) return [];
  url.searchParams.set('search_query', cleanQuery);

  const html = await fetchTextWithTimeout(url.toString(), SERP_TIMEOUT_MS);
  if (!html) return [];

  const videos = parseYouTubeSearchHtml(html);
  if (videos.length > 0) {
    writeCache(serpCache, cacheKey, videos, SERP_CACHE_MAX, SERP_CACHE_TTL_MS);
  }
  return videos;
}

/**
 * Merges live YouTube autocomplete tags and AI semantic tags within YouTube Studio's
 * comma-delimited character budget, prioritizing live search terms first.
 */
export function enforceTagBudget(
  liveTags: string[],
  aiTags: string[],
  maxChars = 490
): TagBudgetResult {
  const budget = Math.max(0, Math.floor(maxChars));
  const seen = new Set<string>();
  const outLive: string[] = [];
  const outSemantic: string[] = [];
  const allTags: string[] = [];
  let currentLength = 0;

  const appendFrom = (items: string[], target: string[]) => {
    if (!Array.isArray(items)) return;
    for (const raw of items) {
      if (typeof raw !== 'string') continue;
      const clean = cleanTagToken(raw);
      if (!clean || seen.has(clean)) continue;
      const nextLength = allTags.length === 0 ? clean.length : currentLength + 1 + clean.length;
      if (nextLength > budget) continue;

      seen.add(clean);
      target.push(clean);
      allTags.push(clean);
      currentLength = nextLength;
    }
  };

  appendFrom(liveTags, outLive);
  appendFrom(aiTags, outSemantic);

  return {
    liveTags: outLive,
    semanticTags: outSemantic,
    allTags,
  };
}
