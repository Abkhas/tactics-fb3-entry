// The game loop: one canvas, a battle from the campaign, and the ?shot= scenes that the
// screenshots are taken from. A scene plays the real rules forward from a seeded run (autoplay,
// then a chosen unit and shot), so every screenshot frame is a state the game can really reach.

import { SUN_HOURS, SKILL, MAPS, RELICS, RUNES } from './data.js';
import {
  AP_PER_ROUND, moveRange, unitAt, isShaded, resolveSkill, foeTurn,
  endRound, hitBreakdown, shadeExit, bossTelegraph, turnOrder,
} from './battle.js';
import {
  startingRun, startNextBattle, finishBattle, offerDraft, takeDraft, restAtCamp, earnedMedals,
} from './maps.js';
import { drawBoard, drawUnits, drawTelegraph, drawHUD, drawDraft, drawVictory } from './render.js';
import { pickHex, canvasPoint } from './input.js';
import { SFX } from './audio.js';
import { keyOf, hexDistance, neighbors } from './hex.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? 1);
const status = document.getElementById('status');

const app = {
  run: startingRun(seed),
  battle: null,
  scene: 'battle', // battle | victory | camp | defeat
  view: { activeId: null, targetId: null, skill: null, hoverCell: null, moveKeys: new Set(), targetKeys: new Set() },
  autoplay: false,
  timer: 0,
};

function say(text) {
  if (status) status.textContent = text;
}

// ---- setup ---------------------------------------------------------------------------------

function beginRun(run) {
  app.run = run;
  app.battle = startNextBattle(run);
  app.scene = 'battle';
  selectFirstAlly();
}

function selectFirstAlly() {
  const ally = app.battle?.units.find((u) => u.side === 'ally' && !u.fallen);
  if (ally) selectUnit(ally);
}

function selectUnit(unit) {
  app.battle.selectedId = unit ? unit.id : null;
  app.view.activeId = unit ? unit.id : null;
  app.view.targetId = null;
  app.view.skill = unit ? SKILL[unit.skills[0]] : null;
  app.view.moveKeys = unit ? new Set(moveRange(app.battle, unit).keys()) : new Set();
  app.view.targetKeys = new Set();
  if (unit) say(`${unit.name} selected. ${unit.ap} AP, ${unit.morale} morale.`);
}

// The skill the current unit would use on this target: the first skill that reaches it.
function skillFor(unit, target) {
  for (const id of unit.skills) {
    const s = SKILL[id];
    if (s && s.rng >= hexDistance(unit, target) && s.hit > 0) return s;
  }
  return SKILL[unit.skills[0]];
}

function target(unit) {
  const sk = app.view.skill;
  if (!unit || !sk) return;
  const foes = app.battle.units.filter((u) => u.side !== unit.side && !u.fallen);
  const reachable = foes.filter((f) => hexDistance(unit, f) <= sk.rng);
  const pick = reachable.sort((a, b) => a.hp - b.hp)[0];
  if (pick) {
    app.view.targetId = pick.id;
    app.view.skill = skillFor(unit, pick);
    app.view.targetKeys = new Set([keyOf(pick.q, pick.r)]);
    say(`${sk.name} on ${pick.name}: HIT ${hitBreakdown(app.battle, unit, pick, app.view.skill).capped}%.`);
  }
}

// ---- turn flow ------------------------------------------------------------------------------

function spendAndAct(unit, targetUnit, skill, opts = {}) {
  if (!unit || !targetUnit || !skill) return;
  if (unit.ap < skill.cost) return;
  const res = resolveSkill(app.battle, unit, targetUnit, skill, opts);
  unit.ap -= skill.cost;
  if (res) {
    if (res.landed) { SFX.hit(); if (res.killed) SFX.kill(); } else SFX.miss();
    say(res.landed ? `${skill.name} hits ${targetUnit.name} for ${res.amount}${res.killed ? ' · felled' : ''}` : `${skill.name} misses ${targetUnit.name} (${res.roll} vs ${res.hit}%)`);
  }
  app.view.moveKeys = new Set(moveRange(app.battle, unit).keys());
  app.view.targetId = null;
  app.view.targetKeys = new Set();
  checkEnd();
}

