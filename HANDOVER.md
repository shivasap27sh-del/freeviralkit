# Session Handover Record (`HANDOVER.md`)

Living record of current project state, recent changes, build health, and active priorities for AI and human developer handoffs.

---

## 📌 Current Project Status

* **Project Name**: `freeviralkit` (YouTube Tag, Hashtag, Title & Description Updater / AI Creator Tools)
* **Last Updated**: December 22, 2026
* **Build Health**: ✅ Verified `npm run build` (`147/147` SSG/ISR pages, `139` sitemap URLs), `npx vitest run` (`8/8` files, `80/80` tests), `npx tsc --noEmit` (`0`), `npm run lint` (`0`), and live local `next start` smoke tests (`308` redirects, single `| FreeViralKit` `<title>` tags, `200 image/png` self-hosted `next/og` blog cards, `96/96` `/blog` direct links). Note: `.agents/skills/*` deletions and `package.json` (`next ^16.5.1`, `vitest ^3.2.7`) remain local working-tree edits.
* **Active Status**: Deployment Allowed — Ask Shiva Explicitly Before Every Push/Deploy
* **Tech Stack**: Next.js 16.5.1 (App Router, Turbopack) · React 19.2.4 · Tailwind CSS v4 · Vitest 3.2.7 · 4-Provider AI Pool (Groq hedged, Cloudflare Workers AI, Gemini 3.6 Flash, OpenRouter) · Tavily + Wikipedia + DuckDuckGo · Upstash Redis · Neon PostgreSQL

---

## 🚀 Recent Accomplishments

1. **AI Collaboration Guardrails Setup**:
   - Created `ARCHITECTURE.md`, `CONSTRAINTS.md`, `DECISIONS.md`, and `HANDOVER.md`.
2. **CodeTrendy Badge Integration**:
   - Embedded badge in `src/components/Footer.tsx`.
3. **Real-Time Movie & YouTube Generator**:
   - Dedicated route `/youtube-realtime-title-generator` with live Tavily → Wikipedia → DuckDuckGo context.
4. **Multi-AI Provider Fallback Pool**:
   - 4-provider chain (`Groq` dual-key 650ms hedged racing → `Cloudflare Workers AI` 5-model cascade → `Google Gemini` 3.6 Flash → `OpenRouter` 7-model free cascade) with `12000ms` timeouts and zero-downtime failover.
5. **Multi-Tier Semantic Caching**:
   - L1 in-memory + L2 Upstash Redis with adaptive TTL and single-flight thundering herd guard.
6. **Master Prompt Modernization**:
   - All 14+ server action prompts rewritten with YouTube Studio best practices, character limits, and niche archetypes.
7. **3 New Niche Creator Studios**:
   - Anime, ASMR, and Faceless Channels studios with 1,000+ word educational guides.
8. **Finance & AI/Tech Niche Studios**:
   - High-RPM niche pages for finance/crypto and AI/future-tech creators.
9. **3-Way A/B Test Generator**:
   - `/youtube-ab-test-generator` for YouTube Studio's native Test & Compare feature.
10. **Blog System with Neon PostgreSQL + 94 Static Fallbacks**:
    - Expanded to 94 static masterclass blog posts (`src/data/blogPosts.ts`) seamlessly merged with Neon PostgreSQL `posts` (`src/app/blog/data.ts`), `SLUG_ALIASES`, visual HTML comparison charts, local `.webp` assets (`public/blog/`, `public/images/`), and `dynamicParams = false`.
11. **AdSense Compliance & Value-Inventory Shield**:
    - GDPR consent system (`ConsentProvider` + `ConsentGatedScripts` + `CookieBanner`).
    - Content safety filter (`content-safety.ts`) with pre/post-generation moderation.
    - `not-found.tsx` pauses AdSense requests (`pauseAdRequests = 1`) with `noindex`; `AdSense.tsx` returns `null` when slots are unconfigured or denied; `creator-gear` includes explicit affiliate disclosures.
    - All unsubstantiated claims removed from About page and homepage.
12. **Zero-Cost Interactive Utilities Shipped**:
    - `/youtube-thumbnail-downloader` + `extractYouTubeTagsAction` (`extractTags.ts`) + `/api/download-thumbnail` (4K/1080p CDN downloader & hidden tag extractor).
    - `/youtube-money-calculator` (interactive daily views slider, 2026 niche RPM benchmarks, geography multipliers, sponsorship ranges).
13. **Broadcast Studio Editorial UI Redesign & Simulators (`a718402`, `f9891b6`)**:
    - Refactored entire site under the Broadcast Studio Editorial design system (Geist Sans + Geist Mono, obsidian glass surfaces, tactile spring motion, zero generic clone grids).
    - Added `HomeYouTubePreview` (Mobile Feed + Desktop Search truncation simulator), `CreatorPipelineBar`, `CharacterLimitGauge`, `ToastProvider`, `HookRetentionWaveform`, and `HookTeleprompterModal`.
14. **AI Search Discovery & Documentation Sync (`f05e666`, Dec 18)**:
    - Published `public/llms.txt`, `/api/indexnow` Bing IndexNow endpoint, Git-backed `source-history.ts` sitemap dates, and updated all root `.md` docs to match actual implementation.
