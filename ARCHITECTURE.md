# System Architecture (`ARCHITECTURE.md`)

High-level map of the `freeviralkit` application architecture, service boundaries, data flows, and tech stack components.

---

## 🏗️ Core Tech Stack

* **Framework**: Next.js 16.5.1 (App Router, Turbopack)
* **Frontend**: React 19.2.4, Tailwind CSS v4, Lucide React icons, Framer Motion, Geist Sans & Geist Mono ("Broadcast Studio Editorial" design system)
* **Testing**: Vitest 3.2.7 (`package.json`) + `scripts/` verification runners
* **Server Logic**: Next.js Server Actions (`src/app/actions/` — 17 actions) + API Route Handlers (`src/app/api/`)
* **AI & LLM Services**: 4-provider fallback pool — Groq SDK (dual-key 650ms hedged racing) → Cloudflare Workers AI (5-model cascade) → Google Gemini (`gemini-3.6-flash` REST) → OpenRouter (multi-key + 7-model free cascade)
* **Live Search & Real-Time Context**: Tavily Search API (primary when `TAVILY_API_KEY` set) → Wikipedia REST & Search APIs → DuckDuckGo Instant Answer API
* **Database & Caching**: Upstash Redis (`@upstash/redis`) for L2 distributed semantic cache + sliding-window rate limiting, Neon PostgreSQL (`pg`) for blog posts (merged with 94 static fallback posts)
* **Content Safety**: `src/lib/content-safety.ts` — server-side keyword blocklist, pattern detection, HTML/script sanitization
* **GDPR & AdSense Shield**: `ConsentProvider` + `ConsentGatedScripts` (GA4 consent-gated), `AdSense.tsx` (returns `null` when unconfigured/denied), `not-found.tsx` (`pauseAdRequests = 1`)
* **Telemetry & Discovery**: `@vercel/analytics`, `@vercel/speed-insights`, GA4 (consent-gated), `public/llms.txt`, `/api/indexnow`

---

## 📁 System Components & Directory Layout

