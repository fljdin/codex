/**
 * Grapheme layer — French orthography primitives.
 *
 * Pure functions and character sets used to normalize Pokémon names and
 * tokenize them into grapheme units (digraphs counted as one unit).
 *
 * No DOM, no dependencies. Node ≥18.
 */

// vowel sets (including accented forms)
export const VOWELS_SIMPLE = new Set([
  'A', 'E', 'I', 'O', 'U', 'Y',
  'É', 'È', 'Ê', 'Ë',
  'À', 'Â', 'Ä',
  'Î', 'Ï',
  'Ô', 'Ö',
  'Ù', 'Û', 'Ü',
  'Ÿ'
]);

// vowel digraphs: EAU, OU, OI, AI, etc. (each = one nucleus)
export const VOWEL_DIGRAPHS = new Set([
  'EAU', 'OI', 'OU', 'AI', 'EI', 'AU', 'EU', 'OE',
  'ON', 'AN', 'EN', 'IN', 'UN', 'ÎN'  // nasal vowels
]);

// consonants
export const CONSONANTS = new Set([
  'B', 'C', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M',
  'N', 'P', 'Q', 'R', 'S', 'T', 'V', 'W', 'X', 'Z', 'Ç'
]);

// consonant digraphs (each = one consonant grapheme for structure purposes)
export const CONSONANT_DIGRAPHS = new Set([
  'CH', 'PH', 'GN', 'QU', 'TH', 'WH'
]);

/**
 * Normalize a Pokémon name: uppercase, retain accents, strip non-letter chars except accents.
 * @param {string} name
 * @returns {string} normalized uppercase name
 */
export function normalizeName(name) {
  if (!name || typeof name !== 'string') return '';
  return name
    .toUpperCase()
    .replace(/[^A-ZÀÂÄÉÈÊËÎÏÔÖÙÛÜŒÆÇ]/g, '');  // keep only letters + accents
}

/**
 * Tokenize a name into grapheme units, respecting digraphs.
 * Uses longest-match for digraphs (3-letter, then 2-letter, then 1-letter).
 *
 * @param {string} unit Normalized unit string
 * @returns {Array<{char: string, type: 'vowel'|'cons'}>} array of grapheme objects
 */
export function tokenizeGraphemes(unit) {
  const tokens = [];
  let i = 0;

  while (i < unit.length) {
    // Try 3-letter digraph
    if (i + 3 <= unit.length) {
      const three = unit.substring(i, i + 3);
      if (VOWEL_DIGRAPHS.has(three)) {
        tokens.push({ char: three, type: 'vowel' });
        i += 3;
        continue;
      }
    }

    // Try 2-letter digraph
    if (i + 2 <= unit.length) {
      const two = unit.substring(i, i + 2);
      if (VOWEL_DIGRAPHS.has(two)) {
        tokens.push({ char: two, type: 'vowel' });
        i += 2;
        continue;
      }
      if (CONSONANT_DIGRAPHS.has(two)) {
        tokens.push({ char: two, type: 'cons' });
        i += 2;
        continue;
      }
    }

    // Single character
    const ch = unit[i];
    if (VOWELS_SIMPLE.has(ch)) {
      tokens.push({ char: ch, type: 'vowel' });
    } else if (CONSONANTS.has(ch)) {
      tokens.push({ char: ch, type: 'cons' });
    }
    // else: unknown character, skip (should not occur after normalizeName)
    i += 1;
  }

  return tokens;
}
