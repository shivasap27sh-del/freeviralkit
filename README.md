# FreeViralKit 🚀 (AdSense Approved Edition)

<a href="https://twelve.tools" target="_blank"><img src="https://twelve.tools/badge0-white.svg" alt="Featured on Twelve Tools" width="200" height="54"></a>

FreeViralKit is a high-speed YouTube SEO educational hub and creator utility platform built with Next.js 16.5.1 and multi-AI inference. It provides **34 catalog tools across 35 flagship & niche creator routes** (16 core tools + homepage studio + 18 niche programmatic SEO pages) — each paired with deep-dive educational guides, interactive simulators, and zero paywalls.

## Key Features
- **34+ Specialized Creator Tools:** From 3-way A/B test pack generators and real-time movie/trend generators to zero-API 4K thumbnail extractors and RPM revenue calculators.
- **4-Provider AI Fallback Pool:** Groq (multi-key 650ms hedged racing), Cloudflare Workers AI (5-model cascade), Google Gemini (`gemini-3.6-flash`), and OpenRouter (multi-key + 7-model free cascade).
- **Live Context Grounding:** Tavily Search API (primary) → Wikipedia REST/Search → DuckDuckGo Instant Answer for real-time news, movies, and trending topics.
- **Multi-Tier Semantic Caching:** L1 in-memory LRU + L2 Upstash Redis distributed cache with adaptive TTL and single-flight thundering-herd protection.
- **Broadcast Studio Editorial UI:** Geist Sans & Geist Mono typography, obsidian glass dark/light theme, `HomeYouTubePreview` mobile/desktop feed simulator, `CreatorPipelineBar`, and live 500-char / 60-char Studio gauges.
- **GDPR & AdSense Compliance Shield:** Three-category consent (`ConsentProvider` + `ConsentGatedScripts` gating GA4), server-side `content-safety.ts` moderation, null-rendering unconfigured `AdSense.tsx` units, and `not-found.tsx` AdSense request pausing (`pauseAdRequests = 1`).
- **94+ Masterclass Blog Posts:** Neon PostgreSQL (`posts` table) seamlessly merged with 94 static fallback guides (`src/data/blogPosts.ts`), `SLUG_ALIASES`, visual HTML scorecard charts, and local `.webp` media.
- **AI & Search Discovery:** Built-in `public/llms.txt`, Git-backed `source-history.ts` sitemap dates, and `/api/indexnow` Bing IndexNow endpoint across 45 App Router `page.tsx` routes (135+ rendered URLs).

## Local Development

1. Setup environment variables:
   Create a `.env.local` file in the project root:
   ```bash
   # AI Provider Pool (configure one or more; Groq supports multi-key hedging)
   GROQ_API_KEY=your_api_key_here
   GROQ_API_KEY_2=optional_secondary_key
   CLOUDFLARE_ACCOUNT_ID=your_cf_account_id
   CLOUDFLARE_API_TOKEN=your_cf_api_token
   GEMINI_API_KEY=your_api_key_here
   OPENROUTER_API_KEY=your_openrouter_key

   # Live Web Search Context (Optional primary for Real-Time Generator)
   TAVILY_API_KEY=your_tavily_key

   # Distributed Cache, Rate Limiting & Blog Database
   UPSTASH_REDIS_REST_URL=your_upstash_url
   UPSTASH_REDIS_REST_TOKEN=your_upstash_token
   DATABASE_URL=your_neon_postgresql_url

   # Site Config, SEO, Analytics & AdSense
   NEXT_PUBLIC_SITE_URL=https://freeviralkit.com
   NEXT_PUBLIC_TWITTER_HANDLE=@freeviralkit
   NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=your-google-verification-token
   INDEXNOW_SECRET=your_indexnow_secret
   NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX

   NEXT_PUBLIC_ADSENSE_PUB_ID=ca-pub-xxxxxxxxxxxxxxxx
   NEXT_PUBLIC_ADSENSE_ACCOUNT_ID=pub-xxxxxxxxxxxxxxxx
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## AdSense Approval & Earning-Ready Setup Checklist

- Connect your custom domain and set `NEXT_PUBLIC_SITE_URL`.
- Add your Google Search Console verification token.
- Set AdSense publisher and account IDs.
- Deploy to Vercel/Netlify, then confirm:
  - `/sitemap.xml` works
  - `/robots.txt` works
  - `/ads.txt` works
- **Google Search Console**:
  - Submit `sitemap.xml`
  - Request indexing for all tool pages.
- **Google AdSense**:
  - Add your site to the "Sites" tab and request a review. With 1,500+ word content, GDPR consent gating, and AI content safety filters, the site is fully compliant.

## All Tool Pages

**Core Flagship Tools (17 routes including `/`):**
- `/` (All-in-One YouTube SEO Optimizer + Live Feed Preview)
- `/youtube-ab-test-generator`
- `/youtube-realtime-title-generator`
- `/youtube-thumbnail-downloader`
- `/youtube-money-calculator`
- `/youtube-title-generator`
- `/youtube-description-generator`
- `/youtube-hashtag-generator`
- `/youtube-tags-generator`
- `/youtube-channel-name-generator`
- `/youtube-shorts-idea-generator`
- `/youtube-script-generator`
- `/youtube-chapter-generator`
- `/youtube-hook-generator`
- `/youtube-thumbnail-generator`
- `/youtube-topic-researcher`
- `/youtube-seo-grader`

**Niche Programmatic SEO Pages (18):**
- `/tools/youtube-title-generator-for-gaming`
- `/tools/youtube-title-generator-for-vlogs`
- `/tools/youtube-title-generator-for-beauty`
- `/tools/youtube-title-generator-for-fitness`
- `/tools/youtube-title-generator-for-cooking`
- `/tools/youtube-title-generator-for-music`
- `/tools/youtube-title-generator-for-travel`
- `/tools/youtube-title-generator-for-tech`
- `/tools/youtube-title-generator-for-anime`
- `/tools/youtube-title-generator-for-asmr`
- `/tools/youtube-title-generator-for-faceless-channels`
- `/tools/youtube-title-generator-for-finance`
- `/tools/youtube-title-generator-for-ai-and-tech`
- `/tools/youtube-description-generator-for-education`
- `/tools/youtube-description-generator-for-tech`
- `/tools/youtube-hashtag-generator-for-shorts`
- `/tools/youtube-tags-generator-for-gaming`
- `/tools/youtube-channel-name-generator-for-gaming`

**Content, Legal & API Endpoints:**
- `/about`
- `/blog` (94+ masterclass posts, paginated at `/blog/page/[page]`)
- `/tools` (tools directory)
- `/creator-gear`
- `/contact`
- `/privacy-policy`, `/terms`, `/disclaimer`
- `/llms.txt`, `/ads.txt`, `/api/download-thumbnail`, `/api/indexnow`

## Production Notes

- `AdUnit`, `InContentAd`, and `BannerAd` return `null` until valid AdSense publisher/slot IDs and `advertising` consent are present (avoiding empty ad boxes).
- `src/app/not-found.tsx` disables AdSense requests (`window.adsbygoogle.pauseAdRequests = 1`) and outputs `noindex` metadata for AdSense Value Inventory compliance.
- GA4 scripts are gated behind the GDPR consent system (`ConsentGatedScripts.tsx`). AdSense auto-ads load in `layout.tsx` `<head>` for Google site verification.
