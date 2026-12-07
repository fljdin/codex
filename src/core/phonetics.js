/**
 * Codex Phonetics Engine — Phase 1 (MVP)
 *
 * Pure functions for French syllabic analysis:
 * - splitPhonemes: Segment a Pokémon name into syllabic units
 * - classifyUnit: Determine difficulty level (1–7) from structural features
 * - analyzeName: Combine split + classify
 *
 * Grapheme primitives (sets, normalization, tokenization) live in ./graphemes.js
 * and are re-exported here for a stable public API.
 *
 * No DOM, no dependencies. Node ≥18; testable via node:test.
 */

import { VOWELS_SIMPLE, normalizeName, tokenizeGraphemes } from './graphemes.js';

export { normalizeName, tokenizeGraphemes } from './graphemes.js';

// difficulty levels: difficulty number, key, label
export const DIFFICULTY_LEVELS = [
  { level: 1, key: 'V', label: 'Simple vowel' },
  { level: 2, key: 'CV', label: 'Open syllable (consonant + vowel)' },
  { level: 3, key: 'CV_COMPLEX', label: 'Complex nucleus (open)' },
  { level: 4, key: 'VC', label: 'Closed, no onset' },
  { level: 5, key: 'CVC', label: 'Closed, single onset' },
  { level: 6, key: 'CCV', label: 'Onset cluster (open)' },
  { level: 7, key: 'COMPLEX', label: 'Advanced (clusters, complex coda)' }
];

/**
 * Split a Pokémon name into syllabic units.
 *
 * Algorithm: locate vowel nuclei, then partition the consonants in each gap
 * between two nuclei exactly once — a single consonant is assigned to the next
 * onset (open syllable), while for a cluster the last consonant becomes the
 * next onset and the rest stay as the previous coda. This avoids the
 * double-counting that occurs when onsets are recomputed from the previous
 * nucleus. A word-final `E` nucleus is treated as silent and merged into the
 * preceding syllable (MÈ+CHE → MÈCHE, ZAR+RE → ZARRE).
 *
 * Heuristic approximation, not exact phonology. Known limitations:
 * - No maximal-onset rule: intervocalic clusters keep all-but-last as coda
 *   (e.g. "Abra" → AB|RA rather than A|BRA).
 * - Only the word-final `E` is handled as silent; other silent letters
 *   (final consonants, internal schwa) are not modeled.
 * - Nasal digraphs (ON/AN/EN/IN/UN) are always treated as one nucleus even
 *   before a vowel, so "Onix" → ON|IX instead of O|NIX.
 * - Double consonants are not unified as one grapheme, but the gap
 *   partition already keeps them together (BULBIZARRE → BUL|BI|ZARRE).
 * Upgrade path: `SYLLABLE_OVERRIDES` per-name map, or a French hyphenation
 * library if the corpus grows beyond Gen-1.
 *
 * @param {string} name Raw Pokémon name
 * @returns {Array<string>} array of uppercase syllable units
 */
export function splitPhonemes(name) {
  const normalized = normalizeName(name);
  if (!normalized) return [];

  const tokens = tokenizeGraphemes(normalized);
  if (tokens.length === 0) return [];

  // Positions of vowel nuclei within the token stream
  const nuclei = [];
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].type === 'vowel') nuclei.push(i);
  }
  if (nuclei.length === 0) return [];

  // Per-nucleus consonant counts on each side. A given gap's consonants are
  // partitioned once: `leftCoda[g]` + `rightOnset[g+1]` === consonants in gap g.
  const leftCoda = new Array(nuclei.length).fill(0);
  const rightOnset = new Array(nuclei.length).fill(0);

  for (let g = 0; g < nuclei.length - 1; g++) {
    const between = nuclei[g + 1] - nuclei[g] - 1;
    if (between === 1) {
      rightOnset[g + 1] = 1;
    } else if (between >= 2) {
      leftCoda[g] = between - 1;
      rightOnset[g + 1] = 1;
    }
  }

  // Leading consonants → first onset; trailing consonants → last coda
  rightOnset[0] = nuclei[0];
  leftCoda[nuclei.length - 1] = tokens.length - 1 - nuclei[nuclei.length - 1];

  const syllables = nuclei.map((nucleusPos, n) => {
    const onset = tokens.slice(nucleusPos - rightOnset[n], nucleusPos);
    const nucleus = tokens[nucleusPos];
    const coda = tokens.slice(nucleusPos + 1, nucleusPos + 1 + leftCoda[n]);
    return [...onset, nucleus, ...coda].map(t => t.char).join('');
  });

  // Silent word-final `E`: merge it into the preceding syllable.
  const lastNucleus = tokens[nuclei[nuclei.length - 1]];
  if (syllables.length > 1 && lastNucleus.char === 'E') {
    syllables[syllables.length - 2] += syllables.pop();
  }

  return syllables;
}

