import { cert, getApps, initializeApp, type App, type ServiceAccount } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';

function assertServerOnly(): void {
  if (typeof window !== 'undefined') {
    throw new Error('Firebase Admin SDK cannot be imported or executed in browser code.');
  }
}

let cachedAdminApp: App | null = null;
let cachedAdminDb: Firestore | null = null;
let cachedAdminAuth: Auth | null = null;

function getAdminApp(): App | null {
  assertServerOnly();
  if (cachedAdminApp) return cachedAdminApp;

  const existing = getApps();
  if (existing.length > 0) {
    cachedAdminApp = existing[0];
    return cachedAdminApp;
  }

  const rawServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!rawServiceAccount) {
    return null;
  }

  try {
    const parsed = JSON.parse(rawServiceAccount) as ServiceAccount;
    cachedAdminApp = initializeApp({
      credential: cert(parsed),
      projectId: parsed.projectId ?? process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    });
    return cachedAdminApp;
  } catch (err) {
    console.error('[firebase-admin] Invalid FIREBASE_SERVICE_ACCOUNT_JSON:', err);
    return null;
  }
}

export function getAdminDb(): Firestore | null {
  const app = getAdminApp();
  if (!app) return null;
  if (!cachedAdminDb) cachedAdminDb = getFirestore(app);
  return cachedAdminDb;
}

export function getAdminAuth(): Auth | null {
  const app = getAdminApp();
  if (!app) return null;
  if (!cachedAdminAuth) cachedAdminAuth = getAuth(app);
  return cachedAdminAuth;
}
