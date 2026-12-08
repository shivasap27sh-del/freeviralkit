import { ExternalLink } from 'lucide-react';
import { type GearCategory } from '@/data/creatorGearData';

interface GearCategoryCardProps {
  category: GearCategory;
}

export function GearCategoryCard({ category }: GearCategoryCardProps) {
  const Icon = category.icon;

  return (
    <section className="space-y-6">
      <div className="border-b border-slate-200 dark:border-white/[0.08] pb-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 flex items-center justify-center shrink-0">
            <Icon className="w-4 h-4" aria-hidden="true" />
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
            {category.title}
          </h2>
        </div>
        <p className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed max-w-4xl">
          {category.categoryDesc}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {category.items.map((item) => (
          <div
            key={item.id}
            className={`glass-card rounded-2xl p-6 flex flex-col justify-between relative transition-all duration-200 border ${
              item.popular
                ? 'border-red-500/40 ring-1 ring-red-500/15'
                : 'border-slate-200 dark:border-white/[0.08] hover:border-red-500/40'
            } group`}
          >
            <div>
              <div className="flex justify-between items-center gap-2 mb-3">
                <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-white/[0.08]">
                  {item.popular ? `Recommended · ${item.tag}` : item.tag}
                </span>
                <span className="text-xs font-mono font-semibold text-slate-600 dark:text-zinc-400 tabular-nums">
                  {item.price}
                </span>
              </div>
              <h3 className="font-display font-bold text-slate-950 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors line-clamp-2 min-h-[2.75rem] mb-2 leading-snug">
                {item.name}
              </h3>
              <p className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed mb-6 line-clamp-4">
                {item.desc}
              </p>
            </div>

            <div className="flex items-center justify-between mt-auto border-t border-slate-200/80 dark:border-white/[0.06] pt-4">
              <span className="text-xs font-mono text-slate-600 dark:text-zinc-400 tabular-nums">
                Rating: <strong className="text-slate-900 dark:text-zinc-200">{item.rating}</strong>
              </span>
              <a
                href={item.link}
                target="_blank"
                rel="noopener noreferrer nofollow sponsored"
                className="inline-flex items-center gap-1 text-xs font-mono font-bold text-red-600 dark:text-red-400 hover:underline transition-colors"
              >
                Check Price <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
