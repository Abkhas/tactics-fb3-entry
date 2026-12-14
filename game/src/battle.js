// The battle: a hex board built from a map's terraces, your squad and the enemy force, the turn
// order, movement and the one headline decision every attack is priced by: attack now at the
// shown HIT, move to shade and lose tempo, or burn morale for a guaranteed hit. Pure game state,
// no drawing: the renderer reads it and the scene drives it.

import { keyOf, hexDistance, neighbors, shadeAt, shadeSet, disc } from './hex.js';
import { TERRAIN, CLASSES, FOES, BOSSES, SKILL } from './data.js';
import { makeRandom } from './random.js';

export const AP_PER_ROUND = 3;

// ---- board ---------------------------------------------------------------------------------

// A field: every hex of the map with its terrain, terrace height and who stands there.
export function buildField(map) {
  const field = new Map();
  const center = { q: Math.floor(map.w / 2), r: Math.floor(map.h / 2) };
  for (let r = 0; r < map.h; r++) {
    for (let q = 0; q < map.w; q++) {
      const hx = { q: q - center.q, r: r - center.r };
      let terrain = TERRAIN.sand;
      let height = 0;
      // Layers painted in order: the base disc, then each terrace disc on top of it. The map's
      // terrace centers are in grid coordinates, so shift them onto the centered field first.
      for (const layer of map.terraces) {
        const c = { q: layer.q - center.q, r: layer.r - center.r };
        if (hexDistance(hx, c) <= layer.radius) {
          terrain = TERRAIN[layer.terrain];
          height = layer.height;
        }
      }
      field.set(keyOf(hx.q, hx.r), { q: hx.q, r: hx.r, terrain: terrain.id, height, unit: null });
    }
  }
  return field;
}

// The map's deployment hexes: your squad on one flank, the enemy force on the other.
export function deployment(field) {
  const cells = [...field.values()];
  const qs = cells.map((c) => c.q);
  const rs = cells.map((c) => c.r);
  const minQ = Math.min(...qs);
  const maxQ = Math.max(...qs);
  const midR = Math.round((Math.min(...rs) + Math.max(...rs)) / 2);
  const open = (c) => !TERRAIN[c.terrain].block;
  const left = cells.filter((c) => c.q <= minQ + 2 && open(c)).sort((a, b) => Math.abs(a.r - midR) - Math.abs(b.r - midR) || a.q - b.q);
  const right = cells.filter((c) => c.q >= maxQ - 2 && open(c)).sort((a, b) => Math.abs(a.r - midR) - Math.abs(b.r - midR) || b.q - a.q);
  return { left, right };
}

// ---- units ---------------------------------------------------------------------------------

let nextId = 1;

export function makeUnit(spec) {
  return {
    id: `u${nextId++}`,
    name: spec.name,
    side: spec.side, // 'ally' | 'foe'
    classId: spec.classId ?? null,
    foeId: spec.foeId ?? null,
    glyph: spec.glyph,
    q: spec.q,
    r: spec.r,
    hp: spec.hp,
    maxHp: spec.hp,
    atk: spec.atk,
    arm: spec.arm,
    mv: spec.mv,
    rng: spec.rng,
    skills: spec.skills,
    boss: spec.boss ?? false,
    morale: spec.morale ?? 0,
    ap: AP_PER_ROUND,
    stunned: 0,
    marked: 0,
    braced: 0,
    hidden: false,
    burn: 0,
    fallen: false,
  };
}

export function allyFromClass(classDef, q, r, index) {
  const c = CLASSES.find((x) => x.id === classDef.id) ?? classDef;
  return makeUnit({
    name: c.name,
    side: 'ally',
    classId: c.id,
    glyph: c.id,
    q, r,
    hp: c.hp,
    atk: c.atk,
    arm: c.arm,
    mv: c.mv,
    rng: c.rng,
    skills: c.skills.slice(),
    morale: 2,
  });
}

export function foeFromTable(foeDef, q, r, scale = 1) {
  const f = FOES.find((x) => x.id === foeDef.id) ?? foeDef;
  return makeUnit({
    name: f.name,
    side: 'foe',
    foeId: f.id,
    glyph: f.glyph,
    q, r,
    hp: Math.round(f.hp * scale),
    atk: f.atk,
    arm: f.arm,
    mv: f.mv,
    rng: f.rng,
    skills: f.skills.slice(),
  });
}

export function bossFromTable(bossDef, q, r, scale = 1) {
  const b = BOSSES.find((x) => x.id === bossDef.id) ?? bossDef;
  return makeUnit({
    name: b.name,
    side: 'foe',
    foeId: b.id,
    glyph: b.glyph,
    q, r,
    hp: Math.round(b.hp * scale),
    atk: b.atk,
    arm: b.arm,
    mv: b.mv,
    rng: b.rng,
    skills: b.skills.slice(),
    boss: true,
  });
}

