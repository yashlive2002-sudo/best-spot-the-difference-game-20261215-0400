// The eight real places the paintings show, and how a painting of each is laid out from a seed.
// A scene is a backdrop (sky, sun, far land, water) plus 26 to 34 objects in rows that grow
// larger toward the viewer, so the panels read with depth.
import { PANEL } from './config.js';
import { makeRandom } from './random.js';

export const SCENES = [
  {
    id: 'hallstatt', name: 'Hallstatt Lakeside', country: 'Austria',
    sky: ['#f7b07a', '#ffe3b0'], sun: '#fff1c4', far: '#7d6a8c', mid: '#4f6b5a', ground: '#6b7d4a',
    water: '#5f8fa3', peaks: 'steep', horizon: 0.42,
    walls: [[38, 60, 80], [18, 55, 72], [200, 25, 78], [48, 70, 70]], roofs: [[12, 45, 32], [25, 30, 28]],
    land: ['house', 'house', 'house', 'tower', 'pine', 'pine', 'flowerpot', 'bench', 'barrel', 'cat'],
    shore: ['boat', 'swan', 'boat'], sky_: ['bird'],
  },
  {
    id: 'alfama', name: 'Alfama Hill, Lisbon', country: 'Portugal',
    sky: ['#f39b6b', '#ffd9a0'], sun: '#ffe9b8', far: '#b98a76', mid: '#a77a5d', ground: '#c9a27a',
    water: '#6d9cb5', peaks: 'roofs', horizon: 0.36,
    walls: [[45, 75, 78], [8, 60, 70], [195, 40, 70], [55, 80, 82]], roofs: [[14, 60, 45], [10, 55, 40]],
    land: ['house', 'house', 'house', 'cart', 'lamppost', 'umbrella', 'cat', 'flowerpot', 'flag', 'tree'],
    shore: ['boat'], sky_: ['bird', 'kite'],
  },
  {
    id: 'oia', name: 'Oia Steps, Santorini', country: 'Greece',
    sky: ['#f08a7a', '#ffd2a6'], sun: '#fff0c0', far: '#8a6e7e', mid: '#c9b7a0', ground: '#e9dcc4',
    water: '#3f7fb0', peaks: 'cliff', horizon: 0.5,
    walls: [[40, 30, 95], [30, 25, 92], [200, 20, 93]], roofs: [[212, 75, 45], [205, 70, 50]],
    land: ['house', 'house', 'house', 'tower', 'umbrella', 'cat', 'flowerpot', 'flowerpot', 'bench'],
    shore: ['boat', 'boat'], sky_: ['bird'],
  },
  {
    id: 'gion', name: 'Gion Lane, Kyoto', country: 'Japan',
    sky: ['#f4a26e', '#ffe0b5'], sun: '#fff2cc', far: '#7c6a86', mid: '#5c5a4a', ground: '#8c7a62',
    water: '#6f8f9a', peaks: 'hills', horizon: 0.34,
    walls: [[28, 35, 38], [20, 30, 30], [35, 40, 55]], roofs: [[210, 10, 28], [30, 10, 22]],
    land: ['house', 'house', 'tower', 'tree', 'tree', 'umbrella', 'cat', 'bench', 'flag', 'flowerpot'],
    shore: [], sky_: ['bird', 'kite'],
  },
  {
    id: 'bruges', name: 'Rozenhoedkaai, Bruges', country: 'Belgium',
    sky: ['#e98f73', '#ffd7ac'], sun: '#ffeec4', far: '#8a7088', mid: '#6d5a56', ground: '#7a6a56',
    water: '#4f7e8a', peaks: 'roofs', horizon: 0.4,
    walls: [[12, 50, 45], [25, 45, 55], [8, 40, 38], [35, 35, 62]], roofs: [[0, 0, 25], [15, 30, 30]],
    land: ['house', 'house', 'house', 'tower', 'tree', 'bench', 'flowerpot', 'lamppost', 'cart'],
    shore: ['boat', 'swan', 'swan'], sky_: ['bird'],
  },
  {
    id: 'bryggen', name: 'Bryggen Wharf, Bergen', country: 'Norway',
    sky: ['#e7a07f', '#ffdcb8'], sun: '#fff0d0', far: '#6f7a90', mid: '#3f5a52', ground: '#6a5a48',
    water: '#46708a', peaks: 'steep', horizon: 0.38,
    walls: [[5, 70, 45], [40, 85, 55], [30, 30, 85], [12, 75, 55]], roofs: [[10, 20, 25], [0, 0, 30]],
    land: ['house', 'house', 'house', 'barrel', 'barrel', 'flag', 'pine', 'cart', 'cat'],
    shore: ['boat', 'boat'], sky_: ['bird'],
  },
  {
    id: 'chefchaouen', name: 'Blue Medina, Chefchaouen', country: 'Morocco',
    sky: ['#f2a66b', '#ffe2b0'], sun: '#fff2c8', far: '#9a7c84', mid: '#7f8fb5', ground: '#c9ad8a',
    water: '#5f8fa3', peaks: 'hills', horizon: 0.3,
    walls: [[210, 60, 70], [200, 55, 78], [220, 45, 62]], roofs: [[30, 30, 80], [210, 40, 60]],
    land: ['house', 'house', 'house', 'flowerpot', 'flowerpot', 'cat', 'cart', 'umbrella', 'barrel', 'tree'],
    shore: [], sky_: ['bird'],
  },
  {
    id: 'vernazza', name: 'Vernazza Harbour', country: 'Italy',
    sky: ['#ee9670', '#ffdcae'], sun: '#fff1c8', far: '#8a7486', mid: '#5f7652', ground: '#b49a74',
    water: '#3d86a8', peaks: 'cliff', horizon: 0.44, region: 'Cinque Terre, Italy',
    walls: [[30, 80, 65], [10, 65, 62], [50, 85, 70], [355, 55, 70]], roofs: [[15, 50, 40], [20, 40, 35]],
    land: ['house', 'house', 'house', 'tower', 'umbrella', 'flowerpot', 'cat', 'flag'],
    shore: ['boat', 'boat', 'boat'], sky_: ['bird', 'kite'],
  },
];

