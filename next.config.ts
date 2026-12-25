import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve("."),
  },

  // === Security headers ===
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            // Next.js dev mode relies on eval for HMR/overlays; omit 'unsafe-eval' in production.
            value: `default-src 'self'; script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'production' ? '' : " 'unsafe-eval'"} https://www.googletagmanager.com https://www.google-analytics.com https://pagead2.googlesyndication.com https://partner.googleadservices.com https://adservice.google.com https://adservice.google.co.in https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://www.google.com https://vercel.live; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https: blob:; connect-src 'self' https://www.google-analytics.com https://analytics.google.com https://pagead2.googlesyndication.com https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://googleads.g.doubleclick.net https://stats.g.doubleclick.net https://fundingchoicesmessages.google.com; frame-src 'self' https://www.youtube.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://www.google.com https://fundingchoicesmessages.google.com; object-src 'none'; base-uri 'self';`,
          },
        ],
      },
    ];
  },

  // Permanent 308 redirects consolidate alias slugs, deleted legacy posts, and old paginated blog URLs
  async redirects() {
    return [
      { source: '/blog/do-youtube-tags-still-work', destination: '/blog/best-youtube-tags-for-gaming', permanent: true },
      { source: '/blog/increase-youtube-ctr', destination: '/blog/youtube-thumbnail-psychology', permanent: true },
      { source: '/blog/youtube-keyword-research-guide', destination: '/blog/how-to-grow-youtube-channel-from-zero', permanent: true },
      { source: '/blog/how-to-rank-on-youtube', destination: '/blog/youtube-seo-checklist-2026', permanent: true },
      { source: '/blog/how-to-add-youtube-chapters', destination: '/blog/youtube-description-optimization', permanent: true },
      { source: '/blog/freeviralkit-vs-vidiq', destination: '/blog/freeviralkit-vs-vidiq-tubebuddy', permanent: true },
      { source: '/blog/freeviralkit-vs-tubebuddy', destination: '/blog/freeviralkit-vs-vidiq-tubebuddy', permanent: true },
      { source: '/blog/freeviralkit-vs-vidiq-vs-tubebuddy', destination: '/blog/freeviralkit-vs-vidiq-tubebuddy', permanent: true },
      { source: '/blog/freeviralkit-vs-chatgpt', destination: '/blog/freeviralkit-vs-chatgpt-youtube-seo', permanent: true },
      { source: '/blog/youtube-title-strategies', destination: '/blog/how-to-write-youtube-titles-that-get-clicks', permanent: true },
      { source: '/blog/page/:page', destination: '/blog', permanent: true },
    ];
  },

  // Serve modern image formats for smaller payloads
  images: {
    formats: ['image/avif', 'image/webp'],
  },

  // Disable powered-by header (tiny optimization)
  poweredByHeader: false,
};

export default nextConfig;
