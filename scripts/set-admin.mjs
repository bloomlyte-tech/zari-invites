#!/usr/bin/env node
/**
 * One-time bootstrap script to grant Firebase Custom Claim `{ admin: true }`
 * to an admin account so they can access `/admin` and `/api/admin/*`.
 *
 * Usage:
 *   node scripts/set-admin.mjs your-email@gmail.com
 */
import fs from 'node:fs';
import path from 'node:path';
import { cert, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

async function main() {
  const email = process.argv[2]?.trim();
  if (!email || !email.includes('@')) {
    console.error('Usage: node scripts/set-admin.mjs <email>');
    process.exit(1);
  }

  loadEnvLocal();
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!rawJson) {
    console.error('Error: FIREBASE_SERVICE_ACCOUNT_JSON is missing from environment / .env.local');
    process.exit(1);
  }

  const serviceAccount = JSON.parse(rawJson);
  initializeApp({
    credential: cert(serviceAccount),
    projectId: serviceAccount.project_id ?? process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  });

  const auth = getAuth();
  const user = await auth.getUserByEmail(email);
  await auth.setCustomUserClaims(user.uid, { ...(user.customClaims ?? {}), admin: true });

  console.log(`Granted admin: true claim to ${user.email} (uid: ${user.uid}).`);
  console.log('Have the user sign out and sign back in to refresh their ID token.');
}

main().catch((err) => {
  console.error('Failed to set admin claim:', err.message ?? err);
  process.exit(1);
});
