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

test('Gen-1 corpus is in National Pokédex order (dexId)', () => {
  GEN1_CORPUS.forEach(({ name, dexId }, index) => {
    assert.strictEqual(dexId, index + 1, `${name} dexId`);
  });
});

test('Gen-1 corpus slugs are valid and unique', () => {
  const slugs = GEN1_CORPUS.map(({ slug }) => slug);
  for (const { name, slug } of GEN1_CORPUS) {
    assert.match(slug, /^[a-z0-9-]+$/, `${name} slug`);
  }
  assert.strictEqual(new Set(slugs).size, GEN1_CORPUS.length);
});

test('Gen-1 corpus keeps pokesprite spellings for special names', () => {
  const byName = Object.fromEntries(GEN1_CORPUS.map(({ name, slug }) => [name, slug]));
  assert.strictEqual(byName['Nidoran♀'], 'nidoran-f');
  assert.strictEqual(byName['Nidoran♂'], 'nidoran-m');
  assert.strictEqual(byName['M. Mime'], 'mr-mime');
  assert.strictEqual(byName['Canarticho'], 'farfetchd');
});
