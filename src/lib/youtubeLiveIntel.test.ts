import { describe, expect, it } from 'vitest';
import {
  decodeHtmlEntities,
  enforceTagBudget,
  extractJsonObjectAfterMarker,
  parseYouTubeSearchHtml,
  parseYouTubeSuggestResponse,
} from './youtubeLiveIntel';

describe('parseYouTubeSuggestResponse', () => {
  it('parses standard JSON array suggestions, lowercases, and deduplicates', () => {
    const raw = JSON.stringify([
      'minecraft',
      ['Minecraft Tips', 'minecraft tips', '  How To Build In Minecraft  ', 'minecraft shaders'],
    ]);

    expect(parseYouTubeSuggestResponse(raw)).toEqual([
      'minecraft tips',
      'how to build in minecraft',
      'minecraft shaders',
    ]);
  });

  it('parses JSONP client=youtube response with tuple entries', () => {
    const raw =
      'window.google.ac.h(["ai coding",[["AI coding assistant",0,[512]],["ai coding tools",0,[512]],["AI Coding Assistant",0,[512]]],{"k":1}])';

    expect(parseYouTubeSuggestResponse(raw)).toEqual([
      'ai coding assistant',
      'ai coding tools',
    ]);
  });

  it('strips hashtags, HTML tags, control chars, and rejects junk entries', () => {
    const raw = JSON.stringify([
      'query',
      [
        '#Python Tutorial',
        '<b>learn python</b>',
        'a',
        '!!!',
        'python\u0000\u200B  basics',
        'x'.repeat(120),
        '',
        null,
      ],
    ]);

    expect(parseYouTubeSuggestResponse(raw)).toEqual([
      'python tutorial',
      'learn python',
      'python basics',
    ]);
  });

  it('caps total suggestion count at 20', () => {
    const many = Array.from({ length: 35 }, (_, i) => `youtube topic query ${i + 1}`);
    const raw = JSON.stringify(['youtube', many]);

    const result = parseYouTubeSuggestResponse(raw);
    expect(result).toHaveLength(20);
    expect(result[0]).toBe('youtube topic query 1');
    expect(result[19]).toBe('youtube topic query 20');
  });

  it('returns empty array for empty or malformed inputs', () => {
    expect(parseYouTubeSuggestResponse('')).toEqual([]);
    expect(parseYouTubeSuggestResponse('not json at all')).toEqual([]);
    expect(parseYouTubeSuggestResponse('callback({broken})')).toEqual([]);
    expect(parseYouTubeSuggestResponse('{"a":1}')).toEqual([]);
    expect(parseYouTubeSuggestResponse('["only-query"]')).toEqual([]);
  });
});

describe('extractJsonObjectAfterMarker', () => {
  it('extracts nested objects containing braces and semicolons inside strings', () => {
    const html = `<script>var ytInitialData = {"title":"React }; {Guide}","meta":{"ok":true}};const next = 1;</script>`;
    expect(extractJsonObjectAfterMarker(html, 'ytInitialData')).toEqual({
      title: 'React }; {Guide}',
      meta: { ok: true },
    });
  });

  it('handles escaped quotes cleanly and rejects missing/malformed markers', () => {
    const html = `<script>var ytInitialPlayerResponse = {"videoDetails":{"title":"Say \\"Hi\\""}};</script>`;
    expect(extractJsonObjectAfterMarker(html, 'ytInitialPlayerResponse')).toEqual({
      videoDetails: { title: 'Say "Hi"' },
    });
    expect(extractJsonObjectAfterMarker('<html></html>', 'ytInitialData')).toBeNull();
    expect(extractJsonObjectAfterMarker('var ytInitialData = {unterminated', 'ytInitialData')).toBeNull();
  });
});

