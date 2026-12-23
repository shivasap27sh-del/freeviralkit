import { describe, it, expect } from 'vitest';
import {
  sanitizeBlogHtml,
  sanitizeHref,
  sanitizeImgSrc,
  extractTopLevelDivs,
} from './blogSanitize';

describe('blogSanitize P1 security guards', () => {
  it('blocks javascript:, vbscript:, and data: links while allowing https and relative paths', () => {
    expect(sanitizeHref('javascript:alert(1)')).toBe('#');
    expect(sanitizeHref('  JaVaScRiPt:alert(1)')).toBe('#');
    expect(sanitizeHref('vbscript:msgbox(1)')).toBe('#');
    expect(sanitizeHref('data:text/html,<script>alert(1)</script>')).toBe('#');
    expect(sanitizeHref('https://freeviralkit.com/tools')).toBe('https://freeviralkit.com/tools');
    expect(sanitizeHref('/youtube-title-generator')).toBe('/youtube-title-generator');
    expect(sanitizeHref('#faq')).toBe('#faq');
  });

  it('blocks unsafe image sources while allowing https and local /blog paths', () => {
    expect(sanitizeImgSrc('javascript:alert(1)')).toBe('');
    expect(sanitizeImgSrc('data:image/svg+xml,<svg onload=alert(1)>')).toBe('');
    expect(sanitizeImgSrc('/blog/youtube-chapters-timeline.jpg')).toBe('/blog/youtube-chapters-timeline.jpg');
    expect(sanitizeImgSrc('https://images.unsplash.com/photo-123')).toBe('https://images.unsplash.com/photo-123');
  });

  it('strips script/iframe tags, inline event handlers, and javascript hrefs from DB HTML blocks', () => {
    const dirty =
      '<div class="card"><script>alert(1)</script><iframe src="https://evil.test"></iframe><a href="javascript:alert(1)" onclick="evil()">Click</a><img src="x" onerror="alert(1)" alt="ok">Safe</div>';
    const clean = sanitizeBlogHtml(dirty);
    expect(clean).not.toMatch(/<script/i);
    expect(clean).not.toMatch(/<iframe/i);
    expect(clean).not.toMatch(/onclick=/i);
    expect(clean).not.toMatch(/onerror=/i);
    expect(clean).not.toMatch(/javascript:/i);
    expect(clean).toContain('Safe');
  });

  it('blocks nested tags, unquoted javascript hrefs, slash-separated svg onload, and entity-encoded schemes', () => {
    expect(sanitizeBlogHtml('<scr<script></script>ipt>alert(1)</script>')).not.toMatch(/<script/i);
    expect(sanitizeBlogHtml('<a href=javascript:alert(1)>x</a>')).not.toMatch(/javascript:/i);
    expect(sanitizeBlogHtml('<svg/onload=alert(1)>')).not.toMatch(/onload|<svg/i);
    expect(sanitizeBlogHtml('<img srcset="javascript:alert(1)">')).not.toMatch(/javascript:/i);
    expect(sanitizeHref('&#106;avascript:alert(1)')).toBe('#');
    expect(sanitizeHref('&#x6a;avascript:alert(1)')).toBe('#');
    expect(sanitizeImgSrc('//evil.test/x.png')).toBe('');
  });

  it('preserves trailing content when a DB blog post has an unclosed <div>', () => {
    const raw = 'Before\n\n<div class="box">Unclosed text\n\nAfter paragraph';
    const { text } = extractTopLevelDivs(raw);
    expect(text).toContain('Before');
    expect(text).toContain('Unclosed text');
    expect(text).toContain('After paragraph');
  });
});
