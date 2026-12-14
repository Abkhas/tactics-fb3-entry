// Input: turning a pointer into a hex on the board, and the keymap. The board is drawn in an
// isometric projection, so the honest way back from a pixel to a hex is to test every hex's
// projected center and take the nearest one inside a tolerance. Keys: 1-3 pick an order, S ends
// the round, Tab cycles your units, A toggles autoplay, D confirms the camp draft.

import { VIEW } from './render.js';
import { keyOf } from './hex.js';

// The same projection the renderer uses, so a click can invert it.
export function projectPoint(q, r, height) {
  return {
    x: VIEW.cx + (q + r / 2) * VIEW.tileW,
    y: VIEW.cy + r * VIEW.tileH - height * VIEW.lift,
  };
}

// Nearest hex to a canvas point, or null if the point is far from the board.
export function pickHex(battle, px, py) {
  let best = null;
  let bestD = Infinity;
  for (const cell of battle.field.values()) {
    const p = projectPoint(cell.q, cell.r, cell.height);
    const d = (p.x - px) ** 2 + ((p.y - py) * 1.9) ** 2;
    if (d < bestD) {
      bestD = d;
      best = cell;
    }
  }
  return bestD <= (VIEW.tileW * 0.9) ** 2 ? best : null;
}

export function canvasPoint(canvas, ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * canvas.width,
    y: ((ev.clientY - rect.top) / rect.height) * canvas.height,
  };
}

export function cellKey(cell) {
  return keyOf(cell.q, cell.r);
}
