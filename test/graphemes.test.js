import { test } from 'node:test';
import assert from 'node:assert';
import { normalizeName, splitNameIntoWords, tokenizeGraphemes } from '../src/core/graphemes.js';

test('normalizeName', () => {
  assert.strictEqual(normalizeName('Pikachu'), 'PIKACHU');
  assert.strictEqual(normalizeName('Salamèche'), 'SALAMÈCHE');
  assert.strictEqual(normalizeName(''), '');
});

test('splitNameIntoWords', () => {
  assert.deepStrictEqual(splitNameIntoWords('M. Mime'), ['M', 'MIME']);
  assert.deepStrictEqual(splitNameIntoWords('Nidoran♀'), ['NIDORAN']);
  assert.deepStrictEqual(splitNameIntoWords('Pikachu'), ['PIKACHU']);
  assert.deepStrictEqual(splitNameIntoWords('  ...  '), []);
  assert.deepStrictEqual(splitNameIntoWords(null), []);
});

test('tokenizeGraphemes', () => {
  const tokens = tokenizeGraphemes('SA');
  assert.strictEqual(tokens.length, 2);
  assert.strictEqual(tokens[0].char, 'S');
  assert.strictEqual(tokens[0].type, 'cons');
  assert.strictEqual(tokens[1].char, 'A');
  assert.strictEqual(tokens[1].type, 'vowel');
});

test('tokenizeGraphemes with consonant digraph', () => {
  const tokens = tokenizeGraphemes('CHU');
  assert.strictEqual(tokens.length, 2);
  assert.strictEqual(tokens[0].char, 'CH');
  assert.strictEqual(tokens[0].type, 'cons');
  assert.strictEqual(tokens[1].char, 'U');
  assert.strictEqual(tokens[1].type, 'vowel');
});

test('tokenizeGraphemes with vowel digraph', () => {
  const tokens = tokenizeGraphemes('EAU');
  assert.strictEqual(tokens.length, 1);
  assert.strictEqual(tokens[0].char, 'EAU');
  assert.strictEqual(tokens[0].type, 'vowel');
});

test('tokenizeGraphemes - contextual Y (consonant vs vowel)', () => {
  const yas = tokenizeGraphemes('YAS');
  assert.strictEqual(yas[0].char, 'Y');
  assert.strictEqual(yas[0].type, 'cons');  // before a vowel

  const ygnon = tokenizeGraphemes('TYGNON');
  const y = ygnon.find((t) => t.char === 'Y');
  assert.strictEqual(y.type, 'vowel');      // before a consonant
});
