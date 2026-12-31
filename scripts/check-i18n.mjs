#!/usr/bin/env node
/**
 * Zero-dependency i18n key-parity validator for Zari's 6 locales.
 * Fails with exit code 1 if any key is missing, extra, or empty vs en.json.
 *
 * Usage:
 *   npm run check:i18n
 */
import fs from 'node:fs';
import path from 'node:path';

const LOCALES_DIR = path.resolve(process.cwd(), 'src/locales');
const BASE_LOCALE = 'en';
const TARGET_LOCALES = ['hi', 'ur', 'kn', 'ta', 'te'];

function loadJson(code) {
  const filePath = path.join(LOCALES_DIR, `${code}.json`);
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

const base = loadJson(BASE_LOCALE);
const baseKeys = Object.keys(base);
const baseSet = new Set(baseKeys);
let failed = false;

console.log(`[check:i18n] Base locale (${BASE_LOCALE}): ${baseKeys.length} keys`);

for (const k of baseKeys) {
  if (typeof base[k] !== 'string' || base[k].trim().length === 0) {
    console.error(`[check:i18n] FAIL: ${BASE_LOCALE}.${k} is empty or not a string`);
    failed = true;
  }
}

for (const code of TARGET_LOCALES) {
  const target = loadJson(code);
  const targetKeys = Object.keys(target);
  const targetSet = new Set(targetKeys);

  const missing = baseKeys.filter((k) => !targetSet.has(k));
  const extra = targetKeys.filter((k) => !baseSet.has(k));
  const empty = baseKeys.filter(
    (k) => targetSet.has(k) && (typeof target[k] !== 'string' || target[k].trim().length === 0)
  );

  if (missing.length || extra.length || empty.length) {
    failed = true;
    console.error(`[check:i18n] FAIL (${code}): ${targetKeys.length} keys`);
    if (missing.length) console.error(`  missing: ${missing.join(', ')}`);
    if (extra.length) console.error(`  extra:   ${extra.join(', ')}`);
    if (empty.length) console.error(`  empty:   ${empty.join(', ')}`);
  } else {
    console.log(`[check:i18n] OK   (${code}): ${targetKeys.length}/${baseKeys.length} keys`);
  }
}

if (failed) process.exit(1);
console.log('[check:i18n] PASS: 100% key parity across all 6 locales.');
