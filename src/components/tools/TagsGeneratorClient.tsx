'use client';

import { useState } from 'react';
import { generateTagsOnly, type TagsSource } from '@/app/actions/tags';
import { extractYouTubeTagsAction } from '@/app/actions/extractTags';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Tag,
  Copy,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Sparkles,
  X,
  Info,
  Search,
  Radio,
  Plus,
} from 'lucide-react';
import ErrorBanner from '@/components/ErrorBanner';
import { useToast } from '@/components/ToastProvider';
import CreatorPipelineBar from './CreatorPipelineBar';
import UrlTopicSync from './UrlTopicSync';

interface TagsGeneratorClientProps {
  niche?: string;
  initialTopic?: string;
}

type TagOrigin = 'live' | 'semantic' | 'competitor';

interface TagEntry {
  text: string;
  origin: TagOrigin;
}

type GenerateState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; entries: TagEntry[]; source: TagsSource }
  | { status: 'error'; message: string };

type InspectorState =
  | { status: 'closed' }
  | { status: 'open' }
  | { status: 'loading' }
  | { status: 'success'; videoId: string; title: string; channel?: string; tags: string[] }
  | { status: 'error'; message: string };

const TRENDING_CHIPS = [
  'Minecraft 100 Days Hardcore',
  'AI Coding Assistants',
  'Best Budget Travel Japan',
  '10-Minute Meal Prep',
  'GTA 6 Gameplay Trailer',
  'High Dividend ETF Investing',
];

function getOriginMeta(origin: TagOrigin): {
  label: string;
  dotClass: string;
  chipClass: string;
} {
  switch (origin) {
    case 'live':
      return {
        label: 'Live YouTube Search',
        dotClass: 'bg-emerald-500',
        chipClass:
          'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-200 hover:border-emerald-500/60',
      };
    case 'competitor':
      return {
        label: 'Competitor Video',
        dotClass: 'bg-amber-500',
        chipClass:
          'bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-200 hover:border-amber-500/60',
      };
    case 'semantic':
      return {
        label: 'AI Semantic',
        dotClass: 'bg-zinc-400 dark:bg-zinc-500',
        chipClass:
          'bg-slate-100/90 dark:bg-[#1a1a22] border-slate-200 dark:border-white/[0.06] text-slate-700 dark:text-zinc-300 hover:border-red-500/30',
      };
    default: {
      const _exhaustive: never = origin;
      return _exhaustive;
    }
  }
}

