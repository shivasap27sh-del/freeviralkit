'use client';

import { useState } from 'react';
import { generateChannelNames } from '@/app/actions/channelNames';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Copy,
  CheckCircle2,
  Loader2,
  Sparkles,
  RotateCcw,
  Star,
  X,
  AtSign,
  TrendingUp,
} from 'lucide-react';
import ErrorBanner from '@/components/ErrorBanner';
import { useToast } from '@/components/ToastProvider';
import CreatorPipelineBar from './CreatorPipelineBar';

type ChannelNames = {
  catchy: string[];
  seo: string[];
  brandable: string[];
  shorts: string[];
};

interface ChannelNameGeneratorClientProps {
  niche?: string;
}

const TRENDING_CHIPS = [
  'Gaming Tech',
  'Healthy Recipes',
  'Tokyo Travel Vlog',
  'Personal Finance',
  'Daily AI Automation',
];

const STYLES = [
  { value: 'default', label: 'Balanced & Modern' },
  { value: 'creative', label: 'Creative & Abstract' },
  { value: 'punny', label: 'Clever & Playful' },
  { value: 'corporate', label: 'Professional Authority' },
];

const CATEGORY_META = {
  catchy: { title: 'Modern & High-CTR', badge: 'High Memorability' },
  seo: { title: 'SEO & Search Seed', badge: 'Keyword Weighted' },
  brandable: { title: 'Brandable & Abstract', badge: 'Merch Ready' },
  shorts: { title: 'Fast Shorts Focus', badge: 'Snappy <12 Chars' },
};

