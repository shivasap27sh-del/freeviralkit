import type { Metadata } from 'next';
import { buildAbsoluteUrl } from '@/lib/site';
import { buildBreadcrumbJsonLd, safeJsonLd } from '@/lib/jsonLd';
import RealTimeGeneratorClient from '@/components/tools/RealTimeGeneratorClient';
import { ToolPageHeader } from '@/components/tools/ToolPageHeader';
import RelatedTools from '@/components/RelatedTools';
import LatestBlogPosts from '@/components/LatestBlogPosts';

export const revalidate = 3600; // Cache on Edge CDN with SWR background revalidation

export const metadata: Metadata = {
  twitter: {
    card: 'summary_large_image',
    title: 'Real-Time YouTube Title Generator',
    description:
      'Generate high-CTR YouTube titles, tags, hashtags, and descriptions for movies, trailers, news, and trending topics using live web facts.',
    images: [buildAbsoluteUrl('/banner.png')],
  },
  title: 'Real-Time YouTube Title Generator',
  description:
    'Generate high-CTR YouTube titles, tags, hashtags, and descriptions for movies, trailers, news, and trending topics using live web facts.',
  openGraph: {
    title: 'Real-Time YouTube Title Generator',
    description:
      'Generate high-CTR YouTube titles, tags, hashtags, and descriptions for movies, trailers, news, and trending topics using live web facts.',
    url: buildAbsoluteUrl('/youtube-realtime-title-generator'),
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
    canonical: buildAbsoluteUrl('/youtube-realtime-title-generator'),
  },
  keywords: [
    'movie youtube title generator',
    'real time youtube title generator',
    'youtube movie tags generator',
    'movie review youtube titles',
    'horror movie youtube title generator',
    'trending topic youtube title maker',
    'real world youtube title generator',
  ],
};

const faqItems = [
  {
    question: 'How does the Real-Time Movie YouTube Title Generator work?',
    answer:
      'Our tool fetches live real-world facts, plot summaries, release years, and character details from clean APIs (like Wikipedia and DuckDuckGo) without web scraping. It passes this context to our AI engine to generate 100% accurate, high-CTR titles, tags, and descriptions for real movies and trending topics.',
  },
  {
    question: 'Why should I use this tool instead of standard AI title generators?',
    answer:
      'Standard AI models (like Groq or ChatGPT) have knowledge cutoff dates and do not know about newly released movies or breaking events. This real-time tool enriches the AI with live facts so your generated titles accurately reference real movie plots, character names, and trending keywords.',
  },
  {
    question: 'When should I use the Standard Generator vs. the Real-Time Tool?',
    answer:
      'Use the Standard AI Generator for original creator content (e.g., vlogs, gaming videos, custom series like "Horror Tape Ep 1"). Use the Real-Time Generator when making videos about real-world movies (e.g., "Obsession Movie", "Avatar 3"), news, or public events.',
  },
  {
    question: 'Does this generator provide YouTube tags and descriptions?',
    answer:
      'Yes! Every generation produces 10 viral YouTube titles, 25 Studio search tags, 15 trending hashtags, and a 2-paragraph SEO video description referencing real plot details.',
  },
];

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqItems.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer,
    },
  })),
};

const softwareJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Real-Time Movie & Live Topic YouTube Title Generator',
  applicationCategory: 'UtilitiesApplication',
  operatingSystem: 'Any',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
};

export default function RealTimeTitleGeneratorPage() {
  return (
    <main id="main-content" className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(softwareJsonLd) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(
            buildBreadcrumbJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Tools', path: '/tools' },
              { name: 'Real-Time Title Generator', path: '/youtube-realtime-title-generator' },
            ])
          ),
        }}
      />

      <div className="max-w-5xl mx-auto space-y-12">
        <ToolPageHeader
          title="Real-Time Movie & Live Topic"
          highlight="Metadata Generator"
          description="Generate accurate titles, Studio tags, hashtags, and SEO descriptions for new movies, trailers, and trending events grounded with live facts."
          kicker="Live Search & Fact Grounding"
        />

        {/* Client Component */}
        <RealTimeGeneratorClient />

        {/* FAQ Section */}
        <section className="border-t border-slate-200 dark:border-white/[0.08] pt-10 space-y-6">
          <h2 className="text-2xl font-bold text-slate-950 dark:text-white tracking-tight">Frequently Asked Questions</h2>
          <div className="border-t border-slate-200 dark:border-white/[0.08] divide-y divide-slate-200 dark:divide-white/[0.08]">
            {faqItems.map((faq, i) => (
              <div key={i} className="py-4 space-y-1.5">
                <h3 className="text-base font-semibold text-slate-950 dark:text-white">{faq.question}</h3>
                <p className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed max-w-[65ch]">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Related Tools */}
        <RelatedTools currentToolPath="/youtube-realtime-title-generator" />

        {/* Latest Blog Posts */}
        <LatestBlogPosts />
      </div>
    </main>
  );
}
