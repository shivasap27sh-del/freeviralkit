import { aboutValues, aboutTechStack } from '@/data/aboutData';

export function AboutValuesGrid() {
  return (
    <>
      {/* Values Index */}
      <section className="mb-12" aria-labelledby="values-heading">
        <h2 id="values-heading" className="font-display text-2xl font-bold text-slate-950 dark:text-white mb-6">
          What Sets Us Apart
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {aboutValues.map((value) => {
            const Icon = value.icon;
            return (
              <div
                key={value.title}
                className="glass-card rounded-2xl p-6 border border-slate-200 dark:border-white/[0.08]"
              >
                <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white mb-2">{value.title}</h3>
                <p className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed">{value.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Tech Stack */}
      <section className="glass-card rounded-2xl p-8 mb-12 border border-slate-200 dark:border-white/[0.08]" aria-labelledby="tech-heading">
        <div className="mb-6">
          <h2 id="tech-heading" className="font-display text-2xl font-bold text-slate-950 dark:text-white mb-1">
            Built with Modern Web Architecture
          </h2>
          <p className="text-slate-600 dark:text-zinc-400 text-sm">
            Engineered for low-latency generation, reliability, and edge caching.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {aboutTechStack.map((tech) => {
            const Icon = tech.icon;
            return (
              <div
                key={tech.name}
                className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-white/[0.08] text-left"
              >
                <div className="w-8 h-8 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 flex items-center justify-center mb-3">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="font-bold text-sm text-slate-900 dark:text-zinc-100">{tech.name}</div>
                <div className="text-slate-600 dark:text-zinc-400 text-xs mt-0.5">{tech.detail}</div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
