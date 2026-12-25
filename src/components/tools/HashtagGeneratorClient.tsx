'use client';

import { useState } from 'react';
import { generateHashtagsOnly } from '@/app/actions/hashtags';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Hash,
  Copy,
  CheckCircle2,
  Loader2,
  Sparkles,
  RotateCcw,
  X,
  Smartphone,
  Check,
  TrendingUp,
} from 'lucide-react';
import ErrorBanner from '@/components/ErrorBanner';
import { useToast } from '@/components/ToastProvider';
import CreatorPipelineBar from './CreatorPipelineBar';
import UrlTopicSync from './UrlTopicSync';

interface HashtagGeneratorClientProps {
  niche?: string;
  initialTopic?: string;
}

const TRENDING_CHIPS = [
  'Viral Shorts Strategy',
  'Minecraft Hardcore Tips',
  'Tech Reviews Guide',
  'Travel Vlog Japan',
  'Personal Finance Growth',
  'Fitness & Gym Motivation',
];

export default function HashtagGeneratorClient({ niche, initialTopic }: HashtagGeneratorClientProps) {
  const [topic, setTopic] = useState(initialTopic || '');
  const [isGenerating, setIsGenerating] = useState(false);
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const handleGenerate = async (overrideTopic?: string, isRegenerate = false) => {
    const inputVal = (overrideTopic !== undefined ? overrideTopic : topic).trim();
    if (!inputVal) return;
    if (overrideTopic !== undefined) setTopic(overrideTopic);
    setIsGenerating(true);
    const exclude = isRegenerate ? hashtags : [];
    setHashtags([]);
    setError(null);

    const result = await generateHashtagsOnly(inputVal, exclude, niche);
    if (result.success && result.hashtags && result.hashtags.length > 0) {
      setHashtags(result.hashtags);
    } else {
      setError(result.error || 'Failed to generate hashtags');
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
      showToast('Failed to copy hashtags', 'error');
    }
  };

  const topThree = hashtags.slice(0, 3);
  const formattedTopThree = topThree.map((h) => (h.startsWith('#') ? h : `#${h}`)).join(' ');

  return (
    <div className="w-full space-y-6">
      <UrlTopicSync onTopic={setTopic} />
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
            Enter your video topic or core keyword
          </label>
          <span className="text-xs font-mono font-medium text-slate-600 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-800/80 px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-zinc-700/60 hidden sm:inline-flex">
            Top 3 Above-Title Rule • 15+ Niche Tags
          </span>
        </div>

        <div className="relative flex items-center">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={
              niche
                ? `Enter your ${niche} video topic or hashtag theme...`
                : 'e.g., Minecraft 100 Days Survival, AI Coding Guide, Tokyo Food Tour...'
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
                <Loader2 className="w-4 h-4 animate-spin" /> Analyzing Feeds...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> Generate Hashtags
              </>
            )}
          </button>
        </div>
      </form>

      {/* Error Alert */}
      {error && <ErrorBanner error={error} onClear={() => setError(null)} />}

      {/* Results Workspace */}
      <AnimatePresence>
        {hashtags.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* Top Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Hash className="w-5 h-5 text-red-600 dark:text-red-400" />
                  <span>Ranked YouTube Hashtags</span>
                </h2>
                <button
                  type="button"
                  onClick={() => handleGenerate(undefined, true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-zinc-900 hover:bg-slate-200 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-800 text-xs font-semibold text-slate-700 dark:text-zinc-300 transition-colors cursor-pointer active:scale-[0.96]"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Regenerate
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copy(formattedTopThree, 'top-3', 'Top 3 hashtags')}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-red-600/10 text-red-600 dark:text-red-400 border border-red-600/30 hover:bg-red-600/20 transition-all cursor-pointer active:scale-[0.96]"
                >
                  {copiedStates['top-3'] ? 'Copied Top 3' : 'Copy Top 3'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    copy(
                      hashtags.map((h) => (h.startsWith('#') ? h : `#${h}`)).join(' '),
                      'all-ht',
                      'all hashtags'
                    )
                  }
                  className="copy-btn cursor-pointer px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 bg-slate-100 dark:bg-zinc-900 text-slate-800 dark:text-zinc-200 border border-slate-200 dark:border-zinc-800 hover:border-red-500/40 transition-all active:scale-[0.96]"
                >
                  {copiedStates['all-ht'] ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Copied All
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy All
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Hashtag Cards */}
              <div className="lg:col-span-7 space-y-4">
                <div className="glass-card rounded-3xl p-6 border border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#121216]/90 shadow-xl space-y-5">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400 font-mono border-b dark:border-zinc-800 pb-3">
                    <span className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-zinc-300">
                      <TrendingUp className="w-4 h-4 text-red-600 dark:text-red-400" />
                      Ranked by Search Volume
                    </span>
                    <span>{hashtags.length} hashtags generated</span>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    {hashtags.map((ht, idx) => {
                      const tagText = ht.startsWith('#') ? ht : `#${ht}`;
                      const isTopThree = idx < 3;
                      return (
                        <motion.button
                          key={idx}
                          initial={{ opacity: 0, scale: 0.85 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: idx * 0.03 }}
                          type="button"
                          onClick={() => copy(tagText, `ht-${idx}`, tagText)}
                          className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center gap-1.5 active:scale-[0.96] ${
                            isTopThree
                              ? 'bg-red-600/10 border border-red-600/30 text-red-700 dark:text-red-300 shadow-sm'
                              : 'bg-slate-100 dark:bg-[#181820] border border-slate-200 dark:border-white/[0.06] text-slate-700 dark:text-zinc-300 hover:border-red-500/30'
                          }`}
                        >
                          {copiedStates[`ht-${idx}`] ? (
                            <span className="text-emerald-600 dark:text-emerald-400 font-bold">Copied</span>
                          ) : (
                            <span>{tagText}</span>
                          )}
                          {isTopThree && (
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-red-600/20 text-red-700 dark:text-red-300 font-bold">
                              TOP #{idx + 1}
                            </span>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Live YouTube Watch Simulator Sidebar */}
              <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
                <div className="bg-[#0f0f12] border border-white/[0.08] rounded-2xl p-5 shadow-2xl text-white space-y-4">
                  <div className="flex items-center justify-between border-b border-white/[0.06] pb-3 text-xs">
                    <span className="font-display font-bold uppercase tracking-wider flex items-center gap-1.5 text-zinc-300">
                      <Smartphone className="w-3.5 h-3.5 text-red-400" />
                      YouTube Watch Simulator
                    </span>
                    <span className="text-[10px] font-mono bg-red-500/20 text-red-300 px-2 py-0.5 rounded">
                      Above-Title Render
                    </span>
                  </div>

                  {/* YouTube Player Mockup */}
                  <div className="space-y-2.5">
                    <div className="aspect-video bg-zinc-900 rounded-xl relative overflow-hidden flex items-center justify-center border border-zinc-800">
                      <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center shadow-xl">
                        <div className="w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-l-[10px] border-l-white ml-0.5" />
                      </div>
                    </div>

                    {/* The Crucial Top 3 Hashtags in Blue */}
                    <div className="pt-1">
                      <div className="flex flex-wrap gap-2 text-xs font-semibold text-blue-400">
                        {topThree.map((h, i) => (
                          <span key={i} className="hover:underline cursor-pointer">
                            {h.startsWith('#') ? h : `#${h}`}
                          </span>
                        ))}
                      </div>
                      <h4 className="font-bold text-sm text-zinc-100 mt-1 leading-snug">
                        {topic ? topic : 'Optimized YouTube Video Title'}
                      </h4>
                      <div className="text-[11px] text-zinc-400 mt-1">
                        FreeViralKit Creator • 94K views • 3 days ago
                      </div>
                    </div>
                  </div>

                  <p className="text-[11px] text-zinc-400 leading-normal border-t border-white/[0.06] pt-3">
                    <strong>YouTube Algorithm Rule:</strong> YouTube takes the first 3 hashtags in your description and displays them as clickable links above your title. Clicking one opens that hashtag feed directly.
                  </p>
                </div>
              </div>
            </div>

            {/* Publishing Workflow Pipeline */}
            <CreatorPipelineBar
              currentStep="metadata"
              currentTool="youtube-hashtag-generator"
              topic={topic}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
