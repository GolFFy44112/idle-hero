'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { loadGame } = require('./harness');

function setup() {
  const g = loadGame();
  g.dailyCheck(true);
  const S = g.S;
  S.dq.list.forEach((q, i) => { if (i < 3) S.dq.prog[q.id] = q.n; }); // 3 of 4 dailies done
  S.st.kills = 1500; // two achievement tiers (100, 1000)
  S.best = 30;       // two stage tiers (10, 25)
  return g;
}
const wallet = (S) => ({ gems: S.gems, stones: S.stones, prot: S.prot, gold: S.gold });

test('claimAll gives the same total as claiming everything one by one', () => {
  const a = setup(), b = setup();
  a.claimAll();

  b.S.dq.list.forEach((q, i) => b.claimDaily(i));
  b.ACH.forEach((x) => { for (let k = 0; k < 10; k++) b.claimAch(x.id); });
  b.buyShop('free');

  assert.deepStrictEqual(wallet(a.S), wallet(b.S));
  assert.deepStrictEqual(a.plain(a.S.ach), b.plain(b.S.ach));
  assert.strictEqual(a.S.ach.kills, 2);
  assert.strictEqual(a.S.ach.stage, 2);
  assert.strictEqual(a.S.dq.list.filter((q) => q.claimed).length, 3);
  assert.strictEqual(a.S.shop.bought.free, 1);
});

test('claimAll leaves nothing claimable and a second call gives nothing', () => {
  const g = setup();
  assert.ok(g.claimAllCount() >= 3 + 4 + 1);
  g.claimAll();
  assert.strictEqual(g.claimAllCount(), 0);
  const before = wallet(g.S);
  g.claimAll();
  assert.deepStrictEqual(wallet(g.S), before);
});

test('unfinished daily quests stay unclaimed', () => {
  const g = setup();
  g.claimAll();
  const last = g.S.dq.list[3];
  assert.strictEqual(last.claimed, false);
});
