// Lullock — Moon Dial: input. The player turns a ring by dragging it, or
// nudges the nearest ring with the arrow keys. Holding a ring pauses its
// slow self-turning, so the player can wait for the right moment and let go
// near the top line. Everything is slow: dragging follows the pointer one
// degree at a time, and the keys turn a ring a few degrees per press.
import { DIAL } from './config.js';
import { turnRingSlowly, settleRing } from './moon-dial.js';

function pointerAngle(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
  const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
  return { x, y, angle: (Math.atan2(y - DIAL.centreY, x - DIAL.centreX) * 180) / Math.PI + 90 };
}

function ringAtPoint(x, y) {
  const dx = x - DIAL.centreX;
  const dy = y - DIAL.centreY;
  const distance = Math.hypot(dx, dy);
  let best = -1;
  let bestGap = Infinity;
  for (let i = 0; i < DIAL.radii.length; i += 1) {
    const gap = Math.abs(distance - DIAL.radii[i]);
    if (gap < DIAL.ringWidth && gap < bestGap) {
      best = i;
      bestGap = gap;
    }
  }
  return best;
}

export function attachInput(canvas, game) {
  let dragging = -1;
  let lastAngle = 0;

  function beginDrag(event) {
    if (!game.started) return;
    const p = pointerAngle(event, canvas);
    const ring = ringAtPoint(p.x, p.y);
    if (ring < 0 || game.dial.rings[ring].settled) return;
    dragging = ring;
    lastAngle = p.angle;
    game.dial.rings[ring].held = true;
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic or already-released pointers have nothing to capture.
    }
  }

  function moveDrag(event) {
    if (dragging < 0) return;
    const p = pointerAngle(event, canvas);
    let delta = p.angle - lastAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    lastAngle = p.angle;
    turnRingSlowly(game.dial, dragging, delta);
  }

  function endDrag() {
    if (dragging < 0) return;
    const ring = dragging;
    dragging = -1;
    game.dial.rings[ring].held = false;
    if (settleRing(game.dial, ring)) game.onRingSettled(ring);
  }

  canvas.addEventListener('pointerdown', beginDrag);
  canvas.addEventListener('pointermove', moveDrag);
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  // Keyboard: the arrow keys turn the ring nearest the centre of the dial
  // that is still turning, a few degrees per press; Space or Enter begins.
  window.addEventListener('keydown', (event) => {
    if (event.key === ' ' || event.key === 'Enter') {
      game.begin();
      event.preventDefault();
      return;
    }
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    let ring = -1;
    for (let i = 0; i < game.dial.rings.length; i += 1) {
      if (!game.dial.rings[i].settled && !game.dial.rings[i].settling) {
        ring = i;
        break;
      }
    }
    if (ring < 0) return;
    turnRingSlowly(game.dial, ring, event.key === 'ArrowLeft' ? -3 : 3);
    if (settleRing(game.dial, ring)) game.onRingSettled(ring);
    event.preventDefault();
  });
}
