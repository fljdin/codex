import { test } from 'node:test';
import assert from 'node:assert';
import { normalizeName, tokenizeGraphemes } from '../src/core/graphemes.js';

test('normalizeName', () => {
  assert.strictEqual(normalizeName('Pikachu'), 'PIKACHU');
  assert.strictEqual(normalizeName('Salamèche'), 'SALAMÈCHE');
  assert.strictEqual(normalizeName(''), '');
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
