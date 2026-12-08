/**
 * Global loading skeleton for Next.js App Router.
 * Displayed automatically during route transitions (client-side navigation).
 * NOTE: No visible text here - crawlers must never index "Loading..." as page content.
 */
export default function Loading() {
  return (
    <main className="min-h-[60dvh] flex items-center justify-center px-4 py-16">
      <div className="max-w-2xl w-full space-y-8">
        <div className="flex items-center gap-2" role="status" aria-label="Loading">
          <span className="w-2 h-2 rounded-full bg-red-600" />
          <span className="w-2 h-2 rounded-full bg-slate-400 dark:bg-zinc-600" />
          <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-zinc-700" />
        </div>

        <div className="glass-card rounded-2xl p-8 space-y-5 border border-slate-200 dark:border-white/[0.08]">
          <div className="skeleton-line w-3/4 h-8 rounded-lg" />
          <div className="skeleton-line w-1/2 h-5 rounded-lg" />
          <div className="space-y-3 pt-4">
            <div className="skeleton-line w-full" />
            <div className="skeleton-line w-full" />
            <div className="skeleton-line w-5/6" />
          </div>
        </div>
      </div>
    </main>
  );
}
