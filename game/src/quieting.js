// Lullock — Moon Dial: quieting. All sound is synthesised in the browser
// with WebAudio: a soft pad of detuned sine waves under a low brown-noise
// hush. There is no audio file and no network. Every volume change is
// scheduled on the audio clock with an exponential ramp to a floor of
// 0.0001, never assigned directly, so the sound never clicks or jumps.
// The AudioContext stays suspended until the player's first gesture.
import {
  QUIET_RAMP_FLOOR,
  PAD_START_GAIN,
  NOISE_START_GAIN,
  QUIET_STEP_GAIN,
  QUIET_FADE_SECONDS,
  FINAL_FADE_SECONDS,
} from './config.js';

// A two-second brown-noise buffer: white noise run through a simple
// integrator, so it falls off steeply and sounds like a soft hush, not a hiss.
function makeBrownNoiseBuffer(ctx) {
  const length = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.5;
  }
  return buffer;
}

export function createQuieting() {
  return {
    ctx: null,
    masterGain: null,
    padGain: null,
    noiseGain: null,
    // The level the master gain is fading toward, as a fraction of its start.
    level: 1,
    started: false,
  };
}

// Unlock the sound on the player's first gesture: build one AudioContext,
// start the pad and the noise at a whisper, and fade them in slowly.
export function unlockQuieting(quieting) {
  if (quieting.started) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  const ctx = new Ctx();
  const master = ctx.createGain();
  master.gain.setValueAtTime(QUIET_RAMP_FLOOR, ctx.currentTime);
  master.connect(ctx.destination);

  // The pad: three sine waves, a low root and its fifth and octave, each
  // detuned a few cents so the chord breathes instead of sitting flat.
  const padGain = ctx.createGain();
  padGain.gain.setValueAtTime(PAD_START_GAIN, ctx.currentTime);
  const padFilter = ctx.createBiquadFilter();
  padFilter.type = 'lowpass';
  padFilter.frequency.setValueAtTime(750, ctx.currentTime);
  padGain.connect(padFilter);
  padFilter.connect(master);
  const padNotes = [
    { frequency: 174.61, detune: -4 },
    { frequency: 261.63, detune: 3 },
    { frequency: 349.23, detune: -2 },
  ];
  for (const note of padNotes) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(note.frequency, ctx.currentTime);
    osc.detune.setValueAtTime(note.detune, ctx.currentTime);
    osc.connect(padGain);
    osc.start();
  }

  // The hush: brown noise through a lowpass, looped, very quiet.
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(NOISE_START_GAIN, ctx.currentTime);
  const noiseFilter = ctx.createBiquadFilter();
  noiseFilter.type = 'lowpass';
  noiseFilter.frequency.setValueAtTime(420, ctx.currentTime);
  noiseGain.connect(noiseFilter);
  noiseFilter.connect(master);
  const noise = ctx.createBufferSource();
  noise.buffer = makeBrownNoiseBuffer(ctx);
  noise.loop = true;
  noise.connect(noiseGain);
  noise.start();

  // Fade the whole room in over five slow seconds.
  master.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 5);
  quieting.ctx = ctx;
  quieting.masterGain = master;
  quieting.padGain = padGain;
  quieting.noiseGain = noiseGain;
  quieting.started = true;
  if (ctx.state === 'suspended') void ctx.resume();
}

// Quiet the room one step: multiply the master level and ramp to it over
// several seconds. Called when a ring settles.
export function quietOneStep(quieting) {
  if (!quieting.started || !quieting.ctx) return;
  quieting.level *= QUIET_STEP_GAIN;
  const target = Math.max(QUIET_RAMP_FLOOR, quieting.level);
  const now = quieting.ctx.currentTime;
  quieting.masterGain.gain.cancelScheduledValues(now);
  quieting.masterGain.gain.setValueAtTime(
    Math.max(QUIET_RAMP_FLOOR, quieting.masterGain.gain.value),
    now,
  );
  quieting.masterGain.gain.exponentialRampToValueAtTime(target, now + QUIET_FADE_SECONDS);
}

// Fade everything to near silence as the breathing cue closes the session.
export function quietToSleep(quieting) {
  if (!quieting.started || !quieting.ctx) return;
  const now = quieting.ctx.currentTime;
  quieting.masterGain.gain.cancelScheduledValues(now);
  quieting.masterGain.gain.setValueAtTime(
    Math.max(QUIET_RAMP_FLOOR, quieting.masterGain.gain.value),
    now,
  );
  quieting.masterGain.gain.exponentialRampToValueAtTime(QUIET_RAMP_FLOOR, now + FINAL_FADE_SECONDS);
  quieting.level = QUIET_RAMP_FLOOR;
}

// One soft settle chime when a ring clicks into place: a single sine, a
// short attack, an exponential decay to the floor, never louder than the pad.
export function playSettleChime(quieting) {
  if (!quieting.started || !quieting.ctx) return;
  const ctx = quieting.ctx;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(523.25, now);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(QUIET_RAMP_FLOOR, now);
  gain.gain.exponentialRampToValueAtTime(0.09, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(QUIET_RAMP_FLOOR, now + 1.8);
  osc.connect(gain);
  gain.connect(quieting.masterGain);
  osc.start(now);
  osc.stop(now + 2);
}
