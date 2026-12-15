// Draws the two framed paintings and everything on them: found rings, repainted marks, misses,
// the lens, the BLINK swap and the restorer himself walking the copy with his ladder and brush.
import { COLORS, FONT_SANS, FONT_SERIF, PANEL, PANEL_LEFT_X, PANEL_RIGHT_X } from './config.js';

function frame(ctx, x, label) {
  const y = PANEL.top;
  const g = ctx.createLinearGradient(x - 16, y - 16, x + PANEL.width + 16, y + PANEL.height + 16);
  g.addColorStop(0, '#f3d27a');
  g.addColorStop(0.5, '#a5762a');
  g.addColorStop(1, '#e9c063');
  ctx.fillStyle = g;
  ctx.fillRect(x - 14, y - 14, PANEL.width + 28, PANEL.height + 28);
  ctx.strokeStyle = 'rgba(60,30,5,0.6)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 6, y - 6, PANEL.width + 12, PANEL.height + 12);
  // brass plaque
  ctx.fillStyle = '#2a1a10';
  ctx.fillRect(x + PANEL.width / 2 - 90, y - 24, 180, 22);
  ctx.strokeStyle = COLORS.gold;
  ctx.strokeRect(x + PANEL.width / 2 - 90, y - 24, 180, 22);
  ctx.fillStyle = COLORS.gold;
  ctx.font = `bold 13px ${FONT_SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + PANEL.width / 2, y - 13);
}

function ring(ctx, x, y, r, color, width, dash) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function foundMark(ctx, d, age, number) {
  const pop = age < 0.35 ? 1 + (0.35 - age) * 1.6 : 1;
  const r = (d.r + 4) * pop;
  ctx.save();
  ctx.shadowColor = 'rgba(255,210,80,0.9)';
  ctx.shadowBlur = 12;
  ring(ctx, d.x, d.y, r, COLORS.found, 4);
  ctx.restore();
  ring(ctx, d.x, d.y, r + 3, 'rgba(60,30,0,0.55)', 1.5);
  // numbered tag
  const tx = d.x + r * 0.72;
  const ty = d.y - r * 0.72;
  ctx.fillStyle = COLORS.found;
  ctx.beginPath();
  ctx.arc(tx, ty, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2208';
  ctx.font = `bold 11px ${FONT_SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(number), tx, ty + 0.5);
}

