import type { Metadata } from 'next';
import Link from 'next/link';
import { buildAbsoluteUrl } from '@/lib/site';
import { buildBreadcrumbJsonLd, safeJsonLd } from '@/lib/jsonLd';
import { aboutStats, aboutFaqs } from '@/data/aboutData';
import { AboutFounderCard } from '@/components/about/AboutFounderCard';
import { AboutValuesGrid } from '@/components/about/AboutValuesGrid';
import { AboutFaqSection } from '@/components/about/AboutFaqSection';
import { ToolPageHeader } from '@/components/tools/ToolPageHeader';

export const metadata: Metadata = {
  title: 'About Us & Mission',
  description:
    'FreeViralKit is built by Shiva Srivastava, a CS engineer from India. Our mission: make pro YouTube SEO tools free for every creator.',
  twitter: {
    card: 'summary_large_image',
    title: 'About FreeViralKit - Our Mission',
    description:
      'FreeViralKit is built by Shiva Srivastava, a CS engineer from India. Our mission: make pro YouTube SEO tools free for every creator.',
    images: [buildAbsoluteUrl('/banner.png')],
  },
  openGraph: {
    title: 'About FreeViralKit - Free AI YouTube SEO Tool',
    description:
      'Learn about FreeViralKit and our mission to help YouTube creators grow faster with AI-powered SEO optimization. Built by Shiva Srivastava.',
    type: 'website',
    url: buildAbsoluteUrl('/about'),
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
    canonical: buildAbsoluteUrl('/about'),
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: 'FreeViralKit',
      url: buildAbsoluteUrl('/'),
      logo: buildAbsoluteUrl('/logo.png'),
      description:
        'Free AI-powered YouTube SEO tools designed to help creators grow their channels by generating optimized titles, descriptions, and tags.',
      founder: {
        '@type': 'Person',
        name: 'Shiva Srivastava',
      },
      foundingDate: '2026',
    },
    {
      '@type': 'Person',
      name: 'Shiva Srivastava',
      jobTitle: 'Full Stack Developer & Software Engineer',
      alumniOf: {
        '@type': 'CollegeOrUniversity',
        name: 'Sharda University',
        address: {
          '@type': 'PostalAddress',
          addressCountry: 'IN',
        },
      },
      knowsAbout: [
        'YouTube SEO',
        'Next.js',
        'React',
        'TypeScript',
        'Node.js',
        'AI/ML Integration',
        'Web Development',
        'Algorithm Optimization',
      ],
    },
    {
      '@type': 'FAQPage',
      mainEntity: aboutFaqs.map((faq) => ({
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

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(buildBreadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }])) }}
      />

      <main id="main-content" className="container mx-auto px-4 sm:px-6 pt-8 pb-16 max-w-4xl relative z-10 min-h-screen">
        <ToolPageHeader
          title="Built for Creators,"
          highlight="Free Forever"
          description="FreeViralKit generates YouTube titles, descriptions, hashtags, and 500-character Studio tags without subscriptions or paywalls."
          kicker="About FreeViralKit"
          backHref="/"
          backLabel="Back to Studio"
        />

        {/* Stats Bar */}
        <section className="glass-card rounded-2xl p-6 mb-12 border border-slate-200 dark:border-white/[0.08]" aria-label="Platform statistics">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {aboutStats.map((stat) => (
              <div key={stat.label} className="text-left">
                <div className="font-display text-3xl font-black text-red-600 dark:text-red-500 tabular-nums mb-1">
                  {stat.value}
                </div>
                <div className="text-slate-600 dark:text-zinc-400 text-sm leading-tight">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Mission */}
        <section className="glass-card rounded-2xl p-8 md:p-10 mb-12 border border-slate-200 dark:border-white/[0.08]" aria-labelledby="mission-heading">
          <h2 id="mission-heading" className="font-display text-2xl font-bold text-slate-950 dark:text-white mb-4">
            Our Mission: Open YouTube SEO Tooling
          </h2>
          <p className="text-slate-700 dark:text-zinc-300 leading-relaxed mb-4">
            Every creator deserves access to reliable metadata tooling, regardless of channel size or budget. Many optimization suites gate basic title, tag, and description workflows behind recurring subscriptions. FreeViralKit removes that barrier with zero login walls.
          </p>
          <p className="text-slate-700 dark:text-zinc-300 leading-relaxed">
            Whether you run a gaming channel, a cooking series, or an educational tutorial hub, FreeViralKit generates structured titles, search-aligned descriptions, and character-validated Studio tags calibrated for your format.
          </p>
        </section>

        {/* Creator Bio - E-E-A-T section */}
        <AboutFounderCard />

        {/* Values & Tech Stack */}
        <AboutValuesGrid />

        {/* FAQ Section */}
        <AboutFaqSection />

        {/* Studio Launch CTA Banner */}
        <section
          className="rounded-2xl py-10 px-6 md:px-10 mt-12 border border-slate-800 bg-slate-950 dark:bg-[#121216] text-white flex flex-col md:flex-row md:items-center justify-between gap-6"
          aria-labelledby="cta-heading"
        >
          <div className="space-y-2 max-w-xl">
            <h2
              id="cta-heading"
              className="font-display text-2xl md:text-3xl font-black tracking-tight text-white"
            >
              Ready to package your next upload?
            </h2>
            <p className="text-zinc-300 text-sm md:text-base leading-relaxed">
              No signup, no credit card. Generate 10 titles and your full Studio metadata package in seconds.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link
              href="/"
              className="btn-primary px-6 py-3 min-h-[44px] rounded-xl font-bold text-sm inline-flex items-center justify-center"
            >
              Open SEO Studio
            </Link>
            <Link
              href="/tools"
              className="px-6 py-3 min-h-[44px] rounded-xl font-bold text-sm inline-flex items-center justify-center bg-white/10 hover:bg-white/15 text-white border border-white/15 transition-colors"
            >
              Browse All Tools
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
