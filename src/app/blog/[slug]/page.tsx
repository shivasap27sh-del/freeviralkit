import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPublishedPostBySlug, getPostBySlug, getAllSlugs, getRelatedPosts } from '../data';
import { buildAbsoluteUrl } from '@/lib/site';
import { Calendar, Clock, ArrowLeft, ArrowRight, Tag, User } from 'lucide-react';

export const revalidate = 3600; // Cache on Vercel Edge CDN for 1 hour with SWR background revalidation
export const dynamicParams = false; // Return a real HTTP 404 for any slug not present in the database

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const slugs = await getAllSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.description,
    keywords: post.tags.join(', '),
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.date,
      url: buildAbsoluteUrl(`/blog/${post.slug}`),
      tags: post.tags,
      images: [
        {
          url: `https://og.tailgraph.com/og?fontFamily=Inter&title=${encodeURIComponent(post.title)}&text=${encodeURIComponent(post.description.substring(0, 120) + '...')}&bg=1e293b&titleColor=ffffff&textColor=cbd5e1`,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
      images: [`https://og.tailgraph.com/og?fontFamily=Inter&title=${encodeURIComponent(post.title)}&text=${encodeURIComponent(post.description.substring(0, 120) + '...')}&bg=1e293b&titleColor=ffffff&textColor=cbd5e1`],
    },
    alternates: {
      canonical: buildAbsoluteUrl(`/blog/${post.slug}`),
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  if (!post) notFound();
  const relatedPosts = await getRelatedPosts(post.slug, 4);

  const formatInlineMarkdown = (raw: string, codeClass = 'bg-slate-100 dark:bg-zinc-900 px-1.5 py-0.5 rounded text-red-600 dark:text-red-400 text-xs font-mono') =>
    raw
      .replace(/!\[(.*?)\]\((.*?)\)/g, '<img src="$2" alt="$1" width="1200" height="630" loading="lazy" decoding="async" class="rounded-2xl my-6 w-full max-h-[440px] object-cover border border-slate-200 dark:border-white/[0.08] block shadow-lg" />')
      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-slate-950 dark:text-white font-bold">$1</strong>')
      .replace(/\*([^*\n]+)\*/g, '<em class="italic">$1</em>')
      .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" class="text-red-600 dark:text-red-400 font-semibold hover:underline">$1</a>')
      .replace(/`(.*?)`/g, `<code class="${codeClass}">$1</code>`);

  // Balanced tag extractor for top-level HTML divs
  const extractTopLevelDivs = (str: string): { text: string; blocks: string[] } => {
    const blocks: string[] = [];
    let result = '';
    let i = 0;
    while (i < str.length) {
      if (str.slice(i, i + 4).toLowerCase() === '<div') {
        let depth = 0;
        const start = i;
        while (i < str.length) {
          if (str.slice(i, i + 4).toLowerCase() === '<div') {
            depth++;
            i += 4;
          } else if (str.slice(i, i + 6).toLowerCase() === '</div>') {
            depth--;
            i += 6;
            if (depth === 0) {
              const blockHtml = str.substring(start, i);
              const placeholder = `\n\n__HTML_BLOCK_${blocks.length}__\n\n`;
              blocks.push(blockHtml);
              result += placeholder;
              break;
            }
          } else {
            i++;
          }
        }
      } else {
        result += str[i];
        i++;
      }
    }
    return { text: result, blocks };
  };

  // Pixel-perfect markdown-to-HTML parser with full table, alert callout, and divider support
  const renderContent = (content: string) => {
    // 1. Extract and protect top-level HTML blocks
    const { text: safeContent, blocks: htmlBlocks } = extractTopLevelDivs(content.replace(/\r\n/g, '\n'));

    // 2. Normalize markdown headers & dividers
    const normalizedContent = safeContent
      .replace(/^(#{2,3} .*)$/gm, '\n\n$1\n\n')
      .replace(/^(---|\*\*\*)$/gm, '\n\n---\n\n')
      .trim();

    const sections = normalizedContent.split(/\n{2,}/);
    return sections.map((block, i) => {
      const trimmed = block.trim();
      if (!trimmed) return null;

      // 0. Render Protected Full HTML Div Blocks
      if (trimmed.includes('__HTML_BLOCK_')) {
        const match = trimmed.match(/__HTML_BLOCK_(\d+)__/);
        if (match) {
          const rawHtml = htmlBlocks[parseInt(match[1], 10)];
          return (
            <div
              key={i}
              className="my-8 w-full"
              dangerouslySetInnerHTML={{ __html: rawHtml }}
            />
          );
        }
      }

      // 1. Horizontal Rules (---)
      if (trimmed === '---' || trimmed === '***') {
        return <hr key={i} className="my-10 border-slate-200 dark:border-slate-800" />;
      }

      // 2. Heading 2 (with subtle divider accent)
      if (trimmed.startsWith('## ')) {
        return (
          <h2 key={i} className="font-display text-2xl sm:text-3xl font-extrabold mt-12 mb-4 text-slate-900 dark:text-white tracking-tight leading-snug">
            {trimmed.replace('## ', '')}
          </h2>
        );
      }

      // 3. Heading 3
      if (trimmed.startsWith('### ')) {
        return (
          <h3 key={i} className="font-display text-xl sm:text-2xl font-bold mt-8 mb-3 text-slate-900 dark:text-white">
            {trimmed.replace('### ', '')}
          </h3>
        );
      }

      // 4. Code / Preformatted ASCII diagrams
      if (trimmed.startsWith('```')) {
        const code = trimmed.replace(/```\w*/g, '').trim();
        return (
          <pre key={i} className="bg-slate-950 border border-slate-800 rounded-2xl p-5 my-6 overflow-x-auto shadow-lg">
            <code className="text-xs sm:text-sm text-zinc-200 font-mono leading-relaxed whitespace-pre block">{code}</code>
          </pre>
        );
      }

      // 6. Markdown Tables (| Col 1 | Col 2 |)
      if (trimmed.includes('|') && trimmed.split('\n').every(line => line.trim().startsWith('|') && line.trim().endsWith('|'))) {
        const lines = trimmed.split('\n').map(l => l.trim()).filter(Boolean);
        if (lines.length >= 2) {
          const headerLine = lines[0];
          const rows = lines.slice(2);
          const headers = headerLine.split('|').map(h => h.trim()).filter(Boolean);

          return (
            <div key={i} className="my-8 overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121216] shadow-lg">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-100 dark:bg-zinc-950 text-slate-950 dark:text-zinc-200 font-mono uppercase text-[11px] border-b border-slate-200 dark:border-white/[0.08]">
                  <tr>
                    {headers.map((h, hIdx) => (
                      <th key={hIdx} className="px-5 py-3.5 font-bold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.06] font-medium text-slate-700 dark:text-zinc-300">
                  {rows.map((rowStr, rIdx) => {
                    const cells = rowStr.split('|').map(c => c.trim()).filter(Boolean);
                    return (
                      <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                        {cells.map((cell, cIdx) => (
                          <td key={cIdx} className="px-5 py-3.5" dangerouslySetInnerHTML={{
                            __html: formatInlineMarkdown(cell)
                          }} />
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );
        }
      }

      // 7. Callout Blockquotes (> [!TIP], > [!WARNING], > text)
      if (trimmed.startsWith('>')) {
        const quoteText = trimmed.replace(/^>\s*(\[!.*\])?/gm, '').trim();
        const isWarning = trimmed.includes('[!WARNING]');
        return (
          <div key={i} className={`p-5 sm:p-6 my-6 rounded-2xl border text-sm sm:text-base leading-relaxed ${
            isWarning 
              ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-500/40 text-amber-900 dark:text-amber-200' 
              : 'bg-slate-100/80 dark:bg-zinc-900/70 border-l-4 border-l-red-600 border-slate-200 dark:border-white/[0.08] text-slate-800 dark:text-zinc-200'
          }`}>
            <p dangerouslySetInnerHTML={{
              __html: formatInlineMarkdown(quoteText, 'bg-black/10 dark:bg-black/30 px-1.5 py-0.5 rounded font-mono text-xs')
            }} />
          </div>
        );
      }

      // 8. Lists (Unordered)
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ') || trimmed.startsWith('❌') || trimmed.startsWith('✅')) {
        const items = trimmed.split('\n').map(item => item.trim()).filter(Boolean);
        return (
          <ul key={i} className="space-y-3 my-6">
            {items.map((item, j) => (
              <li key={j} className="flex items-start gap-3 text-slate-700 dark:text-zinc-300 text-base sm:text-lg leading-relaxed">
                <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-red-600 dark:bg-red-500 shrink-0" />
                <span
                  dangerouslySetInnerHTML={{
                    __html: formatInlineMarkdown(item.replace(/^(?:-\s*|\*\s+|❌\s*|✅\s*)/, '')),
                  }}
                />
              </li>
            ))}
          </ul>
        );
      }

      // 8b. Lists (Ordered 1., 2., 3.)
      if (/^\d+\.\s/.test(trimmed)) {
        const items = trimmed.split('\n').map(item => item.trim()).filter(Boolean);
        return (
          <ol key={i} className="space-y-3 my-6 list-decimal list-inside text-slate-700 dark:text-zinc-300 text-base sm:text-lg leading-relaxed">
            {items.map((item, j) => (
              <li key={j} className="pl-1 leading-relaxed">
                <span
                  dangerouslySetInnerHTML={{
                    __html: formatInlineMarkdown(item.replace(/^\d+\.\s*/, '')),
                  }}
                />
              </li>
            ))}
          </ol>
        );
      }

      // 8c. Standalone Image
      if (trimmed.startsWith('![') && trimmed.endsWith(')')) {
        const match = trimmed.match(/^!\[(.*?)\]\((.*?)\)$/);
        if (match) {
          const alt = match[1];
          const src = match[2];
          return (
            <figure key={i} className="my-8">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={alt}
                width={1200}
                height={630}
                loading="lazy"
                decoding="async"
                className="rounded-2xl w-full max-h-[460px] object-cover border border-slate-200 dark:border-white/[0.08] shadow-lg"
              />
              {alt && (
                <figcaption className="text-center text-xs text-slate-500 dark:text-zinc-400 mt-2 font-mono">
                  {alt}
                </figcaption>
              )}
            </figure>
          );
        }
      }

      // 9. Standard Paragraph
      return (
        <div key={i}>
          <p
            className="text-slate-700 dark:text-zinc-300 text-base sm:text-lg leading-relaxed my-5"
            dangerouslySetInnerHTML={{
              __html: formatInlineMarkdown(trimmed),
            }}
          />
        </div>
      );
    });
  };

  // JSON-LD structured data for the blog post
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: new Date(post.date).toISOString(),
    dateModified: new Date(post.date).toISOString(),
    author: {
      '@type': 'Person',
      name: 'Shiva Srivastava',
      url: buildAbsoluteUrl('/about'),
    },
    publisher: {
      '@type': 'Organization',
      name: 'FreeViralKit',
      url: buildAbsoluteUrl('/'),
      logo: {
        '@type': 'ImageObject',
        url: buildAbsoluteUrl('/logo.png'),
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': buildAbsoluteUrl(`/blog/${post.slug}`),
    },
    keywords: post.tags.join(', '),
    articleSection: post.category,
  };

  return (
    <>
      <script
        id="schema-blog-post"
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <main id="main-content" className="container mx-auto px-4 sm:px-6 py-10 max-w-4xl relative z-10 min-h-screen">
        {/* Back Link */}
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-slate-600 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 transition-colors mb-8 group"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" /> Back to Blog Directory
        </Link>

        {/* Hero Header */}
        <header className="mb-10 space-y-4 border-b border-slate-200 dark:border-white/[0.08] pb-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-2.5 py-0.5 rounded-md text-xs font-mono font-semibold bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
              {post.category}
            </span>
            <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-zinc-400 font-medium">
              <User className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
              <span>By Shiva Srivastava</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-zinc-400 font-medium tabular-nums">
              <Clock className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
              <span>{post.readTime}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-zinc-400 font-medium">
              <Calendar className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
              <span>
                {new Date(post.date).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            </div>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-black text-slate-950 dark:text-white leading-[1.1] tracking-tight">
            {post.title}
          </h1>

          <p className="text-slate-600 dark:text-zinc-300 text-lg md:text-xl leading-relaxed max-w-[65ch]">
            {post.description}
          </p>
        </header>

        {/* Blog Article Body */}
        <article className="prose-custom w-full">
          {renderContent(post.content)}
        </article>

        {/* Tags Footer */}
        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-white/[0.08]">
          <div className="flex items-center gap-2 mb-3">
            <Tag className="w-4 h-4 text-red-600 dark:text-red-400" />
            <span className="text-xs font-mono font-semibold text-slate-600 dark:text-zinc-400">
              Topic Keywords &amp; Tags
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-md bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 text-xs font-mono"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Author Bio & E-E-A-T Credentials */}
        <div className="mt-12 p-6 md:p-8 rounded-2xl bg-slate-50 dark:bg-[#121216] border border-slate-200 dark:border-white/[0.08] flex flex-col sm:flex-row gap-6 items-start">
          <div className="w-16 h-16 shrink-0 rounded-2xl bg-slate-950 dark:bg-red-600 flex items-center justify-center text-white font-display font-black text-xl">
            SS
          </div>
          <div className="flex-1 min-w-0 space-y-2 text-left">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                Shiva Srivastava
              </h2>
              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
                Founder &amp; Engineer
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-zinc-400 font-mono font-medium">
              B.Tech Computer Science · FreeViralKit
            </p>
            <p className="text-slate-600 dark:text-zinc-300 text-sm leading-relaxed max-w-[65ch]">
              Shiva is a software engineer and YouTube growth researcher who built FreeViralKit to keep metadata and SEO workflows open and free. Every guide is verified against current 2026 YouTube Studio specifications.
            </p>
            <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-600 dark:text-zinc-400 pt-1">
              <Link href="/about" className="text-red-600 dark:text-red-400 hover:underline inline-flex items-center gap-1">
                About the Author <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <a href="https://linkedin.com/in/shiva-srivastava" target="_blank" rel="noopener noreferrer" className="hover:text-slate-950 dark:hover:text-white transition-colors">
                LinkedIn
              </a>
              <a href="https://github.com/shivasap27sh-del" target="_blank" rel="noopener noreferrer" className="hover:text-slate-950 dark:hover:text-white transition-colors">
                GitHub
              </a>
            </div>
          </div>
        </div>

        {/* Contextual Action Banner */}
        <div className="mt-12 rounded-2xl p-8 md:p-10 bg-slate-950 dark:bg-[#121216] text-white border border-slate-800 dark:border-white/[0.1] flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h3 className="font-display text-2xl sm:text-3xl font-black text-white tracking-tight">
              Put These Insights Into Action
            </h3>
            <p className="text-zinc-300 text-sm sm:text-base leading-relaxed">
              Generate calibrated titles, tags, and descriptions for your next upload.
            </p>
          </div>
          <Link
            href="/"
            className="btn-primary inline-flex items-center gap-2 py-3 px-6 min-h-[44px] rounded-xl font-bold text-sm shrink-0"
          >
            Open Free YouTube Studio <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Related Articles Matrix */}
        <div className="mt-12 space-y-4">
          <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">More YouTube Growth Guides</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {relatedPosts.map((related) => (
              <Link
                key={related.slug}
                href={`/blog/${related.slug}`}
                className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121216] hover:border-red-500/40 p-5 transition-all group flex flex-col justify-between"
              >
                <div>
                  <span className="text-xs font-mono font-semibold text-red-600 dark:text-red-400">{related.category}</span>
                  <h4 className="font-display text-sm sm:text-base font-bold mt-1.5 text-slate-950 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors leading-snug">
                    {related.title}
                  </h4>
                </div>
                <div className="text-xs text-slate-600 dark:text-zinc-400 mt-3 font-mono flex items-center justify-between">
                  <span>{related.readTime}</span>
                  <span className="text-red-600 dark:text-red-400 inline-flex items-center gap-1">
                    Read Guide <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