function lostMark(ctx, d) {
  ring(ctx, d.x, d.y, d.r + 2, 'rgba(210,215,225,0.85)', 2.5, [5, 4]);
  ctx.fillStyle = 'rgba(40,40,50,0.75)';
  ctx.fillRect(d.x - 36, d.y + d.r + 2, 72, 14);
  ctx.fillStyle = '#e6e8ee';
  ctx.font = `bold 10px ${FONT_SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('REPAINTED', d.x, d.y + d.r + 9.5);
}

/** The restorer: a little figure in a smock with a ladder on his shoulder and a wet brush. */
function restorerFigure(ctx, x, clock, cycle, frozen, time) {
  const y = PANEL.height - 6;
  const walk = Math.sin(time * 9) * (frozen ? 0 : 2.2);
  const urgent = !frozen && clock < 3;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(20,8,2,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // ladder
  ctx.strokeStyle = '#8a5a2a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-22, -50); ctx.lineTo(10, -18);
  ctx.moveTo(-16, -56); ctx.lineTo(16, -24);
  for (let i = 0; i < 5; i += 1) { ctx.moveTo(-19 + i * 7, -53 + i * 7); ctx.lineTo(-13 + i * 7, -59 + i * 7 + 6); }
  ctx.stroke();
  // legs
  ctx.strokeStyle = '#2b2430';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-3, -16); ctx.lineTo(-4 - walk, 0);
  ctx.moveTo(3, -16); ctx.lineTo(4 + walk, 0);
  ctx.stroke();
  // smock
  ctx.fillStyle = '#e9e2d0';
  ctx.beginPath();
  ctx.moveTo(-9, -36); ctx.lineTo(9, -36); ctx.lineTo(11, -14); ctx.lineTo(-11, -14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(200,60,40,0.8)';
  ctx.fillRect(-6, -26, 3, 3);
  ctx.fillStyle = 'rgba(40,110,200,0.8)';
  ctx.fillRect(3, -22, 3, 3);
  // head, beret, face
  ctx.fillStyle = '#f0c49a';
  ctx.beginPath();
  ctx.arc(0, -43, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a1f2a';
  ctx.beginPath();
  ctx.ellipse(-1, -49, 8, 3.5, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1a10';
  ctx.fillRect(-3.5, -44, 1.6, 1.6);
  ctx.fillRect(2, -44, 1.6, 1.6);
  ctx.fillRect(-2.5, -39.5, 5, 1.2); // moustache
  // brush arm, raised as the clock runs out
  const lift = urgent ? -0.9 - Math.sin(time * 14) * 0.25 : -0.3;
  ctx.save();
  ctx.translate(8, -32);
  ctx.rotate(lift);
  ctx.strokeStyle = '#e9e2d0';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(12, 0); ctx.stroke();
  ctx.strokeStyle = '#6b4220';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(26, 0); ctx.stroke();
  ctx.fillStyle = urgent ? '#ff6a3a' : '#c8502a';
  ctx.beginPath(); ctx.ellipse(28, 0, 4, 2.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // his clock in a speech tag above him
  ctx.fillStyle = frozen ? 'rgba(90,160,200,0.92)' : urgent ? 'rgba(200,50,30,0.95)' : 'rgba(40,20,10,0.85)';
  ctx.fillRect(-34, -84, 68, 20);
  ctx.fillStyle = '#fff6e0';
  ctx.font = `bold 12px ${FONT_SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(frozen ? 'DRYING…' : `${Math.max(0, clock).toFixed(1)} s`, 0, -74);
  ctx.restore();
}

function effects(ctx, h, x0) {
  for (const e of h.effects) {
    const age = h.time - e.at;
    const a = Math.max(0, 1 - age / 2.4);
    const lift = age * 18;
    if (e.kind === 'miss') {
      ctx.strokeStyle = `rgba(255,90,74,${a})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x0 + e.x - 10, PANEL.top + e.y - 10); ctx.lineTo(x0 + e.x + 10, PANEL.top + e.y + 10);
      ctx.moveTo(x0 + e.x + 10, PANEL.top + e.y - 10); ctx.lineTo(x0 + e.x - 10, PANEL.top + e.y + 10);
      ctx.stroke();
    }
    if (e.kind === 'found' && age < 0.6) {
      // a burst of gold flecks on each find
      for (let i = 0; i < 12; i += 1) {
        const ang = (i / 12) * Math.PI * 2;
        const dist = 10 + age * 90;
        ctx.fillStyle = `rgba(255,220,110,${1 - age / 0.6})`;
        ctx.fillRect(x0 + e.x + Math.cos(ang) * dist - 2, PANEL.top + e.y + Math.sin(ang) * dist - 2, 4, 4);
      }
    }
    ctx.font = `bold 14px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const text = e.text;
    const w = ctx.measureText(text).width + 14;
    const ty = PANEL.top + e.y - 34 - lift;
    ctx.fillStyle = e.kind === 'miss' ? `rgba(120,20,10,${0.85 * a})` : e.kind === 'lost' ? `rgba(50,50,60,${0.85 * a})` : `rgba(70,40,5,${0.88 * a})`;
    ctx.fillRect(x0 + e.x - w / 2, ty - 11, w, 22);
    ctx.fillStyle = e.kind === 'miss' ? `rgba(255,190,180,${a})` : e.kind === 'lost' ? `rgba(225,228,235,${a})` : `rgba(255,224,120,${a})`;
    ctx.fillText(text, x0 + e.x, ty);
  }
}

/** Draws both framed panels for hunt `h`. `options.reveal` shows every unfound difference (results). */
export function drawPanels(ctx, h, options = {}) {
  const p = h.puzzle;
  frame(ctx, PANEL_LEFT_X, `ORIGINAL · ${p.spec.scene.name.toUpperCase()}`.slice(0, 34));
  frame(ctx, PANEL_RIGHT_X, 'SUSPECT COPY');
  const blinkSwap = h.blink && Math.floor(h.time * 6) % 2 === 0;
  ctx.drawImage(p.original, PANEL_LEFT_X, PANEL.top);
  ctx.drawImage(blinkSwap ? p.original : p.copy, PANEL_RIGHT_X, PANEL.top);
  if (h.blink) {
    ctx.fillStyle = 'rgba(140,220,255,0.12)';
    ctx.fillRect(PANEL_RIGHT_X, PANEL.top, PANEL.width, PANEL.height);
  }

  for (const x0 of [PANEL_LEFT_X, PANEL_RIGHT_X]) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, PANEL.top, PANEL.width, PANEL.height);
    ctx.clip();
    ctx.translate(x0, PANEL.top);
    let n = 0;
    p.diffs.forEach((d, i) => {
      if (h.found.has(i)) { n += 1; foundMark(ctx, d, h.time - h.found.get(i).at, n); }
      else if (h.lost.has(i)) lostMark(ctx, d);
      else if (options.reveal) ring(ctx, d.x, d.y, d.r + 2, 'rgba(255,120,90,0.9)', 3, [3, 3]);
    });
    if (h.time < h.lens.until) {
      const a = Math.min(1, (h.lens.until - h.time) / 0.8);
      ctx.save();
      ctx.shadowColor = COLORS.lens;
      ctx.shadowBlur = 16;
      ring(ctx, h.lens.x, h.lens.y, 70, `rgba(143,227,255,${a})`, 3, [10, 6]);
      ctx.restore();
    }
    if (x0 === PANEL_RIGHT_X && !h.done && h.restorer.target >= 0) {
      restorerFigure(ctx, h.restorer.x, h.restorer.clock, h.restorer.cycle, h.time < h.varnish.until, h.time);
    }
    ctx.restore();
    effects(ctx, h, x0);
  }
}

/** Maps a point on screen to { x, y } in panel space, or null when it is on neither panel. */
export function panelPoint(sx, sy) {
  for (const x0 of [PANEL_LEFT_X, PANEL_RIGHT_X]) {
    if (sx >= x0 && sx < x0 + PANEL.width && sy >= PANEL.top && sy < PANEL.top + PANEL.height) {
      return { x: sx - x0, y: sy - PANEL.top };
    }
  }
  return null;
}
