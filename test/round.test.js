import { test } from 'node:test';
import assert from 'node:assert';
import { classifyUnit } from '../src/core/phonetics.js';
import { GEN1_CORPUS } from '../src/data/gen1.js';
import { LEVEL1_POOL } from '../src/game/level.js';
import { CHOICE_COUNT, buildRound } from '../src/game/round.js';

const byName = (name) => GEN1_CORPUS.find((entry) => entry.name === name);

function seededRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

test('buildRound hides exactly one syllable, the level-1 target', () => {
  const aquali = byName('Aquali');
  const round = buildRound(aquali, 1, seededRng(1));

  assert.strictEqual(round.target, 'A');
  assert.strictEqual(round.targetIndex, 0);
  assert.deepStrictEqual(
    round.prompt.map(({ unit }) => unit),
    aquali.syllables,
  );
  assert.strictEqual(round.prompt.filter(({ hidden }) => hidden).length, 1);
  assert.strictEqual(round.prompt[round.targetIndex].hidden, true);
});

test('buildRound offers four distinct level-1 tiles including the target', () => {
  const round = buildRound(byName('Onix'), 1, seededRng(7));

  assert.strictEqual(round.target, 'O');
  assert.strictEqual(round.choices.length, CHOICE_COUNT);
  assert.strictEqual(new Set(round.choices).size, CHOICE_COUNT);
  assert.ok(round.choices.includes(round.target));

  for (const choice of round.choices) {
    assert.ok(LEVEL1_POOL.includes(choice), choice);
    assert.strictEqual(classifyUnit(choice).difficulty, 1, choice);
  }
});

test('buildRound picks among several V syllables deterministically', () => {
  const aeromite = byName('Aéromite');

  assert.strictEqual(buildRound(aeromite, 1, () => 0).target, 'A');
  assert.strictEqual(buildRound(aeromite, 1, () => 0.99).target, 'É');
});

test('buildRound rejects names without a level-1 syllable', () => {
  assert.throws(() => buildRound(byName('Pikachu'), 1, seededRng(1)));
});

test('buildRound rejects unsupported levels', () => {
  assert.throws(() => buildRound(byName('Aquali'), 2, seededRng(1)), RangeError);
});
