'use client';

import { useState, useRef, useEffect } from 'react';
import { generateTitles } from '@/app/actions/titles';
import { generateDetails } from '@/app/actions/details';
import { Loader2, Zap, X, ArrowDown } from 'lucide-react';
import ErrorBanner from '@/components/ErrorBanner';
import { HomeTitleList } from './home/HomeTitleList';
import { HomeDetailsPackage, type DetailsData } from './home/HomeDetailsPackage';
import { HomeYouTubePreview } from './home/HomeYouTubePreview';
import { useToast } from '@/components/ToastProvider';
import { saveCreatorVaultPatch } from '@/lib/creator-vault';
import CreatorPipelineBar from './CreatorPipelineBar';

export default function HomePageClient() {
  const [topic, setTopic] = useState('');
  const [isGeneratingTitles, setIsGeneratingTitles] = useState(false);
  const [titles, setTitles] = useState<string[]>([]);
  const [selectedTitle, setSelectedTitle] = useState<string | null>(null);
  const [isGeneratingDetails, setIsGeneratingDetails] = useState(false);
  const [details, setDetails] = useState<DetailsData | null>(null);
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  const [error, setError] = useState<string | null>(null);
  const detailsSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get('topic')?.trim();
    if (param) setTopic(param.slice(0, 200));
  }, []);

  const handleGenerateTitles = async (isRegenerate = false, overrideTopic?: string) => {
    const query = (overrideTopic !== undefined ? overrideTopic : topic).trim();
    if (!query) return;
    if (overrideTopic !== undefined) setTopic(overrideTopic);
    setIsGeneratingTitles(true);
    setError(null);
    const exclude = isRegenerate ? titles : [];
    setTitles([]);
    setSelectedTitle(null);
    setDetails(null);

    const result = await generateTitles(query, exclude);
    if (result.success && result.titles && result.titles.length > 0) {
      setTitles(result.titles);
      saveCreatorVaultPatch({ activeTopic: query, selectedTitle: result.titles[0] });
      handleSelectTitle(result.titles[0], false, query);
    } else {
      setError(result.error || 'Failed to generate titles');
    }
    setIsGeneratingTitles(false);
  };

  const handleSelectTitle = async (title: string, shouldScroll = true, sourceTopic?: string) => {
    setSelectedTitle(title);
    setIsGeneratingDetails(true);
    setError(null);
    setDetails(null);

    if (shouldScroll) {
      setTimeout(() => {
        if (detailsSectionRef.current) {
          const yOffset = -80;
          const y = detailsSectionRef.current.getBoundingClientRect().top + window.pageYOffset + yOffset;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }, 80);
    }

    const result = await generateDetails(title);
    if (result.success && result.details) {
      setDetails(result.details);
      saveCreatorVaultPatch({
        activeTopic: (sourceTopic ?? topic).trim() || title,
        selectedTitle: title,
        tags: result.details.tags,
        description: result.details.description,
      });
    } else {
      setError(result.error || 'Failed to generate details');
    }
    setIsGeneratingDetails(false);
  };

  const { showToast } = useToast();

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

  const copyFullPackage = (customDescription?: string) => {
    if (!details || !selectedTitle) return;
    const desc = customDescription !== undefined ? customDescription : details.description;
    const full = `TITLE:\n${selectedTitle}\n\nDESCRIPTION:\n${desc}\n\nHASHTAGS:\n${details.hashtags.join(' ')}\n\nTAGS:\n${details.tags.join(', ')}\n\nPINNED COMMENT:\n${details.pinnedComment}`;
    copy(full, 'full-package', 'Complete YouTube Pack');
  };

  return (
    <div className="w-full space-y-6">
      {/* Main Generator Input Card */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleGenerateTitles();
        }}
        className="glass-card rounded-2xl p-6 md:p-8 border border-slate-200 dark:border-white/[0.08] space-y-5 relative overflow-hidden"
      >
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="home-topic-input" className="text-sm font-bold text-slate-900 dark:text-zinc-100">
            Video topic or working title
          </label>
          <span className="text-xs font-mono font-medium text-slate-600 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-900 px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-white/[0.08] hidden sm:inline-flex">
            10 Title Angles + Studio Pack
          </span>
        </div>

        <div className="relative flex items-center">
          <input
            id="home-topic-input"
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., 24 Hours in Tokyo on a Budget, 10-Minute High-Protein Meals, Minecraft 100 Days..."
            className="w-full pl-5 pr-12 py-4 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#09090b] text-slate-950 dark:text-zinc-100 placeholder:text-slate-500 dark:placeholder:text-zinc-500 text-base md:text-lg focus:ring-2 focus:ring-red-500/35 focus:border-red-500 outline-none transition-all font-sans"
          />
          {topic.trim() && (
            <button
              type="button"
              onClick={() => setTopic('')}
              className="absolute right-3.5 p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-white bg-slate-200/70 dark:bg-zinc-800 transition-colors cursor-pointer"
              aria-label="Clear input"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-1">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600 dark:text-zinc-400">
            <span className="font-semibold text-slate-700 dark:text-zinc-300 mr-1 font-mono">Try:</span>
            {[
              'Viral Shorts',
              'Gaming Highlights',
              'Quick Recipes',
              'Travel Vlog',
              'Personal Finance',
              'Tech Reviews',
            ].map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => handleGenerateTitles(false, name)}
                className="px-2.5 py-1.5 min-h-[34px] rounded-lg bg-slate-100 dark:bg-zinc-900 hover:border-red-500/40 hover:text-red-600 dark:hover:text-red-400 border border-slate-200 dark:border-white/[0.06] transition-colors font-medium cursor-pointer active:scale-[0.97]"
              >
                {name}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={isGeneratingTitles || !topic.trim()}
            className="btn-primary w-full sm:w-auto px-7 py-3.5 min-h-[44px] rounded-xl font-bold text-sm md:text-base flex items-center justify-center gap-2 shrink-0"
          >
            {isGeneratingTitles ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Generating 10 Titles...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 fill-current" /> Generate 10 Titles
              </>
            )}
          </button>
        </div>
      </form>

      {/* Error Alert */}
      {error && <ErrorBanner error={error} onClear={() => setError(null)} />}

      {/* Step 1: Titles List */}
      {titles.length > 0 && (
        <div className="space-y-4">
          <HomeTitleList
            titles={titles}
            selectedTitle={selectedTitle}
            onSelectTitle={(t) => handleSelectTitle(t, false)}
            onRegenerate={() => handleGenerateTitles(true)}
            isGeneratingTitles={isGeneratingTitles}
            isGeneratingDetails={isGeneratingDetails}
            copiedStates={copiedStates}
            onCopy={copy}
          />

          {selectedTitle && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => {
                  if (detailsSectionRef.current) {
                    const yOffset = -80;
                    const y = detailsSectionRef.current.getBoundingClientRect().top + window.pageYOffset + yOffset;
                    window.scrollTo({ top: y, behavior: 'smooth' });
                  }
                }}
                className="inline-flex items-center gap-2 text-xs font-semibold px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-800 dark:text-zinc-200 border border-slate-200 dark:border-white/[0.08] transition-all cursor-pointer active:scale-[0.98]"
              >
                <span>Jump to Generated Description, Tags &amp; SEO Pack</span>
                <ArrowDown className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Interactive YouTube Search & Suggested Feed Simulator */}
      {selectedTitle && <HomeYouTubePreview title={selectedTitle} />}

      {/* Step 2: Complete SEO Details Package */}
      {details && selectedTitle && (
        <>
          <HomeDetailsPackage
            selectedTitle={selectedTitle}
            details={details}
            copiedStates={copiedStates}
            onCopy={copy}
            onCopyFullPackage={copyFullPackage}
            detailsRef={detailsSectionRef}
          />

          <CreatorPipelineBar
            currentStep="packaging"
            currentTool="youtube-title-generator"
            topic={selectedTitle || topic}
          />
        </>
      )}
    </div>
  );
}
