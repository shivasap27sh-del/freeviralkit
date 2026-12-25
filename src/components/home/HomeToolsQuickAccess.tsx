import Link from 'next/link';
import {
  Wand2,
  Tag,
  AlignLeft,
  Hash,
  Layers,
  ArrowRight,
  CheckCircle2,
  Activity,
} from 'lucide-react';

export function HomeToolsQuickAccess() {
  return (
    <section className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-white/[0.08] pb-5">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-950 dark:text-white tracking-tight">
            Creator Companion Tools
          </h2>
          <p className="text-slate-600 dark:text-zinc-400 text-sm md:text-base mt-1 max-w-[60ch]">
            Focused utilities to refine titles, tags, A/B packages, descriptions, and hashtags separately.
          </p>
        </div>

        <Link
          href="/tools"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 dark:text-red-400 hover:underline transition-colors group self-start md:self-auto py-1"
        >
          <span>Browse all 30+ tools</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      {/* Asymmetric Editorial Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* BENTO CARD 1: Dark Contrast Flagship Studio Tile (Spans 2 Columns on LG) */}
        <Link
          href="/youtube-title-generator"
          className="lg:col-span-2 rounded-2xl p-6 sm:p-8 bg-slate-950 dark:bg-[#121216] text-white border border-slate-800 dark:border-white/[0.1] hover:border-red-500/60 shadow-xl transition-all duration-200 group flex flex-col justify-between hover:-translate-y-0.5 active:scale-[0.99]"
        >
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="p-3 rounded-xl bg-red-600 text-white shadow-sm shadow-red-600/30 shrink-0">
                  <Wand2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-red-400 font-semibold">
                    Flagship Engine
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white group-hover:text-red-400 transition-colors">
                    YouTube Title Generator
                  </h3>
                </div>
              </div>
              <span className="hidden sm:inline-flex text-xs font-mono font-medium px-2.5 py-1 rounded-md border border-white/15 bg-white/5 text-zinc-300 tabular-nums">
                10 Formulas
              </span>
            </div>

            <p className="text-zinc-300 text-sm sm:text-base leading-relaxed max-w-2xl">
              Ten CTR-calibrated title variations using curiosity gaps, negative framing, authority proof, and front-loaded search keywords.
            </p>

            {/* Studio Truncation Meter Preview */}
            <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-zinc-300 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-red-400" />
                <span>Mobile Feed Preview</span>
              </span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1 tabular-nums">
                <CheckCircle2 className="w-3.5 h-3.5" />
                52 / 60 chars safe
              </span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs font-mono font-medium text-zinc-400">
            <span>Curiosity Gap + Front-Loaded Keywords</span>
            <span className="flex items-center gap-1.5 text-white group-hover:text-red-400 group-hover:translate-x-0.5 transition-all">
              Open Title Studio <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </Link>

        {/* BENTO CARD 2: Studio Tags Generator */}
        <Link
          href="/youtube-tags-generator"
          className="glass-card rounded-2xl p-6 border border-slate-200 dark:border-white/[0.08] hover:border-red-500/40 dark:hover:border-red-500/40 transition-all duration-200 group flex flex-col justify-between hover:-translate-y-0.5 active:scale-[0.99]"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-white/[0.08] group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                <Tag className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-mono font-medium px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-300 tabular-nums">
                &lt; 500 Chars
              </span>
            </div>

            <div>
              <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                YouTube Tags Generator
              </h3>
              <p className="text-slate-600 dark:text-zinc-400 text-sm mt-1.5 leading-relaxed">
                Exact-match and long-tail Studio tag sets sized under YouTube&apos;s 500-character ceiling.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-950/70 border border-slate-200/80 dark:border-white/[0.06] text-xs font-mono text-slate-600 dark:text-zinc-400 flex items-center justify-between tabular-nums">
              <span>Target quota</span>
              <span className="text-slate-900 dark:text-zinc-200 font-bold">485 / 500 chars</span>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between text-xs font-mono font-medium text-slate-600 dark:text-zinc-400">
            <span>Comma-ready export</span>
            <span className="flex items-center gap-1 text-red-600 dark:text-red-400 group-hover:translate-x-0.5 transition-transform">
              Open <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </Link>

        {/* Secondary Trio */}
        <Link
          href="/youtube-ab-test-generator"
          className="glass-card rounded-2xl p-6 border border-slate-200 dark:border-white/[0.08] hover:border-red-500/40 dark:hover:border-red-500/40 transition-all duration-200 group flex flex-col justify-between hover:-translate-y-0.5 active:scale-[0.99]"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-white/[0.08] group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                <Layers className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-mono text-slate-600 dark:text-zinc-400">Test &amp; Compare</span>
            </div>
            <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
              3-Way A/B Test Pack
            </h3>
            <p className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed">
              Three contrasting Title + Thumbnail hooks built for YouTube Studio&apos;s native thumbnail split tester.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between text-xs font-mono font-medium text-slate-600 dark:text-zinc-400">
            <span>A vs B vs C</span>
            <span className="flex items-center gap-1 text-red-600 dark:text-red-400 group-hover:translate-x-0.5 transition-transform">
              Generate <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </Link>

        <Link
          href="/youtube-description-generator"
          className="glass-card rounded-2xl p-6 border border-slate-200 dark:border-white/[0.08] hover:border-red-500/40 dark:hover:border-red-500/40 transition-all duration-200 group flex flex-col justify-between hover:-translate-y-0.5 active:scale-[0.99]"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-white/[0.08] group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                <AlignLeft className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-mono text-slate-600 dark:text-zinc-400">200-Char Fold</span>
            </div>
            <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
              Description Generator
            </h3>
            <p className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed">
              Structured descriptions with front-loaded search snippets, chapter timestamps, and CTAs.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between text-xs font-mono font-medium text-slate-600 dark:text-zinc-400">
            <span>5,000 char studio limit</span>
            <span className="flex items-center gap-1 text-red-600 dark:text-red-400 group-hover:translate-x-0.5 transition-transform">
              Build <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </Link>

        <Link
          href="/youtube-hashtag-generator"
          className="glass-card rounded-2xl p-6 border border-slate-200 dark:border-white/[0.08] hover:border-red-500/40 dark:hover:border-red-500/40 transition-all duration-200 group flex flex-col justify-between hover:-translate-y-0.5 active:scale-[0.99]"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-white/[0.08] group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                <Hash className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-mono text-slate-600 dark:text-zinc-400">3-Tier Tags</span>
            </div>
            <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
              Hashtag Generator
            </h3>
            <p className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed">
              Three above-the-title priority hashtags paired with broad discovery tags for Shorts and VOD.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between text-xs font-mono font-medium text-slate-600 dark:text-zinc-400">
            <span>3-5 Studio recommended</span>
            <span className="flex items-center gap-1 text-red-600 dark:text-red-400 group-hover:translate-x-0.5 transition-transform">
              Generate <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </Link>
      </div>

      {/* High-Intent Tools & Top Niche Studios Strip */}
      <div className="pt-2 flex flex-wrap items-center gap-2 text-xs font-medium">
        <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-400 mr-1">
          Popular Studios:
        </span>
        {[
          { href: '/youtube-money-calculator', label: 'Money & RPM Calculator' },
          { href: '/youtube-thumbnail-downloader', label: '4K Thumbnail Downloader' },
          { href: '/youtube-script-generator', label: 'Script Generator' },
          { href: '/youtube-seo-grader', label: 'SEO Score Grader' },
          { href: '/youtube-chapter-generator', label: 'Chapter Generator' },
          { href: '/tools/youtube-title-generator-for-gaming', label: 'Gaming Titles' },
          { href: '/tools/youtube-tags-generator-for-gaming', label: 'Gaming Tags' },
          { href: '/tools/youtube-hashtag-generator-for-shorts', label: 'Shorts Hashtags' },
          { href: '/tools/youtube-title-generator-for-finance', label: 'Finance Titles' },
          { href: '/tools/youtube-title-generator-for-faceless-channels', label: 'Faceless Titles' },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="px-3 py-1.5 rounded-lg bg-slate-100/90 dark:bg-zinc-900 border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-red-500/40 hover:text-red-600 dark:hover:text-red-400 transition-colors"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
