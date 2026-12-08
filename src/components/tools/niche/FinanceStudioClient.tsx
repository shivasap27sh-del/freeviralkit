'use client';

import { useState, useRef } from 'react';
import { generateTitles } from '@/app/actions/titles';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wand2,
  Copy,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Smartphone,
  Sun,
  Moon,
  Upload,
  Sparkles,
  Eye,
  Check,
  TrendingUp,
  DollarSign,
  PieChart,
  AlertOctagon,
  X,
} from 'lucide-react';
import ErrorBanner from '@/components/ErrorBanner';

const FINANCE_MODES = [
  { id: 'dividends', label: 'High-RPM Dividends ($35+ CPM)', prompt: 'How I Built a $10,000/Month Dividend Portfolio (The Math)', overlay: '$10,000/MO' },
  { id: 'market', label: 'Fed Rate Cuts & Market Shifts', prompt: 'What the 2026 Fed Rate Cut Means for Your Cash & Portfolio', overlay: 'MARKET SHIFT' },
  { id: 'traps', label: 'Middle-Class Wealth Traps', prompt: 'The 5 Subtle Money Traps Keeping the Middle Class Broke', overlay: 'STOP BUYING' },
  { id: 'compounding', label: '$1,000 Compounding Blueprint', prompt: 'How to Invest $1,000 in 2026 (The Step-by-Step Math)', overlay: 'THE MATH' },
];

