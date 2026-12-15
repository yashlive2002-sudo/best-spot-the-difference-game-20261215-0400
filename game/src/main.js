// Boots Forgery Proof: one 1280x800 canvas scaled to the window, the gallery map, the hunt and
// its verdict, mouse and keyboard input, and the fixed screenshot scenes behind ?shot=.
import { PUZZLES, PUZZLES_PER_SET, VIEW } from './config.js';
import { buildPuzzle } from './puzzle.js';
import { newHunt, updateHunt, clickPanel, useLens, useVarnish } from './hunt.js';
import { drawPanels, panelPoint } from './panels.js';
import { drawBanner, drawTopRow, drawPlan, drawToolbar, drawTiles } from './hud.js';
import { drawMap, drawVerdict, drawWall, mapTileAt } from './screens.js';
import { loadStars, saveStars, setOpen } from './progress.js';
import { sound, unlockAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const game = {
  screen: 'map',
  stars: loadStars(),
  selected: 0,
  preview: null,
  previewFor: -1,
  hunt: null,
  time: 0,
};

function fit() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${VIEW.width * scale}px`;
  canvas.style.height = `${VIEW.height * scale}px`;
  canvas.style.left = `${(window.innerWidth - VIEW.width * scale) / 2}px`;
  canvas.style.top = `${(window.innerHeight - VIEW.height * scale) / 2}px`;
}
window.addEventListener('resize', fit);
fit();

function announce(text) {
  status.textContent = text;
}

function refreshPreview() {
  if (game.previewFor === game.selected) return;
  game.preview = buildPuzzle(game.selected).original;
  game.previewFor = game.selected;
}

function startHunt(number) {
  const set = Math.floor(number / PUZZLES_PER_SET);
  if (!setOpen(game.stars, set)) return;
  game.selected = number;
  game.hunt = newHunt(buildPuzzle(number));
  game.screen = 'hunt';
  announce(`Puzzle ${number + 1}: ${game.hunt.puzzle.diffs.length} differences. The restorer is walking.`);
}

function endHunt() {
  const h = game.hunt;
  const n = h.puzzle.spec.number;
  game.stars[n] = Math.max(game.stars[n], h.stars);
  saveStars(game.stars);
  sound.verdict(h.stars);
  game.screen = 'verdict';
  announce(`Verdict: ${h.found.size} found, ${h.lost.size} repainted, ${h.stars} stars.`);
}

function render() {
  if (game.screen === 'map') {
    refreshPreview();
    drawMap(ctx, { stars: game.stars, selected: game.selected, preview: game.preview, time: game.time });
    return;
  }
  const h = game.hunt;
  drawWall(ctx);
  drawBanner(ctx, h.puzzle.spec.repaintEvery);
  drawTopRow(ctx, h);
  drawPanels(ctx, h, { reveal: game.screen === 'verdict' });
  drawPlan(ctx, h);
  drawToolbar(ctx, h);
  drawTiles(ctx);
  if (game.screen === 'verdict') drawVerdict(ctx, h);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.time += dt;
  if (game.screen === 'hunt') {
    const before = game.hunt.lost.size;
    updateHunt(game.hunt, dt);
    if (game.hunt.lost.size > before) { sound.repaint(); announce('The restorer painted a difference back.'); }
    if (game.hunt.done) endHunt();
  }
  render();
  requestAnimationFrame(frame);
}

function toView(event) {
  const rect = canvas.getBoundingClientRect();
  return { x: ((event.clientX - rect.left) / rect.width) * VIEW.width, y: ((event.clientY - rect.top) / rect.height) * VIEW.height };
}

canvas.addEventListener('mousedown', (event) => {
  unlockAudio();
  const { x, y } = toView(event);
  if (game.screen === 'map') {
    const n = mapTileAt(x, y);
    if (n >= 0) {
      if (n === game.selected) startHunt(n);
      else game.selected = n;
    } else if (x > 760 && y > 160 && y < 520) startHunt(game.selected);
    return;
  }
  if (game.screen === 'verdict') { nextPuzzle(); return; }
  const p = panelPoint(x, y);
  if (!p) return;
  const result = clickPanel(game.hunt, p.x, p.y);
  if (result === 'found') { sound.find(game.hunt.streak); announce(`Found. ${game.hunt.puzzle.diffs.length - game.hunt.found.size - game.hunt.lost.size} left.`); }
  else if (result === 'miss') { sound.miss(); announce('Miss: the restorer gains 3 seconds.'); }
});

function nextPuzzle() {
  const next = Math.min(PUZZLES - 1, game.hunt.puzzle.spec.number + 1);
  if (setOpen(game.stars, Math.floor(next / PUZZLES_PER_SET))) startHunt(next);
  else { game.selected = next; game.screen = 'map'; }
}

window.addEventListener('keydown', (event) => {
  unlockAudio();
  const k = event.key;
  if (game.screen === 'map') {
    if (k === 'ArrowRight') game.selected = Math.min(PUZZLES - 1, game.selected + 1);
    else if (k === 'ArrowLeft') game.selected = Math.max(0, game.selected - 1);
    else if (k === 'ArrowDown') game.selected = Math.min(PUZZLES - 1, game.selected + PUZZLES_PER_SET);
    else if (k === 'ArrowUp') game.selected = Math.max(0, game.selected - PUZZLES_PER_SET);
    else if (k === 'Enter' || k === ' ') startHunt(game.selected);
    return;
  }
  if (game.screen === 'verdict') {
    if (k === 'Enter' || k === ' ') nextPuzzle();
    else if (k === 'r' || k === 'R') startHunt(game.hunt.puzzle.spec.number);
    else if (k === 'Escape') game.screen = 'map';
    return;
  }
  const h = game.hunt;
  if (k === '1' && useLens(h)) sound.tool();
  else if (k === '2' && useVarnish(h)) sound.tool();
  else if (k === '3') h.blink = true;
  else if (k === 'Escape') game.screen = 'map';
});
window.addEventListener('keyup', (event) => {
  if (event.key === '3' && game.hunt) game.hunt.blink = false;
});

const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  stageShot(game, shot);
  render();
  document.body.dataset.ready = '1';
} else {
  requestAnimationFrame(frame);
}
