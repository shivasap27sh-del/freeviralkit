import type { Metadata } from 'next';
import Link from 'next/link';
import { buildAbsoluteUrl } from '@/lib/site';
import TitleGeneratorClient from '@/components/tools/TitleGeneratorClient';
import NicheHubSwitcher from '@/components/tools/niche/NicheHubSwitcher';
import { ToolPageHeader } from '@/components/tools/ToolPageHeader';
import RelatedTools from '@/components/RelatedTools';
import LatestBlogPosts from '@/components/LatestBlogPosts';

export const metadata: Metadata = {
  robots: {
    index: true,
    follow: true,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'YouTube Title Generator for ASMR & Sleep Triggers',
    description:
      'Generate soothing, high-retention ASMR YouTube titles with [No Talking], binaural mic specs, whispering & deep sleep triggers. 100% free, no signup needed.',
    images: [buildAbsoluteUrl('/banner.png')],
  },
  title: 'YouTube Title Generator for ASMR & Sleep Triggers',
  description:
    'Generate soothing, high-retention ASMR YouTube titles with [No Talking], binaural mic specs, whispering & deep sleep triggers. 100% free, no signup needed.',
  alternates: {
    canonical: buildAbsoluteUrl('/tools/youtube-title-generator-for-asmr'),
  },
  openGraph: {
    title: 'YouTube Title Generator for ASMR & Sleep Triggers',
    description:
      'Generate soothing, high-retention ASMR YouTube titles with [No Talking], binaural mic specs, whispering & deep sleep triggers. 100% free, no signup needed.',
    type: 'website',
    url: buildAbsoluteUrl('/tools/youtube-title-generator-for-asmr'),
    images: [
      {
        url: buildAbsoluteUrl('/banner.png'),
        width: 1200,
        height: 630,
        alt: 'FreeViralKit ASMR Title Generator',
      },
    ],
  },
  keywords: [
    'youtube title generator asmr',
    'asmr title ideas',
    'asmr video title generator',
    'asmr sleep title ideas',
    'asmr tapping titles',
    'binaural asmr titles',
    'asmr roleplay titles',
    'asmr youtube seo',
  ],
};

const examplesByCategory = [
  {
    category: 'Deep Sleep & Insomnia Relief',
    examples: [
      'ASMR for When You Cannot Sleep (Soft Whispers & Gentle Rain)',
      '1 Hour of Intense Brain Melting Tingles (Guaranteed Sleep)',
      'ASMR Sleep Therapy: Soft Tapping & Layered Breathing Sounds',
      'ASMR Deep Sleep Hypnosis: Slow Whispering & Ear-to-Ear Comfort',
    ],
  },
  {
    category: 'Sensory Triggers & No Talking',
    examples: [
      'ASMR Fast & Aggressive Tapping on 15 Objects [No Talking]',
      '3Dio Binaural Ear Cleaning & Tingles for Deep Relaxation',
      'ASMR Soap Carving & Fluffy Mic Brushing [Ultra Sensitive]',
      'Wood Tapping & Glass Scratching for Instant Tingles [1 Hour]',
    ],
  },
  {
    category: 'Roleplays & Personal Attention',
    examples: [
      'ASMR Real Person Cranial Nerve Exam (Close-up & Calming)',
      'ASMR Late Night Spa Treatment & Face Brushing Roleplay',
      'ASMR Scalp Massage & Hair Brushing for Instant Stress Relief',
      'ASMR Sleep Clinic Doctor Exam: Layered Whispers & Light Triggers',
    ],
  },
  {
    category: 'Lo-Fi & Aesthetic Ambience',
    examples: [
      'ASMR Rainy Night in Tokyo (Cozy Bedroom Ambience)',
      'ASMR Vintage Book Turning & Gentle Paper Sounds [Study with Me]',
      'Cozy Coffee Shop ASMR with Soft Keyboard Typing & Muffled Rain',
      'Midnight Cabin Fireplace ASMR: Crackling Wood & Distant Thunder',
    ],
  },
];

