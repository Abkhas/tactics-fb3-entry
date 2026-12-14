// Board geometry and the sun's light: the whole game is a grid of hexes on terraced desert
// terraces, and every hex is either in shade or in the sun. The sun's azimuth and elevation move
// each round, so the shade moves with it: a hex is shaded when the terraced height between it and
// the sun, along the line to the sun, rises high enough to cover it. Pure functions, no state.

export const DIRS = [
  { q: 1, r: 0 }, { q: 1, r: -1 }, { q: 0, r: -1 },
  { q: -1, r: 0 }, { q: -1, r: 1 }, { q: 0, r: 1 },
];

export function keyOf(q, r) {
  return `${q},${r}`;
}

export function hexDistance(a, b) {
  const dq = a.q - b.q;
  const dr = a.r - b.r;
  const ds = (a.q + a.r) - (b.q + b.r);
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(ds)) / 2;
}

export function neighbors(hex) {
  return DIRS.map((d) => ({ q: hex.q + d.q, r: hex.r + d.r }));
}

// Ring of hexes at radius n around a hex (n = 0 is the hex itself).
export function ring(hex, n) {
  if (n === 0) return [{ ...hex }];
  const out = [];
  let h = { q: hex.q + DIRS[4].q * n, r: hex.r + DIRS[4].r * n };
  for (let side = 0; side < 6; side++) {
    for (let step = 0; step < n; step++) {
      out.push({ ...h });
      h = { q: h.q + DIRS[side].q, r: h.r + DIRS[side].r };
    }
  }
  return out;
}

// The sun's compass direction as a unit-ish vector on the hex plane. Azimuth 0 = east, growing
// counter-clockwise; the light comes FROM this direction, so shade falls opposite it.
export function sunVector(sun) {
  const a = (sun.azimuth * Math.PI) / 180;
  return { x: Math.cos(a), y: Math.sin(a) };
}

// Height of the shadow a terrace of height h casts, in hexes, at this elevation.
export function shadowLength(height, sun) {
  const tan = Math.tan((sun.elevation * Math.PI) / 180);
  return height / Math.max(0.22, tan);
}

// Is `hex` in shade on this field? March from the hex toward the sun, a fraction of a hex at a
// time; each terrace step up along the way casts a shadow whose length depends on the sun's
// elevation. Returns the covering hex's height (0 when lit).
export function shadeAt(field, hex, sun) {
  if (field.get(keyOf(hex.q, hex.r)) === undefined) return 0;
  const own = field.get(keyOf(hex.q, hex.r)).height;
  const v = sunVector(sun);
  for (let t = 0.5; t <= 9; t += 0.5) {
    const q = Math.round(hex.q + v.x * t);
    const r = Math.round(hex.r + v.y * t);
    const cell = field.get(keyOf(q, r));
    if (!cell) continue;
    const rise = cell.height - own;
    if (rise > 0 && shadowLength(rise, sun) >= t) return cell.height;
  }
  return 0;
}

// The set of shaded hex keys on the field at this sun.
export function shadeSet(field, sun) {
  const set = new Set();
  for (const cell of field.values()) {
    if (shadeAt(field, cell, sun) > 0) set.add(keyOf(cell.q, cell.r));
  }
  return set;
}

// Every hex within radius of center, as {q, r}.
export function disc(center, radius) {
  const out = [];
  for (let dq = -radius; dq <= radius; dq++) {
    for (let dr = Math.max(-radius, -dq - radius); dr <= Math.min(radius, -dq + radius); dr++) {
      out.push({ q: center.q + dq, r: center.r + dr });
    }
  }
  return out;
}
