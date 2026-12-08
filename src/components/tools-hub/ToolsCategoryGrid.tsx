import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { type ToolItem } from '@/data/toolsCatalog';

interface ToolsCategoryGridProps {
  title: string;
  description: string;
  tools: ToolItem[];
  variant?: 'bento' | 'directory';
}

export function ToolsCategoryGrid({
  title,
  description,
  tools,
  variant = 'bento',
}: ToolsCategoryGridProps) {
  return (
    <section className="space-y-6">
      <div className="space-y-1.5">
        <h2 className="font-display text-2xl md:text-3xl font-black text-slate-950 dark:text-white tracking-tight">
          {title}
        </h2>
        <p className="text-slate-600 dark:text-zinc-400 text-sm md:text-base leading-relaxed max-w-[65ch]">
          {description}
        </p>
      </div>

      {variant === 'directory' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 border-t border-slate-200 dark:border-white/[0.08] divide-y md:divide-y-0 md:gap-x-8">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className="py-4 px-2 -mx-2 rounded-xl border-b border-slate-200/80 dark:border-white/[0.06] hover:bg-slate-100/70 dark:hover:bg-white/[0.03] transition-colors group flex items-start justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-white/[0.08] group-hover:text-red-600 dark:group-hover:text-red-400 group-hover:border-red-500/30 transition-colors shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-base font-bold text-slate-950 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors truncate">
                        {tool.title}
                      </h3>
                      {tool.badge && (
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 shrink-0">
                          {tool.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-600 dark:text-zinc-400 text-xs sm:text-sm line-clamp-2 mt-1 leading-relaxed">
                      {tool.description}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-red-600 dark:group-hover:text-red-400 group-hover:translate-x-0.5 transition-all shrink-0 mt-2" />
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {tools.map((tool, index) => {
            const Icon = tool.icon;
            const isLead = index === 0;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className={`rounded-2xl p-6 transition-all duration-200 group flex flex-col justify-between hover:-translate-y-0.5 active:scale-[0.99] border ${
                  isLead
                    ? 'lg:col-span-2 bg-slate-950 dark:bg-[#121216] text-white border-slate-800 dark:border-white/[0.1] hover:border-red-500/50 shadow-xl'
                    : 'glass-card border-slate-200 dark:border-white/[0.08] hover:border-red-500/40'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`p-2.5 rounded-xl border transition-colors ${
                        isLead
                          ? 'bg-red-600 text-white border-red-500/40'
                          : 'bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 border-slate-200 dark:border-white/[0.08] group-hover:text-red-600 dark:group-hover:text-red-400'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    {tool.badge && (
                      <span
                        className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-md border ${
                          isLead
                            ? 'bg-white/10 text-white border-white/15'
                            : 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20'
                        }`}
                      >
                        {tool.badge}
                      </span>
                    )}
                  </div>
                  <h3
                    className={`font-display text-lg font-bold transition-colors ${
                      isLead
                        ? 'text-white group-hover:text-red-400'
                        : 'text-slate-950 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400'
                    }`}
                  >
                    {tool.title}
                  </h3>
                  <p
                    className={`text-sm mt-2 line-clamp-2 leading-relaxed ${
                      isLead ? 'text-zinc-300' : 'text-slate-600 dark:text-zinc-400'
                    }`}
                  >
                    {tool.description}
                  </p>
                </div>

                <div
                  className={`mt-6 flex items-center text-xs font-mono font-semibold transition-colors ${
                    isLead
                      ? 'text-zinc-300 group-hover:text-red-400'
                      : 'text-slate-700 dark:text-zinc-300 group-hover:text-red-600 dark:group-hover:text-red-400'
                  }`}
                >
                  <span>Open Studio</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5 transform transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