export default function TagsGeneratorClient({ niche, initialTopic }: TagsGeneratorClientProps) {
  const [topic, setTopic] = useState(initialTopic || '');
  const [generateState, setGenerateState] = useState<GenerateState>({ status: 'idle' });
  const [inspectorUrl, setInspectorUrl] = useState('');
  const [inspectorState, setInspectorState] = useState<InspectorState>({ status: 'closed' });
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});
  const { showToast } = useToast();

  const isGenerating = generateState.status === 'loading';
  const entries = generateState.status === 'success' ? generateState.entries : [];
  const tags = entries.map((e) => e.text);
  const liveCount = entries.filter((e) => e.origin === 'live').length;
  const semanticCount = entries.filter((e) => e.origin === 'semantic').length;
  const competitorCount = entries.filter((e) => e.origin === 'competitor').length;
  const studioTotalChars = tags.join(',').length;

  const handleGenerate = async (overrideTopic?: string, isRegenerate = false) => {
    const inputVal = (overrideTopic !== undefined ? overrideTopic : topic).trim();
    if (!inputVal) return;
    if (overrideTopic !== undefined) setTopic(overrideTopic);

    const exclude = isRegenerate ? tags : [];
    setGenerateState({ status: 'loading' });

    const result = await generateTagsOnly(inputVal, exclude, niche);
    if (!result.success || !result.tags || result.tags.length === 0) {
      setGenerateState({
        status: 'error',
        message: result.error || 'Failed to generate YouTube tags',
      });
      return;
    }

    const liveSet = new Set((result.liveTags ?? []).map((t) => t.toLowerCase()));
    const nextEntries: TagEntry[] = result.tags.map((text) => ({
      text,
      origin: liveSet.has(text.toLowerCase()) ? 'live' : 'semantic',
    }));
    setGenerateState({
      status: 'success',
      entries: nextEntries,
      source: result.source ?? (liveSet.size > 0 ? 'live-youtube' : 'ai-fallback'),
    });
  };

  const handleInspectCompetitor = async () => {
    const target = inspectorUrl.trim();
    if (!target) return;
    setInspectorState({ status: 'loading' });

    const res = await extractYouTubeTagsAction(target);
    if (!res.success || !res.videoId) {
      setInspectorState({
        status: 'error',
        message: res.error || 'Could not inspect this YouTube URL',
      });
      return;
    }

    setInspectorState({
      status: 'success',
      videoId: res.videoId,
      title: res.title || 'YouTube Video',
      channel: res.channel,
      tags: res.tags ?? [],
    });
  };

  const mergeCompetitorTags = (competitorTags: string[]) => {
    const existing = generateState.status === 'success' ? generateState.entries : [];
    const seen = new Set(existing.map((e) => e.text.toLowerCase()));
    let currentLen = existing.map((e) => e.text).join(',').length;
    const additions: TagEntry[] = [];

    for (const raw of competitorTags) {
      const clean = raw.replace(/[,#<>]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
      if (!clean || seen.has(clean)) continue;
      const nextLen = existing.length + additions.length === 0 ? clean.length : currentLen + 1 + clean.length;
      if (nextLen > 500) continue;
      seen.add(clean);
      additions.push({ text: clean, origin: 'competitor' });
      currentLen = nextLen;
    }

    if (additions.length === 0) {
      showToast('No extra competitor tags fit within the 500-char limit', 'info');
      return;
    }

    setGenerateState({
      status: 'success',
      entries: [...existing, ...additions],
      source: generateState.status === 'success' ? generateState.source : 'ai-fallback',
    });
    showToast(`Added ${additions.length} competitor tag${additions.length === 1 ? '' : 's'}`, 'success');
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

  const removeTag = (indexToRemove: number) => {
    setGenerateState((prev) => {
      if (prev.status !== 'success') return prev;
      const next = prev.entries.filter((_, idx) => idx !== indexToRemove);
      return next.length > 0 ? { ...prev, entries: next } : { status: 'idle' };
    });
  };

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
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <label className="text-sm font-bold text-slate-800 dark:text-slate-200">
            Enter your video topic or primary keyword
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setInspectorState((prev) => (prev.status === 'closed' ? { status: 'open' } : { status: 'closed' }))
              }
              className="text-xs font-semibold text-slate-700 dark:text-zinc-200 bg-slate-100 dark:bg-zinc-800/90 hover:border-red-500/40 hover:text-red-600 dark:hover:text-red-400 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-700/70 transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5" />
              {inspectorState.status === 'closed' ? 'Inspect Competitor Video URL' : 'Hide Inspector'}
            </button>
            <span className="text-xs font-mono font-medium text-slate-600 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-800/80 px-2.5 py-1 rounded-md border border-slate-200 dark:border-zinc-700/60 hidden sm:inline-flex">
              500 Chars Studio Quota
            </span>
          </div>
        </div>

        <div className="relative flex items-center">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={
              niche
                ? `Enter your ${niche} video topic or keyword...`
                : 'e.g., Minecraft 100 Days Survival, AI Agents & Automation, How to Learn Python...'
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

        {/* Inline Competitor Tag Inspector */}
        <AnimatePresence>
          {inspectorState.status !== 'closed' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/90 dark:bg-[#0b0b0f] p-4 space-y-3">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={inspectorUrl}
                    onChange={(e) => setInspectorUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleInspectCompetitor();
                      }
                    }}
                    placeholder="Paste YouTube video URL or 11-char ID (e.g. https://youtu.be/...)"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121218] text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-red-500/30"
                  />
                  <button
                    type="button"
                    onClick={handleInspectCompetitor}
                    disabled={inspectorState.status === 'loading' || !inspectorUrl.trim()}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {inspectorState.status === 'loading' ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> Inspecting...
                      </>
                    ) : (
                      <>
                        <Search className="w-3.5 h-3.5" /> Inspect Tags
                      </>
                    )}
                  </button>
                </div>

                {inspectorState.status === 'error' && (
                  <p className="text-xs font-medium text-red-600 dark:text-red-400">
                    {inspectorState.message}
                  </p>
                )}

                {inspectorState.status === 'success' && (
                  <div className="space-y-2.5 pt-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-zinc-100 truncate">
                          {inspectorState.title}
                        </p>
                        {inspectorState.channel && (
                          <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                            {inspectorState.channel} • {inspectorState.tags.length} public tags found
                          </p>
                        )}
                      </div>
                      {inspectorState.tags.length > 0 && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              copy(inspectorState.tags.join(','), 'inspector-all', 'competitor tags')
                            }
                            className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 hover:border-red-500/40 cursor-pointer inline-flex items-center gap-1"
                          >
                            <Copy className="w-3 h-3" />
                            {copiedStates['inspector-all'] ? 'Copied' : 'Copy'}
                          </button>
                          <button
                            type="button"
                            onClick={() => mergeCompetitorTags(inspectorState.tags)}
                            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-200 border border-amber-500/30 hover:bg-amber-500/25 cursor-pointer inline-flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" /> Merge Into Studio Box
                          </button>
                        </div>
                      )}
                    </div>

                    {inspectorState.tags.length === 0 ? (
                      <p className="text-xs text-slate-500 dark:text-zinc-400">
                        This video does not expose public meta tags.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {inspectorState.tags.slice(0, 20).map((tag, i) => (
                          <button
                            key={`${tag}-${i}`}
                            type="button"
                            onClick={() => copy(tag, `insp-${i}`, tag)}
                            className="px-2 py-1 rounded-lg bg-white dark:bg-[#17171f] border border-slate-200 dark:border-white/[0.08] text-[11px] font-medium text-slate-700 dark:text-zinc-300 hover:border-amber-500/40 cursor-pointer"
                            title="Click to copy tag"
                          >
                            {copiedStates[`insp-${i}`] ? 'Copied' : tag}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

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
                <Loader2 className="w-4 h-4 animate-spin" /> Generating Live Tags...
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
      {generateState.status === 'error' && (
        <ErrorBanner error={generateState.message} onClear={() => setGenerateState({ status: 'idle' })} />
      )}

      {/* Results Workspace */}
      <AnimatePresence>
        {entries.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* Top Toolbar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-wrap">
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

              {/* Source Breakdown Legend */}
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                {liveCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 tabular-nums">
                    <Radio className="w-3 h-3" /> Live YouTube Search ({liveCount})
                  </span>
                )}
                {semanticCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700/70 text-slate-700 dark:text-zinc-300 tabular-nums">
                    <Sparkles className="w-3 h-3" /> AI Semantic ({semanticCount})
                  </span>
                )}
                {competitorCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 tabular-nums">
                    <Search className="w-3 h-3" /> Competitor Video ({competitorCount})
                  </span>
                )}
              </div>

              {/* Tags Grid / Chips */}
              <div className="flex flex-wrap gap-2 pt-1">
                {entries.map((entry, idx) => {
                  const meta = getOriginMeta(entry.origin);
                  return (
                    <motion.div
                      key={`${entry.text}-${idx}`}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.02 }}
                      title={meta.label}
                      className={`group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all select-none ${
                        idx === 0
                          ? 'bg-red-600/10 border-red-600/30 text-red-700 dark:text-red-300 shadow-xs'
                          : meta.chipClass
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${meta.dotClass}`} />
                      {idx === 0 && (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-red-600/20 text-red-700 dark:text-red-300 font-bold uppercase">
                          Primary Seed
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => copy(entry.text, `tag-${idx}`, entry.text)}
                        className="cursor-pointer hover:underline flex items-center gap-1"
                        title="Click to copy single tag"
                      >
                        {copiedStates[`tag-${idx}`] ? (
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">Copied</span>
                        ) : (
                          <span>{entry.text}</span>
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
                  );
                })}
              </div>

              {/* YouTube Studio Copy Paste Box Indicator */}
              <div className="bg-[#0b0b0e] border border-white/[0.06] rounded-2xl p-4 text-xs font-mono text-zinc-400 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-zinc-500 font-bold uppercase tracking-wider">
                  <span className="flex items-center gap-1">
                    <Info className="w-3.5 h-3.5 text-red-400" />
                    YouTube Studio Direct Paste Preview
                  </span>
                  <span>{tags.length} Tags Ready</span>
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
