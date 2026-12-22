'use client';

import { useState, useRef } from 'react';
import { generateABTestPack } from '@/app/actions/abTest';
import { auditThumbnailAndTitleAction, type VisionAuditResult } from '@/app/actions/visionAudit';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, Copy, CheckCircle2, RotateCcw, ScanEye, Loader2 } from 'lucide-react';
import ErrorBanner from '@/components/ErrorBanner';
import { type ABTestVariant } from './ab-test/types';
import ABTestForm from './ab-test/ABTestForm';
import ABTestVariantCards from './ab-test/ABTestVariantCards';
import MobileFeedSimulator from './ab-test/MobileFeedSimulator';

type VisionAuditState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: VisionAuditResult }
  | { status: 'error'; message: string };

const MAX_AUDIT_WIDTH = 640;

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

export default function ABTestGeneratorClient() {
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [variants, setVariants] = useState<ABTestVariant[]>([]);
  const [activeVariantId, setActiveVariantId] = useState<'A' | 'B' | 'C'>('A');
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  const [error, setError] = useState<string | null>(null);
  const [feedTheme, setFeedTheme] = useState<'dark' | 'light'>('dark');
  const [variantImages, setVariantImages] = useState<{ A?: string; B?: string; C?: string }>({});
  const [auditRecord, setAuditRecord] = useState<{
    variantId: 'A' | 'B' | 'C';
    title: string;
    image: string;
    state: VisionAuditState;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerate = async (isRegenerate = false) => {
    if (!topic.trim()) return;
    setIsGenerating(true);
    setError(null);
    const excludeTitles = isRegenerate ? variants.map((v) => v.title) : [];

    const result = await generateABTestPack(topic, excludeTitles);
    if (result.success && result.variants) {
      setVariants(result.variants);
      setActiveVariantId('A');
    } else {
      setError(result.error || 'Failed to generate A/B test pack');
    }
    setIsGenerating(false);
  };

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedStates((prev) => ({ ...prev, [key]: true }));
      setTimeout(() => setCopiedStates((prev) => ({ ...prev, [key]: false })), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const copyFullStudioPack = () => {
    if (variants.length === 0) return;
    const text = `=== YOUTUBE STUDIO 3-WAY A/B TEST PACK ===
Topic: ${topic}

[VARIANT A - CURIOSITY GAP]
Title: ${variants[0]?.title}
Thumbnail Text: ${variants[0]?.thumbnailText}
Visual Scene: ${variants[0]?.visualConcept}

[VARIANT B - CONTRARIAN / SHOCK]
Title: ${variants[1]?.title}
Thumbnail Text: ${variants[1]?.thumbnailText}
Visual Scene: ${variants[1]?.visualConcept}

[VARIANT C - METRIC PROOF & TRANSFORMATION]
Title: ${variants[2]?.title}
Thumbnail Text: ${variants[2]?.thumbnailText}
Visual Scene: ${variants[2]?.visualConcept}

Generated with FreeViralKit.com (100% Free YouTube SEO)`;
    copyText(text, 'full-pack');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setVariantImages((prev) => ({ ...prev, [activeVariantId]: dataUrl }));
      };
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImageForVariant = (variantId: 'A' | 'B' | 'C') => {
    setVariantImages((prev) => {
      const next = { ...prev };
      delete next[variantId];
      return next;
    });
  };

  const activeVariant = variants.find((v) => v.id === activeVariantId) || variants[0];
  const activeImage = variantImages[activeVariantId];
  const auditState: VisionAuditState =
    auditRecord &&
    activeVariant &&
    activeImage &&
    auditRecord.variantId === activeVariantId &&
    auditRecord.title === activeVariant.title &&
    auditRecord.image === activeImage
      ? auditRecord.state
      : { status: 'idle' };

  const handleAudit = async () => {
    if (!activeImage || !activeVariant) return;
    const target = {
      variantId: activeVariantId,
      title: activeVariant.title,
      image: activeImage,
    };
    setAuditRecord({ ...target, state: { status: 'loading' } });
    try {
      const compactImage = await resizeImageForAudit(activeImage);
      const res = await auditThumbnailAndTitleAction({
        title: activeVariant.title,
        thumbnailText: activeVariant.thumbnailText,
        imageDataUrl: compactImage,
      });
      setAuditRecord({
        ...target,
        state: res.status === 'success' ? { status: 'success', data: res.data } : { status: 'error', message: res.message },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not prepare image for audit.';
      setAuditRecord({ ...target, state: { status: 'error', message } });
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-10">
      {/* 1. Search and Input Form */}
      <ABTestForm
        topic={topic}
        setTopic={setTopic}
        isGenerating={isGenerating}
        onGenerate={handleGenerate}
      />

      {/* 2. Error & System Status HUD */}
      <ErrorBanner
        error={error}
        onClear={() => setError(null)}
        onRetry={() => handleGenerate(false)}
      />

      {/* 3. Generated 3-Way Deck and Simulator */}
      <AnimatePresence>
        {variants.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
            className="space-y-10"
          >
            {/* Header & 1-Click Studio Exporter */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-[#121216] p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-sm">
              <div>
                <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Layers className="w-6 h-6 text-red-600 dark:text-red-400" />
                  Your 3-Way YouTube Studio A/B Test Pack
                </h2>
                <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  Three distinct angles ready to upload into YouTube Studio&apos;s &ldquo;Test &amp; Compare&rdquo; modal.
                </p>
              </div>

              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={copyFullStudioPack}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/20 cursor-pointer transition-all active:scale-95"
                >
                  {copiedStates['full-pack'] ? <CheckCircle2 className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                  {copiedStates['full-pack'] ? 'Copied Full A/B Pack' : '1-Click Copy All to Studio'}
                </button>

                <button
                  type="button"
                  onClick={() => handleGenerate(true)}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
                  title="Regenerate all 3 variants"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 3-Variant Selector Grid */}
            <ABTestVariantCards
              variants={variants}
              activeVariantId={activeVariantId}
              setActiveVariantId={setActiveVariantId}
              variantImages={variantImages}
              copiedStates={copiedStates}
              onCopyTitle={copyText}
            />

            {/* LIVE YOUTUBE MOBILE FEED SIMULATOR */}
            <MobileFeedSimulator
              activeVariant={activeVariant}
              activeVariantId={activeVariantId}
              activeImage={activeImage}
              topic={topic}
              feedTheme={feedTheme}
              setFeedTheme={setFeedTheme}
              fileInputRef={fileInputRef}
              onImageUpload={handleImageUpload}
              onRemoveImage={removeImageForVariant}
            />

            {/* GEMINI MULTIMODAL VISION AUDITOR (Shown when active variant has an uploaded image) */}
            {activeImage && activeVariant && (
              <section className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121216] p-5 md:p-6 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <ScanEye className="w-5 h-5 text-red-600 dark:text-red-400" />
                      Variant {activeVariantId} Packaging Audit
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Resized locally to 640px JPEG before scoring legibility at 168×94px mobile feed size and title synergy.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAudit}
                    disabled={auditState.status === 'loading'}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 disabled:opacity-60 transition-colors cursor-pointer shrink-0"
                  >
                    {auditState.status === 'loading' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Auditing with Gemini Vision...
                      </>
                    ) : (
                      <>
                        <ScanEye className="w-4 h-4" />
                        {auditState.status === 'success'
                          ? 'Re-audit with Gemini Vision'
                          : 'Audit Thumbnail + Title with Gemini Vision'}
                      </>
                    )}
                  </button>
                </div>

                {auditState.status === 'error' && (
                  <ErrorBanner
                    error={auditState.message}
                    onClear={() => setAuditRecord(null)}
                    onRetry={handleAudit}
                  />
                )}

                {auditState.status === 'success' && (
                  <div className="space-y-4 pt-1 border-t border-slate-100 dark:border-zinc-800/80">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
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
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                        Top Fixes
                      </h4>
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
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
