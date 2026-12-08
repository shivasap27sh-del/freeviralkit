import { homepageFaqs } from '@/data/homeData';

export function HomeFaqAccordion() {
  return (
    <section
      aria-labelledby="faq-heading"
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 border-t border-slate-200 dark:border-white/[0.08] pt-12"
    >
      <div className="lg:col-span-4 space-y-2 lg:sticky lg:top-24 lg:self-start">
        <h2
          id="faq-heading"
          className="font-display text-2xl sm:text-3xl font-black text-slate-950 dark:text-white tracking-tight"
        >
          Frequently Asked Questions
        </h2>
        <p className="text-slate-600 dark:text-zinc-400 text-sm md:text-base leading-relaxed">
          Answers on pricing, YouTube Studio metadata limits, and workflow safety.
        </p>
      </div>

      <div className="lg:col-span-8 border-t border-slate-200 dark:border-white/[0.08] divide-y divide-slate-200 dark:divide-white/[0.08]">
        {homepageFaqs.map((faq, i) => (
          <details key={i} className="group py-4">
            <summary className="cursor-pointer font-semibold text-slate-950 dark:text-white select-none list-none flex items-center justify-between gap-4 hover:text-red-600 dark:hover:text-red-400 transition-colors min-h-[44px]">
              <span className="text-sm sm:text-base font-semibold">{faq.q}</span>
              <span
                aria-hidden="true"
                className="text-slate-500 dark:text-zinc-400 group-hover:text-red-600 dark:group-hover:text-red-400 text-xl font-normal leading-none group-open:rotate-45 transition-transform duration-200 shrink-0"
              >
                +
              </span>
            </summary>
            <div className="pt-2 pb-2 text-slate-600 dark:text-zinc-300 leading-relaxed text-sm max-w-[65ch]">
              {faq.a}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
