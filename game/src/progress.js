// Stars earned per puzzle, kept in the browser between visits, and which sets are open.
import { PUZZLES, PUZZLES_PER_SET } from './config.js';

const KEY = 'forgery-proof-stars-v1';
/** A set opens once this many puzzles of the set before it are cleared. */
export const UNLOCK_CLEARS = 8;

export function loadStars() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (Array.isArray(raw) && raw.length === PUZZLES) return raw.map((v) => Number(v) || 0);
  } catch {
    // a private window or a bad value: start fresh
  }
  return new Array(PUZZLES).fill(0);
}

export function saveStars(stars) {
  try {
    localStorage.setItem(KEY, JSON.stringify(stars));
  } catch {
    // storage refused: progress lasts for this visit only
  }
}

export function setOpen(stars, set) {
  if (set === 0) return true;
  const prev = stars.slice((set - 1) * PUZZLES_PER_SET, set * PUZZLES_PER_SET);
  return prev.filter((s) => s > 0).length >= UNLOCK_CLEARS;
}

export function totalStars(stars) {
  return stars.reduce((a, b) => a + b, 0);
}
