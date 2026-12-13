import { test } from 'node:test';
import assert from 'node:assert';
import { GEN1_CORPUS } from '../src/data/gen1.js';
import { spriteUrls } from '../src/services/sprite.js';

const POKESPRITE = 'https://raw.githubusercontent.com/msikma/pokesprite/master/pokemon-gen8/regular';
const POKEAPI = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';

test('spriteUrls returns pokesprite then PokeAPI', () => {
  assert.deepStrictEqual(spriteUrls({ dexId: 95, slug: 'onix' }), [
    `${POKESPRITE}/onix.png`,
    `${POKEAPI}/95.png`,
  ]);
});

test('spriteUrls works with a corpus entry', () => {
  const onix = GEN1_CORPUS.find((entry) => entry.name === 'Onix');
  assert.deepStrictEqual(spriteUrls(onix), [
    `${POKESPRITE}/onix.png`,
    `${POKEAPI}/95.png`,
  ]);
});

test('spriteUrls skips missing or invalid fields', () => {
  assert.deepStrictEqual(spriteUrls({ dexId: 133 }), [`${POKEAPI}/133.png`]);
  assert.deepStrictEqual(spriteUrls({ slug: 'eevee' }), [`${POKESPRITE}/eevee.png`]);
  assert.deepStrictEqual(spriteUrls({}), []);
  assert.deepStrictEqual(spriteUrls(), []);
  assert.deepStrictEqual(spriteUrls({ dexId: 0, slug: '' }), []);
});