```
├── src/
│   ├── app/                           # App Router Pages & API Routes (45 page.tsx files)
│   │   ├── actions/                   # 17 Server Actions (15 AI + details.ts + extractTags.ts)
│   │   │   ├── core.ts                # Universal AI Orchestrator (cache, rate-limit, safety, fallback)
│   │   │   ├── titles.ts              # Title generator (bespoke niche archetypes)
│   │   │   ├── descriptions.ts        # YouTube Studio-format descriptions
│   │   │   ├── hashtags.ts            # 3-tier mobile-priority hashtags
│   │   │   ├── tags.ts                # 4-tier discovery tags (<500 chars)
│   │   │   ├── hooks.ts               # Dual visual+audio+SFX 30s retention hooks
│   │   │   ├── scripts.ts             # Full production script outlines
│   │   │   ├── chapters.ts            # Google Key Moments timestamps
│   │   │   ├── thumbnails.ts          # High-CTR thumbnail concepts
│   │   │   ├── channelNames.ts        # <15-char @handle-friendly names
│   │   │   ├── shorts.ts              # 9:16 Shorts scripts
│   │   │   ├── research.ts            # Topic & search intent researcher
│   │   │   ├── seoGrader.ts           # SEO score grader
│   │   │   ├── realtimeTitles.ts      # Live movie/trending context generator
│   │   │   ├── abTest.ts              # 3-way A/B test pack generator
│   │   │   ├── details.ts             # Homepage full metadata package orchestrator
│   │   │   └── extractTags.ts         # YouTube HTML tag & metadata extractor
│   │   ├── api/                       # API Route Handlers
│   │   │   ├── download-thumbnail/    # 4K/1080p CDN thumbnail proxy download
│   │   │   └── indexnow/              # Secret-protected Bing IndexNow submission
│   │   ├── youtube-ab-test-generator/ # A/B Test Generator Tool Page
│   │   ├── youtube-money-calculator/  # Zero-API interactive RPM/revenue calculator
│   │   ├── youtube-thumbnail-downloader/ # 4K Thumbnail Downloader & Tag Extractor
│   │   ├── youtube-realtime-title-generator/ # Real-time Movie/Trend Generator
│   │   ├── tools/                     # 18 Niche programmatic SEO pages + hub
│   │   ├── blog/                      # Blog system (Neon PostgreSQL + 94 static fallbacks)
│   │   │   ├── data.ts                # DB queries merged with static fallback + SLUG_ALIASES
│   │   │   ├── page/[page]/page.tsx   # Paginated blog index
│   │   │   └── [slug]/page.tsx        # Dynamic blog post pages + HTML chart extractor
│   │   ├── about/, contact/, creator-gear/, privacy-policy/, terms/, disclaimer/
│   │   ├── sitemap.ts                 # Dynamic sitemap (static + blog + source-history dates)
│   │   └── robots.ts                  # Robots.txt with crawl rules
│   ├── components/                    # React UI Components
│   │   ├── tools/                     # Interactive tool client views & simulators
│   │   │   ├── niche/                 # Niche studio clients (Anime, ASMR, AI&Tech, Finance, etc.)
│   │   │   ├── hooks/                 # Hook generator sub-components + Teleprompter
│   │   │   ├── ab-test/               # A/B test form, variant cards & MobileFeedSimulator
│   │   │   ├── home/                  # Homepage tool list, package & HomeYouTubePreview
│   │   │   ├── money-calculator/      # Interactive RPM calculator & benchmark tables
│   │   │   ├── thumbnail-downloader/  # 4K preview canvas & hidden tag inspector
│   │   │   ├── CreatorPipelineBar.tsx # Cross-tool workflow navigation bar
│   │   │   └── CharacterLimitGauge.tsx # Live character ceiling meters
│   │   ├── home/                      # Homepage sections (Hero, FAQ, Blog, SEO, QuickAccess Bento)
│   │   ├── about/                     # About page sections (Founder, Values, FAQ)
│   │   ├── gear/                      # Creator gear page sections
│   │   ├── tools-hub/                 # Tools directory components
│   │   ├── ConsentProvider.tsx         # GDPR consent context & cookie management
│   │   ├── ConsentGatedScripts.tsx     # Dynamically loads GA4 on consent grant
│   │   ├── CookieBanner.tsx           # 3-category consent UI banner
│   │   ├── ToastProvider.tsx          # Global toast notification system
│   │   ├── ErrorBanner.tsx            # Accessible error alerts
│   │   ├── AdSense.tsx                # Ad unit wrappers (null when unconfigured/denied)
│   │   ├── Navbar.tsx                 # Global navigation
│   │   ├── Footer.tsx                 # Global footer & directory verification badges
│   │   └── RelatedTools.tsx           # Cross-tool navigation links
│   ├── data/                          # Static data & catalog registries
│   │   ├── toolsCatalog.ts            # 34 catalog tools (16 core + 18 niche) + FAQs
│   │   ├── blogPosts.ts               # 94 static masterclass blog posts
│   │   ├── creatorGearData.ts         # Creator gear recommendations & disclosures
│   │   ├── moneyCalculatorData.ts     # Niche RPM benchmarks & calculator FAQs
│   │   ├── thumbnailDownloaderData.ts # Thumbnail resolution specs & FAQs
│   │   ├── aboutData.ts               # About page stats, values, FAQ
│   │   └── homeData.ts                # Homepage FAQ & content
│   └── lib/                           # Core Utilities & External Services
│       ├── ai/                        # AI infrastructure layer
│       │   ├── providers/             # 4 Provider implementations
│       │   │   ├── groq.ts            # Groq SDK (multi-key 650ms hedged racing)
│       │   │   ├── cloudflare.ts      # Cloudflare Workers AI (5-model cascade)
│       │   │   ├── gemini.ts          # Google Gemini REST (gemini-3.6-flash)
│       │   │   ├── openrouter.ts      # OpenRouter (multi-key + 7-model free cascade)
│       │   │   └── types.ts           # Provider interface types
│       │   ├── providers.ts           # generateWithFallback() orchestrator
│       │   ├── cache.ts               # L1 in-memory + L2 Redis semantic cache
│       │   ├── rateLimiter.ts         # Sliding-window rate limiter
│       │   ├── validation.ts          # Input sanitization & prompt injection defense
│       │   └── parsers.ts             # Safe JSON/array/object parsers
│       ├── content-safety.ts          # AdSense-compliant content moderation
│       ├── liveSearchContext.ts       # Tavily + Wikipedia + DDG live data search
│       ├── site.ts                    # Site config & URL builders
│       └── source-history.ts          # Git-based last-modified dates for sitemap
├── public/                            # Static assets, local WebP charts, ads.txt, llms.txt
├── scripts/                           # Offline Node.js/Python helper scripts (excluded from deployment)
├── AGENTS.md                          # Master AI Agent rules & workflow guidelines
├── ARCHITECTURE.md                    # This file — system architecture map
├── CONSTRAINTS.md                     # Strict operational guardrails
├── DECISIONS.md                       # Architectural decision log
└── HANDOVER.md                        # Session handoff & status state
```

