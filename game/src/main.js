// Lullock — Moon Dial: boot and the main loop. One session, three screens:
// the bright opening, the slow turning, and the breathing close. The loop
// advances the dial, the dimming and the breath cue on one clock, and draws
// the scene for the screen the session is on. A ?shot= scene freezes time
// after staging, so a screenshot is one true moment of the game.
import { STAGE } from './config.js';
import { createMoonDial, stepMoonDial } from './moon-dial.js';
import { createDimming, dimOneStep, stepDimming } from './dimming.js';
import {
  createQuieting,
  unlockQuieting,
  quietOneStep,
  quietToSleep,
  playSettleChime,
} from './quieting.js';
import { createBreathingCue, startBreathingCue, stepBreathingCue } from './breathing-cue.js';
import { renderMoon } from './render-moon.js';
import { renderBreathing } from './render-breathing.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const SCREEN_TITLE = 'title';
const SCREEN_PLAY = 'play';
const SCREEN_BREATHING = 'breathing';

const CAPTIONS = {
  title: 'Turn the rings slowly. Settle the moon.',
  oneSettled: 'One ring settled. The night grows quiet.',
  twoSettled: 'Two rings settled. The night grows quiet.',
  allSettled: 'The night is settled.',
};

export function createGame(canvas) {
  const game = {
    canvas,
    ctx: canvas.getContext('2d'),
    dial: createMoonDial(),
    dimming: createDimming(),
    quieting: createQuieting(),
    breathing: createBreathingCue(),
    screen: SCREEN_TITLE,
    caption: CAPTIONS.title,
    started: false,
    frozen: false,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  };

  // Begin the session: unlock the sound on this gesture, start the pad's
  // slow fade-in, and let the rings turn. Before this, the room is silent.
  game.begin = () => {
    if (game.started) return;
    game.started = true;
    game.screen = SCREEN_PLAY;
    unlockQuieting(game.quieting);
    if (game.reducedMotion) {
      for (const ring of game.dial.rings) ring.held = true;
    }
  };

  // A ring has clicked into place: one step darker, one step quieter.
  // The breathing close itself starts in step(), the moment the third
  // ring's settle easing finishes and the dial reports complete.
  game.onRingSettled = (ringIndex) => {
    void ringIndex;
    dimOneStep(game.dimming);
    quietOneStep(game.quieting);
    playSettleChime(game.quieting);
    if (game.dial.settledCount === 1) game.caption = CAPTIONS.oneSettled;
    if (game.dial.settledCount === 2) game.caption = CAPTIONS.twoSettled;
  };

  game.step = (dt) => {
    if (game.screen === SCREEN_PLAY || game.screen === SCREEN_TITLE) {
      stepMoonDial(game.dial, dt);
    }
    stepDimming(game.dimming, dt);
    if (game.dial.complete && game.screen === SCREEN_PLAY) {
      game.caption = CAPTIONS.allSettled;
      game.screen = SCREEN_BREATHING;
      startBreathingCue(game.breathing);
      quietToSleep(game.quieting);
    }
    if (game.screen === SCREEN_BREATHING) stepBreathingCue(game.breathing, dt);
  };

  game.draw = () => {
    const { ctx } = game;
    if (game.screen === SCREEN_BREATHING) {
      renderBreathing(ctx, game.breathing, game.dimming);
      return;
    }
    renderMoon(ctx, game.dial, game.dimming, game.caption);
    if (game.screen === SCREEN_TITLE && !game.started) {
      drawBeginButton(ctx);
    }
  };

  return game;
}

function drawBeginButton(ctx) {
  const x = STAGE.width / 2;
  const y = 560;
  ctx.fillStyle = 'hsla(46, 70%, 80%, 0.14)';
  ctx.strokeStyle = 'hsl(46, 70%, 80%)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x - 130, y - 34, 260, 68, 34);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'hsl(44, 55%, 94%)';
  ctx.font = "600 30px Georgia, 'Times New Roman', serif";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Begin, slowly', x, y + 1);
}

function boot() {
  const canvas = document.getElementById('game');
  canvas.width = STAGE.width;
  canvas.height = STAGE.height;
  const game = createGame(canvas);
  attachInput(canvas, game);

  // The Begin button lives on the canvas: a click on it starts the session.
  canvas.addEventListener('pointerdown', (event) => {
    if (game.started || game.screen !== SCREEN_TITLE) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    if (Math.abs(x - STAGE.width / 2) <= 130 && Math.abs(y - 560) <= 34) game.begin();
  });

  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    stageShot(shot, game);
    game.frozen = true;
    game.draw();
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (!game.frozen) {
      game.step(dt);
      game.draw();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // A small read-only handle for automated checks of the real session.
  window.lullock = {
    game,
    settledCount: () => game.dial.settledCount,
    screen: () => game.screen,
  };
}

boot();
