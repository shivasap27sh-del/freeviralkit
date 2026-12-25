import { ImageResponse } from 'next/og';
import { getPostBySlug } from '../data';

export const alt = 'FreeViralKit YouTube Growth Guide';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';
// Cache generated PNGs at the edge for 7 days instead of prerendering 96+ images during Hobby builds.
export const revalidate = 604800;

function truncate(text: string, maxLength: number): string {
  const clean = text.trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength - 1).trimEnd()}…`;
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  const category = truncate(post?.category || 'Creator Guide', 28).toUpperCase();
  const title = truncate(
    post?.title || 'Free YouTube SEO & Growth Guides',
    92
  );
  const readTime = post?.readTime || 'FreeViralKit Studio';
  const titleFontSize = title.length > 58 ? 48 : 58;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#09090b',
          color: '#fafafa',
          padding: '56px 64px',
          position: 'relative',
          borderTop: '8px solid #dc2626',
        }}
      >
        {/* Top broadcast chrome */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: 'rgba(220, 38, 38, 0.14)',
              border: '1px solid rgba(220, 38, 38, 0.45)',
              color: '#f87171',
              borderRadius: '8px',
              padding: '8px 16px',
              fontSize: '20px',
              fontWeight: 700,
              letterSpacing: '0.08em',
            }}
          >
            {category}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              color: '#a1a1aa',
              fontSize: '20px',
              fontWeight: 500,
            }}
          >
            {readTime}
          </div>
        </div>

        {/* Main headline */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            maxWidth: '1020px',
          }}
        >
          <div
            style={{
              fontSize: titleFontSize,
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: '-0.03em',
              color: '#ffffff',
            }}
          >
            {title}
          </div>
        </div>

        {/* Bottom play-bar & brand lockup */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
            width: '100%',
          }}
        >
          {/* YouTube-inspired crimson play bar */}
          <div
            style={{
              display: 'flex',
              width: '100%',
              height: '4px',
              backgroundColor: '#27272a',
              borderRadius: '4px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: '38%',
                height: '100%',
                backgroundColor: '#dc2626',
              }}
            />
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '44px',
                  height: '32px',
                  borderRadius: '8px',
                  backgroundColor: '#dc2626',
                }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M4 2.5L13 8L4 13.5V2.5Z" fill="#ffffff" />
                </svg>
              </div>
              <div
                style={{
                  fontSize: '26px',
                  fontWeight: 700,
                  color: '#f4f4f5',
                  letterSpacing: '-0.01em',
                }}
              >
                freeviralkit.com
              </div>
            </div>

            <div
              style={{
                fontSize: '20px',
                fontWeight: 500,
                color: '#a1a1aa',
              }}
            >
              Free YouTube SEO Workspace
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
