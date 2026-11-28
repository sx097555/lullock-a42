// Snow Night Jigsaw world: a 3x3 pipe puzzle. Each tile holds a moonlight pipe
// with openings on some sides; tapping a tile turns it a quarter turn. A tile
// is settled when its openings point along the path from the window (top-left)
// to the lantern (bottom-right). When all nine settle, the breathing close begins.
import { mulberry32 } from './random.js';
import { BREATH_IN, BREATH_OUT, GRID } from './config.js';

const DIRS = ['N', 'E', 'S', 'W'];
// Row-major tiles: opens are listed in their finished orientation.
const TILES = [
  { opens: ['E'], kind: 'start' },
  { opens: ['W', 'E'], kind: 'pipe' },
  { opens: ['W', 'S'], kind: 'pipe' },
  { opens: ['E', 'S'], kind: 'pipe' },
  { opens: ['W', 'E'], kind: 'pipe' },
  { opens: ['N', 'S'], kind: 'pipe' },
  { opens: ['N', 'E'], kind: 'pipe' },
  { opens: ['W', 'E'], kind: 'pipe' },
  { opens: ['W'], kind: 'end' },
];

export function createWorld(seed) {
  const rng = mulberry32(seed);
  const tiles = TILES.map((t) => {
    const rot = 1 + Math.floor(rng() * 3);
    return { opens: t.opens, kind: t.kind, rot, turns: rot, shown: rot };
  });
  return {
    seed,
    tiles,
    progress: 0,
    phase: 'play',
    breath: 0,
    dim: 0.18,
    volume: 1,
  };
}

/** Not a ring game: every input names its tile. */
export function pickRing() {
  return 0;
}

/** A tile's openings after its current rotation (quarter turns clockwise). */
export function rotatedOpens(tile) {
  return tile.opens.map((o) => DIRS[(DIRS.indexOf(o) + tile.rot) % 4]);
}

export function isSettled(tile) {
  return tile.rot === 0;
}

/** Turn one tile a quarter turn clockwise. */
export function rotateTile(w, i) {
  const tile = w.tiles[i];
  tile.turns += 1;
  tile.rot = ((Math.round(tile.turns) % 4) + 4) % 4;
}

/** Which tile, if any, holds the point (x, y) in the 1280x480 frame. */
export function tileAt(x, y) {
  const { x: gx, y: gy, size, gap } = GRID;
  const cell = size + gap;
  const col = Math.floor((x - gx) / cell);
  const row = Math.floor((y - gy) / cell);
  if (col < 0 || col > 2 || row < 0 || row > 2) return -1;
  const lx = x - (gx + col * cell);
  const ly = y - (gy + row * cell);
  if (lx < 0 || lx > size || ly < 0 || ly > size) return -1;
  return row * 3 + col;
}

export function stepWorld(w, dt, input) {
  if (w.phase === 'breathe') {
    w.breath += dt / (BREATH_IN + BREATH_OUT);
    w.dim = Math.min(0.92, 0.8 + 0.08 * Math.sin(w.breath * Math.PI * 2));
    w.volume = 0.12;
    return;
  }
  if (input && typeof input.tile === 'number' && input.tile >= 0) {
    rotateTile(w, input.tile);
  }
  for (const tile of w.tiles) {
    tile.shown += (tile.turns - tile.shown) * Math.min(1, 7 * dt);
  }
  const settled = w.tiles.filter(isSettled).length;
  w.progress = settled / w.tiles.length;
  w.dim = 0.18 + 0.62 * w.progress;
  w.volume = 1 - 0.75 * w.progress;
  if (settled === w.tiles.length) {
    w.phase = 'breathe';
    w.breath = 0;
  }
}

/** 'in' while the breath circle grows, 'out' while it shrinks. */
export function breathPhase(w) {
  const cycle = w.breath % 1;
  const inShare = BREATH_IN / (BREATH_IN + BREATH_OUT);
  return cycle < inShare ? 'in' : 'out';
}

/** 0.5 (small) to 1 (full) across one slow breath. */
export function breathAmount(w) {
  const cycle = w.breath % 1;
  const inShare = BREATH_IN / (BREATH_IN + BREATH_OUT);
  if (cycle < inShare) return 0.5 + 0.5 * (cycle / inShare);
  const t = (cycle - inShare) / (1 - inShare);
  return 1 - 0.5 * t;
}
