'use client';

const MAX_DIMENSION = 1200;
const TARGET_MAX_BYTES = 250 * 1024;

/**
 * Compresses a browser image File via HTML5 <canvas> into WebP
 * capped at max 1200px edge and targeting <= 250KB for Firebase Blaze economy.
 */
export async function compressImageToWebP(file: File): Promise<Blob> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files are supported.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read image file.'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, MAX_DIMENSION / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas compression unavailable.');
    ctx.drawImage(img, 0, 0, width, height);

    const qualities = [0.82, 0.72, 0.62, 0.5, 0.38];
    let lastBlob: Blob | null = null;
    for (const q of qualities) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/webp', q)
      );
      if (!blob) continue;
      lastBlob = blob;
      if (blob.size <= TARGET_MAX_BYTES) return blob;
    }

    if (!lastBlob) throw new Error('WebP encoding failed.');
    return lastBlob;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
