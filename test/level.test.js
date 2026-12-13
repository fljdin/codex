import { test } from 'node:test';
import assert from 'node:assert';
import { classifyUnit } from '../src/core/phonetics.js';
import { GEN1_CORPUS } from '../src/data/gen1.js';
import { LEVEL1_POOL, syllablesAtLevel, eligiblePokemon } from '../src/game/level.js';

test('LEVEL1_POOL only contains simple vowels (difficulty 1)', () => {
  for (const unit of LEVEL1_POOL) {
    assert.strictEqual(classifyUnit(unit).difficulty, 1, unit);
  }
  assert.deepStrictEqual(LEVEL1_POOL, ['A', 'E', 'I', 'O', 'U', 'É']);
});

test('syllablesAtLevel keeps only the requested difficulty', () => {
  const aeromite = GEN1_CORPUS.find((entry) => entry.name === 'Aéromite');
  assert.deepStrictEqual(syllablesAtLevel(aeromite, 1), ['A', 'É']);

  const pikachu = GEN1_CORPUS.find((entry) => entry.name === 'Pikachu');
  assert.deepStrictEqual(syllablesAtLevel(pikachu, 2), ['PI', 'KA', 'CHU']);
  assert.deepStrictEqual(syllablesAtLevel(pikachu, 1), []);
});

test('eligiblePokemon(level 1) keeps names with a V syllable', () => {
  const names = eligiblePokemon(GEN1_CORPUS, 1).map((entry) => entry.name);

  assert.strictEqual(names.length, 16);
  for (const name of ['Aquali', 'Évoli', 'Triopikeur', 'Onix']) {
    assert.ok(names.includes(name), name);
  }
  assert.ok(!names.includes('Pikachu'));
});
