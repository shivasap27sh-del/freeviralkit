import { buildAbsoluteUrl } from '@/lib/site';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublishedPosts } from './data';
import { Calendar, Clock, ArrowRight } from 'lucide-react';
import Pagination from '@/components/Pagination';
import { ToolPageHeader } from '@/components/tools/ToolPageHeader';

const POSTS_PER_PAGE = 10;

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'YouTube SEO Blog - Tips & Guides',
  description: 'Expert YouTube SEO tips, guides, and strategies to grow your channel. Learn about tags, hashtags, descriptions, titles, and more.',
  twitter: {
    card: 'summary_large_image',
    title: 'YouTube SEO Blog - Tips & Guides',
    description: 'Expert YouTube SEO tips, guides, and strategies to grow your channel. Learn about tags, hashtags, descriptions, titles, and more.',
    images: [buildAbsoluteUrl('/banner.png')],
  },
  openGraph: {
    title: 'YouTube SEO Blog - Tips, Guides & Strategies',
    description: 'Expert YouTube SEO tips and strategies to grow your channel faster.',
    type: 'website',
    url: buildAbsoluteUrl('/blog'),
    images: [
      {
        url: buildAbsoluteUrl('/banner.png'),
        width: 1200,
        height: 630,
        alt: 'FreeViralKit',
      },
    ],
  },
  alternates: {
    canonical: buildAbsoluteUrl('/blog'),
  },
};

export default async function BlogPage() {
  const publishedPosts = await getPublishedPosts();
  const totalPages = Math.ceil(publishedPosts.length / POSTS_PER_PAGE);
  const currentPosts = publishedPosts.slice(0, POSTS_PER_PAGE);

  return (
    <main id="main-content" className="container mx-auto px-4 sm:px-6 pt-8 pb-16 max-w-6xl relative z-10 min-h-screen">
      <ToolPageHeader
        title="YouTube SEO"
        highlight="Field Guides"
        description="Research-backed strategies on algorithm discovery, retention pacing, and YouTube Studio metadata."
        kicker="Research & Documentation"
        backHref="/"
        backLabel="Back to Studio"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {currentPosts.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="glass-card rounded-2xl p-6 group border border-slate-200 dark:border-white/[0.08] hover:border-red-500/40 transition-all flex flex-col"
          >
            <div className="flex items-center gap-3 mb-4 text-xs font-mono">
              <span className="px-2.5 py-0.5 rounded-md font-semibold bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
                {post.category}
              </span>
              <div className="flex items-center gap-1 text-slate-600 dark:text-zinc-400 tabular-nums">
                <Clock className="w-3 h-3" />
                {post.readTime}
              </div>
            </div>

            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white mb-3 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors leading-snug">
              {post.title}
            </h2>

            <p className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed mb-5">
              {post.description}
            </p>

            <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-200/80 dark:border-white/[0.06]">
              <div className="flex items-center gap-1.5 text-xs font-mono text-slate-600 dark:text-zinc-400">
                <Calendar className="w-3 h-3" />
                {new Date(post.date).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </div>
              <div className="flex items-center gap-1 text-xs font-mono font-semibold text-red-600 dark:text-red-400 group-hover:translate-x-0.5 transition-transform">
                Read guide <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      <Pagination currentPage={1} totalPages={totalPages} basePath="/blog" />
    </main>
  );
}
