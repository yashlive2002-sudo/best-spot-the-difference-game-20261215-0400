// Builds puzzle N of 120: which place, which seed, how many differences, how subtle, how fast the
// restorer works; and paints its two panels into offscreen canvases the hunt can repaint.
import { HUNT, PANEL, PUZZLES, PUZZLES_PER_SET, lerp } from './config.js';
import { makeRandom, mixSeed } from './random.js';
import { SCENES, layoutScene } from './scenes.js';
import { makeDifferences } from './differences.js';
import { paintBackdrop, paintGlaze } from './backdrop.js';
import { paintObject } from './painter.js';

/** The rules of puzzle `number` (0-based), without painting anything. */
export function puzzleSpec(number) {
  const set = Math.floor(number / PUZZLES_PER_SET);
  const inSet = number % PUZZLES_PER_SET;
  const t = number / (PUZZLES - 1);
  const count = Math.min(HUNT.diffMax, HUNT.diffMin + set + (inSet >= 10 ? 1 : 0));
  return {
    number,
    set,
    inSet,
    t,
    count,
    scene: SCENES[set],
    repaintEvery: Math.round(lerp(HUNT.repaintEarly, HUNT.repaintLate, t)),
    seed: mixSeed(0xf0e9, number + 1),
  };
}

function makeCanvas() {
  const c = document.createElement('canvas');
  c.width = PANEL.width;
  c.height = PANEL.height;
  return c;
}

/** Paints a list of objects over the scene's backdrop into a canvas. */
export function paintPanel(canvas, layout, objects) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, PANEL.width, PANEL.height);
  paintBackdrop(ctx, layout);
  for (const o of objects) paintObject(ctx, o);
  paintGlaze(ctx);
}

/** Lays out, picks differences for and paints puzzle `number`. */
export function buildPuzzle(number) {
  const spec = puzzleSpec(number);
  const layout = layoutScene(spec.scene, spec.seed);
  const rng = makeRandom(spec.seed ^ 0xd1ff);
  const { left, right, diffs } = makeDifferences(layout, spec.count, spec.t, rng);
  const original = makeCanvas();
  const copy = makeCanvas();
  paintPanel(original, layout, left);
  paintPanel(copy, layout, right);
  return { spec, layout, left, right, diffs, original, copy };
}

/** The restorer undoes difference `d` on the copy: its object returns to the original's state. */
export function repaintDifference(puzzle, d) {
  puzzle.right[d.index] = { ...puzzle.left[d.index], roof: { ...puzzle.left[d.index].roof } };
  paintPanel(puzzle.copy, puzzle.layout, puzzle.right);
}
