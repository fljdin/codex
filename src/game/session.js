import { eligiblePokemon } from './level.js';
import { buildRound } from './round.js';

/** Number of rounds in a default session. */
export const SESSION_SIZE = 5;

function pickDistinct(items, count, rng) {
  const pool = [...items];
  const picked = [];

  while (picked.length < count && pool.length > 0) {
    const index = Math.min(Math.floor(rng() * pool.length), pool.length - 1);
    picked.push(pool.splice(index, 1)[0]);
  }

  return picked;
}

/**
 * Build a session of `size` distinct rounds for the given level.
 *
 * Pokémon are drawn without repetition from the eligible corpus, then each
 * round hides one matching syllable. `rng` is injected for reproducible tests.
 */
export function buildSession(corpus, { level = 1, size = SESSION_SIZE, rng = Math.random } = {}) {
  const eligible = eligiblePokemon(corpus, level);
  if (eligible.length < size) {
    throw new RangeError(
      `not enough level-${level} Pokémon (${eligible.length}) for a session of ${size}`,
    );
  }

  return pickDistinct(eligible, size, rng).map((entry) => buildRound(entry, level, rng));
}
