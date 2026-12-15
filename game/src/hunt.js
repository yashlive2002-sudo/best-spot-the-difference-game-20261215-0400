// The rules of one hunt: clicks that find or miss, the restorer who walks to an unfound
// difference and paints it back when his clock runs out, the three tools, the score and stars.
import { HUNT, PANEL, clamp } from './config.js';
import { makeRandom } from './random.js';
import { repaintDifference } from './puzzle.js';

export function newHunt(puzzle) {
  const rng = makeRandom(puzzle.spec.seed ^ 0xa11);
  const h = {
    puzzle,
    rng,
    time: 0,
    found: new Map(), // diff index -> { at, score }
    lost: new Set(),
    misses: [],
    score: 0,
    streak: 0,
    lastFindAt: 0,
    lens: { charges: HUNT.lensCharges, until: -1, x: 0, y: 0 },
    varnish: { charges: HUNT.varnishCharges, until: -1 },
    blink: false,
    effects: [],
    restorer: { clock: puzzle.spec.repaintEvery, target: -1, x: PANEL.width / 2, fromX: PANEL.width / 2, cycle: puzzle.spec.repaintEvery, stroke: 0 },
    done: false,
  };
  aimRestorer(h, true);
  return h;
}

export function unfound(h) {
  return h.puzzle.diffs.map((_, i) => i).filter((i) => !h.found.has(i) && !h.lost.has(i));
}

/** Sends the restorer to a new unfound difference; a fresh cycle resets his clock. */
function aimRestorer(h, fresh) {
  const open = unfound(h);
  const r = h.restorer;
  r.fromX = r.x;
  if (open.length === 0) { r.target = -1; return; }
  r.target = h.rng.pick(open);
  if (fresh) { r.cycle = h.puzzle.spec.repaintEvery; r.clock = r.cycle; }
  else { r.clock = Math.max(r.clock, 5); r.cycle = r.clock; }
}

function effect(h, kind, x, y, text) {
  h.effects.push({ kind, x, y, text, at: h.time });
}

/** Advances the hunt by dt seconds. */
export function updateHunt(h, dt) {
  if (h.done) return;
  h.time += dt;
  const r = h.restorer;
  const frozen = h.time < h.varnish.until;
  if (!frozen && r.target >= 0) {
    r.clock -= dt * (h.blink ? HUNT.blinkBrushSpeed : 1);
    const target = h.puzzle.diffs[r.target];
    const progress = clamp(1 - r.clock / r.cycle, 0, 1);
    r.x = r.fromX + (target.x - r.fromX) * Math.min(1, progress * 1.25);
    r.stroke += dt;
    if (r.clock <= 0) {
      h.lost.add(r.target);
      repaintDifference(h.puzzle, target);
      effect(h, 'lost', target.x, target.y, 'REPAINTED');
      h.streak = 0;
      aimRestorer(h, true);
    }
  }
  h.effects = h.effects.filter((e) => h.time - e.at < 2.4);
  if (unfound(h).length === 0) finish(h);
}

/** A click at (x, y) in panel space on either panel. Returns 'found', 'miss' or 'again'. */
export function clickPanel(h, x, y) {
  if (h.done) return 'none';
  let best = -1;
  let bestDist = Infinity;
  h.puzzle.diffs.forEach((d, i) => {
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r + 6 && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0 && (h.found.has(best) || h.lost.has(best))) return 'again';
  if (best < 0) {
    h.misses.push({ x, y, at: h.time });
    h.restorer.clock -= HUNT.missPenalty;
    h.score += HUNT.missScore;
    h.streak = 0;
    effect(h, 'miss', x, y, `MISS · BRUSH −${HUNT.missPenalty}s`);
    return 'miss';
  }
  const d = h.puzzle.diffs[best];
  const quick = Math.max(0, Math.round(60 - (h.time - h.lastFindAt) * 4));
  h.streak += 1;
  let gain = HUNT.findScore + quick + (h.streak - 1) * 20;
  const snatched = best === h.restorer.target;
  if (snatched) gain += HUNT.snatchBonus;
  h.score += gain;
  h.lastFindAt = h.time;
  h.found.set(best, { at: h.time, score: gain });
  effect(h, 'found', d.x, d.y, snatched ? `SNATCHED FROM THE BRUSH +${gain}` : `${d.label} +${gain}`);
  if (snatched) aimRestorer(h, false);
  return 'found';
}

/** LENS: circles an area that holds an unfound difference, for a few seconds. */
export function useLens(h) {
  const open = unfound(h);
  if (h.done || h.lens.charges <= 0 || open.length === 0) return false;
  const d = h.puzzle.diffs[h.rng.pick(open)];
  const a = h.rng.range(0, Math.PI * 2);
  const off = h.rng.range(0, HUNT.lensRadius - d.r * 0.6);
  h.lens = { charges: h.lens.charges - 1, until: h.time + HUNT.lensSeconds, x: d.x + Math.cos(a) * off, y: d.y + Math.sin(a) * off };
  return true;
}

/** VARNISH: the restorer's brush dries; his clock stops for a few seconds. */
export function useVarnish(h) {
  if (h.done || h.varnish.charges <= 0) return false;
  h.varnish = { charges: h.varnish.charges - 1, until: h.time + HUNT.varnishSeconds };
  return true;
}

function finish(h) {
  h.done = true;
  const total = h.puzzle.diffs.length;
  const lost = h.lost.size;
  const missCount = h.misses.length;
  h.stars = lost === 0 && missCount <= 2 ? 3 : lost <= 1 && missCount <= 5 ? 2 : h.found.size >= total / 2 ? 1 : 0;
  h.finishedAt = h.time;
}

/** The PLAN line: where the restorer is heading and what each choice costs, in numbers. */
export function huntPlan(h) {
  const r = h.restorer;
  if (h.done || r.target < 0) return 'Every difference is settled.';
  const third = r.x < PANEL.width / 3 ? 'LEFT' : r.x < (PANEL.width * 2) / 3 ? 'MIDDLE' : 'RIGHT';
  const frozen = h.time < h.varnish.until;
  const clock = frozen ? `brush drying ${(h.varnish.until - h.time).toFixed(1)} s` : `repaint in ${Math.max(0, r.clock).toFixed(1)} s`;
  return `He is walking to the ${third} third · ${clock} · a miss costs ${HUNT.missPenalty} s · BLINK runs his brush ×${HUNT.blinkBrushSpeed} · snatch his target +${HUNT.snatchBonus}`;
}
