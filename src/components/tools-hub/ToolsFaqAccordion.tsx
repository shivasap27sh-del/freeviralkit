import { toolsFaqs } from '@/data/toolsCatalog';

export function ToolsFaqAccordion() {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-t border-slate-200 dark:border-white/[0.08] pt-12">
      <div className="lg:col-span-4 space-y-1.5">
        <h2 className="font-display text-2xl font-black text-slate-950 dark:text-white tracking-tight">
          Toolkit Questions
        </h2>
        <p className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed">
          How our generators handle Studio limits, quotas, and niche formats.
        </p>
      </div>

      <div className="lg:col-span-8 border-t border-slate-200 dark:border-white/[0.08] divide-y divide-slate-200 dark:divide-white/[0.08]">
        {toolsFaqs.map((faq, index) => (
          <div key={index} className="py-5 space-y-1.5">
            <h3 className="font-display font-bold text-slate-950 dark:text-white text-base">
              {faq.question}
            </h3>
            <p className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed max-w-[65ch]">
              {faq.answer}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
