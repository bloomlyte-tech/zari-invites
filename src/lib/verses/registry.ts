import type { ReligionCategory } from '@/types/invitation';

export interface VerseEntry {
  id: string;
  label: string;
  tradition: ReligionCategory | 'universal';
  text: string;
  translation?: string;
  source?: string;
  isRtl?: boolean;
}

/**
 * Verified Opt-In Sacred & Poetic Verse Library.
 * Strictly rendered via Unicode + Google Noto fonts — NEVER AI-drawn or rasterized.
 * Defaults to 'none'; filtered strictly by selected tradition + universal poetic.
 */
export const VERSE_REGISTRY: VerseEntry[] = [
  // Islamic
  {
    id: 'bismillah',
    label: 'Bismillah ir-Rahman ir-Rahim',
    tradition: 'islamic',
    text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    translation: 'In the name of Allah, the Most Gracious, the Most Merciful.',
    isRtl: true,
  },
  {
    id: 'surah-rum-30-21',
    label: 'Surah Ar-Rum 30:21',
    tradition: 'islamic',
    text: 'وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً',
    translation: 'And He has placed between your hearts affection and mercy.',
    source: 'Surah Ar-Rum 30:21',
    isRtl: true,
  },
  {
    id: 'sunnah-dua',
    label: 'Sunnah Marriage Dua',
    tradition: 'islamic',
    text: 'بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ',
    translation: 'May Allah bless you both and unite you in goodness.',
    isRtl: true,
  },

  // Hindu
  {
    id: 'shri-ganeshaya',
    label: 'Shri Ganeshaya Namah',
    tradition: 'hindu',
    text: 'श्री गणेशाय नमः',
    translation: 'Salutations to Lord Ganesha',
  },
  {
    id: 'shubham-bhavatu',
    label: 'Shubham Bhavatu',
    tradition: 'hindu',
    text: 'शुभं भवतु',
    translation: 'May auspiciousness prevail',
  },
  {
    id: 'vivaha-blessing',
    label: 'Vivaha Blessing',
    tradition: 'hindu',
    text: 'Two souls, one sacred journey — with the blessings of elders and the divine.',
  },

  // Christian
  {
    id: '1-cor-13-4',
    label: '1 Corinthians 13:4',
    tradition: 'christian',
    text: 'Love is patient, love is kind.',
    source: '1 Corinthians 13:4',
  },
  {
    id: 'song-solomon-3-4',
    label: 'Song of Solomon 3:4',
    tradition: 'christian',
    text: 'I have found the one whom my soul loves.',
    source: 'Song of Solomon 3:4',
  },
  {
    id: 'ecclesiastes-4-9',
    label: 'Ecclesiastes 4:9–12',
    tradition: 'christian',
    text: 'Two are better than one… a cord of three strands is not quickly broken.',
    source: 'Ecclesiastes 4:9–12',
  },
  {
    id: 'numbers-6-24',
    label: 'Numbers 6:24–25',
    tradition: 'christian',
    text: 'The Lord bless you and keep you; the Lord make His face shine upon you.',
    source: 'Numbers 6:24–25',
  },

  // Sikh
  {
    id: 'ik-jyot',
    label: 'Ik Jyot (Ang 788)',
    tradition: 'sikh',
    text: 'ਏਕ ਜੋਤਿ ਦੁਇ ਮੂਰਤੀ',
    translation: 'One light in two forms.',
    source: 'Guru Granth Sahib, Ang 788',
  },

  // Jain
  {
    id: 'navkar-opening',
    label: 'Navkar Opening',
    tradition: 'jain',
    text: 'णमो अरिहंताणं',
    translation: 'May peace, compassion, and harmony guide our union.',
  },

  // Buddhist
  {
    id: 'sabba-mangalam',
    label: 'Sabba Mangalam',
    tradition: 'buddhist',
    text: 'भवतु सब्ब मङ्गलं',
    translation: 'May all beings be blessed with peace and happiness.',
  },

  // Universal / Poetic (available to every tradition)
  {
    id: 'rumi-lovers',
    label: 'Rumi',
    tradition: 'universal',
    text: "Lovers don't finally meet somewhere. They're in each other all along.",
    source: 'Rumi',
  },
  {
    id: 'italian-amore',
    label: 'Italian Poetic',
    tradition: 'universal',
    text: 'Amor vincit omnia — Per sempre insieme',
  },
  {
    id: 'kurdish-blessing',
    label: 'Kurdish Blessing',
    tradition: 'universal',
    text: 'Bextewarî û evîn her tim bi we re be',
    translation: 'May happiness and love always be with you.',
  },
];

export const VERSE_MAP: Record<string, VerseEntry> = Object.fromEntries(
  VERSE_REGISTRY.map((v) => [v.id, v])
);

export function getVersesForReligion(religion: ReligionCategory): VerseEntry[] {
  return VERSE_REGISTRY.filter((v) => v.tradition === religion || v.tradition === 'universal');
}

export function resolveVerseDisplay(opts: {
  verseId?: string;
  customVerseText?: string;
  customVerseTranslation?: string;
}): { text: string; translation?: string; source?: string; isRtl?: boolean } | null {
  if (opts.customVerseText && opts.customVerseText.trim().length > 0) {
    return {
      text: opts.customVerseText.trim(),
      translation: opts.customVerseTranslation?.trim() || undefined,
    };
  }
  if (!opts.verseId || opts.verseId === 'none') return null;
  const entry = VERSE_MAP[opts.verseId];
  if (!entry) return null;
  return {
    text: entry.text,
    translation: entry.translation,
    source: entry.source,
    isRtl: entry.isRtl,
  };
}
