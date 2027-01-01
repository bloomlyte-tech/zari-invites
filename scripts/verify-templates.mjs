#!/usr/bin/env node
/**
 * CR-46: Automated Template Catalog, Visibility & 3-Plan Ladder Verification Script.
 * Verifies:
 * - Zero templates have requiredTier === 'classic'
 * - Exact tier counts (FREE=11, ROYAL=33, CONCIERGE=6, TOTAL=50)
 * - themeVisibility completeness (50/50)
 * - Exact 6 Concierge Studio Edition IDs with openingInteraction === 'tap'
 * - Zero superseded palette-swap Concierge draft IDs
 * - TIER_RANK & PRICING_PLANS have no 'classic' key/entry
 * - INR upgrade differentials: FREE→ROYAL=499, FREE→CONCIERGE=999, ROYAL→CONCIERGE=500
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const VALID_TIERS = new Set(['free', 'royal', 'concierge']);
const VALID_INTERACTIONS = new Set(['tap', 'hold', 'pull', 'slide']);
const EXPECTED = { free: 11, royal: 33, concierge: 6, total: 50 };
const EXPECTED_CONCIERGE_IDS = [
  'courtyard-lantern-atelier',
  'grand-premiere-gala',
  'story-reel-premiere',
  'monograph-spread-folio',
  'destination-passport-pass',
  'vinyl-voice-postcard',
];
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
const counts = { free: 0, royal: 0, concierge: 0 };
const conciergeIds = [];

for (const t of templates) {
  if (seen.has(t.id)) {
    errors.push(`Duplicate template ID: ${t.id}`);
  }
  seen.add(t.id);

  const normalizedTier = t.requiredTier ? t.requiredTier.toLowerCase() : null;
  if (normalizedTier === 'classic') {
    errors.push(`Forbidden legacy 'classic' requiredTier on template: ${t.id}`);
  } else if (!normalizedTier || !VALID_TIERS.has(normalizedTier)) {
    errors.push(`Invalid/missing requiredTier on ${t.id}: ${String(t.requiredTier)}`);
  } else {
    counts[normalizedTier] += 1;
    if (normalizedTier === 'concierge') conciergeIds.push(t.id);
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

for (const tier of ['free', 'royal', 'concierge']) {
  if (counts[tier] !== EXPECTED[tier]) {
    errors.push(`Tier ${tier.toUpperCase()} count mismatch: got ${counts[tier]}, expected ${EXPECTED[tier]}`);
  }
}
for (const expectedId of EXPECTED_CONCIERGE_IDS) {
  if (!conciergeIds.includes(expectedId)) {
    errors.push(`Missing expected Concierge edition ID: ${expectedId}`);
  }
}
if (templates.length !== EXPECTED.total) {
  errors.push(`TOTAL count mismatch: got ${templates.length}, expected ${EXPECTED.total}`);
}

const visCount = Object.keys(visibility).length;
if (visCount !== EXPECTED.total) {
  errors.push(`themeVisibility key count mismatch: got ${visCount}, expected ${EXPECTED.total}`);
}

// Verify TIER_RANK & PRICING_PLANS have no 'classic' key/entry
const pricingSrc = fs.readFileSync(path.join(ROOT, 'src/lib/config/pricingPlans.ts'), 'utf8');
const rankBlock = pricingSrc.match(/export const TIER_RANK[\s\S]*?\};/)?.[0] ?? '';
if (/\bclassic\b/i.test(rankBlock)) {
  errors.push('TIER_RANK still contains classic key');
}
const plansBlock = pricingSrc.match(/export const PRICING_PLANS[\s\S]*?\n\];/)?.[0] ?? '';
if (/id:\s*'classic'/i.test(plansBlock)) {
  errors.push('PRICING_PLANS still contains classic entry');
}

// Verify INR pricing & upgrade differentials (FREE→ROYAL=499, FREE→CONCIERGE=999, ROYAL→CONCIERGE=500)
const settingsSrc = fs.readFileSync(path.join(ROOT, 'src/lib/config/defaultSettings.ts'), 'utf8');
const inrMatch = settingsSrc.match(/INR:\s*\{\s*symbol:\s*'₹',\s*free:\s*(\d+),\s*royal:\s*(\d+),\s*concierge:\s*(\d+)\s*\}/);
if (!inrMatch) {
  errors.push('Could not parse INR pricing line in defaultSettings.ts (must contain only free, royal, concierge)');
} else {
  const inrFree = Number(inrMatch[1]);
  const inrRoyal = Number(inrMatch[2]);
  const inrConcierge = Number(inrMatch[3]);
  if (inrRoyal - inrFree !== 499) errors.push(`FREE→ROYAL diff mismatch: got ${inrRoyal - inrFree}, expected 499`);
  if (inrConcierge - inrFree !== 999) errors.push(`FREE→CONCIERGE diff mismatch: got ${inrConcierge - inrFree}, expected 999`);
  if (inrConcierge - inrRoyal !== 500) errors.push(`ROYAL→CONCIERGE diff mismatch: got ${inrConcierge - inrRoyal}, expected 500`);
}

if (errors.length > 0) {
  console.error('[verify-templates] FAILED:');
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}

console.log(
  `[verify-templates] PASS: FREE=${counts.free}, CLASSIC=0, ROYAL=${counts.royal}, CONCIERGE=${counts.concierge}, TOTAL=${templates.length}, themeVisibility=${visCount}/${EXPECTED.total}, INR_DIFFS=499/999/500`
);
