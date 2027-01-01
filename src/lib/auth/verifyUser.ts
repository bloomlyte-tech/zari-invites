import { NextRequest, NextResponse } from 'next/server';
import { getAdminAuth } from '@/lib/firebase/admin';

export interface UserAuthResult {
  ok: true;
  uid: string;
  email?: string;
  isAdmin: boolean;
}

export interface UserAuthError {
  ok: false;
  response: NextResponse;
}

/**
 * Verifies Firebase ID token from `Authorization: Bearer <token>` for authenticated
 * server routes (coupons validation, atomic order submit, etc.).
 */
export async function verifyUserRequest(
  req: NextRequest
): Promise<UserAuthResult | UserAuthError> {
  const header = req.headers.get('authorization') ?? '';
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  if (!match?.[1]) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Please sign in to continue.' },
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
    return {
      ok: true,
      uid: decoded.uid,
      email: decoded.email,
      isAdmin: decoded.admin === true,
    };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Session expired. Please sign in again.' },
        { status: 401 }
      ),
    };
  }
}
