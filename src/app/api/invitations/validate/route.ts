import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminAuth } from '@/lib/firebase/admin';
import { isEventDatePast } from '@/lib/utils/eventDate';

const ValidatePublishSchema = z.object({
  timezone: z.string().trim().min(1).max(64).default('Asia/Kolkata'),
  subEvents: z
    .array(
      z.object({
        title: z.string().trim().max(120).optional(),
        dateIso: z.string().trim().min(4).max(40),
      })
    )
    .min(1)
    .max(20),
});

/**
 * Server-side publish validation guard (BUG-21 #3).
 * Blocks past-date invitations for regular users using the invitation's configured timezone.
 * Admin custom-claim accounts (`admin: true`) are allowed to bypass for testing/demos.
 */
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = ValidatePublishSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid event date payload.' }, { status: 400 });
  }

  let isAdminUser = false;
  const authHeader = req.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const adminAuth = getAdminAuth();
    if (adminAuth && token) {
      try {
        const decoded = await adminAuth.verifyIdToken(token);
        isAdminUser = decoded.admin === true;
      } catch {
        // Treat invalid/expired token as non-admin
      }
    }
  }

  const { timezone, subEvents } = parsed.data;
  const pastEvents = subEvents.filter((ev) => isEventDatePast(ev.dateIso, timezone));

  if (pastEvents.length > 0 && !isAdminUser) {
    const label = pastEvents[0].title?.trim() || 'Your event';
    return NextResponse.json(
      {
        ok: false,
        code: 'PAST_DATE_BLOCKED',
        error: `${label} is set to a past date (${pastEvents[0].dateIso}) in ${timezone}. Please choose today or a future date to publish.`,
      },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true, bypassedAdmin: pastEvents.length > 0 && isAdminUser });
}
