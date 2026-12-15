// Layout and tuning for Forgery Proof. Every number the screens and rules share lives here.

export const VIEW = { width: 1280, height: 800 };

/** The two painted panels: the original on the left, the suspect copy on the right. */
export const PANEL = { width: 600, height: 430, top: 150 };
export const PANEL_LEFT_X = 28;
export const PANEL_RIGHT_X = 652;

export const SETS = 8;
export const PUZZLES_PER_SET = 15;
export const PUZZLES = SETS * PUZZLES_PER_SET;

/** Rules of the hunt, eased from the first puzzle (t = 0) to the last (t = 1). */
export const HUNT = {
  diffMin: 5,
  diffMax: 12,
  repaintEarly: 18, // seconds between repaints on puzzle 1
  repaintLate: 11, // seconds between repaints on puzzle 120
  missPenalty: 3, // seconds a wrong click hands the restorer
  blinkBrushSpeed: 3, // the restorer's clock runs this many times faster while BLINK is held
  varnishSeconds: 8,
  lensSeconds: 4,
  lensRadius: 70,
  lensCharges: 2,
  varnishCharges: 1,
  findScore: 100,
  snatchBonus: 60,
  missScore: -25,
};

/** How loud each kind of difference is, eased from obvious (t = 0) to subtle (t = 1). */
export const SUBTLETY = {
  hueEarly: 150,
  hueLate: 38,
  sizeEarly: 1.5,
  sizeLate: 1.2,
  moveEarly: 30,
  moveLate: 14,
  rotateEarly: 0.55,
  rotateLate: 0.24,
};

export const FONT_SERIF = 'Georgia, "Times New Roman", serif';
export const FONT_SANS = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';

export const COLORS = {
  wall: '#2a1c16',
  banner: '#5a1e1a',
  gold: '#e8c170',
  goldDeep: '#a87a2c',
  cream: '#f6ead2',
  dim: '#b9a58a',
  found: '#ffd75e',
  lost: '#9aa0a8',
  miss: '#ff5a4a',
  lens: '#8fe3ff',
};

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}
