# Architectural Decision Log (`DECISIONS.md`)

Immutable log recording every major technical and architectural decision made for `freeviralkit`, along with the context, reasoning, and tradeoffs accepted.

---

## Decision Log

### 001 - Server Actions + Next.js App Router for AI Inferences
* **Date**: 2026-08-01
* **Context**: Needed secure, low-latency execution for LLM generation prompts without exposing API keys on the browser client.
* **Decision**: Use Next.js Server Actions (`src/app/actions/`) directly backed by `groq-sdk`.
* **Rationale**: Eliminates extra API boilerplate, guarantees API keys stay strictly server-side, and offers seamless integration with React 19 client components (`useActionState` / `startTransition`).

---

### 002 - Dual-Source Live Context (Wikipedia REST API + DuckDuckGo JSON)
* **Date**: 2026-08-06
* **Context**: Users required real-time movie/trending content generation for upcoming or niche films (e.g. "Avatar 3", "Obsession film"). Standalone LLMs often hallucinate details or suffer from training cutoffs.
* **Decision**: Implement a lightweight search helper (`src/lib/liveSearchContext.ts`) querying Wikipedia REST API first for structured summaries, falling back to DuckDuckGo instant API for web context.
* **Rationale**: Wikipedia provides highly factual, low-latency summaries without requiring expensive SERP API keys or heavy Headless Browser scraping. DuckDuckGo provides fallback web snippets. Combined, they yield clean context injected directly into LLM prompts.

---

### 003 - Dedicated `scripts/` Folder Exclusion for AdSense Safety
* **Date**: 2026-08-06
* **Context**: Running backend automation scripts or helper scripts inside web route directories can accidentally expose files to web crawlers, risking Google AdSense penalties for unindexed or low-value content.
* **Decision**: All test scripts (e.g., `scripts/test-realtime-context.mjs`) must reside in `scripts/` at project root, explicitly excluded from Next.js web compilation.
* **Rationale**: Keeps backend verification scripts segregated from public web deployment.

---

### 004 - Product Badge Embedding in Global Footer
* **Date**: 2026-08-11
* **Context**: Need to show CodeTrendy product verification/branding across all pages.
* **Decision**: Embed CodeTrendy badge standard in `src/components/Footer.tsx`.
* **Rationale**: `Footer.tsx` is globally rendered across all tool pages, ensuring consistent site-wide visibility and clean layout alignment without visual clutter.

---

### 005 - AI Collaboration Guardrail Documentation Protocol
* **Date**: 2026-08-11 (Updated 2026-12-18)
* **Context**: Adopting structured engineering protocols to guarantee traceability, safety, and continuity across AI development sessions while enforcing multi-chat workspace isolation.
* **Decision**: Maintain `ARCHITECTURE.md`, `CONSTRAINTS.md`, `DECISIONS.md`, and `HANDOVER.md` at project root, while keeping active `task.md` / planning artifacts isolated inside each conversation's private artifact directory (older root tracking archived in `.tasks_archive/task.md`).
* **Rationale**: Prevents session amnesia and cross-chat file collisions while keeping repository roots clean.

---

### 006 - Multi-AI Provider Fallback Pool
* **Date**: 2026-08-15 (Updated 2026-12-18)
* **Context**: Single-provider inference suffered occasional rate-limit errors and latency spikes. Needed zero-downtime AI generation.
* **Decision**: Build a 4-provider fallback chain in `src/lib/ai/providers.ts`: `Groq` (dual-key 650ms hedged racing across Qwen 3.8 27B & GPT-OSS models) → `Cloudflare Workers AI` (5-model cascade) → `Google Gemini` (`gemini-3.6-flash` REST) → `OpenRouter` (multi-key + 7-model free cascade), each bounded by `12000ms` timeout and post-output `filterAIOutput()`.
* **Rationale**: Eliminates single-provider dependency, slashes tail latency via hedged Groq requests, and keeps inference costs minimal.

---

### 007 - Multi-Tier Semantic Caching (L1 Memory + L2 Redis)
* **Date**: 2026-08-15
* **Context**: Identical or semantically similar prompts were hitting the AI provider pool repeatedly, wasting quota and adding latency.
* **Decision**: Implement `src/lib/ai/cache.ts` with L1 in-process Map cache + L2 Upstash Redis distributed cache, keyed by semantic hash of system+user prompts. Includes single-flight mutex (thundering herd guard) and adaptive TTL based on topic volatility.
* **Rationale**: Sub-100ms cache hits for repeated queries. Single-flight prevents duplicate AI calls for concurrent identical requests. Adaptive TTL gives shorter cache life to trending/time-sensitive topics.

---

### 008 - Content Safety Filter for AdSense Compliance
* **Date**: 2026-08-20
* **Context**: Google AdSense requires publishers to moderate AI-generated content. Raw LLM responses could contain offensive, explicit, or policy-violating material.
* **Decision**: Create `src/lib/content-safety.ts` with pre-generation input safety checks (`checkInputSafety`) and post-generation output filtering (`filterAIOutput`). Append `SAFETY_INSTRUCTION` to all system prompts.
* **Rationale**: Lightweight server-side filter (no external API calls, <1ms execution). Catches explicit content, hate speech, violence, self-harm, illegal activity, and PII leaks. Ensures every page serving ads remains advertiser-safe.