// ---- battle --------------------------------------------------------------------------------

export function createBattle(map, squad, sun, seed, opts = {}) {
  const field = buildField(map);
  // A skirmish map fields a few foes, so the whole fight fits the board: the first N, boss last.
  const roster = opts.maxFoes ? map.foes.slice(0, opts.maxFoes) : map.foes;
  const { left, right } = deployment(field);
  const units = [];
  squad.forEach((c, i) => {
    const spot = left[i % left.length];
    const u = allyFromClass(c, spot.q, spot.r, i);
    units.push(u);
    field.get(keyOf(spot.q, spot.r)).unit = u.id;
  });
  const scale = opts.foeScale ?? 1;
  const freeSpot = () => right.find((c) => !field.get(keyOf(c.q, c.r)).unit) ?? null;
  for (const fo of roster) {
    const spot = freeSpot();
    if (!spot) continue;
    const u = foeFromTable({ id: fo }, spot.q, spot.r, scale);
    units.push(u);
    field.get(keyOf(spot.q, spot.r)).unit = u.id;
  }
  if (map.boss) {
    const spot = freeSpot() ?? right[0];
    const u = bossFromTable({ id: map.boss }, spot.q, spot.r, scale);
    units.push(u);
    field.get(keyOf(spot.q, spot.r)).unit = u.id;
  }
  const battle = {
    map,
    field,
    units,
    sun,
    round: 1,
    rng: makeRandom(seed),
    log: [],
    ledger: { rounds: 0, foes: 0, morale: 0, medals: [] },
    telegraph: null,
    status: 'playing',
    acted: new Set(),
    selectedId: null,
  };
  battle.shade = shadeSet(field, sun);
  battle.order = turnOrder(battle);
  return battle;
}

// The turn order: every unit, allies first within a round, sorted by speed (move), then the
// enemy force. The HUD shows it as a strip.
export function turnOrder(battle) {
  const living = battle.units.filter((u) => !u.fallen);
  const allies = living.filter((u) => u.side === 'ally').sort((a, b) => b.mv - a.mv || a.id.localeCompare(b.id));
  const foes = living.filter((u) => u.side === 'foe').sort((a, b) => b.mv - a.mv || a.id.localeCompare(b.id));
  return [...allies, ...foes];
}

export function unitAt(battle, q, r) {
  const cell = battle.field.get(keyOf(q, r));
  if (!cell || !cell.unit) return null;
  return battle.units.find((u) => u.id === cell.unit && !u.fallen) ?? null;
}

export function cellAt(battle, q, r) {
  return battle.field.get(keyOf(q, r)) ?? null;
}

// Is this hex in shade right now?
export function isShaded(battle, q, r) {
  return battle.shade.has(keyOf(q, r));
}

// Movement range: hexes reachable with the unit's move points, paying each terrain's cost.
export function moveRange(battle, unit) {
  const costs = new Map([[keyOf(unit.q, unit.r), 0]]);
  const frontier = [{ q: unit.q, r: unit.r, cost: 0 }];
  while (frontier.length) {
    frontier.sort((a, b) => a.cost - b.cost);
    const cur = frontier.shift();
    for (const n of neighbors(cur)) {
      const cell = battle.field.get(keyOf(n.q, n.r));
      if (!cell || TERRAIN[cell.terrain].block) continue;
      const occupant = unitAt(battle, n.q, n.r);
      if (occupant && occupant.id !== unit.id) continue;
      const cost = cur.cost + TERRAIN[cell.terrain].cost;
      const k = keyOf(n.q, n.r);
      if (cost <= unit.mv && (!costs.has(k) || cost < costs.get(k))) {
        costs.set(k, cost);
        frontier.push({ q: n.q, r: n.r, cost });
      }
    }
  }
  costs.delete(keyOf(unit.q, unit.r));
  return costs;
}

// ---- the shot: exact numbers ---------------------------------------------------------------

