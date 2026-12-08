import { HelpCircle } from 'lucide-react';
import { gearFaqs } from '@/data/creatorGearData';

export function GearFaqSection() {
  return (
    <section className="border-t border-slate-200 dark:border-white/[0.08] pt-10 mt-12" aria-labelledby="gear-faq-heading">
      <div className="flex items-center gap-3 mb-6">
        <HelpCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" aria-hidden="true" />
        <h2 id="gear-faq-heading" className="font-display text-2xl font-bold text-slate-950 dark:text-white">
          Frequently Asked Questions About Creator Gear
        </h2>
      </div>
      <div className="border-t border-slate-200 dark:border-white/[0.08] divide-y divide-slate-200 dark:divide-white/[0.08]">
        {gearFaqs.map((faq, index) => (
          <div key={index} className="py-5 space-y-1.5">
            <h3 className="font-semibold text-slate-950 dark:text-white">{faq.question}</h3>
            <p className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed max-w-[65ch]">{faq.answer}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
