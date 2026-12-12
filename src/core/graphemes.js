/**
 * Grapheme layer — French orthography primitives.
 *
 * Pure functions and character sets used to normalize Pokémon names and
 * tokenize them into grapheme units (digraphs counted as one unit).
 *
 * No DOM, no dependencies. Node ≥18.
 */

// vowel sets (including accented forms).
// NOTE: `Y` is intentionally excluded here — its vowel/consonant role is
// context-sensitive and resolved in tokenizeGraphemes (see below).
export const VOWELS_SIMPLE = new Set([
  'A', 'E', 'I', 'O', 'U',
  'É', 'È', 'Ê', 'Ë',
  'À', 'Â', 'Ä',
  'Î', 'Ï',
  'Ô', 'Ö',
  'Ù', 'Û', 'Ü',
  'Ÿ'
]);

// vowel digraphs / trigraphs: EAU, OU, OI, AI, etc. (each = one nucleus)
export const VOWEL_DIGRAPHS = new Set([
  'EAU', 'OEU', 'ION', 'IER', 'OI', 'OU', 'AI', 'EI', 'AU', 'EU', 'OE', 'OO', 'EE', 'IA',
  'ON', 'AN', 'EN', 'IN', 'UN', 'ÎN'  // nasal vowels
]);

// nasal vowel digraphs (subset of VOWEL_DIGRAPHS) — context-sensitive
export const NASAL_DIGRAPHS = new Set([
  'ON', 'AN', 'EN', 'IN', 'UN', 'ÎN'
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
 * Split a possibly multi-word name into normalized, non-empty letter words.
 * Non-letter separators (spaces, punctuation, gender symbols) delimit words,
 * so "M. Mime" → ["M", "MIME"] and "Nidoran♀" → ["NIDORAN"].
 * @param {string} name
 * @returns {string[]} normalized uppercase words
 */
export function splitNameIntoWords(name) {
  if (!name || typeof name !== 'string') return [];
  return name
    .split(/[^A-Za-zÀ-ÖØ-öø-ÿ]+/u)  // split on non-letters (keeps accents)
    .map(normalizeName)
    .filter(Boolean);
}

/**
 * Tokenize a name into grapheme units, respecting digraphs.
 * Uses longest-match for digraphs (3-letter, then 2-letter, then 1-letter).
 *
 * A nasal digraph (ON/AN/EN/IN/UN) immediately followed by a vowel is not
 * nasal (denasalized at the morpheme boundary), so it is split into a simple
 * vowel + consonant: "ONIX" → O·N·I·X (so it syllabifies as O|NIX).
 *
 * @param {string} unit Normalized unit string
 * @returns {Array<{char: string, type: 'vowel'|'cons'}>} array of grapheme objects
 */
export function tokenizeGraphemes(unit) {
  const tokens = [];
  let i = 0;

  const startsVowel = (pos) => {
    const ch = unit[pos];
    if (!ch) return false;
    if (ch === 'Y') return true;  // Y can act as a vowel nucleus (for lookahead)
    if (VOWELS_SIMPLE.has(ch)) return true;
    return VOWEL_DIGRAPHS.has(unit.substring(pos, pos + 2))
      || VOWEL_DIGRAPHS.has(unit.substring(pos, pos + 3));
  };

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
        if (NASAL_DIGRAPHS.has(two) && startsVowel(i + 2)) {
          // denasalized before a vowel: emit vowel + consonant
          tokens.push({ char: two[0], type: 'vowel' });
          tokens.push({ char: two[1], type: 'cons' });
        } else {
          tokens.push({ char: two, type: 'vowel' });
        }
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
    if (ch === 'Y') {
      // Contextual `Y`:
      // - before a vowel → consonant onset   (KOKIYAS → KI·YAS)
      // - word-final after a vowel → consonant coda (POISSOROY → ROY)
      // - elsewhere → vowel nucleus           (TYGNON → TY·GNON)
      const next = unit[i + 1];
      const prev = unit[i - 1];
      const asConsonant =
        (next !== undefined && startsVowel(i + 1)) ||
        (next === undefined && prev !== undefined && VOWELS_SIMPLE.has(prev));
      tokens.push({ char: 'Y', type: asConsonant ? 'cons' : 'vowel' });
    } else if (VOWELS_SIMPLE.has(ch)) {
      tokens.push({ char: ch, type: 'vowel' });
    } else if (CONSONANTS.has(ch)) {
      tokens.push({ char: ch, type: 'cons' });
    }
    // else: unknown character, skip (should not occur after normalizeName)
    i += 1;
  }

  return tokens;
}