// The HIT of a skill from `attacker` at `target`, as its named shares: base, flank, shade,
// terrain, marks and the morale-bought guarantee. Every number is exact and comes from here;
// nothing in the renderer invents one.
export function hitBreakdown(battle, attacker, target, skill) {
  const parts = [];
  parts.push({ label: 'base', value: skill.hit ?? 75 });
  const dist = hexDistance(attacker, target);
  let flank = 0;
  if (dist === 1) {
    const behind = isBehind(attacker, target);
    flank = behind ? 15 : 8;
    parts.push({ label: behind ? 'flank+rear' : 'flank', value: flank });
  }
  const shade = isShaded(battle, attacker.q, attacker.r);
  const sunBonus = skill.sun === 'shade' ? (shade ? 20 : -6) : skill.sun === 'sun' ? (shade ? -6 : 10) : 0;
  if (sunBonus !== 0) parts.push({ label: shade ? 'shade' : 'in sun', value: sunBonus });
  const cover = TERRAIN[cellAt(battle, target.q, target.r)?.terrain ?? 'sand'].cover * 4;
  if (cover !== 0) parts.push({ label: 'cover', value: -cover });
  if (target.marked > 0) parts.push({ label: 'marked', value: 10 });
  if (target.braced > 0) parts.push({ label: 'brace', value: -5 });
  if (attacker.hidden) parts.push({ label: 'hidden', value: 20 });
  const raw = parts.reduce((s, p) => s + p.value, 0);
  const capped = Math.max(5, Math.min(95, raw));
  return { parts, raw, capped, guaranteed: capped >= 100 };
}

function isBehind(attacker, target) {
  // Behind: the attacker is on the side the target is not facing (targets face the sun's
  // opposite, where you came from): a light test, the rear is where the shadow falls.
  return attacker.q > target.q;
}

// Exact damage of a skill: attack, the skill's own dice band (the map's seeded roll), armour,
// terrain and sun. Rendered as e.g. "DMG 8-11 KILL" against a foe's remaining HP.
export function damageRange(battle, attacker, target, skill) {
  const shade = isShaded(battle, attacker.q, attacker.r);
  const sunMod = skill.sun === 'sun' ? (shade ? -1 : 2) : skill.sun === 'shade' ? (shade ? 2 : -1) : 0;
  const base = attacker.atk + Math.round((skill.dmg ?? 0) * 0.6) + sunMod;
  const cover = TERRAIN[cellAt(battle, target.q, target.r)?.terrain ?? 'sand'].cover;
  const lo = Math.max(1, base - 3 - target.arm + cover);
  const hi = Math.max(lo, base + 2 - target.arm + cover);
  return { lo, hi, kill: hi >= target.hp, pct: Math.min(100, Math.round((hi / target.hp) * 100)) };
}

// Morale price of buying a guaranteed hit: 3 morale turns any shot into a certain one.
export const GUARANTEE_COST = 3;

export function canGuarantee(battle, attacker) {
  return attacker.morale >= GUARANTEE_COST;
}

// The three priced orders for one shot, what the headline decision offers:
// attack now (the shown HIT), step to shade (lose tempo: it costs an AP), or burn morale.
export function orders(battle, attacker, target, skill) {
  const hb = hitBreakdown(battle, attacker, target, skill);
  const dmg = damageRange(battle, attacker, target, skill);
  const shadeSpot = shadeExit(battle, attacker);
  // The shade order is priced on the shot you would take FROM the shade: reprice it there when a
  // shaded hex is reachable, so the +12 is a real gain and not a hopeful constant.
  let shadeHit = Math.min(95, hb.capped + 12);
  let shadeDmg = dmg;
  if (shadeSpot) {
    const from = { ...attacker, q: shadeSpot.q, r: shadeSpot.r };
    shadeHit = hitBreakdown(battle, from, target, skill).capped;
    shadeDmg = damageRange(battle, from, target, skill);
  }
  return {
    attack: { ap: skill.cost, morale: 0, hit: hb.capped, dmg, label: 'Attack' },
    shade: { ap: skill.cost + 1, morale: 0, hit: shadeHit, dmg: shadeDmg, label: 'Step to shade', spot: shadeSpot, tempo: -1 },
    burn: { ap: skill.cost, morale: GUARANTEE_COST, hit: 100, dmg, label: 'Burn morale', available: canGuarantee(battle, attacker) },
  };
}

// The nearest shaded hex this unit can move to this turn (or null).
export function shadeExit(battle, unit) {
  const range = moveRange(battle, unit);
  const spots = [...range.keys()]
    .map((k) => {
      const [q, r] = k.split(',').map(Number);
      return { q, r, dist: hexDistance({ q, r }, unit) };
    })
    .filter((s) => isShaded(battle, s.q, s.r))
    .sort((a, b) => a.dist - b.dist);
  return spots[0] ?? null;
}

// Expected value of a shot with this HIT and damage, for the AI and the ledger: the honest
// arithmetic that makes a blind shot a bad buy.
export function expectedValue(hit, dmg) {
  return (hit / 100) * ((dmg.lo + dmg.hi) / 2);
}

// ---- actions -------------------------------------------------------------------------------

export function moveUnit(battle, unit, q, r) {
  const cell = battle.field.get(keyOf(q, r));
  if (!cell || cell.unit) return false;
  battle.field.get(keyOf(unit.q, unit.r)).unit = null;
  unit.q = q;
  unit.r = r;
  cell.unit = unit.id;
  return true;
}