/** Every kind of object a painting can hold; the hunt counts them on the title screen. */
export const OBJECT_KINDS = [
  'house', 'tower', 'tree', 'pine', 'boat', 'umbrella', 'flag', 'cart',
  'barrel', 'cat', 'bench', 'flowerpot', 'lamppost', 'kite', 'bird', 'swan',
];

/** Kinds that have a count (windows, stripes, hoops, slats, tiers) a difference can change. */
export const COUNTED = new Set(['house', 'tower', 'pine', 'umbrella', 'flag', 'barrel', 'bench', 'flowerpot', 'boat', 'cart']);
/** Kinds whose mirror image looks different, so a flip is a fair difference. */
export const FLIPPABLE = new Set(['boat', 'flag', 'cart', 'cat', 'lamppost', 'bird', 'swan', 'kite', 'tree', 'bench']);

function hslOf(triple, rng) {
  const [h, s, l] = triple;
  return { hue: (h + rng.range(-8, 8) + 360) % 360, sat: s, lit: l + rng.range(-5, 5) };
}

/**
 * Lays out one painting: rows of objects from the horizon down, each row larger than the last.
 * Returns plain objects { kind, x, y, s, hue, sat, lit, roof, flip, rot, n, variant } in panel space.
 */
export function layoutScene(scene, seed) {
  const rng = makeRandom(seed);
  const horizonY = PANEL.height * scene.horizon;
  const objects = [];
  const hasWater = scene.shore.length > 0;
  const waterTop = horizonY + 8;
  const waterBottom = hasWater ? horizonY + 70 : horizonY;

  const add = (kind, x, y, s) => {
    const wall = hslOf(rng.pick(scene.walls), rng);
    const roof = hslOf(rng.pick(scene.roofs), rng);
    const o = { kind, x, y, s, hue: wall.hue, sat: wall.sat, lit: wall.lit, roof, flip: rng.chance(0.5), rot: 0, n: 3, variant: 0 };
    if (kind === 'house') { o.n = rng.int(2, 6); o.variant = rng.int(0, 2); }
    else if (kind === 'tower') { o.n = rng.int(2, 4); o.variant = rng.int(0, 1); }
    else if (kind === 'pine') { o.n = rng.int(3, 5); o.hue = rng.range(110, 150); o.sat = 35; o.lit = 30; }
    else if (kind === 'tree') { o.hue = scene.id === 'gion' ? rng.range(5, 30) : rng.range(80, 130); o.sat = 55; o.lit = 38; o.n = rng.int(3, 6); }
    else if (kind === 'umbrella') { o.n = rng.int(4, 7); o.hue = rng.range(0, 360); o.sat = 70; o.lit = 55; }
    else if (kind === 'flag') { o.n = rng.int(2, 4); o.hue = rng.range(0, 360); o.sat = 70; o.lit = 50; }
    else if (kind === 'barrel') { o.n = rng.int(2, 4); o.hue = 28; o.sat = 50; o.lit = 38; }
    else if (kind === 'bench') { o.n = rng.int(2, 4); o.hue = 25; o.sat = 45; o.lit = 35; }
    else if (kind === 'flowerpot') { o.n = rng.int(2, 5); o.hue = rng.range(0, 360); o.sat = 80; o.lit = 60; }
    else if (kind === 'boat') { o.n = rng.int(1, 3); o.hue = rng.range(0, 360); o.sat = 65; o.lit = 50; o.variant = rng.int(0, 1); }
    else if (kind === 'cart') { o.n = rng.int(3, 5); o.hue = rng.range(0, 360); o.sat = 65; o.lit = 52; }
    else if (kind === 'cat') { o.hue = rng.pick([25, 30, 0, 210]); o.sat = rng.pick([60, 10, 0]); o.lit = rng.pick([45, 25, 80]); }
    else if (kind === 'kite' || kind === 'bird') { o.hue = rng.range(0, 360); o.sat = 70; o.lit = 55; o.rot = rng.range(-0.3, 0.3); }
    else if (kind === 'swan') { o.hue = 40; o.sat = 20; o.lit = 95; }
    else if (kind === 'lamppost') { o.hue = 210; o.sat = 10; o.lit = 22; }
    objects.push(o);
    return o;
  };

  // A skyline of buildings just under the horizon, then rows that come forward.
  const rows = hasWater
    ? [
        { y: horizonY + 4, s: 34, kinds: ['house', 'house', 'tower', 'house', 'pine'], count: 9 },
        { y: waterBottom - 10, s: 34, kinds: scene.shore, count: 3, water: true },
        { y: waterBottom + 50, s: 54, kinds: scene.land, count: 7 },
        { y: waterBottom + 108, s: 66, kinds: scene.land, count: 6 },
        { y: PANEL.height - 12, s: 78, kinds: scene.land.filter((k) => k !== 'house' && k !== 'tower'), count: 5 },
      ]
    : [
        { y: horizonY + 4, s: 38, kinds: ['house', 'house', 'tower', 'house', 'tree'], count: 10 },
        { y: horizonY + 66, s: 54, kinds: scene.land, count: 8 },
        { y: horizonY + 134, s: 66, kinds: scene.land, count: 7 },
        { y: Math.min(PANEL.height - 12, horizonY + 206), s: 78, kinds: scene.land.filter((k) => k !== 'house' && k !== 'tower'), count: 6 },
      ];
  // A village climbing the far slope: small houses in two staggered tiers above the skyline.
  const tiers = scene.peaks === 'roofs' ? 1 : 2;
  for (let tier = 0; tier < tiers; tier += 1) {
    const count = 11 - tier * 2;
    const step = PANEL.width / count;
    for (let i = 0; i < count; i += 1) {
      if (rng.chance(0.25)) continue;
      const x = step * (i + 0.5 + (tier % 2) * 0.5) + rng.range(-step * 0.2, step * 0.2);
      if (x > PANEL.width - 12) continue;
      add(rng.chance(0.85) ? 'house' : 'tower', x, horizonY - 12 - tier * 22 + rng.range(-3, 3), 22 - tier * 3);
    }
  }
  for (const row of rows) {
    const step = PANEL.width / row.count;
    for (let i = 0; i < row.count; i += 1) {
      const x = step * (i + 0.5) + rng.range(-step * 0.22, step * 0.22);
      add(rng.pick(row.kinds), x, row.y + rng.range(-4, 4), row.s * rng.range(0.88, 1.1));
    }
  }
  // A few things in the sky.
  for (let i = 0; i < 3; i += 1) {
    const kind = rng.pick(scene.sky_);
    add(kind, rng.range(40, PANEL.width - 40), rng.range(30, horizonY - 70), kind === 'kite' ? 30 : 18);
  }
  // Painted back to front, so nearer things overlap farther ones.
  objects.sort((a, b) => a.y - b.y);
  return { scene, horizonY, waterTop, waterBottom, hasWater, objects, seed };
}
