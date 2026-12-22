import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockExecFileSync = vi.fn();

vi.mock('node:child_process', () => ({
  execFileSync: (...args: unknown[]) => mockExecFileSync(...args),
}));

import { getSourceLastModifiedDates, SourceHistoryError } from './source-history';

describe('getSourceLastModifiedDates', () => {
  beforeEach(() => {
    mockExecFileSync.mockReset();
  });

  it('throws when given no source files', () => {
    expect(() => getSourceLastModifiedDates([])).toThrow(SourceHistoryError);
  });

  it('parses commit timestamps returned by git', () => {
    mockExecFileSync.mockReturnValue('1797000000\nsrc/app/page.tsx\n');
    const result = getSourceLastModifiedDates(['src/app/page.tsx']);
    expect(result.get('src/app/page.tsx')?.toISOString()).toBe(new Date(1797000000 * 1000).toISOString());
  });

  it('falls back to the deterministic baseline date when git is unavailable at runtime', () => {
    mockExecFileSync.mockImplementation(() => {
      throw new Error('spawnSync git ENOENT');
    });
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const result = getSourceLastModifiedDates(['src/app/page.tsx', 'src/app/about/page.tsx']);
    expect(result.get('src/app/page.tsx')?.toISOString()).toBe('2026-12-08T00:00:00.000Z');
    expect(result.get('src/app/about/page.tsx')?.toISOString()).toBe('2026-12-08T00:00:00.000Z');
    expect(warnSpy).toHaveBeenCalledOnce();
    warnSpy.mockRestore();
  });
});
