'use client';

import { useState } from 'react';
import { generateScriptOutline } from '@/app/actions/scripts';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Copy,
  CheckCircle2,
  Loader2,
  Sparkles,
  RotateCcw,
  Clock,
  Video,
  MessageSquare,
  FileText,
  X,
  Volume2,
} from 'lucide-react';
import ErrorBanner from '@/components/ErrorBanner';
import { useToast } from '@/components/ToastProvider';
import CreatorPipelineBar from './CreatorPipelineBar';

type ScriptOutline = {
  hook: string;
  body: string[];
  cta: string;
  outro: string;
};

const TRENDING_CHIPS = [
  'How to Edit Videos 10x Faster',
  'iPhone 16 Pro Max 48 Hours Later',
  '3 Passive Income Side Hustles in 2026',
  'My 10-Minute Morning Routine',
  'Minecraft 100 Days Hardcore Survival',
];

const TONES = [
  { value: 'conversational', label: 'Conversational & Relatable' },
  { value: 'energetic', label: 'Energetic & High Pacing' },
  { value: 'professional', label: 'Authoritative & Educational' },
  { value: 'storyteller', label: 'Narrative Storytelling' },
  { value: 'casual', label: 'Chill & Relaxed Vibe' },
];

const DURATIONS = [
  '1 minute (Shorts)',
  '3 minutes (Fast Pace)',
  '5 minutes (Standard)',
  '10 minutes (Deep Dive)',
  '15 minutes (Documentary)',
];

type ScriptState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; outline: ScriptOutline }
  | { status: 'error'; message: string };

