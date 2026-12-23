import type { Metadata } from 'next';
import { buildAbsoluteUrl } from '@/lib/site';
import { buildBreadcrumbJsonLd, safeJsonLd } from '@/lib/jsonLd';
import { coreTools, nicheTools } from '@/data/toolsCatalog';
import { ToolsCategoryGrid } from '@/components/tools-hub/ToolsCategoryGrid';
import { ToolsFaqAccordion } from '@/components/tools-hub/ToolsFaqAccordion';

export const revalidate = 3600; // Cache on Vercel Edge CDN for 1 hour with SWR background revalidation

export const metadata: Metadata = {
  twitter: {
    card: 'summary_large_image',
    title: 'Free YouTube SEO Tools & Niche Generators',
    description:
      'Free YouTube SEO tools: generate viral titles, hashtags, tags, descriptions, and channel names. Boost your channel growth instantly.',
    images: [buildAbsoluteUrl('/banner.png')],
  },
  title: 'Free YouTube SEO Tools & Niche Generators',
  description:
    'Free YouTube SEO tools: generate viral titles, hashtags, tags, descriptions, and channel names. Boost your channel growth instantly.',
  alternates: {
    canonical: buildAbsoluteUrl('/tools'),
  },
  openGraph: {
    title: 'Free YouTube SEO Tools & Niche Generators',
    description:
      'Free YouTube SEO generators and niche-specific tools to optimize your videos and rank higher.',
    type: 'website',
    url: buildAbsoluteUrl('/tools'),
    images: [
      {
        url: buildAbsoluteUrl('/banner.png'),
        width: 1200,
        height: 630,
        alt: 'FreeViralKit',
      },
    ],
  },
};

export default function ToolsPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Free YouTube SEO Tools & Generators',
    description: 'Comprehensive suite of free AI-powered YouTube optimization tools.',
    itemListElement: [...coreTools, ...nicheTools].map((tool, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: tool.title,
      description: tool.description,
      url: buildAbsoluteUrl(tool.href),
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(buildBreadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Tools', path: '/tools' }])) }}
      />

      <main id="main-content" className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-16 pt-8 pb-16">
        {/* Editorial Directory Header */}
        <section className="border-b border-slate-200 dark:border-white/[0.08] pb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-8 space-y-3 text-left">
              <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-black text-slate-950 dark:text-white tracking-[-0.03em] leading-[1.08]">
                Free YouTube <span className="text-red-600 dark:text-red-500">SEO Tools</span>
              </h1>
              <p className="text-slate-600 dark:text-zinc-400 text-base sm:text-lg max-w-[60ch] leading-relaxed">
                Brainstorm concepts, script opening retention hooks, and package metadata calibrated for YouTube Studio.
              </p>
            </div>
            <nav aria-label="Directory sections" className="lg:col-span-4 flex flex-wrap lg:justify-end gap-2 text-xs font-mono">
              <a
                href="#flagship-tools"
                className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-red-500/40 hover:text-red-600 dark:hover:text-red-400 transition-colors"
              >
                Flagship ({coreTools.length})
              </a>
              <a
                href="#niche-studios"
                className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-red-500/40 hover:text-red-600 dark:hover:text-red-400 transition-colors"
              >
                Niche Studios ({nicheTools.length})
              </a>
            </nav>
          </div>
        </section>

        {/* Core Flagship Tools (Asymmetric Bento Grid) */}
        <div id="flagship-tools">
          <ToolsCategoryGrid
            title="Flagship YouTube Growth Tools"
            description="High-velocity engines for titles, tags, script hooks, A/B testing, and real-time movie SEO."
            tools={coreTools}
            variant="bento"
          />
        </div>

        {/* Niche-Specific Tools (Editorial Compact Directory) */}
        <div id="niche-studios">
          <ToolsCategoryGrid
            title="Niche-Specific SEO Studios"
            description="Tailored metadata models tuned for gaming, tech, finance, faceless channels, and daily vlogs."
            tools={nicheTools}
            variant="directory"
          />
        </div>

        {/* FAQ Section */}
        <ToolsFaqAccordion />
      </main>
    </>
  );
}
