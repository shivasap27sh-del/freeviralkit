import { describe, it, expect } from 'vitest';
import {
  safeParseJsonArray,
  safeParseChannelNames,
  safeParseShortsIdeas,
  safeParseJsonObject,
} from '@/lib/ai/parsers';

describe('safeParseJsonArray', () => {
  it('filters blank entries when given an array directly', () => {
    expect(safeParseJsonArray(['Title A', '   ', '', 42])).toEqual(['Title A', '42']);
  });

  it('parses a JSON array embedded in prose and markdown fences', () => {
    const raw = 'Here are your titles:\n```json\n["Alpha Hook", "Beta Hook"]\n```\nEnjoy!';
    expect(safeParseJsonArray(raw)).toEqual(['Alpha Hook', 'Beta Hook']);
  });

  it('strips leaked markdown fences without eating attached title words', () => {
    const raw = '["```json Clean Title```", "```jsonAttached Title```", "{broken", "Second Title"]';
    expect(safeParseJsonArray(raw)).toEqual(['Clean Title', 'Attached Title', 'Second Title']);
  });

  it('falls back to quoted strings when JSON array syntax is malformed', () => {
    const raw = '```json\n["Title One", "Title Two", "Escaped \\"Quote\\""';
    expect(safeParseJsonArray(raw)).toEqual(['Title One', 'Title Two', 'Escaped "Quote"']);
  });

  it('falls back to bulleted/numbered lines when no JSON or quotes exist', () => {
    const raw = '- First idea\n* Second idea\n3. Third idea\n```';
    expect(safeParseJsonArray(raw)).toEqual(['First idea', 'Second idea', 'Third idea']);
  });

  it('returns an empty array for empty or nullish inputs', () => {
    expect(safeParseJsonArray('')).toEqual([]);
    expect(safeParseJsonArray(null)).toEqual([]);
    expect(safeParseJsonArray(undefined)).toEqual([]);
  });
});

describe('safeParseChannelNames', () => {
  it('parses structured channel name categories inside markdown fences', () => {
    const raw =
      '```json\n{"catchy":["ClickLab"],"seo":["YouTube SEO Pro"],"brandable":["Vira"],"shorts":["ClipDrop"]}\n```';
    expect(safeParseChannelNames(raw)).toEqual({
      catchy: ['ClickLab'],
      seo: ['YouTube SEO Pro'],
      brandable: ['Vira'],
      shorts: ['ClipDrop'],
    });
  });

  it('defaults non-array category values to empty arrays and drops fenced entries', () => {
    const raw = '{"catchy":["```bad","GoodName"],"seo":"invalid","brandable":null}';
    expect(safeParseChannelNames(raw)).toEqual({
      catchy: ['GoodName'],
      seo: [],
      brandable: [],
      shorts: [],
    });
  });

  it('recovers categories via regex fallback when JSON is truncated', () => {
    const raw = '{"catchy": ["NeonFrame", "ByteBeat"], "seo": ["TechTipsDaily"';
    expect(safeParseChannelNames(raw)).toEqual({
      catchy: ['NeonFrame', 'ByteBeat'],
      seo: [],
      brandable: [],
      shorts: [],
    });
  });

  it('returns empty category arrays for empty or unparseable text', () => {
    const empty = { catchy: [], seo: [], brandable: [], shorts: [] };
    expect(safeParseChannelNames('')).toEqual(empty);
    expect(safeParseChannelNames('completely unparseable response')).toEqual(empty);
  });
});

describe('safeParseShortsIdeas', () => {
  it('extracts valid shorts idea objects wrapped in prose and fences', () => {
    const raw =
      'Ideas:\n```json\n[{"title":"3s Hook","hook":"Stop doing this","visuals":"Split screen","audio":"Whoosh"}]\n```';
    expect(safeParseShortsIdeas(raw)).toEqual([
      {
        title: '3s Hook',
        hook: 'Stop doing this',
        visuals: 'Split screen',
        audio: 'Whoosh',
      },
    ]);
  });

  it('returns an empty array for empty, malformed, or empty-array outputs', () => {
    expect(safeParseShortsIdeas('')).toEqual([]);
    expect(safeParseShortsIdeas('[]')).toEqual([]);
    expect(safeParseShortsIdeas('[{"title": broken}]')).toEqual([]);
    expect(safeParseShortsIdeas('{"not":"an array"}')).toEqual([]);
  });
});

describe('safeParseJsonObject', () => {
  it('parses a clean JSON object wrapped in prose and markdown fences', () => {
    const raw = 'Result:\n```json\n{"score":92,"verdict":"Strong"}\n```';
    expect(safeParseJsonObject<{ score: number; verdict: string }>(raw)).toEqual({
      score: 92,
      verdict: 'Strong',
    });
  });

  it('repairs truncated JSON objects ending after a comma', () => {
    const truncated = '{"items":[{"name":"Title A"},';
    expect(safeParseJsonObject<{ items: Array<{ name: string }> }>(truncated)).toEqual({
      items: [{ name: 'Title A' }],
    });
  });

  it('returns null for empty or non-object text', () => {
    expect(safeParseJsonObject('')).toBeNull();
    expect(safeParseJsonObject('just plain text')).toBeNull();
    expect(safeParseJsonObject('[1, 2, 3]')).toBeNull();
  });
});
