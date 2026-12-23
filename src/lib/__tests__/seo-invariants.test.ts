import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { STATIC_BLOG_POSTS } from '@/data/blogPosts';
import { coreTools, nicheTools } from '@/data/toolsCatalog';
import { aboutStats } from '@/data/aboutData';

const repoRoot = path.resolve(__dirname, '../../..');

function walkFiles(dir: string, predicate: (file: string) => boolean): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walkFiles(full, predicate));
    else if (predicate(full)) results.push(full);
  }
  return results;
}

describe('FreeViralKit SEO & Content Invariants', () => {
  it('never duplicates FreeViralKit inside child page metadata.title strings', () => {
    const pages = walkFiles(path.join(repoRoot, 'src/app'), (f) => f.endsWith('page.tsx'));
    const offenders: string[] = [];

    for (const file of pages) {
      const txt = fs.readFileSync(file, 'utf8');
      const m = txt.match(/^\s*title:\s*(['"])([^\n]+?)\1/m);
      if (m && m[2].includes('FreeViralKit')) {
        offenders.push(`${path.relative(repoRoot, file)} -> ${m[2]}`);
      }
    }

    expect(offenders).toEqual([]);
  });

  it('contains zero stale 2024 copy across src/app page files', () => {
    const pages = walkFiles(path.join(repoRoot, 'src/app'), (f) => f.endsWith('page.tsx'));
    const offenders = pages
      .filter((f) => /\b2024\b/.test(fs.readFileSync(f, 'utf8')))
      .map((f) => path.relative(repoRoot, f));

    expect(offenders).toEqual([]);
  });

  it('keeps every blog post >= 600 words with zero broken internal /blog/ links and zero orphans', () => {
    const validSlugs = new Set(STATIC_BLOG_POSTS.map((p) => p.slug));
    const inbound = new Map<string, number>(STATIC_BLOG_POSTS.map((p) => [p.slug, 0]));
    const shortPosts: string[] = [];
    const brokenLinks: string[] = [];

    const srcFiles = walkFiles(
      path.join(repoRoot, 'src'),
      (f) => /\.(ts|tsx)$/.test(f) && !f.endsWith('blogPosts.ts') && !f.endsWith('.test.ts')
    );

    for (const file of srcFiles) {
      const txt = fs.readFileSync(file, 'utf8');
      for (const post of STATIC_BLOG_POSTS) {
        if (txt.includes(`/blog/${post.slug}`)) {
          inbound.set(post.slug, (inbound.get(post.slug) || 0) + 1);
        }
      }
    }

    for (const post of STATIC_BLOG_POSTS) {
      const words = post.content.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
      if (words < 600) shortPosts.push(`${post.slug} (${words}w)`);

      const re = /\]\(\/blog\/([a-z0-9-]+)\)/g;
      let match: RegExpExecArray | null;
      while ((match = re.exec(post.content)) !== null) {
        if (!validSlugs.has(match[1])) brokenLinks.push(`${post.slug} -> ${match[1]}`);
      }

      for (const other of STATIC_BLOG_POSTS) {
        if (post.slug !== other.slug && other.content.includes(`/blog/${post.slug}`)) {
          inbound.set(post.slug, (inbound.get(post.slug) || 0) + 1);
        }
      }
    }

    const orphans = STATIC_BLOG_POSTS.filter((p) => (inbound.get(p.slug) || 0) === 0).map((p) => p.slug);

    expect(shortPosts).toEqual([]);
    expect(brokenLinks).toEqual([]);
    expect(orphans).toEqual([]);
  });

  it('keeps aboutData tool count in sync with toolsCatalog and uses crimson play-frame icon', () => {
    const totalTools = String(coreTools.length + nicheTools.length);
    const toolStat = aboutStats.find((s) => s.label.toLowerCase().includes('tool'));
    expect(toolStat?.value).toBe(totalTools);

    const appIcon = fs.readFileSync(path.join(repoRoot, 'src/app/icon.svg'), 'utf8');
    const pubIcon = fs.readFileSync(path.join(repoRoot, 'public/icon.svg'), 'utf8');
    expect(appIcon).toContain('#dc2626');
    expect(appIcon).not.toContain('#7c3aed');
    expect(pubIcon).toContain('#dc2626');
    expect(pubIcon).not.toContain('#7c3aed');
  });

  it('includes openGraph.images on every static page that declares openGraph metadata', () => {
    const pages = walkFiles(path.join(repoRoot, 'src/app'), (f) => f.endsWith('page.tsx'));
    const offenders: string[] = [];

    for (const file of pages) {
      const txt = fs.readFileSync(file, 'utf8');
      if (txt.includes('generateMetadata') || !txt.includes('openGraph:')) continue;
      const ogStart = txt.indexOf('openGraph:');
      const ogSlice = txt.slice(ogStart, txt.indexOf('alternates:', ogStart) !== -1 ? txt.indexOf('alternates:', ogStart) : ogStart + 800);
      if (!ogSlice.includes('images:')) {
        offenders.push(path.relative(repoRoot, file));
      }
    }

    expect(offenders).toEqual([]);
  });

  it('keeps blog posts free of escaped backticks, dead Unsplash 404s, missing local images, and excessive category sprawl', () => {
    const escapedBackticks: string[] = [];
    const deadUnsplash: string[] = [];
    const missingLocalImgs: string[] = [];
    const categories = new Set<string>();
    const deadIds = ['photo-1614680376593-902f74fa0d41', 'photo-1542744094-3a31f103e35f', 'photo-1536240478700-b869070f9279'];

    for (const post of STATIC_BLOG_POSTS) {
      categories.add(post.category);
      if (post.content.includes('\\`')) escapedBackticks.push(post.slug);
      for (const id of deadIds) {
        if (post.content.includes(id)) deadUnsplash.push(`${post.slug}:${id}`);
      }
      const imgRe = /!\[[^\]]*\]\((\/(?:blog|images)\/[^)]+)\)/g;
      let match: RegExpExecArray | null;
      while ((match = imgRe.exec(post.content)) !== null) {
        const localPath = path.join(repoRoot, 'public', match[1].replace(/^\//, ''));
        if (!fs.existsSync(localPath)) missingLocalImgs.push(`${post.slug}:${match[1]}`);
      }
    }

    expect(escapedBackticks).toEqual([]);
    expect(deadUnsplash).toEqual([]);
    expect(missingLocalImgs).toEqual([]);
    expect(categories.size).toBeLessThanOrEqual(8);
  });

  it('includes BreadcrumbList JSON-LD on every content and tool route', () => {
    const skip = new Set([
      'src/app/page.tsx',
      'src/app/privacy-policy/page.tsx',
      'src/app/terms/page.tsx',
      'src/app/disclaimer/page.tsx',
    ]);
    const pages = walkFiles(path.join(repoRoot, 'src/app'), (f) => f.endsWith('page.tsx'));
    const missing: string[] = [];

    for (const file of pages) {
      const rel = path.relative(repoRoot, file).replace(/\\/g, '/');
      if (skip.has(rel)) continue;
      const txt = fs.readFileSync(file, 'utf8');
      if (txt.includes('permanentRedirect(') || txt.includes('redirect(')) continue;
      if (!txt.includes('BreadcrumbList') && !txt.includes('buildBreadcrumbJsonLd')) {
        missing.push(rel);
      }
    }

    expect(missing).toEqual([]);
  });
});
