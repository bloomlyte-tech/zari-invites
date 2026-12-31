/**
 * Safe Unicode grapheme-cluster helpers so Indic scripts (Hindi, Kannada, Tamil,
 * Telugu) and combining marks never split mid-glyph when building monograms.
 */
function segmentGraphemes(input: string): string[] {
  const trimmed = input.trim();
  if (!trimmed) return [];
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(segmenter.segment(trimmed), (part) => part.segment);
  }
  return Array.from(trimmed);
}

export function firstGrapheme(input: string): string {
  return segmentGraphemes(input)[0] ?? '';
}

export function takeGraphemes(input: string, count: number): string {
  return segmentGraphemes(input).slice(0, count).join('');
}
