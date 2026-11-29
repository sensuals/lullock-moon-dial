// Lullock — Moon Dial: the puzzle state. Three rings turn slowly on their
// own, in one direction, at a constant pace that only ever slows down.
// The player turns a ring by hand and lets go near the top line; settleRing
// then eases it the last few degrees into place. A settled ring stops
// turning, and the rings still turning slow down a little more.
import {
  TURN_SPEED_SLOW,
  SETTLE_TOLERANCE_DEGREES,
  SETTLE_EASE_SECONDS,
  DIM_STEPS,
} from './config.js';

export const RING_OUTER = 0;
export const RING_MIDDLE = 1;
export const RING_INNER = 2;

// A ring's marker starts away from the top line so the opening frame shows
// the puzzle unsolved. Angles are degrees, 0 is the top line.
const START_ANGLES = [38, -52, 84];
const BASE_PERIODS = [
  TURN_SPEED_SLOW.outer,
  TURN_SPEED_SLOW.middle,
  TURN_SPEED_SLOW.inner,
];

function wrapDegrees(angle) {
  let wrapped = angle % 360;
  if (wrapped > 180) wrapped -= 360;
  if (wrapped < -180) wrapped += 360;
  return wrapped;
}

// Smoothstep easing: slow at both ends, so a settling ring never snaps.
function smoothstep(t) {
  const clamped = Math.min(1, Math.max(0, t));
  return clamped * clamped * (3 - 2 * clamped);
}

export function createMoonDial() {
  return {
    rings: BASE_PERIODS.map((period, index) => ({
      periodSeconds: period,
      angle: START_ANGLES[index],
      settled: false,
      settling: false,
      settleFrom: 0,
      settleElapsed: 0,
      held: false,
    })),
    settledCount: 0,
    // True once every ring has settled; the breathing cue follows.
    complete: false,
  };
}

// How many degrees per second a ring turns right now. Settled and held rings
// do not turn; every settled ring slows the ones still turning.
export function ringTurnRate(dial, index) {
  const ring = dial.rings[index];
  if (ring.settled || ring.held || ring.settling) return 0;
  const slowdown = TURN_SPEED_SLOW.slowdownPerSettledRing ** dial.settledCount;
  return (360 / ring.periodSeconds) * slowdown;
}

// Turn one ring by hand, in degrees. Dragging never jumps: the caller feeds
// small deltas as the pointer moves.
export function turnRingSlowly(dial, index, deltaDegrees) {
  const ring = dial.rings[index];
  if (ring.settled || ring.settling) return;
  ring.angle = wrapDegrees(ring.angle + deltaDegrees);
}

// Is this ring close enough to the top line to settle?
export function ringNearTop(dial, index) {
  return Math.abs(wrapDegrees(dial.rings[index].angle)) <= SETTLE_TOLERANCE_DEGREES;
}

// Ease a ring the last few degrees into its exact place, then lock it.
// Returns true when the ring settled, false when it was too far away.
export function settleRing(dial, index) {
  const ring = dial.rings[index];
  if (ring.settled || ring.settling) return false;
  if (!ringNearTop(dial, index)) return false;
  ring.settling = true;
  ring.settleFrom = ring.angle;
  ring.settleElapsed = 0;
  return true;
}

// Advance the dial by dt seconds: slow self-turning, and the settle easing.
export function stepMoonDial(dial, dt) {
  for (const ring of dial.rings) {
    if (ring.settling) {
      ring.settleElapsed += dt;
      const t = smoothstep(ring.settleElapsed / SETTLE_EASE_SECONDS);
      ring.angle = ring.settleFrom * (1 - t);
      if (ring.settleElapsed >= SETTLE_EASE_SECONDS) {
        ring.angle = 0;
        ring.settling = false;
        ring.settled = true;
        dial.settledCount += 1;
        if (dial.settledCount >= DIM_STEPS) dial.complete = true;
      }
      continue;
    }
    if (ring.settled || ring.held) continue;
    const index = dial.rings.indexOf(ring);
    ring.angle = wrapDegrees(ring.angle + ringTurnRate(dial, index) * dt);
  }
}
