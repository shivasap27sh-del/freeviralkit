/**
 * Blog-specific loading skeleton.
 * Contains no visible text like "Loading..." so crawlers never index fallback text.
 */
export default function BlogLoading() {
  return (
    <main className="container mx-auto px-4 sm:px-6 pt-8 pb-16 max-w-6xl relative z-10 min-h-screen">
      <section className="border-b border-slate-200 dark:border-white/[0.08] pb-6 mb-10 space-y-3">
        <div className="skeleton-line w-28 h-4 rounded" />
        <div className="skeleton-line w-80 h-10 rounded-lg" />
        <div className="skeleton-line w-96 max-w-full h-5 rounded-lg" />
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="glass-card rounded-2xl p-6 border border-slate-200 dark:border-white/[0.08]">
            <div className="flex items-center gap-3 mb-4">
              <div className="skeleton-line w-24 h-5 rounded-md" />
              <div className="skeleton-line w-16 h-4 rounded" />
            </div>
            <div className="skeleton-line w-full h-6 rounded-lg mb-3" />
            <div className="skeleton-line w-5/6 h-6 rounded-lg mb-3" />
            <div className="space-y-2 mb-4">
              <div className="skeleton-line w-full h-4 rounded" />
              <div className="skeleton-line w-4/5 h-4 rounded" />
            </div>
            <div className="flex items-center justify-between mt-4">
              <div className="skeleton-line w-28 h-4 rounded" />
              <div className="skeleton-line w-20 h-4 rounded" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
