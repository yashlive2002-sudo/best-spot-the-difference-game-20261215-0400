// The gallery map (pick a set and a puzzle, with a preview) and the verdict card after a hunt.
import { COLORS, FONT_SANS, FONT_SERIF, PUZZLES, PUZZLES_PER_SET, SETS, VIEW, PANEL } from './config.js';
import { SCENES } from './scenes.js';
import { puzzleSpec } from './puzzle.js';
import { setOpen, totalStars, UNLOCK_CLEARS } from './progress.js';
import { drawTiles } from './hud.js';

function text(ctx, s, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export function drawWall(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, '#3a2418');
  g.addColorStop(1, '#1e130d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // damask stripes on the gallery wall
  ctx.fillStyle = 'rgba(255,220,160,0.035)';
  for (let x = 0; x < VIEW.width; x += 48) ctx.fillRect(x, 0, 20, VIEW.height);
}

export const TILE = { x0: 250, y0: 170, w: 30, h: 50, gap: 3, row: 58 };

/** The map: eight places, fifteen paintings each, stars earned, and a preview of the chosen one. */
export function drawMap(ctx, view) {
  const { stars, selected, preview, time } = view;
  drawWall(ctx);
  text(ctx, 'FORGERY PROOF', 40, 52, `bold 44px ${FONT_SERIF}`, COLORS.gold);
  text(ctx, 'A forger has copied eight evenings in eight real places. Prove each copy false before his restorer paints the evidence back.', 40, 92, `16px ${FONT_SANS}`, COLORS.cream);
  text(ctx, `${totalStars(stars)} OF ${PUZZLES * 3} STARS · a set opens after ${UNLOCK_CLEARS} clears in the one before`, 40, 120, `bold 14px ${FONT_SANS}`, COLORS.dim);

  for (let set = 0; set < SETS; set += 1) {
    const y = TILE.y0 + set * TILE.row;
    const open = setOpen(stars, set);
    text(ctx, `${set + 1}. ${SCENES[set].name}`, 40, y + 16, `bold 14px ${FONT_SANS}`, open ? COLORS.cream : '#6d5f52');
    text(ctx, SCENES[set].country, 40, y + 36, `12px ${FONT_SANS}`, open ? COLORS.dim : '#5a4e44');
    for (let i = 0; i < PUZZLES_PER_SET; i += 1) {
      const n = set * PUZZLES_PER_SET + i;
      const x = TILE.x0 + i * (TILE.w + TILE.gap);
      const isSel = n === selected;
      ctx.fillStyle = !open ? 'rgba(255,255,255,0.04)' : stars[n] > 0 ? 'rgba(232,193,112,0.28)' : 'rgba(255,240,210,0.1)';
      ctx.fillRect(x, y, TILE.w, TILE.h);
      if (isSel) {
        ctx.strokeStyle = `rgba(255,224,138,${0.7 + 0.3 * Math.sin(time * 5)})`;
        ctx.lineWidth = 3;
        ctx.strokeRect(x - 1.5, y - 1.5, TILE.w + 3, TILE.h + 3);
      }
      text(ctx, String(n + 1), x + TILE.w / 2, y + 16, `bold 12px ${FONT_SANS}`, open ? COLORS.cream : '#5a4e44', 'center');
      text(ctx, open ? '★'.repeat(stars[n]) || '·' : '—', x + TILE.w / 2, y + 36, `10px ${FONT_SANS}`, COLORS.gold, 'center');
    }
  }

  // preview of the chosen painting
  const spec = puzzleSpec(selected);
  const px = 770;
  const py = 170;
  const scale = 0.78;
  ctx.fillStyle = '#b88a3a';
  ctx.fillRect(px - 10, py - 10, PANEL.width * scale + 20, PANEL.height * scale + 20);
  if (preview) ctx.drawImage(preview, px, py, PANEL.width * scale, PANEL.height * scale);
  const iy = py + PANEL.height * scale + 34;
  text(ctx, `PUZZLE ${selected + 1} · ${spec.scene.name.toUpperCase()}`, px, iy, `bold 17px ${FONT_SANS}`, COLORS.cream);
  text(ctx, `${spec.count} differences · restorer repaints every ${spec.repaintEvery} s · best ${'★'.repeat(stars[selected])}${'☆'.repeat(3 - stars[selected])}`, px, iy + 26, `14px ${FONT_SANS}`, COLORS.dim);
  const open = setOpen(stars, spec.set);
  text(ctx, open ? 'ENTER or CLICK to inspect · ARROWS choose' : 'LOCKED · clear more of the set before', px, iy + 56, `bold 16px ${FONT_SANS}`, open ? COLORS.gold : '#c77');
  drawTiles(ctx);
}

/** Which puzzle tile a click on the map hit, or -1. */
export function mapTileAt(sx, sy) {
  for (let set = 0; set < SETS; set += 1) {
    const y = TILE.y0 + set * TILE.row;
    if (sy < y || sy > y + TILE.h) continue;
    const i = Math.floor((sx - TILE.x0) / (TILE.w + TILE.gap));
    if (i >= 0 && i < PUZZLES_PER_SET && sx - TILE.x0 - i * (TILE.w + TILE.gap) <= TILE.w) return set * PUZZLES_PER_SET + i;
  }
  return -1;
}

/** The verdict after a hunt, laid over the paintings with every difference revealed. */
export function drawVerdict(ctx, h) {
  const total = h.puzzle.diffs.length;
  const x = VIEW.width / 2 - 250;
  const y = 236;
  ctx.fillStyle = 'rgba(20,10,5,0.88)';
  ctx.fillRect(x, y, 500, 250);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, 500, 250);
  const proven = h.found.size >= Math.ceil(total / 2);
  text(ctx, proven ? 'FORGERY PROVEN' : 'THE COPY PASSED', x + 250, y + 40, `bold 34px ${FONT_SERIF}`, proven ? COLORS.gold : '#c9a0a0', 'center');
  text(ctx, `${'★'.repeat(h.stars)}${'☆'.repeat(3 - h.stars)}`, x + 250, y + 86, `38px ${FONT_SANS}`, COLORS.found, 'center');
  text(ctx, `${h.found.size} of ${total} found · ${h.lost.size} repainted · ${h.misses.length} misses · ${h.finishedAt.toFixed(1)} s`, x + 250, y + 130, `16px ${FONT_SANS}`, COLORS.cream, 'center');
  text(ctx, `SCORE ${h.score}`, x + 250, y + 162, `bold 22px ${FONT_SANS}`, COLORS.gold, 'center');
  text(ctx, 'ENTER next painting · R retry · ESC gallery', x + 250, y + 212, `bold 15px ${FONT_SANS}`, COLORS.dim, 'center');
}
