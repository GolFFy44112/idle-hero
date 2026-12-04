'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { loadGame } = require('./harness');

function close(a, b) { assert.ok(Math.abs(a - b) <= Math.abs(b) * 1e-9, a + ' != ' + b); }

function farming(stage, gps) {
  const g = loadGame();
  g.S.stage = stage; g.S.best = stage; g.S.gps = gps;
  g.markDirty();
  return g;
}

test('new games start with a modest gem balance', () => {
  const g = loadGame();
  assert.strictEqual(g.S.gems, g.STARTING_GEMS);
  assert.ok(g.S.gems < 1500, 'should not afford a 10-pull right away');
  assert.ok(g.S.gems >= 160, 'should afford at least one pull');
});

test('nothing for short absences or before any farming', () => {
  assert.strictEqual(farming(5, 10).offlineGains(29), null);
  assert.strictEqual(farming(5, 0).offlineGains(3600), null);
  assert.strictEqual(farming(5, 10).offlineGains(NaN), null);
});

test('gold is 50% of the online rate', () => {
  const g = farming(5, 10);
  close(g.offlineGains(3600).gold, 10 * 3600 * 0.5);
});

test('capped at 8 hours', () => {
  const g = farming(5, 10);
  const o = g.offlineGains(24 * 3600);
  assert.strictEqual(o.sec, 8 * 3600);
  assert.strictEqual(o.capped, true);
  close(o.gold, 10 * 8 * 3600 * 0.5);
});

test('kills, exp and drops follow the estimated kill rate', () => {
  const g = farming(5, 10);
  const perKill = g.monStats(5).gold * g.stats().gm;
  const o = g.offlineGains(3600);
  assert.strictEqual(o.kills, Math.floor((10 / perKill) * 1800));
  close(o.exp, o.kills * g.expPerKill(false));
  assert.strictEqual(o.items, Math.min(30, Math.round(o.kills * 0.12)));
  assert.strictEqual(o.stones, Math.round(o.kills * 0.03));
});

test('item count is capped', () => {
  const g = farming(1, 1e6);
  assert.strictEqual(g.offlineGains(8 * 3600).items, g.OFFLINE_MAX_ITEMS);
});

test('applying gains levels heroes and hands out items', () => {
  const g = farming(10, 50);
  const o = g.offlineGains(4 * 3600);
  const gold0 = g.S.gold, stones0 = g.S.stones;
  const lv0 = g.S.heroes[0].lv;
  const r = g.applyOfflineGains(o);
  assert.ok(g.S.gold - gold0 >= o.gold - 1e-6); // auto-sold gear can add a bit more
  assert.strictEqual(g.S.stones - stones0, o.stones);
  assert.ok(g.S.heroes[0].lv > lv0);
  assert.strictEqual(r.levels, g.S.heroes[0].lv - lv0);
  assert.ok(o.items > 0 && r.best >= 0);
  const equipped = Object.values(g.EQ()).filter(Boolean).length;
  assert.ok(equipped > 0 || g.S.inv.length > 0);
});

test('hero level never passes its cap', () => {
  const g = farming(30, 1e9);
  g.applyOfflineGains(g.offlineGains(8 * 3600));
  assert.strictEqual(g.S.heroes[0].lv, g.lvCap(g.S.heroes[0]));
});
