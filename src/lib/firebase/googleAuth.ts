import {
  GoogleAuthProvider,
  getRedirectResult,
  signInWithPopup,
  signInWithRedirect,
  type Auth,
  type User,
} from 'firebase/auth';

export type GoogleSignInOutcome =
  | { status: 'signed-in'; user: User }
  | { status: 'redirecting' }
  | { status: 'cancelled' }
  | { status: 'error'; code: string; message: string };

const REDIRECT_FALLBACK_CODES = new Set([
  'auth/popup-blocked',
  'auth/operation-not-supported-in-this-environment',
  'auth/web-storage-unsupported',
]);

const SILENT_CANCEL_CODES = new Set([
  'auth/popup-closed-by-user',
  'auth/cancelled-popup-request',
]);

function getErrorCode(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    return String((err as { code: unknown }).code);
  }
  return 'unknown';
}

function getFriendlyAuthError(code: string): string {
  switch (code) {
    case 'auth/unauthorized-domain':
      return `This domain is not authorized in Firebase Auth (${code}).`;
    case 'auth/network-request-failed':
      return `Network error while signing in (${code}). Please check your connection.`;
    case 'auth/too-many-requests':
      return `Too many sign-in attempts (${code}). Please try again shortly.`;
    case 'auth/user-disabled':
      return `This account has been disabled (${code}).`;
    default:
      return `Google Sign-In failed (${code}). Please try again.`;
  }
}

export function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  const standaloneMedia = window.matchMedia?.('(display-mode: standalone)').matches ?? false;
  const iosStandalone =
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
  return standaloneMedia || iosStandalone;
}

/**
 * Android PWA & mobile-safe Google Sign-In helper (BUG-07):
 * - Uses signInWithRedirect directly in standalone PWA mode.
 * - Tries signInWithPopup on desktop browsers, falling back to redirect when blocked.
 * - Silently ignores user cancellations; surfaces actionable messages for real failures.
 */
export async function signInWithGoogleSmart(auth: Auth): Promise<GoogleSignInOutcome> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  if (isStandalonePwa()) {
    try {
      await signInWithRedirect(auth, provider);
      return { status: 'redirecting' };
    } catch (err) {
      const code = getErrorCode(err);
      return { status: 'error', code, message: getFriendlyAuthError(code) };
    }
  }

  try {
    const result = await signInWithPopup(auth, provider);
    return { status: 'signed-in', user: result.user };
  } catch (err) {
    const code = getErrorCode(err);
    if (SILENT_CANCEL_CODES.has(code)) {
      return { status: 'cancelled' };
    }
    if (REDIRECT_FALLBACK_CODES.has(code)) {
      try {
        await signInWithRedirect(auth, provider);
        return { status: 'redirecting' };
      } catch (redirectErr) {
        const rCode = getErrorCode(redirectErr);
        return { status: 'error', code: rCode, message: getFriendlyAuthError(rCode) };
      }
    }
    return { status: 'error', code, message: getFriendlyAuthError(code) };
  }
}

/**
 * Completes a pending Google redirect sign-in on mount (waiting for Auth persistence
 * to hydrate cleanly first so Android PWA sessions never bounce back signed-out).
 */
export async function completeGoogleRedirect(
  auth: Auth
): Promise<{ user: User | null; error?: string }> {
  try {
    if (typeof auth.authStateReady === 'function') {
      await auth.authStateReady();
    }
    const result = await getRedirectResult(auth);
    return { user: result?.user ?? auth.currentUser ?? null };
  } catch (err) {
    const code = getErrorCode(err);
    if (SILENT_CANCEL_CODES.has(code)) return { user: null };
    return { user: null, error: getFriendlyAuthError(code) };
  }
}
