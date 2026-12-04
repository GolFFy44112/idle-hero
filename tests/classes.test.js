'use strict';
// hero classes (tank / melee / ranged / support / buffer / control) and flying monsters
const test = require('node:test');
const assert = require('node:assert');
const { loadGame } = require('./harness');

const own = (g, id) => { g.S.heroes[id] = { lv: 1, exp: 0, star: 1, sig: 1, sk: [1, 1, 1] }; };
function team(g, ids) {
  ids.forEach((id) => own(g, id));
  g.S.team = ids.slice(); g.fixTeam(); g.markDirty(); g.resetTeam();
}
function fight(g, stage) {
  g.S.stage = stage || 3; g.G.state = 'fight';
  g.setRandom(0.99); g.G.m = g.makeMonster(g.S.stage); g.G.m.hp = g.G.m.max = 1e12; g.G.m.el = 0;
  return g.G.m;
}
const byCls = (g, c) => g.HEROES.map((h, i) => (h.cls === c ? i : -1)).filter((i) => i >= 0);

test('every hero has a known class and every class is used', () => {
  const g = loadGame();
  g.HEROES.forEach((h) => assert.ok(g.CLS[h.cls], h.n));
  g.CLS_ORDER.forEach((c) => assert.ok(byCls(g, c).length > 0, c));
});

test('a tank in the back still draws the monster, and takes 30% less', () => {
  const g = loadGame();
  const tank = 0, dps = byCls(g, 'melee')[0], rng = byCls(g, 'ranged')[0];
  team(g, [dps, rng, tank]);
  assert.strictEqual(g.aggroMember().id, tank);
  const mb = g.memberOf(tank), hp = mb.hp;
  g.heroHurt(10, mb);
  assert.ok(Math.abs(hp - mb.hp - 7) < 1e-9);
  mb.dead = true;
  assert.strictEqual(g.aggroMember().id, dps); // no standing tank -> front member
});

test('melee deals half damage to flyers, ranged class more', () => {
  const g = loadGame();
  const mel = byCls(g, 'melee')[0], rng = byCls(g, 'ranged')[0];
  team(g, [0, mel, rng]);
  const m = fight(g);
  m.fly = false;
  const melG = g.clsDmgMul(mel, m), rngG = g.clsDmgMul(rng, m);
  m.fly = true;
  assert.ok(Math.abs(g.clsDmgMul(mel, m) - melG * g.FLY_MELEE) < 1e-9);
  assert.ok(Math.abs(g.clsDmgMul(rng, m) - rngG * (1 + g.FLY_RANGED)) < 1e-9);
  assert.strictEqual(g.heroReach(rng), 'ranged');
  assert.strictEqual(g.heroReach(mel), 'melee');
});

test('ranged bonus only when not the one being hit', () => {
  const g = loadGame();
  const rng = byCls(g, 'ranged')[0];
  team(g, [rng]);
  const m = fight(g); m.fly = false;
  assert.strictEqual(g.clsDmgMul(rng, m), 1);
  own(g, 0); g.S.team = [0, rng]; g.fixTeam(); g.syncTeam();
  assert.strictEqual(g.clsDmgMul(rng, m), 1.25);
});

test('buffer raises the whole team ATK while standing; 3 classes give synergy', () => {
  const g = loadGame();
  const buf = byCls(g, 'buff')[0], mel = byCls(g, 'melee')[0];
  team(g, [0, mel]);
  const base = g.stats(0).atk, baseHp = g.stats(0).hp;
  assert.ok(!g.teamSynergy());
  team(g, [0, mel, buf]);
  assert.ok(g.teamSynergy());
  assert.ok(Math.abs(g.stats(0).atk / base - (1 + 0.15 + g.TEAM_SYN.atk)) < 1e-9);
  assert.ok(Math.abs(g.stats(0).hp / baseHp - (1 + g.TEAM_SYN.hp)) < 1e-9);
  // fallen buffer: aura gone, synergy stays
  g.memberOf(buf).hp = 1; g.heroHurt(1e9, g.memberOf(buf));
  assert.ok(Math.abs(g.stats(0).atk / base - (1 + g.TEAM_SYN.atk)) < 1e-9);
});

test('support heals the lowest-HP ally on a timer', () => {
  const g = loadGame();
  const sup = byCls(g, 'sup')[0];
  team(g, [0, sup]);
  fight(g);
  const t = g.memberOf(0); t.hp = g.heroMax(t) * 0.2;
  const before = t.hp;
  g.G.m.atkP = -1; g.G.mT = 1e9; g.G.m.stun = 1e9; // keep the monster quiet
  for (let i = 0; i < 90; i++) g.update(0.1);
  assert.ok(t.hp - before >= g.heroMax(t) * g.SUP_HEAL * 0.99, 'healed by the pulse');
});

test('control hero weakens the monster', () => {
  const g = loadGame();
  const ctl = byCls(g, 'ctrl')[0];
  team(g, [0, ctl]);
  const m = fight(g); m.fly = false;
  assert.ok(g.ctrlUp());
  assert.ok(Math.abs(g.clsDmgMul(0, m) - 1.1) < 1e-9);
});

test('autoTeam puts a tank in front', () => {
  const g = loadGame();
  [16, 28, 29].forEach((id) => { own(g, id); g.S.heroes[id].lv = 30; });
  const t = g.autoTeam();
  assert.strictEqual(g.HEROES[t[0]].cls, 'tank');
});

test('stage info flags flying monsters', () => {
  const g = loadGame();
  g.S.runMax = 80;
  const flyZone = [0, 1, 2, 3, 4, 5, 6].find((z) => g.ZONE_MON[z].some((k) => g.FLY[k]));
  const I = g.stageInfo(flyZone * 10 + 1);
  assert.ok(I.fly && I.mons.some((m) => m.fly));
  assert.ok(!g.stageInfo(1).fly);
});

test('rosterList filters by class and element and sorts owned heroes first', () => {
  const g = loadGame();
  const tanks = g.rosterList({ cls: 'tank', el: -1 });
  assert.ok(tanks.length > 0 && tanks.every((i) => g.HEROES[i].cls === 'tank'));
  const fire = g.rosterList({ cls: '', el: 0 });
  assert.ok(fire.length > 0 && fire.every((i) => g.HEROES[i].el === 0));
  assert.strictEqual(g.rosterList({}).length, 30);
  own(g, 28); g.S.heroes[28].lv = 50; own(g, 5); g.S.heroes[5].lv = 20;
  const byLv = g.rosterList({ sort: 'lv' });
  assert.deepStrictEqual(g.plain(byLv.slice(0, 3)), [28, 5, 0]);
  const byRar = g.rosterList({ sort: 'rar' });
  assert.strictEqual(byRar[0], 28);
  assert.ok(g.S.heroes[byRar[2]]); // owned before locked
  assert.ok(!g.S.heroes[byRar[3]]);
});
