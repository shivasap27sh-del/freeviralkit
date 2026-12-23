import { type AIProvider, type ChatMessage, type GenerateOptions } from './types';
import { filterAIOutput } from '@/lib/content-safety';

const geminiKey = (process.env.GEMINI_API_KEY || '').trim();

export const geminiProvider: AIProvider = {
  name: 'Google Gemini',
  isConfigured: Boolean(geminiKey),
  timeoutMs: 9000,
  async generate(messages: ChatMessage[], options: GenerateOptions, signal?: AbortSignal): Promise<string> {
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) throw new Error('Gemini API key not configured');

    const promptText = messages.map((m) => `${m.role.toUpperCase()}: ${m.content}`).join('\n\n');
    const timeoutSignal = AbortSignal.timeout(8500);
    const requestSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;

    try {
      const response = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          signal: requestSignal,
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptText }] }],
            generationConfig: {
              temperature: options.temperature,
              maxOutputTokens: options.maxTokens,
            },
          }),
        }
      );

      if (!response.ok) {
        const errText = await response.text().catch(() => response.statusText);
        throw new Error(`Gemini API error ${response.status}: ${errText.replaceAll(apiKey, '[REDACTED]')}`);
      }

      const data = await response.json();
      const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!content) throw new Error('Gemini returned empty response');
      return content;
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      throw new Error(msg.replaceAll(apiKey, '[REDACTED]'));
    }
  },
};

export type AllowedVisionMimeType = 'image/png' | 'image/jpeg' | 'image/webp';
export type SynergyStatus = 'complementary' | 'redundant' | 'weak';

export interface VisionAuditResult {
  overallScore: number;
  mobileLegibilityScore: number;
  contrastScore: number;
  synergyStatus: SynergyStatus;
  synergyNote: string;
  topFixes: string[];
}

export interface GeminiMultimodalOptions {
  promptText: string;
  imageBase64: string;
  mimeType: AllowedVisionMimeType;
  timeoutMs?: number;
  maxOutputTokens?: number;
  temperature?: number;
}

export type ImageDataUrlValidation =
  | { valid: true; mimeType: AllowedVisionMimeType; imageBase64: string; byteLength: number }
  | { valid: false; error: string };

export const MAX_VISION_IMAGE_BYTES = 1.5 * 1024 * 1024;
const DATA_URL_PATTERN = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/;
const VALID_SYNERGY_STATUSES = new Set<SynergyStatus>(['complementary', 'redundant', 'weak']);
const MAX_NOTE_LENGTH = 280;
const MAX_FIX_LENGTH = 180;

/**
 * Validates raster image data URLs against a strict MIME allowlist,
 * canonical base64 encoding, and the 1.5 MB decoded byte ceiling.
 */
export function validateImageDataUrl(dataUrl: string): ImageDataUrlValidation {
  if (typeof dataUrl !== 'string') {
    return { valid: false, error: 'Image data is required.' };
  }

  const trimmed = dataUrl.trim();
  const match = DATA_URL_PATTERN.exec(trimmed);
  if (!match) {
    return {
      valid: false,
      error: 'Unsupported image format. Please upload a valid PNG, JPEG, or WebP image.',
    };
  }

  const mimeType = match[1] as AllowedVisionMimeType;
  const imageBase64 = match[2];
  if (imageBase64.length % 4 !== 0) {
    return { valid: false, error: 'Image base64 data is malformed.' };
  }

  const decoded = Buffer.from(imageBase64, 'base64');
  if (decoded.byteLength === 0 || decoded.toString('base64') !== imageBase64) {
    return { valid: false, error: 'Image base64 data is malformed.' };
  }

  if (decoded.byteLength > MAX_VISION_IMAGE_BYTES) {
    return { valid: false, error: 'Image exceeds the 1.5 MB upload limit. Please use a smaller file.' };
  }

  return { valid: true, mimeType, imageBase64, byteLength: decoded.byteLength };
}

