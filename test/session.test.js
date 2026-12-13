import { test } from 'node:test';
import assert from 'node:assert';
import { classifyUnit } from '../src/core/phonetics.js';
import { GEN1_CORPUS } from '../src/data/gen1.js';
import { SESSION_SIZE, buildSession } from '../src/game/session.js';

function seededRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

test('buildSession builds SESSION_SIZE distinct level-1 rounds', () => {
  const session = buildSession(GEN1_CORPUS, { rng: seededRng(42) });

  assert.strictEqual(session.length, SESSION_SIZE);
  assert.strictEqual(
    new Set(session.map(({ entry }) => entry.name)).size,
    session.length,
  );
  for (const round of session) {
    assert.strictEqual(round.level, 1);
    assert.strictEqual(classifyUnit(round.target).difficulty, 1);
  }
});

test('buildSession honours a custom size', () => {
  const session = buildSession(GEN1_CORPUS, { size: 3, rng: seededRng(3) });
  assert.strictEqual(session.length, 3);
  assert.strictEqual(new Set(session.map(({ entry }) => entry.name)).size, 3);
});

test('buildSession is deterministic for a given rng', () => {
  const names = (seed) =>
    buildSession(GEN1_CORPUS, { rng: seededRng(seed) }).map(
      ({ entry, target }) => `${entry.name}:${target}`,
    );

  assert.deepStrictEqual(names(42), names(42));
  assert.notDeepStrictEqual(names(42), names(43));
});

test('buildSession rejects sizes larger than the eligible pool', () => {
  assert.throws(() => buildSession(GEN1_CORPUS, { size: 17, rng: seededRng(1) }), RangeError);
});
