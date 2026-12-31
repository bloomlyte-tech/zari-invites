#!/usr/bin/env node
/**
 * Zari Local Dev-Only Gemini + FFmpeg WebP Asset Generator CLI (CR-13)
 *
 * Uses the developer's own GEMINI_API_KEY (from env or .env.local) and local
 * `ffmpeg` binary to generate culturally guarded, <150KB WebP artwork inside
 * `public/assets/library/<category>/<name>.webp` with zero extra npm packages.
 */

import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { GoogleGenAI } from '@google/genai';

const LIBRARY_ROOT = path.resolve(process.cwd(), 'public', 'assets', 'library');
const ENV_LOCAL_PATH = path.resolve(process.cwd(), '.env.local');
const MAX_BYTES = 153600; // 150 KB
const SLUG_RE = /^[a-z0-9-]+$/;
const ALLOWED_ASPECTS = new Set(['1:1', '3:4', '4:3', '9:16', '16:9']);
const ALLOWED_TRADITIONS = new Set([
  'all',
  'hindu',
  'islamic',
  'christian',
  'sikh',
  'jain',
  'buddhist',
  'jain-buddhist',
  'secular',
]);
const TEXT_GUARDRAIL =
  'No text, no letters, no calligraphy, no words, no watermarks, no signatures.';
const ISLAMIC_GUARDRAIL =
  'Strictly non-figurative Islamic geometric or botanical ornamentation only; no human figures, no animals, no faces, no idols.';

function printUsage() {
  console.log(`Zari Local Asset Generator (CR-13)

Usage:
  npm run asset:gen -- --category <name> --name <slug> --prompt "<text>" [options]

Required:
  --category <name>     Library subfolder (lowercase a-z, 0-9, hyphens; e.g. florals, scenes, seals, frames, papers, tiles-borders)
  --name <slug>         Output file slug without extension (lowercase a-z, 0-9, hyphens)
  --prompt <text>       Visual description for Gemini image generation

Options:
  --tradition <name>    all | hindu | islamic | christian | sikh | jain | buddhist | jain-buddhist | secular
  --aspect <ratio>      1:1 (default) | 3:4 | 4:3 | 9:16 | 16:9
  --max-width <px>      Max output width in pixels (default: 1200)
  --quality <1-100>     Initial WebP quality (default: 82)
  --model <id>          Gemini model (default: GEMINI_IMAGE_MODEL or gemini-2.5-flash-image)
  --dry-run             Validate args, path confinement, ffmpeg & guarded prompt without calling Gemini
  --help                Show this help and exit 0`);
}

function loadEnvLocalKey(keyName) {
  if (process.env[keyName]) return process.env[keyName];
  if (!existsSync(ENV_LOCAL_PATH)) return undefined;
  const content = readFileSync(ENV_LOCAL_PATH, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const k = line.slice(0, eqIdx).trim();
    if (k !== keyName) continue;
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    return val;
  }
  return undefined;
}

function verifyFfmpeg() {
  try {
    const out = execFileSync('ffmpeg', ['-version'], {
      stdio: 'pipe',
      encoding: 'utf8',
    });
    return out.split(/\r?\n/)[0] || 'ffmpeg available';
  } catch {
    throw new Error(
      'ffmpeg binary not found on PATH. Install ffmpeg locally before running asset:gen.'
    );
  }
}

function mapTraditionSafe(tradition) {
  if (!tradition || tradition === 'secular' || tradition === 'all') return 'all';
  if (tradition === 'jain' || tradition === 'buddhist') return 'jain-buddhist';
  return tradition;
}

function mapCatalogCategory(category) {
  const valid = new Set([
    'papers',
    'seals',
    'ribbons',
    'florals',
    'frames',
    'scenes',
    'tiles-borders',
  ]);
  if (!valid.has(category)) {
    console.warn(
      `[asset:gen] Note: category "${category}" is outside standard AssetCategory (${Array.from(valid).join(' | ')}); update catalog.ts if needed.`
    );
  }
  return category;
}

