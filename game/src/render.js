// The board and the ledger, drawn bright and big: an isometric hex board of terraced desert, the
// sun in its corner with the hour, shaded hexes tinted cool blue-violet, units as drawn figures,
// and the HUD that carries the headline decision: HIT breakdown (base + flank + shade), DMG range
// with KILL, and the three priced orders (AP and morale). Everything here reads battle state; it
// never invents a number.

import { keyOf, hexDistance, disc } from './hex.js';
import { TERRAIN, SUN_HOURS, CLASSES, SKILLS, RELICS, RUNES, FOES, BOSSES, MAPS, TERRAINS, EDICTS, MEDALS, ACTS, DIFFICULTIES } from './data.js';
import { drawUnit } from './units.js';
import { hitBreakdown, damageRange, orders, isShaded, moveRange, cellAt } from './battle.js';

const W = 1280;
const H = 800;

// The isometric projection: hex centers on a diamond grid, terraces lifted by height.
export const VIEW = { W, H, tileW: 88, tileH: 41, lift: 30, cx: W * 0.5, cy: H * 0.61 };

// Bright palette: warm sand and gold board; saturated shade blues and violets; teal allies; rust foes.
const PALETTE = {
  ink: '#2b1a0e',
  inkSoft: '#5c4530',
  paper: '#fff4dc',
  paper2: '#f6e3bb',
  gold: '#f2b53c',
  goldDeep: '#c98a1e',
  sun: '#ffe08a',
  shade: '#5a6bd8',
  shadeDeep: '#3a3f9c',
  ally: '#2f8f7a',
  allyDark: '#14503f',
  foe: '#b8452e',
  foeDark: '#6e1f12',
  boss: '#8e1f33',
};

// Terrain top-face colours: warm family on the bright side, cool family where the ground is wet,
// glass or grave. Read as a table with its own key spacing so each id matches exactly (a long id
// never swallows a shorter one that starts the same way).
const TERRAIN_COLOR = {
  sand: '#e9b96a', dune: '#e2a955', palm: '#c9a24a', salt: '#f1e3bd', ridge: '#d9a05a',
  stone: '#b9a58a', brick: '#c9825a', shrub: '#a8a24e', reed: '#8fa25a', pool: '#6aa3a8',
  grave: '#9a8a78', glass: '#b8d8dc', clay: '#cf8755', tent: '#c46a4a', altar: '#e6c06a',
  ledge: '#d8b070', crack: '#b58a54', terrace: '#e6c27e',
};

const FONT = '600 15px "Trebuchet MS", "Segoe UI", sans-serif';
const FONT_SMALL = '600 12px "Trebuchet MS", "Segoe UI", sans-serif';
const FONT_BIG = '800 22px "Trebuchet MS", "Segoe UI", sans-serif';

// ---- projection ----------------------------------------------------------------------------

function project(q, r, height) {
  return {
    x: VIEW.cx + (q + r / 2) * VIEW.tileW,
    y: VIEW.cy + r * VIEW.tileH - height * VIEW.lift,
  };
}

function hexPoints(x, y, w = VIEW.tileW * 0.52, h = VIEW.tileH * 0.52) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    pts.push([x + Math.cos(a) * w, y + Math.sin(a) * h]);
  }
  return pts;
}

function poly(ctx, pts) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
}

function shadeColor(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, ((n >> 16) & 255) + k));
  const g = Math.min(255, Math.max(0, ((n >> 8) & 255) + k));
  const b = Math.min(255, Math.max(0, (n & 255) + k));
  return `rgb(${r},${g},${b})`;
}

// ---- board ---------------------------------------------------------------------------------

