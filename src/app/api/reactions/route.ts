import { NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { z } from 'zod';
import { SlugSchema } from '@/types/invitation';
import { getAdminDb } from '@/lib/firebase/admin';

const ReactionBodySchema = z.object({
  slug: z.string().trim().min(1).max(64),
  reaction: z.enum(['mubarak', 'blessings', 'happy', 'cantWait']),
  demo: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const parsed = ReactionBodySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: 'Invalid reaction.' }, { status: 400 });
    }

    if (parsed.data.demo || parsed.data.slug.startsWith('demo-')) {
      return NextResponse.json({ ok: true, demo: true });
    }

    const slugCheck = SlugSchema.safeParse(parsed.data.slug);
    if (!slugCheck.success) {
      return NextResponse.json({ ok: false, error: 'Invalid invitation.' }, { status: 400 });
    }

    const db = getAdminDb();
    if (!db) {
      return NextResponse.json({ ok: true, demo: true });
    }

    const inviteRef = db.collection('invitations').doc(slugCheck.data);
    const snap = await inviteRef.get();
    if (!snap.exists || snap.data()?.status !== 'published') {
      return NextResponse.json({ ok: false, error: 'Invitation not found.' }, { status: 404 });
    }

    await inviteRef.collection('reactions').doc('summary').set(
      { [parsed.data.reaction]: FieldValue.increment(1) },
      { merge: true }
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[api/reactions] Error saving reaction:', err);
    return NextResponse.json({ ok: false, error: 'Could not record blessing.' }, { status: 500 });
  }
}
