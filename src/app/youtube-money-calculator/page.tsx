import type { Metadata } from 'next';
import { buildAbsoluteUrl } from '@/lib/site';
import { buildBreadcrumbJsonLd, safeJsonLd } from '@/lib/jsonLd';
import { MoneyCalculatorClient } from '@/components/tools/money-calculator/MoneyCalculatorClient';
import { MoneyNicheBenchmarkTable } from '@/components/tools/money-calculator/MoneyNicheBenchmarkTable';
import { MoneyMonetizationGuide } from '@/components/tools/money-calculator/MoneyMonetizationGuide';
import { MoneyMasterclassSection } from '@/components/tools/money-calculator/MoneyMasterclassSection';
import { MoneyFaqSection } from '@/components/tools/money-calculator/MoneyFaqSection';
import { moneyCalculatorFaqs } from '@/data/moneyCalculatorData';
import { ToolPageHeader } from '@/components/tools/ToolPageHeader';
import RelatedTools from '@/components/RelatedTools';
import LatestBlogPosts from '@/components/LatestBlogPosts';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Free YouTube Money & RPM Revenue Calculator',
  description:
    'Estimate daily, monthly, and annual YouTube earnings with an interactive views slider, niche RPM benchmarks, country multipliers, and sponsorship ranges.',
  twitter: {
    card: 'summary_large_image',
    title: 'Free YouTube Money & RPM Revenue Calculator',
    description:
      'Estimate daily, monthly, and annual YouTube earnings with an interactive views slider, niche RPM benchmarks, country multipliers, and sponsorship ranges.',
    images: [buildAbsoluteUrl('/banner.png')],
  },
  openGraph: {
    title: 'YouTube Money & Channel Revenue Calculator',
    description:
      'Estimate your daily, monthly, and annual YouTube AdSense and sponsorship income with real niche RPM benchmarks.',
    url: buildAbsoluteUrl('/youtube-money-calculator'),
    type: 'website',
    images: [
      {
        url: buildAbsoluteUrl('/banner.png'),
        width: 1200,
        height: 630,
        alt: 'FreeViralKit YouTube Money & RPM Revenue Calculator',
      },
    ],
  },
  alternates: {
    canonical: buildAbsoluteUrl('/youtube-money-calculator'),
  },
};

export default function YouTubeMoneyCalculatorPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'YouTube Money & RPM Revenue Calculator',
    operatingSystem: 'Any',
    applicationCategory: 'FinanceApplication',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: moneyCalculatorFaqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  };

  return (
    <>
      <script
        id="schema-money-calc"
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        id="schema-money-faq"
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }}
      />
      <script
        id="schema-money-breadcrumb"
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(
            buildBreadcrumbJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Tools', path: '/tools' },
              { name: 'YouTube Money Calculator', path: '/youtube-money-calculator' },
            ])
          ),
        }}
      />

      <main id="main-content" className="container mx-auto px-4 sm:px-6 pt-8 pb-16 max-w-5xl space-y-16">
        <ToolPageHeader
          title="YouTube Money &"
          highlight="RPM Calculator"
          description="Estimate daily, monthly, and annual creator revenue using current niche RPM rates, country multipliers, and sponsorship ranges."
          kicker="Creator Revenue Simulator"
        />

        {/* 1. Main Client Tool Cockpit */}
        <MoneyCalculatorClient />

        {/* 2. Niche RPM Benchmark Table */}
        <MoneyNicheBenchmarkTable />

        {/* 3. YPP Thresholds & CPM vs RPM Guide */}
        <MoneyMonetizationGuide />

        {/* 4. E-E-A-T High-Value Monetization Masterclass */}
        <MoneyMasterclassSection />

        {/* 5. FAQs Accordion */}
        <MoneyFaqSection />

        {/* 6. Retention Funnels */}
        <LatestBlogPosts />
        <RelatedTools currentToolPath="/youtube-money-calculator" />
      </main>
    </>
  );
}
