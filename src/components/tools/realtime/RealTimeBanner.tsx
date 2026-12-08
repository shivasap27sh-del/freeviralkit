import Link from 'next/link';
import { ExternalLink, Zap } from 'lucide-react';

export function RealTimeBanner() {
  return (
    <div className="mb-6 p-4 rounded-2xl bg-slate-50 dark:bg-[#121216] border border-slate-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="p-2.5 rounded-xl bg-red-600/10 text-red-600 dark:text-red-400 shrink-0">
          <Zap className="w-4 h-4" />
        </span>
        <div className="text-sm">
          <span className="font-semibold text-slate-900 dark:text-white">
            Looking for standard creator titles?{' '}
          </span>
          <span className="text-slate-600 dark:text-slate-300">
            For vlogs, gaming, or original series, use our fast standard generator.
          </span>
        </div>
      </div>
      <Link
        href="/youtube-title-generator"
        className="shrink-0 px-4 py-2.5 text-xs font-semibold rounded-xl bg-red-600 hover:bg-red-700 text-white active:scale-[0.96] transition-all shadow-md shadow-red-600/20 flex items-center gap-1.5"
      >
        Standard Generator <ExternalLink className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}