describe('parseYouTubeSearchHtml', () => {
  const makeRenderer = (i: number, overrides: Record<string, unknown> = {}) => ({
    videoRenderer: {
      videoId: `vidID${String(i).padStart(6, '0')}`,
      title: { runs: [{ text: `Video Title ${i}; {Test}` }] },
      ownerText: { runs: [{ text: `Channel ${i}` }] },
      viewCountText: { simpleText: `${i * 10}K views` },
      publishedTimeText: { simpleText: `${i} days ago` },
      ...overrides,
    },
  });

  it('extracts up to 8 unique valid videos from ytInitialData', () => {
    const contents = [
      makeRenderer(1),
      makeRenderer(1), // duplicate videoId should be ignored
      ...Array.from({ length: 10 }, (_, idx) => makeRenderer(idx + 2)),
      { videoRenderer: { videoId: 'bad-id', title: { simpleText: 'Invalid' } } },
    ];

    const data = {
      contents: {
        twoColumnSearchResultsRenderer: {
          primaryContents: {
            sectionListRenderer: {
              contents: [{ itemSectionRenderer: { contents } }],
            },
          },
        },
      },
    };
    const html = `<html><script>var ytInitialData = ${JSON.stringify(data)};</script></html>`;

    const videos = parseYouTubeSearchHtml(html);
    expect(videos).toHaveLength(8);
    expect(videos[0]).toEqual({
      videoId: 'vidID000001',
      title: 'Video Title 1; {Test}',
      charLength: 'Video Title 1; {Test}'.length,
      channel: 'Channel 1',
      viewCountText: '10K views',
      publishedText: '1 days ago',
    });
  });

  it('returns empty array for missing or malformed HTML', () => {
    expect(parseYouTubeSearchHtml('')).toEqual([]);
    expect(parseYouTubeSearchHtml('<html><body>No data</body></html>')).toEqual([]);
    expect(parseYouTubeSearchHtml('<script>var ytInitialData = {broken: true;</script>')).toEqual([]);
  });
});

describe('enforceTagBudget', () => {
  it('prioritizes live tags, deduplicates case-insensitively, and sanitizes junk', () => {
    const result = enforceTagBudget(
      ['#Minecraft Tips', 'survival, guide', 'MINECRAFT TIPS'],
      ['minecraft tips', 'minecraft survival', '<b>building ideas</b>'],
      490
    );

    expect(result).toEqual({
      liveTags: ['minecraft tips', 'survival guide'],
      semanticTags: ['minecraft survival', 'building ideas'],
      allTags: ['minecraft tips', 'survival guide', 'minecraft survival', 'building ideas'],
    });
  });

  it('strictly enforces the 490-char ceiling when joined with commas', () => {
    const live = Array.from({ length: 20 }, (_, i) => `live youtube search phrase ${String(i).padStart(2, '0')}`);
    const ai = Array.from({ length: 20 }, (_, i) => `ai semantic longtail tag ${String(i).padStart(2, '0')}`);

    const result = enforceTagBudget(live, ai);
    expect(result.allTags.join(',').length).toBeLessThanOrEqual(490);
    expect(result.liveTags.length).toBeGreaterThan(0);
    expect(result.allTags).toEqual([...result.liveTags, ...result.semanticTags]);
  });

  it('supports custom maxChars ceiling and skips tags that overflow while allowing shorter ones', () => {
    const result = enforceTagBudget(['alpha', 'very long overflowing phrase'], ['beta', 'gamma'], 16);
    expect(result.allTags.join(',').length).toBeLessThanOrEqual(16);
    expect(result.liveTags).toEqual(['alpha']);
    expect(result.semanticTags).toEqual(['beta', 'gamma']);
    expect(result.allTags).toEqual(['alpha', 'beta', 'gamma']);
  });

  it('handles empty inputs cleanly', () => {
    expect(enforceTagBudget([], [])).toEqual({
      liveTags: [],
      semanticTags: [],
      allTags: [],
    });
  });
});

describe('decodeHtmlEntities', () => {
  it('decodes named, decimal, and hex entities without throwing on invalid code points', () => {
    expect(decodeHtmlEntities('Tom &amp; Jerry&#39;s &quot;Show&quot; &lt;HD&gt; &#x27;ok&#x27;')).toBe(
      `Tom & Jerry's "Show" <HD> 'ok'`
    );
    expect(decodeHtmlEntities('Bad &#99999999; entity')).toBe('Bad &#99999999; entity');
  });
});
