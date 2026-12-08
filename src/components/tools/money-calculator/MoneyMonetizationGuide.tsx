import { Check, CheckCircle2, Percent, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export function MoneyMonetizationGuide() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Checklist */}
        <div className="glass-card rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 p-6 md:p-8 shadow-xl space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-red-600 dark:text-red-400 uppercase tracking-wider">
            <CheckCircle2 className="w-3.5 h-3.5" /> 2026 YPP Thresholds
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
            How to Qualify for Monetization
          </h3>
          <ul className="space-y-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              <span><strong>Path A (Long-Form):</strong> 1,000 Subscribers + 4,000 Valid Watch Hours in the last 365 days</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              <span><strong>Path B (Shorts):</strong> 1,000 Subscribers + 10 Million Public Shorts Views in the last 90 days</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              <span>Enabled 2-Step Verification &amp; zero active Community Guideline strikes</span>
            </li>
          </ul>
        </div>

        {/* CPM vs RPM Formula */}
        <div className="glass-card rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 p-6 md:p-8 shadow-xl space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider">
            <Percent className="w-3.5 h-3.5 text-red-600 dark:text-red-400" /> Revenue Formula
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
            CPM vs. RPM Explained
          </h3>
          <div className="space-y-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <p>
              <strong>CPM (Cost Per Mille):</strong> The gross price advertisers pay per 1,000 impressions before YouTube takes its 45% platform fee.
            </p>
            <p>
              <strong>RPM (Revenue Per Mille):</strong> The actual net money deposited into your account per 1,000 views (RPM = 55% of Ad Revenue + Memberships + Super Chats).
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm">
        <span className="text-slate-600 dark:text-slate-300">
          Want real 2026 income data across 12 creator niches?
        </span>
        <Link
          href="/blog/youtube-rpm-monetization-guide-2026"
          className="inline-flex items-center gap-1.5 font-bold text-red-600 dark:text-red-400 hover:underline shrink-0"
        >
          Read the 2026 YouTube RPM Guide <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