export default function ChannelNameGeneratorClient({ niche }: ChannelNameGeneratorClientProps) {
  const [keyword, setKeyword] = useState('');
  const [style, setStyle] = useState('default');
  const [isGenerating, setIsGenerating] = useState(false);
  const [names, setNames] = useState<ChannelNames | null>(null);
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  const [error, setError] = useState<string | null>(null);
  const [savedNames, setSavedNames] = useState<string[]>([]);
  const { showToast } = useToast();

  const handleGenerate = async (overrideKeyword?: string, isRegenerate = false) => {
    const inputVal = (overrideKeyword !== undefined ? overrideKeyword : keyword).trim();
    if (!inputVal) return;
    if (overrideKeyword !== undefined) setKeyword(overrideKeyword);
    setIsGenerating(true);
    const exclude =
      isRegenerate && names
        ? [...names.catchy, ...names.seo, ...names.brandable, ...names.shorts]
        : [];
    setNames(null);
    setError(null);

    const result = await generateChannelNames(inputVal, style, exclude, niche);
    if (result.success && result.names) {
      setNames(result.names as ChannelNames);
    } else {
      setError(result.error || 'Failed to generate channel names');
    }
    setIsGenerating(false);
  };

  const copy = async (text: string, key: string, label?: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedStates((p) => ({ ...p, [key]: true }));
      showToast(label ? `Copied ${label}` : 'Copied to clipboard', 'success');
      setTimeout(() => setCopiedStates((p) => ({ ...p, [key]: false })), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
      showToast('Failed to copy name', 'error');
    }
  };

  const toggleSave = (name: string) => {
    setSavedNames((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
    showToast(
      savedNames.includes(name) ? `Removed "${name}" from favorites` : `Saved "${name}" to favorites`,
      'success'
    );
  };

  const toHandle = (name: string) => {
    return `@${name.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
  };

  return (
    <div className="w-full space-y-6">
      {/* Main Generator Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleGenerate();
        }}
        className="glass-card rounded-3xl p-6 md:p-8 border border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#121216]/90 shadow-2xl backdrop-blur-xl space-y-5 relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <label className="text-sm font-bold text-slate-800 dark:text-slate-200">
            Enter your niche, keywords, or channel topic
          </label>
          <span className="text-xs font-mono font-medium text-slate-600 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-800/80 px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-zinc-700/60 hidden sm:inline-flex">
            15+ Brand Angles • Handle Preview
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 relative flex items-center">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder={
                niche
                  ? `Enter your ${niche} topic or keyword...`
                  : 'e.g., Gaming Tech, Vegan Cooking, Finance Explained, Japanese Travel...'
              }
              className="w-full pl-5 pr-12 py-4 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#09090b] text-slate-900 dark:text-slate-100 placeholder:text-slate-500 text-base md:text-lg focus:ring-2 focus:ring-red-500/40 focus:border-red-500/60 dark:shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)] outline-none transition-all font-sans"
            />
            {keyword.trim() && (
              <button
                type="button"
                onClick={() => setKeyword('')}
                className="absolute right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white bg-slate-200/60 dark:bg-zinc-800 transition-colors cursor-pointer"
                title="Clear input"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full bg-slate-50/80 dark:bg-[#09090b] border border-slate-200 dark:border-white/[0.08] rounded-2xl px-4 py-4 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-red-500/60 text-sm md:text-base cursor-pointer font-medium h-full transition-colors"
            >
              {STYLES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-1">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-600 dark:text-slate-400 mr-1 font-mono">Trending:</span>
            {TRENDING_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleGenerate(chip)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-[#18181f] hover:border-zinc-500 hover:text-red-600 dark:hover:text-red-400 dark:hover:bg-zinc-800 border border-slate-200/60 dark:border-white/[0.06] transition-all font-medium cursor-pointer active:scale-[0.96] flex items-center gap-1"
              >
                <span>{chip}</span>
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={isGenerating || !keyword.trim()}
            className="btn-primary w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm md:text-base flex items-center justify-center gap-2 shrink-0 cursor-pointer shadow-lg active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Generating Brand Names...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> Generate 15+ Names
              </>
            )}
          </button>
        </div>
      </form>

      {/* Error Alert */}
      {error && <ErrorBanner error={error} onClear={() => setError(null)} />}

      {/* Results Deck */}
      <AnimatePresence>
        {names && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <h2 className="font-display text-xl md:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <User className="w-6 h-6 text-red-600 dark:text-red-400" />
                <span>Generated Channel Brand Names</span>
              </h2>
              <button
                type="button"
                onClick={() => handleGenerate(undefined, true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-zinc-900 hover:bg-slate-200 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-800 text-xs font-semibold text-slate-700 dark:text-zinc-300 transition-colors cursor-pointer active:scale-[0.96]"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Regenerate
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(Object.keys(CATEGORY_META) as Array<keyof ChannelNames>).map((catKey) => {
                const list = names[catKey];
                const meta = CATEGORY_META[catKey];
                return (
                  <div
                    key={catKey}
                    className="glass-card rounded-3xl p-6 border border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#121216]/90 shadow-xl flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex justify-between items-center mb-3 border-b dark:border-zinc-800 pb-2.5">
                        <div className="flex items-center gap-2">
                          <h3 className="font-display font-bold text-slate-900 dark:text-white text-base">
                            {meta.title}
                          </h3>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-red-600/10 text-red-600 dark:text-red-400 font-semibold border border-red-600/20">
                            {meta.badge}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => copy(list.join('\n'), `all-${catKey}`, `${meta.title} list`)}
                          className="text-xs text-red-600 dark:text-red-400 hover:underline font-bold cursor-pointer"
                        >
                          {copiedStates[`all-${catKey}`] ? 'Copied' : 'Copy Group'}
                        </button>
                      </div>

                      <div className="space-y-2">
                        {list.map((name, idx) => {
                          const isSaved = savedNames.includes(name);
                          const handle = toHandle(name);
                          return (
                            <div
                              key={idx}
                              className="bg-slate-50 dark:bg-[#09090b] border border-slate-200/80 dark:border-white/[0.06] rounded-xl px-4 py-3 flex items-center justify-between group hover:border-red-500/40 transition-all"
                            >
                              <div className="flex flex-col min-w-0 pr-2">
                                <span className="font-bold text-slate-900 dark:text-zinc-100 text-sm truncate">
                                  {name}
                                </span>
                                <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 flex items-center gap-0.5">
                                  <AtSign className="w-2.5 h-2.5 text-red-500 dark:text-red-400" />
                                  {handle}
                                </span>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => toggleSave(name)}
                                  className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                                  title="Add to saved favorites"
                                >
                                  <Star
                                    className={`w-3.5 h-3.5 ${
                                      isSaved ? 'text-amber-400 fill-amber-400' : 'text-slate-400'
                                    }`}
                                  />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => copy(name, `${catKey}-${idx}`, name)}
                                  className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer text-slate-400 hover:text-slate-800 dark:hover:text-white"
                                  title="Copy name"
                                >
                                  {copiedStates[`${catKey}-${idx}`] ? (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Saved Favorites Section */}
            {savedNames.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-3xl p-6 border border-red-600/20 bg-red-600/5 shadow-xl space-y-4"
              >
                <div className="flex justify-between items-center">
                  <h3 className="font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Star className="w-5 h-5 text-red-500 fill-red-500" />
                    <span>Saved Favorites ({savedNames.length})</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => copy(savedNames.join('\n'), 'saved-names-all', 'saved favorites')}
                    className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                  >
                    {copiedStates['saved-names-all'] ? 'Copied All' : 'Copy All Favorites'}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {savedNames.map((n, idx) => (
                    <div
                      key={idx}
                      className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl px-3.5 py-2 flex items-center gap-2 shadow-xs"
                    >
                      <span className="font-bold text-slate-900 dark:text-zinc-100 text-xs sm:text-sm">
                        {n}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleSave(n)}
                        className="text-slate-400 hover:text-red-500 p-0.5 cursor-pointer"
                        aria-label={`Remove ${n}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Creator Pipeline Bar */}
            <CreatorPipelineBar
              currentStep="ideation"
              currentTool="youtube-channel-name-generator"
              topic={keyword}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
