'use client';

import { useState } from 'react';
import { researchTopic } from '../../app/actions/research';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Loader2, Sparkles, RotateCcw, BarChart3, ShieldAlert, Award, Radio, PlaySquare, ExternalLink } from 'lucide-react';
import ErrorBanner from '@/components/ErrorBanner';
import type { CompetitorVideoSummary } from '@/lib/youtubeLiveIntel';

type TopicIdea = {
  title: string;
  reason: string;
};

type ResearchData = {
  volume: 'High' | 'Medium' | 'Low';
  competition: 'High' | 'Medium' | 'Low';
  ideas: TopicIdea[];
  liveSuggestions?: string[];
  competitors?: CompetitorVideoSummary[];
};

const SAFE_VIDEO_ID = /^[\w-]{11}$/;

type ResearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: ResearchData }
  | { status: 'error'; message: string };

export default function TopicResearcherPageClient() {
  const [niche, setNiche] = useState('');
  const [researchState, setResearchState] = useState<ResearchState>({ status: 'idle' });
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});

  const isGenerating = researchState.status === 'loading';
  const data = researchState.status === 'success' ? researchState.data : null;

  const handleGenerate = async (val?: string) => {
    const inputVal = val !== undefined ? val : niche;
    if (!inputVal.trim()) return;
    setResearchState({ status: 'loading' });
    const result = await researchTopic(inputVal);
    if (result.success && result.data) {
      setResearchState({ status: 'success', data: result.data as ResearchData });
    } else {
      setResearchState({ status: 'error', message: result.error || 'Failed to analyze niche topics' });
    }
  };

  const copy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedStates(p => ({ ...p, [key]: true }));
      setTimeout(() => setCopiedStates(p => ({ ...p, [key]: false })), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const getOpportunityScore = (vol: string, comp: string) => {
    const v = vol.toLowerCase();
    const c = comp.toLowerCase();

    if (v === 'high' && c === 'low') return { score: 'Excellent Opportunity', color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20' };
    if (v === 'high' && c === 'medium') return { score: 'Strong Opportunity', color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20' };
    if (v === 'medium' && c === 'low') return { score: 'Good Opportunity', color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20' };
    if (v === 'low' && c === 'low') return { score: 'Niche Opportunity', color: 'text-slate-700 dark:text-zinc-300 bg-slate-500/10 border-slate-500/20' };
    if (v === 'high' && c === 'high') return { score: 'Very Competitive', color: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20' };
    if (v === 'medium' && c === 'medium') return { score: 'Moderate Opportunity', color: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20' };
    return { score: 'Highly Competitive', color: 'text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/20' };
  };

  const volumeColors = {
    High: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    Medium: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20',
    Low: 'text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/20',
  };

  const competitionColors = {
    Low: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    Medium: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20',
    High: 'text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/20',
  };

  const examples = ['Python Coding', 'Vegan Breakfasts', 'Budget Travel', 'Minecraft Building'];

  return (
    <>
      {/* Generator */}
      <div className="glass-card rounded-2xl p-6 md:p-8 mb-8">
        <div className="relative mb-4">
          <input
            type="text"
            value={niche}
            onChange={e => setNiche(e.target.value)}
            placeholder="Enter your target niche or keyword (e.g. vegan baking, smartphone reviews, DIY room decor...)"
            className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-5 py-4 text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all text-lg"
            onKeyDown={e => e.key === 'Enter' && handleGenerate()}
          />
        </div>

        {/* Clickable Examples */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Examples:</span>
          {examples.map(ex => (
            <button
              key={ex}
              onClick={() => {
                setNiche(ex);
                handleGenerate(ex);
              }}
              className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
            >
              {ex}
            </button>
          ))}
        </div>

        <button
          onClick={() => handleGenerate()}
          disabled={!niche.trim() || isGenerating}
          className="w-full btn-primary rounded-xl py-4 font-semibold text-lg flex items-center justify-center gap-2 cursor-pointer"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" /> Analyzing Niche...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" /> Analyze Niche &amp; Find Topics
            </>
          )}
        </button>
      </div>

      {researchState.status === 'error' && (
        <ErrorBanner error={researchState.message} onClear={() => setResearchState({ status: 'idle' })} />
      )}

      {/* Results */}
      <AnimatePresence>
        {data && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 mb-8"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <h2 className="font-display text-xl font-semibold">Niche Metrics &amp; Suggestions</h2>
              <button
                onClick={() => handleGenerate()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Re-Analyze
              </button>
            </div>

            {/* Metrics Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Search Volume */}
              <div className="glass-card rounded-2xl p-6 flex flex-col justify-between items-center text-center">
                <BarChart3 className="w-8 h-8 text-slate-700 dark:text-zinc-300 mb-3" />
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Search Demand</span>
                <span className={`px-4 py-1.5 rounded-full border text-sm font-bold ${volumeColors[data.volume] || 'text-slate-500 dark:text-slate-400'}`}>
                  {data.volume} Volume
                </span>
              </div>

              {/* Competition */}
              <div className="glass-card rounded-2xl p-6 flex flex-col justify-between items-center text-center">
                <ShieldAlert className="w-8 h-8 text-red-500 mb-3" />
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Competition Level</span>
                <span className={`px-4 py-1.5 rounded-full border text-sm font-bold ${competitionColors[data.competition] || 'text-slate-500 dark:text-slate-400'}`}>
                  {data.competition} Competition
                </span>
              </div>

              {/* Opportunity Score */}
              <div className="glass-card rounded-2xl p-6 flex flex-col justify-between items-center text-center">
                <Award className="w-8 h-8 text-red-600 dark:text-red-400 mb-3" />
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Opportunity Assessment</span>
                <span className={`px-4 py-1.5 rounded-full border text-sm font-bold ${getOpportunityScore(data.volume, data.competition).color}`}>
                  {getOpportunityScore(data.volume, data.competition).score}
                </span>
              </div>
            </div>

            {/* Real YouTube Autocomplete Searches */}
            {data.liveSuggestions && data.liveSuggestions.length > 0 && (
              <div className="glass-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="font-display font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                    <Radio className="w-4 h-4 text-emerald-500" />
                    Real YouTube Autocomplete Searches
                  </h3>
                  <span className="text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 rounded-full tabular-nums">
                    {data.liveSuggestions.length} Live Queries
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {data.liveSuggestions.map((query, idx) => (
                    <button
                      key={`${query}-${idx}`}
                      type="button"
                      onClick={() => copy(query, `live-${idx}`)}
                      title="Click to copy search query"
                      className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/25 text-xs font-medium text-emerald-900 dark:text-emerald-200 transition-colors cursor-pointer"
                    >
                      {copiedStates[`live-${idx}`] ? 'Copied' : query}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Currently Ranking Videos on YouTube */}
            {data.competitors && data.competitors.length > 0 && (
              <div className="glass-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="font-display font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                    <PlaySquare className="w-4 h-4 text-red-600 dark:text-red-400" />
                    Currently Ranking Videos on YouTube
                  </h3>
                  <span className="text-xs font-mono font-medium text-slate-600 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-800 px-2.5 py-0.5 rounded-full tabular-nums">
                    Top {data.competitors.length} Results
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {data.competitors.map((video) => {
                    const href = SAFE_VIDEO_ID.test(video.videoId)
                      ? `https://www.youtube.com/watch?v=${video.videoId}`
                      : null;
                    return (
                      <div
                        key={video.videoId}
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4 hover:border-red-500/30 transition-colors space-y-2"
                      >
                        <div className="flex items-start justify-between gap-3">
                          {href ? (
                            <a
                              href={href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 hover:text-red-600 dark:hover:text-red-400 transition-colors leading-snug inline-flex items-start gap-1"
                            >
                              <span>{video.title}</span>
                              <ExternalLink className="w-3 h-3 shrink-0 mt-1 opacity-60" />
                            </a>
                          ) : (
                            <p className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 leading-snug">
                              {video.title}
                            </p>
                          )}
                          <span className="text-[11px] font-mono font-semibold text-slate-600 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 rounded-md shrink-0 tabular-nums">
                            {video.charLength} chars
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-medium text-slate-700 dark:text-zinc-300 truncate max-w-[180px]">
                            {video.channel}
                          </span>
                          {video.viewCountText && <span className="tabular-nums">{video.viewCountText}</span>}
                          {video.publishedText && <span>{video.publishedText}</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Trending Video Topics */}
            <div className="glass-card rounded-2xl p-6 md:p-8 mt-6">
              <h3 className="font-display font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-6">
                <Search className="w-4 h-4 text-red-600 dark:text-red-400" />
                High-Potential Video Topics
              </h3>

              <div className="space-y-4">
                {data.ideas.map((idea, idx) => (
                  <div
                    key={idx}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 hover:border-red-500/30 transition-all duration-200 group flex justify-between items-start gap-4"
                  >
                    <div>
                      <h4 className="font-display font-bold text-slate-800 dark:text-slate-100 text-base mb-1.5">
                        {idea.title}
                      </h4>
                      <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                        {idea.reason}
                      </p>
                    </div>
                    <button
                      onClick={() => copy(idea.title, `idea-${idx}`)}
                      className="copy-btn py-1 px-3 text-xs shrink-0 cursor-pointer"
                    >
                      {copiedStates[`idea-${idx}`] ? (
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Copied</span>
                      ) : (
                        <span>Copy Title</span>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Pro Tip */}
            <div className="bg-red-600/5 border border-red-600/20 rounded-2xl p-5 mt-6">
              <h4 className="font-display font-semibold text-red-600 dark:text-red-400 mb-1 flex items-center gap-1.5">
                Target Long-Tail for Low Competition
              </h4>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                If the general competition for your niche is <strong>High</strong>, focus on creating videos that answer ultra-specific user queries (long-tail keywords). It is much easier to rank #1 for a specific tutorial than a general topic.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
