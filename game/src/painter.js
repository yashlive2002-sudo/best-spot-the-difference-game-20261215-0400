// Paints each kind of object in a scene. Every painter draws at the origin (the object's foot,
// centred) in a 40-unit-tall box; paintObject scales, mirrors and turns it into place.

const hsl = (h, s, l, a = 1) => `hsla(${h.toFixed(1)},${s}%,${Math.max(0, Math.min(100, l)).toFixed(1)}%,${a})`;
const WARM_GLASS = '#ffd98a';

function shade(ctx, x, y, w, h, alpha = 0.22) {
  ctx.fillStyle = `rgba(30,10,0,${alpha})`;
  ctx.fillRect(x, y, w, h);
}

function windowsGrid(ctx, o, left, top, width, height) {
  const cols = o.n <= 3 ? o.n : Math.ceil(o.n / 2);
  const rows = o.n <= 3 ? 1 : 2;
  const cw = width / cols;
  const rh = height / rows;
  let drawn = 0;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols && drawn < o.n; c += 1) {
      const x = left + c * cw + cw * 0.22;
      const y = top + r * rh + rh * 0.18;
      ctx.fillStyle = '#3a2418';
      ctx.fillRect(x - 0.8, y - 0.8, cw * 0.56 + 1.6, rh * 0.6 + 1.6);
      ctx.fillStyle = WARM_GLASS;
      ctx.fillRect(x, y, cw * 0.56, rh * 0.6);
      if (o.variant === 1) {
        // shutters
        ctx.fillStyle = hsl(o.roof.hue, 55, 35);
        ctx.fillRect(x - 2.4, y, 2, rh * 0.6);
        ctx.fillRect(x + cw * 0.56 + 0.4, y, 2, rh * 0.6);
      }
      drawn += 1;
    }
  }
}