function clampScore(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`Missing or invalid ${field}.`);
  }
  return Math.round(Math.min(100, Math.max(0, value)));
}

function sanitizeBoundedText(value: unknown, field: string, maxLength: number): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`Missing or invalid ${field}.`);
  }
  const safety = filterAIOutput(value.trim());
  if (!safety.safe) {
    throw new Error(safety.reason || 'Vision audit output blocked by content safety.');
  }
  if (!safety.filtered) {
    throw new Error(`Missing or invalid ${field}.`);
  }
  return safety.filtered.slice(0, maxLength);
}

/**
 * Parses and sanitizes Gemini Vision JSON output (stripping markdown fences),
 * clamping numeric scores to 0..100 and capping string lengths.
 */
export function parseVisionAuditResponse(raw: string): VisionAuditResult {
  if (typeof raw !== 'string' || !raw.trim()) {
    throw new Error('Vision audit returned an empty response.');
  }

  const unfenced = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  const jsonStart = unfenced.indexOf('{');
  const jsonEnd = unfenced.lastIndexOf('}');
  if (jsonStart === -1 || jsonEnd <= jsonStart) {
    throw new Error('Vision audit returned invalid JSON.');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(unfenced.slice(jsonStart, jsonEnd + 1));
  } catch {
    throw new Error('Vision audit returned invalid JSON.');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Vision audit response must be a JSON object.');
  }

  const record = parsed as Record<string, unknown>;
  const synergyStatus = record.synergyStatus;
  if (typeof synergyStatus !== 'string' || !VALID_SYNERGY_STATUSES.has(synergyStatus as SynergyStatus)) {
    throw new Error('Invalid synergyStatus in vision audit response.');
  }

  if (!Array.isArray(record.topFixes)) {
    throw new Error('Missing or invalid topFixes.');
  }

  const topFixes: string[] = [];
  for (const item of record.topFixes) {
    if (typeof item !== 'string' || !item.trim()) continue;
    topFixes.push(sanitizeBoundedText(item, 'topFixes', MAX_FIX_LENGTH));
    if (topFixes.length === 3) break;
  }

  if (topFixes.length === 0) {
    throw new Error('Missing or invalid topFixes.');
  }

  return {
    overallScore: clampScore(record.overallScore, 'overallScore'),
    mobileLegibilityScore: clampScore(record.mobileLegibilityScore, 'mobileLegibilityScore'),
    contrastScore: clampScore(record.contrastScore, 'contrastScore'),
    synergyStatus: synergyStatus as SynergyStatus,
    synergyNote: sanitizeBoundedText(record.synergyNote, 'synergyNote', MAX_NOTE_LENGTH),
    topFixes,
  };
}

/**
 * Calls Gemini 3.6 Flash multimodal generateContent with header auth,
 * AbortController timeout, and redacted error messages.
 */
export async function generateGeminiMultimodal({
  promptText,
  imageBase64,
  mimeType,
  timeoutMs = 15000,
  maxOutputTokens = 700,
  temperature = 0.2,
}: GeminiMultimodalOptions): Promise<string> {
  // Read at call time so runtime env changes and missing-key states are handled cleanly.
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: promptText },
                { inline_data: { mime_type: mimeType, data: imageBase64 } },
              ],
            },
          ],
          generationConfig: {
            temperature,
            maxOutputTokens,
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini Vision API error (HTTP ${response.status}).`);
    }

    const data = await response.json();
    const content = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof content !== 'string' || !content.trim()) {
      throw new Error('Gemini Vision returned an empty response.');
    }

    return content;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Gemini Vision request timed out. Please try again.');
    }
    const message = error instanceof Error ? error.message : 'Gemini Vision request failed.';
    throw new Error(message.replaceAll(apiKey, '[REDACTED]'));
  } finally {
    clearTimeout(timer);
  }
}
