import { LEVEL1_POOL, syllablesAtLevel } from './level.js';

/** Number of answer tiles shown to the child. */
export const CHOICE_COUNT = 4;

/** Difficulty level implemented by the MVP. */
const SUPPORTED_LEVEL = 1;

function pick(items, rng) {
  const index = Math.min(Math.floor(rng() * items.length), items.length - 1);
  return items[index];
}

function shuffle(items, rng) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function buildChoices(target, rng) {
  if (!LEVEL1_POOL.includes(target)) {
    throw new Error(`target "${target}" is not part of the level-1 pool`);
  }

  const distractors = shuffle(
    LEVEL1_POOL.filter((unit) => unit !== target),
    rng,
  ).slice(0, CHOICE_COUNT - 1);

  return shuffle([target, ...distractors], rng);
}

/**
 * Build one round for a Pokémon: hide one syllable of the current level and
 * offer `CHOICE_COUNT` level-1 tiles, the target plus distinct distractors.
 *
 * `rng` is injected (defaults to `Math.random`) so selections are reproducible
 * in tests. Only level 1 (V syllables) is supported by the MVP; later phases
 * will supply level-specific answer pools.
 */
export function buildRound(entry, level, rng = Math.random) {
  if (level !== SUPPORTED_LEVEL) {
    throw new RangeError(`buildRound only supports level ${SUPPORTED_LEVEL}`);
  }

  const candidates = syllablesAtLevel(entry, level);
  if (candidates.length === 0) {
    throw new Error(`${entry.name} has no syllable at level ${level}`);
  }

  const target = pick(candidates, rng);
  const targetIndex = entry.syllables.indexOf(target);

  return {
    entry,
    level,
    target,
    targetIndex,
    prompt: entry.syllables.map((unit, index) => ({
      unit,
      hidden: index === targetIndex,
    })),
    choices: buildChoices(target, rng),
  };
}
