import { test } from 'node:test';
import assert from 'node:assert';
import {
  splitPhonemes,
  classifyUnit,
  analyzeName,
  DIFFICULTY_LEVELS
} from '../src/core/phonetics.js';

test('splitPhonemes - Pikachu', () => {
  const result = splitPhonemes('Pikachu');
  assert.deepStrictEqual(result, ['PI', 'KA', 'CHU']);
});

test('splitPhonemes - Salamèche', () => {
  const result = splitPhonemes('Salamèche');
  // word-final silent E merged into the preceding syllable: MÈ + CHE → MÈCHE
  assert.deepStrictEqual(result, ['SA', 'LA', 'MÈCHE']);
});

test('splitPhonemes - Bulbizarre', () => {
  const result = splitPhonemes('Bulbizarre');
  // gap partition: L stays as BUL coda, B becomes BI onset; RR merge into ZARRE
  assert.deepStrictEqual(result, ['BUL', 'BI', 'ZARRE']);
});

test('splitPhonemes - Carapuce', () => {
  const result = splitPhonemes('Carapuce');
  assert.deepStrictEqual(result, ['CA', 'RA', 'PUCE']);
});

test('splitPhonemes - Abra (maximal onset)', () => {
  const result = splitPhonemes('Abra');
  assert.deepStrictEqual(result, ['A', 'BRA']);
});

test('splitPhonemes - Onix (denasalized before vowel)', () => {
  const result = splitPhonemes('Onix');
  assert.deepStrictEqual(result, ['O', 'NIX']);
});

test('splitPhonemes - OO / OEU nuclei and contextual Y', () => {
  assert.deepStrictEqual(splitPhonemes('Roucool'), ['ROU', 'COOL']);
  assert.deepStrictEqual(splitPhonemes('Noeunoeuf'), ['NOEU', 'NOEUF']);
  assert.deepStrictEqual(splitPhonemes('Kokiyas'), ['KO', 'KI', 'YAS']);
  assert.deepStrictEqual(splitPhonemes('Poissoroy'), ['POIS', 'SO', 'ROY']);
  assert.deepStrictEqual(splitPhonemes('Mewtwo'), ['MEW', 'TWO']);
});

test('splitPhonemes - Y stays a vowel when followed by a consonant', () => {
  assert.deepStrictEqual(splitPhonemes('Ponyta'), ['PO', 'NY', 'TA']);
  assert.deepStrictEqual(splitPhonemes('Tygnon'), ['TY', 'GNON']);
});

test('splitPhonemes - EE / IA / ION nuclei', () => {
  assert.deepStrictEqual(splitPhonemes('Nidoqueen'), ['NI', 'DO', 'QUEEN']);
  assert.deepStrictEqual(splitPhonemes('Papilusion'), ['PA', 'PI', 'LU', 'SION']);
  assert.deepStrictEqual(splitPhonemes('Léviator'), ['LÉ', 'VIA', 'TOR']);
  assert.deepStrictEqual(splitPhonemes('Piafabec'), ['PIA', 'FA', 'BEC']);
  assert.deepStrictEqual(splitPhonemes('Rafflesia'), ['RAF', 'FLE', 'SIA']);
  assert.deepStrictEqual(splitPhonemes('Miaouss'), ['MIA', 'OUSS']);
  assert.deepStrictEqual(splitPhonemes('Persian'), ['PER', 'SIAN']);
  assert.deepStrictEqual(splitPhonemes('Otaria'), ['O', 'TA', 'RIA']);
});

test('splitPhonemes - IO stays hiatus before TR / DR (no blanket IO digraph)', () => {
  assert.deepStrictEqual(splitPhonemes('Triopikeur'), ['TRI', 'O', 'PI', 'KEUR']);
  assert.deepStrictEqual(splitPhonemes('Dodrio'), ['DO', 'DRI', 'O']);
});

test('splitPhonemes - IER nucleus (silent final r)', () => {
  assert.deepStrictEqual(splitPhonemes('Chrysacier'), ['CHRY', 'SA', 'CIER']);
});

