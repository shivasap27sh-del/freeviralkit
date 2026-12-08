import Link from 'next/link';
import { GitFork, ExternalLink, Mail, ArrowRight } from 'lucide-react';

export function AboutFounderCard() {
  return (
    <section className="glass-card rounded-2xl p-8 md:p-10 mb-12" aria-labelledby="creator-heading">
      <h2 id="creator-heading" className="font-display text-2xl font-bold text-slate-950 dark:text-white mb-6">
        Meet the Creator
      </h2>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        <div className="shrink-0 flex flex-col items-center gap-3">
          <div
            className="w-24 h-24 rounded-2xl bg-slate-950 dark:bg-red-600 flex items-center justify-center text-white font-display text-4xl font-black border border-slate-800 dark:border-red-500/30 shadow-lg"
            aria-label="Shiva Srivastava avatar"
          >
            S
          </div>
          <div className="flex gap-2">
            <a
              href="https://github.com/shivasap27sh-del"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:border-red-500/30 transition-colors"
              aria-label="Shiva's GitHub profile"
              title="GitHub"
            >
              <GitFork className="w-4 h-4" />
            </a>
            <a
              href="https://www.linkedin.com/in/shiva-srivastava"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:border-red-500/30 transition-colors"
              aria-label="Shiva's LinkedIn profile"
              title="LinkedIn"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
            <Link
              href="/contact"
              className="p-2 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:border-red-500/30 transition-colors"
              aria-label="Contact Shiva"
              title="Contact"
            >
              <Mail className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="space-y-4 text-slate-600 dark:text-zinc-400 text-sm leading-relaxed">
          <div>
            <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white mb-1">
              Shiva Srivastava
            </h3>
            <p className="text-red-600 dark:text-red-400 font-medium text-xs font-mono">
              Founder &amp; Lead Engineer, FreeViralKit · CS Graduate, Sharda University
            </p>
          </div>

          <p>
            Hi, I&apos;m Shiva, a software engineer and full-stack developer based in Greater Noida, India. I hold a degree in Computer Science and Engineering from Sharda University, specializing in modern web architectures and AI application engineering.
          </p>
          <p>
            I built FreeViralKit from the ground up because too many creators get locked behind monthly subscription paywalls for essential metadata workflows. FreeViralKit brings high-CTR title frameworks, Studio character gauges, and structured descriptions into one fast, open utility.
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            {[
              'Full-Stack Developer',
              'Next.js & React',
              'YouTube Algorithm Research',
              'AI/LLM Engineering',
              'Greater Noida, India',
            ].map((chip) => (
              <span
                key={chip}
                className="px-3 py-1 rounded-md text-xs font-mono font-medium bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-white/[0.08]"
              >
                {chip}
              </span>
            ))}
          </div>

          <div className="pt-2">
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 dark:text-red-400 hover:underline"
            >
              Get in touch with Shiva <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
