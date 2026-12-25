import { buildAbsoluteUrl } from '@/lib/site';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublishedPosts, type BlogPost } from './data';
import { Calendar, Clock, ArrowRight } from 'lucide-react';
import { ToolPageHeader } from '@/components/tools/ToolPageHeader';
import { buildBreadcrumbJsonLd, safeJsonLd } from '@/lib/jsonLd';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'YouTube SEO Field Guides & Growth Library',
  description:
    'Complete library of YouTube SEO guides, CTR psychology studies, Shorts algorithm breakdowns, tag strategies, and monetization benchmarks.',
  twitter: {
    card: 'summary_large_image',
    title: 'YouTube SEO Field Guides & Growth Library',
    description:
      'Complete library of YouTube SEO guides, CTR psychology studies, Shorts algorithm breakdowns, tag strategies, and monetization benchmarks.',
    images: [buildAbsoluteUrl('/banner.png')],
  },
  openGraph: {
    title: 'YouTube SEO Field Guides & Growth Library',
    description: 'Browse every FreeViralKit YouTube growth guide organized by topic with zero pagination walls.',
    type: 'website',
    url: buildAbsoluteUrl('/blog'),
    images: [
      {
        url: buildAbsoluteUrl('/banner.png'),
        width: 1200,
        height: 630,
        alt: 'FreeViralKit Blog Library',
      },
    ],
  },
  alternates: {
    canonical: buildAbsoluteUrl('/blog'),
  },
};

function toAnchorId(category: string): string {
  return category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function groupByCategory(posts: BlogPost[]): Array<{ category: string; id: string; posts: BlogPost[] }> {
  const map = new Map<string, BlogPost[]>();
  for (const post of posts) {
    const key = post.category || 'YouTube SEO';
    const list = map.get(key) || [];
    list.push(post);
    map.set(key, list);
  }
  return Array.from(map.entries())
    .map(([category, items]) => ({ category, id: toAnchorId(category), posts: items }))
    .sort((a, b) => b.posts.length - a.posts.length);
}

export default async function BlogPage() {
  const publishedPosts = await getPublishedPosts();
  const featuredPosts = publishedPosts.slice(0, 6);
  const grouped = groupByCategory(publishedPosts);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'FreeViralKit YouTube SEO Field Guides',
    url: buildAbsoluteUrl('/blog'),
    description: metadata.description,
    numberOfItems: publishedPosts.length,
  };

  return (
    <main id="main-content" className="container mx-auto px-4 sm:px-6 pt-8 pb-16 max-w-6xl relative z-10 min-h-screen space-y-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(buildBreadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }])) }}
      />

      <ToolPageHeader
        title="YouTube SEO"
        highlight="Field Guides"
        description={`Browse all ${publishedPosts.length} research-backed guides on algorithm discovery, CTR packaging, Shorts pacing, tags, and RPM monetization, every guide linked directly from this library.`}
        kicker={`${publishedPosts.length} Guides · ${grouped.length} Topics`}
        backHref="/"
        backLabel="Back to Studio"
      />

      {/* Category Jump Bar */}
      <nav aria-label="Guide categories" className="flex flex-wrap gap-2">
        {grouped.map((group) => (
          <a
            key={group.id}
            href={`#${group.id}`}
            className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-white/[0.08] text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 hover:border-red-500/40 hover:text-red-600 dark:hover:text-red-400 transition-colors"
          >
            {group.category} <span className="text-slate-500 dark:text-zinc-500">({group.posts.length})</span>
          </a>
        ))}
      </nav>

      {/* Latest Featured Guides */}
      <section aria-labelledby="latest-guides-heading" className="space-y-5">
        <h2 id="latest-guides-heading" className="font-display text-2xl font-bold text-slate-950 dark:text-white tracking-tight">
          Latest &amp; Featured Studies
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredPosts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="glass-card rounded-2xl p-6 group border border-slate-200 dark:border-white/[0.08] hover:border-red-500/40 transition-colors flex flex-col"
            >
              <div className="flex items-center gap-3 mb-3 text-xs font-mono">
                <span className="px-2.5 py-0.5 rounded-md font-semibold bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
                  {post.category}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-600 dark:text-zinc-400 tabular-nums">
                  <Clock className="w-3 h-3" />
                  {post.readTime}
                </span>
              </div>

              <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white mb-2.5 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors leading-snug">
                {post.title}
              </h3>

              <p className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed mb-4 line-clamp-3">
                {post.description}
              </p>

              <div className="flex items-center justify-between mt-auto pt-3 border-t border-slate-200/80 dark:border-white/[0.06] text-xs font-mono">
                <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-zinc-400">
                  <Calendar className="w-3 h-3" />
                  {new Date(post.date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-red-600 dark:text-red-400 group-hover:translate-x-0.5 transition-transform">
                  Read <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Full Index Grouped by Category (Crawl Depth 1 for Every Single Post) */}
      <div className="space-y-12">
        {grouped.map((group) => (
          <section key={group.id} id={group.id} className="scroll-mt-24 border-t border-slate-200 dark:border-white/[0.08] pt-8 space-y-5">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white tracking-tight">
                {group.category}
              </h2>
              <span className="text-xs font-mono text-slate-600 dark:text-zinc-400 tabular-nums">
                {group.posts.length} {group.posts.length === 1 ? 'guide' : 'guides'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {group.posts.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="p-4 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121216] hover:border-red-500/40 transition-colors group flex flex-col justify-between gap-2"
                >
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-950 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors leading-snug">
                      {post.title}
                    </h3>
                    <p className="text-slate-600 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed mt-1 line-clamp-2">
                      {post.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-zinc-400 pt-1">
                    <span>{post.readTime}</span>
                    <span className="text-red-600 dark:text-red-400 font-semibold inline-flex items-center gap-1">
                      Open guide <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
