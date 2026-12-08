import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPublishedPosts } from '../../data';
import { Calendar, Clock, ArrowRight } from 'lucide-react';
import Pagination from '@/components/Pagination';
import { buildAbsoluteUrl } from '@/lib/site';
import { ToolPageHeader } from '@/components/tools/ToolPageHeader';

const POSTS_PER_PAGE = 10;

type Props = {
  params: Promise<{ page: string }>;
};

export async function generateStaticParams() {
  const publishedPosts = await getPublishedPosts();
  const totalPages = Math.ceil(publishedPosts.length / POSTS_PER_PAGE);

  const params = [];
  for (let i = 2; i <= totalPages; i++) {
    params.push({ page: i.toString() });
  }
  return params;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await params;
  const pageNum = parseInt(page, 10);
  return {
    title: `YouTube SEO Blog - Page ${pageNum}`,
    description: `Browse page ${pageNum} of FreeViralKit's YouTube SEO guides, tips, and strategies to grow your channel faster.`,
    alternates: {
      canonical: buildAbsoluteUrl(`/blog/page/${pageNum}`),
    },
    robots: {
      index: false,
      follow: true,
    },
  };
}

export default async function BlogPaginationPage({ params }: Props) {
  const { page } = await params;
  const currentPage = parseInt(page, 10);

  if (isNaN(currentPage) || currentPage < 2) {
    notFound();
  }

  const publishedPosts = await getPublishedPosts();
  const totalPages = Math.ceil(publishedPosts.length / POSTS_PER_PAGE);

  if (currentPage > totalPages) {
    notFound();
  }

  const startIndex = (currentPage - 1) * POSTS_PER_PAGE;
  const currentPosts = publishedPosts.slice(startIndex, startIndex + POSTS_PER_PAGE);

  return (
    <main id="main-content" className="container mx-auto px-4 sm:px-6 pt-8 pb-16 max-w-6xl relative z-10 min-h-screen">
      <ToolPageHeader
        title="YouTube SEO Field Guides"
        highlight={`Page ${currentPage}`}
        description={`Archive page ${currentPage} covering channel discovery, retention hooks, and YouTube Studio metadata workflows.`}
        kicker={`Page ${currentPage} of ${totalPages}`}
        backHref="/blog"
        backLabel="Blog Index"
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

      <Pagination currentPage={currentPage} totalPages={totalPages} basePath="/blog" />
    </main>
  );
}