export default function ScriptGeneratorPageClient() {
  const [title, setTitle] = useState('');
  const [tone, setTone] = useState('conversational');
  const [duration, setDuration] = useState('5 minutes (Standard)');
  const [genState, setGenState] = useState<ScriptState>({ status: 'idle' });
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  const { showToast } = useToast();

  const isGenerating = genState.status === 'loading';
  const outline = genState.status === 'success' ? genState.outline : null;

  const handleGenerate = async (overrideTitle?: string) => {
    const inputVal = (overrideTitle !== undefined ? overrideTitle : title).trim();
    if (!inputVal) return;
    if (overrideTitle !== undefined) setTitle(overrideTitle);
    setGenState({ status: 'loading' });

    const result = await generateScriptOutline(inputVal, tone, duration);
    if (result.success && result.outline) {
      setGenState({ status: 'success', outline: result.outline as ScriptOutline });
    } else {
      setGenState({ status: 'error', message: result.error || 'Failed to generate script outline' });
    }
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

  const copyFullOutline = () => {
    if (!outline) return;
    const bodyStr = outline.body.join('\n\n');
    const full = `VIDEO TITLE: ${title}\nTONE: ${tone}\nTARGET DURATION: ${duration}\n\n[1. HOOK - FIRST 15 SECONDS]\n${outline.hook}\n\n[2. BODY TIMELINE STORYBOARD]\n${bodyStr}\n\n[3. MID-ROLL CALL TO ACTION]\n${outline.cta}\n\n[4. ENDSCREEN OUTRO LOOP]\n${outline.outro}`;
    copy(full, 'full-outline', 'Full Production Script Outline');
  };

  const renderFormattedText = (text: string) => {
    if (!text) return null;
    const parts = text.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        return (
          <strong key={index} className="font-bold text-slate-900 dark:text-white">
            {part}
          </strong>
        );
      }
      return part;
    });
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
            Enter your video title or rough idea
          </label>
          <span className="text-xs font-mono font-medium text-slate-600 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-800/80 px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-zinc-700/60 hidden sm:inline-flex">
            Multi-Beat Retention Architecture • Pacing Cues
          </span>
        </div>

        <div className="relative flex items-center">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., How to Edit Videos 10x Faster, My Morning Routine, iPhone 16 Review..."
            className="w-full pl-5 pr-12 py-4 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#09090b] text-slate-900 dark:text-slate-100 placeholder:text-slate-500 text-base md:text-lg focus:ring-2 focus:ring-red-500/40 focus:border-red-500/60 dark:shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)] outline-none transition-all font-sans"
          />
          {title.trim() && (
            <button
              type="button"
              onClick={() => setTitle('')}
              className="absolute right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white bg-slate-200/60 dark:bg-zinc-800 transition-colors cursor-pointer"
              title="Clear input"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Tone and Duration Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-mono font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-wider">
              Tone of Voice &amp; Delivery
            </label>
            <div className="relative">
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full bg-slate-50/80 dark:bg-[#09090b] border border-slate-200 dark:border-white/[0.08] rounded-xl px-4 py-3 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-red-500/60 text-sm cursor-pointer transition-colors font-medium"
              >
                {TONES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-mono font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-wider">
              Target Video Length
            </label>
            <div className="relative">
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full bg-slate-50/80 dark:bg-[#09090b] border border-slate-200 dark:border-white/[0.08] rounded-xl px-4 py-3 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-red-500/60 text-sm cursor-pointer transition-colors font-medium"
              >
                {DURATIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Trending Chips */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-1">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-600 dark:text-slate-400 mr-1 font-mono">Trending:</span>
            {TRENDING_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  setTitle(chip);
                  handleGenerate(chip);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-[#18181f] hover:border-zinc-500 hover:text-red-600 dark:hover:text-red-400 dark:hover:bg-zinc-800 border border-slate-200/60 dark:border-white/[0.06] transition-all font-medium cursor-pointer active:scale-[0.96] flex items-center gap-1"
              >
                <span>{chip}</span>
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={isGenerating || !title.trim()}
            className="btn-primary w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm md:text-base flex items-center justify-center gap-2 shrink-0 cursor-pointer shadow-lg active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Drafting Storyboard...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> Generate Script Storyboard
              </>
            )}
          </button>
        </div>
      </form>

      {/* Error Alert */}
      {genState.status === 'error' && (
        <ErrorBanner error={genState.message} onClear={() => setGenState({ status: 'idle' })} />
      )}

      {/* Script Storyboard Results */}
      <AnimatePresence>
        {outline && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <h2 className="font-display text-xl md:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-6 h-6 text-red-600 dark:text-red-400" />
                <span>High-Retention Script Storyboard</span>
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleGenerate()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-zinc-900 hover:bg-slate-200 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-800 text-xs font-semibold text-slate-700 dark:text-zinc-300 transition-colors cursor-pointer active:scale-[0.96]"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Re-Draft
                </button>
                <button
                  type="button"
                  onClick={copyFullOutline}
                  className="copy-btn cursor-pointer px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/20 transition-all active:scale-[0.96]"
                >
                  {copiedStates['full-outline'] ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-300" /> Copied Full Script
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" /> Copy Full Outline
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Timeline Sections */}
            <div className="space-y-6">
              {/* Beat 1: The Hook */}
              <div className="glass-card rounded-3xl p-6 border-l-4 border-l-red-600 border border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#121216]/90 shadow-xl space-y-4">
                <div className="flex justify-between items-center gap-4">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider px-3 py-1 rounded-md bg-red-600/10 text-red-600 dark:text-red-400 border border-red-600/25 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> 0:00 - 0:15 • The Psychological Hook
                  </span>
                  <button
                    type="button"
                    onClick={() => copy(outline.hook, 'hook', 'Hook script')}
                    className="text-xs font-bold text-slate-500 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
                  >
                    {copiedStates['hook'] ? 'Copied' : 'Copy Beat'}
                  </button>
                </div>
                <div className="bg-slate-50 dark:bg-[#09090b] border border-slate-100 dark:border-white/[0.06] rounded-2xl p-5 flex gap-4">
                  <MessageSquare className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <div className="text-[11px] font-mono font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
                      Spoken Script (Word-for-Word Opening)
                    </div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-zinc-100 italic leading-relaxed">
                      &ldquo;{renderFormattedText(outline.hook)}&rdquo;
                    </p>
                  </div>
                </div>
              </div>

              {/* Beat 2: Body Storyboard */}
              <div className="glass-card rounded-3xl p-6 border-l-4 border-l-slate-700 dark:border-l-zinc-400 border border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#121216]/90 shadow-xl space-y-6">
                <div className="flex items-center justify-between border-b dark:border-zinc-800 pb-3">
                  <h3 className="font-display font-bold text-base md:text-lg text-slate-900 dark:text-white flex items-center gap-2">
                    <Video className="w-5 h-5 text-red-600 dark:text-red-400" />
                    <span>Segment-by-Segment Video Storyboard</span>
                  </h3>
                  <span className="text-xs font-mono text-slate-500 dark:text-zinc-400 tabular-nums">
                    {outline.body.length} Sequential Beats
                  </span>
                </div>

                <div className="relative pl-6 border-l-2 border-slate-200 dark:border-zinc-800 space-y-6">
                  {outline.body.map((item, idx) => (
                    <div key={idx} className="relative space-y-2">
                      <div className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-red-600 border-2 border-white dark:border-[#121216]" />
                      <div className="flex justify-between items-center gap-4">
                        <span className="text-xs font-mono font-bold text-slate-800 dark:text-zinc-200">
                          Beat #{idx + 1} • Pacing &amp; B-Roll
                        </span>
                        <button
                          type="button"
                          onClick={() => copy(item, `body-${idx}`, `Section #${idx + 1}`)}
                          className="text-xs text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 font-semibold cursor-pointer"
                        >
                          {copiedStates[`body-${idx}`] ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                      <div className="bg-slate-50 dark:bg-[#09090b] border border-slate-100 dark:border-white/[0.06] rounded-xl p-4 text-sm text-slate-700 dark:text-zinc-200 leading-relaxed whitespace-pre-wrap">
                        {renderFormattedText(item)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Beat 3 & 4: Mid-Roll CTA and Outro Loop */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Mid-Roll CTA */}
                <div className="glass-card rounded-3xl p-6 border-l-4 border-l-red-600 border border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#121216]/90 shadow-xl space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-red-600/10 text-red-600 dark:text-red-400 border border-red-600/20 flex items-center gap-1.5">
                      <Volume2 className="w-3.5 h-3.5" /> Mid-Roll Retention CTA
                    </span>
                    <button
                      type="button"
                      onClick={() => copy(outline.cta, 'cta', 'CTA script')}
                      className="text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                    >
                      {copiedStates['cta'] ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <div className="bg-slate-50 dark:bg-[#09090b] border border-slate-100 dark:border-white/[0.06] rounded-xl p-4 text-sm italic text-slate-700 dark:text-zinc-200 leading-relaxed">
                    &ldquo;{renderFormattedText(outline.cta)}&rdquo;
                  </div>
                </div>

                {/* Outro Loop */}
                <div className="glass-card rounded-3xl p-6 border-l-4 border-l-slate-700 dark:border-l-zinc-400 border border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#121216]/90 shadow-xl space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-300 dark:border-zinc-700">
                      Loop Playout / Next Video Hook
                    </span>
                    <button
                      type="button"
                      onClick={() => copy(outline.outro, 'outro', 'Outro loop')}
                      className="text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                    >
                      {copiedStates['outro'] ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <div className="bg-slate-50 dark:bg-[#09090b] border border-slate-100 dark:border-white/[0.06] rounded-xl p-4 text-sm italic text-slate-700 dark:text-zinc-200 leading-relaxed">
                    &ldquo;{renderFormattedText(outline.outro)}&rdquo;
                  </div>
                </div>
              </div>
            </div>

            {/* Publishing Workflow Pipeline */}
            <CreatorPipelineBar
              currentStep="scripting"
              currentTool="youtube-script-generator"
              topic={title}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
