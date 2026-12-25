'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Link2 } from 'lucide-react';
import { nichePresets, geoTiers, type NichePreset, type GeoTier } from '@/data/moneyCalculatorData';
import { buildMoneyShareParams, parseMoneyShareParams } from '@/lib/creator-vault';
import { MoneySliderControls } from './MoneySliderControls';
import { MoneyRevenueCards } from './MoneyRevenueCards';

type ShareStatus = 'idle' | 'copied' | 'error';

export function MoneyCalculatorClient() {
  const [dailyViews, setDailyViews] = useState<number>(50000);
  const [selectedNiche, setSelectedNiche] = useState<NichePreset>(nichePresets[0]); // Finance default
  const [selectedGeo, setSelectedGeo] = useState<GeoTier>(geoTiers[0]); // Tier 1 default
  const [includeSponsorships, setIncludeSponsorships] = useState<boolean>(true);
  const [shareStatus, setShareStatus] = useState<ShareStatus>('idle');
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hydrate validated estimate parameters from URL client-side to keep SSR deterministic.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (!['views', 'niche', 'geo', 'sponsors'].some((key) => params.has(key))) return;
    const parsed = parseMoneyShareParams(params, nichePresets, geoTiers);
    setDailyViews(parsed.views);
    setSelectedNiche(parsed.niche);
    setSelectedGeo(parsed.geo);
    setIncludeSponsorships(parsed.sponsorships);
  }, []);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  const handleCopyShareLink = async () => {
    const query = buildMoneyShareParams({
      views: dailyViews,
      nicheId: selectedNiche.id,
      geoId: selectedGeo.id,
      sponsorships: includeSponsorships,
    });
    const sharePath = `/youtube-money-calculator?${query}`;

    try {
      window.history.replaceState(null, '', sharePath);
    } catch {
      // Ignore history API restrictions in embedded sandboxes.
    }

    try {
      await navigator.clipboard.writeText(`${window.location.origin}${sharePath}`);
      setShareStatus('copied');
    } catch {
      setShareStatus('error');
    }

    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => setShareStatus('idle'), 2500);
  };

  const effectiveRpm = selectedNiche.avgRpm * selectedGeo.multiplier;

  return (
    <div className="w-full space-y-8">
      {/* Dynamic Interactive Sliders */}
      <MoneySliderControls
        dailyViews={dailyViews}
        onViewsChange={setDailyViews}
        selectedNiche={selectedNiche}
        onNicheChange={setSelectedNiche}
        selectedGeo={selectedGeo}
        onGeoChange={setSelectedGeo}
        includeSponsorships={includeSponsorships}
        onSponsorshipToggle={setIncludeSponsorships}
      />

      {/* Real-Time Estimated Revenue Cards */}
      <MoneyRevenueCards
        dailyViews={dailyViews}
        effectiveRpm={effectiveRpm}
        includeSponsorships={includeSponsorships}
      />

      {/* Shareable Permalink Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 px-5 py-4 shadow-sm">
        <p className="text-xs font-medium text-slate-600 dark:text-zinc-400">
          Share this exact projection on Reddit, Discord, or inside your YouTube descriptions.
        </p>
        <button
          type="button"
          onClick={handleCopyShareLink}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 min-h-[42px] text-xs font-bold border transition-all cursor-pointer shrink-0 active:scale-[0.98] ${
            shareStatus === 'copied'
              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
              : shareStatus === 'error'
              ? 'bg-amber-500/10 border-amber-500/40 text-amber-700 dark:text-amber-300'
              : 'bg-slate-100 dark:bg-zinc-950 hover:bg-slate-200 dark:hover:bg-zinc-800 border-slate-200 dark:border-zinc-700 text-slate-800 dark:text-zinc-100 hover:border-red-500/40'
          }`}
        >
          {shareStatus === 'copied' ? (
            <>
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>Copied Shareable Link</span>
            </>
          ) : shareStatus === 'error' ? (
            <>
              <Link2 className="w-3.5 h-3.5 shrink-0" />
              <span>URL Updated (Copy Address Bar)</span>
            </>
          ) : (
            <>
              <Link2 className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" />
              <span>Copy Shareable Estimate Link</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
