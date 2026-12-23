'use server';

import {
  generateGeminiMultimodal,
  parseVisionAuditResponse,
  validateImageDataUrl,
  type SynergyStatus,
  type VisionAuditResult,
} from '@/lib/ai/providers/gemini';
import { checkRateLimit } from '@/lib/ai/rateLimiter';
import { sanitizeAndValidateInput } from '@/lib/ai/validation';
import { SAFETY_INSTRUCTION } from '@/lib/content-safety';

export type { VisionAuditResult, SynergyStatus };

export interface VisionAuditInput {
  title: string;
  thumbnailText?: string;
  imageDataUrl: string;
}

export type VisionAuditActionResult =
  | { status: 'success'; data: VisionAuditResult }
  | { status: 'error'; message: string };

const MISSING_KEY_MESSAGE =
  'Gemini Vision auditing is currently unavailable because GEMINI_API_KEY is not configured on this server.';

/**
 * Audits a YouTube thumbnail image alongside its video title using Gemini Vision.
 * Only async Server Actions (and erased TS types) are exported to satisfy Next.js 'use server' rules.
 */
export async function auditThumbnailAndTitleAction(
  input: VisionAuditInput
): Promise<VisionAuditActionResult> {
  try {
    const cleanTitle = sanitizeAndValidateInput(input?.title, 120, 'Video title');
    const cleanThumbText =
      typeof input?.thumbnailText === 'string' && input.thumbnailText.trim()
        ? sanitizeAndValidateInput(input.thumbnailText, 80, 'Thumbnail text')
        : '';

    const imageCheck = validateImageDataUrl(input?.imageDataUrl);
    if (!imageCheck.valid) {
      return { status: 'error', message: imageCheck.error };
    }

    const rateLimit = await checkRateLimit(8, 60 * 1000, 'vision');
    if (!rateLimit.allowed) {
      return {
        status: 'error',
        message: `Rate limit reached. Please wait ${rateLimit.retryAfter} seconds before auditing again.`,
      };
    }

    if (!(process.env.GEMINI_API_KEY || '').trim()) {
      return { status: 'error', message: MISSING_KEY_MESSAGE };
    }

    const promptText = [
      'You are a ruthless YouTube packaging auditor evaluating click-through potential.',
      'Audit the attached thumbnail image together with the proposed title and optional overlay text.',
      'Judge legibility specifically at 168x94px smartphone feed size, visual contrast/separation, and title-to-thumbnail synergy.',
      'Flag synergyStatus as:',
      '- "complementary" if the thumbnail adds new curiosity, tension, or visual proof without repeating the title words.',
      '- "redundant" if text inside the image OR the provided thumbnail overlay repeats key words from the title.',
      '- "weak" if the pairing feels vague, cluttered, or disconnected.',
      '',
      `<video_title>${cleanTitle}</video_title>`,
      cleanThumbText
        ? `<thumbnail_overlay_text>${cleanThumbText}</thumbnail_overlay_text>`
        : '<thumbnail_overlay_text>(none provided — inspect text visible in the image itself)</thumbnail_overlay_text>',
      '',
      'Return ONLY a valid JSON object with these exact keys (no markdown commentary):',
      '{',
      '  "overallScore": <integer 0-100>,',
      '  "mobileLegibilityScore": <integer 0-100>,',
      '  "contrastScore": <integer 0-100>,',
      '  "synergyStatus": "complementary" | "redundant" | "weak",',
      '  "synergyNote": "<1 concise sentence explaining title/thumbnail synergy>",',
      '  "topFixes": ["<fix 1>", "<fix 2>", "<fix 3>"]',
      '}',
      SAFETY_INSTRUCTION,
    ].join('\n');

    const rawResponse = await generateGeminiMultimodal({
      promptText,
      imageBase64: imageCheck.imageBase64,
      mimeType: imageCheck.mimeType,
      timeoutMs: 15000,
      maxOutputTokens: 700,
      temperature: 0.2,
    });

    const data = parseVisionAuditResponse(rawResponse);
    return { status: 'success', data };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Vision audit failed.';
    if (message === 'GEMINI_API_KEY_MISSING') {
      return { status: 'error', message: MISSING_KEY_MESSAGE };
    }
    if (message.startsWith('CONTENT_SAFETY:')) {
      return {
        status: 'error',
        message: 'Input violates content safety policies. Please revise the title or thumbnail text.',
      };
    }
    return { status: 'error', message };
  }
}
