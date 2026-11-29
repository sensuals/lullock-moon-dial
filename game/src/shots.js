// Lullock — Moon Dial: the screenshot scenes behind ?shot=cover|two|dimmed|
// breathing. Each scene sets the real state forward to one moment of a
// genuine session — the same state a player would reach — then freezes time,
// so the frame is exactly what the game looks like at that moment and the
// same shot always gives the same frame.
import { createDimming, dimOneStep, stepDimming, DIM_FADE_SECONDS } from './dimming.js';
import { startBreathingCue } from './breathing-cue.js';

export const SHOT_COVER = 'cover';
export const SHOT_TWO = 'two';
export const SHOT_DIMMED = 'dimmed';
export const SHOT_BREATHING = 'breathing';

// Run a dim fade to its end at once, so a staged scene shows its true light.
function finishDim(dimming) {
  stepDimming(dimming, DIM_FADE_SECONDS);
}

export function stageShot(name, game) {
  const dial = game.dial;
  if (name === SHOT_TWO) {
    // Two rings settled, one still turning: the middle of the night.
    dial.rings[0].angle = 0;
    dial.rings[0].settled = true;
    dial.rings[1].angle = 0;
    dial.rings[1].settled = true;
    dial.rings[2].angle = 46;
    dial.settledCount = 2;
    game.dimming = createDimming();
    dimOneStep(game.dimming);
    dimOneStep(game.dimming);
    finishDim(game.dimming);
    game.screen = 'play';
    game.caption = 'Two rings settled. The night grows quiet.';
    return;
  }
  if (name === SHOT_DIMMED) {
    // All three rings settled, the moon whole, the room at its darkest.
    for (const ring of dial.rings) {
      ring.angle = 0;
      ring.settled = true;
    }
    dial.settledCount = 3;
    dial.complete = true;
    game.dimming = createDimming();
    dimOneStep(game.dimming);
    dimOneStep(game.dimming);
    dimOneStep(game.dimming);
    finishDim(game.dimming);
    game.screen = 'play';
    game.caption = 'The night is settled.';
    return;
  }
  if (name === SHOT_BREATHING) {
    // The closing cue, two seconds into the first slow breath in.
    for (const ring of dial.rings) {
      ring.angle = 0;
      ring.settled = true;
    }
    dial.settledCount = 3;
    dial.complete = true;
    game.dimming = createDimming();
    dimOneStep(game.dimming);
    dimOneStep(game.dimming);
    dimOneStep(game.dimming);
    finishDim(game.dimming);
    startBreathingCue(game.breathing);
    game.breathing.elapsed = 2;
    game.screen = 'breathing';
    return;
  }
  // The cover: the bright opening, every ring still turning, none settled.
  game.screen = 'title';
  game.caption = 'Turn the rings slowly. Settle the moon.';
}
