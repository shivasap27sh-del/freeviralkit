import { describe, expect, it } from 'vitest';
import {
  CREATOR_VAULT_KEY,
  DEFAULT_MONEY_DAILY_VIEWS,
  MAX_VAULT_HISTORY,
  MONEY_MAX_DAILY_VIEWS,
  MONEY_MIN_DAILY_VIEWS,
  buildMoneyShareParams,
  clearCreatorVault,
  loadCreatorVault,
  parseMoneyShareParams,
  sanitizeVaultPatch,
  saveCreatorVaultPatch,
  type StorageLike,
} from './creator-vault';
import { geoTiers, nichePresets } from '@/data/moneyCalculatorData';

function createMemoryStorage(initial?: Record<string, string>): StorageLike {
  const map = new Map<string, string>(Object.entries(initial ?? {}));
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

function createThrowingStorage(): StorageLike {
  return {
    getItem: () => {
      throw new Error('SecurityError');
    },
    setItem: () => {
      throw new Error('QuotaExceededError');
    },
    removeItem: () => {
      throw new Error('SecurityError');
    },
  };
}

describe('creator-vault', () => {
  it('sanitizes whitespace, duplicates, invalid types, and oversized fields', () => {
    const sanitized = sanitizeVaultPatch({
      activeTopic: '   Tokyo Budget Vlog   ',
      selectedTitle: '   ',
      hooks: [' Hook A ', '', 'hook a', 'Hook B'],
      tags: ['travel', 'Travel', ' tokyo ', ''],
      description: `  ${'d'.repeat(5500)}  `,
      updatedAt: -10,
    });

    expect(sanitized.activeTopic).toBe('Tokyo Budget Vlog');
    expect(sanitized.selectedTitle).toBeUndefined();
    expect(sanitized.hooks).toEqual(['Hook A', 'Hook B']);
    expect(sanitized.tags).toEqual(['travel', 'tokyo']);
    expect(sanitized.description).toHaveLength(5000);
    expect(sanitized.updatedAt).toBeUndefined();
  });

  it('caps recentTopics at MAX_VAULT_HISTORY with newest-first deduplication', () => {
    const storage = createMemoryStorage();
    const topics = ['Topic 1', 'Topic 2', 'Topic 3', 'Topic 4', 'Topic 5', 'Topic 6', 'topic 4'];

    for (const topic of topics) {
      saveCreatorVaultPatch({ activeTopic: topic }, storage);
    }

    const vault = loadCreatorVault(storage);
    expect(MAX_VAULT_HISTORY).toBe(5);
    expect(vault?.activeTopic).toBe('topic 4');
    expect(vault?.recentTopics).toEqual(['topic 4', 'Topic 6', 'Topic 5', 'Topic 3', 'Topic 2']);
    expect(vault?.recentTopics).toHaveLength(MAX_VAULT_HISTORY);
  });

  it('merges partial patches without clobbering existing fields or activeTopic', () => {
    const storage = createMemoryStorage();

    saveCreatorVaultPatch(
      { activeTopic: 'AI Editing Tips', selectedTitle: 'Edit 5x Faster with AI' },
      storage
    );
    saveCreatorVaultPatch(
      { activeTopic: '   ', tags: ['ai editing', 'youtube tips'], description: 'Full SEO desc' },
      storage
    );
    saveCreatorVaultPatch({ hooks: ['Stop wasting 4 hours editing.'] }, storage);

    const vault = loadCreatorVault(storage);
    expect(vault).not.toBeNull();
    expect(vault?.activeTopic).toBe('AI Editing Tips');
    expect(vault?.selectedTitle).toBe('Edit 5x Faster with AI');
    expect(vault?.tags).toEqual(['ai editing', 'youtube tips']);
    expect(vault?.description).toBe('Full SEO desc');
    expect(vault?.hooks).toEqual(['Stop wasting 4 hours editing.']);
    expect(vault?.recentTopics).toEqual(['AI Editing Tips']);
    expect(typeof vault?.updatedAt).toBe('number');
    expect(vault!.updatedAt).toBeGreaterThan(0);
  });

  it('returns null safely for missing, corrupt, non-object, or empty JSON payloads', () => {
    expect(loadCreatorVault(createMemoryStorage())).toBeNull();
    expect(loadCreatorVault(createMemoryStorage({ [CREATOR_VAULT_KEY]: '{bad json' }))).toBeNull();
    expect(loadCreatorVault(createMemoryStorage({ [CREATOR_VAULT_KEY]: '["not","an","object"]' }))).toBeNull();
    expect(loadCreatorVault(createMemoryStorage({ [CREATOR_VAULT_KEY]: '{}' }))).toBeNull();
    expect(loadCreatorVault(createMemoryStorage({ [CREATOR_VAULT_KEY]: '{"activeTopic":42}' }))).toBeNull();
  });

  it('clears the vault and never throws on storage or SSR errors', () => {
    const storage = createMemoryStorage();
    saveCreatorVaultPatch({ activeTopic: 'Finance Basics' }, storage);
    expect(loadCreatorVault(storage)?.activeTopic).toBe('Finance Basics');

    clearCreatorVault(storage);
    expect(loadCreatorVault(storage)).toBeNull();

    const broken = createThrowingStorage();
    expect(loadCreatorVault(broken)).toBeNull();
    expect(saveCreatorVaultPatch({ activeTopic: 'Safe' }, broken)).toBeNull();
    expect(() => clearCreatorVault(broken)).not.toThrow();

    // Node environment has no window object — verifies SSR safety directly
    expect(typeof window).toBe('undefined');
    expect(loadCreatorVault()).toBeNull();
    expect(saveCreatorVaultPatch({ activeTopic: 'SSR Safe' })).toBeNull();
    expect(() => clearCreatorVault()).not.toThrow();
  });
});

describe('money calculator share params', () => {
  it('round-trips valid params for both sponsorship states', () => {
    const queryOn = buildMoneyShareParams({
      views: 125000,
      nicheId: 'tech',
      geoId: 'tier2',
      sponsorships: true,
    });
    expect(queryOn).toBe('views=125000&niche=tech&geo=tier2&sponsors=1');

    const parsedOn = parseMoneyShareParams(queryOn, nichePresets, geoTiers);
    expect(parsedOn.views).toBe(125000);
    expect(parsedOn.niche.id).toBe('tech');
    expect(parsedOn.geo.id).toBe('tier2');
    expect(parsedOn.sponsorships).toBe(true);

    const queryOff = buildMoneyShareParams({
      views: 25000,
      nicheId: 'gaming',
      geoId: 'tier3',
      sponsorships: false,
    });
    const parsedOff = parseMoneyShareParams(new URLSearchParams(`?${queryOff}`), nichePresets, geoTiers);
    expect(parsedOff.views).toBe(25000);
    expect(parsedOff.niche.id).toBe('gaming');
    expect(parsedOff.geo.id).toBe('tier3');
    expect(parsedOff.sponsorships).toBe(false);
  });

  it('clamps out-of-range views and falls back for invalid numbers', () => {
    expect(
      buildMoneyShareParams({ views: 50, nicheId: 'finance', geoId: 'tier1', sponsorships: true })
    ).toContain(`views=${MONEY_MIN_DAILY_VIEWS}`);
    expect(
      buildMoneyShareParams({ views: 99999999, nicheId: 'finance', geoId: 'tier1', sponsorships: true })
    ).toContain(`views=${MONEY_MAX_DAILY_VIEWS}`);
    expect(
      buildMoneyShareParams({ views: Number.NaN, nicheId: 'finance', geoId: 'tier1', sponsorships: true })
    ).toContain(`views=${DEFAULT_MONEY_DAILY_VIEWS}`);

    expect(parseMoneyShareParams('views=10', nichePresets, geoTiers).views).toBe(MONEY_MIN_DAILY_VIEWS);
    expect(parseMoneyShareParams('views=50000000', nichePresets, geoTiers).views).toBe(MONEY_MAX_DAILY_VIEWS);
    expect(parseMoneyShareParams('views=12345.7', nichePresets, geoTiers).views).toBe(12346);
    expect(parseMoneyShareParams('views=abc', nichePresets, geoTiers).views).toBe(DEFAULT_MONEY_DAILY_VIEWS);
    expect(parseMoneyShareParams('views=', nichePresets, geoTiers).views).toBe(DEFAULT_MONEY_DAILY_VIEWS);
  });

  it('falls back to defaults for unknown niche/geo and handles boolean variants', () => {
    const parsed = parseMoneyShareParams(
      '?niche=unknown-niche&geo=mars&sponsors=false',
      nichePresets,
      geoTiers
    );
    expect(parsed.niche).toBe(nichePresets[0]);
    expect(parsed.geo).toBe(geoTiers[0]);
    expect(parsed.sponsorships).toBe(false);

    expect(parseMoneyShareParams('sponsors=true', nichePresets, geoTiers).sponsorships).toBe(true);
    expect(parseMoneyShareParams('sponsors=maybe', nichePresets, geoTiers).sponsorships).toBe(true);
    expect(parseMoneyShareParams('', nichePresets, geoTiers).sponsorships).toBe(true);
  });
});
