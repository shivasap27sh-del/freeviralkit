import type { Metadata } from 'next';
import { buildAbsoluteUrl } from '@/lib/site';
import { buildBreadcrumbJsonLd, safeJsonLd } from '@/lib/jsonLd';
import { ThumbnailDownloaderClient } from '@/components/tools/thumbnail-downloader/ThumbnailDownloaderClient';
import { ThumbnailCuringChecklist } from '@/components/tools/thumbnail-downloader/ThumbnailCuringChecklist';
import { ThumbnailResolutionSpecsTable } from '@/components/tools/thumbnail-downloader/ThumbnailResolutionSpecsTable';
import { ThumbnailCaseStudiesSection } from '@/components/tools/thumbnail-downloader/ThumbnailCaseStudiesSection';
import { ThumbnailMasterclassSection } from '@/components/tools/thumbnail-downloader/ThumbnailMasterclassSection';
import { ThumbnailFaqSection } from '@/components/tools/thumbnail-downloader/ThumbnailFaqSection';
import { thumbnailFaqs } from '@/data/thumbnailDownloaderData';
import { ToolPageHeader } from '@/components/tools/ToolPageHeader';
import RelatedTools from '@/components/RelatedTools';
import LatestBlogPosts from '@/components/LatestBlogPosts';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'YouTube Thumbnail Downloader (4K HD)',
  description:
    'Download YouTube thumbnails in full 4K, 1080p, and 720p HD. Extract hidden video ranking tags and keywords in 0.05 seconds. 100% free, no login required.',
  twitter: {
    card: 'summary_large_image',
    title: 'YouTube Thumbnail Downloader (4K HD)',
    description:
      'Download YouTube thumbnails in full 4K, 1080p, and 720p HD. Extract hidden video ranking tags and keywords in 0.05 seconds. 100% free, no login required.',
    images: [buildAbsoluteUrl('/banner.png')],
  },
  openGraph: {
    title: 'YouTube Thumbnail Downloader & Hidden Tag Extractor (4K HD)',
    description:
      'Download full-resolution YouTube video and Shorts thumbnails (MaxRes 1080p/4K). Inspect and copy hidden video ranking tags.',
    url: buildAbsoluteUrl('/youtube-thumbnail-downloader'),
    type: 'website',
    images: [
      {
        url: buildAbsoluteUrl('/banner.png'),
        width: 1200,
        height: 630,
        alt: 'FreeViralKit YouTube Thumbnail Downloader & Tag Extractor',
      },
    ],
  },
  alternates: {
    canonical: buildAbsoluteUrl('/youtube-thumbnail-downloader'),
  },
};

export default function YouTubeThumbnailDownloaderPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'YouTube Thumbnail Downloader & Tag Extractor',
    operatingSystem: 'Any',
    applicationCategory: 'MultimediaApplication',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: thumbnailFaqs.map((faq) => ({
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
        id="schema-thumb-app"
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        id="schema-thumb-faq"
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }}
      />
      <script
        id="schema-thumb-breadcrumb"
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(
            buildBreadcrumbJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Tools', path: '/tools' },
              { name: 'Thumbnail Downloader', path: '/youtube-thumbnail-downloader' },
            ])
          ),
        }}
      />

      <main id="main-content" className="container mx-auto px-4 sm:px-6 pt-8 pb-16 max-w-5xl space-y-16">
        <ToolPageHeader
          title="YouTube Thumbnail Downloader &"
          highlight="Tag Extractor"
          description="Download 4K, 1080p, and 720p cover images and inspect hidden video tags directly from any YouTube URL."
          kicker="4K Master Thumbnail & Tag Inspector"
        />

        {/* 1. Main Client Tool Cockpit */}
        <ThumbnailDownloaderClient />

        {/* 2. Interactive 5-Point CTR Audit Engine */}
        <ThumbnailCuringChecklist />

        {/* 3. Technical Resolution Specs Table */}
        <ThumbnailResolutionSpecsTable />

        {/* 4. Packaging Psychology & Color Theory Masterclass */}
        <ThumbnailCaseStudiesSection />

        {/* 5. Reverse-Engineering Masterclass Guide */}
        <ThumbnailMasterclassSection />

        {/* 6. Structured FAQs Accordion */}
        <ThumbnailFaqSection />

        {/* 7. Retention Funnels */}
        <LatestBlogPosts />
        <RelatedTools currentToolPath="/youtube-thumbnail-downloader" />
      </main>
    </>
  );
}
