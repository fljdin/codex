/** Ascending chime played on a correct answer. */
export const SUCCESS_FREQUENCIES = [523.25, 659.25, 783.99, 1046.5];

/** Gentle two-note nudge played on a wrong answer. */
export const NUDGE_FREQUENCIES = [330, 293.66];

const SILENT = Object.freeze({
  playSuccess() {},
  playNudge() {},
});

/**
 * Create a tiny Web Audio player.
 *
 * The `AudioContext` is created lazily on the first sound (browsers require a
 * user gesture) and reused afterwards. Inject `AudioContextCtor` in tests; pass
 * `null` to force a silent player, which is also the fallback when the platform
 * has no Web Audio support.
 */
export function createAudio({
  AudioContextCtor = globalThis.AudioContext ?? globalThis.webkitAudioContext,
} = {}) {
  if (!AudioContextCtor) {
    return SILENT;
  }

  let context = null;

  function ensureContext() {
    if (context) {
      return context;
    }
    try {
      context = new AudioContextCtor();
    } catch {
      context = null;
    }
    return context;
  }

  function play(frequencies, { duration = 0.12, gap = 0.1, type = 'sine' } = {}) {
    const ctx = ensureContext();
    if (!ctx) {
      return;
    }

    const start = ctx.currentTime;

    frequencies.forEach((frequency, index) => {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      const at = start + index * gap;

      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, at);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.2, at + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);

      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(at);
      oscillator.stop(at + duration);
    });

    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      ctx.resume();
    }
  }

  return {
    playSuccess: () => play(SUCCESS_FREQUENCIES),
    playNudge: () => play(NUDGE_FREQUENCIES),
  };
}
