// Lullock — Moon Dial: drawing the night and the dial. One big shape in
// the middle of the screen and one line of large text, so the scene still
// reads when the screenshot is shrunk to a thumbnail. The moon stays warm
// and bright at every dim step; the rings keep a light outline; the text
// stays warm white and never dims away with the sky.
import { DIAL, PALETTE, STAGE } from './config.js';
import { dimOverlayOpacity, dimSkyLightness } from './dimming.js';

// Stars placed once, by a small seeded shuffle, so the sky never flickers.
function seededStars(count, seed) {
  let s = seed;
  const next = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  const stars = [];
  for (let i = 0; i < count; i += 1) {
    stars.push({
      x: 40 + next() * (STAGE.width - 80),
      y: 30 + next() * (STAGE.height - 220),
      radius: 0.8 + next() * 1.4,
      alpha: 0.35 + next() * 0.5,
    });
  }
  return stars;
}

const STARS = seededStars(90, 20261129);

function drawSky(ctx, dimming) {
  const sky = dimSkyLightness(dimming);
  const gradient = ctx.createLinearGradient(0, 0, 0, STAGE.height);
  gradient.addColorStop(0, `hsl(${PALETTE.skyTopHue}, ${PALETTE.skyTopSaturation}%, ${sky.top}%)`);
  gradient.addColorStop(1, `hsl(${PALETTE.skyBottomHue}, ${PALETTE.skyBottomSaturation}%, ${sky.bottom}%)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  for (const star of STARS) {
    ctx.globalAlpha = star.alpha * (1 - dimOverlayOpacity(dimming) * 0.5);
    ctx.fillStyle = `hsl(46, 40%, ${PALETTE.starLightness}%)`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx) {
  const { centreX, centreY, moonRadius } = DIAL;
  const glow = ctx.createRadialGradient(centreX, centreY, moonRadius * 0.6, centreX, centreY, moonRadius * 2.1);
  glow.addColorStop(0, 'hsla(46, 70%, 80%, 0.28)');
  glow.addColorStop(1, 'hsla(46, 70%, 80%, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(centreX, centreY, moonRadius * 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.moonFill;
  ctx.beginPath();
  ctx.arc(centreX, centreY, moonRadius, 0, Math.PI * 2);
  ctx.fill();
  // Three quiet craters, so the moon reads as a moon at thumbnail size.
  ctx.fillStyle = PALETTE.moonShade;
  const craters = [
    [-28, -18, 14],
    [22, 12, 18],
    [-6, 34, 10],
  ];
  for (const [dx, dy, r] of craters) {
    ctx.beginPath();
    ctx.arc(centreX + dx, centreY + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

// One ring: a stroked circle with tick marks and a crescent marker that
// shows where the ring is pointing. A settled ring turns warm gold.
function drawRing(ctx, dial, index) {
  const ring = dial.rings[index];
  const radius = DIAL.radii[index];
  const { centreX, centreY } = DIAL;
  ctx.lineWidth = DIAL.ringWidth;
  ctx.strokeStyle = ring.settled ? PALETTE.ringStrokeSettled : PALETTE.ringStroke;
  ctx.globalAlpha = ring.settled ? 0.95 : 0.75;
  ctx.beginPath();
  ctx.arc(centreX, centreY, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  // Tick marks around the ring, one every 30 degrees.
  ctx.lineWidth = 2;
  ctx.strokeStyle = ring.settled ? PALETTE.ringStrokeSettled : PALETTE.ringStroke;
  for (let deg = 0; deg < 360; deg += 30) {
    const a = ((deg - 90) * Math.PI) / 180;
    const inner = radius - DIAL.ringWidth / 2 + 3;
    const outer = radius + DIAL.ringWidth / 2 - 3;
    ctx.beginPath();
    ctx.moveTo(centreX + Math.cos(a) * inner, centreY + Math.sin(a) * inner);
    ctx.lineTo(centreX + Math.cos(a) * outer, centreY + Math.sin(a) * outer);
    ctx.stroke();
  }
  // The crescent marker, riding on the ring at its current angle.
  const markerAngle = ((ring.angle - 90) * Math.PI) / 180;
  const mx = centreX + Math.cos(markerAngle) * radius;
  const my = centreY + Math.sin(markerAngle) * radius;
  ctx.fillStyle = PALETTE.markerFill;
  ctx.beginPath();
  ctx.arc(mx, my, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `hsl(222, 42%, 18%)`;
  ctx.beginPath();
  ctx.arc(mx + 7, my - 3, 14, 0, Math.PI * 2);
  ctx.fill();
  // A settled ring gets a small star where it meets the top line.
  if (ring.settled) {
    ctx.fillStyle = PALETTE.settleLine;
    ctx.beginPath();
    ctx.arc(centreX, centreY - radius, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

// The settle line at the top: a short gold tick above the dial's edge with a
// small star at its tip, showing where every marker has to meet. It sits
// below the title, clear of the letters.
function drawSettleLine(ctx) {
  const { centreX, centreY } = DIAL;
  const ringTop = centreY - DIAL.radii[0];
  ctx.strokeStyle = PALETTE.settleLine;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(centreX, ringTop - 8);
  ctx.lineTo(centreX, ringTop - 22);
  ctx.stroke();
  ctx.fillStyle = PALETTE.settleLine;
  ctx.beginPath();
  ctx.arc(centreX, ringTop - 26, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawText(ctx, text, x, y, size, color, weight = 600) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

// The whole moon scene: sky, moon, three rings, settle line, and the one
// line of text for this stage. `caption` is the stage's single sentence.
export function renderMoon(ctx, dial, dimming, caption) {
  drawSky(ctx, dimming);
  drawMoon(ctx);
  drawSettleLine(ctx);
  for (let i = 0; i < dial.rings.length; i += 1) drawRing(ctx, dial, i);
  // Title and caption, drawn after the veil, large and warm: the veil is
  // translucent, so the text is never dimmed away with the sky.
  const veil = dimOverlayOpacity(dimming);
  if (veil > 0) {
    ctx.fillStyle = `rgba(6, 8, 18, ${veil})`;
    ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  }
  drawText(ctx, 'Lullock', STAGE.width / 2, 52, 58, PALETTE.textWarm, 700);
  drawText(ctx, caption, STAGE.width / 2, 664, 30, PALETTE.textSoft, 500);
}