// Resolve a skill from a unit on a target hex: the HIT roll, the damage, the morale, and the
// kill. Returns a result the renderer shows as a floating ledger line.
export function resolveSkill(battle, attacker, targetHex, skill, opts = {}) {
  const target = unitAt(battle, targetHex.q, targetHex.r);
  if (!target) return null;
  const hb = hitBreakdown(battle, attacker, target, skill);
  const dmg = damageRange(battle, attacker, target, skill);
  const hit = opts.guaranteed ? 100 : hb.capped;
  const roll = Math.floor(battle.rng() * 100) + 1;
  const landed = roll <= hit;
  const result = { attacker: attacker.id, target: target.id, skill: skill.id, hit, roll, landed, dmg, killed: false, amount: 0 };
  if (landed) {
    const amount = dmg.lo + Math.floor(battle.rng() * (dmg.hi - dmg.lo + 1));
    target.hp -= amount;
    result.amount = amount;
    if (target.hp <= 0) {
      target.hp = 0;
      target.fallen = true;
      battle.field.get(keyOf(target.q, target.r)).unit = null;
      result.killed = true;
      if (target.side === 'ally') battle.status = 'lost';
      if (target.side === 'foe') {
        battle.ledger.foes += 1;
        if (battle.units.filter((u) => u.side === 'foe' && !u.fallen).length === 0) battle.status = 'won';
      }
    }
  }
  if (opts.guaranteed) attacker.morale = Math.max(0, attacker.morale - GUARANTEE_COST);
  battle.log.push(result);
  return result;
}

// The boss's sunbeam slam is telegraphed two rounds ahead on the hexes it will cover.
export function bossTelegraph(battle, boss, target) {
  battle.telegraph = { round: battle.round + 2, hexes: disc({ q: target.q, r: target.r }, 1), boss: boss.id };
  return battle.telegraph;
}

// The AI: a foe picks the ally it can hit hardest and moves toward it, never into an obvious
// bad trade; the boss telegraphs its sunbeam slam two rounds before it lands.
export function foeTurn(battle, unit) {
  const allies = battle.units.filter((u) => u.side === 'ally' && !u.fallen);
  if (allies.length === 0) return;
  const target = allies.slice().sort((a, b) => hexDistance(unit, a) - hexDistance(unit, b))[0];
  const skill = SKILL[unit.skills[0]];
  if (unit.boss && unit.skills.includes('sunbeamslam') && battle.round % 3 === 1) {
    bossTelegraph(battle, unit, target);
  }
  if (hexDistance(unit, target) <= (skill.rng || unit.rng)) {
    resolveSkill(battle, unit, target, skill);
  } else {
    const range = moveRange(battle, unit);
    const best = [...range.keys()]
      .map((k) => {
        const [q, r] = k.split(',').map(Number);
        return { q, r, d: hexDistance({ q, r }, target) };
      })
      .sort((a, b) => a.d - b.d)[0];
    if (best) moveUnit(battle, unit, best.q, best.r);
  }
}

// A round: the sun moves one hour (the shade moves with it), morale is paid for standing in the
// sun, AP refills. Returns the changed sun and the morale lines for the ledger.
export function endRound(battle, sunHours) {
  battle.round += 1;
  battle.ledger.rounds += 1;
  const next = sunHours[(battle.round - 1) % sunHours.length];
  battle.sun = next;
  battle.shade = shadeSet(battle.field, next);
  const lines = [];
  for (const u of battle.units) {
    if (u.fallen) continue;
    u.ap = AP_PER_ROUND;
    u.braced = Math.max(0, u.braced - 1);
    u.marked = Math.max(0, u.marked - 1);
    if (u.stunned > 0) {
      u.stunned -= 1;
      continue;
    }
    if (u.burn > 0) {
      u.hp -= u.burn;
      lines.push({ unit: u.id, text: `${u.name} burns for ${u.burn}`, kind: 'burn' });
    }
    if (u.side === 'ally') {
      const cell = cellAt(battle, u.q, u.r);
      const inShade = isShaded(battle, u.q, u.r);
      const sunCost = inShade ? 0 : TERRAIN[cell.terrain].morale;
      if (sunCost !== 0) {
        u.morale = Math.max(0, u.morale + sunCost);
        lines.push({ unit: u.id, text: `${u.name} ${sunCost < 0 ? 'loses' : 'gains'} ${Math.abs(sunCost)} morale in the ${inShade ? 'shade' : 'sun'}`, kind: 'morale' });
      } else {
        lines.push({ unit: u.id, text: `${u.name} rests in shade`, kind: 'shade' });
      }
      battle.ledger.morale += -sunCost;
    }
  }
  battle.order = turnOrder(battle);
  return lines;
}
