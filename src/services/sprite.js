const POKESPRITE_BASE =
  'https://raw.githubusercontent.com/msikma/pokesprite/master/pokemon-gen8/regular';
const POKEAPI_BASE =
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';

/**
 * Build the ordered sprite URLs for a Pokémon.
 *
 * The pokesprite gen-8 artwork (keyed by `slug`) is preferred; the PokeAPI
 * sprite (keyed by `dexId`) is the fallback. Missing fields are skipped so the
 * UI can probe `urls` in order and stop at the first image that loads.
 */
export function spriteUrls({ dexId, slug } = {}) {
  const urls = [];

  if (typeof slug === 'string' && slug.length > 0) {
    urls.push(`${POKESPRITE_BASE}/${slug}.png`);
  }

  if (Number.isInteger(dexId) && dexId > 0) {
    urls.push(`${POKEAPI_BASE}/${dexId}.png`);
  }

  return urls;
}
