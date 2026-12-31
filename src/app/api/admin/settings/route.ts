import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/auth/verifyAdmin';
import { getAdminDb } from '@/lib/firebase/admin';
import { getAppSettings } from '@/lib/config/defaultSettings';
import { AppSettingsSchema } from '@/types/invitation';

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.ok) return auth.response;

  const settings = await getAppSettings();
  return NextResponse.json({ settings });
}

export async function PUT(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = AppSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid settings schema.', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const adminDb = getAdminDb();
  if (!adminDb) {
    return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
  }

  const payload = {
    ...parsed.data,
    updatedAt: new Date().toISOString(),
    updatedBy: auth.uid,
  };

  await adminDb.doc('config/app_settings').set(payload, { merge: false });
  return NextResponse.json({ ok: true, settings: payload });
}
