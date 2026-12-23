import type { Metadata } from 'next';
import { buildBreadcrumbJsonLd, safeJsonLd } from '@/lib/jsonLd';
import { buildAbsoluteUrl } from '@/lib/site';
import { gearCategories, gearFaqs } from '@/data/creatorGearData';
import { GearCategoryCard } from '@/components/gear/GearCategoryCard';
import { GearBuyersGuide } from '@/components/gear/GearBuyersGuide';
import { GearFaqSection } from '@/components/gear/GearFaqSection';
import { ToolPageHeader } from '@/components/tools/ToolPageHeader';

export const metadata: Metadata = {
  title: 'YouTube Creator Gear & Setup Guide',
  description: 'Best microphones, cameras, lighting, and software for YouTube creators. Tested gear for vlogging, streaming, and studio setups.',
  twitter: {
    card: 'summary_large_image',
    title: 'YouTube Creator Gear & Setup Guide',
    description: 'Best microphones, cameras, lighting, and software for YouTube creators. Tested gear for vlogging, streaming, and studio setups.',
    images: [buildAbsoluteUrl('/banner.png')],
  },
  openGraph: {
    title: 'YouTube Creator Gear & Setup Guide',
    description: 'Best microphones, cameras, lighting, and software for YouTube creators. Tested gear for vlogging and streaming.',
    url: buildAbsoluteUrl('/creator-gear'),
    type: 'website',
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
    canonical: buildAbsoluteUrl('/creator-gear'),
  },
};

const pageJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'FAQPage',
      mainEntity: gearFaqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    },
  ],
};

export default function CreatorGearPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd).replace(/</g, '\\u003c') }}
      />
      <main id="main-content" className="container mx-auto px-4 sm:px-6 pt-8 pb-16 max-w-5xl relative z-10 min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(buildBreadcrumbJsonLd([{"name":"Home","path":"/"},{"name":"YouTube Creator Gear & Setup Guide","path":"/creator-gear"}])) }} />
        <ToolPageHeader
          title="YouTube Creator"
          highlight="Equipment Guide"
          description="Tested microphones, cameras, lighting, and editing software to sharpen production quality without overspending."
          kicker="Creator Gear & Resources"
        />

        {/* Editorial & Affiliate Transparency Notice */}
        <div className="bg-slate-100/90 dark:bg-zinc-900/70 border border-slate-200 dark:border-white/[0.08] rounded-xl p-4 md:p-5 mb-10 text-xs md:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed text-left">
          <p>
            <strong className="text-slate-900 dark:text-zinc-100">Editorial &amp; Affiliate Transparency:</strong> FreeViralKit is an independent creator resource. When you purchase through outbound links, we may earn an affiliate commission at no additional cost to you. Equipment picks are benchmarked for audio clarity, reliability, and creator workflow speed.
          </p>
        </div>

        <GearBuyersGuide />

        <div className="space-y-12">
          {gearCategories.map((cat, catIdx) => (
            <GearCategoryCard key={catIdx} category={cat} />
          ))}
        </div>

        <GearFaqSection />
      </main>
    </>
  );
}
