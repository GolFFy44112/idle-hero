'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { loadGame } = require('./harness');

function close(a, b, msg) { assert.ok(Math.abs(a - b) <= Math.abs(b) * 1e-9, msg || a + ' != ' + b); }

function setupFight(g, stage) {
  g.S.stage = stage;
  g.G.state = 'fight';
  g.setRandom(0.99); // neutral spawn element roll etc.
  g.G.m = g.makeMonster(stage);
  g.G.m.hp = g.G.m.max = 1e9; // never dies during the test
  g.markDirty();
  return g.G.m;
}

test('monster stats scale per stage, bosses every 10th', () => {
  const g = loadGame();
  const s1 = g.monStats(1), s2 = g.monStats(2), b = g.monStats(10);
  assert.deepStrictEqual(g.plain(s1), { hp: 14, atk: 3, gold: 3 });
  // team scaling ramps from x1 at stage 1 to x2 HP / x1.3 ATK at stage 31
  close(s2.hp, 14 * 1.2 * (1 + 1 / 30));
  assert.ok(g.isBoss(10) && !g.isBoss(9));
  close(b.hp, 14 * Math.pow(1.2, 9) * 5 * (1 + 9 / 30));
  close(b.atk, 3 * Math.pow(1.15, 9) * 1.5 * (1 + 0.3 * 9 / 30));
  close(g.monStats(31).hp, 14 * Math.pow(1.2, 30) * 2);
  close(g.monStats(60).atk, 3 * Math.pow(1.15, 59) * 1.5 * 1.3);
  close(b.gold, 3 * Math.pow(1.17, 9) * 4);
});

test('fresh hero stats match the formulas', () => {
  const g = loadGame();
  const s = g.stats();
  // hero 0: N tank, rarity scale 1, class [.85,1.5,.9], lv1, star1, sig1 (+15% atk)
  close(s.atk, 5 * 0.85 * 1 * 1 * (1 + 0.15));
  close(s.hp, 60 * 1.5);
  close(s.crit, 0.05);
  close(s.cd, 1.8);
});

test('non-crit damage = base x variance x element x boss', () => {
  const g = loadGame();
  const m = setupFight(g, 3);
  m.el = 0; // fire monster vs hero 0 (light) -> neutral
  assert.strictEqual(g.elemMult(g.HD().el, m.el, 0), 1);
  const before = m.hp;
  g.setRandom([0.99, 0.5]); // crit roll fails (crit 5%), variance 0.9+0.5*0.2 = 1.0
  const d = g.dealDamage(100, 'atk');
  close(d, 100);
  close(before - m.hp, 100);
});

test('crit multiplies by crit damage', () => {
  const g = loadGame();
  const m = setupFight(g, 3);
  m.el = 0;
  g.setRandom([0.0, 0.5]); // crit
  close(g.dealDamage(100, 'atk'), 100 * g.stats().cd);
});

test('element advantage and boss bonus apply', () => {
  const g = loadGame();
  const m = setupFight(g, 10);
  assert.ok(m.boss);
  m.el = g.BEATS[g.HD().el]; // hero's element beats monster
  g.EQ().ring = { slot: 'ring', main: { s: 'boss', v: 0.5 }, af: [], enh: 0 };
  g.markDirty();
  g.setRandom([0.99, 0.5]);
  close(g.dealDamage(100, 'atk'), 100 * 1.5 * 1.5);
});

test('execute bonus only below 30% hp', () => {
  const g = loadGame();
  const m = setupFight(g, 3);
  m.el = 0;
  g.setRandom([0.99, 0.5]);
  close(g.dealDamage(100, 'skill', { ex: 2 }), 100);
  m.hp = m.max * 0.2;
  g.setRandom([0.99, 0.5]);
  close(g.dealDamage(100, 'skill', { ex: 2 }), 200);
});

test('no damage outside a fight', () => {
  const g = loadGame();
  setupFight(g, 1);
  g.G.state = 'walk';
  assert.strictEqual(g.dealDamage(100, 'atk'), 0);
});

test('killing a monster pays gold and advances the stage', () => {
  const g = loadGame();
  const m = setupFight(g, 1);
  m.hp = 1;
  g.setRandom(0.99); // no drops
  g.dealRaw(5, '#fff');
  assert.strictEqual(g.S.kills, 1);
  assert.strictEqual(g.S.stage, 2);
  close(g.S.gold, 3 * g.stats().gm);
});
