// Lullock — Moon Dial: dimming. Every settled ring dims the night one step,
// as a slow continuous ramp, never a jump. The scene is dimmed by a single
// dark veil whose opacity rises, plus a slow fall in sky lightness; the moon,
// the ring markers and the closing text keep their own brightness so the
// darkest screen stays readable.
import {
  DIM_OVERLAY_OPACITY,
  SKY_TOP_LIGHTNESS,
  SKY_BOTTOM_LIGHTNESS,
  DIM_STEPS,
} from './config.js';

// How long one dim step takes to fade in, in seconds: slow enough to feel
// like the room itself growing darker, not like a light switching off.
export const DIM_FADE_SECONDS = 3.5;

export function createDimming() {
  return {
    // The step the night has reached: 0 is the bright opening, 3 the dark end.
    level: 0,
    // The step the veil is fading toward, and how far along that fade is.
    targetLevel: 0,
    fadeElapsed: DIM_FADE_SECONDS,
  };
}

// Move the night one step darker. Called when a ring settles.
export function dimOneStep(dimming) {
  if (dimming.targetLevel >= DIM_STEPS) return;
  dimming.targetLevel += 1;
  dimming.fadeElapsed = 0;
}

// Advance the fade by dt seconds. The level follows only when its fade
// finishes, so the veil's opacity is always a smooth blend of two steps.
export function stepDimming(dimming, dt) {
  if (dimming.fadeElapsed < DIM_FADE_SECONDS) {
    dimming.fadeElapsed = Math.min(DIM_FADE_SECONDS, dimming.fadeElapsed + dt);
    if (dimming.fadeElapsed >= DIM_FADE_SECONDS) dimming.level = dimming.targetLevel;
  }
}

// The veil's opacity right now, blended smoothly between two steps.
export function dimOverlayOpacity(dimming) {
  const from = DIM_OVERLAY_OPACITY[dimming.level];
  const to = DIM_OVERLAY_OPACITY[dimming.targetLevel];
  const t = dimming.fadeElapsed / DIM_FADE_SECONDS;
  const eased = t * t * (3 - 2 * t);
  return from + (to - from) * eased;
}

// The sky's lightness right now, blended the same way, top and bottom.
export function dimSkyLightness(dimming) {
  const t = dimming.fadeElapsed / DIM_FADE_SECONDS;
  const eased = t * t * (3 - 2 * t);
  const blend = (stops) => stops[dimming.level] + (stops[dimming.targetLevel] - stops[dimming.level]) * eased;
  return { top: blend(SKY_TOP_LIGHTNESS), bottom: blend(SKY_BOTTOM_LIGHTNESS) };
}
