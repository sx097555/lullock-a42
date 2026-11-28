// Snow Night Jigsaw: nine tiles, one moonlit path. Tap a tile to turn it a
// quarter turn; when every tile's pipe points the right way, moonlight runs
// from the window to the lantern and the night dims into a breathing close.
export const TITLE = '雪夜拼图';
export const SUBTITLE = '点一下方块转九十度，把月光从窗边接到灯下';
export const HINT = '点方块旋转 · 方向键移动光标，空格旋转 · 接通后夜色会沉下来';
export const PALETTE = {
  skyTop: '#141a33',
  skyMid: '#1d2347',
  skyBottom: '#2c3358',
  snow: '#e6e9ff',
  flake: '#c3c9f2',
  accent: '#ffca7a',
  ring: '#8a90c2',
  glow: '#fff3d6',
  ground: '#1a2038',
  moon: '#f4ecd8',
  tile: '#232a4d',
  tileGood: '#2e3a68',
};
export const BREATH_IN = 5;
export const BREATH_OUT = 5;
export const BREATH_IN_TEXT = '吸气 · 窗边的雪静了';
export const BREATH_OUT_TEXT = '呼气 · 把白天放下';
export const CENTER_X = 640;
export const CENTER_Y = 232;
// 3x3 grid: 92px tiles, 8px gaps, centred on (640, 232).
export const GRID = { x: 494, y: 86, size: 92, gap: 8 };
