'use client';

import { Suspense, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';

function UrlTopicReader({ onTopic }: { onTopic: (topic: string) => void }) {
  const searchParams = useSearchParams();
  const rawTopic = searchParams.get('topic')?.trim() || '';
  const appliedRef = useRef('');

  useEffect(() => {
    if (!rawTopic || rawTopic === appliedRef.current) return;
    appliedRef.current = rawTopic;
    onTopic(rawTopic);
  }, [rawTopic, onTopic]);

  return null;
}

// Isolates useSearchParams inside Suspense so tool routes stay statically prerendered/ISR on Vercel Edge CDN.
export default function UrlTopicSync({ onTopic }: { onTopic: (topic: string) => void }) {
  return (
    <Suspense fallback={null}>
      <UrlTopicReader onTopic={onTopic} />
    </Suspense>
  );
}
