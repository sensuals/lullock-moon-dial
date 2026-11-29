// Lullock — Moon Dial: drawing the closing breathing cue. The screen is at
// its darkest; one large circle breathes in the middle, one large word
// above it, and the count below. The text is large and warm white and is
// never dimmed, so the cue reads clearly at thumbnail size.
import { STAGE, PALETTE } from './config.js';
import { breathCircleScale, breathWords } from './breathing-cue.js';
import { dimOverlayOpacity } from './dimming.js';

export function renderBreathing(ctx, cue, dimming) {
  // The night sky, at its darkest step, with a few stars still showing.
  const gradient = ctx.createLinearGradient(0, 0, 0, STAGE.height);
  gradient.addColorStop(0, 'hsl(222, 42%, 10%)');
  gradient.addColorStop(1, 'hsl(232, 48%, 5%)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);

  const scale = breathCircleScale(cue);
  const radius = 150 * scale;
  const centreX = STAGE.width / 2;
  const centreY = 330;

  // A soft halo that grows with the circle, then the circle itself.
  const halo = ctx.createRadialGradient(centreX, centreY, radius * 0.4, centreX, centreY, radius * 1.9);
  halo.addColorStop(0, 'hsla(46, 65%, 78%, 0.22)');
  halo.addColorStop(1, 'hsla(46, 65%, 78%, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(centreX, centreY, radius * 1.9, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = PALETTE.breathCircle;
  ctx.lineWidth = 5;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.arc(centreX, centreY, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = PALETTE.breathCircle;
  ctx.beginPath();
  ctx.arc(centreX, centreY, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // The small moon, resting at the top, so the cue still belongs to the dial.
  ctx.fillStyle = PALETTE.moonFill;
  ctx.beginPath();
  ctx.arc(centreX, 96, 30, 0, Math.PI * 2);
  ctx.fill();

  // The dark veil over everything except the words, which are drawn after it.
  const veil = dimOverlayOpacity(dimming);
  if (veil > 0) {
    ctx.fillStyle = `rgba(6, 8, 18, ${veil * 0.6})`;
    ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  }

  const words = breathWords(cue);
  ctx.fillStyle = PALETTE.textWarm;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = "700 56px Georgia, 'Times New Roman', serif";
  ctx.fillText(words.big, centreX, 580);
  ctx.font = "500 28px Georgia, 'Times New Roman', serif";
  ctx.fillStyle = PALETTE.textSoft;
  ctx.fillText(words.small, centreX, 640);
}
