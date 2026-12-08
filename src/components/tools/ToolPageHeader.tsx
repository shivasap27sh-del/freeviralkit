import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface ToolPageHeaderProps {
  title: string;
  highlight?: string;
  description: string;
  kicker?: string;
  backHref?: string;
  backLabel?: string;
}

/**
 * Shared Broadcast Studio workspace header for tool and niche pages.
 * Keeps the interactive tool visible near the top of the viewport with zero pill/gradient clutter.
 */
export function ToolPageHeader({
  title,
  highlight,
  description,
  kicker,
  backHref = '/tools',
  backLabel = 'All Tools',
}: ToolPageHeaderProps) {
  return (
    <section className="border-b border-slate-200 dark:border-white/[0.08] pb-6 mb-8 space-y-3 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-600 dark:text-zinc-400">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 hover:text-red-600 dark:hover:text-red-400 transition-colors font-medium py-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{backLabel}</span>
        </Link>
        {kicker && <span className="text-slate-600 dark:text-zinc-400">{kicker}</span>}
      </div>

      <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-black text-slate-950 dark:text-white tracking-[-0.03em] leading-[1.08]">
        {title}
        {highlight ? (
          <>
            {' '}
            <span className="text-red-600 dark:text-red-500">{highlight}</span>
          </>
        ) : null}
      </h1>

      <p className="text-slate-600 dark:text-zinc-400 text-base sm:text-lg max-w-[65ch] leading-relaxed">
        {description}
      </p>
    </section>
  );
}
