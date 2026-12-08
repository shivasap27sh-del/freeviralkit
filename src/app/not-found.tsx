import { Metadata } from 'next';
import Link from 'next/link';
import { Home, Search, ArrowRight, Wand2, Tag, AlignLeft, Hash } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Page Not Found',
  description: 'The page you are looking for does not exist. Explore our free AI YouTube SEO tools instead.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    noarchive: true,
  },
};

/**
 * Custom 404 page for FreeViralKit.
 * Strictly pauses AdSense ad requests to comply with Google AdSense
 * "Valuable Inventory: No Content / Error Page" monetization policies.
 */
const popularTools = [
  { name: 'YouTube Title Generator', href: '/youtube-title-generator', icon: Wand2 },
  { name: 'YouTube Tags Generator', href: '/youtube-tags-generator', icon: Tag },
  { name: 'YouTube Description Generator', href: '/youtube-description-generator', icon: AlignLeft },
  { name: 'YouTube Hashtag Generator', href: '/youtube-hashtag-generator', icon: Hash },
];

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="min-h-[70dvh] flex items-center justify-center px-4 py-16"
      data-no-ads="true"
    >
      <script
        id="adsense-pause-script"
        type="text/javascript"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: `
            if (typeof window !== 'undefined') {
              window.adsbygoogle = window.adsbygoogle || [];
              window.adsbygoogle.pauseAdRequests = 1;
            }
          `,
        }}
      />
      <div className="max-w-lg w-full text-left space-y-6">
        <div className="space-y-3">
          <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-red-600 dark:text-red-400">
            Error 404
          </span>
          <h1 className="font-display font-black text-4xl sm:text-5xl text-slate-950 dark:text-white tracking-tight">
            Page not found
          </h1>
          <p className="text-slate-600 dark:text-zinc-400 text-sm sm:text-base leading-relaxed">
            The route you requested does not exist or has moved. Return to the main studio or open a tool directly below.
          </p>
        </div>

        <Link
          href="/"
          className="btn-primary inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-xl text-sm font-semibold"
        >
          <Home className="w-4 h-4" />
          Back to Homepage
        </Link>

        <div className="glass-card rounded-2xl p-6 border border-slate-200 dark:border-white/[0.08]">
          <div className="flex items-center gap-2 mb-4">
            <Search className="w-4 h-4 text-red-600 dark:text-red-400" />
            <span className="font-display font-semibold text-sm text-slate-900 dark:text-white">
              Popular Studio Tools
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {popularTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-50 dark:bg-zinc-900/70 border border-slate-200 dark:border-white/[0.06] hover:border-red-500/40 text-xs sm:text-sm font-medium text-slate-800 dark:text-zinc-200 transition-all group"
                >
                  <span className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                    <span>{tool.name}</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-red-600 dark:group-hover:text-red-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
}