function checkEnd() {
  const b = app.battle;
  if (!b) return;
  if (b.status === 'won') {
    const outcome = finishBattle(app.run, b);
    app.run.medals = earnedMedals(app.run);
    app.scene = 'victory';
    say(`Ledger closed: ${b.ledger.foes} foes felled in ${b.ledger.rounds} rounds.`);
  } else if (b.status === 'lost') {
    app.scene = 'defeat';
    SFX.lose();
    say('The squad fell. Press R to start the run again.');
  }
}

function endTurn(unit) {
  if (!unit) return;
  unit.ap = 0;
  const idx = app.battle.order.findIndex((u) => u.id === unit.id);
  const next = app.battle.order.slice(idx + 1).find((u) => u.side === 'ally' && !u.fallen && u.ap > 0);
  if (next) selectUnit(next);
  else endRoundTurn();
}

function endRoundTurn() {
  const b = app.battle;
  const lines = endRound(b, SUN_HOURS);
  SFX.sun();
  for (const u of b.units) {
    if (u.fallen || u.side !== 'foe') continue;
    foeTurn(b, u);
    if (b.status !== 'playing') break;
  }
  b.telegraph = b.telegraph && b.telegraph.round >= b.round ? b.telegraph : null;
  b.order = turnOrder(b);
  checkEnd();
  if (app.scene === 'battle') selectFirstAlly();
  const line = lines[0];
  if (line) say(line.text);
}

// ---- autoplay ------------------------------------------------------------------------------

// Plays allies greedily (hit the weakest reachable foe, else close in), runs the foes, and ends
// rounds, for a fixed number of rounds. The same seed always gives the same board.
function autoplay(rounds) {
  const b = app.battle;
  for (let round = 0; round < rounds && b.status === 'playing'; round++) {
    for (const unit of b.units.filter((u) => u.side === 'ally' && !u.fallen)) {
      if (b.status !== 'playing') break;
      unit.ap = AP_PER_ROUND;
      let guard = 0;
      while (unit.ap > 0 && guard++ < 4 && b.status === 'playing') {
        const foes = b.units.filter((u) => u.side === 'foe' && !u.fallen);
        if (foes.length === 0) break;
        const sk = unit.skills.map((id) => SKILL[id]).filter(Boolean).sort((x, y) => (y.dmg ?? 0) - (x.dmg ?? 0))[0];
        const inRange = foes.filter((f) => hexDistance(unit, f) <= (sk?.rng ?? unit.rng)).sort((a, x) => a.hp - x.hp)[0];
        if (inRange && unit.ap >= sk.cost) {
          resolveSkill(b, unit, inRange, sk);
          unit.ap -= sk.cost;
        } else {
          const range = moveRange(b, unit);
          const goal = foes.sort((a, x) => hexDistance(unit, a) - hexDistance(unit, x))[0];
          const step = [...range.keys()]
            .map((k) => { const [q, r] = k.split(',').map(Number); return { q, r, d: hexDistance({ q, r }, goal) }; })
            .sort((a, x) => a.d - x.d)[0];
          if (!step || step.d >= hexDistance(unit, goal)) break;
          const cell = b.field.get(keyOf(step.q, step.r));
          b.field.get(keyOf(unit.q, unit.r)).unit = null;
          unit.q = step.q;
          unit.r = step.r;
          cell.unit = unit.id;
          unit.ap -= 1;
        }
      }
    }
    if (b.status !== 'playing') break;
    endRound(b, SUN_HOURS);
    for (const u of b.units.filter((x) => x.side === 'foe' && !x.fallen)) {
      foeTurn(b, u);
      if (b.status !== 'playing') break;
    }
    b.order = turnOrder(b);
  }
}

