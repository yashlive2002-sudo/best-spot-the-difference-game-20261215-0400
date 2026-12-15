// The screenshot scenes behind ?shot=hunt|late|verdict|map. Each plays the real rules forward
// from a fresh puzzle with scripted clicks at fixed times, so the frame is what a real hunt looks
// like and the same URL always gives the same picture.
import { PUZZLES } from './config.js';
import { buildPuzzle } from './puzzle.js';
import { newHunt, updateHunt, clickPanel, useLens, useVarnish, unfound } from './hunt.js';

const STEP = 1 / 30;

/** Plays hunt `h` forward to `until` seconds, running each scripted action at its time. */
function playTo(h, until, script) {
  const pending = script.slice().sort((a, b) => a.at - b.at);
  while (h.time < until && !h.done) {
    while (pending.length > 0 && pending[0].at <= h.time) pending.shift().run(h);
    updateHunt(h, STEP);
  }
}

/** Clicks the centre of an unfound difference: `pickTarget` true takes the restorer's own target. */
function findOne(pickTarget) {
  return (h) => {
    const open = unfound(h);
    const choice = pickTarget ? h.restorer.target : open.find((i) => i !== h.restorer.target);
    if (choice === undefined || choice < 0) return;
    const d = h.puzzle.diffs[choice];
    clickPanel(h, d.x + 3, d.y - 2);
  };
}

function missAt(x, y) {
  return (h) => clickPanel(h, x, y);
}

export function stageShot(game, name) {
  if (name === 'map') {
    game.screen = 'map';
    game.stars = Array.from({ length: PUZZLES }, (_, i) => (i < 33 ? [3, 2, 3, 3, 1, 3, 2][i % 7] : 0));
    game.selected = 33;
    return;
  }
  if (name === 'verdict') {
    const h = newHunt(buildPuzzle(7));
    playTo(h, 120, [
      { at: 2.0, run: findOne(false) }, { at: 4.5, run: findOne(false) }, { at: 7.0, run: findOne(true) },
      { at: 9.0, run: missAt(40, 40) }, { at: 12.0, run: findOne(false) }, { at: 22.0, run: findOne(false) },
      { at: 26.0, run: findOne(false) }, { at: 29.0, run: findOne(false) }, { at: 31.0, run: findOne(false) },
      { at: 33.0, run: findOne(false) }, { at: 35.0, run: findOne(false) },
    ]);
    game.hunt = h;
    game.screen = 'verdict';
    return;
  }
  if (name === 'late') {
    // Set 7, Blue Medina: eleven differences, quieter ones, the brush drying under varnish.
    const h = newHunt(buildPuzzle(96));
    playTo(h, 17.4, [
      { at: 1.5, run: findOne(false) }, { at: 3.4, run: findOne(false) }, { at: 5.2, run: findOne(true) },
      { at: 7.5, run: findOne(false) }, { at: 8.8, run: missAt(300, 60) }, { at: 10.2, run: findOne(false) },
      { at: 12.5, run: (x) => useVarnish(x) }, { at: 16.9, run: findOne(false) },
    ]);
    game.hunt = h;
    game.screen = 'hunt';
    return;
  }
  // The cover: Oia, puzzle 37, mid-hunt. Four found, one repainted, the lens up, a snatch just made.
  const h = newHunt(buildPuzzle(36));
  playTo(h, 22.3, [
    { at: 3.0, run: findOne(false) }, { at: 6.5, run: findOne(false) }, { at: 10.0, run: findOne(false) },
    { at: 20.4, run: (x) => useLens(x) }, { at: 21.0, run: missAt(520, 60) }, { at: 22.0, run: findOne(true) },
  ]);
  game.hunt = h;
  game.screen = 'hunt';
}
