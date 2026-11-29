// Lullock — Moon Dial: every tuning number and colour in one place.
// One slow rotating puzzle: three moon rings turn by themselves, the player
// settles each one, the night dims one step and quiets one step per ring,
// and the session closes on three slow breaths. No score, no timer, no fail.

export const TURN_SPEED_SLOW = {
  // One full turn, in seconds, for each ring before anything is settled.
  // The outer ring is the slowest; every settled ring slows the rest.
  outer: 40,
  middle: 30,
  inner: 20,
  // After a ring settles, the rings still turning slow to 70% of their pace.
  slowdownPerSettledRing: 0.7,
};

// How close a ring's marker must be to the top line to settle, in degrees.
export const SETTLE_TOLERANCE_DEGREES = 12;
// How long a settling ring takes to ease into its exact place, in seconds.
export const SETTLE_EASE_SECONDS = 0.9;

// Dimming: one step per settled ring. The overlay is a single dark veil whose
// opacity rises slowly, never in a jump; the scene underneath keeps its hues.
export const DIM_STEPS = 3;
export const DIM_OVERLAY_OPACITY = [0, 0.18, 0.36, 0.55];
// Sky lightness falls with the same steps, so the whole scene cools together.
export const SKY_TOP_LIGHTNESS = [34, 27, 20, 13];
export const SKY_BOTTOM_LIGHTNESS = [20, 15, 10, 6];

// The moon, the ring markers and the closing text stay brighter than the
// background at every step, so the darkest screen is still readable.
export const MOON_LIGHTNESS = 88;
export const RING_MARKER_LIGHTNESS = 72;
export const CLOSING_TEXT_LIGHTNESS = 94;

// Quieting: one step per settled ring. Volumes are scheduled on the audio
// clock with exponential ramps, never assigned, and never ramp to 0.
export const QUIET_RAMP_FLOOR = 0.0001;
export const PAD_START_GAIN = 0.07;
export const NOISE_START_GAIN = 0.03;
export const QUIET_STEP_GAIN = 0.55; // each settled ring multiplies the volume
export const QUIET_FADE_SECONDS = 4;
export const FINAL_FADE_SECONDS = 8;

// Breathing cue: three breaths, in for 4 seconds, out for 6, never a hold.
export const BREATH_IN_SECONDS = 4;
export const BREATH_OUT_SECONDS = 6;
export const BREATH_COUNT = 3;
export const BREATH_CIRCLE_REST_SCALE = 0.45;
export const BREATH_CIRCLE_FULL_SCALE = 1.0;

// The dial, in canvas pixels at the 1280 x 720 stage.
export const STAGE = { width: 1280, height: 720 };
export const DIAL = {
  centreX: 640,
  centreY: 368,
  radii: [252, 196, 140],
  ringWidth: 26,
  moonRadius: 92,
};

// Palette: a dusk blue that cools into night, warm moonlight on top.
export const PALETTE = {
  skyTopHue: 222,
  skyTopSaturation: 42,
  skyBottomHue: 232,
  skyBottomSaturation: 48,
  starLightness: 82,
  moonFill: 'hsl(46, 62%, 88%)',
  moonShade: 'hsl(46, 38%, 74%)',
  ringStroke: 'hsl(220, 30%, 62%)',
  ringStrokeSettled: 'hsl(46, 70%, 78%)',
  markerFill: 'hsl(46, 80%, 72%)',
  settleLine: 'hsl(46, 80%, 80%)',
  textWarm: 'hsl(44, 55%, 94%)',
  textSoft: 'hsl(44, 30%, 78%)',
  breathCircle: 'hsl(46, 65%, 80%)',
};