function buildGuardedPrompt(userPrompt, tradition) {
  const parts = [userPrompt.trim(), TEXT_GUARDRAIL];
  if (tradition === 'islamic') parts.push(ISLAMIC_GUARDRAIL);
  return parts.join(' ');
}

function probeDimensions(filePath) {
  try {
    const out = execFileSync(
      'ffprobe',
      [
        '-v',
        'error',
        '-select_streams',
        'v:0',
        '-show_entries',
        'stream=width,height',
        '-of',
        'csv=p=0:s=x',
        filePath,
      ],
      { stdio: 'pipe', encoding: 'utf8' }
    ).trim();
    const [w, h] = out.split('x').map(Number);
    if (Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0) {
      return { width: w, height: h };
    }
  } catch {
    // ffprobe optional; fall back to unknown dims
  }
  return { width: 0, height: 0 };
}

function compressToWebp(inputPath, outputPath, maxWidth, quality) {
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      inputPath,
      '-vf',
      `scale='min(${maxWidth},iw)':-2`,
      '-c:v',
      'libwebp',
      '-quality',
      String(quality),
      outputPath,
    ],
    { stdio: 'pipe' }
  );
  return statSync(outputPath).size;
}

function extractImageBytes(response) {
  const candidates = response?.candidates ?? [];
  for (const candidate of candidates) {
    const parts = candidate?.content?.parts ?? [];
    for (const part of parts) {
      const data = part?.inlineData?.data;
      const mimeType = part?.inlineData?.mimeType || 'image/png';
      if (data && typeof data === 'string') {
        const ext = mimeType.includes('jpeg')
          ? '.jpg'
          : mimeType.includes('webp')
            ? '.webp'
            : '.png';
        return { buffer: Buffer.from(data, 'base64'), ext };
      }
    }
  }
  return null;
}

