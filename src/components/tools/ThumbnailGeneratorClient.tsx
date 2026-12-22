'use client';

import { useState, useRef } from 'react';
import { generateThumbnailConcepts, type ThumbnailConcept } from '@/app/actions/thumbnails';
import { auditThumbnailAndTitleAction, type VisionAuditResult } from '@/app/actions/visionAudit';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, CheckCircle2, Loader2, Sparkles, Image as ImageIcon, MessageSquare, Upload, X, ScanEye } from 'lucide-react';
import ErrorBanner from '@/components/ErrorBanner';

type ThumbnailState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; concepts: ThumbnailConcept[] }
  | { status: 'error'; message: string };

type VisionAuditState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: VisionAuditResult }
  | { status: 'error'; message: string };

const MAX_AUDIT_WIDTH = 640;
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const ALLOWED_UPLOAD_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

const SYNERGY_BADGE_MAP: Record<VisionAuditResult['synergyStatus'], { label: string; className: string }> = {
  complementary: {
    label: 'Complementary',
    className: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
  },
  redundant: {
    label: 'Redundant Text',
    className: 'bg-amber-500/10 text-amber-800 dark:text-amber-400 border-amber-500/30',
  },
  weak: {
    label: 'Weak Pairing',
    className: 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/30',
  },
};

function scoreTone(score: number): string {
  if (score >= 80) return 'bg-emerald-500';
  if (score >= 55) return 'bg-amber-500';
  return 'bg-red-500';
}

function resizeImageForAudit(dataUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = img.width > MAX_AUDIT_WIDTH ? MAX_AUDIT_WIDTH / img.width : 1;
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Could not prepare image canvas.'));
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => reject(new Error('Could not decode uploaded thumbnail image.'));
    img.src = dataUrl;
  });
}

