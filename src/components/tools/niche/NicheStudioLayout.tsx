'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import TitleGeneratorClient from '@/components/tools/TitleGeneratorClient';
import RelatedTools from '@/components/RelatedTools';
import NicheHubSwitcher from './NicheHubSwitcher';
import { ToolPageHeader } from '@/components/tools/ToolPageHeader';

export interface NicheFramework {
  archetype: string;
  strategy: string;
  formula: string;
  example: string;
  badge: string;
}

export interface NicheCaseStudy {
  creator: string;
  focus: string;
  tactics: string;
}

export interface NicheFAQ {
  question: string;
  answer: string;
}

export interface NicheStudioLayoutProps {
  badgeText: string;
  badgeColorClass: string;
  titlePrefix: string;
  titleHighlight: string;
  description: string;
  niche: string;
  currentToolPath: string;
  customWorkspace?: React.ReactNode;
  frameworksTitle: string;
  frameworksSubtitle: string;
  frameworks: NicheFramework[];
  caseStudiesTitle: string;
  caseStudies: NicheCaseStudy[];
  faqs: NicheFAQ[];
  afterRelatedTools?: React.ReactNode;
}

export default function NicheStudioLayout({
  badgeText,
  titlePrefix,
  titleHighlight,
  description,
  niche,
  currentToolPath,
  customWorkspace,
  frameworksTitle,
  frameworksSubtitle,
  frameworks,
  caseStudiesTitle,
  caseStudies,
  faqs,
  afterRelatedTools,
}: NicheStudioLayoutProps) {
  return (
    <main id="main-content" className="container mx-auto px-4 sm:px-6 pt-8 pb-16 max-w-5xl relative z-10 min-h-screen">
      {/* 1. Editorial Workspace Header */}
      <ToolPageHeader
        title={titlePrefix}
        highlight={titleHighlight}
        description={description}
        kicker={badgeText}
      />

      {/* 2. Interactive Tool Workspace */}
      <div className="mb-16">
        <NicheHubSwitcher currentNiche={niche} currentToolPath={currentToolPath} />
        {customWorkspace ? customWorkspace : <TitleGeneratorClient niche={niche} />}
      </div>

      {/* 3. Deep Dive: Packaging Frameworks */}
      <section className="mb-16 border-t border-slate-200 dark:border-white/[0.08] pt-12">
        <div className="max-w-2xl mb-8 space-y-2">
          <h2 className="font-display text-2xl md:text-3xl font-black text-slate-950 dark:text-white tracking-tight">
            {frameworksTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400">
            {frameworksSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {frameworks.map((fw, idx) => (
            <div
              key={idx}
              className="glass-card rounded-2xl p-6 border border-slate-200 dark:border-white/[0.08] flex flex-col justify-between"
            >
              <div>
                <span className="inline-block text-[11px] font-mono font-semibold text-red-600 dark:text-red-400 bg-red-500/10 px-2.5 py-0.5 rounded-md border border-red-500/20 mb-3">
                  {fw.badge}
                </span>
                <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white mb-2">
                  {fw.archetype}
                </h3>
                <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed mb-4">
                  {fw.strategy}
                </p>
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-200/80 dark:border-white/[0.08] text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-zinc-900/90 text-slate-800 dark:text-zinc-200">
                  <span className="text-slate-500 dark:text-zinc-400 block text-[10px]">Formula:</span>
                  {fw.formula}
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 dark:bg-zinc-950 text-emerald-300">
                  <span className="text-zinc-400 block text-[10px]">Example:</span>
                  {fw.example}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Case Studies */}
      <section className="mb-16 border-t border-slate-200 dark:border-white/[0.08] pt-12">
        <h2 className="font-display text-2xl font-black text-slate-950 dark:text-white mb-6">
          {caseStudiesTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {caseStudies.map((cs, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-[#121216] border border-slate-200 dark:border-white/[0.08] rounded-2xl p-5"
            >
              <h3 className="font-display text-base font-bold text-slate-950 dark:text-white mb-1">
                {cs.creator}
              </h3>
              <span className="text-xs font-mono text-red-600 dark:text-red-400 block mb-3 font-semibold">
                {cs.focus}
              </span>
              <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                {cs.tactics}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. FAQ Section */}
      <section className="mb-16 border-t border-slate-200 dark:border-white/[0.08] pt-12">
        <h2 className="font-display text-2xl font-black text-slate-950 dark:text-white mb-6">
          Frequently Asked Questions
        </h2>
        <div className="border-t border-slate-200 dark:border-white/[0.08] divide-y divide-slate-200 dark:divide-white/[0.08]">
          {faqs.map((faq, idx) => (
            <div key={idx} className="py-5 space-y-1.5">
              <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
                {faq.question}
              </h3>
              <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed max-w-[65ch]">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Related Tools */}
      <RelatedTools currentToolPath={currentToolPath} />

      {afterRelatedTools}

      {/* 7. Bottom A/B Test Simulator CTA */}
      <section className="bg-slate-950 dark:bg-[#121216] text-white border border-slate-800 dark:border-white/[0.1] rounded-2xl p-8 mt-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-white">
            Compare 3 Title &amp; Thumbnail Angles Before Publishing
          </h2>
          <p className="text-sm text-zinc-300 max-w-xl">
            Build three contrasting packaging variants formatted for YouTube Studio&apos;s Test &amp; Compare workflow.
          </p>
        </div>
        <Link
          href="/youtube-ab-test-generator"
          className="btn-primary inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-xl text-sm font-semibold shrink-0"
        >
          <span>Open A/B Test Pack</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </main>
  );
}
