// Petal Patch — canvas rendering: the valley, the beds, every crop at
// every stage of growth, weeds and wilting, the gardener with the tool in
// hand, water droplets, rain and drifting clouds. All art is drawn from
// code; there are no image files.

import { COLS, ROWS } from './config.js';
import { cropById } from './garden.js';
import { seasonOf, stageOf } from './state.js';

export const VIEW_W = 896;
export const VIEW_H = 800;
export const FIELD = { x: 36, y: 176, w: 824, h: 556 };
const GAP = 14;
export const BED_W = (FIELD.w - GAP * (COLS - 1)) / COLS;
export const BED_H = (FIELD.h - GAP * (ROWS - 1)) / ROWS;

export function bedRect(idx) {
  const col = idx % COLS;
  const row = Math.floor(idx / COLS);
  return { x: FIELD.x + col * (BED_W + GAP), y: FIELD.y + row * (BED_H + GAP), w: BED_W, h: BED_H };
}

export function createView() {
  return { particles: [], pourAt: -1, pourT: 0 };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function leaf(ctx, x, y, s, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.5, s * 0.34, s * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One crop, drawn around the bed's centre-bottom point (cx, ground).
function drawCrop(ctx, plot, cx, ground, t) {
  const crop = cropById(plot.crop);
  const stage = stageOf(plot);
  const sway = Math.sin(t / 900 + cx) * 2;
  if (stage === 0) {
    // Seeds: three little dots in a row, one just cracking open.
    ctx.fillStyle = '#5d4028';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(cx + i * 16, ground - 6, 5, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, ground - 6);
    ctx.quadraticCurveTo(cx + 2, ground - 14, cx + 5, ground - 16);
    ctx.stroke();
    return;
  }
  const wilt = plot.wilted;
  const stem = wilt ? '#8a6f4d' : '#3e8f3e';
  const leafColour = wilt ? '#a8895a' : crop.leaf;
  const h = [0, 26, 52, 74, 78][stage];
  const droop = wilt ? 12 : 0;
  ctx.strokeStyle = stem;
  ctx.lineWidth = stage >= 3 ? 5 : 3.5;
  ctx.beginPath();
  ctx.moveTo(cx, ground);
  ctx.quadraticCurveTo(cx + sway, ground - h * 0.55, cx + sway * 1.4, ground - h + droop);
  ctx.stroke();
  const topX = cx + sway * 1.4;
  const topY = ground - h + droop;
  const leafSize = [0, 9, 14, 17, 17][stage];
  leaf(ctx, cx - 4, ground - h * 0.45, leafSize, -0.7, leafColour);
  leaf(ctx, cx + 5, ground - h * 0.6, leafSize, 0.7, leafColour);
  if (stage >= 2) leaf(ctx, topX, topY + 6, leafSize * 0.9, 0.15, leafColour);
  if (stage <= 2 || wilt) return;
  if (stage === 3) {
    // Flowering: soft buds in the crop's accent colour.
    ctx.fillStyle = crop.pod;
    for (const [dx, dy] of [[-10, 8], [9, 2], [0, 14]]) {
      ctx.beginPath();
      ctx.arc(topX + dx, topY + dy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  // Stage 4 — ripe fruit, drawn per crop.
  ctx.fillStyle = crop.pod;
  ctx.strokeStyle = crop.podDark;
  ctx.lineWidth = 2;
  if (plot.crop === 'sunmelon') {
    ctx.beginPath();
    ctx.ellipse(cx + 16, ground - 12, 20, 14, -0.2, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = crop.podDark;
    ctx.beginPath();
    ctx.arc(cx + 16, ground - 12, 9, -0.6, 0.9);
    ctx.stroke();
  } else if (plot.crop === 'moonbean') {
    for (const [dx, dy, r] of [[-13, 16, 0.3], [10, 10, -0.2], [0, 24, 0.1]]) {
      ctx.save();
      ctx.translate(topX + dx, topY + dy);
      ctx.rotate(r);
      ctx.beginPath();
      ctx.ellipse(0, 8, 5, 12, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  } else if (plot.crop === 'emberpepper') {
    for (const [dx, dy] of [[-13, 14], [11, 8], [0, 22]]) {
      ctx.beginPath();
      ctx.moveTo(topX + dx, topY + dy);
      ctx.quadraticCurveTo(topX + dx + 8, topY + dy + 12, topX + dx + 1, topY + dy + 20);
      ctx.quadraticCurveTo(topX + dx - 6, topY + dy + 10, topX + dx, topY + dy);
      ctx.fill(); ctx.stroke();
    }
  } else if (plot.crop === 'cloudberry') {
    for (const [dx, dy] of [[-12, 10], [0, 4], [12, 12], [-5, 18], [7, 20]]) {
      ctx.beginPath();
      ctx.arc(topX + dx, topY + dy, 5.5, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
  } else if (plot.crop === 'starroot') {
    // The star itself peeks out of the soil, five points and all.
    ctx.save();
    ctx.translate(cx + 13, ground - 4);
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const a2 = a + Math.PI / 5;
      ctx.lineTo(Math.cos(a) * 13, Math.sin(a) * 13);
      ctx.lineTo(Math.cos(a2) * 5.5, Math.sin(a2) * 5.5);
    }
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  // Ripe sparkle.
  const tw = 0.6 + 0.4 * Math.sin(t / 300 + cx);
  ctx.fillStyle = `rgba(255,255,190,${tw})`;
  ctx.beginPath();
  ctx.arc(topX + 16, topY - 6, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawWeed(ctx, cx, ground) {
  ctx.strokeStyle = '#5c8a3c';
  ctx.lineWidth = 3;
  for (const dx of [-14, -5, 4, 13]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, ground);
    ctx.quadraticCurveTo(cx + dx * 1.5, ground - 16, cx + dx * 1.9, ground - 26 - Math.abs(dx));
    ctx.stroke();
  }
  ctx.fillStyle = '#b07fe8';
  ctx.beginPath();
  ctx.arc(cx - 8, ground - 30, 3.5, 0, Math.PI * 2);
  ctx.arc(cx + 10, ground - 36, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

// The gardener stands on the path at the field's edge, holding whichever
// tool is selected — the watering can rides in hand, ready to pour.
export function drawGardener(ctx, state, x, y, t) {
  const bob = Math.sin(t / 500) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);
  // Legs and boots.
  ctx.fillStyle = '#3c5a8a';
  ctx.fillRect(-13, -34, 10, 30);
  ctx.fillRect(4, -34, 10, 30);
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(-15, -6, 13, 6);
  ctx.fillRect(3, -6, 13, 6);
  // Body: shirt and overalls.
  ctx.fillStyle = '#ffcf4d';
  rr(ctx, -17, -78, 34, 48, 8); ctx.fill();
  ctx.fillStyle = '#4a74b8';
  rr(ctx, -17, -52, 34, 24, 6); ctx.fill();
  // Head and straw hat.
  ctx.fillStyle = '#f2c094';
  ctx.beginPath(); ctx.arc(0, -94, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b84b';
  ctx.beginPath(); ctx.ellipse(0, -104, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
  rr(ctx, -11, -118, 22, 10, 4); ctx.fill();
  ctx.fillStyle = '#333';
  ctx.beginPath(); ctx.arc(-5, -94, 1.8, 0, Math.PI * 2); ctx.arc(6, -94, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b06a3a';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(0, -90, 6, 0.3, Math.PI - 0.3); ctx.stroke();
  // Arm out front, holding the tool.
  ctx.strokeStyle = '#f2c094';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(14, -68); ctx.lineTo(30, -52); ctx.stroke();
  const hx = 34, hy = -48;
  if (state.tool === 'water') {
    // The watering can, in hand: body, spout and a rose head.
    ctx.fillStyle = '#3f9ec4';
    rr(ctx, hx - 4, hy - 14, 30, 24, 5); ctx.fill();
    ctx.strokeStyle = '#2f7ea0';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(hx + 2, hy - 12); ctx.quadraticCurveTo(hx - 12, hy - 16, hx - 15, hy - 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx + 24, hy - 10); ctx.quadraticCurveTo(hx + 34, hy - 18, hx + 26, hy - 22); ctx.stroke();
    ctx.fillStyle = '#2f7ea0';
    ctx.beginPath(); ctx.ellipse(hx - 16, hy - 3, 5, 4, 0.6, 0, Math.PI * 2); ctx.fill();
  } else if (state.tool === 'plant') {
    ctx.fillStyle = '#a9743f';
    rr(ctx, hx - 2, hy - 16, 20, 24, 5); ctx.fill();
    ctx.fillStyle = '#8a6cff';
    ctx.beginPath(); ctx.arc(hx + 8, hy - 6, 4, 0, Math.PI * 2); ctx.fill();
  } else if (state.tool === 'harvest') {
    ctx.strokeStyle = '#a9743f';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(hx - 8, hy - 2); ctx.lineTo(hx + 22, hy - 2); ctx.stroke();
    ctx.fillStyle = '#c98d54';
    ctx.beginPath();
    ctx.moveTo(hx - 6, hy - 2); ctx.lineTo(hx + 20, hy - 2); ctx.lineTo(hx + 15, hy + 14); ctx.lineTo(hx - 1, hy + 14);
    ctx.closePath(); ctx.fill();
  } else {
    // A little hoe for clearing.
    ctx.strokeStyle = '#8a6a42';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(hx, hy - 18); ctx.lineTo(hx + 6, hy + 12); ctx.stroke();
    ctx.fillStyle = '#9aa3ad';
    ctx.beginPath(); ctx.moveTo(hx - 2, hy - 20); ctx.lineTo(hx + 12, hy - 16); ctx.lineTo(hx + 2, hy - 8); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function spawnPour(view, idx) {
  const bed = bedRect(idx);
  for (let i = 0; i < 13; i++) {
    view.particles.push({
      x: bed.x + bed.w / 2 + (Math.random() - 0.5) * 62,
      y: bed.y + 4 + Math.random() * 44,
      vy: 2.2 + Math.random() * 1.6,
      life: 30,
      kind: 'drop',
    });
  }
}

export function burst(view, idx, colour) {
  const bed = bedRect(idx);
  for (let i = 0; i < 12; i++) {
    view.particles.push({
      x: bed.x + bed.w / 2, y: bed.y + bed.h / 2,
      vx: (Math.random() - 0.5) * 3.4, vy: -1 - Math.random() * 2.4,
      life: 30, kind: 'spark', colour,
    });
  }
}

export function drawScene(ctx, state, view, t) {
  const season = seasonOf(state.day);
  // Sky and hills.
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = season.hill;
  ctx.beginPath();
  ctx.ellipse(180, 210, 340, 110, 0, Math.PI, Math.PI * 2);
  ctx.ellipse(720, 200, 380, 120, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  // Sun (or a pale winter disc).
  ctx.fillStyle = season.id === 'winter' ? '#f4f7fa' : '#ffd94d';
  ctx.beginPath(); ctx.arc(812, 52, 30, 0, Math.PI * 2); ctx.fill();
  // Clouds drift slowly.
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (let i = 0; i < 3; i++) {
    const cx = ((t / 60 + i * 320) % (VIEW_W + 240)) - 120;
    const cy = 34 + i * 26;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 44, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 30, cy + 4, 32, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Grass.
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 150, VIEW_W, VIEW_H - 150);
  if (season.id === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 26; i++) {
      const x = (i * 173) % VIEW_W, y = 170 + ((i * 97) % 600);
      ctx.beginPath(); ctx.ellipse(x, y, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Fence along the top of the field.
  ctx.fillStyle = '#a9743f';
  ctx.fillRect(20, 148, VIEW_W - 40, 7);
  for (let x = 34; x < VIEW_W - 30; x += 46) ctx.fillRect(x, 138, 7, 26);
  // The beds.
  for (let idx = 0; idx < state.plots.length; idx++) {
    const plot = state.plots[idx];
    const bed = bedRect(idx);
    ctx.fillStyle = '#8a5a33';
    rr(ctx, bed.x - 5, bed.y - 5, bed.w + 10, bed.h + 10, 10); ctx.fill();
    ctx.fillStyle = plot.watered ? '#5d3d22' : '#7a4e2a';
    rr(ctx, bed.x, bed.y, bed.w, bed.h, 7); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.13)';
    for (let r = 0; r < 3; r++) ctx.fillRect(bed.x + 10, bed.y + 18 + r * 38, bed.w - 20, 4);
    const cx = bed.x + bed.w / 2;
    const ground = bed.y + bed.h - 14;
    if (plot.weed) drawWeed(ctx, cx, ground);
    if (plot.crop) drawCrop(ctx, plot, cx, ground, t);
    if (idx === state.selected && !state.over) {
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 3;
      rr(ctx, bed.x - 8, bed.y - 8, bed.w + 16, bed.h + 16, 12); ctx.stroke();
    }
  }
  // Gardener on the path below the field.
  drawGardener(ctx, state, 84, 786, t);
  // Particles.
  view.particles = view.particles.filter((p) => p.life > 0);
  for (const p of view.particles) {
    p.life -= 1;
    if (p.kind === 'drop') {
      p.y += p.vy;
      ctx.fillStyle = 'rgba(90,180,255,0.85)';
      ctx.beginPath(); ctx.ellipse(p.x, p.y, 2.6, 4.4, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      p.x += p.vx; p.y += p.vy; p.vy += 0.08;
      ctx.fillStyle = p.colour;
      ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Rain streaks.
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(160,210,255,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const x = (i * 61 + (t / 3) % 61) % VIEW_W;
      const y = (i * 113 + (t / 2) % 113) % VIEW_H;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 16); ctx.stroke();
    }
  }
}
