import Image from 'next/image';
import { MousePointerClick, Clock } from 'lucide-react';

const VALUE_ROWS = [
  {
    num: '01',
    title: 'High-CTR Title Angles',
    detail:
      'YouTube evaluates your title and thumbnail together during the first test cohort. FreeViralKit builds 10 contrasting hooks (curiosity, authority, negative framing, and search-exact) so you are never guessing from a blank box.',
  },
  {
    num: '02',
    title: 'Complete Studio Metadata in One Pass',
    detail:
      'Pick any generated title to assemble the matching description, 3-5 priority hashtags, a 500-character Studio tag array, and an engagement pinned comment ready to paste straight into YouTube Studio.',
  },
  {
    num: '03',
    title: 'Calibrated by Creator Format',
    detail:
      'Dedicated studios adapt formulas across gaming, finance, AI and developer tools, cooking, fitness, Shorts, and faceless channels rather than recycling one generic template.',
  },
  {
    num: '04',
    title: 'Zero Paywalls or Account Walls',
    detail:
      'Every generator runs directly in the browser with no signup, credit card, or monthly subscription locks.',
  },
];

export function HomeSeoMasterclass() {
  return (
    <div className="space-y-16">
      {/* Editorial 2-Column Split + Divide-Y Index (Replaces generic 2x2 feature card grid) */}
      <section aria-labelledby="why-choose-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-4">
        <div className="lg:col-span-4 space-y-3 lg:sticky lg:top-24 lg:self-start">
          <h2
            id="why-choose-heading"
            className="font-display text-2xl sm:text-3xl font-black text-slate-950 dark:text-white tracking-tight"
          >
            Built for YouTube Packaging Speed
          </h2>
          <p className="text-slate-600 dark:text-zinc-400 text-sm md:text-base leading-relaxed">
            Everything required to go from raw video idea to publish-ready YouTube Studio metadata without monthly subscription bloat.
          </p>
        </div>

        <div className="lg:col-span-8 border-t border-slate-200 dark:border-white/[0.08] divide-y divide-slate-200 dark:divide-white/[0.08]">
          {VALUE_ROWS.map((item) => (
            <div key={item.num} className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline">
              <span className="sm:col-span-2 font-mono text-xs font-bold tabular-nums text-red-600 dark:text-red-400">
                {item.num}
              </span>
              <div className="sm:col-span-10 space-y-1.5">
                <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed max-w-[65ch]">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Editorial Discovery Breakdown + Analytics Visual */}
      <section
        aria-labelledby="masterclass-heading"
        className="border-t border-slate-200 dark:border-white/[0.08] pt-12 space-y-8"
      >
        <div className="max-w-2xl space-y-2">
          <h2
            id="masterclass-heading"
            className="font-display text-2xl sm:text-3xl font-black text-slate-950 dark:text-white tracking-tight"
          >
            How YouTube Discovery Ranks Videos in 2026
          </h2>
          <p className="text-slate-600 dark:text-zinc-400 text-sm md:text-base leading-relaxed">
            Uploading without calibrated metadata hides strong videos from test cohorts. Two core signals govern browse and search reach.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-6 text-slate-600 dark:text-zinc-300 text-sm sm:text-base leading-relaxed">
            <p className="max-w-[65ch]">
              YouTube&apos;s recommendation system optimizes for viewer satisfaction and session watch time. Your title, description snippet, and tags supply the initial context signals so the algorithm picks the right seed audience.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-100/80 dark:bg-zinc-900/70 border border-slate-200 dark:border-white/[0.08]">
                <span className="font-bold text-slate-950 dark:text-white text-sm flex items-center gap-2 mb-1.5">
                  <MousePointerClick className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                  Click-Through Rate (CTR)
                </span>
                <span className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed block">
                  Share of feed impressions that convert into a click based on your title and thumbnail pairing.
                </span>
              </div>
              <div className="p-4 rounded-xl bg-slate-100/80 dark:bg-zinc-900/70 border border-slate-200 dark:border-white/[0.08]">
                <span className="font-bold text-slate-950 dark:text-white text-sm flex items-center gap-2 mb-1.5">
                  <Clock className="w-4 h-4 text-slate-700 dark:text-zinc-300 shrink-0" />
                  Average View Duration
                </span>
                <span className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed block">
                  Whether the opening 30 seconds pay off the title promise instead of triggering early drop-off.
                </span>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-200/80 dark:border-white/[0.08]">
              <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
                Align Title, Thumbnail, and Opening Hook
              </h3>
              <ul className="space-y-1.5 text-sm text-slate-600 dark:text-zinc-400 list-disc pl-5">
                <li><strong>Title:</strong> Front-load primary search terms in the first 50 characters before mobile truncation.</li>
                <li><strong>Thumbnail:</strong> Show visual contrast or outcome rather than repeating the exact title wording.</li>
                <li><strong>First 30 Seconds:</strong> Confirm the promise immediately with zero throat-clearing.</li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-zinc-900 shadow-lg">
              <Image
                src="/images/youtube_studio_analytics_spike.webp"
                alt="YouTube Studio Search Analytics Discovery Spike"
                width={1200}
                height={630}
                className="w-full h-auto object-cover"
              />
            </div>
            <p className="mt-2.5 text-xs font-mono text-slate-600 dark:text-zinc-400">
              Browse &amp; suggested impressions compound once initial test-cohort CTR and retention stabilize.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
