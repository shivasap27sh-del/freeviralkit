export function HomeHero() {
  return (
    <section className="pt-4 pb-2 border-b border-slate-200/80 dark:border-white/[0.08]">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-7">
        <div className="lg:col-span-8 space-y-3.5 text-left">
          <h1 className="font-display text-[clamp(2.2rem,4.4vw,3.65rem)] font-black text-slate-950 dark:text-white tracking-[-0.03em] leading-[1.06]">
            Write YouTube Titles That{' '}
            <span className="text-red-600 dark:text-red-500">Actually Get Views</span>
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-zinc-300 max-w-[60ch] leading-relaxed">
            Generate 10 high-CTR titles, structured descriptions, 500-character Studio tag sets, and pinned comments in one workflow.
          </p>
        </div>

        <dl className="lg:col-span-4 grid grid-cols-3 lg:grid-cols-1 gap-4 lg:gap-2.5 lg:border-l lg:border-slate-200 lg:dark:border-white/[0.08] lg:pl-6 text-left">
          <div className="flex flex-col lg:flex-row lg:items-baseline lg:justify-between gap-0.5">
            <dt className="text-xs font-mono text-slate-600 dark:text-zinc-400">Title variants</dt>
            <dd className="text-sm font-mono font-bold tabular-nums text-slate-950 dark:text-white">10 / run</dd>
          </div>
          <div className="flex flex-col lg:flex-row lg:items-baseline lg:justify-between gap-0.5">
            <dt className="text-xs font-mono text-slate-600 dark:text-zinc-400">Studio tag cap</dt>
            <dd className="text-sm font-mono font-bold tabular-nums text-slate-950 dark:text-white">500 chars</dd>
          </div>
          <div className="flex flex-col lg:flex-row lg:items-baseline lg:justify-between gap-0.5">
            <dt className="text-xs font-mono text-slate-600 dark:text-zinc-400">Account wall</dt>
            <dd className="text-sm font-mono font-bold tabular-nums text-red-600 dark:text-red-400">Free forever</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