const PAINTERS = {
  house(ctx, o) {
    const wall = hsl(o.hue, o.sat, o.lit);
    ctx.fillStyle = wall;
    ctx.fillRect(-18, -32, 36, 32);
    shade(ctx, 6, -32, 12, 32, 0.18);
    // roof: gable, stepped gable or flat with a dome
    ctx.fillStyle = hsl(o.roof.hue, o.roof.sat, o.roof.lit);
    ctx.beginPath();
    if (o.variant === 2) {
      ctx.moveTo(-20, -32); ctx.lineTo(-20, -38); ctx.lineTo(-13, -38); ctx.lineTo(-13, -44); ctx.lineTo(-6, -44);
      ctx.lineTo(-6, -50); ctx.lineTo(6, -50); ctx.lineTo(6, -44); ctx.lineTo(13, -44); ctx.lineTo(13, -38);
      ctx.lineTo(20, -38); ctx.lineTo(20, -32);
    } else {
      ctx.moveTo(-22, -31); ctx.lineTo(0, -47); ctx.lineTo(22, -31);
    }
    ctx.closePath();
    ctx.fill();
    shade(ctx, -22, -33, 44, 2, 0.3);
    windowsGrid(ctx, o, -16, -29, 32, 18);
    // door
    ctx.fillStyle = hsl(o.roof.hue, 40, 22);
    ctx.fillRect(-4, -10, 8, 10);
    ctx.fillStyle = 'rgba(255,220,150,0.6)';
    ctx.fillRect(-1.2, -6, 1.2, 1.2);
  },
  tower(ctx, o) {
    ctx.fillStyle = hsl(o.hue, o.sat, o.lit);
    ctx.fillRect(-9, -58, 18, 58);
    shade(ctx, 3, -58, 6, 58, 0.2);
    for (let i = 0; i < o.n; i += 1) {
      ctx.fillStyle = WARM_GLASS;
      ctx.fillRect(-3, -52 + i * 12, 6, 7);
    }
    ctx.fillStyle = hsl(o.roof.hue, o.roof.sat, o.roof.lit);
    ctx.beginPath();
    if (o.variant === 1) ctx.arc(0, -58, 10, Math.PI, 0);
    else { ctx.moveTo(-11, -58); ctx.lineTo(0, -80); ctx.lineTo(11, -58); }
    ctx.fill();
    ctx.fillStyle = '#d9b45a';
    ctx.fillRect(-0.7, o.variant === 1 ? -74 : -86, 1.4, 7);
  },
  tree(ctx, o) {
    ctx.fillStyle = '#4a3020';
    ctx.fillRect(-2.5, -16, 5, 16);
    const blobs = [[-8, -22, 10], [8, -24, 10], [0, -32, 12], [-4, -38, 8], [6, -36, 8]];
    blobs.forEach(([x, y, r], i) => {
      ctx.fillStyle = hsl(o.hue + i * 3, o.sat, o.lit + (i % 2 ? 6 : -2));
      ctx.beginPath();
      ctx.arc(x * (i === 1 ? 1.2 : 1), y, r, 0, Math.PI * 2);
      ctx.fill();
    });
    // fruit or blossom dots, counted
    for (let i = 0; i < o.n; i += 1) {
      ctx.fillStyle = hsl(o.hue + 160, 70, 70);
      ctx.beginPath();
      ctx.arc(-10 + i * 5, -26 - (i % 2) * 8, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  pine(ctx, o) {
    ctx.fillStyle = '#3d2818';
    ctx.fillRect(-2, -8, 4, 8);
    for (let i = 0; i < o.n; i += 1) {
      const y = -8 - i * (34 / o.n);
      const half = 14 - i * (9 / o.n);
      ctx.fillStyle = hsl(o.hue, o.sat, o.lit + i * 4);
      ctx.beginPath();
      ctx.moveTo(-half, y); ctx.lineTo(0, y - 16); ctx.lineTo(half, y);
      ctx.closePath();
      ctx.fill();
    }
  },
  boat(ctx, o) {
    ctx.fillStyle = hsl(o.hue, o.sat, o.lit);
    ctx.beginPath();
    ctx.moveTo(-22, -10); ctx.lineTo(24, -10); ctx.lineTo(16, 0); ctx.lineTo(-18, 0);
    ctx.closePath();
    ctx.fill();
    shade(ctx, -18, -4, 34, 4, 0.25);
    for (let i = 0; i < o.n; i += 1) {
      ctx.fillStyle = '#fff4d8';
      ctx.beginPath();
      ctx.arc(-10 + i * 8, -6, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#5a3a24';
    ctx.fillRect(-1, -34, 2, 24);
    if (o.variant === 0) {
      ctx.fillStyle = '#fbeed6';
      ctx.beginPath();
      ctx.moveTo(1, -33); ctx.lineTo(16, -12); ctx.lineTo(1, -12);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = hsl(o.hue + 180, 50, 70);
      ctx.fillRect(-12, -20, 10, 8);
    }
    // reflection
    ctx.fillStyle = hsl(o.hue, o.sat, o.lit, 0.25);
    ctx.fillRect(-16, 1, 30, 3);
  },
  umbrella(ctx, o) {
    ctx.fillStyle = '#5a4030';
    ctx.fillRect(-1, -30, 2, 30);
    for (let i = 0; i < o.n; i += 1) {
      const a0 = Math.PI + (i / o.n) * Math.PI;
      const a1 = Math.PI + ((i + 1) / o.n) * Math.PI;
      ctx.fillStyle = i % 2 ? '#fff3dc' : hsl(o.hue, o.sat, o.lit);
      ctx.beginPath();
      ctx.moveTo(0, -30);
      ctx.arc(0, -30, 20, a0, a1);
      ctx.closePath();
      ctx.fill();
    }
    // a little table beneath
    ctx.fillStyle = '#6b4a30';
    ctx.fillRect(-9, -9, 18, 2);
    ctx.fillRect(-1, -9, 2, 9);
  },
  flag(ctx, o) {
    ctx.fillStyle = '#4a3a30';
    ctx.fillRect(-1, -44, 2, 44);
    const stripe = 14 / o.n;
    for (let i = 0; i < o.n; i += 1) {
      ctx.fillStyle = i % 2 ? '#fff3dc' : hsl(o.hue, o.sat, o.lit);
      ctx.beginPath();
      ctx.moveTo(1, -44 + i * stripe);
      ctx.quadraticCurveTo(10, -47 + i * stripe, 20, -43 + i * stripe);
      ctx.lineTo(20, -43 + (i + 1) * stripe);
      ctx.quadraticCurveTo(10, -47 + (i + 1) * stripe, 1, -44 + (i + 1) * stripe);
      ctx.closePath();
      ctx.fill();
    }
  },
  cart(ctx, o) {
    ctx.fillStyle = hsl(o.hue, o.sat, o.lit);
    ctx.fillRect(-16, -20, 28, 12);
    shade(ctx, -16, -12, 28, 4, 0.25);
    // fruit on top, counted
    for (let i = 0; i < o.n; i += 1) {
      ctx.fillStyle = hsl((o.hue + 40 + i * 50) % 360, 75, 58);
      ctx.beginPath();
      ctx.arc(-12 + i * 5.5, -22, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#3a2418';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(12, -16); ctx.lineTo(22, -24);
    ctx.stroke();
    ctx.fillStyle = '#2e1e14';
    [-10, 6].forEach((x) => { ctx.beginPath(); ctx.arc(x, -5, 5, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = '#c9a070';
    [-10, 6].forEach((x) => { ctx.beginPath(); ctx.arc(x, -5, 1.6, 0, Math.PI * 2); ctx.fill(); });
  },
  barrel(ctx, o) {
    ctx.fillStyle = hsl(o.hue, o.sat, o.lit);
    ctx.beginPath();
    ctx.ellipse(0, -12, 10, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    shade(ctx, 3, -23, 6, 22, 0.15);
    ctx.strokeStyle = '#2a2420';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < o.n; i += 1) {
      const y = -21 + (i + 0.5) * (18 / o.n);
      ctx.beginPath();
      ctx.moveTo(-9.5, y); ctx.lineTo(9.5, y);
      ctx.stroke();
    }
  },
  cat(ctx, o) {
    const fur = hsl(o.hue, o.sat, o.lit);
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.ellipse(0, -9, 8, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -21, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-6, -24); ctx.lineTo(-4, -31); ctx.lineTo(-1, -26);
    ctx.moveTo(6, -24); ctx.lineTo(4, -31); ctx.lineTo(1, -26);
    ctx.fill();
    // tail curls to one side: the flip shows here
    ctx.strokeStyle = fur;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(6, -3);
    ctx.quadraticCurveTo(18, -4, 15, -16);
    ctx.stroke();
    ctx.fillStyle = '#7dd36a';
    ctx.fillRect(-3.5, -22, 2, 2);
    ctx.fillRect(1.5, -22, 2, 2);
  },
  bench(ctx, o) {
    ctx.fillStyle = hsl(o.hue, o.sat, o.lit);
    for (let i = 0; i < o.n; i += 1) ctx.fillRect(-18, -20 + i * (10 / o.n) * 1.2, 36, 2.6);
    ctx.fillRect(-18, -9, 36, 3);
    ctx.fillStyle = '#2a2420';
    ctx.fillRect(-16, -6, 2.5, 6);
    ctx.fillRect(13.5, -6, 2.5, 6);
    ctx.fillRect(-19, -21, 2.5, 15);
  },
  flowerpot(ctx, o) {
    ctx.fillStyle = '#b5562e';
    ctx.beginPath();
    ctx.moveTo(-8, -12); ctx.lineTo(8, -12); ctx.lineTo(6, 0); ctx.lineTo(-6, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3f6b2a';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < o.n; i += 1) {
      const x = -6 + (i * 12) / Math.max(1, o.n - 1);
      ctx.beginPath();
      ctx.moveTo(x * 0.5, -12); ctx.lineTo(x, -22 - (i % 2) * 4);
      ctx.stroke();
      ctx.fillStyle = hsl(o.hue, o.sat, o.lit);
      ctx.beginPath();
      ctx.arc(x, -23 - (i % 2) * 4, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe08a';
      ctx.beginPath();
      ctx.arc(x, -23 - (i % 2) * 4, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  lamppost(ctx, o) {
    ctx.fillStyle = hsl(o.hue, o.sat, o.lit);
    ctx.fillRect(-1.5, -50, 3, 50);
    ctx.fillRect(-1.5, -50, 12, 2.5);
    ctx.fillRect(-4, -2, 8, 2);
    const g = ctx.createRadialGradient(10, -44, 1, 10, -44, 12);
    g.addColorStop(0, 'rgba(255,230,150,0.95)');
    g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-2, -56, 24, 24);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(7, -48, 6, 5);
  },
  kite(ctx, o) {
    ctx.fillStyle = hsl(o.hue, o.sat, o.lit);
    ctx.beginPath();
    ctx.moveTo(0, -40); ctx.lineTo(10, -26); ctx.lineTo(0, -12); ctx.lineTo(-10, -26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.moveTo(0, -40); ctx.lineTo(10, -26); ctx.lineTo(0, -26);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,30,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -12); ctx.quadraticCurveTo(8, -4, 2, 4); ctx.quadraticCurveTo(-6, 12, 4, 18);
    ctx.stroke();
  },
  bird(ctx, o) {
    ctx.strokeStyle = 'rgba(50,30,30,0.85)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-12, -24); ctx.quadraticCurveTo(-5, -32, 0, -24); ctx.quadraticCurveTo(6, -30, 14, -27);
    ctx.stroke();
  },
  swan(ctx, o) {
    ctx.fillStyle = hsl(o.hue, o.sat, o.lit);
    ctx.beginPath();
    ctx.ellipse(0, -6, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = hsl(o.hue, o.sat, o.lit);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(8, -8); ctx.quadraticCurveTo(14, -22, 8, -24);
    ctx.stroke();
    ctx.fillStyle = '#e8902a';
    ctx.fillRect(4, -25, 4, 2);
  },
};

/** Paints one object into ctx (panel space). Hidden objects (a removed difference) paint nothing. */
export function paintObject(ctx, o) {
  if (o.hidden) return;
  const painter = PAINTERS[o.kind];
  if (!painter) return;
  const k = o.s / 40;
  ctx.save();
  ctx.translate(o.x, o.y);
  // a soft contact shadow grounds everything that stands on the ground
  if (o.kind !== 'bird' && o.kind !== 'kite') {
    ctx.fillStyle = 'rgba(30,12,4,0.22)';
    ctx.beginPath();
    ctx.ellipse(3 * k, 0, 16 * k, 3 * k, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.rotate(o.rot);
  ctx.scale(o.flip ? -k : k, k);
  painter(ctx, o);
  ctx.restore();
}

/** Where an object reads to the eye, in panel space: its centre and a fair click radius. */
export function objectSpot(o) {
  const k = o.s / 40;
  const tall = o.kind === 'tower' ? 62 : o.kind === 'lamppost' ? 44 : o.kind === 'bird' ? 50 : o.kind === 'kite' ? 52 : 26;
  const cy = o.kind === 'bird' ? o.y - 26 * k : o.kind === 'kite' ? o.y - 26 * k : o.y - (tall / 2) * k;
  const r = Math.max(18, Math.min(42, (o.kind === 'tower' ? 34 : 24) * k));
  return { x: o.x, y: cy, r };
}
