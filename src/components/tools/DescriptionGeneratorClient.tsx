'use client';

import { useState } from 'react';
import { generateDescriptionOnly } from '@/app/actions/descriptions';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlignLeft,
  Copy,
  CheckCircle2,
  Loader2,
  Sparkles,
  RotateCcw,
  Eye,
  Award,
  Check,
  AlertTriangle,
  Edit3,
  X,
  Zap,
} from 'lucide-react';
import ErrorBanner from '@/components/ErrorBanner';
import { useToast } from '@/components/ToastProvider';
import { CharacterLimitGauge } from './CharacterLimitGauge';
import CreatorPipelineBar from './CreatorPipelineBar';
import UrlTopicSync from './UrlTopicSync';

interface DescriptionGeneratorClientProps {
  niche?: string;
  initialTopic?: string;
}

export default function DescriptionGeneratorClient({ niche, initialTopic }: DescriptionGeneratorClientProps) {
  const [topic, setTopic] = useState(initialTopic || '');
  const [isGenerating, setIsGenerating] = useState(false);
  const [description, setDescription] = useState('');
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const handleGenerate = async (val?: string, isRegenerate = false) => {
    const inputVal = val !== undefined ? val : topic;
    if (!inputVal.trim()) return;
    setIsGenerating(true);
    const exclude = isRegenerate ? description : '';
    setDescription('');
    setError(null);
    const result = await generateDescriptionOnly(inputVal, exclude, niche);
    if (result.success && result.description) setDescription(result.description);
    else setError(result.error || 'Failed to generate description');
    setIsGenerating(false);
  };

  const stripMarkdown = (text: string) => text.replace(/\*\*(.*?)\*\*/g, '$1');

  const copy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedStates((p) => ({ ...p, [key]: true }));
      showToast('Copied description to clipboard', 'success');
      setTimeout(() => setCopiedStates((p) => ({ ...p, [key]: false })), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
      showToast('Failed to copy to clipboard', 'error');
    }
  };

  const renderFormattedText = (text: string) => {
    if (!text) return null;
    const parts = text.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        return <strong key={index} className="text-slate-900 font-bold dark:text-white">{part}</strong>;
      }
      return part;
    });
  };

  const analyzeDescription = (desc: string) => {
    let score = 50;
    const charCount = desc.length;
    const checks = {
      length: { passed: false, text: 'Write a comprehensive description (1000+ chars)', color: 'text-slate-500 dark:text-slate-400' },
      links: { passed: false, text: 'Include social media, subscription, or affiliate links', color: 'text-slate-500 dark:text-slate-400' },
      hashtags: { passed: false, text: 'Add 3-5 relevant hashtags at the bottom', color: 'text-slate-500 dark:text-slate-400' },
      snippet: { passed: false, text: 'Front-load keywords in the first 150 characters', color: 'text-slate-500 dark:text-slate-400' },
    };

    if (charCount >= 1000 && charCount <= 4000) {
      score += 15;
      checks.length = { passed: true, text: `Good length (${charCount} characters)`, color: 'text-green-400' };
    } else if (charCount > 4000) {
      checks.length = { passed: false, text: 'Getting close to YouTube\'s 5000 character limit', color: 'text-yellow-400' };
    } else {
      checks.length = { passed: false, text: 'Too short (add chapters, links, or outlines)', color: 'text-slate-500 dark:text-slate-400' };
    }

    if (/https?:\/\/[^\s]+/.test(desc)) {
      score += 10;
      checks.links = { passed: true, text: 'Includes external links (good for conversions)', color: 'text-green-400' };
    }

    const hashtagCount = (desc.match(/#[a-zA-Z0-9_]+/g) || []).length;
    if (hashtagCount >= 3 && hashtagCount <= 5) {
      score += 10;
      checks.hashtags = { passed: true, text: `Perfect hashtag count (${hashtagCount} tags)`, color: 'text-green-400' };
    } else if (hashtagCount > 15) {
      checks.hashtags = { passed: false, text: 'Too many hashtags (more than 15 will be ignored)', color: 'text-red-400' };
    } else {
      checks.hashtags = { passed: false, text: 'Add 3-5 hashtags at the bottom', color: 'text-slate-500 dark:text-slate-400' };
    }

    if (charCount > 155) {
      const first150 = desc.slice(0, 150).toLowerCase();
      const hasAction = ['video', 'learn', 'show', 'tutorial', 'in this', 'how to', 'guide', 'review'].some(w => first150.includes(w));
      if (hasAction) {
        score += 15;
        checks.snippet = { passed: true, text: 'First 150 characters are highly descriptive', color: 'text-green-400' };
      }
    }

    return { score: Math.min(score, 100), checks };
  };

  const { score, checks } = description ? analyzeDescription(description) : { score: 0, checks: null };
  const getExamples = () => {
    if (niche === 'education') return ['Photosynthesis Explained', 'How to Write an Essay', 'History of Rome', 'Math Shortcuts'];
    if (niche === 'tech') return ['Flagship Phone Review', 'Best Creator Laptops', 'Mechanical Keyboard Build', 'Programming Setup'];
    return ['How To Bake Cake', 'iPhone 16 Review', 'Learn Piano Free', 'Paris Travel Guide'];
  };

  const [previewMode, setPreviewMode] = useState<'snippet' | 'watch_page'>('watch_page');
  const [showFullWatchDesc, setShowFullWatchDesc] = useState(false);

  const TRENDING_CHIPS = [
    'AI Agents Workflow Guide',
    'Minecraft 100 Days Hardcore',
    '10-Minute High-Protein Meals',
    '24 Hours in Tokyo Solo',
    'Dividend Portfolio at 25',
    'Fix YouTube Studio Retention',
  ];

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
            Enter your video topic or title
          </label>
          <span className="text-xs font-mono font-medium text-slate-600 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-800/80 px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-zinc-700/60 hidden sm:inline-flex">
            5,000 Char Studio Max • Timestamps &amp; CTAs
          </span>
        </div>

        <div className="relative flex items-center">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={
              niche
                ? `Enter your ${niche} video topic or title...`
                : 'e.g., 24 Hours in Tokyo on a Budget, 10-Minute High-Protein Meals, Minecraft 100 Days Survival...'
            }
            className="w-full pl-5 pr-12 py-4 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#09090b] text-slate-900 dark:text-slate-100 placeholder:text-slate-500 text-base md:text-lg focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500/60 dark:shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)] outline-none transition-all font-sans"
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

          <button
            type="submit"
            disabled={isGenerating || !topic.trim()}
            className="btn-primary w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm md:text-base flex items-center justify-center gap-2 shrink-0 cursor-pointer shadow-lg active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Generating Description...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> Generate Description
              </>
            )}
          </button>
        </div>
      </form>

      {/* Error Alert */}
      {error && <ErrorBanner error={error} onClear={() => setError(null)} />}

      {/* Results Workspace */}
      <AnimatePresence>
        {description && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <AlignLeft className="w-5 h-5 text-red-600 dark:text-red-400" />
                  <span>Studio Description Package</span>
                </h2>
                <button
                  type="button"
                  onClick={() => handleGenerate(undefined, true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-zinc-900 hover:bg-slate-200 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-800 text-xs font-semibold text-slate-700 dark:text-zinc-300 transition-colors cursor-pointer active:scale-[0.96]"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Regenerate
                </button>
              </div>

              <button
                type="button"
                onClick={() => copy(stripMarkdown(description), 'desc')}
                aria-label="Copy description"
                className="copy-btn cursor-pointer px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 bg-red-600/10 text-red-600 dark:text-red-400 border border-red-600/30 hover:bg-red-600/20 transition-all active:scale-[0.96]"
              >
                {copiedStates['desc'] ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Copied to Clipboard
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" /> Copy Description
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Description Output & Editor */}
              <div className="lg:col-span-7 space-y-4">
                <CharacterLimitGauge
                  current={description.length}
                  max={5000}
                  recommendedMax={4500}
                  label="Studio Description Length"
                  warningNote="First 150-200 chars appear before 'Show more' fold"
                />

                {/* Mobile vs Desktop Cutoff Ruler */}
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0b0b0e] border border-slate-200/80 dark:border-white/[0.06] text-xs font-mono space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-zinc-400">
                    <span className="font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-300">
                      YouTube Studio Fold Cutoff Ruler
                    </span>
                    <span className="text-slate-500 dark:text-zinc-500">5,000 Studio Cap</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
                    <div
                      className={`p-2 rounded-xl border transition-all ${
                        description.length <= 150
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-400 font-bold shadow-xs'
                          : 'bg-slate-100 dark:bg-zinc-900/80 border-slate-200 dark:border-zinc-800 text-slate-500 dark:text-zinc-400'
                      }`}
                    >
                      <span className="block font-semibold">0-150 chars</span>
                      <span>Mobile Fold</span>
                    </div>
                    <div
                      className={`p-2 rounded-xl border transition-all ${
                        description.length > 150 && description.length <= 200
                          ? 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-400 font-bold shadow-xs'
                          : 'bg-slate-100 dark:bg-zinc-900/80 border-slate-200 dark:border-zinc-800 text-slate-500 dark:text-zinc-400'
                      }`}
                    >
                      <span className="block font-semibold">151-200 chars</span>
                      <span>Desktop Fold</span>
                    </div>
                    <div
                      className={`p-2 rounded-xl border transition-all ${
                        description.length > 200 && description.length <= 5000
                          ? 'bg-red-600/10 border-red-600/30 text-red-700 dark:text-red-400 font-bold shadow-xs'
                          : description.length > 5000
                          ? 'bg-rose-500/20 border-rose-500/40 text-rose-600 dark:text-rose-400 font-bold shadow-xs'
                          : 'bg-slate-100 dark:bg-zinc-900/80 border-slate-200 dark:border-zinc-800 text-slate-500 dark:text-zinc-400'
                      }`}
                    >
                      <span className="block font-semibold">
                        {description.length > 5000 ? 'Exceeds 5,000' : '201-5,000 chars'}
                      </span>
                      <span>{description.length > 5000 ? 'Hard Cutoff' : 'Full Body'}</span>
                    </div>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-5 flex flex-col group border border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#121216]/90 shadow-xl">
                  <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 mb-3 font-mono border-b dark:border-zinc-800 pb-2.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          !isEditing
                            ? 'bg-red-600/10 text-red-600 dark:text-red-400 border border-red-600/30 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        Formatted Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditing(true)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                          isEditing
                            ? 'bg-red-600/10 text-red-600 dark:text-red-400 border border-red-600/30 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        <Edit3 className="w-3 h-3" /> Edit In-Place
                      </button>
                    </div>
                    <span className="font-mono text-slate-500 dark:text-zinc-400">
                      {description.split(/\s+/).filter(Boolean).length} words • {description.length} chars
                    </span>
                  </div>

                  {isEditing ? (
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={15}
                      className="w-full bg-slate-50 dark:bg-[#09090b] p-4 rounded-xl border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-slate-100 font-mono text-sm leading-relaxed focus:ring-2 focus:ring-red-500/40 focus:border-red-500 outline-none resize-y"
                      placeholder="Write or edit your description..."
                    />
                  ) : (
                    <div className="whitespace-pre-wrap text-slate-700 dark:text-slate-200 leading-relaxed text-[0.95rem] select-text">
                      {renderFormattedText(description)}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Live YouTube Studio Simulator & SEO Score */}
              <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
                {/* Simulator Mode Switcher Card */}
                <div className="bg-[#0f0f12] border border-white/[0.08] rounded-2xl p-5 shadow-2xl text-white space-y-4">
                  <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                    <span className="font-display text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-zinc-300">
                      <Eye className="w-3.5 h-3.5 text-red-400" />
                      YouTube Studio Simulator
                    </span>
                    <div className="flex items-center gap-1 bg-black/40 p-0.5 rounded-lg border border-white/[0.05]">
                      <button
                        type="button"
                        onClick={() => setPreviewMode('watch_page')}
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-md transition-all cursor-pointer ${
                          previewMode === 'watch_page'
                            ? 'bg-red-600/20 text-red-300 font-bold border border-red-500/30'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        Watch Page Fold
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewMode('snippet')}
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-md transition-all cursor-pointer ${
                          previewMode === 'snippet'
                            ? 'bg-red-600/20 text-red-300 font-bold border border-red-500/30'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        Search Snippet
                      </button>
                    </div>
                  </div>

                  {previewMode === 'watch_page' ? (
                    <div className="space-y-3">
                      <div className="bg-[#1f1f23] rounded-xl p-3.5 text-xs text-zinc-200 border border-white/[0.04]">
                        <div className="font-semibold text-zinc-400 text-[11px] mb-1.5 font-mono">
                          124K views • 2 days ago • #YouTubeSEO #Creator
                        </div>
                        <div className="whitespace-pre-line text-zinc-200 text-xs leading-relaxed">
                          {showFullWatchDesc
                            ? stripMarkdown(description)
                            : stripMarkdown(description).slice(0, 180)}
                        </div>
                        {stripMarkdown(description).length > 180 && (
                          <button
                            type="button"
                            onClick={() => setShowFullWatchDesc(!showFullWatchDesc)}
                            className="mt-2 text-xs font-bold text-zinc-300 hover:text-white underline cursor-pointer"
                          >
                            {showFullWatchDesc ? 'Show less' : '...Show more (Viewer Fold)'}
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] text-zinc-400 leading-normal">
                        <strong>The Fold Law:</strong> Only text above &quot;...Show more&quot; is visible without scrolling or expanding. Place your primary CTA and affiliate links there.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex gap-3 bg-[#18181b] p-3 rounded-xl border border-white/[0.04]">
                        <div className="w-28 aspect-video bg-zinc-900 rounded-lg relative overflow-hidden flex items-center justify-center border border-zinc-800 shrink-0">
                          <div className="w-6 h-6 rounded-full bg-red-600 flex items-center justify-center shadow-lg">
                            <div className="w-0 h-0 border-t-[4px] border-t-transparent border-b-[4px] border-b-transparent border-l-[7px] border-l-white ml-0.5" />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-semibold leading-snug line-clamp-1 text-blue-400">
                            {topic ? topic : 'Optimized YouTube Video Title'}
                          </h4>
                          <div className="text-[10px] text-zinc-400 mt-0.5">
                            FreeViralKit Academy • 128K views
                          </div>
                          <p className="text-[10px] text-zinc-300 mt-1 leading-normal line-clamp-2 italic">
                            {stripMarkdown(description).slice(0, 140)}...
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* SEO Score Gauge */}
                <div className="glass-card rounded-2xl p-6 border border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#121216]/90 shadow-xl">
                  <div className="flex items-center gap-2 mb-4">
                    <Award className="w-5 h-5 text-red-600 dark:text-red-400" />
                    <h3 className="font-display font-bold text-slate-800 dark:text-slate-200">
                      SEO &amp; Structure Score
                    </h3>
                  </div>

                  <div className="flex items-center gap-5 mb-5 pb-4 border-b border-slate-100 dark:border-zinc-800">
                    {/* Circle Score Gauge */}
                    <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="32"
                          cy="32"
                          r="28"
                          stroke="#f1f5f9"
                          strokeWidth="6"
                          fill="transparent"
                          className="dark:stroke-zinc-800"
                        />
                        <circle
                          cx="32"
                          cy="32"
                          r="28"
                          stroke="url(#crimsonGrad)"
                          strokeWidth="6"
                          fill="transparent"
                          strokeDasharray={175}
                          strokeDashoffset={175 - (175 * score) / 100}
                          strokeLinecap="round"
                        />
                        <defs>
                          <linearGradient id="crimsonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#dc2626" />
                            <stop offset="100%" stopColor="#ef4444" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <span className="absolute font-mono text-base font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                        {score}
                      </span>
                    </div>

                    <div>
                      <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
                        {score >= 80 ? 'Strong Description Layout' : score >= 65 ? 'Solid Structure' : 'Needs More Sections'}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Tested against current YouTube crawl &amp; indexing rules.
                      </p>
                    </div>
                  </div>

                  {/* Checklist */}
                  {checks && (
                    <div className="space-y-3">
                      {(Object.keys(checks) as (keyof typeof checks)[]).map((key) => {
                        const check = checks[key];
                        return (
                          <div key={key} className="flex items-start gap-2.5 text-xs">
                            {check.passed ? (
                              <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                            ) : (
                              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                            )}
                            <span
                              className={
                                check.passed
                                  ? 'text-slate-700 dark:text-slate-300 font-medium'
                                  : 'text-slate-500 dark:text-slate-400'
                              }
                            >
                              {check.text}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Publishing Workflow Pipeline */}
            <CreatorPipelineBar
              currentStep="metadata"
              currentTool="youtube-description-generator"
              topic={topic}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
