/**
 * Zero-dependency sanitizers for blog markdown links, images, and DB HTML blocks.
 * Blocks script injection, inline event handlers, and unsafe URL schemes while
 * preserving trusted styling divs and trailing text on malformed/unclosed HTML.
 */

const SAFE_HREF_SCHEME = /^(https?:|mailto:|\/|#)/i;
const SAFE_IMG_SCHEME = /^(https?:|\/)/i;
const FORBIDDEN_TAG_BLOCK = /<(script|iframe|object|embed|style|svg|math|form|textarea|template)\b[\s\S]*?<\/\1>/gi;
const FORBIDDEN_TAG_SINGLE = /<\/?(script|iframe|object|embed|style|link|meta|base|input|button|form|textarea|template)\b[^>]*>/gi;

export function sanitizeHref(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '#';
  // Reject control chars or protocol-relative URLs while allowing safe absolute/relative links
  if (/[\u0000-\u001F\u007F]/.test(trimmed) || trimmed.startsWith('//')) return '#';
  return SAFE_HREF_SCHEME.test(trimmed) ? trimmed : '#';
}

export function sanitizeImgSrc(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (/[\u0000-\u001F\u007F]/.test(trimmed) || trimmed.startsWith('//')) return '';
  return SAFE_IMG_SCHEME.test(trimmed) ? trimmed : '';
}

export function sanitizeBlogHtml(raw: string): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .replace(FORBIDDEN_TAG_BLOCK, '')
    .replace(FORBIDDEN_TAG_SINGLE, '')
    // Strip inline event handlers (onclick=, onerror=, onload=, etc.)
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    // Neutralize unsafe href / src / srcset values
    .replace(/\b(href|src)\s*=\s*(["'])([\s\S]*?)\2/gi, (_match, attr: string, quote: string, val: string) => {
      const safe = attr.toLowerCase() === 'href' ? sanitizeHref(val) : sanitizeImgSrc(val);
      return `${attr}=${quote}${safe}${quote}`;
    });
}

/**
 * Extracts balanced top-level `<div>...</div>` blocks for custom callout rendering.
 * If a post contains an unclosed `<div>`, falls back to leaving the text inline
 * rather than silently discarding the remainder of the article.
 */
export function extractTopLevelDivs(str: string): { text: string; blocks: string[] } {
  const blocks: string[] = [];
  let result = '';
  let i = 0;

  while (i < str.length) {
    if (str.slice(i, i + 4).toLowerCase() === '<div') {
      let depth = 0;
      const start = i;
      let closed = false;
      let j = i;

      while (j < str.length) {
        if (str.slice(j, j + 4).toLowerCase() === '<div') {
          depth++;
          j += 4;
        } else if (str.slice(j, j + 6).toLowerCase() === '</div>') {
          depth--;
          j += 6;
          if (depth === 0) {
            blocks.push(sanitizeBlogHtml(str.substring(start, j)));
            result += `\n\n__HTML_BLOCK_${blocks.length - 1}__\n\n`;
            i = j;
            closed = true;
            break;
          }
        } else {
          j++;
        }
      }

      if (!closed) {
        // Keep the unclosed fragment safe and preserve all trailing content
        result += sanitizeBlogHtml(str.slice(start, start + 4));
        i = start + 4;
      }
    } else {
      result += str[i];
      i++;
    }
  }

  return { text: result, blocks };
}
