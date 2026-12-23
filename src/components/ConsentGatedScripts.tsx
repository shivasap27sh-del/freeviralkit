'use client';

import { useEffect, useRef } from 'react';
import { useConsent } from '@/components/ConsentProvider';

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-3301BDE5MC';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    adsbygoogle?: unknown[] & { pauseAdRequests?: number };
  }
}

/**
 * Syncs Google Consent Mode v2, pauses/unpauses AdSense ad requests
 * (always keeping noindex/404 pages paused), and loads GA4 only on consent.
 */
export default function ConsentGatedScripts() {
  const { consent } = useConsent();
  const gaLoaded = useRef(false);

  useEffect(() => {
    const isNoIndex = Boolean(
      document.querySelector('meta[name="robots"][content*="noindex"]')
    );
    const analyticsGranted = Boolean(consent?.analytics);
    const adsGranted = Boolean(consent?.advertising) && !isNoIndex;

    // Push live Consent Mode v2 updates on both grant and revocation
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: analyticsGranted ? 'granted' : 'denied',
        ad_storage: adsGranted ? 'granted' : 'denied',
        ad_user_data: adsGranted ? 'granted' : 'denied',
        ad_personalization: adsGranted ? 'granted' : 'denied',
      });
    }

    // Keep 404/noindex pages and non-consenting sessions strictly paused
    window.adsbygoogle = window.adsbygoogle || [];
    window.adsbygoogle.pauseAdRequests = adsGranted ? 0 : 1;

    if (!analyticsGranted || gaLoaded.current) return;
    gaLoaded.current = true;

    const gtagScript = document.createElement('script');
    gtagScript.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    gtagScript.async = true;
    document.head.appendChild(gtagScript);

    const initScript = document.createElement('script');
    initScript.textContent = `
      window.dataLayer = window.dataLayer || [];
      function gtag(){window.dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', '${GA_ID}');
    `;
    document.head.appendChild(initScript);
  }, [consent?.analytics, consent?.advertising]);

  return null;
}

