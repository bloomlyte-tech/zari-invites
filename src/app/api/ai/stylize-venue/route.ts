import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { getAppSettings } from '@/lib/config/defaultSettings';
import { getAdminAuth } from '@/lib/firebase/admin';

const ALLOWED_MIMES = ['image/jpeg', 'image/webp', 'image/png'] as const;
// Client compresses venue photo <250KB; base64 string cap ~360KB
const MAX_BASE64_LEN = 360 * 1024;

const StylizeRequestSchema = z.object({
  venueImageBase64: z.string().trim().min(100).max(MAX_BASE64_LEN),
  venueImageMimeType: z.enum(ALLOWED_MIMES).default('image/webp'),
});

// Per-user UID rate limiter (3 req/hour)
const RATE_MAX = 3;
const RATE_WINDOW_MS = 60 * 60 * 1000;
const uidHits = new Map<string, { count: number; resetAt: number }>();

function allowUid(uid: string): boolean {
  const now = Date.now();
  const bucket = uidHits.get(uid);
  if (!bucket || now > bucket.resetAt) {
    uidHits.set(uid, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (bucket.count >= RATE_MAX) return false;
  bucket.count += 1;
  return true;
}

export async function POST(req: NextRequest) {
  const settings = await getAppSettings();
  const apiKey = process.env.GEMINI_API_KEY;
  if (!settings.aiStylizerEnabled || !apiKey) {
    return NextResponse.json({ error: 'AI_STYLIZER_DISABLED' }, { status: 503 });
  }

  // Require verified Firebase Auth ID token so unauthenticated bots cannot burn image credits
  const header = req.headers.get('authorization') ?? '';
  const tokenMatch = /^Bearer\s+(.+)$/i.exec(header.trim());
  if (!tokenMatch?.[1]) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const adminAuth = getAdminAuth();
  if (!adminAuth) {
    return NextResponse.json({ unavailable: true, reason: 'auth_unconfigured' });
  }

  let uid: string;
  try {
    const decoded = await adminAuth.verifyIdToken(tokenMatch[1]);
    uid = decoded.uid;
  } catch {
    return NextResponse.json({ error: 'Invalid or expired auth token.' }, { status: 401 });
  }

  if (!allowUid(uid)) {
    return NextResponse.json(
      { error: 'Stylizer limit reached (3 transformations/hour). Please try later.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = StylizeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Venue image must be a valid compressed JPEG/WebP/PNG under 250KB.' },
      { status: 400 }
    );
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const cleanBase64 = parsed.data.venueImageBase64.replace(
      /^data:image\/[a-z+]+;base64,/i,
      ''
    );

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: 'Transform this venue photograph into a soft, luxury editorial architectural watercolor illustration suitable as a printed wedding stationery header on warm ivory cotton paper. Preserve the building architecture and foliage faithfully. STRICT RULES: include NO text, NO letters, NO numbers, NO watermarks, NO human faces, and NO religious symbols.',
            },
            {
              inlineData: {
                data: cleanBase64,
                mimeType: parsed.data.venueImageMimeType,
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['IMAGE'],
      },
    });

    const candidateParts = response.candidates?.[0]?.content?.parts ?? [];
    for (const part of candidateParts) {
      if (part.inlineData?.data) {
        const mime = part.inlineData.mimeType ?? 'image/png';
        return NextResponse.json({
          imageDataUrl: `data:${mime};base64,${part.inlineData.data}`,
          mimeType: mime,
        });
      }
    }

    return NextResponse.json({ unavailable: true, reason: 'no_image_returned' });
  } catch (err) {
    console.error('[ai/stylize-venue] Graceful fallback (image access unavailable):', err);
    return NextResponse.json({ unavailable: true, reason: 'model_unavailable' });
  }
}
