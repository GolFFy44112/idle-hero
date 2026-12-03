'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { loadGame, makeStorage } = require('./harness');

const KEY = 'idle-hero-knight-v2';

test('no save -> load returns false and keeps a fresh state', () => {
  const g = loadGame();
  assert.strictEqual(g.load(), false);
  assert.strictEqual(g.S.stage, 1);
  assert.ok(g.S.heroes[0]);
});

test('save then load round-trips the state', () => {
  const store = makeStorage();
  const a = loadGame({ localStorage: store });
  a.S.gold = 12345; a.S.stage = 17; a.S.best = 20; a.S.souls = 3;
  a.S.heroes[5] = { lv: 9, exp: 1, star: 2, sig: 1, sk: [1, 1, 1] };
  a.S.active = 5;
  a.save();
  assert.ok(store.getItem(KEY));

  const b = loadGame({ localStorage: store });
  assert.strictEqual(b.load(), true);
  assert.strictEqual(b.S.gold, 12345);
  assert.strictEqual(b.S.stage, 17);
  assert.strictEqual(b.S.souls, 3);
  assert.strictEqual(b.S.active, 5);
  assert.strictEqual(b.S.heroes[5].star, 2);
});

test('old saves get missing fields filled from defaults', () => {
  const store = makeStorage();
  store.setItem(KEY, JSON.stringify({ gold: 50, stage: 4, lv: { atk: 3 }, heroes: { 0: { lv: 2, exp: 0, star: 1, sig: 1, sk: [1, 1, 1] } }, active: 0 }));
  const g = loadGame({ localStorage: store });
  assert.strictEqual(g.load(), true);
  assert.strictEqual(g.S.gold, 50);
  assert.strictEqual(g.S.lv.atk, 3);
  assert.strictEqual(g.S.lv.hp, 0);
  assert.deepStrictEqual(Object.keys(g.S.eq).sort(), ['armor', 'boots', 'helm', 'ring', 'weapon']);
  assert.strictEqual(g.S.tix, 5);
});

test('unknown keys are dropped', () => {
  const store = makeStorage();
  store.setItem(KEY, JSON.stringify({ gold: 1, junk: 'x' }));
  const g = loadGame({ localStorage: store });
  g.load();
  assert.strictEqual(g.S.junk, undefined);
});

test('invalid active hero falls back to an owned hero', () => {
  const store = makeStorage();
  store.setItem(KEY, JSON.stringify({ heroes: { 7: { lv: 1, exp: 0, star: 1, sig: 1, sk: [1, 1, 1] } }, active: 3 }));
  const g = loadGame({ localStorage: store });
  g.load();
  assert.strictEqual(g.S.active, 7);
});

test('corrupted save does not crash', () => {
  const store = makeStorage();
  store.setItem(KEY, '{not json');
  const g = loadGame({ localStorage: store });
  assert.strictEqual(g.load(), false);
  assert.strictEqual(g.S.stage, 1);
});
