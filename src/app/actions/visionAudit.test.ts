import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  MAX_VISION_IMAGE_BYTES,
  parseVisionAuditResponse,
  validateImageDataUrl,
} from '@/lib/ai/providers/gemini';
import { auditThumbnailAndTitleAction } from './visionAudit';

vi.mock('next/headers', () => ({
  headers: vi.fn(async () => new Headers({ 'x-forwarded-for': '198.51.100.42' })),
}));

const makeDataUrl = (mime: string, byteCount = 32): string =>
  `data:${mime};base64,${Buffer.alloc(byteCount, 0x41).toString('base64')}`;

const validPayload = {
  overallScore: 84,
  mobileLegibilityScore: 78,
  contrastScore: 91,
  synergyStatus: 'complementary',
  synergyNote: 'The bold warning text adds urgency without repeating title words.',
  topFixes: [
    'Increase face crop size by 15% for 168x94px clarity.',
    'Brighten rim lighting on the subject shoulder to pop off dark feed.',
    'Drop the corner badge that crowds the timestamp.',
  ],
};

describe('validateImageDataUrl', () => {
  it('accepts valid PNG, JPEG, and WEBP data URLs', () => {
    for (const mime of ['image/png', 'image/jpeg', 'image/webp'] as const) {
      const result = validateImageDataUrl(makeDataUrl(mime, 64));
      expect(result.valid).toBe(true);
      if (result.valid) {
        expect(result.mimeType).toBe(mime);
        expect(result.byteLength).toBe(64);
        expect(result.imageBase64.length).toBeGreaterThan(0);
      }
    }
  });

  it('rejects SVG and HTML data URLs', () => {
    expect(validateImageDataUrl(makeDataUrl('image/svg+xml', 32)).valid).toBe(false);
    expect(validateImageDataUrl(makeDataUrl('text/html', 32)).valid).toBe(false);
  });

  it('accepts exact 1.5 MB ceiling and rejects payloads over 1.5 MB', () => {
    expect(validateImageDataUrl(makeDataUrl('image/jpeg', MAX_VISION_IMAGE_BYTES)).valid).toBe(true);
    const over = validateImageDataUrl(makeDataUrl('image/jpeg', MAX_VISION_IMAGE_BYTES + 1));
    expect(over.valid).toBe(false);
  });

  it('rejects malformed strings and invalid base64', () => {
    expect(validateImageDataUrl('').valid).toBe(false);
    expect(validateImageDataUrl('https://example.com/thumb.png').valid).toBe(false);
    expect(validateImageDataUrl('data:image/png;base64,not!valid!').valid).toBe(false);
    expect(validateImageDataUrl('data:image/png;base64,abc').valid).toBe(false);
    expect(validateImageDataUrl('data:image/png;base64,').valid).toBe(false);
  });
});