async function main() {
  const { values } = parseArgs({
    options: {
      category: { type: 'string' },
      name: { type: 'string' },
      prompt: { type: 'string' },
      tradition: { type: 'string' },
      aspect: { type: 'string', default: '1:1' },
      'max-width': { type: 'string', default: '1200' },
      quality: { type: 'string', default: '82' },
      model: { type: 'string' },
      'dry-run': { type: 'boolean', default: false },
      help: { type: 'boolean', default: false },
    },
    strict: true,
  });

  if (values.help) {
    printUsage();
    process.exit(0);
  }

  const category = (values.category ?? '').trim();
  const name = (values.name ?? '').trim();
  const rawPrompt = (values.prompt ?? '').trim();
  const tradition = values.tradition?.trim().toLowerCase();
  const aspect = (values.aspect ?? '1:1').trim();
  const maxWidth = Number(values['max-width']);
  const quality = Number(values.quality);
  const model =
    values.model?.trim() ||
    loadEnvLocalKey('GEMINI_IMAGE_MODEL') ||
    'gemini-2.5-flash-image';
  const dryRun = Boolean(values['dry-run']);

  if (!category || !SLUG_RE.test(category)) {
    throw new Error(
      'Invalid or missing --category (must match /^[a-z0-9-]+$/).'
    );
  }
  if (!name || !SLUG_RE.test(name)) {
    throw new Error('Invalid or missing --name (must match /^[a-z0-9-]+$/).');
  }
  if (!rawPrompt) {
    throw new Error('Missing required --prompt description.');
  }
  if (tradition && !ALLOWED_TRADITIONS.has(tradition)) {
    throw new Error(
      `Invalid --tradition "${tradition}". Allowed: ${Array.from(ALLOWED_TRADITIONS).join(', ')}`
    );
  }
  if (!ALLOWED_ASPECTS.has(aspect)) {
    throw new Error(
      `Invalid --aspect "${aspect}". Allowed: ${Array.from(ALLOWED_ASPECTS).join(', ')}`
    );
  }
  if (!Number.isInteger(maxWidth) || maxWidth < 64 || maxWidth > 4096) {
    throw new Error('Invalid --max-width (integer between 64 and 4096).');
  }
  if (!Number.isInteger(quality) || quality < 1 || quality > 100) {
    throw new Error('Invalid --quality (integer between 1 and 100).');
  }

  // Strict path confinement under public/assets/library/
  const outputPath = path.resolve(LIBRARY_ROOT, category, `${name}.webp`);
  const safePrefix = LIBRARY_ROOT + path.sep;
  if (!outputPath.startsWith(safePrefix)) {
    throw new Error('Security check failed: output path escapes public/assets/library/.');
  }

  const ffmpegVersion = verifyFfmpeg();
  const guardedPrompt = buildGuardedPrompt(rawPrompt, tradition);
  const publicPath = `/assets/library/${category}/${name}.webp`;
  const traditionSafe = mapTraditionSafe(tradition);

  if (dryRun) {
    console.log('[asset:gen] DRY RUN OK');
    console.log(`  ffmpeg     : ${ffmpegVersion}`);
    console.log(`  model      : ${model}`);
    console.log(`  aspect     : ${aspect}`);
    console.log(`  max-width  : ${maxWidth}px`);
    console.log(`  quality    : ${quality} (auto-retry 68 -> 55 if >150KB)`);
    console.log(`  output     : ${publicPath}`);
    console.log(`  tradition  : ${traditionSafe}`);
    console.log(`  prompt     : ${guardedPrompt}`);
    process.exit(0);
  }

  const apiKey = loadEnvLocalKey('GEMINI_API_KEY');
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY not found in environment or .env.local.'
    );
  }

  console.log(`[asset:gen] Generating via ${model} (${aspect})...`);
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model,
    contents: guardedPrompt,
    config: {
      responseModalities: ['IMAGE'],
      imageConfig: { aspectRatio: aspect },
    },
  });

  const extracted = extractImageBytes(response);
  if (!extracted) {
    throw new Error(
      'Gemini response did not include inline image bytes. Check model access and billing for image output.'
    );
  }

  const tmpPath = path.join(
    os.tmpdir(),
    `zari-asset-${Date.now()}-${name}${extracted.ext}`
  );
  try {
    writeFileSync(tmpPath, extracted.buffer);
    mkdirSync(path.dirname(outputPath), { recursive: true });

    const qualityAttempts = [quality, 68, 55].filter(
      (q, idx, arr) => q <= quality && arr.indexOf(q) === idx
    );
    let finalBytes = 0;
    let usedQuality = quality;
    for (const q of qualityAttempts) {
      usedQuality = q;
      finalBytes = compressToWebp(tmpPath, outputPath, maxWidth, q);
      if (finalBytes <= MAX_BYTES) break;
    }

    const { width, height } = probeDimensions(outputPath);
    const sizeKb = Math.max(1, Math.round(finalBytes / 1024));
    const overBudgetNote =
      finalBytes > MAX_BYTES ? ' (WARN: still >150KB — try smaller --max-width)' : '';

    console.log(
      `[asset:gen] Saved ${publicPath} (${width}x${height}, ${sizeKb}KB, q=${usedQuality})${overBudgetNote}`
    );
    console.log('\n// Paste into src/lib/assets/catalog.ts -> ASSET_CATALOG:');
    console.log(`  {
    id: '${category}-${name}',
    category: '${mapCatalogCategory(category)}',
    path: '${publicPath}',
    width: ${width},
    height: ${height},
    format: 'webp',
    sizeKb: ${sizeKb},
    traditionSafe: '${traditionSafe}',
    description: ${JSON.stringify(rawPrompt)},
    reusableAcross: [],
  },`);
  } finally {
    if (existsSync(tmpPath)) {
      rmSync(tmpPath, { force: true });
    }
  }
}

main().catch((err) => {
  console.error(`[asset:gen] Error: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
