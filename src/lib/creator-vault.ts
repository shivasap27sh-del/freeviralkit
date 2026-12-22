// Zero-PII, client-only localStorage vault that preserves a creator's active
// video workflow across FreeViralKit tools and builds safe shareable permalinks.

export const CREATOR_VAULT_KEY = 'fvk_creator_vault_v1';
export const MAX_VAULT_HISTORY = 5;

export const MONEY_MIN_DAILY_VIEWS = 1000;
export const MONEY_MAX_DAILY_VIEWS = 2000000;
export const DEFAULT_MONEY_DAILY_VIEWS = 50000;

const MAX_TEXT_LENGTH = 200;
const MAX_DESCRIPTION_LENGTH = 5000;
const MAX_HOOKS = 20;
const MAX_HOOK_LENGTH = 300;
const MAX_TAGS = 50;
const MAX_TAG_LENGTH = 100;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface CreatorVaultData {
  activeTopic?: string;
  selectedTitle?: string;
  hooks?: string[];
  tags?: string[];
  description?: string;
  recentTopics?: string[];
  updatedAt: number;
}

export type CreatorVaultPatch = Partial<CreatorVaultData>;

export interface MoneyShareInput {
  views: number;
  nicheId: string;
  geoId: string;
  sponsorships: boolean;
}

export interface ParsedMoneyShareParams<
  N extends { id: string },
  G extends { id: string },
> {
  views: number;
  niche: N;
  geo: G;
  sponsorships: boolean;
}

function getBrowserStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function sanitizeText(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, maxLength);
}

function sanitizeStringList(
  value: unknown,
  maxItems: number,
  maxLength: number
): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const seen = new Set<string>();
  const result: string[] = [];

  for (const item of value) {
    const cleaned = sanitizeText(item, maxLength);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(cleaned);
    if (result.length >= maxItems) break;
  }

  return result.length > 0 ? result : undefined;
}

function mergeRecentTopics(
  existing: string[] | undefined,
  nextTopic: string | undefined
): string[] | undefined {
  const candidates = nextTopic ? [nextTopic, ...(existing ?? [])] : existing;
  return sanitizeStringList(candidates, MAX_VAULT_HISTORY, MAX_TEXT_LENGTH);
}

function hasVaultContent(data: CreatorVaultPatch): boolean {
  return Boolean(
    data.activeTopic ||
      data.selectedTitle ||
      data.description ||
      data.hooks?.length ||
      data.tags?.length ||
      data.recentTopics?.length
  );
}

export function sanitizeVaultPatch(patch: unknown): CreatorVaultPatch {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return {};
  const raw = patch as Record<string, unknown>;
  const cleaned: CreatorVaultPatch = {};

  const activeTopic = sanitizeText(raw.activeTopic, MAX_TEXT_LENGTH);
  if (activeTopic) cleaned.activeTopic = activeTopic;

  const selectedTitle = sanitizeText(raw.selectedTitle, MAX_TEXT_LENGTH);
  if (selectedTitle) cleaned.selectedTitle = selectedTitle;

  const description = sanitizeText(raw.description, MAX_DESCRIPTION_LENGTH);
  if (description) cleaned.description = description;

  const hooks = sanitizeStringList(raw.hooks, MAX_HOOKS, MAX_HOOK_LENGTH);
  if (hooks) cleaned.hooks = hooks;

  const tags = sanitizeStringList(raw.tags, MAX_TAGS, MAX_TAG_LENGTH);
  if (tags) cleaned.tags = tags;

  const recentTopics = sanitizeStringList(
    raw.recentTopics,
    MAX_VAULT_HISTORY,
    MAX_TEXT_LENGTH
  );
  if (recentTopics) cleaned.recentTopics = recentTopics;

  if (typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt) && raw.updatedAt > 0) {
    cleaned.updatedAt = Math.floor(raw.updatedAt);
  }

  return cleaned;
}

export function loadCreatorVault(storage?: StorageLike): CreatorVaultData | null {
  const store = storage ?? getBrowserStorage();
  if (!store) return null;

  try {
    const raw = store.getItem(CREATOR_VAULT_KEY);
    if (!raw) return null;
    const cleaned = sanitizeVaultPatch(JSON.parse(raw));
    if (!hasVaultContent(cleaned)) return null;
    return {
      ...cleaned,
      updatedAt: cleaned.updatedAt ?? Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveCreatorVaultPatch(
  patch: CreatorVaultPatch,
  storage?: StorageLike
): CreatorVaultData | null {
  const store = storage ?? getBrowserStorage();
  if (!store) return null;

  const existing = loadCreatorVault(store);
  const cleaned = sanitizeVaultPatch(patch);
  const recentTopics = mergeRecentTopics(
    cleaned.recentTopics ?? existing?.recentTopics,
    cleaned.activeTopic
  );

  const next: CreatorVaultData = {
    ...existing,
    ...cleaned,
    ...(recentTopics ? { recentTopics } : {}),
    updatedAt: cleaned.updatedAt ?? Date.now(),
  };

  if (!hasVaultContent(next)) return null;

  try {
    store.setItem(CREATOR_VAULT_KEY, JSON.stringify(next));
    return next;
  } catch {
    return null;
  }
}

export function clearCreatorVault(storage?: StorageLike): void {
  const store = storage ?? getBrowserStorage();
  if (!store) return;

  try {
    store.removeItem(CREATOR_VAULT_KEY);
  } catch {
    // Ignore storage access restrictions or quota errors.
  }
}

function clampDailyViews(raw: number): number {
  if (!Number.isFinite(raw)) return DEFAULT_MONEY_DAILY_VIEWS;
  return Math.min(MONEY_MAX_DAILY_VIEWS, Math.max(MONEY_MIN_DAILY_VIEWS, Math.round(raw)));
}

export function buildMoneyShareParams({
  views,
  nicheId,
  geoId,
  sponsorships,
}: MoneyShareInput): string {
  const params = new URLSearchParams({
    views: String(clampDailyViews(views)),
    niche: nicheId.trim(),
    geo: geoId.trim(),
    sponsors: sponsorships ? '1' : '0',
  });
  return params.toString();
}

export function parseMoneyShareParams<
  N extends { id: string },
  G extends { id: string },
>(
  searchParams: URLSearchParams | string,
  nichePresets: readonly N[],
  geoTiers: readonly G[]
): ParsedMoneyShareParams<N, G> {
  const params =
    typeof searchParams === 'string'
      ? new URLSearchParams(searchParams.startsWith('?') ? searchParams.slice(1) : searchParams)
      : searchParams;

  const rawViews = params.get('views')?.trim();
  const views = rawViews ? clampDailyViews(Number(rawViews)) : DEFAULT_MONEY_DAILY_VIEWS;

  const nicheParam = params.get('niche')?.trim();
  const niche = nichePresets.find((preset) => preset.id === nicheParam) ?? nichePresets[0];

  const geoParam = params.get('geo')?.trim();
  const geo = geoTiers.find((tier) => tier.id === geoParam) ?? geoTiers[0];

  const sponsorsParam = params.get('sponsors')?.trim().toLowerCase();
  const sponsorships = sponsorsParam === '0' || sponsorsParam === 'false' ? false : true;

  return { views, niche, geo, sponsorships };
}
