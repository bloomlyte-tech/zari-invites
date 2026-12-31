const FRIENDLY_CODE_MAP: Record<string, string> = {
  'permission-denied': 'You do not have permission for this action. Please sign in and try again.',
  unauthenticated: 'Please sign in to continue.',
  'auth/unauthenticated': 'Please sign in to continue.',
  'auth/unauthorized-domain': 'This domain is not yet authorized in Firebase Auth.',
  'auth/network-request-failed': 'Network error. Please check your internet connection.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  unavailable: 'Service is temporarily unavailable. Please try again in a moment.',
  'invalid-argument': 'Some invitation details are invalid. Please review your fields.',
  'not-found': 'The requested record could not be found.',
  'deadline-exceeded': 'Request timed out. Please try again.',
};

function extractCode(err: unknown): string | undefined {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    const raw = (err as { code: unknown }).code;
    if (typeof raw === 'string' && raw.length > 0) return raw;
  }
  return undefined;
}

/**
 * Converts Firebase Auth/Firestore errors, network errors, and raw JSON SyntaxErrors
 * into calm, clear human-readable messages (never raw stack traces or JSON parser text).
 */
export function toUserErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.'
): string {
  const code = extractCode(error);
  if (code && code in FRIENDLY_CODE_MAP) {
    return FRIENDLY_CODE_MAP[code];
  }

  if (error instanceof SyntaxError) {
    return 'Received an unexpected server response. Please refresh and try again.';
  }

  if (error instanceof Error) {
    const msg = error.message.trim();
    if (/unexpected end of json|json\.parse|is not valid json/i.test(msg)) {
      return 'Received an unexpected server response. Please refresh and try again.';
    }
    if (/unsupported field value:\s*undefined/i.test(msg)) {
      return 'Some optional fields were empty. Please save again.';
    }
    if (/missing or insufficient permissions/i.test(msg)) {
      return FRIENDLY_CODE_MAP['permission-denied'];
    }
    if (/failed to fetch|networkerror/i.test(msg)) {
      return 'Network connection interrupted. Please check your internet and try again.';
    }
    if (msg.length > 0 && msg.length <= 160) {
      return msg;
    }
  }

  return fallback;
}

/**
 * Safe fetch wrapper that reads response text before JSON parsing so empty or
 * HTML/502 error bodies never throw raw `Unexpected end of JSON input` (BUG-10).
 */
export async function safeFetchJson<T = Record<string, unknown>>(
  url: string,
  init?: RequestInit
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch (err) {
    throw new Error(toUserErrorMessage(err, 'Could not reach the server. Please check your connection.'));
  }

  const rawText = await res.text();
  let parsed: Record<string, unknown> | null = null;

  if (rawText.trim().length > 0) {
    try {
      const val: unknown = JSON.parse(rawText);
      if (val && typeof val === 'object') {
        parsed = val as Record<string, unknown>;
      }
    } catch {
      parsed = null;
    }
  }

  if (!res.ok) {
    const apiErr =
      parsed && typeof parsed.error === 'string' && parsed.error.trim()
        ? parsed.error.trim()
        : res.status === 401
          ? 'Your session has expired. Please sign in again.'
          : res.status === 403
            ? 'Admin access is required for this action.'
            : res.status >= 500
              ? 'Server error. Please try again in a moment.'
              : `Request failed (${res.status}).`;
    throw new Error(apiErr);
  }

  if (!parsed) {
    return {} as T;
  }

  return parsed as T;
}
