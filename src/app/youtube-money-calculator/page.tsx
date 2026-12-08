import type { Metadata } from 'next';
import { buildAbsoluteUrl } from '@/lib/site';
import { MoneyCalculatorClient } from '@/components/tools/money-calculator/MoneyCalculatorClient';
import { MoneyNicheBenchmarkTable } from '@/components/tools/money-calculator/MoneyNicheBenchmarkTable';
import { MoneyMonetizationGuide } from '@/components/tools/money-calculator/MoneyMonetizationGuide';
import { MoneyMasterclassSection } from '@/components/tools/money-calculator/MoneyMasterclassSection';
import { MoneyFaqSection } from '@/components/tools/money-calculator/MoneyFaqSection';
import { moneyCalculatorFaqs } from '@/data/moneyCalculatorData';
import { ToolPageHeader } from '@/components/tools/ToolPageHeader';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Free YouTube Money & RPM Calculator (2026 Earnings)',
  description:
    'Calculate estimated YouTube channel earnings. Interactive daily views slider, 2026 niche RPM rates, geography multipliers, and sponsorship estimates.',
  twitter: {
    card: 'summary_large_image',
    title: 'Free YouTube Money & RPM Calculator (2026 Earnings)',
    description:
      'Calculate estimated YouTube channel earnings. Interactive daily views slider, 2026 niche RPM rates, geography multipliers, and sponsorship estimates.',
    images: [buildAbsoluteUrl('/banner.png')],
  },
  openGraph: {
    title: 'YouTube Money & Channel Revenue Calculator (2026)',
    description:
      'Estimate your daily, monthly, and annual YouTube AdSense and sponsorship income with real niche RPM benchmarks.',
    url: buildAbsoluteUrl('/youtube-money-calculator'),
    type: 'website',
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        id="schema-money-faq"
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <main id="main-content" className="container mx-auto px-4 sm:px-6 pt-8 pb-16 max-w-5xl space-y-16">
        <ToolPageHeader
          title="YouTube Money &"
          highlight="RPM Calculator"
          description="Estimate daily, monthly, and annual creator revenue using 2026 niche RPM rates, country multipliers, and sponsorship ranges."
          kicker="2026 Creator Revenue Simulator"
        />

        {/* 1. Main Client Tool Cockpit */}
        <MoneyCalculatorClient />

        {/* 2. 2026 Niche RPM Benchmark Table */}
        <MoneyNicheBenchmarkTable />

        {/* 3. YPP Thresholds & CPM vs RPM Guide */}
        <MoneyMonetizationGuide />

        {/* 4. E-E-A-T High-Value Monetization Masterclass */}
        <MoneyMasterclassSection />

        {/* 5. FAQs Accordion */}
        <MoneyFaqSection />
      </main>
    </>
  );
}
