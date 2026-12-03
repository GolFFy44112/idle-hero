'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { loadGame } = require('./harness');

test('stageInfo matches the monsters and rewards the game actually uses', () => {
  const g = loadGame();
  g.S.runMax = 40; g.S.best = 40;
  for (const n of [1, 7, 10, 23, 30]) {
    const I = g.stageInfo(n), ms = g.monStats(n);
    assert.strictEqual(I.boss, n % 10 === 0);
    assert.strictEqual(I.hp, ms.hp);
    assert.strictEqual(I.atk, ms.atk);
    assert.strictEqual(I.el, g.ZONE_EL[g.zoneOf(n) % 7]);
    // every monster makeMonster() can spawn here is listed
    const names = new Set(I.mons.map((m) => m.name));
    g.setRandom([0.1, 0.1, 0.9, 0.9]); assert.ok(names.has(g.makeMonster(n).name));
    g.setRandom([0.9, 0.9, 0.9, 0.9]); assert.ok(names.has(g.makeMonster(n).name));
    assert.strictEqual(I.weapon.nm, g.stageWeaponInfo(n).nm);
  }
});

test('boss stages show first-clear gems only until beaten', () => {
  const g = loadGame();
  g.S.runMax = 20; g.S.bossGem = 0;
  assert.ok(g.stageInfo(10).firstBoss);
  assert.strictEqual(g.stageInfo(10).gems, 8 + 40 + 10);
  g.S.bossGem = 10;
  assert.ok(!g.stageInfo(10).firstBoss);
  assert.strictEqual(g.stageInfo(10).gems, 8);
});

test('recommended power grows with the stage and the verdict gets harder', () => {
  const g = loadGame();
  g.S.runMax = 200;
  let prev = 0;
  for (const n of [1, 5, 9, 21, 55, 120]) { const r = g.stageInfo(n).rec; assert.ok(r > prev, 'stage ' + n); prev = r; }
  assert.strictEqual(g.stageInfo(1).verdict, 0); // a fresh hero clears stage 1 easily
  assert.strictEqual(g.stageInfo(150).verdict, 3);
});