test('splitPhonemes - Gen-1 corpus', () => {
  const corpus = {
    Caninos: ['CA', 'NI', 'NOS'],
    Rondoudou: ['RON', 'DOU', 'DOU'],
    Magicarpe: ['MA', 'GI', 'CARPE'],
    Kabuto: ['KA', 'BU', 'TO'],
    Évoli: ['É', 'VO', 'LI']  // accents preserved
  };
  for (const [name, expected] of Object.entries(corpus)) {
    assert.deepStrictEqual(splitPhonemes(name), expected, name);
  }
});

test('splitPhonemes - coda after final E means E is not silent', () => {
  // Ronflex ends in X, so the E is retained (RON|FLEX, not RONFLEX)
  const result = splitPhonemes('Ronflex');
  assert.deepStrictEqual(result, ['RON', 'FLEX']);
});

test('splitPhonemes - multi-word name syllabifies per word', () => {
  // "M." has no vowel and is dropped; "Mime" → MIME
  assert.deepStrictEqual(splitPhonemes('M. Mime'), ['MIME']);
});

test('splitPhonemes - gender symbol is dropped', () => {
  assert.deepStrictEqual(splitPhonemes('Nidoran♀'), ['NI', 'DO', 'RAN']);
});

test('splitPhonemes - empty / invalid input', () => {
  assert.deepStrictEqual(splitPhonemes(''), []);
  assert.deepStrictEqual(splitPhonemes('   '), []);
  assert.deepStrictEqual(splitPhonemes('...'), []);
  assert.deepStrictEqual(splitPhonemes(null), []);
  assert.deepStrictEqual(splitPhonemes(undefined), []);
});

test('classifyUnit - single vowel', () => {
  const result = classifyUnit('A');
  assert.strictEqual(result.difficulty, 1);
  assert.strictEqual(result.difficultyKey, 'V');
  assert.strictEqual(result.nucleusType, 'simple');
  assert.strictEqual(result.onsetSize, 0);
  assert.strictEqual(result.codaSize, 0);
});

test('classifyUnit - CV open', () => {
  const result = classifyUnit('SA');
  assert.strictEqual(result.difficulty, 2);
  assert.strictEqual(result.difficultyKey, 'CV');
  assert.strictEqual(result.onsetSize, 1);
  assert.strictEqual(result.codaSize, 0);
});

test('classifyUnit - CV with consonant digraph', () => {
  const result = classifyUnit('CHU');
  assert.strictEqual(result.difficulty, 2);
  assert.strictEqual(result.difficultyKey, 'CV');
  assert.strictEqual(result.onsetSize, 1);
});

test('classifyUnit - vowel digraph (complex nucleus)', () => {
  const result = classifyUnit('EAU');
  assert.strictEqual(result.difficulty, 3);
  assert.strictEqual(result.difficultyKey, 'CV_COMPLEX');
  assert.strictEqual(result.nucleusType, 'complex');
});

test('classifyUnit - closed syllable (CVC)', () => {
  const result = classifyUnit('BUL');
  assert.strictEqual(result.difficulty, 5);
  assert.strictEqual(result.difficultyKey, 'CVC');
  assert.strictEqual(result.onsetSize, 1);
  assert.strictEqual(result.codaSize, 1);
});

test('classifyUnit - consonant cluster (CCV)', () => {
  const result = classifyUnit('TRA');
  assert.strictEqual(result.difficulty, 6);
  assert.strictEqual(result.difficultyKey, 'CCV');
  assert.strictEqual(result.onsetSize, 2);
  assert.strictEqual(result.codaSize, 0);
});

test('analyzeName - Pikachu', () => {
  const result = analyzeName('Pikachu');
  assert.strictEqual(result.length, 3);
  assert.strictEqual(result[0].unit, 'PI');
  assert.strictEqual(result[0].difficulty, 2);
  assert.strictEqual(result[1].unit, 'KA');
  assert.strictEqual(result[1].difficulty, 2);
  assert.strictEqual(result[2].unit, 'CHU');
  assert.strictEqual(result[2].difficulty, 2);
});

test('DIFFICULTY_LEVELS export', () => {
  assert.strictEqual(DIFFICULTY_LEVELS.length, 7);
  assert.strictEqual(DIFFICULTY_LEVELS[0].level, 1);
  assert.strictEqual(DIFFICULTY_LEVELS[0].key, 'V');
});
