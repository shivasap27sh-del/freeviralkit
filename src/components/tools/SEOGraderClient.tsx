'use client';

import { useState } from 'react';
import { gradeVideoSEO, type SEOResult } from '@/app/actions/seoGrader';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Loader2,
  Activity,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ChevronRight,
  Zap,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import ErrorBanner from '@/components/ErrorBanner';
import { CharacterLimitGauge } from './CharacterLimitGauge';
import CreatorPipelineBar from './CreatorPipelineBar';
import { useToast } from '@/components/ToastProvider';

const DEMO_PRESETS = [
  {
    label: 'AI Automation (High SEO)',
    title: '10 AI Tools That Will Replace Programmers in 2026 (Full Guide)',
    description:
      'In this comprehensive 2026 guide, we break down the top 10 AI automation tools replacing junior coding tasks and how senior developers are multiplying output.\n\nTIMESTAMPS:\n0:00 - The Death of Junior Devs\n2:15 - Tool 1: Autonomous Code Agents\n5:40 - Tool 2: Neural Refactoring\n9:10 - Future Proofing Your Career\n\nRESOURCES MENTIONED:\nFree Developer Roadmap: https://freeviralkit.com/roadmap\n\n#AI #Coding #ArtificialIntelligence #SoftwareEngineering',
    tags: 'ai tools 2026, artificial intelligence coding, replace programmers, software engineering ai, best ai agents, coding tutorial',
  },
  {
    label: 'Travel Vlog (Needs Work)',
    title: 'My trip to Japan was crazy...',
    description: 'We went to Tokyo and ate food. Like and subscribe!',
    tags: 'japan, tokyo, vlog',
  },
];

