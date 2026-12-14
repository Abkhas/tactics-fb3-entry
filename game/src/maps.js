// Maps and the campaign: 24 maps across 3 acts, a squad drafted at camp between battles, and the
// run that strings them together. A run is: pick a map, fight, win, return to camp, draft one
// relic or rune or edict, spend morale to heal, then take the next map. The victory ledger is the
// run's record: rounds, foes felled, morale spent, medals earned.

import { MAPS, CLASSES, RELICS, RUNES, EDICTS, MEDALS, ACTS, DIFFICULTIES, SUN_HOURS } from './data.js';
import { createBattle } from './battle.js';
import { makeRandom } from './random.js';

export function mapsOfAct(act) {
  return MAPS.filter((m) => m.act === act);
}

export function mapById(id) {
  return MAPS.find((m) => m.id === id);
}

export function classById(id) {
  return CLASSES.find((c) => c.id === id);
}

// The starting squad: the four classes that teach the headline decision first.
export const STARTING_SQUAD = ['sunblade', 'glassarcher', 'mirrorpriest', 'saltwarden'];

export function startingRun(seed = 1, difficultyId = 'drift') {
  const difficulty = DIFFICULTIES.find((d) => d.id === difficultyId) ?? DIFFICULTIES[0];
  const squad = STARTING_SQUAD.map((id) => classById(id));
  return {
    seed,
    rng: makeRandom(seed),
    difficulty,
    act: 1,
    mapIndex: 0,
    squad,
    relics: [],
    runes: [],
    edicts: [],
    medals: [],
    morale: 4,
    wounds: {},
    ledger: { rounds: 0, foes: 0, wins: 0, losses: 0, moraleSpent: 0, maps: [], medals: [] },
  };
}

// Start the next battle of a run: the map is the run's current one, the sun starts at the run's
// round-one hour, and the squad keeps its wounds.
export function startNextBattle(run) {
  const actMaps = mapsOfAct(run.act);
  const map = actMaps[run.mapIndex % actMaps.length];
  const battle = createBattle(map, run.squad, SUN_HOURS[0], (run.seed * 7919 + run.mapIndex * 131) >>> 0, {
    foeScale: run.difficulty?.foes ?? 1,
    maxFoes: 3,
  });
  for (const u of battle.units) {
    if (u.side === 'ally' && run.wounds[u.classId]) u.hp = Math.max(3, u.hp - run.wounds[u.classId]);
    if (u.side === 'ally' && run.relics.some((r) => r.effect === 'morale')) u.morale += 1;
  }
  battle.run = run;
  return battle;
}

// After a win: fold the battle into the run, hand out the camp draft, and move on.
export function finishBattle(run, battle) {
  run.ledger.rounds += battle.ledger.rounds;
  run.ledger.foes += battle.ledger.foes;
  run.ledger.moraleSpent += 0;
  if (battle.status === 'won') {
    run.ledger.wins += 1;
    run.ledger.maps.push(battle.map.id);
    for (const id of battle.medals ?? []) {
      run.medals.push(id);
      run.ledger.medals.push(id);
    }
    run.mapIndex += 1;
    const actSize = mapsOfAct(run.act).length;
    if (run.mapIndex >= actSize && run.act < ACTS.length) {
      run.act += 1;
      run.mapIndex = 0;
    }
    run.draft = offerDraft(run);
    return { won: true, draft: run.draft };
  }
  run.ledger.losses += 1;
  return { won: false };
}

// The camp draft: three offers, one pick. Relics persist through the run; runes are the same
// but rarer; edicts are one-off rules for the next battle.
export function offerDraft(run) {
  const pool = [];
  for (const r of RELICS) pool.push({ kind: 'relic', item: r });
  for (const r of RUNES) pool.push({ kind: 'rune', item: r });
  for (const e of EDICTS) pool.push({ kind: 'edict', item: e });
  const offers = [];
  const seen = new Set();
  while (offers.length < 3 && seen.size < pool.length) {
    const pick = pool[Math.floor(run.rng() * pool.length)];
    const k = pick.kind + ':' + pick.item.id;
    if (seen.has(k)) continue;
    seen.add(k);
    offers.push(pick);
  }
  return offers;
}

export function takeDraft(run, offer) {
  if (!offer) return;
  if (offer.kind === 'relic') run.relics.push(offer.item);
  else if (offer.kind === 'rune') run.runes.push(offer.item);
  else run.edicts.push(offer.item);
  run.draft = null;
}

// Rest at camp: spend morale to heal the squad's wounds.
export function restAtCamp(run, cost = 1) {
  if (run.morale < cost) return false;
  run.morale -= cost;
  run.ledger.moraleSpent += cost;
  run.wounds = {};
  return true;
}

// Medals: earned from the run's ledger, not from the battle. Each medal has a test.
export function earnedMedals(run) {
  const tests = {
    firstBlood: () => run.ledger.wins >= 1,
    flawless: () => run.ledger.losses === 0 && run.ledger.wins >= 3,
    ledgerkeeper: () => run.ledger.foes >= 20,
    tierclimber: () => run.act >= 2,
    zenithclimber: () => run.act >= 3,
    moralebank: () => run.morale >= 20,
  };
  return MEDALS.filter((m) => tests[m.id] && tests[m.id]()).map((m) => m.id);
}
