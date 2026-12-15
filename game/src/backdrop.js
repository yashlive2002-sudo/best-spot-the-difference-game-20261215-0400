// Paints the part of a scene no difference ever touches: a warm evening sky, the sun's glow,
// far land in hazy layers, water with streaks of light, and the near ground with brush texture.
import { PANEL } from './config.js';
import { makeRandom } from './random.js';

function ridge(ctx, rng, baseY, amp, roughness, color, kind) {
  const w = PANEL.width;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, PANEL.height);
  ctx.lineTo(0, baseY);
  let x = 0;
  while (x <= w + 20) {
    let y;
    if (kind === 'steep') y = baseY - amp * Math.abs(Math.sin(x * 0.011 + rng.range(0, 0.4))) - rng.range(0, roughness);
    else if (kind === 'cliff') y = baseY - amp * (0.6 + 0.4 * Math.sin(x * 0.006)) * (x < w * 0.55 ? 1 : 0.45) - rng.range(0, roughness);
    else if (kind === 'roofs') y = baseY - (Math.floor(x / 26) % 3 === 0 ? amp : amp * rng.range(0.45, 0.8));
    else y = baseY - amp * (0.5 + 0.5 * Math.sin(x * 0.008 + 1.3)) - rng.range(0, roughness);
    ctx.lineTo(x, y);
    x += kind === 'roofs' ? 13 : 9;
  }
  ctx.lineTo(w, PANEL.height);
  ctx.closePath();
  ctx.fill();
}

/** Paints the backdrop of a laid-out scene into ctx (panel space, origin top-left). */
export function paintBackdrop(ctx, layout) {
  const { scene, horizonY, hasWater, waterBottom } = layout;
  const rng = makeRandom(layout.seed ^ 0x5eed);
  const w = PANEL.width;
  const h = PANEL.height;

  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  sky.addColorStop(0, scene.sky[0]);
  sky.addColorStop(1, scene.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // The sun low over the land, with a wide glow.
  const sunX = w * (0.25 + rng.next() * 0.5);
  const sunY = horizonY - 60;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 220);
  glow.addColorStop(0, 'rgba(255,245,210,0.95)');
  glow.addColorStop(0.15, 'rgba(255,220,160,0.55)');
  glow.addColorStop(1, 'rgba(255,200,140,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, horizonY + 40);
  ctx.fillStyle = scene.sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 22, 0, Math.PI * 2);
  ctx.fill();

  // Soft clouds, brushed in a few strokes each.
  for (let i = 0; i < 5; i += 1) {
    const cx = rng.range(0, w);
    const cy = rng.range(20, horizonY - 90);
    ctx.fillStyle = `rgba(255,236,214,${rng.range(0.25, 0.5).toFixed(2)})`;
    for (let k = 0; k < 4; k += 1) {
      ctx.beginPath();
      ctx.ellipse(cx + k * 22 - 30, cy + rng.range(-5, 5), rng.range(26, 42), rng.range(7, 12), 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Far land in three hazy layers: the farther, the closer to the sky's colour.
  ridge(ctx, rng, horizonY - 20, scene.peaks === 'steep' ? 120 : 60, 6, scene.far, scene.peaks);
  ctx.fillStyle = 'rgba(255,214,170,0.28)';
  ctx.fillRect(0, 0, w, horizonY);
  ridge(ctx, rng, horizonY - 2, scene.peaks === 'steep' ? 70 : 34, 4, scene.mid, scene.peaks === 'roofs' ? 'roofs' : 'hills');

  if (hasWater) {
    const water = ctx.createLinearGradient(0, horizonY, 0, waterBottom + 20);
    water.addColorStop(0, scene.water);
    water.addColorStop(1, '#2d4a5c');
    ctx.fillStyle = water;
    ctx.fillRect(0, horizonY + 6, w, waterBottom - horizonY + 14);
    // Light on the water under the sun.
    for (let i = 0; i < 26; i += 1) {
      const y = horizonY + 10 + rng.range(0, waterBottom - horizonY);
      const spread = 30 + (y - horizonY) * 1.4;
      ctx.fillStyle = `rgba(255,226,170,${rng.range(0.2, 0.55).toFixed(2)})`;
      ctx.fillRect(sunX + rng.range(-spread, spread), y, rng.range(10, 34), 2);
    }
  }

  // The near ground, darker toward the viewer, with brush strokes.
  const groundTop = hasWater ? waterBottom + 20 : horizonY + 6;
  const ground = ctx.createLinearGradient(0, groundTop, 0, h);
  ground.addColorStop(0, scene.ground);
  ground.addColorStop(1, '#3a2a20');
  ctx.fillStyle = ground;
  ctx.fillRect(0, groundTop, w, h - groundTop);
  for (let i = 0; i < 160; i += 1) {
    const y = rng.range(groundTop, h);
    ctx.strokeStyle = `rgba(${rng.chance(0.5) ? '255,230,190' : '40,25,15'},${rng.range(0.05, 0.14).toFixed(2)})`;
    ctx.lineWidth = rng.range(1, 3);
    ctx.beginPath();
    const x = rng.range(0, w);
    ctx.moveTo(x, y);
    ctx.lineTo(x + rng.range(10, 40), y + rng.range(-2, 2));
    ctx.stroke();
  }
  // A path of steps or a quay edge across the scene.
  ctx.fillStyle = 'rgba(255,235,200,0.18)';
  ctx.fillRect(0, groundTop - 3, w, 5);
}

/** A warm glaze over the finished painting so both panels share one evening light. */
export function paintGlaze(ctx) {
  const g = ctx.createLinearGradient(0, 0, PANEL.width, PANEL.height);
  g.addColorStop(0, 'rgba(255,190,120,0.10)');
  g.addColorStop(1, 'rgba(60,20,40,0.16)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL.width, PANEL.height);
  const v = ctx.createRadialGradient(PANEL.width / 2, PANEL.height / 2, PANEL.height * 0.35, PANEL.width / 2, PANEL.height / 2, PANEL.width * 0.62);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(30,10,5,0.35)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, PANEL.width, PANEL.height);
}
