export interface FriendlyError {
  code?: string;
  message: string;
  hint: string;
}

const FRIENDLY_ERROR_MAP: Record<string, { message: string; hint: string }> = {
  'permission-denied': {
    message: 'We could not save this right now due to account permissions.',
    hint: 'Try signing in again, or pick a different invitation URL link if it already belongs to another account.',
  },
  unauthenticated: {
    message: 'Your session needs a quick refresh before continuing.',
    hint: 'Tap Sign In to continue without losing your details.',
  },
  'auth/unauthenticated': {
    message: 'Please sign in to save and publish your invitation.',
    hint: 'Your details stay safely on this device while you sign in.',
  },
  'auth/unauthorized-domain': {
    message: 'Sign-in is not yet enabled on this domain.',
    hint: 'Please open zari-invites.vercel.app or contact support.',
  },
  'auth/popup-closed-by-user': {
    message: 'Sign-in was cancelled before finishing.',
    hint: 'Tap Sign In again whenever you are ready.',
  },
  'auth/network-request-failed': {
    message: 'Unable to reach Zari right now.',
    hint: 'Check your internet connection and retry.',
  },
  'auth/too-many-requests': {
    message: 'Too many quick attempts — pausing briefly for safety.',
    hint: 'Wait a minute and try again.',
  },
  'storage/unauthorized': {
    message: 'We could not upload that file to your account.',
    hint: 'Sign in again and confirm the file is under the size limit.',
  },
  'storage/canceled': {
    message: 'Upload was cancelled.',
    hint: 'Select your file again to retry.',
  },
  'storage/retry-limit-exceeded': {
    message: 'Upload took too long over your connection.',
    hint: 'Check your signal and try uploading a smaller image.',
  },
  unavailable: {
    message: 'Zari is temporarily busy.',
    hint: 'Your progress is safe on this device — please retry in a moment.',
  },
  'invalid-argument': {
    message: 'A couple of fields need a quick look before saving.',
    hint: 'Review highlighted fields and try again.',
  },
  'not-found': {
    message: 'We could not find that invitation record.',
    hint: 'Check the link or start from your drafts inside My Designs.',
  },
  'deadline-exceeded': {
    message: 'That took a little too long to respond.',
    hint: 'Please retry once your connection settles.',
  },
  '404': {
    message: 'The requested page or service was not found.',
    hint: 'Refresh the page or return to the previous step.',
  },
  '413': {
    message: 'Those files are slightly too large to send together.',
    hint: 'Try attaching 1–2 pages or use Paste JSON instead.',
  },
  '429': {
    message: 'You have reached the temporary request limit.',
    hint: 'Wait a few minutes, or use the free Paste JSON option right away.',
  },
  '500': {
    message: 'Something paused on our server.',
    hint: 'Please retry in a moment — your work stays saved locally.',
  },
  '502': {
    message: 'Our server could not complete that request right now.',
    hint: 'Please retry shortly or use Paste JSON.',
  },
  '504': {
    message: 'The server took too long to answer.',
    hint: 'Try again with fewer images or a stronger connection.',
  },
};

function extractCode(err: unknown): string | undefined {
  if (typeof err === 'object' && err !== null) {
    if ('code' in err && typeof (err as { code: unknown }).code === 'string') {
      const c = (err as { code: string }).code.trim();
      if (c) return c;
    }
    if ('status' in err && typeof (err as { status: unknown }).status === 'number') {
      return String((err as { status: number }).status);
    }
  }
  return undefined;
}

/**
 * Centralized human-friendly error mapper (CR-41B).
 * Maps Firebase Auth/Firestore/Storage codes, HTTP statuses, offline/network errors,
 * and raw JSON SyntaxErrors into calm 1-sentence messages + recovery hints.
 */
export function toFriendlyError(
  error: unknown,
  fallback = 'Something paused unexpectedly. Please try again.'
): FriendlyError {
  const code = extractCode(error);
  if (code && code in FRIENDLY_ERROR_MAP) {
    return { code, ...FRIENDLY_ERROR_MAP[code] };
  }
  if (code?.startsWith('auth/')) {
    return {
      code,
      message: 'Could not complete sign-in just now.',
      hint: 'Please refresh and tap Sign In again.',
    };
  }
  if (code?.startsWith('storage/')) {
    return {
      code,
      message: 'File upload could not finish.',
      hint: 'Check your connection and file size, then retry.',
    };
  }

  if (error instanceof SyntaxError) {
    return {
      code: 'parse-error',
      message: 'We received an unexpected response from the server.',
      hint: 'Refresh the page and try again.',
    };
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      code: 'offline',
      message: 'You appear to be offline.',
      hint: 'Your details are saved safely on this device — retry once reconnected.',
    };
  }

  if (error instanceof Error) {
    const msg = error.message.trim();
    if (/unexpected end of json|json\.parse|is not valid json/i.test(msg)) {
      return {
        code: 'parse-error',
        message: 'We received an unexpected response from the server.',
        hint: 'Refresh the page and try again.',
      };
    }
    if (/unsupported field value:\s*undefined/i.test(msg)) {
      return {
        code: 'invalid-argument',
        message: 'Some optional details were left blank.',
        hint: 'Tap Save again — blank optional fields are cleaned automatically.',
      };
    }
    if (/missing or insufficient permissions/i.test(msg)) {
      return { code: 'permission-denied', ...FRIENDLY_ERROR_MAP['permission-denied'] };
    }
    if (/failed to fetch|networkerror|load failed/i.test(msg)) {
      return {
        code: 'network',
        message: 'Your connection was interrupted before this finished.',
        hint: 'Check your internet signal and retry.',
      };
    }
    if (/\b413\b|payload too large|entity too large/i.test(msg)) {
      return { code: '413', ...FRIENDLY_ERROR_MAP['413'] };
    }
    if (/\b429\b|rate limit|too many requests|quota/i.test(msg)) {
      return { code: '429', ...FRIENDLY_ERROR_MAP['429'] };
    }
    if (/\b404\b|not found/i.test(msg)) {
      return { code: '404', ...FRIENDLY_ERROR_MAP['404'] };
    }
    if (msg.length > 0 && msg.length <= 160 && !/\{[\s\S]*\}/.test(msg) && !/at\s+\w+\s+\(/.test(msg)) {
      return {
        code,
        message: msg,
        hint: 'Please check your details and try again.',
      };
    }
  }

  return {
    code,
    message: fallback,
    hint: 'Your details stay safe on this device — retry in a moment.',
  };
}

/**
 * Convenience string helper returning the calm message (backwards-compatible alias).
 */
export function toUserErrorMessage(
  error: unknown,
  fallback = 'Something paused unexpectedly. Please try again.'
): string {
  const friendly = toFriendlyError(error, fallback);
  return friendly.message;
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
    const friendly = toFriendlyError({ status: res.status });
    const apiErr =
      parsed && typeof parsed.error === 'string' && parsed.error.trim()
        ? parsed.error.trim()
        : res.status === 401
          ? 'Your session has expired. Please sign in again.'
          : res.status === 403
            ? 'You do not have access for this action.'
            : friendly.message;
    throw new Error(apiErr);
  }

  if (!parsed) {
    return {} as T;
  }

  return parsed as T;
}