15. **8-Track SEO Recovery & Out-of-League Product Moats (Dec 22)**:
    - **Tech SEO (`next.config.ts`, `blog/data.ts`, `blog/page.tsx`, `sitemap.ts`, `source-history.ts`):** `308` redirects for all 8 `SLUG_ALIASES`, `/blog/freeviralkit-vs-vidiq-vs-tubebuddy`, and `/blog/page/:page`; removed alias slugs from `getAllSlugs()`/`getPublishedSlugs()`; `pickAuthoritativePost()` ensures richer static guides override shorter Neon DB rows (cache bumped to `v15`); `/blog` lists all `96` guides by category at crawl depth 1; deterministic fallback dates in `source-history.ts` + explicit legal `<lastmod>` dates.
    - **Content & Links (`blogPosts.ts`, `LatestBlogPosts.tsx`, `HomeBlogShowcase.tsx`):** Expanded all 12 thin posts (`117–524w` → `603–1,209w`, prioritizing 404-imp `best-youtube-tags-for-gaming`), added 2 original 2027 benchmark studies (`96` total posts), eliminated all `62` zero-inbound orphans, diversified homepage/tool guide curation.
    - **CTR, Legacy `/tools/*` & Bounce Fixes:** Fixed all 8 double `| FreeViralKit` `<title>` tags, removed `2024` & early-2025 model references, upgraded 16 legacy `/tools/*` pages, added `<RelatedTools />` (dynamic `34` count) & `<LatestBlogPosts />` across all 18 `/tools/*`, `youtube-money-calculator`, `youtube-thumbnail-downloader`, and `youtube-thumbnail-generator`, added `BreadcrumbList` JSON-LD on top tool pages.
    - **Brand, Trust & Prompt Freshness:** Replaced legacy purple butterfly `icon.svg` + `manifest.ts` with crimson play-frame `#dc2626`/`#09090b`, fixed `aboutData.ts`/`llms.txt` (`34` tools), `privacy-policy`/`disclaimer`/`terms`, replaced discontinued `Canon EOS M50 Mark II` with `Canon EOS R50`, moved `titles.ts`/`seoGrader.ts`/`research.ts` to `new Date().getFullYear()`, dropped `gemini-2.0-flash-exp:free` from `openrouter.ts`.
    - **Live YouTube Intel (`src/lib/youtubeLiveIntel.ts`), Gemini Vision (`src/app/actions/visionAudit.ts`), Self-Hosted OG & Vault:** Added live YouTube Autocomplete + SERP competitor analysis to `tags.ts`/`research.ts` (+ hardened `extractTags.ts`); multimodal `gemini-3.6-flash` thumbnail+title synergy auditor in `ABTestGeneratorClient` & `ThumbnailGeneratorClient`; native `next/og` `blog/[slug]/opengraph-image.tsx` + `BlogToolLauncher.tsx` + slimmed `Footer.tsx`; `localStorage` `creator-vault.ts` + shareable URLs on `MoneyCalculatorClient.tsx`; Vitest suite (`80/80` passing).

---

## 📋 What to Watch Out For

* **Environment Variables**: Make sure the following are synced locally in `.env.local` and in Vercel Dashboard before deployment:
  - `GROQ_API_KEY`, `GROQ_API_KEY_2`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`, `OPENROUTER_API_KEY_2`
  - `TAVILY_API_KEY` (optional primary live search for Real-Time Generator)
  - `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
  - `DATABASE_URL` (Neon PostgreSQL)
  - `INDEXNOW_SECRET`, `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_ADSENSE_PUB_ID`, `NEXT_PUBLIC_ADSENSE_ACCOUNT_ID`
  - `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_TWITTER_HANDLE`, `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`
* **AdSense Caution**: Never commit `.py` scripts or raw test scripts to public routes. Keep scripts in `scripts/`.
* **AdSense Script**: The AdSense auto-ads tag loads unconditionally in `layout.tsx` `<head>` for Google reviewer verification. GA4 is properly consent-gated.
* **Verification Routine**: Always run `npm run build` after structural changes to verify zero build failures.

---

## 🎯 Next Priorities (Backlog)

1. **Next-Level Platform Upgrade (In Brainstorming)**: Move beyond single-shot prompt wrappers into real competitive intelligence, vision/multimodal packaging critiques, real-time YouTube retention/transcript tooling, and stateful creator workspaces.
2. **Automated Test Suite (`Vitest`)**: `vitest ^3.2.7` is installed in `package.json`, but zero `*.test.*` / `*.spec.*` files exist in `src/` yet. Add automated tests for `parsers.ts`, `content-safety.ts`, `cache.ts`, `validation.ts`, and `extractTags.ts`.
3. **Creator Retention UX**: Persistent Local Creator Vault (saved project history across tools), `Ctrl+K` Command Palette, and shared project state across `CreatorPipelineBar`.
4. **Native Dynamic OG Images**: Replace external `og.tailgraph.com` in `blog/[slug]/page.tsx` with self-hosted `next/og` (`ImageResponse`) cards for blog posts and tools.
5. **Multi-Platform Expansion**: Cross-platform repurposer (YouTube → Shorts/Reels/TikTok/X/LinkedIn) once core YouTube moat is upgraded.
