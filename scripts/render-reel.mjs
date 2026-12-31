#!/usr/bin/env node
/**
 * Dev-time ONLY 9:16 promo Reel renderer for @zari_invites.
 * NEVER import this script inside Next.js app/API routes.
 *
 * Usage:
 *   node scripts/render-reel.mjs
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const REELS_DIR = path.join(ROOT, 'reels');
const OUT_DIR = path.join(REELS_DIR, 'output');
const RAW_OUT = path.join(OUT_DIR, 'zari-launch-reel-raw.mp4');
const FINAL_OUT = path.join(OUT_DIR, 'zari-launch-reel.mp4');

fs.mkdirSync(OUT_DIR, { recursive: true });

// Ensure composition HTML is exposed as index.html for hyperframes render
const indexHtml = path.join(REELS_DIR, 'index.html');
const sourceHtml = path.join(REELS_DIR, 'zari-showcase.html');
let createdTempIndex = false;

if (!fs.existsSync(indexHtml)) {
  fs.copyFileSync(sourceHtml, indexHtml);
  createdTempIndex = true;
}

try {
  console.log('[render-reel] Rendering 1080x1920 @ 30fps via hyperframes...');
  const hfCmd = process.platform === 'win32' ? 'hyperframes.cmd' : 'hyperframes';
  execFileSync(
    hfCmd,
    ['render', REELS_DIR, '--fps', '30', '--quality', 'draft', '-o', RAW_OUT],
    { stdio: 'inherit', shell: process.platform === 'win32' }
  );

  console.log('[render-reel] Optimizing with ffmpeg (H.264 yuv420p, <5MB)...');
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      RAW_OUT,
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-preset',
      'medium',
      '-crf',
      '26',
      '-movflags',
      '+faststart',
      '-an',
      FINAL_OUT,
    ],
    { stdio: 'inherit' }
  );

  if (fs.existsSync(RAW_OUT)) fs.unlinkSync(RAW_OUT);
  const bytes = fs.statSync(FINAL_OUT).size;
  console.log(`[render-reel] Done: ${FINAL_OUT} (${(bytes / 1024 / 1024).toFixed(2)} MB)`);
} finally {
  if (createdTempIndex && fs.existsSync(indexHtml)) {
    fs.unlinkSync(indexHtml);
  }
}