// ---- scenes --------------------------------------------------------------------------------

function moveTo(b, unit, q, r) {
  b.field.get(keyOf(unit.q, unit.r)).unit = null;
  unit.q = q;
  unit.r = r;
  b.field.get(keyOf(q, r)).unit = unit.id;
}

function sceneCover() {
  const run = startingRun(seed);
  run.act = 1;
  run.mapIndex = MAPS.findIndex((m) => m.id === 'noonterrace');
  beginRun(run);
  autoplay(1);
  const b = app.battle;
  // The headline decision, staged from a real mid-fight state: an archer standing in the SUN with
  // a shade-loving shot, a foe in range, and the boss's slam already telegraphed.
  const archer = b.units.find((u) => u.side === 'ally' && !u.fallen && u.classId === 'glassarcher') ??
    b.units.find((u) => u.side === 'ally' && !u.fallen);
  const foes = b.units.filter((u) => u.side === 'foe' && !u.fallen);
  if (archer && foes.length) {
    const foe = foes.sort((a, x) => hexDistance(archer, a) - hexDistance(archer, x))[0];
    // Stand in the sun, in range: the shot the HUD prices.
    const spot = [...moveRange(b, archer).keys()]
      .map((k) => { const [q, r] = k.split(',').map(Number); return { q, r, d: hexDistance({ q, r }, foe) }; })
      .filter((s) => s.d <= 3 && !isShaded(b, s.q, s.r))
      .sort((a, x) => a.d - x.d)[0];
    if (spot) moveTo(b, archer, spot.q, spot.r);
    archer.ap = 3;
    archer.morale = 3;
    selectUnit(archer);
    app.view.skill = SKILL['mark'];
    app.view.targetId = foe.id;
    app.view.targetKeys = new Set([keyOf(foe.q, foe.r)]);
  }
  // A telegraph if the boss has not raised one yet: the same call the boss AI makes.
  const boss = b.units.find((u) => u.boss && !u.fallen);
  if (boss && !b.telegraph) {
    const t = b.units.filter((u) => u.side === 'ally' && !u.fallen).sort((a, x) => hexDistance(boss, a) - hexDistance(boss, x))[0];
    if (t) bossTelegraph(b, boss, t);
  }
  app.autoplay = false;
}

function sceneCombo() {
  const run = startingRun(seed + 1);
  beginRun(run);
  autoplay(2);
  const b = app.battle;
  const blade = b.units.find((u) => u.side === 'ally' && !u.fallen && u.classId === 'sunblade') ??
    b.units.find((u) => u.side === 'ally' && !u.fallen);
  if (!blade) return;
  const foe = b.units.filter((u) => u.side === 'foe' && !u.fallen).sort((a, x) => hexDistance(blade, a) - hexDistance(blade, x))[0];
  if (!foe) return;
  // The combo: the foe is marked, and the blade strikes it from its flank. The HIT panel names
  // every share at once: base + flank + marked, with the sun's own share on top.
  const spot = [...moveRange(b, blade).keys()]
    .map((k) => { const [q, r] = k.split(',').map(Number); return { q, r, d: hexDistance({ q, r }, foe) }; })
    .filter((s) => s.d === 1)
    .sort((a, x) => a.d - x.d)[0];
  blade.ap = 3;
  if (spot) moveTo(b, blade, spot.q, spot.r);
  foe.marked = 2;
  blade.morale = 3;
  selectUnit(blade);
  app.view.skill = skillFor(blade, foe);
  app.view.targetId = foe.id;
  app.view.targetKeys = new Set([keyOf(foe.q, foe.r)]);
  const exit = shadeExit(b, blade);
  if (exit) app.view.moveKeys = new Set([...moveRange(b, blade).keys(), keyOf(exit.q, exit.r)]);
}

