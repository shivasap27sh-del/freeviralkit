import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/ai/rateLimiter';

const ALLOWED_QUALITIES = new Set(['maxresdefault', 'sddefault', 'hqdefault', 'mqdefault']);

export async function GET(request: NextRequest) {
  try {
    const rateLimit = await checkRateLimit(30, 60 * 1000, 'thumb-dl');
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: `Rate limit reached. Please wait ${rateLimit.retryAfter} seconds.` },
        { status: 429, headers: { 'Retry-After': String(rateLimit.retryAfter) } }
      );
    }

    const { searchParams } = new URL(request.url);
    const videoId = searchParams.get('videoId')?.trim();
    const rawQuality = searchParams.get('quality')?.trim() || 'maxresdefault';
    const requestedQuality = ALLOWED_QUALITIES.has(rawQuality) ? rawQuality : 'maxresdefault';
    const rawResId = searchParams.get('resId')?.trim() || '4k';
    const resId = rawResId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 16) || 'hd';

    if (!videoId || !/^[\w-]{11}$/.test(videoId)) {
      return NextResponse.json({ error: 'Invalid YouTube Video ID' }, { status: 400 });
    }

    // Quality hierarchy starting from the highest master resolution
    const qualityHierarchy = requestedQuality === 'maxresdefault'
      ? ['maxresdefault', 'sddefault', 'hqdefault', 'mqdefault']
      : [requestedQuality, 'maxresdefault', 'hqdefault', 'mqdefault'];

    let imageBuffer: ArrayBuffer | null = null;

    // Fetch highest available uncompressed image from YouTube CDN
    for (const q of qualityHierarchy) {
      try {
        const youtubeImageUrl = `https://img.youtube.com/vi/${videoId}/${q}.jpg`;
        const imageRes = await fetch(youtubeImageUrl, {
          signal: AbortSignal.timeout(4000),
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          },
          cache: 'no-store',
        });

        if (imageRes.ok) {
          const buffer = await imageRes.arrayBuffer();
          // YouTube returns a 1097-byte blank placeholder for missing maxresdefault
          if (buffer.byteLength > 2000 || q === qualityHierarchy[qualityHierarchy.length - 1]) {
            imageBuffer = buffer;
            break;
          }
        }
      } catch {
        // try next fallback in hierarchy
      }
    }

    if (!imageBuffer) {
      return NextResponse.json({ error: 'Thumbnail not available on YouTube CDN' }, { status: 404 });
    }

    return new NextResponse(imageBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'image/jpeg',
        'Content-Disposition': `attachment; filename="youtube-thumbnail-${videoId}-${resId}.jpg"`,
        'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Failed to download thumbnail' }, { status: 500 });
  }
}
