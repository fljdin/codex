import { test } from 'node:test';
import assert from 'node:assert';
import { GEN1_CORPUS } from '../src/data/gen1.js';
import { buildRound } from '../src/game/round.js';
import { STATUS, createRoundState, choose, isSolved } from '../src/game/state.js';

const byName = (name) => GEN1_CORPUS.find((entry) => entry.name === name);

function buildOnixRound() {
  let state = 7 >>> 0;
  const rng = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
  return buildRound(byName('Onix'), 1, rng);
}

test('createRoundState starts idle with no attempt', () => {
  const round = buildOnixRound();
  const state = createRoundState(round);

  assert.strictEqual(state.status, STATUS.IDLE);
  assert.strictEqual(state.attempts, 0);
  assert.strictEqual(state.selected, null);
  assert.strictEqual(state.target, round.target);
});

test('choose marks a correct answer and locks the round', () => {
  const round = buildOnixRound();
  const solved = choose(createRoundState(round), round.target);

  assert.strictEqual(solved.status, STATUS.CORRECT);
  assert.strictEqual(solved.attempts, 1);
  assert.strictEqual(solved.selected, round.target);
  assert.strictEqual(isSolved(solved), true);

  const distractor = round.choices.find((choice) => choice !== round.target);
  assert.strictEqual(choose(solved, distractor), solved);
});

test('a wrong answer allows a retry that then succeeds', () => {
  const round = buildOnixRound();
  const initial = createRoundState(round);
  const distractor = round.choices.find((choice) => choice !== round.target);

  const wrong = choose(initial, distractor);
  assert.strictEqual(wrong.status, STATUS.WRONG);
  assert.strictEqual(wrong.attempts, 1);
  assert.strictEqual(isSolved(wrong), false);
  assert.strictEqual(initial.status, STATUS.IDLE, 'state is immutable');

  const solved = choose(wrong, round.target);
  assert.strictEqual(solved.status, STATUS.CORRECT);
  assert.strictEqual(solved.attempts, 2);
});
