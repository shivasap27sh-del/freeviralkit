import Link from 'next/link';
import { getPublishedPosts, type BlogPost } from '@/app/blog/data';
import { ArrowRight, BookOpen } from 'lucide-react';

interface LatestBlogPostsProps {
  /** Optional category filter to surface topically relevant guides on tool pages. */
  category?: string;
  /** Optional explicit slug allowlist to pin curated pillar articles. */
  slugs?: string[];
  heading?: string;
  limit?: number;
}

// Spread internal link equity across distinct categories instead of repeating the same 4 newest posts sitewide.
function pickDiversePosts(allPosts: BlogPost[], opts: LatestBlogPostsProps): BlogPost[] {
  const limit = opts.limit ?? 4;

  if (opts.slugs && opts.slugs.length > 0) {
    const bySlug = new Map(allPosts.map((post) => [post.slug, post]));
    const pinned = opts.slugs.map((slug) => bySlug.get(slug)).filter((p): p is BlogPost => Boolean(p));
    if (pinned.length >= limit) return pinned.slice(0, limit);
    const pinnedSet = new Set(pinned.map((p) => p.slug));
    const filler = allPosts.filter((p) => !pinnedSet.has(p.slug)).slice(0, limit - pinned.length);
    return [...pinned, ...filler];
  }

  if (opts.category) {
    const target = opts.category.toLowerCase();
    const matched = allPosts.filter((p) => p.category.toLowerCase().includes(target));
    if (matched.length >= limit) return matched.slice(0, limit);
    const matchedSet = new Set(matched.map((p) => p.slug));
    return [...matched, ...allPosts.filter((p) => !matchedSet.has(p.slug)).slice(0, limit - matched.length)];
  }

  const picked: BlogPost[] = [];
  const seenCategories = new Set<string>();
  for (const post of allPosts) {
    if (picked.length >= limit) break;
    if (!seenCategories.has(post.category)) {
      seenCategories.add(post.category);
      picked.push(post);
    }
  }
  if (picked.length < limit) {
    const pickedSlugs = new Set(picked.map((p) => p.slug));
    for (const post of allPosts) {
      if (picked.length >= limit) break;
      if (!pickedSlugs.has(post.slug)) picked.push(post);
    }
  }
  return picked;
}

export default async function LatestBlogPosts(props: LatestBlogPostsProps = {}) {
  const publishedPosts = await getPublishedPosts();
  const posts = pickDiversePosts(publishedPosts, props);

  if (!posts.length) return null;

  return (
    <section className="border-t border-slate-200 dark:border-white/[0.08] pt-10 mt-12 mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
          <BookOpen className="w-5 h-5 text-red-600 dark:text-red-400" />
          {props.heading || 'Recommended YouTube Guides'}
        </h2>
        <Link
          href="/blog"
          className="text-sm font-semibold text-red-600 dark:text-red-400 hover:underline hidden sm:inline-flex items-center gap-1 transition-colors"
        >
          View all {publishedPosts.length} <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {posts.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="group p-4 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121216] hover:border-red-500/40 transition-colors block"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-red-600 dark:text-red-400 mb-1">
              <span>{post.category}</span>
              <span className="text-slate-500 dark:text-zinc-400">{post.readTime}</span>
            </div>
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
          View all {publishedPosts.length} guides <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}
