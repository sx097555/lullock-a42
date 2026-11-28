// Snow Night Jigsaw rendering: a dimming indigo room, nine tiles with glowing
// moonlight pipes, a moon over the start tile and a lantern by the end tile.
// Settled tiles warm up; the close is a pulsing breathing circle.
import { TITLE, SUBTITLE, HINT, PALETTE, BREATH_IN_TEXT, BREATH_OUT_TEXT, GRID } from './config.js';
import { breathPhase, breathAmount, rotatedOpens, isSettled } from './world.js';
import { mulberry32 } from './random.js';

const STARS = (() => {
  const rng = mulberry32(11);
  const arr = [];
  for (let i = 0; i < 70; i += 1) {
    arr.push({ x: rng() * 1280, y: rng() * 260, r: 0.6 + rng() * 1.5, tw: rng() * Math.PI * 2 });
  }
  return arr;
})();

function shade(hex, dim) {
  const n = parseInt(hex.slice(1), 16);
  const f = 1 - dim * 0.72;
  const r = Math.round(((n >> 16) & 255) * f);
  const g = Math.round(((n >> 8) & 255) * f);
  const b = Math.round((n & 255) * f);
  return `rgb(${r},${g},${b})`;
}

function edgePoint(cx, cy, half, dir) {
  if (dir === 'N') return [cx, cy - half];
  if (dir === 'E') return [cx + half, cy];
  if (dir === 'S') return [cx, cy + half];
  return [cx - half, cy];
}

export function drawWorld(ctx, w) {
  const dim = w.dim;
  const sky = ctx.createLinearGradient(0, 0, 0, 480);
  sky.addColorStop(0, shade(PALETTE.skyTop, dim));
  sky.addColorStop(0.6, shade(PALETTE.skyMid, dim));
  sky.addColorStop(1, shade(PALETTE.skyBottom, dim));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 480);

  const starAlpha = Math.max(0.12, 0.9 - dim * 0.7);
  for (const s of STARS) {
    ctx.globalAlpha = starAlpha * (0.6 + 0.4 * Math.sin(s.tw + w.progress * 4));
    ctx.fillStyle = PALETTE.snow;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Moon over the window (start tile) and a lantern by the end tile.
  ctx.globalAlpha = Math.max(0.3, 0.95 - dim * 0.5);
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(GRID.x + 10, GRID.y - 26, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  const lx = GRID.x + 3 * GRID.size + 2 * GRID.gap + 16;
  const ly = GRID.y + 3 * GRID.size + 2 * GRID.gap - 8;
  ctx.fillStyle = shade(PALETTE.accent, dim * 0.4);
  ctx.beginPath();
  ctx.arc(lx, ly, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shade(PALETTE.glow, dim * 0.3);
  ctx.beginPath();
  ctx.arc(lx, ly, 6, 0, Math.PI * 2);
  ctx.fill();

  // The nine tiles.
  const { x: gx, y: gy, size, gap } = GRID;
  const cell = size + gap;
  w.tiles.forEach((tile, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = gx + col * cell;
    const y = gy + row * cell;
    const cx = x + size / 2;
    const cy = y + size / 2;
    const settled = isSettled(tile);
    ctx.fillStyle = settled ? shade(PALETTE.tileGood, dim) : shade(PALETTE.tile, dim);
    ctx.strokeStyle = settled ? shade(PALETTE.accent, dim * 0.3) : shade(PALETTE.ring, dim);
    ctx.lineWidth = settled ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, size, size, 12);
    ctx.fill();
    ctx.stroke();
    // The pipe, drawn at its animated rotation.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tile.shown * Math.PI / 2);
    ctx.strokeStyle = settled ? shade(PALETTE.glow, dim * 0.2) : shade(PALETTE.accent, dim * 0.3);
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    if (settled) {
      ctx.shadowColor = PALETTE.glow;
      ctx.shadowBlur = 12;
    }
    for (const dir of tile.opens) {
      const [ex, ey] = edgePoint(0, 0, size / 2 - 4, dir);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = settled ? shade(PALETTE.glow, dim * 0.2) : shade(PALETTE.flake, dim * 0.4);
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();
    if (tile.kind === 'start') {
      ctx.fillStyle = shade(PALETTE.moon, dim * 0.3);
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('窗', x + 8, y + 18);
    }
    if (tile.kind === 'end') {
      ctx.fillStyle = shade(PALETTE.accent, dim * 0.3);
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('灯', x + 8, y + 18);
    }
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = shade(PALETTE.snow, dim * 0.5);
  ctx.font = '600 30px sans-serif';
  ctx.fillText(TITLE, 36, 52);
  ctx.font = '17px sans-serif';
  ctx.fillStyle = shade(PALETTE.flake, dim * 0.5);
  ctx.fillText(SUBTITLE, 36, 80);

  ctx.textAlign = 'center';
  ctx.font = '15px sans-serif';
  ctx.fillStyle = shade(PALETTE.flake, dim * 0.4);
  ctx.fillText('夜色渐深', 640, 452);
  for (let i = 0; i < 12; i += 1) {
    ctx.beginPath();
    ctx.arc(600 + i * 8, 466, 3, 0, Math.PI * 2);
    ctx.fillStyle = i / 12 < w.progress ? shade(PALETTE.accent, dim * 0.3) : 'rgba(160,190,220,0.25)';
    ctx.fill();
  }
  ctx.font = '14px sans-serif';
  ctx.fillStyle = shade(PALETTE.flake, dim * 0.5);
  ctx.fillText(HINT, 640, 30);

  if (w.phase === 'breathe') {
    ctx.fillStyle = 'rgba(4,10,18,0.45)';
    ctx.fillRect(0, 0, 1280, 480);
    const amount = breathAmount(w);
    const r = 46 + 58 * amount;
    ctx.strokeStyle = PALETTE.glow;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(640, 210, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.arc(640, 210, r + 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = PALETTE.glow;
    ctx.font = '600 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(breathPhase(w) === 'in' ? BREATH_IN_TEXT : BREATH_OUT_TEXT, 640, 216);
    ctx.font = '17px sans-serif';
    ctx.fillStyle = PALETTE.flake;
    ctx.fillText('跟着圆圈呼吸三次，然后合上眼睛', 640, 330);
    ctx.font = '15px sans-serif';
    ctx.fillText('月光已经接通 · 晚安', 640, 360);
  }
}
