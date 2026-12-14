/** Ascending chime played on a correct answer. */
export const SUCCESS_FREQUENCIES = [523.25, 659.25, 783.99, 1046.5];

/** Gentle descending third played on a wrong answer (E5 → C5). */
export const NUDGE_FREQUENCIES = [659.25, 523.25];

const SUCCESS_OPTIONS = {
  type: 'sine',
  duration: 0.12,
  gap: 0.1,
  peak: 0.2,
  attack: 0.01,
};

const NUDGE_OPTIONS = {
  type: 'triangle',
  duration: 0.15,
  gap: 0.15,
  peak: 0.18,
  attack: 0.02,
};

const SILENT = Object.freeze({
  async playSuccess() {},
  async playNudge() {},
  unlock() {},
});

/**
 * Create a tiny Web Audio player.
 *
 * The `AudioContext` is created lazily on the first sound, then resumed
 * *before* scheduling notes: a suspended context (typical first interaction,
 * notably on iOS) would otherwise drop the notes. `unlock()` warms the context
 * on the first user gesture. Inject `AudioContextCtor` in tests; pass `null` to
 * force a silent player, which is also the fallback without Web Audio support.
 */
export function createAudio({
  AudioContextCtor = globalThis.AudioContext ?? globalThis.webkitAudioContext,
} = {}) {
  if (!AudioContextCtor) {
    return SILENT;
  }

  let context = null;

  function ensureContext() {
    if (context && context.state === 'closed') {
      context = null;
    }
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

  function scheduleNotes(ctx, frequencies, { duration, gap, type, peak, attack }) {
    const start = ctx.currentTime;

    frequencies.forEach((frequency, index) => {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      const at = start + index * gap;

      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, at);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(peak, at + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);

      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(at);
      oscillator.stop(at + duration);
    });
  }

  async function play(frequencies, options) {
    const ctx = ensureContext();
    if (!ctx) {
      return;
    }

    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      try {
        await ctx.resume();
      } catch {
        return;
      }
    }

    try {
      scheduleNotes(ctx, frequencies, options);
    } catch {
      // Ignore scheduling errors (e.g. context closed concurrently).
    }
  }

  function unlock() {
    const ctx = ensureContext();
    if (ctx && ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      try {
        Promise.resolve(ctx.resume()).catch(() => {});
      } catch {
        // Ignore unlock failures; the next play will retry.
      }
    }
  }

  return {
    playSuccess: () => play(SUCCESS_FREQUENCIES, SUCCESS_OPTIONS),
    playNudge: () => play(NUDGE_FREQUENCIES, NUDGE_OPTIONS),
    unlock,
  };
}
