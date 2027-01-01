#!/usr/bin/env node
/**
 * CR-50: Automated Template Catalog, Visibility & 3-Plan Launch Ladder Verification Script.
 * Verifies:
 * - Zero templates have requiredTier === 'free' or 'classic'
 * - Exact tier counts (SIGNATURE=15, ROYAL=35, CONCIERGE=0, TOTAL=50)
 * - themeVisibility completeness (50/50)
 * - Exact 6 Studio Editions (now ROYAL tier) with openingInteraction === 'tap'
 * - Zero superseded palette-swap Concierge draft IDs
 * - TIER_RANK contains ONLY 'signature', 'royal', and 'concierge'
 * - PRICING_PLANS has NO 'free' or 'classic' entry
 * - INR launch pricing: SIGNATURE=0, ROYAL=499, CONCIERGE=749 (diffs 499/749/250)
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const VALID_TIERS = new Set(['signature', 'royal', 'concierge']);
const VALID_INTERACTIONS = new Set(['tap', 'hold', 'pull', 'slide']);
const EXPECTED = { signature: 15, royal: 35, concierge: 0, total: 50 };
const EXPECTED_STUDIO_IDS = [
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
const counts = { free: 0, classic: 0, signature: 0, royal: 0, concierge: 0 };
const studioIdsFound = [];

for (const t of templates) {
  if (seen.has(t.id)) {
    errors.push(`Duplicate template ID: ${t.id}`);
  }
  seen.add(t.id);

  const normalizedTier = t.requiredTier ? t.requiredTier.toLowerCase() : null;
  if (normalizedTier === 'free' || normalizedTier === 'classic') {
    counts[normalizedTier] += 1;
    errors.push(`Forbidden legacy '${normalizedTier}' requiredTier on template: ${t.id}`);
  } else if (!normalizedTier || !VALID_TIERS.has(normalizedTier)) {
    errors.push(`Invalid/missing requiredTier on ${t.id}: ${String(t.requiredTier)}`);
  } else {
    counts[normalizedTier] += 1;
  }

  const effectiveInteraction = t.openingInteraction || openingMap[t.defaultOpening || ''];
  if (!effectiveInteraction || !VALID_INTERACTIONS.has(effectiveInteraction)) {
    errors.push(`Invalid/missing openingInteraction on ${t.id}: ${String(effectiveInteraction)}`);
  }

  if (EXPECTED_STUDIO_IDS.includes(t.id)) {
    studioIdsFound.push(t.id);
    if (normalizedTier !== 'royal') {
      errors.push(`Studio Edition ${t.id} must have requiredTier: 'royal' (got ${String(t.requiredTier)})`);
    }
    if (t.openingInteraction !== 'tap') {
      errors.push(`Studio Edition ${t.id} must explicitly set openingInteraction: 'tap' (got ${String(t.openingInteraction)})`);
    }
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

for (const tier of ['signature', 'royal', 'concierge']) {
  if (counts[tier] !== EXPECTED[tier]) {
    errors.push(`Tier ${tier.toUpperCase()} count mismatch: got ${counts[tier]}, expected ${EXPECTED[tier]}`);
  }
}
for (const expectedId of EXPECTED_STUDIO_IDS) {
  if (!studioIdsFound.includes(expectedId)) {
    errors.push(`Missing expected Studio Edition ID: ${expectedId}`);
  }
}
if (templates.length !== EXPECTED.total) {
  errors.push(`TOTAL count mismatch: got ${templates.length}, expected ${EXPECTED.total}`);
}

const visCount = Object.keys(visibility).length;
if (visCount !== EXPECTED.total) {
  errors.push(`themeVisibility key count mismatch: got ${visCount}, expected ${EXPECTED.total}`);
}

// Verify TIER_RANK contains ONLY 'signature', 'royal', and 'concierge'
const pricingSrc = fs.readFileSync(path.join(ROOT, 'src/lib/config/pricingPlans.ts'), 'utf8');
const rankBlock = pricingSrc.match(/export const TIER_RANK[\s\S]*?\};/)?.[0] ?? '';
const rankKeys = Array.from(rankBlock.matchAll(/^\s*([a-z]+)\s*:/gm)).map((m) => m[1]);
if (
  rankKeys.length !== 3 ||
  !rankKeys.includes('signature') ||
  !rankKeys.includes('royal') ||
  !rankKeys.includes('concierge') ||
  rankKeys.includes('free') ||
  rankKeys.includes('classic')
) {
  errors.push(`TIER_RANK must contain ONLY signature, royal, and concierge (got: ${rankKeys.join(', ')})`);
}
const plansBlock = pricingSrc.match(/export const PRICING_PLANS[\s\S]*?\n\];/)?.[0] ?? '';
if (/id:\s*'(free|classic)'/i.test(plansBlock)) {
  errors.push('PRICING_PLANS still contains free or classic entry');
}

// Verify INR launch pricing: signature=0, royal=499, concierge=749 (diffs 499/749/250)
const settingsSrc = fs.readFileSync(path.join(ROOT, 'src/lib/config/defaultSettings.ts'), 'utf8');
const inrMatch = settingsSrc.match(/INR:\s*\{\s*symbol:\s*'₹',\s*signature:\s*(\d+),\s*royal:\s*(\d+),\s*concierge:\s*(\d+)\s*\}/);
if (!inrMatch) {
  errors.push('Could not parse INR pricing line in defaultSettings.ts (must contain symbol, signature, royal, concierge)');
} else {
  const inrSig = Number(inrMatch[1]);
  const inrRoyal = Number(inrMatch[2]);
  const inrConcierge = Number(inrMatch[3]);
  if (inrSig !== 0) errors.push(`INR SIGNATURE launch mismatch: got ${inrSig}, expected 0`);
  if (inrRoyal !== 499) errors.push(`INR ROYAL launch mismatch: got ${inrRoyal}, expected 499`);
  if (inrConcierge !== 749) errors.push(`INR CONCIERGE launch mismatch: got ${inrConcierge}, expected 749`);
  if (inrConcierge - inrRoyal !== 250) errors.push(`ROYAL→CONCIERGE diff mismatch: got ${inrConcierge - inrRoyal}, expected 250`);
}

if (errors.length > 0) {
  console.error('[verify-templates] FAILED:');
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}

console.log(
  `[verify-templates] PASS: SIGNATURE=${counts.signature}, ROYAL=${counts.royal}, CONCIERGE=${counts.concierge}, TOTAL=${templates.length}, themeVisibility=${visCount}/${EXPECTED.total}, STUDIO_TAP=6/6, INR_LAUNCH=0/499/749 (diff 250)`
);
