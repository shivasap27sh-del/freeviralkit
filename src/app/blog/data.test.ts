import { describe, it, expect, vi } from 'vitest';

vi.mock('next/cache', () => ({
  unstable_cache: <T extends (...args: never[]) => unknown>(fn: T) => fn,
}));

import { getAllSlugs, getPublishedSlugs, pickAuthoritativePost, SLUG_ALIASES } from './data';
import { STATIC_BLOG_POSTS } from '@/data/blogPosts';
import nextConfig from '../../../next.config';

describe('Blog canonical aliases & redirects (Track 1)', () => {
  it('always prefers the git-tracked static post over a stale DB row even when shorter', () => {
    const target = STATIC_BLOG_POSTS.find((p) => p.slug === 'youtube-chapters-google-key-moments-seo')!;
    const staleDbRow = {
      ...target,
      category: 'Old Stale Category',
      readTime: '99 min read',
      content: `${target.content}\nExtra stale padding from old DB row so DB string is longer`,
    };
    const picked = pickAuthoritativePost(staleDbRow);
    expect(picked.category).toBe(target.category);
    expect(picked.readTime).toBe(target.readTime);
    expect(picked.content).toBe(target.content);
  });

  it('keeps DB-only posts absent from static blogPosts.ts', () => {
    const dbOnly = {
      slug: 'future-db-only-post',
      title: 'Future Post',
      description: 'Drafted directly in Neon DB',
      content: 'Body text',
      date: '2026-12-23T00:00:00.000Z',
      readTime: '3 min read',
      category: 'YouTube SEO',
      tags: ['youtube'],
    };
    expect(pickAuthoritativePost(dbOnly)).toEqual(dbOnly);
  });
  it('excludes SLUG_ALIASES keys from getAllSlugs and getPublishedSlugs so they never emit 200 duplicate pages', async () => {
    const allSlugs = await getAllSlugs();
    const publishedSlugs = await getPublishedSlugs();

    for (const alias of Object.keys(SLUG_ALIASES)) {
      expect(allSlugs).not.toContain(alias);
      expect(publishedSlugs).not.toContain(alias);
    }
  });

  it('defines permanent 308 redirects in next.config.ts for every SLUG_ALIAS, deleted legacy slugs, and /blog/page/:page', async () => {
    expect(typeof nextConfig.redirects).toBe('function');
    const redirects = await nextConfig.redirects!();
    const bySource = new Map(redirects.map((r) => [r.source, r]));

    for (const [alias, target] of Object.entries(SLUG_ALIASES)) {
      const rule = bySource.get(`/blog/${alias}`);
      expect(rule).toBeDefined();
      expect(rule?.destination).toBe(`/blog/${target}`);
      expect(rule?.permanent).toBe(true);
    }

    expect(bySource.get('/blog/freeviralkit-vs-vidiq-vs-tubebuddy')?.destination).toBe('/blog/freeviralkit-vs-vidiq-tubebuddy');
    expect(bySource.get('/blog/page/:page')?.destination).toBe('/blog');
    expect(bySource.get('/blog/page/:page')?.permanent).toBe(true);
  });
});