---

## 🔄 Data & Execution Flow

### 1. Standard AI Generation Flow
```mermaid
graph LR
    User[User Input] --> Client[React Client Component]
    Client --> Action[Server Action]
    Action --> Validate[Input Sanitization & Safety Check]
    Validate --> Cache{L1/L2 Cache Hit?}
    Cache -->|Hit| Client
    Cache -->|Miss| RateLimit[Rate Limiter]
    RateLimit --> AI[Multi-Provider Fallback Pool]
    AI --> Safety[Content Safety Filter]
    Safety --> CacheWrite[Async Cache Population]
    CacheWrite --> Client
```

### 2. Live Real-Time & Movie Generator Flow
```mermaid
graph TD
    User[User Search Query] --> Client[RealTimeGeneratorClient.tsx]
    Client --> Action[realtimeTitles.ts Action]
    Action --> Search[liveSearchContext.ts]
    Search --> Tavily[Tavily Search API]
    Tavily -->|Fallback| Wiki[Wikipedia REST & Search]
    Wiki -->|Fallback| DDG[DuckDuckGo Instant API]
    Tavily --> Combined[Unified Live Context]
    Wiki --> Combined
    DDG --> Combined
    Combined --> GroqPrompt[LLM Prompt with Context]
    GroqPrompt --> AI[Multi-Provider Pool]
    AI --> ParsedJSON[Structured Titles, Tags, Descriptions]
    ParsedJSON --> Client
```

### 3. GDPR Consent & Script Loading Flow
```mermaid
graph TD
    Mount[Page Mount] --> Read[Read fvk_consent Cookie]
    Read -->|Found| Restore[Restore Consent State]
    Read -->|Not Found| Banner[Show Cookie Banner]
    Banner --> Accept[Accept All]
    Banner --> Reject[Reject Non-Essential]
    Banner --> Custom[Manage Preferences]
    Accept --> Write[Write Cookie + localStorage]
    Reject --> Write
    Custom --> Write
    Write --> Event[Dispatch consent-updated Event]
    Event --> Scripts[ConsentGatedScripts]
    Scripts -->|analytics=true| GA4[Load GA4]
    Scripts -->|analytics=false| NoGA4[Block GA4]
```

---

## 🔒 Security & Deployment Boundaries

* **Public Web Scope**: Everything inside `src/` is built into the Next.js bundle.
* **Private Offline Scope**: Anything inside `scripts/` is strictly local/offline testing scripts and must never be exposed to public web routing.
* **Content Safety**: All AI output passes through `filterAIOutput()` before reaching users. All user input passes through `checkInputSafety()` + `sanitizeAndValidateInput()`.
* **GDPR & AdSense Compliance**: GA4 is consent-gated. AdSense auto-ads load in `layout.tsx` `<head>` for Google reviewer verification; individual `AdUnit`/`InContentAd` slots render `null` when unconfigured or denied; `not-found.tsx` disables ad requests (`pauseAdRequests = 1`).
* **Rate Limiting**: Sliding-window rate limiter via Upstash Redis (with in-memory fallback) protects against API abuse.