---

### 009 - GDPR Consent-Gating System
* **Date**: 2026-08-20
* **Context**: The original cookie banner was cosmetic — it stored consent in localStorage but no script actually checked the value. GA4, AdSense, and Yandex Metrica loaded unconditionally. This is a GDPR violation that AdSense reviewers flag.
* **Decision**: Rebuild consent system with `ConsentProvider.tsx` (React Context + cookie + localStorage), `CookieBanner.tsx` (3-category UI with Accept/Reject/Manage), and `ConsentGatedScripts.tsx` (dynamically loads GA4 only when `analytics === true`). AdSense auto-ads kept unconditional for Google reviewer verification.
* **Rationale**: Genuine consent enforcement satisfies both GDPR and AdSense review requirements. Cookie storage allows server-side access. Custom event dispatch enables reactive script loading.

---

### 010 - Neon PostgreSQL Blog System + Static Masterclass Archive
* **Date**: 2026-08-22 (Updated 2026-12-18)
* **Context**: Needed fast SSG/ISR blog scaling decoupled from code deploys while maintaining zero-DB-failure resiliency and rich visual charts.
* **Decision**: Combine Neon PostgreSQL (`posts` table) with a 94-post static fallback/merge layer (`src/data/blogPosts.ts`) in `src/app/blog/data.ts`, `SLUG_ALIASES` redirect/resolution mapping, `dynamicParams = false`, and inline HTML scorecard/chart extraction in `src/app/blog/[slug]/page.tsx`.
* **Rationale**: Guarantees 94+ rich articles render reliably even during DB hiccups, eliminates orphan 404 blog links, and unlocks visual benchmark cards inside articles.

---

### 011 - About Page Claim Cleanup for AdSense
* **Date**: 2026-08-30
* **Context**: About page and homepage contained unsubstantiated statistics ("10,000+ creators", "500+ Active Users", "99%+ uptime", specific competitor pricing) that trigger AdSense's misleading content policy.
* **Decision**: Replace all inflated claims with general, truthful statements. "Growing" community, "expensive monthly subscriptions" instead of specific dollar amounts.
* **Rationale**: AdSense reviewers cross-reference claims against verifiable data. Hedged language passes review while remaining honest and compelling.

---

### 012 - 3-Way A/B Test Generator Tool
* **Date**: 2026-08-18
* **Context**: YouTube Studio's native "Test & Compare" feature lets creators test up to 3 thumbnail/title variants. No free tool existed to generate strategic variant packs.
* **Decision**: Create `/youtube-ab-test-generator` with `ABTestGeneratorClient.tsx` and `abTest.ts` server action. Generates 3 differentiated packaging variants (Title + Thumbnail Text) using distinct psychological frameworks.
* **Rationale**: Fills an unserved market gap. Zero-competition SEO keyword. Directly integrates with YouTube Studio's built-in testing workflow.

---

### 013 - Zero-Cost Client Utility Pillars (Thumbnail Downloader & Money/RPM Calculator)
* **Date**: 2026-09-25
* **Context**: High-intent creator searches like thumbnail extraction and YouTube RPM estimation attract massive organic traffic with zero LLM API cost.
* **Decision**: Launch `/youtube-thumbnail-downloader` (`extractTags.ts` + `/api/download-thumbnail`) and `/youtube-money-calculator` (`MoneyCalculatorClient.tsx`) as zero-AI-quota flagship tools.
* **Rationale**: Increases organic retention, lowers per-session inference cost, and complements AI packaging tools.

---

### 014 - Broadcast Studio Editorial Redesign & Live Preview Simulators
* **Date**: 2026-12-08
* **Context**: Needed to eliminate repetitive generic AI SaaS layout patterns and unify the site around tactile creator tooling.
* **Decision**: Refactor UI (`a718402`, `f9891b6`) under the **Broadcast Studio Editorial** design system (Geist Sans + Geist Mono, obsidian glass cards, asymmetric editorial bento grids, `HomeYouTubePreview`, `MobileFeedSimulator`, `HookTeleprompterModal`, `CreatorPipelineBar`, `CharacterLimitGauge`, and `ToastProvider`).
* **Rationale**: Prevents banner blindness, establishes authentic studio credibility, and gives creators immediate visual feedback on mobile title truncation and 500-character tag ceilings.

---

### 015 - AdSense Value-Inventory Shield & AI Search Readiness
* **Date**: 2026-12-05
* **Context**: Google AdSense rejects sites that serve ad requests on 404 pages, render empty ad boxes, or fail to disclose affiliate links, while AI assistants increasingly cite `llms.txt`.
* **Decision**: Pause AdSense requests on `src/app/not-found.tsx` (`pauseAdRequests = 1` + `noindex`), return `null` from `AdSense.tsx` components when unconfigured or denied, add disclosures to `/creator-gear`, publish `public/llms.txt`, and wire `/api/indexnow` + Tavily primary context search in `liveSearchContext.ts`.
* **Rationale**: Protects AdSense standing and makes FreeViralKit discoverable across both traditional search engines and AI crawlers.
