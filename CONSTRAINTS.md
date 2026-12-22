# Operational Boundaries & Constraints (`CONSTRAINTS.md`)

This document defines the strict, non-negotiable boundaries, safety rules, and operational constraints for AI developers working on `freeviralkit`.

---

## 🚫 1. Deployment & AdSense Constraints (CRITICAL)

* **Deployment Approval Gate**: Deployment is allowed (no blanket freeze), **but ALWAYS ask Shiva for explicit confirmation immediately before every Git push or Vercel deploy**.
* **Environment Synchronization**: When pushing changes in the future, ALWAYS remind Shiva to sync all `.env.local` variables (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `DATABASE_URL`, `GROQ_API_KEY`, `GROQ_API_KEY_2`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`, `TAVILY_API_KEY`, `INDEXNOW_SECRET`, and `NEXT_PUBLIC_*`) into the Vercel Dashboard environment settings.
* **Commit Exclusion Rule**: **NEVER** commit `.py` files or unverified backend scripts that could trigger indexing issues or violate Google AdSense policies. Keep all helper/testing scripts strictly inside the `scripts/` folder.
* **Workspace Root Cleanliness**: Never write unscoped planning or task-tracking files (`task.md`, `plan.md`, `todo.md`) at the workspace root; store active session artifacts in the per-conversation artifact directory (`<appDataDir>/brain/<conversation-id>/`).

---

## 🛡️ 2. API Quotas & Rate Limits

* **Groq API Safety**: Implement rate-limiting and prompt size validation to avoid exceeding Groq free tier / paid tier quotas.
* **YouTube Data API Safety**: Do not spam YouTube API calls. Cache channel/video queries using Upstash Redis where applicable.
* **Fallback Logic**: Server Actions interacting with external APIs (Wikipedia, DuckDuckGo, Groq) **MUST** include graceful `try/catch` fallbacks to standard AI generation if external web search endpoints time out or fail.

---

## 🛠️ 3. Code Modification Rules

* **Incremental Edits Only**: Always use chunked patching tools (`replace_file_content` / `multi_replace_file_content`). Avoid full-file overwrites unless performing a full structural refactor.
* **No-Spaghetti Revert Rule**: If a patch breaks the application or build, **revert immediately** to the last clean commit/state rather than stacking patches on top of broken code.
* **Build Verification**: Never declare a task resolved without running `npm run build` or local verification commands to confirm zero TypeScript, ESLint, or runtime compilation errors.

---

## 🎨 4. Frontend & UI Guidelines

* **Premium Aesthetics First**: Modern typography, harmonious dark-mode palettes, glassmorphism, smooth micro-animations, and subtle hover transitions.
* **YouTube Studio UX Standard**: Maintain 16:9 canvas mockups, character length gauges (e.g., 100 chars for titles, 5000 chars for descriptions), and instant copy-to-clipboard functionality.
* **Zero Generic Defaults**: Avoid plain unstyled HTML buttons or default browser controls.

---

## 🛡️ 5. Content Safety & AI Output Moderation

* **Pre-Generation Input Check**: All user input MUST pass through `checkInputSafety()` from `src/lib/content-safety.ts` before being sent to any AI provider. Blocked categories: explicit content, hate speech, violence, self-harm, illegal activity, PII leaks.
* **Post-Generation Output Filter**: All AI output MUST pass through `filterAIOutput()` before returning to users. Strip HTML/script injection, control characters, and blocked patterns.
* **System Prompt Safety Instruction**: Every AI system prompt MUST include the `SAFETY_INSTRUCTION` constant to instruct the LLM to generate advertiser-safe content.
* **No Raw LLM Output**: Never return unfiltered AI responses directly to the client on ad-serving pages.

---

## 🔐 6. GDPR & Consent Compliance

* **GA4 Consent Gating**: Google Analytics scripts MUST only load when `consent.analytics === true` via `ConsentGatedScripts.tsx`.
* **AdSense Exception & 404 Shield**: AdSense auto-ads script loads unconditionally in `layout.tsx` `<head>` for Google reviewer site ownership verification. `AdUnit`, `InContentAd`, and `BannerAd` return `null` when slots are unconfigured or advertising consent is denied (never rendering empty placeholder boxes). `src/app/not-found.tsx` MUST keep `window.adsbygoogle.pauseAdRequests = 1` and `noindex` metadata to satisfy Google's "Valuable Inventory" policy.
* **Cookie Storage**: Consent state stored in `fvk_consent` cookie (365 days, `SameSite=Lax`) + localStorage for fast client reads.
* **Banner Behavior**: Cookie banner MUST appear on first visit. Footer MUST include a "Cookie Settings" link to reopen the banner.

---

## ⚡ 7. Multi-AI Provider Rules

* **No Single-Provider Hardcoding**: All AI generation MUST go through `generateWithFallback()` in `src/lib/ai/providers.ts`. Never call a single provider directly from server actions.
* **Provider Order & Resilience**: Active failover order is `Groq` (dual-key 650ms hedged racing) → `Cloudflare Workers AI` (5-model cascade) → `Google Gemini` (`gemini-3.6-flash`) → `OpenRouter` (multi-key + 7-model free cascade).
* **Timeout Discipline**: Provider timeouts in `src/lib/ai/providers/*.ts` are currently configured at `12000ms` (12s) to accommodate multi-model cascades without premature abort. Keep `withTimeout()` bounded and avoid blocking serverless limits.
* **Cache-First**: Always check L1/L2 semantic cache (`src/lib/ai/cache.ts`) before hitting the AI provider pool.