export default function FinanceStudioClient() {
  const [topic, setTopic] = useState('');
  const [activeMode, setActiveMode] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [titles, setTitles] = useState<string[]>([
    'How to Invest $1,000 in 2026 (The Compound Interest Math)',
    'The 5 Money Traps Keeping the Middle Class Broke in 2026',
    'How I Built a $10,000/Month Dividend Portfolio (The Exact Stocks)',
    'What the 2026 Fed Rate Cut Means for Your Cash and Stocks',
    'Why High Earners Still Live Paycheck to Paycheck (And the Fix)',
  ]);
  const [selectedTitle, setSelectedTitle] = useState(titles[0] || '');
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  const [error, setError] = useState<string | null>(null);
  const [feedTheme, setFeedTheme] = useState<'dark' | 'light'>('dark');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerate = async (isRegenerate = false) => {
    if (!topic.trim()) return;
    setIsGenerating(true);
    setError(null);
    const excludeTitles = isRegenerate ? titles : [];

    const result = await generateTitles(topic, excludeTitles, 'finance');
    if (result.success && result.titles) {
      setTitles(result.titles);
      setSelectedTitle(result.titles[0] || '');
    } else {
      setError(result.error || 'Failed to generate finance titles');
    }
    setIsGenerating(false);
  };

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedStates((prev) => ({ ...prev, [key]: true }));
      setTimeout(() => setCopiedStates((prev) => ({ ...prev, [key]: false })), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => setUploadedImage(event.target?.result as string);
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const currentOverlay = FINANCE_MODES.find((m) => m.id === activeMode)?.overlay || 'THE MATH';
  const charLength = selectedTitle.length;
  const isMobileSafe = charLength >= 45 && charLength <= 65;

  return (
    <div className="w-full max-w-5xl mx-auto space-y-10">
      {/* 1. Finance Cockpit & Form */}
      <section className="glass-card rounded-3xl p-6 md:p-8 border border-slate-200/80 dark:border-white/[0.08] shadow-2xl relative overflow-hidden">

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleGenerate(false);
          }}
          className="space-y-5 relative z-10"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <label htmlFor="finance-topic" className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-red-600 dark:text-red-400" />
              Enter Finance Topic, Asset, or Strategy:
            </label>
            <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20">
              $15 - $50+ RPM Engine Active
            </span>
          </div>

          <div className="relative">
            <input
              id="finance-topic"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Dividend growth portfolio for beginners in 2026..."
              className="w-full px-5 py-4 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500/60 text-base md:text-lg transition-all shadow-inner"
              maxLength={250}
            />
          </div>

          {/* High-RPM Mode Selector Pills */}
          <div className="space-y-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono uppercase tracking-wider font-semibold block">
              High-RPM Financial Archetypes:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {FINANCE_MODES.map((mode) => {
                const isActive = activeMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => {
                      setActiveMode(mode.id);
                      setTopic(mode.prompt);
                    }}
                    className={`px-3 py-2.5 rounded-xl text-xs font-semibold text-left transition-all border cursor-pointer ${
                      isActive
                        ? 'bg-red-600/10 border-red-500 text-red-600 dark:text-red-400 ring-1 ring-red-500/30 shadow-sm font-bold'
                        : 'bg-slate-100 dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-zinc-700'
                    }`}
                  >
                    {mode.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Generate Button */}
          <button
            type="submit"
            disabled={!topic.trim() || isGenerating}
            className="w-full btn-primary py-4 rounded-2xl font-extrabold text-base md:text-lg text-white shadow-lg shadow-red-600/20 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.99] disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Calculating High-RPM Financial Titles...
              </>
            ) : (
              <>
                <Wand2 className="w-5 h-5" />
                Generate High-RPM Finance Titles
              </>
            )}
          </button>
        </form>
      </section>

      {/* Error Banner */}
      <ErrorBanner error={error} onClear={() => setError(null)} onRetry={() => handleGenerate(false)} />

      {/* 2. LIVE FINANCIAL YOUTUBE FEED SIMULATOR */}
      <section className="glass-card rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl relative">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold text-red-600 dark:text-red-400 bg-red-600/10 border border-red-600/20 mb-2 uppercase font-mono">
              <Smartphone className="w-3.5 h-3.5" /> Live Finance Feed Simulator
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Real-Time Mobile Search &amp; Suggested Preview
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Click any generated title below to preview it live in the mobile feed simulator.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 cursor-pointer shadow-sm"
            >
              <Upload className="w-3.5 h-3.5" />
              {uploadedImage ? 'Change Image' : 'Upload Thumbnail'}
            </button>

            {uploadedImage && (
              <button
                type="button"
                onClick={() => setUploadedImage(null)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-500 dark:text-red-400 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> Remove Image
              </button>
            )}

            <div className="inline-flex rounded-xl p-1 bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 shadow-inner">
              <button
                type="button"
                onClick={() => setFeedTheme('light')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  feedTheme === 'light' ? 'bg-white text-slate-900 shadow-md font-extrabold' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Sun className="w-3.5 h-3.5 text-amber-500 inline mr-1" /> Light
              </button>
              <button
                type="button"
                onClick={() => setFeedTheme('dark')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  feedTheme === 'dark' ? 'bg-slate-950 text-white shadow-md font-extrabold' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Moon className="w-3.5 h-3.5 text-slate-400 inline mr-1" /> Dark
              </button>
            </div>
          </div>
        </div>

        {/* Simulated Phone Chassis */}
        <div
          className={`max-w-md mx-auto rounded-[2.5rem] p-4 md:p-5 border-4 shadow-2xl transition-all duration-300 ${
            feedTheme === 'dark'
              ? 'bg-[#0f0f0f] border-slate-800 text-white shadow-black/40'
              : 'bg-[#f4f5f8] border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-50 shadow-slate-400/30'
          }`}
        >
          {/* Phone Top Header */}
          <div className={`flex items-center justify-between text-[11px] font-mono mb-3 px-2 font-black ${feedTheme === 'dark' ? 'text-slate-400' : 'text-slate-800'}`}>
            <span>9:41</span>
            <div className={`w-16 h-3 rounded-full mx-auto ${feedTheme === 'dark' ? 'bg-slate-700/60' : 'bg-slate-300'}`} />
            <span>5G</span>
          </div>

          {/* YouTube Video Card */}
          <div className={`rounded-2xl overflow-hidden border transition-all duration-200 ${feedTheme === 'dark' ? 'bg-[#181818] border-slate-800 text-white' : 'bg-white border-slate-300 text-slate-900 shadow-md'}`}>
            {/* 16:9 Finance Thumbnail */}
            <div className="relative aspect-video w-full bg-slate-800 overflow-hidden flex items-center justify-center group">
              {uploadedImage ? (
                <div className="relative w-full h-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={uploadedImage} alt="Finance Thumbnail" className="w-full h-full object-cover" />
                  
                  {/* Floating Remove Button On Image */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setUploadedImage(null);
                    }}
                    className="absolute top-2 right-2 z-20 p-1.5 rounded-full bg-black/80 hover:bg-red-600 text-white transition-colors cursor-pointer shadow-lg"
                    title="Remove Image"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>

                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end justify-center p-3">
                    <h4 className="text-base md:text-xl font-black text-white tracking-wider drop-shadow-xl font-display uppercase px-3 py-1 rounded-lg bg-black/60 border border-red-500/40">
                      {currentOverlay}
                    </h4>
                  </div>
                </div>
              ) : (
                <div className="w-full h-full bg-gradient-to-tr from-zinc-900 via-emerald-950/50 to-zinc-950 flex flex-col items-center justify-center p-4 text-center">
                  <span className="text-[10px] text-emerald-400/90 font-mono uppercase tracking-widest mb-1 font-bold">
                    Finance Thumbnail Mockup
                  </span>
                  <h4 className="text-2xl md:text-3xl font-black text-white tracking-wider drop-shadow-xl font-display uppercase px-4 py-2 rounded-xl bg-black/60 border border-emerald-500/40 shadow-lg">
                    {currentOverlay}
                  </h4>
                </div>
              )}
              <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-black/85 text-white">
                14:12
              </span>
            </div>

            {/* Video Meta */}
            <div className="p-3.5 flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-red-600 flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-md">
                $K
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-bold leading-snug line-clamp-2 ${feedTheme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                  {selectedTitle}
                </p>
                <p className={`text-xs mt-1 font-medium ${feedTheme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                  Wealth Blueprint • 312K views • 3 days ago
                </p>
              </div>
            </div>
          </div>

          {/* High-Contrast Length & RPM Meter */}
          <div className={`mt-4 pt-3 border-t flex items-center justify-between text-xs font-mono ${feedTheme === 'dark' ? 'border-slate-800 text-slate-300' : 'border-slate-300 text-slate-900 font-bold'}`}>
            <span>
              Length:{' '}
              <span className={`px-1.5 py-0.5 rounded font-black tabular-nums ${feedTheme === 'dark' ? 'text-white bg-slate-800' : 'text-slate-950 bg-slate-200 border border-slate-300'}`}>
                {charLength} / 65
              </span>{' '}
              chars
            </span>
            <span className={`px-2.5 py-0.5 rounded-md font-bold text-[10px] ${
              isMobileSafe
                ? feedTheme === 'dark'
                  ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/30'
                  : 'text-emerald-950 bg-emerald-100 border border-emerald-300'
                : feedTheme === 'dark'
                ? 'text-amber-400 bg-amber-500/10 border border-amber-500/30'
                : 'text-amber-950 bg-amber-100 border border-amber-300'
            }`}>
              {isMobileSafe ? 'Mobile Safe • $25-$50 RPM' : 'May Truncate'}
            </span>
          </div>
        </div>
      </section>

      {/* 3. Generated Titles Interactive Deck */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-red-600 dark:text-red-400" />
            Generated High-RPM Titles
          </h3>
          <button
            type="button"
            onClick={() => handleGenerate(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Regenerate
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {titles.map((t, idx) => {
            const isSelected = selectedTitle === t;
            return (
              <div
                key={idx}
                onClick={() => setSelectedTitle(t)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                  isSelected
                    ? 'border-red-500 bg-red-600/5 shadow-lg shadow-red-950/15 ring-1 ring-red-500/40'
                    : 'glass-card border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="w-6 h-6 rounded-lg bg-red-600/15 text-red-600 dark:text-red-400 font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <p className="font-display text-sm md:text-base font-bold text-slate-900 dark:text-white truncate">
                    {t}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400 hidden sm:inline tabular-nums">
                    {t.length} chars
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      copyText(t, `title-${idx}`);
                    }}
                    className="p-2 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-600/15 transition-colors cursor-pointer"
                    aria-label={`Copy title ${idx + 1}`}
                  >
                    {copiedStates[`title-${idx}`] ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