const caseStudies = [
  {
    creator: 'Gibi ASMR & Story Roleplays',
    strategy: 'The Personal Care Connection',
    breakdown:
      'Framing titles with comforting words ("Fixing You", "Taking Care of You", "Cranial Exam") establishes immediate emotional safety and leads to 40%+ Average Percentage Viewed (APV).',
  },
  {
    creator: 'ASMR Glow & Audio Stylists',
    strategy: 'High-Fidelity Audio Badges',
    breakdown:
      'Adding bracketed audio indicators like [Binaural 3Dio], [Ear-to-Ear], or [Layered Sounds] signals high acoustic fidelity to discerning headphone listeners.',
  },
  {
    creator: 'Deep Sleep & Lo-Fi Channels',
    strategy: 'The No-Talking Promise',
    breakdown:
      'Viewers using ASMR for sleep actively filter out spoken videos. Placing [No Talking] in brackets instantly captures high-retention overnight sleep traffic.',
  },
];

const tips = [
  {
    title: '1. Include Clear Trigger Tags in Brackets',
    description:
      'ASMR viewers search for exact tactile sensations. Always add specific tags at the end of the title like [No Talking], [Binaural 3Dio], [Whispered], or [1 Hour] to drastically boost CTR and reduce viewer drop-off.',
  },
  {
    title: '2. Promise Emotional Relief and Sleep Solutions',
    description:
      'Words like "Instant Sleep", "Brain Tingles", "Stress Relief", and "Insomnia Cure" directly target night-time search intent when viewers are actively trying to fall asleep.',
  },
  {
    title: '3. Highlight Microphone and Acoustic Specs',
    description:
      'Audiophile ASMR viewers search specifically for high-end binaural audio setups. Mentioning "3Dio", "Binaural", or "Ultra Sensitive Mic" builds immediate trust in audio quality.',
  },
  {
    title: '4. Front-load "ASMR" in the First Word',
    description:
      'Always start your title with "ASMR" so YouTube’s search and suggested algorithm immediately categorizes your video into the ASMR watch cluster.',
  },
  {
    title: '5. Calibrate Title Pacing with Video Duration',
    description:
      'For sleep videos, explicitly state the duration (e.g. "1 Hour", "3 Hours", "All Night") - sleep viewers prefer longer tracks they don’t have to manually restart.',
  },
  {
    title: '6. Maintain Calming Visual Tone',
    description:
      'Avoid jarring, loud capitalizations or screaming punctuation (!!!). Use soft, sensory, and welcoming phrasing.',
  },
];

const faqs = [
  {
    question: 'Should I include [No Talking] or [Whisper] in my ASMR title?',
    answer:
      'Yes, absolutely. The ASMR audience is strictly divided between viewers who want whispers and those who prefer no talking. Tagging this in your title drastically improves viewer satisfaction and watch time.',
  },
  {
    question: 'What is the optimal character length for ASMR YouTube titles?',
    answer:
      'Aim for 50 to 65 characters. This allows enough space for the primary trigger (e.g. "ASMR Cranial Nerve Exam") plus the bracketed audio tag (e.g. "[Binaural 3Dio]") without mobile truncation.',
  },
  {
    question: 'How do ASMR channels get long watch time on YouTube?',
    answer:
      'ASMR channels often achieve the highest Average View Duration on YouTube (often 20 to 45 minutes per view) because users leave them playing overnight. Accurate titles ensure viewers get the exact auditory experience they expect.',
  },
  {
    question: 'Can I generate ASMR titles in bulk for free?',
    answer:
      'Yes, FreeViralKit allows unlimited title generations without any login or subscription.',
  },
];

export default function ASMRTitleGeneratorPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'YouTube Title Generator for ASMR',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    description:
      'AI YouTube title generator for ASMRtists and relaxation creators. Generate high-CTR titles with sensory triggers and sleep keywords.',
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: buildAbsoluteUrl('/') },
      { '@type': 'ListItem', position: 2, name: 'Tools', item: buildAbsoluteUrl('/tools') },
      { '@type': 'ListItem', position: 3, name: 'ASMR Title Generator', item: buildAbsoluteUrl('/tools/youtube-title-generator-for-asmr') },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }}
      />

      <main id="main-content" className="container mx-auto px-4 sm:px-6 pt-8 pb-16 max-w-5xl relative z-10 min-h-screen">
        <ToolPageHeader
          title="YouTube Title Generator for"
          highlight="ASMR Channels"
          description="Create calming, high-CTR YouTube titles formatted with sensory trigger tags, microphone specs, and sleep keywords."
          kicker="ASMR Creator Studio"
        />

        {/* Interactive Tool Component */}
        <NicheHubSwitcher currentNiche="asmr" />
        <TitleGeneratorClient niche="ASMR & Relaxation" />

        {/* Curated Niche Title Formulas */}
        <section className="mt-16 mb-12 border-t border-slate-200 dark:border-white/[0.08] pt-12">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-6">
            Proven ASMR Title Formulas &amp; Formats
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {examplesByCategory.map((cat, idx) => (
              <div
                key={idx}
                className="glass-card rounded-2xl p-6 border border-slate-200 dark:border-white/[0.08]"
              >
                <h3 className="font-display text-base font-bold text-red-600 dark:text-red-400 mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-600"></span>
                  {cat.category}
                </h3>
                <ul className="space-y-2">
                  {cat.examples.map((ex, i) => (
                    <li
                      key={i}
                      className="text-slate-700 dark:text-zinc-300 bg-slate-100/80 dark:bg-zinc-900/70 p-2.5 rounded-xl font-mono text-xs border border-slate-200 dark:border-white/[0.06]"
                    >
                      {ex}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Deep Dive: Top ASMR Channel Strategies */}
        <section className="mb-16">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-6">
            How Top ASMRtists Hook Sleep &amp; Relaxation Audiences
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {caseStudies.map((cs, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-[#121216] border border-slate-200 dark:border-white/[0.08] rounded-2xl p-5 flex flex-col justify-between"
              >
                <div>
                  <span className="text-[11px] font-mono font-semibold text-red-600 dark:text-red-400 bg-red-500/10 px-2 py-0.5 rounded-md border border-red-500/20">
                    {cs.creator}
                  </span>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mt-3 mb-2">
                    {cs.strategy}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {cs.breakdown}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Best Practice Tips */}
        <section className="mb-16">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-6">
            The 6 Pillars of ASMR YouTube SEO
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {tips.map((tip, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-[#121216] border border-slate-200 dark:border-white/[0.08] rounded-2xl p-5"
              >
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-2">
                  {tip.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {tip.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ Section */}
        <section className="mb-16 border-t border-slate-200 dark:border-white/[0.08] pt-12">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-6">
            Frequently Asked Questions
          </h2>
          <div className="border-t border-slate-200 dark:border-white/[0.08] divide-y divide-slate-200 dark:divide-white/[0.08]">
            {faqs.map((faq, idx) => (
              <div key={idx} className="py-5 space-y-1.5">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {faq.question}
                </h3>
                <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed max-w-[65ch]">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Funnels */}
        <LatestBlogPosts />
        <RelatedTools currentToolPath="/tools/youtube-title-generator-for-asmr" />

        {/* Bottom CTA */}
        <section className="bg-slate-950 dark:bg-[#121216] text-white border border-slate-800 dark:border-white/[0.1] rounded-2xl p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <h2 className="font-display text-2xl font-bold text-white">
              Need Full ASMR Descriptions &amp; Tags?
            </h2>
            <p className="text-sm text-zinc-300">
              Generate timestamps, trigger tags, and complete descriptions together.
            </p>
          </div>
          <Link
            href="/"
            className="btn-primary inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-xl text-sm font-semibold shrink-0"
          >
            Go to Full YouTube Suite
          </Link>
        </section>
      </main>
    </>
  );
}
