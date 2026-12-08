'use client';

import { Calendar, TrendingUp, Sparkles } from 'lucide-react';

interface MoneyRevenueCardsProps {
  dailyViews: number;
  effectiveRpm: number;
  includeSponsorships: boolean;
}

export function MoneyRevenueCards({
  dailyViews,
  effectiveRpm,
  includeSponsorships,
}: MoneyRevenueCardsProps) {
  const sponsorshipMultiplier = includeSponsorships ? 1.7 : 1.0;

  const dailyEarnings = ((dailyViews / 1000) * effectiveRpm) * sponsorshipMultiplier;
  const monthlyEarnings = dailyEarnings * 30.4;
  const annualEarnings = dailyEarnings * 365;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: val > 1000 ? 0 : 2,
    }).format(val);
  };

  return (
    <div className="space-y-4">
      {/* 3 Large Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Daily Card */}
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-slate-500 dark:text-zinc-400">
              Daily Projected
            </span>
            <Calendar className="w-4 h-4 text-red-600 dark:text-red-400" />
          </div>
          <div className="font-mono text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white my-2">
            {formatCurrency(dailyEarnings)}
          </div>
          <div className="text-xs text-slate-500 dark:text-zinc-400">
            Based on {dailyViews.toLocaleString('en-US')} views/day
          </div>
        </div>

        {/* Monthly Card */}
        <div className="rounded-2xl border border-red-200 dark:border-red-500/35 bg-red-50/50 dark:bg-red-950/15 p-6 text-slate-900 dark:text-white shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-red-600 dark:text-red-400">
              Monthly Earnings
            </span>
            <TrendingUp className="w-4 h-4 text-red-600 dark:text-red-400" />
          </div>
          <div className="font-mono text-3xl sm:text-4xl font-black text-slate-900 dark:text-white my-2">
            {formatCurrency(monthlyEarnings)}
          </div>
          <div className="text-xs text-slate-600 dark:text-zinc-300">
            ~{Math.round(dailyViews * 30.4).toLocaleString('en-US')} views / month
          </div>
        </div>

        {/* Annual Card */}
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-slate-500 dark:text-zinc-400">
              Annual Run-Rate
            </span>
            <Sparkles className="w-4 h-4 text-amber-500" />
          </div>
          <div className="font-mono text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white my-2">
            {formatCurrency(annualEarnings)}
          </div>
          <div className="text-xs text-slate-500 dark:text-zinc-400">
            ~{Math.round(dailyViews * 365).toLocaleString('en-US')} views / year
          </div>
        </div>
      </div>

      {/* Breakdown Notice */}
      <div className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 text-xs font-medium text-slate-600 dark:text-zinc-300 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 font-mono font-semibold border border-red-200 dark:border-red-500/30 text-[11px] uppercase tracking-wider">
            RPM Rate
          </span>
          <span>Calculated at <strong>${effectiveRpm.toFixed(2)} RPM</strong> (Net Take-Home per 1,000 views)</span>
        </div>
        {includeSponsorships && (
          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
            Includes +70% brand deals &amp; affiliate earnings
          </span>
        )}
      </div>
    </div>
  );
}
