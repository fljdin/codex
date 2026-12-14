import { test } from 'node:test';
import assert from 'node:assert';
import {
  NUDGE_FREQUENCIES,
  SUCCESS_FREQUENCIES,
  createAudio,
} from '../src/services/audio.js';

function createFakeAudioContext(
  log,
  { state = 'running', resume = () => Promise.resolve() } = {},
) {
  return class FakeAudioContext {
    constructor() {
      this.currentTime = 10;
      this.state = state;
      this.destination = {};
      log.push({ kind: 'context' });
    }

    createOscillator() {
      return {
        set type(value) {
          log.push({ kind: 'type', value });
        },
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
      return resume();
    }
  };
}

const frequenciesOf = (log) =>
  log.filter(({ kind }) => kind === 'frequency').map(({ value }) => value);

test('playSuccess schedules the four success notes', async () => {
  const log = [];
  const audio = createAudio({ AudioContextCtor: createFakeAudioContext(log) });

  await audio.playSuccess();

  assert.deepStrictEqual(frequenciesOf(log), SUCCESS_FREQUENCIES);
  assert.strictEqual(log.filter(({ kind }) => kind === 'context').length, 1);
});

test('playNudge schedules a gentle triangle descent', async () => {
  const log = [];
  const audio = createAudio({ AudioContextCtor: createFakeAudioContext(log) });

  await audio.playNudge();

  assert.deepStrictEqual(frequenciesOf(log), NUDGE_FREQUENCIES);
  assert.deepStrictEqual(
    log.filter(({ kind }) => kind === 'type').map(({ value }) => value),
    ['triangle', 'triangle'],
  );

  const ramps = log.filter(({ kind }) => kind === 'ramp');
  assert.strictEqual(ramps[0].value, 0.18);
  assert.strictEqual(ramps[1].value, 0.0001);
});

test('the audio context is created once and reused', async () => {
  const log = [];
  const audio = createAudio({ AudioContextCtor: createFakeAudioContext(log) });

  await audio.playSuccess();
  await audio.playNudge();

  assert.strictEqual(log.filter(({ kind }) => kind === 'context').length, 1);
});

test('a suspended context is resumed before scheduling notes', async () => {
  const log = [];
  let resolveResume;
  const resume = new Promise((resolve) => {
    resolveResume = resolve;
  });
  const audio = createAudio({
    AudioContextCtor: createFakeAudioContext(log, {
      state: 'suspended',
      resume: () => resume,
    }),
  });

  const playing = audio.playNudge();

  assert.strictEqual(log.filter(({ kind }) => kind === 'resume').length, 1);
  assert.strictEqual(frequenciesOf(log).length, 0, 'no note before resume');

  resolveResume();
  await playing;

  assert.deepStrictEqual(frequenciesOf(log), NUDGE_FREQUENCIES);
});

test('a running context is not resumed', async () => {
  const log = [];
  const audio = createAudio({ AudioContextCtor: createFakeAudioContext(log) });

  await audio.playNudge();

  assert.strictEqual(log.filter(({ kind }) => kind === 'resume').length, 0);
});

test('unlock warms the context without playing a note', () => {
  const log = [];
  const audio = createAudio({
    AudioContextCtor: createFakeAudioContext(log, { state: 'suspended' }),
  });

  audio.unlock();

  assert.strictEqual(log.filter(({ kind }) => kind === 'context').length, 1);
  assert.strictEqual(log.filter(({ kind }) => kind === 'resume').length, 1);
  assert.strictEqual(frequenciesOf(log).length, 0);
});

test('a failed resume stays silent without throwing', async () => {
  const log = [];
  const audio = createAudio({
    AudioContextCtor: createFakeAudioContext(log, {
      state: 'suspended',
      resume: () => Promise.reject(new Error('blocked')),
    }),
  });

  await assert.doesNotReject(() => audio.playNudge());
  assert.strictEqual(frequenciesOf(log).length, 0);
});

test('missing Web Audio support is a silent no-op', async () => {
  const audio = createAudio({ AudioContextCtor: null });

  await assert.doesNotReject(() => audio.playSuccess());
  await assert.doesNotReject(() => audio.playNudge());
  assert.doesNotThrow(() => audio.unlock());
});
