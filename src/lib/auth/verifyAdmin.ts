import { NextRequest, NextResponse } from 'next/server';
import { getAdminAuth } from '@/lib/firebase/admin';

export interface AdminAuthResult {
  ok: true;
  uid: string;
  email?: string;
}

export interface AdminAuthError {
  ok: false;
  response: NextResponse;
}

/**
 * Verifies Firebase ID token from `Authorization: Bearer <token>` and enforces
 * custom claim `admin === true`. Returns 401 when unauthenticated, 403 when non-admin.
 */
export async function verifyAdminRequest(
  req: NextRequest
): Promise<AdminAuthResult | AdminAuthError> {
  const header = req.headers.get('authorization') ?? '';
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  if (!match?.[1]) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Missing Authorization Bearer token.' },
        { status: 401 }
      ),
    };
  }

  const adminAuth = getAdminAuth();
  if (!adminAuth) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Server auth is not configured.' },
        { status: 503 }
      ),
    };
  }

  try {
    const decoded = await adminAuth.verifyIdToken(match[1], true);
    if (decoded.admin !== true) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: 'Admin custom claim required.' },
          { status: 403 }
        ),
      };
    }
    return { ok: true, uid: decoded.uid, email: decoded.email };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Invalid or expired ID token.' },
        { status: 401 }
      ),
    };
  }
}
