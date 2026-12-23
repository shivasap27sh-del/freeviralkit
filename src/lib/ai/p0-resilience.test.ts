import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockIncr = vi.fn();
const mockExpire = vi.fn();
const mockGet = vi.fn();

vi.mock('@upstash/redis', () => ({
  Redis: vi.fn().mockImplementation(() => ({
    incr: mockIncr,
    expire: mockExpire,
    get: mockGet,
    del: vi.fn().mockResolvedValue(1),
    set: vi.fn().mockResolvedValue('OK'),
  })),
}));

import { checkRedisRateLimit, checkLocalRateLimit } from './rateLimiter';
import { generateSemanticCacheKey, normalizeSemanticQuery } from './cache';

describe('rateLimiter P0 fixes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.UPSTASH_REDIS_REST_URL = 'https://example.upstash.io';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'test-token';
    mockGet.mockResolvedValue(0);
    mockIncr.mockResolvedValue(1);
    mockExpire.mockResolvedValue(1);
  });

  it('sets a bounded TTL via redis.expire on every increment and namespaces by bucket', async () => {
    const res = await checkRedisRateLimit('203.0.113.10', 10, 60_000, 'vision');
    expect(res).toEqual({ allowed: true });
    expect(mockIncr).toHaveBeenCalledTimes(1);
    const key = String(mockIncr.mock.calls[0][0]);
    expect(key).toContain('ratelimit:vision:203.0.113.10:');
    expect(mockExpire).toHaveBeenCalledWith(key, 120);
  });

  it('isolates in-memory rate limit buckets per tool', () => {
    expect(checkLocalRateLimit('198.51.100.7', 1, 60_000, 'pack')).toEqual({ allowed: true });
    expect(checkLocalRateLimit('198.51.100.7', 1, 60_000, 'pack').allowed).toBe(false);
    expect(checkLocalRateLimit('198.51.100.7', 1, 60_000, 'vision')).toEqual({ allowed: true });
  });
});

describe('cache P0 fixes', () => {
  it('treats 2027 as a year noise token like 2026', () => {
    expect(normalizeSemanticQuery('Best Gaming Tips 2027')).toBe('gaming');
  });

  it('distinguishes different userPrompt options even when topic is identical, while ignoring Variation Seed', () => {
    const sys = 'You are a YouTube SEO assistant.';
    const a = generateSemanticCacheKey(sys, 'Tone: bold\nTopic: minecraft\n[Variation Seed: abc123]', 'minecraft');
    const aAgain = generateSemanticCacheKey(sys, 'Tone: bold\nTopic: minecraft\n[Variation Seed: xyz999]', 'minecraft');
    const b = generateSemanticCacheKey(sys, 'Tone: calm\nTopic: minecraft\n[Variation Seed: abc123]', 'minecraft');

    expect(a).toBe(aAgain);
    expect(a).not.toBe(b);
  });
});
