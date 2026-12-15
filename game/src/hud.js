// The frame around the paintings during a hunt: the one-line rule banner, the progress row with
// the big LEFT counter and the restorer's clock, the PLAN line, the tool bar and the count tiles.
import { COLORS, FONT_SANS, FONT_SERIF, HUNT, PUZZLES, SETS, VIEW } from './config.js';
import { huntPlan, unfound } from './hunt.js';
import { DIFF_KINDS } from './differences.js';
import { OBJECT_KINDS } from './scenes.js';

function text(ctx, s, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export function drawBanner(ctx, repaintEvery) {
  const g = ctx.createLinearGradient(0, 0, VIEW.width, 0);
  g.addColorStop(0, '#6a221c');
  g.addColorStop(0.5, '#8a2f22');
  g.addColorStop(1, '#6a221c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, 40);
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(0, 40, VIEW.width, 2);
  text(ctx, `EVERY ${repaintEvery} s THE RESTORER PAINTS ONE DIFFERENCE BACK — FOLLOW HIS LADDER, BEAT HIS BRUSH`, VIEW.width / 2, 21, `bold 19px ${FONT_SANS}`, '#ffe7b0', 'center');
}

export function drawTopRow(ctx, h) {
  const spec = h.puzzle.spec;
  const total = h.puzzle.diffs.length;
  const left = unfound(h).length;
  // left: where we are
  text(ctx, 'FORGERY PROOF', 28, 62, `bold 15px ${FONT_SERIF}`, COLORS.gold);
  text(ctx, `SET ${spec.set + 1} OF ${SETS} · ${spec.scene.name.toUpperCase()}`, 28, 86, `bold 17px ${FONT_SANS}`, COLORS.cream);
  text(ctx, `PUZZLE ${spec.number + 1} OF ${PUZZLES} · ${spec.scene.country.toUpperCase()} · SCORE ${h.score}`, 28, 110, `14px ${FONT_SANS}`, COLORS.dim);

  // centre: the big counter of what remains, and one pip per difference
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(460, 48, 360, 82);
  ctx.strokeStyle = COLORS.goldDeep;
  ctx.strokeRect(460, 48, 360, 82);
  text(ctx, String(left), 540, 82, `bold 50px ${FONT_SERIF}`, left > 0 ? '#ffe08a' : '#9be38a', 'center');
  text(ctx, left === 1 ? 'DIFFERENCE LEFT' : 'DIFFERENCES LEFT', 580, 72, `bold 16px ${FONT_SANS}`, COLORS.cream);
  text(ctx, `${h.found.size} found · ${h.lost.size} repainted · ${h.misses.length} misses`, 580, 94, `13px ${FONT_SANS}`, COLORS.dim);
  for (let i = 0; i < total; i += 1) {
    const x = 482 + i * (316 / total) + 316 / total / 2;
    const state = h.found.has(i) ? 'found' : h.lost.has(i) ? 'lost' : 'open';
    ctx.fillStyle = state === 'found' ? COLORS.found : state === 'lost' ? '#5a5f68' : 'rgba(255,240,210,0.25)';
    ctx.beginPath();
    ctx.arc(x, 118, 6, 0, Math.PI * 2);
    ctx.fill();
    if (state === 'lost') text(ctx, '×', x, 118, `bold 11px ${FONT_SANS}`, '#e6e8ee', 'center');
  }

  // right: the restorer's clock as a draining bar
  const r = h.restorer;
  const frozen = h.time < h.varnish.until;
  const share = r.target < 0 ? 0 : Math.max(0, r.clock) / h.puzzle.spec.repaintEvery;
  text(ctx, frozen ? 'BRUSH DRYING (VARNISH)' : 'NEXT REPAINT IN', 850, 62, `bold 14px ${FONT_SANS}`, frozen ? COLORS.lens : COLORS.cream);
  text(ctx, r.target < 0 ? '—' : `${Math.max(0, r.clock).toFixed(1)} s`, 1252, 62, `bold 22px ${FONT_SERIF}`, r.clock < 3 && !frozen ? '#ff8a6a' : '#ffe08a', 'right');
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(850, 80, 402, 14);
  ctx.fillStyle = frozen ? COLORS.lens : r.clock < 3 ? '#ff6a4a' : '#e8a84a';
  ctx.fillRect(850, 80, 402 * Math.min(1, share), 14);
  const stars = h.lost.size === 0 && h.misses.length <= 2 ? 3 : h.lost.size <= 1 && h.misses.length <= 5 ? 2 : 1;
  text(ctx, `ON PACE FOR ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} · STREAK ×${h.streak}`, 850, 112, `bold 14px ${FONT_SANS}`, COLORS.gold);
}

export function drawPlan(ctx, h) {
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(14, 598, VIEW.width - 28, 30);
  text(ctx, 'PLAN', 28, 613, `bold 15px ${FONT_SANS}`, COLORS.gold);
  text(ctx, huntPlan(h), 76, 613, `15px ${FONT_SANS}`, COLORS.cream);
}

function toolCard(ctx, x, key, name, count, line, active, empty) {
  ctx.fillStyle = active ? 'rgba(143,227,255,0.22)' : 'rgba(255,240,210,0.07)';
  ctx.fillRect(x, 636, 300, 62);
  ctx.strokeStyle = active ? COLORS.lens : empty ? 'rgba(255,255,255,0.15)' : COLORS.goldDeep;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, 636, 300, 62);
  ctx.fillStyle = empty ? '#555' : COLORS.gold;
  ctx.fillRect(x + 10, 646, 34, 42);
  text(ctx, key, x + 27, 667, `bold 22px ${FONT_SANS}`, '#2a1a10', 'center');
  text(ctx, `${name} ${count}`, x + 56, 655, `bold 15px ${FONT_SANS}`, empty ? '#888' : COLORS.cream);
  text(ctx, line, x + 56, 678, `13px ${FONT_SANS}`, COLORS.dim);
}

export function drawToolbar(ctx, h) {
  toolCard(ctx, 14, '1', 'LENS', `×${h.lens.charges}`, `circles a ${HUNT.lensRadius * 2} px area with a difference`, h.time < h.lens.until, h.lens.charges === 0);
  toolCard(ctx, 324, '2', 'VARNISH', `×${h.varnish.charges}`, `dries his brush: clock stops ${HUNT.varnishSeconds} s`, h.time < h.varnish.until, h.varnish.charges === 0);
  toolCard(ctx, 634, '3', 'BLINK', '(hold)', `flips the copy · his brush ×${HUNT.blinkBrushSpeed}`, h.blink, false);
  ctx.fillStyle = 'rgba(255,240,210,0.07)';
  ctx.fillRect(944, 636, 322, 62);
  text(ctx, 'CLICK either painting where they differ', 956, 655, `bold 14px ${FONT_SANS}`, COLORS.cream);
  text(ctx, `find +${HUNT.findScore} · quick +60 · snatch +${HUNT.snatchBonus} · miss ${HUNT.missScore}`, 956, 678, `13px ${FONT_SANS}`, COLORS.dim);
}

/** The count tiles along the bottom: the size of the game, in big numbers. */
export function drawTiles(ctx) {
  const tiles = [
    ['8', 'REAL PLACES'],
    [String(PUZZLES), 'PUZZLES'],
    [String(DIFF_KINDS.length), 'DIFFERENCE KINDS'],
    [String(OBJECT_KINDS.length), 'OBJECT TYPES'],
    [`${HUNT.diffMin}–${HUNT.diffMax}`, 'DIFFERENCES EACH'],
    ['3', 'TOOLS'],
    [String(PUZZLES * 3), 'STARS'],
  ];
  const w = (VIEW.width - 28 - (tiles.length - 1) * 8) / tiles.length;
  tiles.forEach(([big, small], i) => {
    const x = 14 + i * (w + 8);
    ctx.fillStyle = 'rgba(232,193,112,0.12)';
    ctx.fillRect(x, 712, w, 74);
    ctx.strokeStyle = 'rgba(232,193,112,0.45)';
    ctx.strokeRect(x, 712, w, 74);
    text(ctx, big, x + w / 2, 740, `bold 30px ${FONT_SERIF}`, COLORS.gold, 'center');
    text(ctx, small, x + w / 2, 769, `bold 12px ${FONT_SANS}`, COLORS.cream, 'center');
  });
}
