'use client';

// Sounds are synthesized with the Web Audio API instead of shipping audio
// files — keeps the bundle tiny and avoids sourcing/licensing sound assets.

const MUTE_KEY = 'whichstar-muted';

let audioCtx: AudioContext | null = null;
let ambientLoop: { stop: () => void } | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

export function isMuted(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(MUTE_KEY) === 'true';
}

export function setMuted(muted: boolean) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(MUTE_KEY, String(muted));
  if (muted) stopCalculatingLoop();
}

function tone(
  ctx: AudioContext,
  { freq, duration, type = 'sine', peak = 0.15, delay = 0 }: {
    freq: number;
    duration: number;
    type?: OscillatorType;
    peak?: number;
    delay?: number;
  }
) {
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

const oneShots: Record<'tap' | 'swoosh' | 'chime', (ctx: AudioContext) => void> = {
  tap: (ctx) => tone(ctx, { freq: 1100, duration: 0.05, peak: 0.1 }),
  swoosh: (ctx) => {
    const start = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(820, start);
    osc.frequency.exponentialRampToValueAtTime(240, start + 0.35);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.09, start + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.35);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.4);
  },
  chime: (ctx) => {
    // Short major-ish arpeggio (E5, G#5, B5) for a "magical reveal" feel.
    [659.25, 830.61, 987.77].forEach((freq, i) =>
      tone(ctx, { freq, duration: 0.7, peak: 0.09, delay: i * 0.13 })
    );
  },
};

export function playSound(key: keyof typeof oneShots) {
  if (isMuted()) return;
  const ctx = getContext();
  if (!ctx) return;
  oneShots[key](ctx);
}

export function startCalculatingLoop() {
  if (isMuted() || ambientLoop) return;
  const ctx = getContext();
  if (!ctx) return;

  // Two slow detuned tones (root + fifth) with an LFO breathing the volume —
  // a soft cosmic hum rather than a looping sample.
  const root = ctx.createOscillator();
  const fifth = ctx.createOscillator();
  const gain = ctx.createGain();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();

  root.type = 'sine';
  fifth.type = 'sine';
  root.frequency.value = 110;
  fifth.frequency.value = 110 * 1.5;

  lfo.frequency.value = 0.35;
  lfoGain.gain.value = 0.025;
  gain.gain.value = 0.045;

  lfo.connect(lfoGain).connect(gain.gain);
  root.connect(gain);
  fifth.connect(gain);
  gain.connect(ctx.destination);

  root.start();
  fifth.start();
  lfo.start();

  ambientLoop = {
    stop: () => {
      root.stop();
      fifth.stop();
      lfo.stop();
    },
  };
}

export function stopCalculatingLoop() {
  ambientLoop?.stop();
  ambientLoop = null;
}
