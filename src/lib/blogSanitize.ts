/**
 * Zero-dependency sanitizers for blog markdown links, images, and DB HTML blocks.
 * Blocks script injection, inline event handlers (quoted, unquoted, or slash-separated),
 * nested tag reassembly, and unsafe URL schemes while preserving trusted styling divs
 * and trailing text on malformed/unclosed HTML.
 */

const SAFE_HREF_SCHEME = /^(https?:|mailto:|\/|#)/i;
const SAFE_IMG_SCHEME = /^(https?:|\/)/i;
const FORBIDDEN_TAG_NAMES =
  'script|iframe|object|embed|applet|style|svg|math|video|audio|source|noscript|link|meta|base|input|button|form|textarea|template';
const FORBIDDEN_TAG_BLOCK = new RegExp(`<(${FORBIDDEN_TAG_NAMES})(?=[\\s/>])[\\s\\S]*?<\\/\\1\\s*>`, 'gi');
const FORBIDDEN_TAG_SINGLE = new RegExp(`<\\/?(${FORBIDDEN_TAG_NAMES})(?=[\\s/>])[^>]*>`, 'gi');
const INLINE_HANDLER_ATTR = /(?:\s|\/)on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const URL_ATTR_QUOTED = /\b(href|src|srcset|xlink:href|formaction|action)\s*=\s*(["'])([\s\S]*?)\2/gi;
const URL_ATTR_UNQUOTED = /\b(href|src|srcset|xlink:href|formaction|action)\s*=\s*([^\s"'=<>`]+)/gi;

function normalizeForSchemeCheck(raw: string): string {
  // Decode minimal numeric entities & strip whitespace/control chars before scheme checking
  return raw
    .replace(/&#x([0-9a-f]+);?/gi, (_m, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);?/g, (_m, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/[\u0000-\u0020\u007F]/g, '');
}

export function sanitizeHref(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '#';
  const normalized = normalizeForSchemeCheck(trimmed);
  if (!normalized || normalized.startsWith('//')) return '#';
  return SAFE_HREF_SCHEME.test(normalized) ? trimmed : '#';
}

export function sanitizeImgSrc(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  const normalized = normalizeForSchemeCheck(trimmed);
  if (!normalized || normalized.startsWith('//')) return '';
  return SAFE_IMG_SCHEME.test(normalized) ? trimmed : '';
}

function sanitizeSrcset(raw: string): string {
  return raw
    .split(',')
    .map((entry) => {
      const parts = entry.trim().split(/\s+/);
      const url = sanitizeImgSrc(parts[0] || '');
      if (!url) return '';
      return parts.slice(1).length > 0 ? `${url} ${parts.slice(1).join(' ')}` : url;
    })
    .filter(Boolean)
    .join(', ');
}

function sanitizeUrlAttrValue(attr: string, val: string): string {
  const lower = attr.toLowerCase();
  if (lower === 'src') return sanitizeImgSrc(val);
  if (lower === 'srcset') return sanitizeSrcset(val);
  return sanitizeHref(val);
}

export function sanitizeBlogHtml(raw: string): string {
  if (!raw || typeof raw !== 'string') return '';
  let current = raw;
  // Loop tag removal until stable so nested fragments like <scr<script></script>ipt> cannot reassemble.
  for (let pass = 0; pass < 5; pass++) {
    const next = current.replace(FORBIDDEN_TAG_BLOCK, '').replace(FORBIDDEN_TAG_SINGLE, '');
    if (next === current) break;
    current = next;
  }

  return current
    .replace(INLINE_HANDLER_ATTR, '')
    .replace(URL_ATTR_QUOTED, (_m, attr: string, quote: string, val: string) => {
      return `${attr}=${quote}${sanitizeUrlAttrValue(attr, val)}${quote}`;
    })
    .replace(URL_ATTR_UNQUOTED, (_m, attr: string, val: string) => {
      return `${attr}="${sanitizeUrlAttrValue(attr, val)}"`;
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
