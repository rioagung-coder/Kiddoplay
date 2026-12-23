// Client-side Web Audio API engine for Rhythm & Music Lab
// Zero API cost, zero delay, mobile/Safari iOS safe AudioContext handling.

let sharedAudioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

function getAudioContextClass(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

/**
 * Lazily initializes and resumes the browser AudioContext on first user interaction
 * so mobile browsers and Safari iOS never block playback.
 */
export function ensureMusicAudioContext(): AudioContext | null {
  const AudioCtx = getAudioContextClass();
  if (!AudioCtx) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }

  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {
      // Ignore if called outside a gesture; next user tap will resume cleanly.
    });
  }

  return sharedAudioCtx;
}

function getSoftNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.14);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    // Soft tapered white noise for gentle hand-clap / shaker resonance
    const env = Math.pow(1 - i / length, 1.8);
    channel[i] = (Math.random() * 2 - 1) * env;
  }
  noiseBuffer = buffer;
  return buffer;
}

/**
 * Plays a warm, low-stimulation wooden marimba / bell tone using Web Audio API.
 * Uses a smooth sine fundamental + subtle wooden triangle overtone with soft attack & decay.
 */
export function playMarimbaNote(freqHz: number, durationSec = 0.9): void {
  const ctx = ensureMusicAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Master gentle lowpass to keep high frequencies velvety and toddler-safe
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(2800, freqHz * 4.5), now);
  filter.Q.setValueAtTime(0.8, now);

  // Fundamental warm sine tone
  const fundamentalOsc = ctx.createOscillator();
  const fundamentalGain = ctx.createGain();
  fundamentalOsc.type = 'sine';
  fundamentalOsc.frequency.setValueAtTime(freqHz, now);

  fundamentalGain.gain.setValueAtTime(0.0001, now);
  fundamentalGain.gain.linearRampToValueAtTime(0.28, now + 0.012);
  fundamentalGain.gain.exponentialRampToValueAtTime(0.09, now + 0.22);
  fundamentalGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  // Wooden marimba harmonic overtone (gentle triangle wave, quick warm decay)
  const overtoneOsc = ctx.createOscillator();
  const overtoneGain = ctx.createGain();
  overtoneOsc.type = 'triangle';
  overtoneOsc.frequency.setValueAtTime(freqHz * 2, now);

  overtoneGain.gain.setValueAtTime(0.0001, now);
  overtoneGain.gain.linearRampToValueAtTime(0.07, now + 0.008);
  overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

  // Subtle wooden mallet strike warmth (very soft, short)
  const malletOsc = ctx.createOscillator();
  const malletGain = ctx.createGain();
  malletOsc.type = 'triangle';
  malletOsc.frequency.setValueAtTime(freqHz * 3.98, now);
  malletGain.gain.setValueAtTime(0.0001, now);
  malletGain.gain.linearRampToValueAtTime(0.025, now + 0.004);
  malletGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

  fundamentalOsc.connect(fundamentalGain);
  overtoneOsc.connect(overtoneGain);
  malletOsc.connect(malletGain);

  fundamentalGain.connect(filter);
  overtoneGain.connect(filter);
  malletGain.connect(filter);
  filter.connect(ctx.destination);

  fundamentalOsc.start(now);
  overtoneOsc.start(now);
  malletOsc.start(now);

  const stopAt = now + durationSec + 0.04;
  fundamentalOsc.stop(stopAt);
  overtoneOsc.stop(now + 0.28);
  malletOsc.stop(now + 0.09);

  fundamentalOsc.onended = () => {
    try {
      fundamentalOsc.disconnect();
      overtoneOsc.disconnect();
      malletOsc.disconnect();
      fundamentalGain.disconnect();
      overtoneGain.disconnect();
      malletGain.disconnect();
      filter.disconnect();
    } catch {
      // ignore disconnect errors
    }
  };
}

export type RhythmBeatSound = 'clap' | 'wood' | 'soft';

/**
 * Plays a gentle, comforting rhythmic beat (wooden tap or warm soft clap)
 * for EYFS Call & Response movement activities.
 */
export function playRhythmBeat(kind: RhythmBeatSound = 'wood'): void {
  const ctx = ensureMusicAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (kind === 'clap') {
    // Warm filtered noise burst + subtle resonant body for a gentle hand clap
    const src = ctx.createBufferSource();
    src.buffer = getSoftNoiseBuffer(ctx);

    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.setValueAtTime(1150, now);
    band.Q.setValueAtTime(1.1, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.007);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    // Subtle warm body thump underneath
    const bodyOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    bodyOsc.type = 'sine';
    bodyOsc.frequency.setValueAtTime(240, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(140, now + 0.07);
    bodyGain.gain.setValueAtTime(0.0001, now);
    bodyGain.gain.linearRampToValueAtTime(0.11, now + 0.005);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

    src.connect(band);
    band.connect(gain);
    gain.connect(ctx.destination);

    bodyOsc.connect(bodyGain);
    bodyGain.connect(ctx.destination);

    src.start(now);
    bodyOsc.start(now);
    src.stop(now + 0.14);
    bodyOsc.stop(now + 0.1);
    return;
  }

  // Montessori wooden rhythm stick / woodblock tap
  const startFreq = kind === 'soft' ? 410 : 620;
  const endFreq = kind === 'soft' ? 290 : 440;
  const peakGain = kind === 'soft' ? 0.18 : 0.25;

  const osc = ctx.createOscillator();
  const harmonic = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.065);

  harmonic.type = 'triangle';
  harmonic.frequency.setValueAtTime(startFreq * 1.5, now);

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(startFreq * 1.15, now);
  filter.Q.setValueAtTime(1.8, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peakGain, now + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

  osc.connect(filter);
  harmonic.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  harmonic.start(now);
  osc.stop(now + 0.16);
  harmonic.stop(now + 0.16);
}
