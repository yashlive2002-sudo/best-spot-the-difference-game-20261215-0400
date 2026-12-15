// The nine kinds of difference a forger slips into the copy, and how a puzzle picks its set:
// spread over the canvas, never two on one object, louder on early puzzles and quieter later.
import { SUBTLETY, PANEL, lerp } from './config.js';
import { COUNTED, FLIPPABLE } from './scenes.js';
import { objectSpot } from './painter.js';

export const DIFF_KINDS = [
  { id: 'colour', label: 'RECOLOURED' },
  { id: 'missing', label: 'PAINTED OUT' },
  { id: 'extra', label: 'ADDED' },
  { id: 'size', label: 'RESIZED' },
  { id: 'flip', label: 'MIRRORED' },
  { id: 'move', label: 'SHIFTED' },
  { id: 'count', label: 'MISCOUNTED' },
  { id: 'style', label: 'RESTYLED' },
  { id: 'tilt', label: 'TILTED' },
];

/** Which difference kinds fit an object. */
function kindsFor(o) {
  const list = ['colour', 'missing', 'size', 'move'];
  if (FLIPPABLE.has(o.kind)) list.push('flip');
  if (COUNTED.has(o.kind)) list.push('count', 'count');
  if (o.kind === 'house' || o.kind === 'tower' || o.kind === 'boat') list.push('style');
  if (o.kind !== 'house' && o.kind !== 'tower') list.push('tilt');
  return list;
}

/** Applies difference `d` to the copy's object `o` (mutates o). */
function applyDiff(o, d, t, rng) {
  switch (d.kind) {
    case 'colour': {
      const delta = lerp(SUBTLETY.hueEarly, SUBTLETY.hueLate, t) * (rng.chance(0.5) ? 1 : -1);
      if (o.kind === 'house' && rng.chance(0.5)) { o.roof = { ...o.roof, hue: (o.roof.hue + delta + 360) % 360, sat: Math.max(o.roof.sat, 40) }; d.part = 'roof'; }
      else { o.hue = (o.hue + delta + 360) % 360; if (o.sat < 30) { o.sat = 60; } }
      break;
    }
    case 'missing': o.hidden = true; break;
    case 'size': o.s *= rng.chance(0.5) ? lerp(SUBTLETY.sizeEarly, SUBTLETY.sizeLate, t) : 1 / lerp(SUBTLETY.sizeEarly, SUBTLETY.sizeLate, t); break;
    case 'flip': o.flip = !o.flip; break;
    case 'move': o.x += lerp(SUBTLETY.moveEarly, SUBTLETY.moveLate, t) * (o.x > PANEL.width / 2 ? -1 : 1); break;
    case 'count': o.n = o.n >= 4 ? o.n - 1 : o.n + 1; break;
    case 'style': o.variant = o.kind === 'house' ? (o.variant + 1) % 3 : 1 - o.variant; break;
    case 'tilt': o.rot += lerp(SUBTLETY.rotateEarly, SUBTLETY.rotateLate, t) * (rng.chance(0.5) ? 1 : -1); break;
    default: break;
  }
}

/**
 * Picks `count` differences for a laid-out scene and returns { left, right, diffs }: the original's
 * objects, the copy's objects, and each difference with where it reads and how big its target is.
 */
export function makeDifferences(layout, count, t, rng) {
  const left = layout.objects.map((o) => ({ ...o, roof: { ...o.roof } }));
  const right = layout.objects.map((o) => ({ ...o, roof: { ...o.roof } }));
  const diffs = [];
  const taken = [];
  const farEnough = (spot) => taken.every((s) => Math.hypot(s.x - spot.x, s.y - spot.y) > s.r + spot.r + 8);

  // Prefer a spread: shuffle candidates, then take them while they keep apart.
  const order = rng.shuffle(left.map((_, i) => i));
  for (const index of order) {
    if (diffs.length >= count - 1) break;
    const o = right[index];
    const spot = objectSpot(o);
    if (!farEnough(spot)) continue;
    const kind = rng.pick(kindsFor(o));
    const d = { kind, index, ...spot, label: DIFF_KINDS.find((k) => k.id === kind).label, objectKind: o.kind };
    applyDiff(o, d, t, rng);
    if (kind === 'size' || kind === 'move') Object.assign(d, mergeSpot(spot, objectSpot(o)));
    diffs.push(d);
    taken.push(d);
  }
  // One thing the forger added that the original never had.
  for (let tries = 0; tries < 40 && diffs.length < count; tries += 1) {
    const ground = rng.chance(0.6);
    const extra = ground
      ? { kind: rng.pick(['flowerpot', 'cat', 'barrel']), x: rng.range(40, PANEL.width - 40), y: rng.range(layout.horizonY + 90, PANEL.height - 30), s: 40, hue: rng.range(0, 360), sat: 65, lit: 55, roof: { hue: 20, sat: 40, lit: 30 }, flip: rng.chance(0.5), rot: 0, n: 3, variant: 0 }
      : { kind: rng.pick(['bird', 'kite']), x: rng.range(40, PANEL.width - 40), y: rng.range(40, layout.horizonY - 60), s: 22, hue: rng.range(0, 360), sat: 70, lit: 55, roof: { hue: 20, sat: 40, lit: 30 }, flip: rng.chance(0.5), rot: 0, n: 3, variant: 0 };
    const spot = objectSpot(extra);
    if (!farEnough(spot)) continue;
    right.push(extra);
    const ghost = { ...extra, hidden: true };
    left.push(ghost);
    diffs.push({ kind: 'extra', index: right.length - 1, ...spot, label: 'ADDED', objectKind: extra.kind });
    taken.push(spot);
  }
  // Depth order for both copies, keeping each difference pointed at its object.
  const byDepth = right.map((o, i) => i).sort((a, b) => right[a].y - right[b].y || a - b);
  const where = new Map(byDepth.map((oldIndex, newIndex) => [oldIndex, newIndex]));
  const sortedLeft = byDepth.map((i) => left[i]);
  const sortedRight = byDepth.map((i) => right[i]);
  for (const d of diffs) d.index = where.get(d.index);
  return { left: sortedLeft, right: sortedRight, diffs };
}

function mergeSpot(a, b) {
  const x = (a.x + b.x) / 2;
  const y = (a.y + b.y) / 2;
  const r = Math.min(46, Math.max(a.r, b.r) + Math.hypot(a.x - b.x, a.y - b.y) / 2);
  return { x, y, r };
}
