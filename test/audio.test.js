import { test } from 'node:test';
import assert from 'node:assert';
import {
  NUDGE_FREQUENCIES,
  SUCCESS_FREQUENCIES,
  createAudio,
} from '../src/services/audio.js';

function createFakeAudioContext(log) {
  return class FakeAudioContext {
    constructor() {
      this.currentTime = 10;
      this.state = 'running';
      this.destination = {};
      log.push({ kind: 'context' });
    }

    createOscillator() {
      return {
        type: 'sine',
        frequency: {
          setValueAtTime(value, time) {
            log.push({ kind: 'frequency', value, time });
          },
        },
        connect() {},
        start(time) {
          log.push({ kind: 'start', time });
        },
        stop(time) {
          log.push({ kind: 'stop', time });
        },
      };
    }

    createGain() {
      return {
        gain: {
          setValueAtTime(value, time) {
            log.push({ kind: 'gain', value, time });
          },
          exponentialRampToValueAtTime(value, time) {
            log.push({ kind: 'ramp', value, time });
          },
        },
        connect() {},
      };
    }

    resume() {
      log.push({ kind: 'resume' });
    }
  };
}

const frequenciesOf = (log) =>
  log.filter(({ kind }) => kind === 'frequency').map(({ value }) => value);

test('playSuccess schedules the four success notes', () => {
  const log = [];
  const audio = createAudio({ AudioContextCtor: createFakeAudioContext(log) });

  audio.playSuccess();

  assert.deepStrictEqual(frequenciesOf(log), SUCCESS_FREQUENCIES);
  assert.strictEqual(log.filter(({ kind }) => kind === 'context').length, 1);
});

test('playNudge schedules the two nudge notes', () => {
  const log = [];
  const audio = createAudio({ AudioContextCtor: createFakeAudioContext(log) });

  audio.playNudge();

  assert.deepStrictEqual(frequenciesOf(log), NUDGE_FREQUENCIES);
});

test('the audio context is created once and reused', () => {
  const log = [];
  const audio = createAudio({ AudioContextCtor: createFakeAudioContext(log) });

  audio.playSuccess();
  audio.playNudge();

  assert.strictEqual(log.filter(({ kind }) => kind === 'context').length, 1);
});

test('missing Web Audio support is a silent no-op', () => {
  const audio = createAudio({ AudioContextCtor: null });
  assert.doesNotThrow(() => audio.playSuccess());
  assert.doesNotThrow(() => audio.playNudge());
});
