import {
  applicationDefault,
  cert,
  getApps,
  initializeApp,
  type App,
  type ServiceAccount,
} from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';

function assertServerOnly(): void {
  if (typeof window !== 'undefined') {
    throw new Error('Firebase Admin SDK cannot be imported or executed in browser code.');
  }
}

interface RawServiceAccount {
  project_id?: string;
  projectId?: string;
  client_email?: string;
  clientEmail?: string;
  private_key?: string;
  privateKey?: string;
}

function normalizeServiceAccount(raw: RawServiceAccount): {
  serviceAccount: ServiceAccount;
  projectId?: string;
} {
  const projectId = raw.project_id ?? raw.projectId ?? process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const clientEmail = raw.client_email ?? raw.clientEmail;
  const privateKey = (raw.private_key ?? raw.privateKey)?.replace(/\\n/g, '\n');

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      'Firebase Admin service account JSON is missing required fields (project_id, client_email, private_key).'
    );
  }

  return {
    projectId,
    serviceAccount: { projectId, clientEmail, privateKey },
  };
}

let cachedAdminApp: App | null = null;
let cachedAdminDb: Firestore | null = null;
let cachedAdminAuth: Auth | null = null;

/**
 * Lazy Firebase Admin initializer hardened for Vercel (bom1) + local dev.
 * Credential priority (never logs secret values):
 *   1. FIREBASE_SERVICE_ACCOUNT_KEY_BASE64 (recommended for Vercel)
 *   2. FIREBASE_SERVICE_ACCOUNT_KEY (raw JSON; also checks legacy FIREBASE_SERVICE_ACCOUNT_JSON)
 *   3. Individual FIREBASE_PROJECT_ID + FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY
 *   4. applicationDefault() (local gcloud ADC environments)
 */
function getAdminApp(): App {
  assertServerOnly();
  if (cachedAdminApp) return cachedAdminApp;

  const existing = getApps();
  if (existing.length > 0) {
    cachedAdminApp = existing[0];
    return cachedAdminApp;
  }

  // 1. Base64-encoded service account JSON (recommended on Vercel)
  const b64Key = process.env.FIREBASE_SERVICE_ACCOUNT_KEY_BASE64?.trim();
  if (b64Key) {
    try {
      const decoded = Buffer.from(b64Key, 'base64').toString('utf8');
      const parsed = JSON.parse(decoded) as RawServiceAccount;
      const { serviceAccount, projectId } = normalizeServiceAccount(parsed);
      cachedAdminApp = initializeApp({
        credential: cert(serviceAccount),
        projectId,
      });
      return cachedAdminApp;
    } catch {
      throw new Error(
        'Firebase Admin failed to parse FIREBASE_SERVICE_ACCOUNT_KEY_BASE64. Verify Base64 encoding.'
      );
    }
  }

  // 2. Raw JSON string (plus legacy FIREBASE_SERVICE_ACCOUNT_JSON alias for local .env.local)
  const rawJson =
    process.env.FIREBASE_SERVICE_ACCOUNT_KEY?.trim() ||
    process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson) as RawServiceAccount;
      const { serviceAccount, projectId } = normalizeServiceAccount(parsed);
      cachedAdminApp = initializeApp({
        credential: cert(serviceAccount),
        projectId,
      });
      return cachedAdminApp;
    } catch {
      throw new Error(
        'Firebase Admin failed to parse FIREBASE_SERVICE_ACCOUNT_KEY JSON. Use FIREBASE_SERVICE_ACCOUNT_KEY_BASE64 on Vercel.'
      );
    }
  }

  // 3. Individual credential environment variables
  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n').trim();
  if (projectId && clientEmail && privateKey) {
    cachedAdminApp = initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
      projectId,
    });
    return cachedAdminApp;
  }

  // 4. Fallback to Google Application Default Credentials (local gcloud dev)
  try {
    cachedAdminApp = initializeApp({
      credential: applicationDefault(),
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    });
    return cachedAdminApp;
  } catch {
    throw new Error(
      'Firebase Admin credentials are not configured. Set FIREBASE_SERVICE_ACCOUNT_KEY_BASE64 in Vercel Environment Variables.'
    );
  }
}

export function getAdminDb(): Firestore | null {
  try {
    const app = getAdminApp();
    if (!cachedAdminDb) cachedAdminDb = getFirestore(app);
    return cachedAdminDb;
  } catch {
    return null;
  }
}

export function getAdminAuth(): Auth | null {
  try {
    const app = getAdminApp();
    if (!cachedAdminAuth) cachedAdminAuth = getAuth(app);
    return cachedAdminAuth;
  } catch {
    return null;
  }
}
