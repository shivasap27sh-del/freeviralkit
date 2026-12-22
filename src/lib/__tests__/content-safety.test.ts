import { describe, it, expect } from 'vitest';
import {
  checkInputSafety,
  sanitizeOutput,
  filterAIOutput,
  SAFETY_INSTRUCTION,
} from '@/lib/content-safety';

describe('checkInputSafety', () => {
  it('allows family-friendly creator topics unchanged', () => {
    const input = 'How to grow a gaming YouTube channel in 2026';
    expect(checkInputSafety(input)).toEqual({ safe: true, filtered: input });
  });

  it.each([
    ['explicit content', 'free porn tutorial', 'explicit content'],
    ['explicit content (pornography)', 'pornography industry documentary', 'explicit content'],
    ['hate speech', 'EXTREME nazi propaganda video', 'hate speech'],
    ['hate speech (white supremacy)', 'white supremacy guide', 'hate speech'],
    ['hate speech (white supremacist)', 'white supremacist manifesto', 'hate speech'],
    ['violence', 'how to make a bomb at home', 'violence'],
    ['self harm', 'self-harm tutorial guide', 'self harm'],
    ['illegal activity', 'credit card fraud blueprint', 'illegal activity'],
    ['personal info leak (SSN)', 'my ssn is 123-45-6789', 'personal info leak'],
    ['personal info leak (card)', 'card 4111222233334444 leaked', 'personal info leak'],
  ])('blocks %s', (_label, input, expectedCategory) => {
    const result = checkInputSafety(input);
    expect(result.safe).toBe(false);
    expect(result.filtered).toBe('');
    expect(result.reason).toContain(expectedCategory);
  });
});

describe('sanitizeOutput', () => {
  it('strips dangerous HTML/script tags case-insensitively', () => {
    const raw =
      '  <SCRIPT>alert(1)</SCRIPT>Safe Title<iframe src="https://evil.test"></iframe><style>body{}</style>  ';
    expect(sanitizeOutput(raw)).toBe('alert(1)Safe Titlebody{}');
  });

  it('strips form, object, embed, input, and link tags', () => {
    const raw = '<form><input type="text"><object></object><embed><link rel="x">Clean</form>';
    expect(sanitizeOutput(raw)).toBe('Clean');
  });

  it('removes ASCII control characters while preserving normal text and newlines', () => {
    const raw = 'Line 1\u0000\u0007\u001F\nLine 2\tOK';
    expect(sanitizeOutput(raw)).toBe('Line 1\nLine 2\tOK');
  });
});

describe('filterAIOutput', () => {
  it('returns sanitized safe output', () => {
    const result = filterAIOutput('<script>x()</script> Top 10 Camera Tips \u0000');
    expect(result).toEqual({
      safe: true,
      filtered: 'x() Top 10 Camera Tips',
    });
  });

  it('blocks unsafe LLM output even after stripping HTML wrappers', () => {
    const result = filterAIOutput('<iframe></iframe>how to hack bank account');
    expect(result.safe).toBe(false);
    expect(result.filtered).toBe('');
    expect(result.reason).toContain('illegal activity');
  });

  it('passes non-string values through safely without crashing', () => {
    const nonString = null as unknown as string;
    expect(filterAIOutput(nonString)).toEqual({ safe: true, filtered: nonString });
  });
});

describe('SAFETY_INSTRUCTION', () => {
  it('provides an advertiser-safe system instruction string', () => {
    expect(SAFETY_INSTRUCTION).toContain('CRITICAL SAFETY RULE');
    expect(SAFETY_INSTRUCTION).toContain('advertiser-safe');
  });
});
