import Link from 'next/link';
import { getPublishedPosts } from '@/app/blog/data';
import { ArrowRight, BookOpen } from 'lucide-react';

export default async function LatestBlogPosts() {
  const publishedPosts = await getPublishedPosts();
  const posts = publishedPosts.slice(0, 4);

  if (!posts.length) return null;

  return (
    <section className="border-t border-slate-200 dark:border-white/[0.08] pt-10 mt-12 mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
          <BookOpen className="w-5 h-5 text-red-600 dark:text-red-400" />
          Latest YouTube Guides
        </h2>
        <Link
          href="/blog"
          className="text-sm font-semibold text-red-600 dark:text-red-400 hover:underline hidden sm:inline-flex items-center gap-1 transition-colors"
        >
          View all <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {posts.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="group p-4 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121216] hover:border-red-500/40 transition-all block"
          >
            <h3 className="font-semibold text-slate-950 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 line-clamp-1 mb-1 transition-colors">
              {post.title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-2">{post.description}</p>
          </Link>
        ))}
      </div>
      <div className="mt-4 sm:hidden text-left">
        <Link
          href="/blog"
          className="text-sm font-semibold text-red-600 dark:text-red-400 hover:underline inline-flex items-center gap-1 transition-colors"
        >
          View all blog posts <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}
