import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getPublishedPosts, type BlogPost } from '@/app/blog/data';

// Curate pillar guides across distinct topics on the homepage instead of repeating only the newest 5 uploads.
const PILLAR_SLUGS = [
  'youtube-packaging-truncation-benchmark-study-2027',
  'best-youtube-tags-for-gaming',
  'youtube-shorts-algorithm-explained-2026',
  'youtube-shorts-vs-longform-rpm-benchmark-2027',
  'how-to-write-youtube-titles-that-get-clicks',
] as const;

function pickShowcasePosts(allPosts: BlogPost[]): BlogPost[] {
  const bySlug = new Map(allPosts.map((post) => [post.slug, post]));
  const curated = PILLAR_SLUGS.map((slug) => bySlug.get(slug)).filter((p): p is BlogPost => Boolean(p));
  if (curated.length >= 5) return curated.slice(0, 5);

  const used = new Set(curated.map((p) => p.slug));
  const seenCats = new Set(curated.map((p) => p.category));
  for (const post of allPosts) {
    if (curated.length >= 5) break;
    if (!used.has(post.slug) && !seenCats.has(post.category)) {
      curated.push(post);
      used.add(post.slug);
      seenCats.add(post.category);
    }
  }
  return curated;
}

export async function HomeBlogShowcase() {
  const allPosts = await getPublishedPosts();
  const [leadPost, ...restPosts] = pickShowcasePosts(allPosts);

  return (
    <section className="space-y-8 border-t border-slate-200 dark:border-white/[0.08] pt-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-950 dark:text-white tracking-tight">
            YouTube Growth Guides
          </h2>
          <p className="text-slate-600 dark:text-zinc-400 text-sm md:text-base mt-1 max-w-[60ch]">
            Original packaging benchmarks, algorithm breakdowns, and monetization playbooks across {allPosts.length} field guides.
          </p>
        </div>
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 dark:text-red-400 hover:underline transition-colors group self-start sm:self-auto py-1"
        >
          <span>Browse all {allPosts.length} guides</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      {/* Editorial Lead + List Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {leadPost && (
          <Link
            href={`/blog/${leadPost.slug}`}
            className="lg:col-span-5 glass-card rounded-2xl p-6 sm:p-7 border border-slate-200 dark:border-white/[0.08] hover:border-red-500/40 transition-colors group flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 text-xs font-mono">
                <span className="font-semibold text-red-600 dark:text-red-400">
                  {leadPost.category}
                </span>
                <span className="text-slate-600 dark:text-zinc-400 tabular-nums">{leadPost.readTime}</span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors leading-snug">
                {leadPost.title}
              </h3>
              <p className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed">
                {leadPost.description}
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between text-xs font-mono font-medium text-slate-600 dark:text-zinc-400">
              <span>Featured Benchmark</span>
              <span className="flex items-center gap-1 text-red-600 dark:text-red-400 group-hover:translate-x-0.5 transition-transform">
                Read study <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        )}

        <div className="lg:col-span-7 border-t border-slate-200 dark:border-white/[0.08] divide-y divide-slate-200 dark:divide-white/[0.08]">
          {restPosts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="py-4 px-2 -mx-2 rounded-xl hover:bg-slate-100/70 dark:hover:bg-white/[0.03] transition-colors group flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2.5 text-[11px] font-mono">
                  <span className="font-semibold text-red-600 dark:text-red-400">{post.category}</span>
                  <span className="text-slate-400">/</span>
                  <span className="text-slate-600 dark:text-zinc-400 tabular-nums">{post.readTime}</span>
                </div>
                <h3 className="font-display text-base font-bold text-slate-950 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors leading-snug">
                  {post.title}
                </h3>
                <p className="text-slate-600 dark:text-zinc-400 text-xs sm:text-sm line-clamp-1">
                  {post.description}
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-red-600 dark:group-hover:text-red-400 group-hover:translate-x-0.5 transition-transform shrink-0 hidden sm:block" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
