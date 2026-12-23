'use client';

import { useState } from 'react';
import { generateHooks } from '@/app/actions/hooks';
import { HOOK_ARCHETYPES, type HookPackage, type HookArchetypeConfig } from './hooks/types';
import HookArchetypeSelector from './hooks/HookArchetypeSelector';
import HookRetentionWaveform from './hooks/HookRetentionWaveform';
import HookTimelineScrubber from './hooks/HookTimelineScrubber';
import HookVariantCards from './hooks/HookVariantCards';
import HookTeleprompterModal from './hooks/HookTeleprompterModal';
import ErrorBanner from '@/components/ErrorBanner';
import { Loader2, Sparkles, RotateCcw, X, Target } from 'lucide-react';
import CreatorPipelineBar from './CreatorPipelineBar';

const TRENDING_CHIPS = [
  'Building an AI App From Scratch',
  'Quit My 9-to-5 at 24',
  'Minecraft 100 Days in Hardcore',
  'The 10-Minute Morning Routine',
  'Never Buy an iPhone Before This',
];

export default function HookGeneratorClient() {
  const [topic, setTopic] = useState('');
  const [activeArchetype, setActiveArchetype] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [packages, setPackages] = useState<HookPackage[]>([]);
  const [selectedHook, setSelectedHook] = useState<HookPackage | null>(null);
  const [teleprompterHook, setTeleprompterHook] = useState<HookPackage | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (customTopic?: string, customAngle?: string) => {
    const inputTopic = (customTopic !== undefined ? customTopic : topic).trim();
    if (!inputTopic) return;
    if (customTopic !== undefined) setTopic(customTopic);

    setIsGenerating(true);
    setError(null);

    const activeAngle = customAngle !== undefined ? customAngle : activeArchetype;
    const excludes = packages.map((p) => p.summary);
    const result = await generateHooks(inputTopic, activeAngle || undefined, excludes);

    if (result.success && result.packages && result.packages.length > 0) {
      setPackages(result.packages);
      setSelectedHook(result.packages[0]);
    } else {
      setError(result.error || 'Failed to generate retention hooks.');
    }
    setIsGenerating(false);
  };

  const onSelectArchetype = (archetype: HookArchetypeConfig) => {
    const nextId = activeArchetype === archetype.id ? null : archetype.id;
    setActiveArchetype(nextId);
    const targetTopic = topic.trim() || 'Building an AI app in 2026';
    if (!topic.trim()) {
      setTopic(targetTopic);
    }
    handleGenerate(targetTopic, nextId ? archetype.label : undefined);
  };

  return (
    <div className="space-y-8">
      {/* Search Bar & Cockpit Controls */}
      <div className="glass-card rounded-3xl p-6 md:p-8 border border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#121216]/90 shadow-2xl backdrop-blur-xl space-y-5">
        <div className="flex items-center justify-between">
          <label className="text-sm font-bold text-slate-800 dark:text-slate-200">
            Enter your video topic or core thesis
          </label>
          <span className="text-xs font-mono font-medium text-slate-600 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-800/80 px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-zinc-700/60 hidden sm:inline-flex">
            0-30s Timeline Breakdown • Neuro-Pacing
          </span>
        </div>

        {/* Active Angle Strategy Indicator */}
        {activeArchetype && (
          <div className="flex items-center gap-2 animate-in fade-in slide-in-from-top-1 duration-200">
            <span className="text-xs font-mono font-medium text-slate-500 dark:text-slate-400">
              Active Strategy:
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold bg-red-600/10 border border-red-600/25 text-red-600 dark:text-red-400">
              <span>{HOOK_ARCHETYPES.find((a) => a.id === activeArchetype)?.label}</span>
              <button
                type="button"
                onClick={() => setActiveArchetype(null)}
                className="ml-1 text-slate-400 hover:text-red-500 font-bold transition-colors cursor-pointer"
                title="Clear angle filter"
                aria-label="Clear angle filter"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          </div>
        )}

        <div className="relative flex items-center">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., How to Code in JavaScript, Building an AI Agent, Quit My Job..."
            className="w-full pl-5 pr-12 py-4 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#09090b] text-slate-900 dark:text-slate-100 placeholder:text-slate-500 text-base md:text-lg focus:ring-2 focus:ring-red-500/40 focus:border-red-500/60 dark:shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)] outline-none transition-all font-sans"
            onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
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

        {/* Trending Chips */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-slate-600 dark:text-slate-400 mr-1 font-mono">Trending:</span>
          {TRENDING_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => {
                setTopic(chip);
                handleGenerate(chip);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-[#18181f] hover:border-zinc-500 hover:text-red-600 dark:hover:text-red-400 dark:hover:bg-zinc-800 border border-slate-200/60 dark:border-white/[0.06] transition-all font-medium cursor-pointer active:scale-[0.96] flex items-center gap-1"
            >
              <span>{chip}</span>
            </button>
          ))}
        </div>

        {/* Archetype Quick Selectors */}
        <HookArchetypeSelector
          activeArchetypeId={activeArchetype}
          onSelectArchetype={onSelectArchetype}
        />

        {/* Generate Button */}
        <button
          type="button"
          onClick={() => handleGenerate()}
          disabled={!topic.trim() || isGenerating}
          className="w-full btn-primary rounded-xl py-4 font-bold text-base md:text-lg flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Engineering 30-Second Retention Deck...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Generate 30-Second Retention Hook Cockpit
            </>
          )}
        </button>
      </div>

      <ErrorBanner error={error} onClear={() => setError(null)} />

      {/* Generated Cockpit Workspace */}
      {packages.length > 0 && selectedHook && (
        <div className="space-y-8 animate-in fade-in duration-300">
          {/* Header Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-xl md:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Target className="w-6 h-6 text-red-600 dark:text-red-400" />
              <span>30-Second Multi-Track Production Cockpit</span>
            </h2>
            <button
              type="button"
              onClick={() => handleGenerate()}
              disabled={isGenerating}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 hover:bg-red-600/10 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer border border-slate-200 dark:border-zinc-800 active:scale-[0.96]"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Regenerate Decks
            </button>
          </div>

          {/* Top Live Retention Visualizer & 30s Timeline Scrubber */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4">
              <HookRetentionWaveform score={selectedHook.predictedRetention} />
            </div>
            <div className="lg:col-span-8">
              <HookTimelineScrubber timeline={selectedHook.timeline} />
            </div>
          </div>

          {/* 3D Hook Card Deck */}
          <HookVariantCards
            packages={packages}
            selectedHookId={selectedHook.id}
            onSelectHook={(pkg) => setSelectedHook(pkg)}
            onOpenTeleprompter={(pkg) => setTeleprompterHook(pkg)}
          />

          {/* Creator Pipeline Bar */}
          <CreatorPipelineBar
            currentStep="scripting"
            currentTool="youtube-hook-generator"
            topic={topic}
          />
        </div>
      )}

      {/* Fullscreen Teleprompter Modal */}
      <HookTeleprompterModal
        pkg={teleprompterHook}
        onClose={() => setTeleprompterHook(null)}
      />
    </div>
  );
}