export function drawBoard(ctx, battle, view = {}) {
  // Sky gradient behind the board: bright noon sky, warm at the horizon.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#bfe3ef');
  sky.addColorStop(0.45, '#f4e6c4');
  sky.addColorStop(1, '#f7d9a2');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // The sun in the sky, drawn where its azimuth puts it.
  drawSun(ctx, battle.sun);

  const cells = [...battle.field.values()].sort((a, b) => (a.q + a.r - (b.q + b.r)) || (a.height - b.height));
  const hover = view.hoverCell ? keyOf(view.hoverCell.q, view.hoverCell.r) : null;
  const move = view.moveKeys ?? new Set();
  const targeting = view.targetKeys ?? new Set();

  for (const cell of cells) {
    const p = project(cell.q, cell.r, cell.height);
    const shaded = isShaded(battle, cell.q, cell.r);
    const base = TERRAIN_COLOR[cell.terrain] ?? '#e0b060';
    const top = shaded ? mix(base, PALETTE.shade, 0.62) : base;

    // Terrace sides: a short skirt below the top face, darker on the shaded side.
    const sideH = 9 + cell.height * 9;
    const pts = hexPoints(p.x, p.y);
    poly(ctx, pts.map(([x, y]) => [x, y]));
    ctx.fillStyle = shaded ? mix(shadeColor(base, -30), PALETTE.shadeDeep, 0.35) : shadeColor(base, -35);
    ctx.fill();
    // Skirt: the front edge of the top face extruded downward.
    ctx.beginPath();
    const bottom = pts.slice(1, 4).reverse();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (const [x, y] of bottom) ctx.lineTo(x, y);
    for (let i = bottom.length - 1; i >= 0; i--) ctx.lineTo(bottom[i][0], bottom[i][1] + sideH);
    ctx.closePath();
    ctx.fill();

    // Top face.
    poly(ctx, hexPoints(p.x, p.y));
    ctx.fillStyle = top;
    ctx.fill();
    ctx.strokeStyle = shaded ? 'rgba(70, 80, 180, 0.55)' : 'rgba(120, 70, 20, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Shade texture: cool diagonal hatching so shade reads at thumbnail size.
    if (shaded) {
      ctx.save();
      poly(ctx, hexPoints(p.x, p.y));
      ctx.clip();
      ctx.strokeStyle = 'rgba(205, 214, 255, 0.75)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let k = -16; k <= 16; k += 7) {
        ctx.moveTo(p.x + k - 8, p.y + 9);
        ctx.lineTo(p.x + k + 8, p.y - 9);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Reachable hexes: a soft gold ring; targetable: a red ring.
    if (move.has(keyOf(cell.q, cell.r))) {
      poly(ctx, hexPoints(p.x, p.y, VIEW.tileW * 0.48, VIEW.tileH * 0.48));
      ctx.strokeStyle = 'rgba(255, 210, 90, 0.95)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    if (targeting.has(keyOf(cell.q, cell.r))) {
      poly(ctx, hexPoints(p.x, p.y, VIEW.tileW * 0.48, VIEW.tileH * 0.48));
      ctx.strokeStyle = 'rgba(255, 90, 60, 0.95)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    if (hover === keyOf(cell.q, cell.r)) {
      poly(ctx, hexPoints(p.x, p.y));
      ctx.strokeStyle = '#fffbe8';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  }
}

function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (p, s) => (p >> s) & 255;
  const r = Math.round(ch(pa, 16) * (1 - t) + ch(pb, 16) * t);
  const g = Math.round(ch(pa, 8) * (1 - t) + ch(pb, 8) * t);
  const bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
  return `rgb(${r},${g},${bl})`;
}

function drawSun(ctx, sun) {
  const v = { x: Math.cos((sun.azimuth * Math.PI) / 180), y: Math.sin((sun.azimuth * Math.PI) / 180) };
  const x = W * 0.62 + v.x * 340;
  const y = 92 + v.y * 40;
  const g = ctx.createRadialGradient(x, y, 6, x, y, 64);
  g.addColorStop(0, '#fffbe0');
  g.addColorStop(0.5, 'rgba(255, 224, 138, 0.9)');
  g.addColorStop(1, 'rgba(255, 224, 138, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, 64, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(x, y, 20, 0, Math.PI * 2);
  ctx.fill();
  // Light rays.
  ctx.strokeStyle = 'rgba(255, 215, 106, 0.75)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 26, y + Math.sin(a) * 26);
    ctx.lineTo(x + Math.cos(a) * 38, y + Math.sin(a) * 38);
    ctx.stroke();
  }
}

// ---- units ---------------------------------------------------------------------------------

export function drawUnits(ctx, battle, view = {}) {
  const living = battle.units.filter((u) => !u.fallen);
  const sorted = living.sort((a, b) => (a.q + a.r) - (b.q + b.r));
  for (const u of sorted) {
    const cell = cellAt(battle, u.q, u.r);
    const p = project(u.q, u.r, cell?.height ?? 0);
    const active = view.activeId === u.id;
    drawUnit(ctx, u.glyph, p.x, p.y - 7, 42, { side: u.side, active, boss: u.boss });
    // HP bar under each unit (small, always visible).
    const w = 40;
    const hp = Math.max(0, u.hp / u.maxHp);
    ctx.fillStyle = 'rgba(30, 16, 6, 0.55)';
    ctx.fillRect(p.x - w / 2, p.y + 8, w, 5);
    ctx.fillStyle = u.side === 'ally' ? PALETTE.ally : PALETTE.foe;
    ctx.fillRect(p.x - w / 2 + 1, p.y + 9, (w - 2) * hp, 3);
  }
}

// ---- telegraph -----------------------------------------------------------------------------

export function drawTelegraph(ctx, battle) {
  const t = battle.telegraph;
  if (!t) return;
  const roundsLeft = t.round - battle.round;
  ctx.save();
  for (const hx of t.hexes) {
    const cell = cellAt(battle, hx.q, hx.r);
    if (!cell) continue;
    const p = project(hx.q, hx.r, cell.height);
    poly(ctx, hexPoints(p.x, p.y));
    ctx.fillStyle = 'rgba(255, 120, 40, 0.30)';
    ctx.fill();
    ctx.strokeStyle = '#ff7a30';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  const t0 = project(t.hexes[0].q, t.hexes[0].r, cellAt(battle, t.hexes[0].q, t.hexes[0].r)?.height ?? 0);
  ctx.fillStyle = '#7a1a08';
  ctx.font = FONT;
  const label = `SUNBEAM SLAM in ${roundsLeft} round${roundsLeft === 1 ? '' : 's'}`;
  const w = ctx.measureText(label).width + 16;
  ctx.fillStyle = 'rgba(255, 244, 220, 0.92)';
  ctx.beginPath();
  ctx.roundRect(t0.x - w / 2, t0.y - 58, w, 22, 8);
  ctx.fill();
  ctx.fillStyle = '#9a2a08';
  ctx.textAlign = 'center';
  ctx.fillText(label, t0.x, t0.y - 42);
  ctx.restore();
}

// ---- HUD -----------------------------------------------------------------------------------

function panel(ctx, x, y, w, h, fill = 'rgba(255, 244, 220, 0.94)', stroke = 'rgba(120, 70, 20, 0.45)') {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

export function drawHUD(ctx, battle, view = {}) {
  // Top bar: round, sun hour, morale, map name.
  panel(ctx, 14, 12, W - 28, 46);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = FONT_BIG;
  ctx.fillText(`SUNSHADE LEDGER`, 30, 42);
  ctx.font = FONT;
  ctx.fillStyle = PALETTE.inkSoft;
  const hour = SUN_HOURS.find((h) => h.name === battle.sun.name) ?? battle.sun;
  ctx.fillText(`${battle.map.name}  ·  Round ${battle.round}  ·  ${battle.sun.name} ${String(hour.hour ?? 12).padStart(2, '0')}:00`, 250, 42);
  const allyMorale = battle.units.filter((u) => u.side === 'ally' && !u.fallen).reduce((s, u) => s + u.morale, 0);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#7a4a10';
  ctx.fillText(`MORALE ${allyMorale}`, W - 30, 42);

  // Turn order strip, under the top bar.
  drawOrderStrip(ctx, battle);

  // Selected unit card + the three priced orders.
  const selected = battle.units.find((u) => u.id === battle.selectedId && !u.fallen);
  if (selected) drawUnitCard(ctx, battle, selected, view);

  // Target readout: HIT breakdown and DMG range with KILL.
  const target = view.targetId ? battle.units.find((u) => u.id === view.targetId) : null;
  if (selected && target && view.skill) drawShot(ctx, battle, selected, target, view.skill);

  // Footer: content counts and the log line.
  drawFooter(ctx, battle);

  // Log line at the bottom.
  const last = battle.log[battle.log.length - 1];
  if (last) {
    panel(ctx, 14, H - 40, W - 28, 28, 'rgba(255, 244, 220, 0.92)');
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = FONT_SMALL;
    const text = last.landed
      ? `${last.skill.toUpperCase()} hits for ${last.amount}${last.killed ? '  ·  FOE FELLED' : ''}`
      : `${last.skill.toUpperCase()} misses (${last.roll} vs ${last.hit}%)`;
    ctx.fillText(text, 30, H - 21);
  }
}

function drawOrderStrip(ctx, battle) {
  const order = battle.order.slice(0, 10);
  const x0 = 300;
  const y = 72;
  panel(ctx, x0 - 10, y - 12, 660, 32, 'rgba(255, 244, 220, 0.85)');
  ctx.textAlign = 'left';
  ctx.font = FONT_SMALL;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('TURN ORDER', x0, y + 8);
  let x = x0 + 90;
  for (const u of order) {
    ctx.fillStyle = u.side === 'ally' ? PALETTE.ally : PALETTE.foe;
    ctx.beginPath();
    ctx.arc(x, y + 1, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = '800 11px "Trebuchet MS", sans-serif';
    ctx.fillText(u.name.slice(0, 1), x, y + 5);
    x += 28;
  }
}

function drawUnitCard(ctx, battle, unit, view) {
  const x = 14;
  const y = 124;
  const w = 262;
  const h = 236;
  panel(ctx, x, y, w, h);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = FONT_BIG;
  ctx.fillText(unit.name, x + 16, y + 30);
  ctx.font = FONT_SMALL;
  ctx.fillStyle = PALETTE.inkSoft;
  const cell = cellAt(battle, unit.q, unit.r);
  const shaded = isShaded(battle, unit.q, unit.r);
  ctx.fillText(`${unit.side === 'ally' ? 'SUNBOUND' : 'SUNBURNT'}  ·  ${TERRAIN[cell.terrain].name}${shaded ? ' · SHADE' : ' · SUN'}`, x + 16, y + 50);

  // Bars: HP, AP, MORALE.
  bar(ctx, x + 16, y + 64, w - 32, 'HP', unit.hp, unit.maxHp, PALETTE.ally);
  bar(ctx, x + 16, y + 90, w - 32, 'AP', unit.ap, 3, PALETTE.gold);
  bar(ctx, x + 16, y + 116, w - 32, 'MORALE', unit.morale, 6, '#8a5ad8');

  // The three priced orders.
  const target = view.targetId ? battle.units.find((u) => u.id === view.targetId) : null;
  const skill = view.skill;
  ctx.fillStyle = PALETTE.ink;
  ctx.font = FONT;
  ctx.fillText('ORDERS', x + 16, y + 156);
  const rows = target && skill ? orders(battle, unit, target, skill) : null;
  if (!rows) {
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = FONT_SMALL;
    ctx.fillText('Pick a foe to price the shot.', x + 16, y + 180);
    ctx.fillText('Each order shows its AP and morale.', x + 16, y + 198);
    return;
  }
  [rows.attack, rows.shade, rows.burn].forEach((row, i) => {
    const ry = y + 178 + i * 20;
    if (row.label === 'Burn morale' && row.available === false) {
      ctx.fillStyle = 'rgba(90, 70, 50, 0.45)';
    } else {
      ctx.fillStyle = PALETTE.ink;
    }
    ctx.font = FONT_SMALL;
    ctx.fillText(`${i + 1}. ${row.label}`, x + 16, ry);
    ctx.textAlign = 'right';
    ctx.fillText(`${row.ap} AP · ${row.morale > 0 ? row.morale + ' MORALE' : 'NO MORALE'} · ${row.hit}%`, x + w - 16, ry);
    ctx.textAlign = 'left';
  });
}

function bar(ctx, x, y, w, label, value, max, color) {
  ctx.font = FONT_SMALL;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y + 10);
  const bx = x + 66;
  const bw = w - 66;
  ctx.fillStyle = 'rgba(60, 36, 12, 0.16)';
  ctx.beginPath();
  ctx.roundRect(bx, y + 1, bw, 10, 5);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(bx, y + 1, Math.max(0, bw * Math.min(1, value / max)), 10, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.max(0, value)}/${max}`, x + w, y + 10);
  ctx.textAlign = 'left';
}

function drawShot(ctx, battle, attacker, target, skill) {
  const hb = hitBreakdown(battle, attacker, target, skill);
  const dmg = damageRange(battle, attacker, target, skill);
  const x = W - 330;
  const y = 158;
  const w = 316;
  const h = 200;
  panel(ctx, x, y, w, h, 'rgba(255, 250, 236, 0.97)');

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = FONT_BIG;
  ctx.fillText(`${skill.name.toUpperCase()}`, x + 16, y + 30);
  ctx.font = FONT_SMALL;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText(`→ ${target.name}`, x + 16, y + 50);

  // The HIT breakdown, each named share on its own line.
  let ly = y + 80;
  for (const part of hb.parts) {
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.fillText(part.label.toUpperCase(), x + 16, ly);
    ctx.textAlign = 'right';
    ctx.fillStyle = part.value >= 0 ? '#2f6b3a' : '#9a2a08';
    ctx.fillText(`${part.value >= 0 ? '+' : ''}${part.value}`, x + w - 120, ly);
    ctx.textAlign = 'left';
    ly += 19;
  }
  ctx.strokeStyle = 'rgba(120, 70, 20, 0.35)';
  ctx.beginPath();
  ctx.moveTo(x + 16, ly - 10);
  ctx.lineTo(x + w - 16, ly - 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = FONT_BIG;
  ctx.fillText(`HIT ${hb.capped}%`, x + 16, ly + 14);

  // DMG range with KILL.
  ctx.font = FONT;
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(`DMG ${dmg.lo}-${dmg.hi}`, x + 16, ly + 40);
  if (dmg.kill) {
    ctx.fillStyle = '#fff4dc';
    ctx.beginPath();
    ctx.roundRect(x + 132, ly + 20, 58, 24, 6);
    ctx.fill();
    ctx.fillStyle = '#9a2a08';
    ctx.font = FONT;
    ctx.fillText('KILL', x + 143, ly + 37);
  }
}

function drawFooter(ctx, battle) {
  const foes = battle.units.filter((u) => u.side === 'foe' && !u.fallen).length;
  const allies = battle.units.filter((u) => u.side === 'ally' && !u.fallen).length;
  panel(ctx, 14, H - 78, W - 28, 32, 'rgba(255, 244, 220, 0.88)');
  ctx.textAlign = 'left';
  ctx.font = FONT_SMALL;
  ctx.fillStyle = PALETTE.inkSoft;
  const text = [
    [CLASSES.length, 'CLASSES'], [SKILLS.length, 'SKILLS'], [RELICS.length, 'RELICS'], [RUNES.length, 'RUNES'],
    [FOES.length, 'FOES'], [BOSSES.length, 'BOSSES'], [MAPS.length, 'MAPS'], [TERRAINS.length, 'TERRAINS'],
    [EDICTS.length, 'EDICTS'], [MEDALS.length, 'MEDALS'], [ACTS.length, 'ACTS'], [DIFFICULTIES.length, 'DIFFICULTIES'],
  ].map(([n, name]) => `${n} ${name}`).join(' · ');
  ctx.fillText(text, 30, H - 57);
  ctx.textAlign = 'right';
  ctx.fillText(`ALLIES ${allies}   FOES ${foes}`, W - 30, H - 57);
}

// ---- camp draft ----------------------------------------------------------------------------

export function drawDraft(ctx, run, offers, chosen = null) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#f6d9a0');
  sky.addColorStop(1, '#e8b26a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '800 40px "Trebuchet MS", sans-serif';
  ctx.fillText('CAMP', W / 2, 92);
  ctx.font = FONT;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText(`Act ${run.act}  ·  ${run.ledger.wins} maps cleared  ·  ${run.morale} morale in hand`, W / 2, 124);
  ctx.fillText('Draft one: relics and runes stay with the squad, edicts rule the next battle.', W / 2, 150);
  // The kit already carried, so the camp reads as a run in progress and not a first screen.
  const carried = [...(run.relics ?? []).map((r) => r.name), ...(run.runes ?? []).map((r) => r.name)];
  if (carried.length) {
    ctx.font = FONT_SMALL;
    ctx.fillStyle = '#9a6a1e';
    ctx.fillText(`CARRIED  ${carried.join('  ·  ')}`, W / 2, 176);
  }

  offers.forEach((offer, i) => {
    const x = W / 2 - 430 + i * 300;
    const y = 200;
    const w = 270;
    const h = 330;
    const picked = chosen && chosen.item.id === offer.item.id;
    panel(ctx, x, y, w, h, picked ? 'rgba(255, 250, 232, 1)' : 'rgba(255, 244, 220, 0.94)', picked ? '#c98a1e' : undefined);
    if (picked) {
      ctx.strokeStyle = '#c98a1e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 10);
      ctx.stroke();
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = '#9a6a1e';
    ctx.font = FONT_SMALL;
    ctx.fillText(offer.kind.toUpperCase(), x + 20, y + 30);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = FONT_BIG;
    wrapText(ctx, offer.item.name, x + 20, y + 66, w - 40, 26);
    // A small drawn sigil for the offer: a sun, a rune ring or a scroll.
    ctx.save();
    ctx.translate(x + w / 2, y + 170);
    if (offer.kind === 'relic') drawRelic(ctx);
    else if (offer.kind === 'rune') drawRune(ctx);
    else drawScroll(ctx);
    ctx.restore();
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = FONT_SMALL;
    wrapText(ctx, offer.item.text ?? '', x + 20, y + 240, w - 40, 17);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = FONT;
  ctx.fillText('Choose with the number keys, or click a card.', W / 2, 610);

  // The squad as drawn figures, so the camp shows who carries the kit.
  const squad = run.squad ?? [];
  const gap = 130;
  squad.forEach((cls, i) => {
    const x = W / 2 - ((squad.length - 1) * gap) / 2 + i * gap;
    drawUnit(ctx, cls.id, x, 690, 36, { side: 'ally' });
    ctx.textAlign = 'center';
    ctx.font = FONT_SMALL;
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.fillText(cls.name, x, 714);
  });
}

function drawRelic(ctx) {
  ctx.fillStyle = '#e8b23c';
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a4a10';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#fff4dc';
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 12, Math.sin(a) * 12);
    ctx.lineTo(Math.cos(a) * 26, Math.sin(a) * 26);
    ctx.lineTo(Math.cos(a + 0.3) * 14, Math.sin(a + 0.3) * 14);
    ctx.closePath();
    ctx.fill();
  }
}

function drawRune(ctx) {
  ctx.strokeStyle = '#5a6bd8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-16, 16);
  ctx.lineTo(0, -22);
  ctx.lineTo(16, 16);
  ctx.moveTo(-8, 4);
  ctx.lineTo(8, 4);
  ctx.stroke();
}

function drawScroll(ctx) {
  ctx.fillStyle = '#f6e8c8';
  ctx.fillRect(-30, -36, 60, 72);
  ctx.strokeStyle = '#7a4a10';
  ctx.lineWidth = 3;
  ctx.strokeRect(-30, -36, 60, 72);
  ctx.beginPath();
  for (let i = -22; i <= 22; i += 11) {
    ctx.moveTo(-20, i);
    ctx.lineTo(20, i);
  }
  ctx.stroke();
  ctx.fillStyle = '#c98a1e';
  ctx.beginPath();
  ctx.arc(0, -36, 8, 0, Math.PI * 2);
  ctx.arc(0, 36, 8, 0, Math.PI * 2);
  ctx.fill();
}

// ---- victory ledger ------------------------------------------------------------------------

export function drawVictory(ctx, run, battle) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#f7e2b0');
  sky.addColorStop(1, '#e2a95a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // A big sun disc behind the ledger.
  ctx.fillStyle = 'rgba(255, 224, 138, 0.65)';
  ctx.beginPath();
  ctx.arc(W / 2, 250, 170, 0, Math.PI * 2);
  ctx.fill();

  const x = W / 2 - 360;
  const y = 96;
  const w = 720;
  const h = 604;
  panel(ctx, x, y, w, h, 'rgba(255, 250, 236, 0.97)');

  // A gold ribbon on the card's top edge.
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.roundRect(x + w / 2 - 130, y - 16, 260, 32, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.goldDeep;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5c3008';
  ctx.font = '800 16px "Trebuchet MS", sans-serif';
  ctx.fillText('THE SUN KEPT ITS OWN LEDGER', W / 2, y + 5);

  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '800 40px "Trebuchet MS", sans-serif';
  ctx.fillText('LEDGER CLOSED', W / 2, y + 68);
  ctx.font = FONT;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText(`${battle.map.name}  ·  ${battle.map.act ? 'Act ' + battle.map.act : ''} cleared  ·  ${run.morale} morale in hand`, W / 2, y + 100);

  // The battle's tally, full width, big and quiet.
  const tally = [
    ['Rounds fought', battle.ledger.rounds],
    ['Foes felled', battle.ledger.foes],
    ['Morale spent', battle.ledger.morale],
    ['Maps cleared', run.ledger.wins],
  ];
  ctx.textAlign = 'left';
  tally.forEach(([label, value], i) => {
    const ry = y + 156 + i * 44;
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = FONT;
    ctx.fillText(label, x + 44, ry);
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.ink;
    ctx.font = FONT_BIG;
    ctx.fillText(String(value), x + w - 44, ry);
    ctx.textAlign = 'left';
    ctx.strokeStyle = 'rgba(120, 70, 20, 0.18)';
    ctx.beginPath();
    ctx.moveTo(x + 44, ry + 17);
    ctx.lineTo(x + w - 44, ry + 17);
    ctx.stroke();
  });

  // Medals as drawn chips, three to a row.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = FONT;
  ctx.fillText('MEDALS', x + 44, y + 360);
  const medals = (run.medals ?? []).slice(-6);
  if (!medals.length) {
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = FONT_SMALL;
    ctx.fillText('none yet - the ledger keeps counting', x + 44, y + 388);
  }
  medals.forEach((id, i) => {
    const m = MEDALS.find((x2) => x2.id === id);
    const cx = x + 64 + (i % 3) * 236;
    const cy = y + 394 + Math.floor(i / 3) * 36;
    ctx.fillStyle = i % 2 ? '#e8b23c' : '#d98a4a';
    ctx.beginPath();
    ctx.arc(cx, cy - 6, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a4a10';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fff4dc';
    ctx.beginPath();
    ctx.arc(cx, cy - 6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = FONT_SMALL;
    ctx.fillText(m ? m.name : id, cx + 24, cy - 1);
  });

  // How far into the campaign this run is: three acts, the current one lit.
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = FONT_SMALL;
  ctx.fillText(`ACT ${run.act} OF 3`, x + 44, y + 472);
  for (let i = 0; i < 3; i++) {
    const px = x + 150 + i * 190;
    ctx.fillStyle = i < run.act ? PALETTE.gold : 'rgba(120, 70, 20, 0.16)';
    ctx.beginPath();
    ctx.roundRect(px, y + 456, 176, 16, 8);
    ctx.fill();
  }

  // The squad that closed the ledger, drawn at the card's foot.
  ctx.strokeStyle = 'rgba(120, 70, 20, 0.18)';
  ctx.beginPath();
  ctx.moveTo(x + 40, y + h - 104);
  ctx.lineTo(x + w - 40, y + h - 104);
  ctx.stroke();
  const squad = run.squad ?? [];
  const gap = 120;
  squad.forEach((cls, i) => {
    const sx = W / 2 - ((squad.length - 1) * gap) / 2 + i * gap;
    drawUnit(ctx, cls.id, sx, y + h - 58, 34, { side: 'ally' });
    ctx.textAlign = 'center';
    ctx.font = FONT_SMALL;
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.fillText(cls.name, sx, y + h - 30);
  });
}

// ---- helpers -------------------------------------------------------------------------------

export function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = String(text).split(' ');
  let line = '';
  let ly = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, ly);
      line = word;
      ly += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, ly);
}

export const CANVAS = { W, H };