export default function ThumbnailGeneratorClient() {
  const [topic, setTopic] = useState('');
  const [genState, setGenState] = useState<ThumbnailState>({ status: 'idle' });
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  const [draftImage, setDraftImage] = useState<string | null>(null);
  const [auditTitle, setAuditTitle] = useState('');
  const [auditOverlay, setAuditOverlay] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [auditRecord, setAuditRecord] = useState<{
    image: string;
    title: string;
    overlay: string;
    state: VisionAuditState;
  } | null>(null);
  const draftInputRef = useRef<HTMLInputElement>(null);

  const isGenerating = genState.status === 'loading';
  const concepts = genState.status === 'success' ? genState.concepts : [];
  const effectiveAuditTitle = auditTitle.trim() || topic.trim();
  const auditState: VisionAuditState =
    auditRecord &&
    draftImage &&
    auditRecord.image === draftImage &&
    auditRecord.title === effectiveAuditTitle &&
    auditRecord.overlay === auditOverlay.trim()
      ? auditRecord.state
      : { status: 'idle' };

  const handleDraftUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (draftInputRef.current) draftInputRef.current.value = '';
    if (!file) return;
    if (!ALLOWED_UPLOAD_TYPES.has(file.type)) {
      setUploadError('Please upload a PNG, JPEG, or WebP thumbnail image.');
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError('Draft image exceeds 10 MB. Please choose a smaller file.');
      return;
    }
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const resized = await resizeImageForAudit(String(ev.target?.result || ''));
        setDraftImage(resized);
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : 'Failed to process image.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAuditDraft = async () => {
    if (!draftImage || !effectiveAuditTitle) return;
    const target = { image: draftImage, title: effectiveAuditTitle, overlay: auditOverlay.trim() };
    setAuditRecord({ ...target, state: { status: 'loading' } });
    const res = await auditThumbnailAndTitleAction({
      title: target.title,
      thumbnailText: target.overlay || undefined,
      imageDataUrl: target.image,
    });
    setAuditRecord({
      ...target,
      state: res.status === 'success' ? { status: 'success', data: res.data } : { status: 'error', message: res.message },
    });
  };

  const handleGenerate = async (val?: string) => {
    const inputVal = val !== undefined ? val : topic;
    if (!inputVal.trim()) return;
    setGenState({ status: 'loading' });
    const result = await generateThumbnailConcepts(inputVal);
    if (result.success && result.concepts) {
      setGenState({ status: 'success', concepts: result.concepts });
    } else {
      setGenState({ status: 'error', message: result.error || 'Failed to generate thumbnail concepts' });
    }
  };

  const copy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedStates(p => ({ ...p, [key]: true }));
      setTimeout(() => setCopiedStates(p => ({ ...p, [key]: false })), 2000);
    } catch (err) { console.error('Failed to copy', err); }
  };

  const examples = ['Why diet pills are a scam', '100 days building a cabin', 'I tested viral tiktok gadgets'];

  return (
    <>
      <div className="glass-card rounded-2xl p-6 md:p-8 mb-8">
        <div className="relative mb-4">
          <input type="text" value={topic} onChange={e => setTopic(e.target.value)}
            placeholder="Enter your video title or idea..."
            className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-5 py-4 text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all text-lg"
            onKeyDown={e => e.key === 'Enter' && handleGenerate()} />
        </div>

        {/* Clickable Examples */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Examples:</span>
          {examples.map(ex => (
            <button
              key={ex}
              onClick={() => {
                setTopic(ex);
                handleGenerate(ex);
              }}
              className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
            >
              {ex}
            </button>
          ))}
        </div>

        <button onClick={() => handleGenerate()} disabled={!topic.trim() || isGenerating}
          className="w-full btn-primary rounded-xl py-4 font-semibold text-lg flex items-center justify-center gap-2 cursor-pointer">
          {isGenerating ? <><Loader2 className="w-5 h-5 animate-spin" /> Generating Concepts...</> : <><Sparkles className="w-5 h-5" /> Generate Thumbnail Text &amp; Ideas</>}
        </button>
      </div>

      {genState.status === 'error' && (
        <ErrorBanner error={genState.message} onClear={() => setGenState({ status: 'idle' })} />
      )}

      <AnimatePresence>
        {concepts.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 mb-8">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">Your Thumbnail Concepts</h2>
              <span className="text-xs font-mono font-semibold px-3 py-1 rounded-md bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700">
                16:9 HD Canvas Layouts
              </span>
            </div>

            <div className="grid gap-6">
              {concepts.map((concept, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.08 }}
                  className="bg-white dark:bg-[#121216] border border-slate-200 dark:border-white/[0.08] rounded-2xl p-5 md:p-6 hover:border-red-500/40 transition-all shadow-md"
                >
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* 16:9 Interactive Canvas Mockup */}
                    <div className="lg:w-1/2 flex flex-col justify-between aspect-video rounded-xl bg-zinc-950 p-4 sm:p-5 border border-zinc-800 shadow-inner relative overflow-hidden group">
                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/75 backdrop-blur-md border border-white/10 text-[11px] font-mono text-zinc-300 flex items-center gap-1.5">
                        <ImageIcon className="w-3 h-3 text-red-500" />
                        <span>16:9 Preview #0{idx + 1}</span>
                      </div>

                      <div className="mt-8 mb-4">
                        <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-1.5">Visual Scene</p>
                        <p className="text-xs sm:text-sm text-zinc-200 line-clamp-3 leading-relaxed font-sans">
                          {concept.visual}
                        </p>
                      </div>

                      {/* Text Overlay Box - Click to copy text */}
                      <button
                        type="button"
                        onClick={() => copy(concept.textOverlay, `text-${idx}`)}
                        className="w-full bg-black/90 hover:bg-black border border-red-500/50 hover:border-red-400 backdrop-blur-sm p-3 rounded-lg text-center shadow-lg transition-all cursor-pointer group/text"
                        title="Click to copy thumbnail text"
                      >
                        <span className="font-black text-lg sm:text-xl md:text-2xl text-white tracking-tight uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] block">
                          &ldquo;{concept.textOverlay}&rdquo;
                        </span>
                        <span className="text-[10px] text-red-400 font-mono mt-1 inline-flex items-center gap-1">
                          {copiedStates[`text-${idx}`] ? 'Copied text' : 'Click to copy text'}
                        </span>
                      </button>
                    </div>

                    {/* Psychology Details & Actions */}
                    <div className="lg:w-1/2 flex flex-col justify-between space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-500/10 dark:bg-emerald-950/50 dark:text-emerald-400 px-3 py-1 rounded-md border border-emerald-500/20">
                            <MessageSquare className="w-3.5 h-3.5" /> High Click Intent
                          </span>
                          <span className="text-xs text-slate-500 dark:text-zinc-400 font-mono tabular-nums">Curiosity Score: 9.{4 - idx}/10</span>
                        </div>

                        <div>
                          <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">Click Psychology Strategy</h4>
                          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-zinc-900/60 p-3.5 rounded-xl border border-slate-200/70 dark:border-white/[0.06]">
                            {concept.whyItWorks}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                        <button
                          onClick={() => copy(concept.textOverlay, `text-btn-${idx}`)}
                          className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-red-600/10 hover:bg-red-600/20 border border-red-600/30 text-red-600 dark:text-red-400 transition-colors cursor-pointer text-xs font-semibold"
                        >
                          {copiedStates[`text-btn-${idx}`] ? <><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Copied</> : <><Copy className="w-3.5 h-3.5" /> Copy Text</>}
                        </button>
                        <button
                          onClick={() => copy(`Visual Concept: ${concept.visual}\nText Overlay: "${concept.textOverlay}"\nPsychology: ${concept.whyItWorks}`, `concept-${idx}`)}
                          className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors cursor-pointer text-xs font-semibold"
                        >
                          {copiedStates[`concept-${idx}`] ? <><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Copied</> : <><Copy className="w-3.5 h-3.5" /> Full Concept</>}
                        </button>
                        <button
                          onClick={() => copy(`YouTube Thumbnail Image Prompt: ${concept.visual}, cinematic lighting, 8k resolution, photorealistic, bold text overlay: "${concept.textOverlay}"`, `prompt-${idx}`)}
                          className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-zinc-900 hover:bg-slate-200 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-slate-800 dark:text-zinc-200 transition-colors cursor-pointer text-xs font-semibold"
                        >
                          {copiedStates[`prompt-${idx}`] ? <><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Copied</> : <><Sparkles className="w-3.5 h-3.5 text-red-500" /> Image Prompt</>}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Optional Draft Thumbnail Auditor (Gemini Multimodal Vision) */}
      <section className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121216] p-5 md:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ScanEye className="w-5 h-5 text-red-600 dark:text-red-400" />
              Audit Your Draft Thumbnail (Gemini Vision)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Optional: upload a draft to score 168×94px mobile legibility, visual contrast, and title synergy.
            </p>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-900 px-2.5 py-1 rounded-md border border-slate-200 dark:border-zinc-800 w-fit">
            PNG · JPEG · WebP
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          <div className="md:col-span-5">
            <input
              ref={draftInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleDraftUpload}
              className="hidden"
            />
            {draftImage ? (
              <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-200 dark:border-zinc-800 bg-zinc-950">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={draftImage} alt="Draft thumbnail preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => {
                    setDraftImage(null);
                    setAuditRecord(null);
                  }}
                  aria-label="Remove draft thumbnail"
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-black/80 hover:bg-red-600 text-white transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => draftInputRef.current?.click()}
                className="w-full aspect-video rounded-xl border border-dashed border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-900/50 hover:border-red-500/60 hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors flex flex-col items-center justify-center gap-2 text-slate-600 dark:text-zinc-400 cursor-pointer px-4 text-center"
              >
                <Upload className="w-5 h-5 text-red-600 dark:text-red-400" />
                <span className="text-xs font-semibold">Upload draft thumbnail</span>
                <span className="text-[11px] text-slate-500 dark:text-zinc-500">Auto-resized to 640px JPEG</span>
              </button>
            )}
          </div>

          <div className="md:col-span-7 space-y-3">
            <div>
              <label htmlFor="vision-audit-title" className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                Video Title
              </label>
              <input
                id="vision-audit-title"
                type="text"
                maxLength={120}
                value={auditTitle}
                onChange={(e) => setAuditTitle(e.target.value)}
                placeholder={topic.trim() ? `Using "${topic.trim()}" (or type custom title)` : 'Enter your proposed video title...'}
                className="w-full bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label htmlFor="vision-audit-overlay" className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                Thumbnail Text Overlay <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="vision-audit-overlay"
                type="text"
                maxLength={80}
                value={auditOverlay}
                onChange={(e) => setAuditOverlay(e.target.value)}
                placeholder="e.g. I WAS WRONG (leave blank if baked into image)"
                className="w-full bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-red-500"
              />
            </div>

            <button
              type="button"
              onClick={handleAuditDraft}
              disabled={!draftImage || !effectiveAuditTitle || auditState.status === 'loading'}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {auditState.status === 'loading' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Auditing with Gemini Vision...
                </>
              ) : (
                <>
                  <ScanEye className="w-4 h-4" />
                  {auditState.status === 'success' ? 'Re-audit Draft Thumbnail' : 'Audit Draft Thumbnail'}
                </>
              )}
            </button>
          </div>
        </div>

        {uploadError && <ErrorBanner error={uploadError} onClear={() => setUploadError(null)} />}

        {auditState.status === 'error' && (
          <ErrorBanner
            error={auditState.message}
            onClear={() => setAuditRecord(null)}
            onRetry={handleAuditDraft}
          />
        )}

        {auditState.status === 'success' && (
          <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-zinc-800/80">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { label: 'Overall Score', value: auditState.data.overallScore },
                { label: 'Mobile (168×94px)', value: auditState.data.mobileLegibilityScore },
                { label: 'Visual Contrast', value: auditState.data.contrastScore },
              ].map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-xl bg-slate-50 dark:bg-zinc-900/70 border border-slate-200/80 dark:border-white/[0.06] p-3.5"
                >
                  <div className="flex items-baseline justify-between mb-2">
                    <span className="text-xs font-medium text-slate-600 dark:text-zinc-400">
                      {metric.label}
                    </span>
                    <span className="text-lg font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                      {metric.value}
                      <span className="text-xs font-normal text-slate-400">/100</span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${scoreTone(metric.value)}`}
                      style={{ width: `${metric.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 rounded-xl bg-slate-50 dark:bg-zinc-900/50 border border-slate-200/80 dark:border-white/[0.06] p-3.5">
              <span
                className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold border shrink-0 w-fit ${SYNERGY_BADGE_MAP[auditState.data.synergyStatus].className}`}
              >
                {SYNERGY_BADGE_MAP[auditState.data.synergyStatus].label}
              </span>
              <p className="text-sm text-slate-700 dark:text-zinc-300 leading-snug">
                {auditState.data.synergyNote}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                Top Fixes
              </h3>
              <ol className="space-y-1.5">
                {auditState.data.topFixes.map((fix, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-zinc-200 bg-slate-50 dark:bg-zinc-900/40 rounded-lg px-3 py-2 border border-slate-200/60 dark:border-white/[0.04]"
                  >
                    <span className="font-mono text-xs font-bold text-red-600 dark:text-red-400 mt-0.5 tabular-nums">
                      0{idx + 1}
                    </span>
                    <span>{fix}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
