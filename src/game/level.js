import { classifyUnit } from '../core/phonetics.js';

/**
 * Simple French vowels used as level-1 answer tiles.
 *
 * The corpus only provides A, É and O as standalone V syllables, so this wider
 * pool guarantees enough distinct distractors for every correct answer.
 */
export const LEVEL1_POOL = ['A', 'E', 'I', 'O', 'U', 'É'];

/**
 * Return the syllables of an entry that belong to the given difficulty level.
 *
 * Difficulty comes from the phonetics engine (1 = V, 2 = CV, …), so this stays
 * in sync with `classifyUnit` and the documented difficulty ladder.
 */
export function syllablesAtLevel(entry, level) {
  return entry.syllables.filter((unit) => classifyUnit(unit).difficulty === level);
}

/**
 * Keep the corpus entries that contain at least one syllable of `level`.
 *
 * A round hides one syllable of the current level, so a name is playable as
 * soon as it owns a single matching syllable (not necessarily all of them).
 */
export function eligiblePokemon(corpus, level) {
  return corpus.filter((entry) => syllablesAtLevel(entry, level).length > 0);
}
