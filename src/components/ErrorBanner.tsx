'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  RotateCcw,
  ShieldAlert,
  Clock,
  WifiOff,
  ChevronDown,
  ChevronUp,
  X,
  CheckCircle2,
  Copy,
  Activity,
} from 'lucide-react';

interface ErrorBannerProps {
  error: string | null;
  onClear?: () => void;
  onRetry?: () => void;
  retryAfter?: number;
}

type ErrorType = 'RATE_LIMIT' | 'SAFETY' | 'NETWORK' | 'PROVIDER_OVERLOAD' | 'GENERIC';

function categorizeError(errMsg: string): {
  type: ErrorType;
  title: string;
  explanation: string;
  icon: typeof AlertTriangle;
  badge: string;
  badgeColor: string;
} {
  const lower = errMsg.toLowerCase();

  if (lower.includes('rate limit') || lower.includes('too many requests') || lower.includes('429') || lower.includes('wait')) {
    return {
      type: 'RATE_LIMIT',
      title: 'High Demand - Speed Limit Active',
      explanation: 'To keep FreeViralKit free for everyone, requests pause briefly during traffic spikes.',
      icon: Clock,
      badge: 'Speed Limit',
      badgeColor: 'text-amber-700 dark:text-amber-300 bg-amber-500/10 border-amber-500/25',
    };
  }

  if (lower.includes('content safety') || lower.includes('policy') || lower.includes('violat')) {
    return {
      type: 'SAFETY',
      title: 'Content Safety Guidance',
      explanation: 'Your topic triggered an automated safety filter. Rephrase using standard YouTube creator terms.',
      icon: ShieldAlert,
      badge: 'Safety Filter',
      badgeColor: 'text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/25',
    };
  }

  if (lower.includes('network') || lower.includes('timeout') || lower.includes('fetch') || lower.includes('failed to fetch')) {
    return {
      type: 'NETWORK',
      title: 'Connection Interrupted',
      explanation: 'We hit a temporary network delay reaching the generation pool. Retrying usually resolves it immediately.',
      icon: WifiOff,
      badge: 'Connection Blip',
      badgeColor: 'text-slate-700 dark:text-zinc-300 bg-slate-500/10 border-slate-500/25',
    };
  }

  if (lower.includes('all ai providers failed') || lower.includes('overload') || lower.includes('quota')) {
    return {
      type: 'PROVIDER_OVERLOAD',
      title: 'AI Provider Pool Busy',
      explanation: 'Upstream AI endpoints are experiencing heavy traffic. Failover routing will try backup providers on retry.',
      icon: Activity,
      badge: 'Failover Active',
      badgeColor: 'text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/25',
    };
  }

  return {
    type: 'GENERIC',
    title: 'Generation Interrupted',
    explanation: 'The model stopped while formatting the response. A quick retry usually completes cleanly.',
    icon: AlertTriangle,
    badge: 'System Notice',
    badgeColor: 'text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/25',
  };
}

export default function ErrorBanner({ error, onClear, onRetry, retryAfter = 5 }: ErrorBannerProps) {
  const [showDebug, setShowDebug] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!error) return;
    const lower = error.toLowerCase();
    if (lower.includes('rate limit') || lower.includes('wait')) {
      const match = error.match(/(\d+)\s*second/i);
      const seconds = match ? parseInt(match[1], 10) : retryAfter;
      setCountdown(seconds);
    } else {
      setCountdown(null);
    }
  }, [error, retryAfter]);

  useEffect(() => {
    if (countdown === null || countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => (prev && prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  if (!error) return null;

  const info = categorizeError(error);
  const IconComponent = info.icon;

  const copyDiagnostic = () => {
    navigator.clipboard.writeText(`Error: ${error}\nTimestamp: ${new Date().toISOString()}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.99 }}
        transition={{ type: 'spring', bounce: 0, duration: 0.25 }}
        className="relative overflow-hidden rounded-2xl border border-red-500/30 bg-white dark:bg-[#141114] p-5 md:p-6 mb-8 shadow-lg text-slate-900 dark:text-zinc-100"
      >
        <div className="relative z-10 flex flex-col md:flex-row items-start justify-between gap-4">
          <div className="flex items-start gap-4 flex-1">
            <div className="shrink-0 mt-0.5 w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/25 flex items-center justify-center text-red-600 dark:text-red-400">
              <IconComponent className="w-5 h-5" />
            </div>

            <div className="space-y-1.5 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-base font-bold text-slate-950 dark:text-white tracking-tight">
                  {info.title}
                </h3>
                <span className={`text-xs font-mono font-semibold px-2 py-0.5 rounded-md border ${info.badgeColor}`}>
                  {info.badge}
                </span>
              </div>

              <p className="text-xs md:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed max-w-2xl">
                {info.explanation}
              </p>

              {countdown !== null && countdown > 0 ? (
                <div className="inline-flex items-center gap-2 text-xs font-mono text-amber-700 dark:text-amber-300 bg-amber-500/10 px-3 py-1 rounded-lg border border-amber-500/20 mt-1 tabular-nums">
                  <Clock className="w-3.5 h-3.5" />
                  Auto-cooldown: ready in <span className="font-bold">{countdown}s</span>
                </div>
              ) : countdown === 0 ? (
                <div className="inline-flex items-center gap-2 text-xs font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/20 mt-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Ready to retry
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 self-end md:self-center w-full md:w-auto justify-end pt-2 md:pt-0 border-t md:border-t-0 border-slate-200 dark:border-white/[0.08]">
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                disabled={countdown !== null && countdown > 0}
                className={`inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl text-xs font-bold transition-[background-color,border-color,color,transform] cursor-pointer active:scale-[0.98] ${
                  countdown !== null && countdown > 0
                    ? 'bg-slate-200 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 border border-slate-300 dark:border-zinc-700 cursor-not-allowed'
                    : 'btn-primary'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retry Now
              </button>
            )}

            {onClear && (
              <button
                type="button"
                onClick={onClear}
                className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                aria-label="Dismiss Notice"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => setShowDebug(!showDebug)}
            className="inline-flex items-center gap-1 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200 transition-colors font-mono cursor-pointer"
          >
            {showDebug ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            {showDebug ? 'Hide Diagnostic Data' : 'View Diagnostic Details'}
          </button>

          {showDebug && (
            <button
              type="button"
              onClick={copyDiagnostic}
              className="inline-flex items-center gap-1.5 text-slate-600 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 transition-colors font-mono cursor-pointer"
            >
              {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Log'}
            </button>
          )}
        </div>

        {showDebug && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 p-3.5 bg-slate-950 rounded-xl border border-red-500/20 text-xs font-mono text-red-300 whitespace-pre-wrap break-all leading-relaxed select-all"
          >
            {error}
          </motion.div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
