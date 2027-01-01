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
      return `Sign-in is not authorized for this domain (${code}).`;
    case 'auth/network-request-failed':
      return `Network error while signing in (${code}). Check your connection and retry.`;
    case 'auth/too-many-requests':
      return `Too many sign-in attempts (${code}). Please wait a minute and retry.`;
    case 'auth/user-disabled':
      return `This account has been disabled (${code}).`;
    case 'auth/invalid-api-key':
    case 'auth/api-key-not-valid':
      return `Sign-in configuration error (${code}). Please contact support.`;
    case 'auth/popup-blocked':
      return `Popup was blocked by your browser (${code}). Redirecting or allow popups to sign in.`;
    case 'auth/missing-initial-state':
      return `Browser blocked sign-in storage (${code}). Please disable private mode or retry in Chrome.`;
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
 * Android PWA & mobile-safe Google Sign-In helper (BUG-07 / BUG-26a):
 * - Uses signInWithRedirect directly in standalone PWA mode.
 * - Falls back to signInWithRedirect on popup-blocked, unsupported environment, OR instant popup auto-close (< 1200ms).
 * - Always logs exact Firebase error.code to console.error and returns friendly messages.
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
      console.error('[ZariAuth] Standalone PWA redirect failed:', code, err);
      return { status: 'error', code, message: getFriendlyAuthError(code) };
    }
  }

  const popupStart = Date.now();
  try {
    const result = await signInWithPopup(auth, provider);
    return { status: 'signed-in', user: result.user };
  } catch (err) {
    const code = getErrorCode(err);
    const elapsedMs = Date.now() - popupStart;
    const isInstantAutoClose = code === 'auth/popup-closed-by-user' && elapsedMs < 1200;

    if (REDIRECT_FALLBACK_CODES.has(code) || isInstantAutoClose) {
      console.warn('[ZariAuth] Falling back to redirect sign-in:', code, `${elapsedMs}ms`);
      try {
        await signInWithRedirect(auth, provider);
        return { status: 'redirecting' };
      } catch (redirectErr) {
        const rCode = getErrorCode(redirectErr);
        console.error('[ZariAuth] Redirect fallback failed:', rCode, redirectErr);
        return { status: 'error', code: rCode, message: getFriendlyAuthError(rCode) };
      }
    }

    if (SILENT_CANCEL_CODES.has(code)) {
      return { status: 'cancelled' };
    }

    console.error('[ZariAuth] Popup sign-in failed:', code, err);
    return { status: 'error', code, message: getFriendlyAuthError(code) };
  }
}

/**
 * Completes a pending Google redirect sign-in on mount (waiting for Auth persistence
 * to hydrate cleanly first so Android PWA sessions never bounce back signed-out).
 */
export async function completeGoogleRedirect(
  auth: Auth
): Promise<{ user: User | null; error?: string; code?: string }> {
  try {
    if (typeof auth.authStateReady === 'function') {
      await auth.authStateReady();
    }
    const result = await getRedirectResult(auth);
    return { user: result?.user ?? auth.currentUser ?? null };
  } catch (err) {
    const code = getErrorCode(err);
    if (SILENT_CANCEL_CODES.has(code)) return { user: null };
    console.error('[ZariAuth] Redirect result error:', code, err);
    return { user: null, code, error: getFriendlyAuthError(code) };
  }
}
