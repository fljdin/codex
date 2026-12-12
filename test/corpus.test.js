import { test } from 'node:test';
import assert from 'node:assert';
import { splitPhonemes } from '../src/core/phonetics.js';
import { GEN1_CORPUS } from '../src/data/gen1.js';

test('Gen-1 corpus covers all 151 Pokémon', () => {
  assert.strictEqual(GEN1_CORPUS.length, 151);
});

// One subtest per Pokémon, so `npm test` lists every decomposition for review.
// Refine an entry by editing its `syllables` in src/data/gen1.js.
for (const { name, syllables } of GEN1_CORPUS) {
  test(`splitPhonemes - ${name}`, () => {
    assert.ok(syllables.length > 0, `${name} has no syllables`);
    assert.deepStrictEqual(splitPhonemes(name), syllables);
  });
}
