import { NextResponse } from 'next/server';
import { z } from 'zod';
import { RsvpSchema, SlugSchema } from '@/types/invitation';
import { getAdminDb } from '@/lib/firebase/admin';

const RequestBodySchema = RsvpSchema.extend({
  slug: z.string().trim().min(1).max(64),
  demo: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const parsed = RequestBodySchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: 'Please check your RSVP details and try again.' },
        { status: 400 }
      );
    }

    // Reject automated bots silently if honeypot field is filled
    if (parsed.data.honeypot && parsed.data.honeypot.length > 0) {
      return NextResponse.json({ ok: true });
    }

    // Graceful preview response in demo mode
    if (parsed.data.demo || parsed.data.slug.startsWith('demo-')) {
      return NextResponse.json({ ok: true, demo: true });
    }

    const slugCheck = SlugSchema.safeParse(parsed.data.slug);
    if (!slugCheck.success) {
      return NextResponse.json({ ok: false, error: 'Invalid invitation link.' }, { status: 400 });
    }

    const db = getAdminDb();
    if (!db) {
      return NextResponse.json(
        { ok: false, error: 'RSVP service is not yet configured.' },
        { status: 503 }
      );
    }

    const inviteRef = db.collection('invitations').doc(slugCheck.data);
    const inviteSnap = await inviteRef.get();
    if (!inviteSnap.exists || inviteSnap.data()?.status !== 'published') {
      return NextResponse.json(
        { ok: false, error: 'This invitation is not accepting RSVPs.' },
        { status: 404 }
      );
    }

    await inviteRef.collection('rsvps').add({
      guestName: parsed.data.guestName,
      attending: parsed.data.attending,
      guestCount: parsed.data.attending ? parsed.data.guestCount : 0,
      ...(parsed.data.attending && parsed.data.dietaryNotes
        ? { dietaryNotes: parsed.data.dietaryNotes }
        : {}),
      ...(parsed.data.blessingMessage ? { blessingMessage: parsed.data.blessingMessage } : {}),
      ...(parsed.data.blessingMessage && parsed.data.wishRecipient
        ? { wishRecipient: parsed.data.wishRecipient }
        : parsed.data.wishRecipient
          ? { wishRecipient: parsed.data.wishRecipient }
          : {}),
      ...(parsed.data.attending && parsed.data.songRequest
        ? { songRequest: parsed.data.songRequest }
        : {}),
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[api/rsvp] Error saving RSVP:', err);
    return NextResponse.json(
      { ok: false, error: 'Could not save your response. Please try again.' },
      { status: 500 }
    );
  }
}