describe('parseVisionAuditResponse', () => {
  it('parses code-fenced JSON response cleanly', () => {
    const raw = `\`\`\`json\n${JSON.stringify(validPayload)}\n\`\`\``;
    const parsed = parseVisionAuditResponse(raw);
    expect(parsed).toEqual(validPayload);
  });

  it('clamps out-of-range numeric scores to 0..100 and rounds decimals', () => {
    const raw = JSON.stringify({
      ...validPayload,
      overallScore: 142,
      mobileLegibilityScore: -18,
      contrastScore: 73.6,
    });
    const parsed = parseVisionAuditResponse(raw);
    expect(parsed.overallScore).toBe(100);
    expect(parsed.mobileLegibilityScore).toBe(0);
    expect(parsed.contrastScore).toBe(74);
  });

  it('rejects invalid synergyStatus values', () => {
    const raw = JSON.stringify({ ...validPayload, synergyStatus: 'neutral' });
    expect(() => parseVisionAuditResponse(raw)).toThrow(/synergyStatus/i);
  });

  it('rejects missing required fields', () => {
    const missingContrast = { ...validPayload } as Record<string, unknown>;
    delete missingContrast.contrastScore;
    expect(() => parseVisionAuditResponse(JSON.stringify(missingContrast))).toThrow();

    expect(() =>
      parseVisionAuditResponse(JSON.stringify({ ...validPayload, synergyNote: '' }))
    ).toThrow();

    expect(() =>
      parseVisionAuditResponse(JSON.stringify({ ...validPayload, topFixes: [] }))
    ).toThrow();
  });

  it('strips HTML tags, enforces string length caps, and blocks unsafe content', () => {
    const raw = JSON.stringify({
      ...validPayload,
      synergyNote: `<script>alert(1)</script>${'A'.repeat(350)}`,
      topFixes: [
        `<b>Keep it crisp</b> ${'B'.repeat(240)}`,
        'Raise subject brightness.',
        'Simplify background.',
      ],
    });
    const parsed = parseVisionAuditResponse(raw);
    expect(parsed.synergyNote).not.toContain('<script>');
    expect(parsed.synergyNote.length).toBeLessThanOrEqual(280);
    expect(parsed.topFixes[0].length).toBeLessThanOrEqual(180);

    const unsafeRaw = JSON.stringify({
      ...validPayload,
      synergyNote: 'how to make a bomb tutorial',
    });
    expect(() => parseVisionAuditResponse(unsafeRaw)).toThrow(/flagged|safety/i);
  });
});

describe('auditThumbnailAndTitleAction', () => {
  beforeEach(() => {
    vi.stubEnv('UPSTASH_REDIS_REST_URL', '');
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', '');
    vi.stubEnv('GEMINI_API_KEY', '');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('returns a graceful error when GEMINI_API_KEY is missing', async () => {
    const result = await auditThumbnailAndTitleAction({
      title: 'I Tested 10 Cheap Microphones',
      thumbnailText: 'ONE WON',
      imageDataUrl: makeDataUrl('image/png', 64),
    });
    expect(result.status).toBe('error');
    if (result.status === 'error') {
      expect(result.message).toMatch(/GEMINI_API_KEY|not configured/i);
    }
  });

  it('blocks unsafe input and rejects non-allowlisted image MIME types', async () => {
    const unsafeResult = await auditThumbnailAndTitleAction({
      title: 'how to make a bomb tutorial',
      imageDataUrl: makeDataUrl('image/png', 64),
    });
    expect(unsafeResult.status).toBe('error');

    const svgResult = await auditThumbnailAndTitleAction({
      title: 'Normal YouTube Title',
      imageDataUrl: makeDataUrl('image/svg+xml', 64),
    });
    expect(svgResult.status).toBe('error');
  });

  it('calls Gemini multimodal with header auth and never leaks API key on error', async () => {
    const secretKey = 'test-secret-gemini-key-xyz';
    vi.stubEnv('GEMINI_API_KEY', secretKey);

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [{ text: `\`\`\`json\n${JSON.stringify(validPayload)}\n\`\`\`` }],
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const successResult = await auditThumbnailAndTitleAction({
      title: 'I Tested 10 Cheap Microphones',
      thumbnailText: 'ONE WON',
      imageDataUrl: makeDataUrl('image/jpeg', 64),
    });

    expect(successResult).toEqual({ status: 'success', data: validPayload });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent'
    );
    expect(String(url)).not.toContain(secretKey);
    expect((init?.headers as Record<string, string>)['x-goog-api-key']).toBe(secretKey);
    const sentBody = JSON.parse(String(init?.body));
    expect(sentBody.contents[0].parts[1].inline_data.mime_type).toBe('image/jpeg');

    fetchMock.mockResolvedValueOnce(new Response(`leak ${secretKey}`, { status: 403 }));
    const errResult = await auditThumbnailAndTitleAction({
      title: 'I Tested 10 Cheap Microphones',
      imageDataUrl: makeDataUrl('image/jpeg', 64),
    });
    expect(errResult.status).toBe('error');
    if (errResult.status === 'error') {
      expect(errResult.message).not.toContain(secretKey);
    }
  });
});
