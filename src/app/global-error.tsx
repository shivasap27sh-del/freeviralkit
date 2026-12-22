'use client';

import { useEffect } from 'react';
import Link from 'next/link';

/**
 * Root-level error boundary for Next.js App Router.
 * This catches errors in the ROOT LAYOUT itself (layout.tsx).
 * It must render its own <html> and <body> since the layout has crashed.
 * Uses inline styles because globals.css / Tailwind may not be available.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[GlobalError] Root layout crashed:', error);
  }, [error]);

  return (
    <html lang="en">
      <head>
        <style>{`
          .fvk-ge-body {
            margin: 0;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background: #09090b;
            color: #f8fafc;
            padding: 1.5rem;
          }
          .fvk-ge-card {
            max-width: 28rem;
            width: 100%;
            text-align: center;
            background: #121216;
            border: 1px solid rgba(255, 255, 255, 0.08);
            border-radius: 1.5rem;
            padding: 2.5rem 2rem;
          }
          .fvk-ge-btn {
            background: linear-gradient(180deg, #ef4444 0%, #dc2626 100%);
            color: #ffffff;
            border: 1px solid rgba(255, 255, 255, 0.14);
            padding: 0.75rem 1.5rem;
            border-radius: 0.75rem;
            font-size: 0.875rem;
            font-weight: 600;
            cursor: pointer;
            margin-right: 0.75rem;
            transition: background-color 0.2s ease, transform 0.15s ease;
          }
          .fvk-ge-btn:hover { background: #ef4444; }
          .fvk-ge-btn:active { transform: scale(0.98); }
          .fvk-ge-btn:focus-visible,
          .fvk-ge-link:focus-visible {
            outline: 2px solid #ef4444;
            outline-offset: 2px;
          }
          .fvk-ge-link {
            color: #cbd5e1;
            font-size: 0.875rem;
            text-decoration: underline;
            text-underline-offset: 3px;
          }
          .fvk-ge-digest {
            margin-top: 2rem;
            color: #94a3b8;
            font-size: 0.75rem;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          }
        `}</style>
      </head>
      <body className="fvk-ge-body">
        <div className="fvk-ge-card">
          {/* Error icon */}
          <div
            style={{
              width: '3.5rem',
              height: '3.5rem',
              borderRadius: '1rem',
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.5rem',
              color: '#ef4444',
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
              <path d="M12 9v4" />
              <path d="M12 17h.01" />
            </svg>
          </div>

          <h1
            style={{
              fontSize: '1.5rem',
              fontWeight: 700,
              marginBottom: '0.75rem',
              lineHeight: 1.3,
            }}
          >
            Something went wrong
          </h1>

          <p
            style={{
              color: '#a1a1aa',
              fontSize: '0.875rem',
              lineHeight: 1.6,
              marginBottom: '2rem',
            }}
          >
            FreeViralKit encountered a critical error. Please try refreshing the page.
          </p>

          {/* Retry button */}
          <button type="button" onClick={reset} className="fvk-ge-btn">
            Try Again
          </button>

          {/* Home link */}
          <Link href="/" className="fvk-ge-link">
            Go to Homepage
          </Link>

          {error.digest && <p className="fvk-ge-digest">Error ID: {error.digest}</p>}
        </div>
      </body>
    </html>
  );
}
