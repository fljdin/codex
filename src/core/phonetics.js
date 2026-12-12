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

import { VOWELS_SIMPLE, normalizeName, splitNameIntoWords, tokenizeGraphemes } from './graphemes.js';

export { normalizeName, splitNameIntoWords, tokenizeGraphemes } from './graphemes.js';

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

// Valid French onset clusters (consonant + liquid), as joined grapheme strings.
// Used by the maximal-onset rule. Extend as the corpus grows.
const VALID_ONSETS = new Set([
  'BR', 'BL', 'PR', 'PL', 'TR', 'DR', 'KR', 'CR', 'GR', 'GL',
  'FR', 'FL', 'VR', 'CL', 'CHR', 'TW'
]);

/**
 * Split a Pokémon name into syllabic units.
 *
 * Algorithm: locate vowel nuclei, then partition every inter-nucleus gap once.
 * The next onset takes the longest suffix that forms a valid French cluster
 * (maximal onset: A|BRA), otherwise a single consonant; the remainder becomes
 * the previous coda. This avoids double-counting consonants. A word-final `E`
 * is silent and merged into the preceding syllable (MÈ+CHE → MÈCHE,
 * ZAR+RE → ZARRE), and a nasal digraph followed by a vowel is denasalized in
 * the tokenizer (ONIX → O|NIX). A multi-word name is split into letter-words
 * that are syllabified independently (M. Mime → MIME).
 *
 * Heuristic approximation, not exact phonology. Known limitations:
 * - Only the word-final `E` is handled as silent; other silent letters
 *   (final consonants, internal schwa) are not modeled.
 * - Maximal onset relies on a small allow-list (`VALID_ONSETS`); uncommon
 *   clusters fall back to "all-but-last as coda".
 * - Double consonants are not unified as one grapheme, but the gap partition
 *   keeps them together (BULBIZARRE → BUL|BI|ZARRE).
 * Upgrade path: `SYLLABLE_OVERRIDES` per-name map, or a French hyphenation
 * library if the corpus grows beyond Gen-1.
 *
 * @param {string} name Raw Pokémon name
 * @returns {Array<string>} array of uppercase syllable units
 */
export function splitPhonemes(name) {
  return splitNameIntoWords(name).flatMap(splitWord);
}

/**
 * Syllabify a single normalized word.
 * @param {string} word Normalized uppercase word (letters + accents only)
 * @returns {Array<string>} syllable units for that word
 */
function splitWord(word) {
  const tokens = tokenizeGraphemes(word);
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
    const start = nuclei[g] + 1;
    const end = nuclei[g + 1];           // exclusive
    const count = end - start;
    if (count === 0) continue;

    // Maximal onset: prefer the longest valid cluster suffix (3 then 2 graphemes).
    let onsetSize = 1;
    if (count >= 3) {
      const three = tokens.slice(end - 3, end).map(t => t.char).join('');
      if (VALID_ONSETS.has(three)) onsetSize = 3;
    }
    if (onsetSize === 1 && count >= 2) {
      const two = tokens.slice(end - 2, end).map(t => t.char).join('');
      if (VALID_ONSETS.has(two)) onsetSize = 2;
    }

    rightOnset[g + 1] = onsetSize;
    leftCoda[g] = count - onsetSize;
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

  // Silent word-final `E`: merge it into the preceding syllable, but only when
  // `E` is truly final (no trailing consonant coda, e.g. Ronflex → RON|FLEX).
  const lastNucleus = tokens[nuclei[nuclei.length - 1]];
  const isFinalToken = nuclei[nuclei.length - 1] === tokens.length - 1;
  if (syllables.length > 1 && isFinalToken && lastNucleus.char === 'E') {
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
