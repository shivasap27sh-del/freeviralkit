'use client';

import { useState } from 'react';
import { Loader2, AlertCircle, Zap, Image as ImageIcon } from 'lucide-react';
import { extractYouTubeTagsAction, type ExtractTagsResult } from '@/app/actions/extractTags';
import { ThumbnailPreviewCanvas } from './ThumbnailPreviewCanvas';
import { ThumbnailTagInspector } from './ThumbnailTagInspector';

type ExtractState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: ExtractTagsResult }
  | { status: 'error'; message: string };

export function ThumbnailDownloaderClient() {
  const [urlInput, setUrlInput] = useState('');
  const [extractState, setExtractState] = useState<ExtractState>({ status: 'idle' });

  const loading = extractState.status === 'loading';
  const data = extractState.status === 'success' ? extractState.data : null;

  const handleExtract = async (overrideUrl?: string) => {
    const target = (overrideUrl || urlInput).trim();
    if (!target) return;
    setExtractState({ status: 'loading' });

    try {
      const result = await extractYouTubeTagsAction(target);
      if (result.success && result.videoId) {
        setExtractState({ status: 'success', data: result });
      } else {
        setExtractState({ status: 'error', message: result.error || 'Failed to extract video thumbnail.' });
      }
    } catch {
      setExtractState({ status: 'error', message: 'An unexpected error occurred. Please check the URL.' });
    }
  };

  return (
    <div className="w-full space-y-8">
      {/* Dual-Theme Input Cockpit */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleExtract();
        }}
        className="glass-card rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 shadow-xl dark:shadow-2xl backdrop-blur-xl space-y-4"
      >
        <div className="flex items-center justify-between">
          <label className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-red-600 dark:text-red-400" /> Enter YouTube Video or Shorts URL
          </label>
          <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700 hidden sm:inline-flex">
            Direct CDN Extraction
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="e.g. https://www.youtube.com/watch?v=dQw4w9WgXcQ or youtu.be/..."
              className="w-full px-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 font-medium text-sm sm:text-base outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all shadow-inner"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !urlInput.trim()}
            className="btn-primary py-4 px-8 rounded-2xl font-bold text-sm md:text-base active:scale-[0.98] text-white shadow-lg shadow-red-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Extracting 4K...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" /> Get 4K Thumbnail &amp; Tags
              </>
            )}
          </button>
        </div>

        {/* Quick Demo Link */}
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>Try popular example:</span>
          <button
            type="button"
            onClick={() => {
              const ex = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
              setUrlInput(ex);
              handleExtract(ex);
            }}
            className="text-red-600 dark:text-red-400 hover:underline font-mono cursor-pointer"
          >
            Rick Astley (Classic 4K)
          </button>
        </div>
      </form>

      {/* Error Alert */}
      {extractState.status === 'error' && (
        <div className="p-4 rounded-2xl border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-950/30 text-red-800 dark:text-red-200 text-xs sm:text-sm font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-500 dark:text-red-400" />
          <span>{extractState.message}</span>
        </div>
      )}

      {/* Results Area */}
      {data && data.videoId && (
        <div className="space-y-8">
          <ThumbnailPreviewCanvas videoId={data.videoId} videoTitle={data.title} />
          <ThumbnailTagInspector tags={data.tags || []} channelName={data.channel} />
        </div>
      )}
    </div>
  );
}