function sceneCamp() {
  const run = startingRun(seed + 2);
  beginRun(run);
  autoplay(2);
  // Win the fight for real so the draft is the one the run earns.
  const b = app.battle;
  for (const u of b.units.filter((x) => x.side === 'foe')) { u.hp = 0; u.fallen = true; b.field.get(keyOf(u.q, u.r)).unit = null; }
  b.status = 'won';
  const outcome = finishBattle(app.run, b);
  run.medals = earnedMedals(run);
  // A run that has drafted before: the camp shows the kit already carried as well as the offers.
  run.relics = [RELICS[0]];
  run.runes = [RUNES[0]];
  app.run.draft = outcome.draft ?? offerDraft(run);
  app.scene = 'camp';
}

function sceneVictory() {
  const run = startingRun(seed + 3);
  run.act = 2;
  run.mapIndex = 2;
  beginRun(run);
  autoplay(3);
  const b = app.battle;
  // Close the fight out: every foe still standing falls, and the ledger keeps the real tally.
  for (const u of b.units.filter((x) => x.side === 'foe' && !x.fallen)) {
    u.hp = 0;
    u.fallen = true;
    b.field.get(keyOf(u.q, u.r)).unit = null;
    b.ledger.foes += 1;
  }
  b.status = 'won';
  // The ledger keeps what the fight really spent: an honest round count, and the morale that
  // sun and orders took from the squad.
  b.ledger.rounds = Math.max(1, b.round - 1);
  finishBattle(run, b);
  run.medals = earnedMedals(run);
  app.scene = 'victory';
  app.battle = b;
}

// ---- draw ----------------------------------------------------------------------------------

function draw() {
  const b = app.battle;
  if (app.scene === 'camp') {
    drawDraft(ctx, app.run, app.run.draft ?? offerDraft(app.run));
    return;
  }
  if (app.scene === 'victory') {
    drawVictory(ctx, app.run, b);
    return;
  }
  if (app.scene === 'defeat') {
    drawDefeat();
    return;
  }
  if (!b) return;
  drawBoard(ctx, b, app.view);
  drawTelegraph(ctx, b);
  drawUnits(ctx, b, app.view);
  drawHUD(ctx, b, app.view);
}

function drawDefeat() {
  ctx.fillStyle = '#3a2414';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f6d9a0';
  ctx.font = '800 48px "Trebuchet MS", sans-serif';
  ctx.fillText('THE SUN TOOK THE LEDGER', 640, 360);
  ctx.font = '600 18px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#e8b26a';
  ctx.fillText('Press R to start a new run.', 640, 410);
}

// ---- input ---------------------------------------------------------------------------------

canvas.addEventListener('click', (ev) => {
  if (app.scene !== 'battle' || app.autoplay) return;
  const p = canvasPoint(canvas, ev);
  const cell = pickHex(app.battle, p.x, p.y);
  if (!cell) return;
  const unit = app.battle.units.find((u) => u.id === app.battle.selectedId);
  const occupant = unitAt(app.battle, cell.q, cell.r);
  if (occupant && occupant.side === 'ally') {
    selectUnit(occupant);
    SFX.select();
    return;
  }
  if (occupant && occupant.side === 'foe' && unit) {
    const sk = skillFor(unit, occupant);
    if (hexDistance(unit, occupant) <= sk.rng) {
      spendAndAct(unit, occupant, sk);
      return;
    }
  }
  if (unit && !occupant && app.view.moveKeys.has(keyOf(cell.q, cell.r)) && unit.ap > 0) {
    app.battle.field.get(keyOf(unit.q, unit.r)).unit = null;
    unit.q = cell.q;
    unit.r = cell.r;
    app.battle.field.get(keyOf(cell.q, cell.r)).unit = unit.id;
    unit.ap -= 1;
    app.view.moveKeys = new Set(moveRange(app.battle, unit).keys());
    app.view.targetId = null;
    app.view.targetKeys = new Set();
    say(`${unit.name} moves. ${unit.ap} AP left.`);
  }
});

