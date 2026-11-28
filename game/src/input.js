// Tile input: click a tile to turn it; arrow keys move a soft cursor across
// the grid and Space (or Enter) turns the tile under it. The turn is gathered
// here and spent one frame at a time by the world.
import { tileAt } from './world.js';

export function attachInput(canvas, pickRing) {
  const input = { tile: -1, gestured: false };
  let cursor = 4;

  function pos(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (1280 / r.width),
      y: (e.clientY - r.top) * (480 / r.height),
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    const p = pos(e);
    const t = tileAt(p.x, p.y);
    if (t >= 0) {
      cursor = t;
      input.tile = t;
    }
    input.gestured = true;
  });
  window.addEventListener('keydown', (e) => {
    input.gestured = true;
    if (e.key === 'ArrowLeft') cursor = cursor % 3 === 0 ? cursor : cursor - 1;
    else if (e.key === 'ArrowRight') cursor = cursor % 3 === 2 ? cursor : cursor + 1;
    else if (e.key === 'ArrowUp') cursor = cursor < 3 ? cursor : cursor - 3;
    else if (e.key === 'ArrowDown') cursor = cursor > 5 ? cursor : cursor + 3;
    else if (e.key === ' ' || e.key === 'Enter') input.tile = cursor;
  });
  return input;
}

/** Take this frame's gathered turn and clear it. */
export function takeInput(input) {
  const out = { tile: input.tile };
  input.tile = -1;
  return out;
}