/**
 * Classify a single syllabic unit into a difficulty level (1–7).
 * Computes structural features (onset size, nucleus type, coda size) and derives difficulty.
 *
 * @param {string} unit Syllabic unit (e.g. "SA", "EAU", "BUL")
 * @returns {Object} classification: { unit, difficulty, difficultyKey, difficultyLabel, structure, onsetSize, nucleus, nucleusType, codaSize, isOpenSyllable, isSimpleCV }
 */
export function classifyUnit(unit) {
  const normalized = normalizeName(unit);
  if (!normalized) {
    return {
      unit,
      difficulty: null,
      difficultyKey: 'UNKNOWN',
      difficultyLabel: 'Unknown',
      structure: '',
      onsetSize: 0,
      nucleus: '',
      nucleusType: null,
      codaSize: 0,
      isOpenSyllable: false,
      isSimpleCV: false
    };
  }

  const tokens = tokenizeGraphemes(normalized);

  // Extract structure components
  let onsetSize = 0;
  let nucleusIdx = -1;
  let nucleus = '';
  let nucleusType = '';
  let codaSize = 0;

  // Find onset (leading consonants)
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].type === 'vowel') {
      nucleusIdx = i;
      nucleus = tokens[i].char;
      nucleusType = VOWELS_SIMPLE.has(nucleus) ? 'simple' : 'complex';
      onsetSize = i;
      break;
    }
  }

  // If no nucleus found, treat entire unit as consonants or unknown
  if (nucleusIdx === -1) {
    return {
      unit,
      difficulty: 7,
      difficultyKey: 'COMPLEX',
      difficultyLabel: 'Advanced (clusters, complex coda)',
      structure: 'C'.repeat(tokens.length),
      onsetSize: tokens.length,
      nucleus: '',
      nucleusType: null,
      codaSize: 0,
      isOpenSyllable: false,
      isSimpleCV: false
    };
  }

  // Find coda (trailing consonants after nucleus)
  codaSize = tokens.length - nucleusIdx - 1;

  // Determine difficulty based on feature signature
  let difficulty = 7;
  let difficultyKey = 'COMPLEX';

  if (codaSize === 0) {
    // Open syllable (no coda)
    if (onsetSize === 0 && nucleusType === 'simple') {
      difficulty = 1;
      difficultyKey = 'V';
    } else if (onsetSize === 1 && nucleusType === 'simple') {
      difficulty = 2;
      difficultyKey = 'CV';
    } else if ((onsetSize === 0 || onsetSize === 1) && nucleusType === 'complex') {
      difficulty = 3;
      difficultyKey = 'CV_COMPLEX';
    } else if (onsetSize >= 2) {
      difficulty = 6;
      difficultyKey = 'CCV';
    }
  } else {
    // Closed syllable (has coda)
    if (onsetSize === 0 && codaSize === 1 && nucleusType === 'simple') {
      difficulty = 4;
      difficultyKey = 'VC';
    } else if (onsetSize === 1 && codaSize === 1 && nucleusType === 'simple') {
      difficulty = 5;
      difficultyKey = 'CVC';
    } else {
      difficulty = 7;
      difficultyKey = 'COMPLEX';
    }
  }

  // Build structure string (C/V notation)
  const structure = [
    'C'.repeat(onsetSize),
    'V',
    'C'.repeat(codaSize)
  ].join('');

  const isOpenSyllable = codaSize === 0;
  const isSimpleCV = onsetSize === 1 && nucleusType === 'simple' && codaSize === 0;

  const diffLevel = DIFFICULTY_LEVELS.find(d => d.key === difficultyKey) || DIFFICULTY_LEVELS[6];

  return {
    unit,
    difficulty: diffLevel.level,
    difficultyKey,
    difficultyLabel: diffLevel.label,
    structure,
    onsetSize,
    nucleus,
    nucleusType,
    codaSize,
    isOpenSyllable,
    isSimpleCV
  };
}

/**
 * Analyze a full Pokémon name: split into syllables, then classify each.
 *
 * @param {string} name Raw Pokémon name
 * @returns {Array<Object>} array of classification objects
 */
export function analyzeName(name) {
  const syllables = splitPhonemes(name);
  return syllables.map(syl => classifyUnit(syl));
}
