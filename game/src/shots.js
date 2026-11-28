// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh world for a fixed number of steps, steered by a
// gentle autopilot that turns tiles toward their settled orientation one at a
// time, so the frame is what a short session really looks like and the same
// seed always gives the same frame.
import { stepWorld, rotateTile, isSettled } from './world.js';

const SAMPLE = 1 / 60;
const ORDER = [0, 1, 2, 5, 4, 3, 6, 7, 8];

/** Turn `count` tiles (in path order) toward settled over `seconds`, gently. */
function settleSome(world, count, seconds) {
  let done = 0;
  const frames = Math.round(seconds / SAMPLE);
  for (let f = 0; f < frames; f += 1) {
    if (f % 30 === 0 && done < count) {
      for (const i of ORDER) {
        if (!isSettled(world.tiles[i])) {
          rotateTile(world, i);
          break;
        }
      }
      done += 1;
    }
    stepWorld(world, SAMPLE, null);
  }
  for (let f = 0; f < 60; f += 1) stepWorld(world, SAMPLE, null);
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw over it.
 */
export function stageShot(name, world) {
  if (name === 'play') {
    settleSome(world, 5, 26);
    return { screen: 'play' };
  }
  if (name === 'end') {
    settleSome(world, 9, 60);
    for (let i = 0; i < 3.5 / SAMPLE; i += 1) stepWorld(world, SAMPLE, null);
    return { screen: 'end' };
  }
  settleSome(world, 2, 5);
  return { screen: 'start' };
}
