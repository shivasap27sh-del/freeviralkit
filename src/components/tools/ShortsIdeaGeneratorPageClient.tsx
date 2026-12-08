'use client';

import { useState } from 'react';
import { generateShortsIdeas } from '../../app/actions/shorts';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap,
  Loader2,
  Sparkles,
  RotateCcw,
  Video,
  AlignLeft,
  Copy,
  CheckCircle2,
  X,
  Play,
  Music,
  ThumbsUp,
  MessageSquare,
  Share2,
} from 'lucide-react';
import ErrorBanner from '@/components/ErrorBanner';
import { useToast } from '@/components/ToastProvider';
import CreatorPipelineBar from './CreatorPipelineBar';

type ShortsIdea = {
  title: string;
  hook: string;
  visuals: string;
  audio: string;
};

const TRENDING_CHIPS = [
  'Life Hacks in 60s',
  'Minecraft Secrets Nobody Knows',
  'AI Tools in 2026 That Feel Illegal',
  'Financial Mistakes at 20',
  '3 Gym Hacks to Build Muscle Fast',
];

export default function ShortsIdeaGeneratorPageClient() {
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [ideas, setIdeas] = useState<ShortsIdea[]>([]);
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const handleGenerate = async (overrideTopic?: string, isRegenerate = false) => {
    const inputVal = (overrideTopic !== undefined ? overrideTopic : topic).trim();
    if (!inputVal) return;
    if (overrideTopic !== undefined) setTopic(overrideTopic);
    setIsGenerating(true);
    const exclude = isRegenerate ? ideas.map((i) => i.title) : [];
    setIdeas([]);
    setError(null);

    const result = await generateShortsIdeas(inputVal, exclude);
    if (result.success && result.ideas) {
      setIdeas(result.ideas as ShortsIdea[]);
    } else {
      setError(result.error || 'Failed to generate Shorts ideas');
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
      showToast('Failed to copy to clipboard', 'error');
    }
  };

  const cleanText = (str: string) => (str ? str.replace(/\*/g, '').trim() : '');

  const copyFullIdea = (idea: ShortsIdea, idx: number) => {
    const text = `SHORTS CONCEPT #${idx + 1}: ${cleanText(idea.title)}\n\nHOOK (First 3s):\n"${cleanText(
      idea.hook
    )}"\n\nVISUALS (B-Roll):\n${cleanText(idea.visuals)}\n\nAUDIO / VOICEOVER:\n${cleanText(
      idea.audio
    )}`;
    copy(text, `full-idea-${idx}`, `Shorts Concept #${idx + 1}`);
  };

  return (
    <div className="w-full space-y-6">
      {/* Generator Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleGenerate();
        }}
        className="glass-card rounded-3xl p-6 md:p-8 border border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#121216]/90 shadow-2xl backdrop-blur-xl space-y-5 relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <label className="text-sm font-bold text-slate-800 dark:text-slate-200">
            Enter your niche or Shorts theme
          </label>
          <span className="text-xs font-mono font-medium text-slate-600 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-800/80 px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-zinc-700/60 hidden sm:inline-flex">
            5 High-Retention Vertical Storyboards • 9:16 Canvas
          </span>
        </div>

        <div className="relative flex items-center">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., Daily habits, productivity hacks, coding tips, travel secrets, gym myths..."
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
                <Loader2 className="w-4 h-4 animate-spin" /> Crafting 5 Shorts Storyboards...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> Generate 5 Shorts Ideas
              </>
            )}
          </button>
        </div>
      </form>

      {/* Error Banner */}
      {error && <ErrorBanner error={error} onClear={() => setError(null)} />}

      {/* Results Deck */}
      <AnimatePresence>
        {ideas.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <h2 className="font-display text-xl md:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Zap className="w-6 h-6 text-red-600 dark:text-red-400" />
                <span>Shorts Vertical Storyboards</span>
              </h2>
              <button
                type="button"
                onClick={() => handleGenerate(undefined, true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-zinc-900 hover:bg-slate-200 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-800 text-xs font-semibold text-slate-700 dark:text-zinc-300 transition-colors cursor-pointer active:scale-[0.96]"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Regenerate Concepts
              </button>
            </div>

            <div className="space-y-8">
              {ideas.map((idea, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.08 }}
                  className="glass-card rounded-3xl p-6 md:p-8 border border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#121216]/90 shadow-xl"
                >
                  <div className="flex flex-col lg:flex-row gap-6 items-stretch">
                    {/* 9:16 Vertical Phone Canvas Simulator */}
                    <div className="w-[230px] aspect-[9/16] shrink-0 mx-auto flex flex-col justify-between rounded-3xl bg-[#0e0e12] p-3.5 border-2 border-white/[0.12] shadow-2xl relative overflow-hidden group">
                      {/* Top Bar Status */}
                      <div className="flex items-center justify-between text-[10px] text-zinc-400 font-mono">
                        <span className="flex items-center gap-1 font-bold text-red-400">
                          <Zap className="w-3 h-3 fill-red-400" /> Shorts #0{idx + 1}
                        </span>
                        <span>9:16 HD</span>
                      </div>

                      {/* Main Hook Card */}
                      <div className="my-auto text-center px-3 py-3 bg-black/80 backdrop-blur-md rounded-2xl border border-white/[0.12] shadow-2xl mr-7">
                        <span className="inline-block text-[9px] font-mono font-bold text-red-400 uppercase tracking-widest mb-1">
                          First 3s Retention Hook
                        </span>
                        <p className="text-xs font-black text-white leading-snug drop-shadow-md">
                          &ldquo;{cleanText(idea.hook).replace(/^["'“”\[\]]+|["'“”\[\]]+$/g, '')}&rdquo;
                        </p>
                      </div>

                      {/* Right Edge Interaction Column (Authentic Shorts UI) */}
                      <div className="absolute right-2 bottom-12 flex flex-col items-center gap-2.5 text-white text-[9px] font-mono select-none">
                        <div className="flex flex-col items-center gap-0.5">
                          <div className="w-6 h-6 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center">
                            <ThumbsUp className="w-3 h-3 fill-white/80" />
                          </div>
                          <span>74K</span>
                        </div>
                        <div className="flex flex-col items-center gap-0.5">
                          <div className="w-6 h-6 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center">
                            <MessageSquare className="w-3 h-3 fill-white/80" />
                          </div>
                          <span>1.2K</span>
                        </div>
                        <div className="flex flex-col items-center gap-0.5">
                          <div className="w-6 h-6 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center">
                            <Share2 className="w-3 h-3" />
                          </div>
                          <span>Share</span>
                        </div>
                        <div
                          className="w-5 h-5 rounded-full bg-zinc-900 border border-white/30 flex items-center justify-center animate-spin"
                          style={{ animationDuration: '4s' }}
                        >
                          <Music className="w-2.5 h-2.5 text-red-400" />
                        </div>
                      </div>

                      {/* Bottom Title & Audio Bar */}
                      <div className="space-y-1 mr-8">
                        <div className="text-[10px] text-white font-bold truncate flex items-center gap-1">
                          <span>@creator</span>
                          <span className="bg-red-600 px-1 py-0.5 rounded text-[7px] uppercase tracking-wider font-mono">
                            Subscribe
                          </span>
                        </div>
                        <div className="bg-black/60 backdrop-blur-sm border border-white/[0.08] p-1.5 rounded-lg flex items-center justify-between text-[9px] text-zinc-300">
                          <span className="truncate max-w-[105px] font-medium text-zinc-200 flex items-center gap-1">
                            <Music className="w-2.5 h-2.5 text-red-400 shrink-0" />
                            {idea.title}
                          </span>
                          <span className="text-[7px] text-emerald-400 font-bold px-1 py-0.5 rounded bg-emerald-500/15 shrink-0">
                            Loop
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Script Breakdown & Actions */}
                    <div className="lg:w-2/3 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex justify-between items-start gap-4 mb-4 pb-3 border-b border-slate-200/60 dark:border-zinc-800">
                          <div>
                            <span className="text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-md bg-red-600/10 text-red-600 dark:text-red-400 border border-red-600/20">
                              Shorts Concept #{idx + 1}
                            </span>
                            <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-1.5">
                              {idea.title}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => copyFullIdea(idea, idx)}
                            className="copy-btn py-1.5 px-3 text-xs shrink-0 cursor-pointer font-bold bg-red-600/10 text-red-600 dark:text-red-400 border border-red-600/25 rounded-xl hover:bg-red-600/20 active:scale-[0.96]"
                          >
                            {copiedStates[`full-idea-${idx}`] ? (
                              <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-bold">
                                Copied Script
                              </span>
                            ) : (
                              <span className="flex items-center gap-1">
                                <Copy className="w-3.5 h-3.5" /> Copy Full Script
                              </span>
                            )}
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Visuals */}
                          <div className="bg-slate-50 dark:bg-[#09090b] border border-slate-200/80 dark:border-white/[0.06] rounded-2xl p-4 space-y-2">
                            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
                              <Video className="w-3.5 h-3.5 text-red-600 dark:text-red-400" /> Visual B-Roll Cues
                            </h4>
                            <p className="text-xs sm:text-sm text-slate-700 dark:text-zinc-300 leading-relaxed">
                              {cleanText(idea.visuals)}
                            </p>
                          </div>

                          {/* Audio */}
                          <div className="bg-slate-50 dark:bg-[#09090b] border border-slate-200/80 dark:border-white/[0.06] rounded-2xl p-4 space-y-2">
                            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
                              <AlignLeft className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Spoken Voiceover
                            </h4>
                            <p className="text-xs sm:text-sm text-slate-700 dark:text-zinc-300 leading-relaxed italic">
                              &ldquo;{cleanText(idea.audio)}&rdquo;
                            </p>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          copy(
                            `YouTube Shorts Concept: ${cleanText(idea.title)}\nHook: "${cleanText(
                              idea.hook
                            )}"\nVisuals: ${cleanText(idea.visuals)}\nVoiceover: ${cleanText(idea.audio)}`,
                            `quick-copy-${idx}`,
                            `Shorts #${idx + 1} quick outline`
                          )
                        }
                        className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-zinc-900 hover:bg-slate-200 dark:hover:bg-zinc-800 text-slate-800 dark:text-zinc-200 text-xs font-semibold transition-colors cursor-pointer border border-slate-200 dark:border-zinc-800 active:scale-[0.98]"
                      >
                        {copiedStates[`quick-copy-${idx}`] ? (
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">Copied to Clipboard</span>
                        ) : (
                          'Copy Shorts Quick Outline'
                        )}
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Creator Pipeline Bar */}
            <CreatorPipelineBar
              currentStep="ideation"
              currentTool="youtube-shorts-idea-generator"
              topic={topic}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
