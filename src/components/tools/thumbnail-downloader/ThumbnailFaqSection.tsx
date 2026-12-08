import { HelpCircle } from 'lucide-react';
import { thumbnailFaqs } from '@/data/thumbnailDownloaderData';

export function ThumbnailFaqSection() {
  return (
    <section aria-labelledby="thumb-faq-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-red-600 dark:text-red-400 uppercase tracking-wider">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Creator FAQ</span>
        </div>
        <h2
          id="thumb-faq-heading"
          className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight"
        >
          Frequently Asked Questions
        </h2>
      </div>

      <div className="lg:col-span-8 divide-y divide-slate-200 dark:divide-zinc-800 border-t border-b border-slate-200 dark:border-zinc-800">
        {thumbnailFaqs.map((faq, i) => (
          <details
            key={i}
            className="py-5 group cursor-pointer"
          >
            <summary className="font-bold text-slate-900 dark:text-white select-none list-none flex items-center justify-between gap-4 text-sm sm:text-base hover:text-red-600 dark:hover:text-red-400 transition-colors">
              <span>{faq.q}</span>
              <span className="text-red-600 dark:text-red-400 font-bold text-lg leading-none group-open:rotate-45 transition-transform duration-200 shrink-0">
                +
              </span>
            </summary>
            <div className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-[65ch]">
              {faq.a}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