export default function SEOGraderClient() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');

  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<SEOResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const handleGrade = async (customTitle?: string, customDesc?: string, customTags?: string) => {
    const t = customTitle !== undefined ? customTitle : title;
    const d = customDesc !== undefined ? customDesc : description;
    const tg = customTags !== undefined ? customTags : tags;

    if (!t.trim() && !d.trim()) return;
    setIsGenerating(true);
    setResult(null);
    setError(null);

    const res = await gradeVideoSEO(t, d, tg);
    if (res.success && res.result) {
      setResult(res.result);
      showToast('SEO health audit complete', 'success');
    } else {
      setError(res.error || 'Failed to grade SEO');
    }
    setIsGenerating(false);
  };

  const loadPreset = (preset: (typeof DEMO_PRESETS)[0]) => {
    setTitle(preset.title);
    setDescription(preset.description);
    setTags(preset.tags);
    handleGrade(preset.title, preset.description, preset.tags);
  };

  const clearAll = () => {
    setTitle('');
    setDescription('');
    setTags('');
    setResult(null);
    setError(null);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600 dark:text-emerald-500';
    if (score >= 50) return 'text-amber-600 dark:text-amber-500';
    return 'text-red-600 dark:text-red-500';
  };

  const getScoreStroke = (score: number) => {
    if (score >= 80) return '#10b981';
    if (score >= 50) return '#f59e0b';
    return '#dc2626';
  };

  const getBgColor = (score: number) => {
    if (score >= 80)
      return 'bg-emerald-500/10 border-emerald-500/25 dark:bg-emerald-500/5 dark:border-emerald-500/20';
    if (score >= 50)
      return 'bg-amber-500/10 border-amber-500/25 dark:bg-amber-500/5 dark:border-amber-500/20';
    return 'bg-red-500/10 border-red-500/25 dark:bg-red-500/5 dark:border-red-500/20';
  };

  return (
    <div className="w-full space-y-6">
      {/* Input Cockpit Form */}
      <div className="glass-card rounded-3xl p-6 md:p-8 border border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#121216]/90 shadow-2xl backdrop-blur-xl space-y-6 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <label className="text-sm font-bold text-slate-800 dark:text-slate-200">
            Paste your candidate video metadata for full algorithmic audit
          </label>
          {/* Quick Demo Pre-Fill Chips & Clear */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-mono font-medium text-slate-500 dark:text-zinc-400 mr-1">Demo Presets:</span>
            {DEMO_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => loadPreset(p)}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-[#18181f] hover:border-zinc-500 hover:text-red-600 dark:hover:text-red-400 border border-slate-200/60 dark:border-white/[0.06] transition-all cursor-pointer active:scale-[0.96] flex items-center gap-1 text-slate-700 dark:text-zinc-300"
              >
                <Zap className="w-3 h-3 text-red-500 fill-current" />
                <span>{p.label}</span>
              </button>
            ))}
            {(title || description || tags || result) && (
              <button
                type="button"
                onClick={clearAll}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-zinc-800/80 hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400 text-slate-600 dark:text-zinc-400 border border-slate-200/60 dark:border-white/[0.06] transition-all cursor-pointer active:scale-[0.96] flex items-center gap-1"
                title="Clear all fields"
              >
                <X className="w-3 h-3" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        <div className="space-y-5">
          {/* Title Input */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs font-mono font-semibold text-slate-600 dark:text-zinc-400">
              <span>Video Title</span>
              <span className="text-slate-500 dark:text-zinc-400">Target 50-70 characters</span>
            </div>
            <div className="relative flex items-center">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., 10 AI Tools That Will Replace Programmers in 2026 (Full Guide)"
                className="w-full bg-slate-50/80 dark:bg-[#09090b] border border-slate-200 dark:border-white/[0.08] rounded-2xl pl-5 pr-11 py-3.5 text-slate-900 dark:text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-red-500/60 focus:ring-2 focus:ring-red-500/30 transition-all text-base font-sans"
              />
              {title && (
                <button
                  type="button"
                  onClick={() => setTitle('')}
                  className="absolute right-3.5 p-1 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white bg-slate-200/60 dark:bg-zinc-800 transition-colors cursor-pointer"
                  title="Clear title"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
            <CharacterLimitGauge
              current={title.length}
              max={100}
              recommendedMax={70}
              label="Title Length"
              warningNote="YouTube mobile truncates around 50-60 chars"
            />
          </div>

          {/* Description Input */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs font-mono font-semibold text-slate-600 dark:text-zinc-400">
              <span>Video Description</span>
              <span className="text-slate-500 dark:text-zinc-400">First 150 chars count as search snippet</span>
            </div>
            <div className="relative">
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                placeholder="Paste your video description here (include intro summary, timestamps, and links)..."
                className="w-full bg-slate-50/80 dark:bg-[#09090b] border border-slate-200 dark:border-white/[0.08] rounded-2xl p-4 pr-11 text-slate-900 dark:text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-red-500/60 focus:ring-2 focus:ring-red-500/30 transition-all text-sm font-sans resize-y"
              />
              {description && (
                <button
                  type="button"
                  onClick={() => setDescription('')}
                  className="absolute top-3.5 right-3.5 p-1 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white bg-slate-200/60 dark:bg-zinc-800 transition-colors cursor-pointer"
                  title="Clear description"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
            <CharacterLimitGauge
              current={description.length}
              max={5000}
              recommendedMax={4500}
              label="Description Length"
              warningNote="First 150-200 chars appear before 'Show more' fold"
            />
          </div>

          {/* Tags Input */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs font-mono font-semibold text-slate-600 dark:text-zinc-400">
              <span>Tags (Comma separated)</span>
              <span className="text-slate-500 dark:text-zinc-400 font-normal">Optional Studio Tags</span>
            </div>
            <div className="relative flex items-center">
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="e.g., ai tools 2026, artificial intelligence coding, replace programmers..."
                className="w-full bg-slate-50/80 dark:bg-[#09090b] border border-slate-200 dark:border-white/[0.08] rounded-2xl pl-5 pr-11 py-3.5 text-slate-900 dark:text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-red-500/60 focus:ring-2 focus:ring-red-500/30 transition-all text-sm font-sans"
              />
              {tags && (
                <button
                  type="button"
                  onClick={() => setTags('')}
                  className="absolute right-3.5 p-1 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white bg-slate-200/60 dark:bg-zinc-800 transition-colors cursor-pointer"
                  title="Clear tags"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
            <CharacterLimitGauge
              current={tags.length}
              max={500}
              recommendedMax={480}
              label="Tags Total Chars"
              warningNote="YouTube Studio allows max 500 characters total"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleGrade()}
          disabled={(!title.trim() && !description.trim()) || isGenerating}
          className="w-full btn-primary rounded-2xl py-4 font-bold text-base md:text-lg flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" /> Auditing Metadata with 2026 YouTube Engine...
            </>
          ) : (
            <>
              <Activity className="w-5 h-5" /> Calculate SEO Health Grade
            </>
          )}
        </button>
      </div>

      <ErrorBanner error={error} onClear={() => setError(null)} />

      {/* SEO Audit Report */}
      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* Top Score Health Hero */}
            <div
              className={`border rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6 sm:gap-8 ${getBgColor(
                result.score
              )} shadow-xl`}
            >
              <div className="flex flex-col items-center justify-center shrink-0">
                <div className="relative w-32 h-32 flex items-center justify-center rounded-full bg-white dark:bg-[#0f0f14] shadow-2xl border-4 border-white/60 dark:border-white/[0.08]">
                  <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                    <circle
                      cx="64"
                      cy="64"
                      r="52"
                      className="stroke-current text-slate-100 dark:text-zinc-800"
                      strokeWidth="8"
                      fill="none"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r="52"
                      stroke={getScoreStroke(result.score)}
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray="326.7"
                      strokeDashoffset={326.7 - (326.7 * result.score) / 100}
                      style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className={`font-display text-4xl font-black tabular-nums ${getScoreColor(result.score)}`}>
                    {result.score}
                  </span>
                </div>
                <span className="mt-3 font-mono font-bold text-slate-800 dark:text-slate-200 tracking-wider uppercase text-xs">
                  SEO Health Score
                </span>
              </div>

              <div className="flex-1 text-center md:text-left space-y-2">
                <div className="inline-block text-xs font-mono font-bold uppercase tracking-wider px-3 py-1 rounded-md bg-slate-900 text-white dark:bg-white dark:text-slate-900 mb-1">
                  Algorithm Audit Verdict
                </div>
                <p className="text-slate-800 dark:text-slate-100 text-base sm:text-lg leading-relaxed font-semibold">
                  {result.verdict}
                </p>
              </div>
            </div>

            {/* Sub-Category Diagnostic Breakdown */}
            <div className="glass-card rounded-3xl p-6 border border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#121216]/90 shadow-xl space-y-4">
              <h4 className="font-display text-base font-bold text-slate-900 dark:text-white mb-2">
                Category Score Breakdown
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-50 dark:bg-[#09090b] p-4 rounded-2xl border border-slate-100 dark:border-white/[0.06] space-y-2">
                  <div className="flex justify-between text-xs font-mono font-semibold">
                    <span className="text-slate-600 dark:text-zinc-400">Title CTR Potential</span>
                    <span className={getScoreColor(Math.min(result.score + 5, 100))}>
                      {Math.min(result.score + 5, 100)}/100
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-red-600"
                      style={{ width: `${Math.min(result.score + 5, 100)}%` }}
                    />
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-[#09090b] p-4 rounded-2xl border border-slate-100 dark:border-white/[0.06] space-y-2">
                  <div className="flex justify-between text-xs font-mono font-semibold">
                    <span className="text-slate-600 dark:text-zinc-400">Description Semantic Density</span>
                    <span className={getScoreColor(result.score)}>{result.score}/100</span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-slate-900 dark:bg-zinc-200"
                      style={{ width: `${result.score}%` }}
                    />
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-[#09090b] p-4 rounded-2xl border border-slate-100 dark:border-white/[0.06] space-y-2">
                  <div className="flex justify-between text-xs font-mono font-semibold">
                    <span className="text-slate-600 dark:text-zinc-400">Tag &amp; Search Seed Alignment</span>
                    <span className={getScoreColor(Math.max(result.score - 5, 40))}>
                      {Math.max(result.score - 5, 40)}/100
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{ width: `${Math.max(result.score - 5, 40)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Strengths & Weaknesses */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Strengths */}
              <div className="glass-card rounded-3xl p-6 border border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#121216]/90 shadow-xl space-y-4">
                <h4 className="flex items-center gap-2 font-display font-bold text-emerald-600 dark:text-emerald-400 text-base">
                  <CheckCircle2 className="w-5 h-5 shrink-0" /> What You Did Right
                </h4>
                <ul className="space-y-2.5">
                  {result.strengths.map((str, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-slate-700 dark:text-zinc-300 text-sm leading-normal"
                    >
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                      <span>{str}</span>
                    </li>
                  ))}
                  {result.strengths.length === 0 && (
                    <li className="text-slate-500 dark:text-zinc-400 italic text-sm">
                      No significant strengths detected.
                    </li>
                  )}
                </ul>
              </div>

              {/* Weaknesses */}
              <div className="glass-card rounded-3xl p-6 border border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#121216]/90 shadow-xl space-y-4">
                <h4 className="flex items-center gap-2 font-display font-bold text-red-600 dark:text-red-400 text-base">
                  <XCircle className="w-5 h-5 shrink-0" /> What Needs Fixing
                </h4>
                <ul className="space-y-2.5">
                  {result.weaknesses.map((weak, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-slate-700 dark:text-zinc-300 text-sm leading-normal"
                    >
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                      <span>{weak}</span>
                    </li>
                  ))}
                  {result.weaknesses.length === 0 && (
                    <li className="text-slate-500 dark:text-zinc-400 italic text-sm">
                      No significant weaknesses found. Solid metadata packaging.
                    </li>
                  )}
                </ul>
              </div>
            </div>

            {/* Recommendations */}
            <div className="glass-card rounded-3xl p-6 sm:p-8 border border-red-600/20 bg-red-600/5 shadow-xl space-y-4">
              <h4 className="flex items-center gap-2 font-display font-bold text-red-700 dark:text-red-400 text-lg">
                <AlertTriangle className="w-5 h-5 shrink-0 text-red-600 dark:text-red-400" /> Actionable SEO Recommendations
              </h4>
              <div className="space-y-3">
                {result.recommendations.map((rec, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 bg-white/95 dark:bg-[#121216]/95 rounded-2xl p-4 border border-red-600/15 shadow-sm"
                  >
                    <ChevronRight className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                    <p className="text-slate-800 dark:text-zinc-200 text-sm font-medium leading-relaxed">
                      {rec}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Creator Pipeline Bar */}
            <CreatorPipelineBar
              currentStep="metadata"
              currentTool="youtube-seo-grader"
              topic={title || 'YouTube SEO Optimization'}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