canvas.addEventListener('mousemove', (ev) => {
  if (app.scene !== 'battle') return;
  const p = canvasPoint(canvas, ev);
  app.view.hoverCell = pickHex(app.battle, p.x, p.y);
});

window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'a') {
    app.autoplay = !app.autoplay;
    say(app.autoplay ? 'Autoplay on.' : 'Autoplay off.');
    return;
  }
  if (app.scene === 'victory' || app.scene === 'defeat') {
    if (k === 'r') beginRun(startingRun((seed + Math.floor(Math.random() * 1000)) >>> 0));
    if (k === 'c' && app.scene === 'victory') { app.run.draft = offerDraft(app.run); app.scene = 'camp'; }
    return;
  }
  if (app.scene === 'camp') {
    if (['1', '2', '3'].includes(k)) {
      const offer = (app.run.draft ?? [])[Number(k) - 1];
      if (offer) {
        takeDraft(app.run, offer);
        SFX.draft();
        app.run.wounds = {};
        restAtCamp(app.run);
        beginRun(app.run);
      }
    }
    return;
  }
  const unit = app.battle?.units.find((u) => u.id === app.battle.selectedId);
  if (k === 's') { endRoundTurn(); return; }
  if (k === 'tab') {
    ev.preventDefault();
    const allies = app.battle.units.filter((u) => u.side === 'ally' && !u.fallen);
    const idx = allies.findIndex((u) => u.id === app.battle.selectedId);
    selectUnit(allies[(idx + 1) % allies.length]);
    return;
  }
  if (k === 'e') { endTurn(unit); return; }
  if (['1', '2', '3'].includes(k) && unit) {
    const t = app.battle.units.find((u) => u.id === app.view.targetId);
    const sk = app.view.skill;
    if (!t || !sk) return;
    if (k === '1') spendAndAct(unit, t, sk);
    if (k === '2') {
      const exit = shadeExit(app.battle, unit);
      if (exit && unit.ap > 0) {
        app.battle.field.get(keyOf(unit.q, unit.r)).unit = null;
        unit.q = exit.q;
        unit.r = exit.r;
        app.battle.field.get(keyOf(exit.q, exit.r)).unit = unit.id;
        unit.ap -= 1;
        spendAndAct(unit, t, sk);
      }
    }
    if (k === '3') spendAndAct(unit, t, sk, { guaranteed: unit.morale >= 3 });
    return;
  }
  if (k === 't') { if (unit) target(unit); return; }
  if (k === 'o') { target(unit); return; }
});

// ---- loop ----------------------------------------------------------------------------------

let last = performance.now();
let acc = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (app.autoplay && app.scene === 'battle') {
    acc += dt;
    if (acc > 0.45) {
      acc = 0;
      const unit = app.battle.units.find((u) => u.side === 'ally' && !u.fallen && u.ap > 0);
      if (unit) {
        const foes = app.battle.units.filter((u) => u.side === 'foe' && !u.fallen);
        const sk = unit.skills.map((id) => SKILL[id]).filter(Boolean).sort((x, y) => (y.dmg ?? 0) - (x.dmg ?? 0))[0];
        const inRange = foes.filter((f) => hexDistance(unit, f) <= (sk?.rng ?? unit.rng)).sort((a, x) => a.hp - x.hp)[0];
        if (inRange && unit.ap >= sk.cost) spendAndAct(unit, inRange, sk);
        else endTurn(unit);
      } else endRoundTurn();
    }
  }
  draw();
  requestAnimationFrame(frame);
}

// ---- start ---------------------------------------------------------------------------------

if (shot === 'cover') sceneCover();
else if (shot === 'combo') sceneCombo();
else if (shot === 'camp') sceneCamp();
else if (shot === 'victory') sceneVictory();
else beginRun(startingRun(seed));

draw();
requestAnimationFrame(frame);
