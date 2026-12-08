import { BookOpen } from 'lucide-react';

export function GearBuyersGuide() {
  return (
    <section className="glass-card rounded-2xl p-8 md:p-10 mb-12 border border-slate-200 dark:border-white/[0.08]" aria-labelledby="buyers-guide-heading">
      <div className="flex items-center gap-3 mb-6">
        <BookOpen className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" aria-hidden="true" />
        <h2 id="buyers-guide-heading" className="font-display text-2xl font-bold text-slate-950 dark:text-white">
          How to Choose Your Creator Gear (Buyer&apos;s Guide)
        </h2>
      </div>
      <div className="space-y-4 text-slate-600 dark:text-zinc-300 leading-relaxed text-sm sm:text-base max-w-[65ch]">
        <p>
          Building a YouTube studio can be overwhelming, but understanding the <strong>hierarchy of production value</strong> saves thousands of dollars. Prioritize upgrades that preserve viewer retention.
        </p>
        <p>
          <strong className="text-slate-900 dark:text-white">1. Audio is King:</strong> Viewers watch a 720p video with clean audio, yet click away from 4K footage with room echo. Invest in a dynamic or condenser microphone before upgrading lenses.
        </p>
        <p>
          <strong className="text-slate-900 dark:text-white">2. Lighting Beats Sensors:</strong> A $1,000 camera in flat lighting looks worse than a $300 camera with a soft key light. Three-point lighting creates separation and reduces sensor noise.
        </p>
        <p>
          <strong className="text-slate-900 dark:text-white">3. Avoid the Resolution Trap:</strong> Focus on cameras with dependable continuous eye autofocus rather than chasing 8K specs so takes remain sharp.
        </p>
      </div>
    </section>
  );
}
