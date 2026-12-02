// Petal Patch — input: pointer position becomes a bed index, clicks apply
// the selected tool, and the keyboard picks tools and seeds.

import { COLS, ROWS } from './config.js';
import { BED_H, BED_W, FIELD } from './render.js';

const GAP = 14;

export function plotAt(x, y) {
  const lx = x - FIELD.x;
  const ly = y - FIELD.y;
  if (lx < 0 || ly < 0) return -1;
  const col = Math.floor(lx / (BED_W + GAP));
  const row = Math.floor(ly / (BED_H + GAP));
  if (col >= COLS || row >= ROWS) return -1;
  const inX = lx - col * (BED_W + GAP);
  const inY = ly - row * (BED_H + GAP);
  if (inX > BED_W || inY > BED_H) return -1;
  return row * COLS + col;
}

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

export const TOOL_KEYS = { 1: 'plant', 2: 'water', 3: 'harvest', 4: 'clear' };
