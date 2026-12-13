/** Round status values. */
export const STATUS = {
  IDLE: 'idle',
  WRONG: 'wrong',
  CORRECT: 'correct',
};

/**
 * Create the initial state for a round.
 *
 * The target is captured once so `choose` stays a pure `(state, tile)` update;
 * `attempts` counts every tap, including retries after a wrong answer.
 */
export function createRoundState(round) {
  return {
    target: round.target,
    status: STATUS.IDLE,
    attempts: 0,
    selected: null,
  };
}

/**
 * Apply a tile choice. A wrong answer keeps the round open so the child can
 * retry; a correct answer locks the round against further taps.
 */
export function choose(state, tile) {
  if (state.status === STATUS.CORRECT) {
    return state;
  }

  return {
    ...state,
    status: tile === state.target ? STATUS.CORRECT : STATUS.WRONG,
    attempts: state.attempts + 1,
    selected: tile,
  };
}

export function isSolved(state) {
  return state.status === STATUS.CORRECT;
}
