// Lullock — Moon Dial: the closing breathing cue. Three slow breaths,
// in for 4 seconds and out for 6, never a hold. The whole cue is a pure
// function of elapsed time: the phase, the words and the circle's scale are
// all derived from one clock, so a paused tab catches up to the right phase
// without ever jumping. Each phase starts exactly where the last one ended,
// eased with a smoothstep, never linear.
import {
  BREATH_IN_SECONDS,
  BREATH_OUT_SECONDS,
  BREATH_COUNT,
  BREATH_CIRCLE_REST_SCALE,
  BREATH_CIRCLE_FULL_SCALE,
} from './config.js';

export const BREATH_PHASE_IN = 'in';
export const BREATH_PHASE_OUT = 'out';
export const BREATH_PHASE_DONE = 'done';

const BREATH_CYCLE_SECONDS = BREATH_IN_SECONDS + BREATH_OUT_SECONDS;

function smoothstep(t) {
  const clamped = Math.min(1, Math.max(0, t));
  return clamped * clamped * (3 - 2 * clamped);
}

export function createBreathingCue() {
  return {
    active: false,
    elapsed: 0,
  };
}

// Begin the closing cue. Called once, when the third ring settles.
export function startBreathingCue(cue) {
  cue.active = true;
  cue.elapsed = 0;
}

// Advance the cue's clock by dt seconds.
export function stepBreathingCue(cue, dt) {
  if (!cue.active) return;
  cue.elapsed += dt;
}

// Which breath is this (1-based), which phase, and how far through it.
export function breathState(cue) {
  if (!cue.active) return { breath: 0, phase: BREATH_PHASE_DONE, phaseProgress: 0 };
  const total = BREATH_COUNT * BREATH_CYCLE_SECONDS;
  if (cue.elapsed >= total) {
    return { breath: BREATH_COUNT, phase: BREATH_PHASE_DONE, phaseProgress: 1 };
  }
  const breath = Math.floor(cue.elapsed / BREATH_CYCLE_SECONDS) + 1;
  const inCycle = cue.elapsed % BREATH_CYCLE_SECONDS;
  if (inCycle < BREATH_IN_SECONDS) {
    return { breath, phase: BREATH_PHASE_IN, phaseProgress: inCycle / BREATH_IN_SECONDS };
  }
  return {
    breath,
    phase: BREATH_PHASE_OUT,
    phaseProgress: (inCycle - BREATH_IN_SECONDS) / BREATH_OUT_SECONDS,
  };
}

// The circle's scale right now: it grows as the breath comes in and shrinks
// as it goes out, starting each phase exactly where the last one ended.
export function breathCircleScale(cue) {
  const state = breathState(cue);
  if (state.phase === BREATH_PHASE_DONE) return BREATH_CIRCLE_REST_SCALE;
  const eased = smoothstep(state.phaseProgress);
  if (state.phase === BREATH_PHASE_IN) {
    return BREATH_CIRCLE_REST_SCALE + (BREATH_CIRCLE_FULL_SCALE - BREATH_CIRCLE_REST_SCALE) * eased;
  }
  return BREATH_CIRCLE_FULL_SCALE - (BREATH_CIRCLE_FULL_SCALE - BREATH_CIRCLE_REST_SCALE) * eased;
}

// The words on screen right now: one big word per phase, and the count.
export function breathWords(cue) {
  const state = breathState(cue);
  if (state.phase === BREATH_PHASE_IN) {
    return { big: 'Breathe in…', small: `Breath ${state.breath} of ${BREATH_COUNT}` };
  }
  if (state.phase === BREATH_PHASE_OUT) {
    return { big: 'Breathe out…', small: `Breath ${state.breath} of ${BREATH_COUNT}` };
  }
  return { big: 'Good night.', small: 'No score. No timer. Just sleep.' };
}
