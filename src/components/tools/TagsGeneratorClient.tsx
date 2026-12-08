'use client';

import { useState } from 'react';
import { generateTagsOnly } from '@/app/actions/tags';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Tag,
  Copy,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Sparkles,
  X,
  Zap,
  Info,
} from 'lucide-react';
import ErrorBanner from '@/components/ErrorBanner';
import { useToast } from '@/components/ToastProvider';
import CreatorPipelineBar from './CreatorPipelineBar';

interface TagsGeneratorClientProps {
  niche?: string;
  initialTopic?: string;
}

const TRENDING_CHIPS = [
  'Minecraft 100 Days Hardcore',
  'AI Coding Assistants 2026',
  'Best Budget Travel Japan',
  '10-Minute Meal Prep',
  'GTA 6 Gameplay Trailer',
  'High Dividend ETF Investing',
];

export default function TagsGeneratorClient({ niche, initialTopic }: TagsGeneratorClientProps) {
  const [topic, setTopic] = useState(initialTopic || '');
  const [isGenerating, setIsGenerating] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const handleGenerate = async (overrideTopic?: string, isRegenerate = false) => {
    const inputVal = (overrideTopic !== undefined ? overrideTopic : topic).trim();
    if (!inputVal) return;
    if (overrideTopic !== undefined) setTopic(overrideTopic);
    setIsGenerating(true);
    const exclude = isRegenerate ? tags : [];
    setTags([]);
    setError(null);

    const result = await generateTagsOnly(inputVal, exclude, niche);
    if (result.success && result.tags && result.tags.length > 0) {
      setTags(result.tags);
    } else {
      setError(result.error || 'Failed to generate YouTube tags');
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
      showToast('Failed to copy tags', 'error');
    }
  };

  const studioTotalChars = tags.join(',').length;

  const removeTag = (indexToRemove: number) => {
    setTags((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  return (
    <div className="w-full space-y-6">
      {/* Main Generator Input Card */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleGenerate();
        }}
        className="glass-card rounded-3xl p-6 md:p-8 border border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#121216]/90 shadow-2xl backdrop-blur-xl space-y-5 relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <label className="text-sm font-bold text-slate-800 dark:text-slate-200">
            Enter your video topic or primary keyword
          </label>
          <span className="text-xs font-mono font-medium text-slate-600 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-800/80 px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-zinc-700/60 hidden sm:inline-flex">
            500 Chars Studio Quota • Comma Delimited
          </span>
        </div>

        <div className="relative flex items-center">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={
              niche
                ? `Enter your ${niche} video topic or keyword...`
                : 'e.g., Minecraft 100 Days Survival, AI Agents 2026, How to Learn Python...'
            }
            className="w-full pl-5 pr-12 py-4 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#09090b] text-slate-900 dark:text-slate-100 placeholder:text-slate-500 text-base md:text-lg focus:ring-2 focus:ring-red-500/40 focus:border-red-500/60 dark:shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)] outline-none transition-all font-sans"
          />
          {topic.trim() && (
            <button
              type="button"
              onClick={() => setTopic('')}
              className="absolute right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white bg-slate-200/60 dark:bg-zinc-800 transition-colors cursor-pointer"
              title="Clear input"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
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
            disabled={isGenerating || !topic.trim()}
            className="btn-primary w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm md:text-base flex items-center justify-center gap-2 shrink-0 cursor-pointer shadow-lg active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Generating 20+ Tags...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> Generate Studio Tags
              </>
            )}
          </button>
        </div>
      </form>

      {/* Error Alert */}
      {error && <ErrorBanner error={error} onClear={() => setError(null)} />}

      {/* Results Workspace */}
      <AnimatePresence>
        {tags.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* Top Toolbar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Tag className="w-5 h-5 text-red-600 dark:text-red-400" />
                  <span>YouTube Studio Tag Package</span>
                </h2>
                <button
                  type="button"
                  onClick={() => handleGenerate(undefined, true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-zinc-900 hover:bg-slate-200 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-800 text-xs font-semibold text-slate-700 dark:text-zinc-300 transition-colors cursor-pointer active:scale-[0.96]"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Regenerate
                </button>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => copy(tags.join(','), 'all-tags-comma', 'Studio tags (comma format)')}
                  aria-label="Copy all tags comma separated"
                  className="copy-btn cursor-pointer px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 bg-red-600/10 text-red-600 dark:text-red-400 border border-red-600/30 hover:bg-red-600/20 transition-all active:scale-[0.96]"
                >
                  {copiedStates['all-tags-comma'] ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Copied Studio Format
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" /> Copy Studio Format (,)
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => copy(tags.join(', '), 'all-tags-spaced', 'tags with spaces')}
                  aria-label="Copy all tags with spaces"
                  className="copy-btn cursor-pointer px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-800 hover:border-red-500/30 transition-all active:scale-[0.96]"
                >
                  {copiedStates['all-tags-spaced'] ? 'Copied Spaced' : 'Copy With Spaces'}
                </button>
              </div>
            </div>

            {/* Studio Tag Box Simulator */}
            <div className="glass-card rounded-3xl p-6 border border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#121216]/90 shadow-xl space-y-5">
              {/* Character Limit Gauge */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-medium text-slate-600 dark:text-zinc-400">
                    YouTube Studio Character Budget (500 Hard Cap)
                  </span>
                  <span
                    className={`font-bold px-2 py-0.5 rounded-md tabular-nums ${
                      studioTotalChars <= 420
                        ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
                        : studioTotalChars <= 500
                        ? 'text-amber-600 dark:text-amber-400 bg-amber-500/10'
                        : 'text-red-600 dark:text-red-400 bg-red-500/10'
                    }`}
                  >
                    {studioTotalChars} / 500 chars {studioTotalChars <= 500 ? `(${500 - studioTotalChars} remaining)` : '(Exceeds Limit)'}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 dark:bg-zinc-800/80 rounded-full overflow-hidden border border-slate-200/50 dark:border-zinc-700/50">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      studioTotalChars <= 420
                        ? 'bg-emerald-500'
                        : studioTotalChars <= 500
                        ? 'bg-amber-500'
                        : 'bg-red-600'
                    }`}
                    style={{ width: `${Math.min((studioTotalChars / 500) * 100, 100)}%` }}
                  />
                </div>
              </div>

              {/* Tags Grid / Chips */}
              <div className="flex flex-wrap gap-2 pt-2">
                {tags.map((tag, idx) => (
                  <motion.div
                    key={`${tag}-${idx}`}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.02 }}
                    className={`group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all select-none ${
                      idx === 0
                        ? 'bg-red-600/10 border-red-600/30 text-red-700 dark:text-red-300 shadow-xs'
                        : 'bg-slate-100/90 dark:bg-[#1a1a22] border-slate-200 dark:border-white/[0.06] text-slate-700 dark:text-zinc-300 hover:border-red-500/30'
                    }`}
                  >
                    {idx === 0 && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-red-600/20 text-red-700 dark:text-red-300 font-bold uppercase">
                        Primary Seed
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => copy(tag, `tag-${idx}`, tag)}
                      className="cursor-pointer hover:underline flex items-center gap-1"
                      title="Click to copy single tag"
                    >
                      {copiedStates[`tag-${idx}`] ? (
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">Copied</span>
                      ) : (
                        <span>{tag}</span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeTag(idx)}
                      className="ml-1 text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors cursor-pointer p-0.5 rounded-full"
                      title="Remove tag"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </motion.div>
                ))}
              </div>

              {/* YouTube Studio Copy Paste Box Indicator */}
              <div className="bg-[#0b0b0e] border border-white/[0.06] rounded-2xl p-4 text-xs font-mono text-zinc-400 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-zinc-500 font-bold uppercase tracking-wider">
                  <span className="flex items-center gap-1">
                    <Info className="w-3.5 h-3.5 text-red-400" />
                    YouTube Studio Direct Paste Preview
                  </span>
                  <span>{tags.length} Tags Generated</span>
                </div>
                <div className="p-3 bg-black/60 rounded-xl border border-white/[0.04] text-zinc-300 overflow-x-auto whitespace-pre-wrap select-all font-sans text-xs leading-relaxed">
                  {tags.join(', ')}
                </div>
              </div>
            </div>

            {/* Publishing Workflow Pipeline */}
            <CreatorPipelineBar
              currentStep="metadata"
              currentTool="youtube-tags-generator"
              topic={topic}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
