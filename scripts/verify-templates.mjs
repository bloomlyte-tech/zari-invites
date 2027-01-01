#!/usr/bin/env node
/**
 * CR-44a: Automated Template Catalog & Visibility Verification Script.
 * Verifies: unique IDs, valid openingInteraction ('tap'|'hold'|'pull'|'slide'),
 * exact tier counts (FREE=11, CLASSIC=16, ROYAL=17, CONCIERGE=6, TOTAL=50),
 * DEFAULT_APP_SETTINGS.themeVisibility completeness (50/50), and absence of
 * superseded palette-swap Concierge draft IDs.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const VALID_TIERS = new Set(['free', 'classic', 'royal', 'concierge']);
const VALID_INTERACTIONS = new Set(['tap', 'hold', 'pull', 'slide']);
const EXPECTED = { free: 11, classic: 16, royal: 17, concierge: 6, total: 50 };
const SUPERSEDED_IDS = [
  'royal-darbar-concierge',
  'emerald-nikah-concierge',
  'ivory-cathedral-concierge',
  'gilded-gala-concierge',
];

function parseTemplatesFromFile(relPath) {
  const src = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
  const lines = src.split(/\r?\n/);
  const items = [];
  let cur = null;

  for (const line of lines) {
    const idMatch = line.match(/^\s*id:\s*'([^']+)'/);
    if (idMatch) {
      if (cur && cur.id) items.push(cur);
      cur = { id: idMatch[1], requiredTier: null, openingInteraction: null, defaultOpening: null, file: relPath };
    }
    if (!cur) continue;
    const tierMatch = line.match(/^\s*requiredTier:\s*'([^']+)'/);
    if (tierMatch && !cur.requiredTier) cur.requiredTier = tierMatch[1];
    const openIntMatch = line.match(/^\s*openingInteraction:\s*'([^']+)'/);
    if (openIntMatch && !cur.openingInteraction) cur.openingInteraction = openIntMatch[1];
    const defOpenMatch = line.match(/^\s*defaultOpening:\s*'([^']+)'/);
    if (defOpenMatch && !cur.defaultOpening) cur.defaultOpening = defOpenMatch[1];
  }
  if (cur && cur.id) items.push(cur);
  return items;
}

function parseOpeningInteractionMap() {
  const src = fs.readFileSync(path.join(ROOT, 'src/lib/themes/openingInteraction.ts'), 'utf8');
  const map = {};
  for (const m of src.matchAll(/'([a-z0-9-]+)':\s*'(tap|hold|pull|slide)'/g)) {
    map[m[1]] = m[2];
  }
  return map;
}

function parseThemeVisibility() {
  const src = fs.readFileSync(path.join(ROOT, 'src/lib/config/defaultSettings.ts'), 'utf8');
  const blockMatch = src.match(/themeVisibility:\s*\{([\s\S]*?)\n\s*\},/);
  if (!blockMatch) return {};
  const vis = {};
  for (const m of blockMatch[1].matchAll(/'([a-z0-9-]+)':\s*(true|false)/g)) {
    vis[m[1]] = m[2] === 'true';
  }
  return vis;
}

const templates = [
  ...parseTemplatesFromFile('src/lib/themes/registry.ts'),
  ...parseTemplatesFromFile('src/lib/themes/extraThemes.ts'),
];
const openingMap = parseOpeningInteractionMap();
const visibility = parseThemeVisibility();

const errors = [];
const seen = new Set();
const counts = { free: 0, classic: 0, royal: 0, concierge: 0 };

for (const t of templates) {
  if (seen.has(t.id)) {
    errors.push(`Duplicate template ID: ${t.id}`);
  }
  seen.add(t.id);

  const normalizedTier = t.requiredTier ? t.requiredTier.toLowerCase() : null;
  if (!normalizedTier || !VALID_TIERS.has(normalizedTier)) {
    errors.push(`Invalid/missing requiredTier on ${t.id}: ${String(t.requiredTier)}`);
  } else {
    counts[normalizedTier] += 1;
  }

  const effectiveInteraction = t.openingInteraction || openingMap[t.defaultOpening || ''];
  if (!effectiveInteraction || !VALID_INTERACTIONS.has(effectiveInteraction)) {
    errors.push(`Invalid/missing openingInteraction on ${t.id}: ${String(effectiveInteraction)}`);
  }

  if (normalizedTier === 'concierge' && t.openingInteraction !== 'tap') {
    errors.push(`Concierge edition ${t.id} must explicitly set openingInteraction: 'tap' (got ${String(t.openingInteraction)})`);
  }

  if (!(t.id in visibility) || typeof visibility[t.id] !== 'boolean') {
    errors.push(`Missing or non-boolean themeVisibility entry in defaultSettings.ts for: ${t.id}`);
  }
}

for (const badId of SUPERSEDED_IDS) {
  if (seen.has(badId) || badId in visibility) {
    errors.push(`Superseded palette-swap ID still present: ${badId}`);
  }
}

for (const tier of ['free', 'classic', 'royal', 'concierge']) {
  if (counts[tier] !== EXPECTED[tier]) {
    errors.push(`Tier ${tier.toUpperCase()} count mismatch: got ${counts[tier]}, expected ${EXPECTED[tier]}`);
  }
}
if (templates.length !== EXPECTED.total) {
  errors.push(`TOTAL count mismatch: got ${templates.length}, expected ${EXPECTED.total}`);
}

const visCount = Object.keys(visibility).length;
if (visCount !== EXPECTED.total) {
  errors.push(`themeVisibility key count mismatch: got ${visCount}, expected ${EXPECTED.total}`);
}

if (errors.length > 0) {
  console.error('[verify-templates] FAILED:');
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}

console.log(
  `[verify-templates] PASS: FREE=${counts.free}, CLASSIC=${counts.classic}, ROYAL=${counts.royal}, CONCIERGE=${counts.concierge}, TOTAL=${templates.length}, themeVisibility=${visCount}/${EXPECTED.total}`
);
