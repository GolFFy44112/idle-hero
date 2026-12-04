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
  a.S.team = [5, 0];
  a.save();
  assert.ok(store.getItem(KEY));

  const b = loadGame({ localStorage: store });
  assert.strictEqual(b.load(), true);
  assert.strictEqual(b.S.gold, 12345);
  assert.strictEqual(b.S.stage, 17);
  assert.strictEqual(b.S.souls, 3);
  assert.strictEqual(b.S.active, 5);
  assert.deepStrictEqual(b.plain(b.S.team), [5, 0]);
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
  assert.deepStrictEqual(Object.keys(g.EQ(0)).sort(), ['armor', 'boots', 'helm', 'ring', 'weapon']);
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

test('legacy save without version migrates to current version', () => {
  const store = makeStorage();
  store.setItem(KEY, JSON.stringify({ gold: 9, stage: 2, heroes: { 0: { lv: 3, exp: 0, star: 1, sig: 1, sk: [1, 1, 1] } }, active: 0 }));
  const g = loadGame({ localStorage: store });
  assert.strictEqual(g.load(), true);
  assert.strictEqual(g.S.v, g.SAVE_VERSION);
  assert.strictEqual(g.S.heroes[0].lv, 3);
  g.save();
  assert.strictEqual(JSON.parse(store.getItem(KEY)).v, g.SAVE_VERSION);
});

test('migrations run in order from the saved version', () => {
  const g = loadGame();
  const seen = [];
  g.SAVE_VERSION = 4;
  g.MIGRATIONS[1] = (d) => { seen.push(1); return d; };
  g.MIGRATIONS[2] = (d) => { seen.push(2); d.gold = (d.gold || 0) + 1; return d; };
  g.MIGRATIONS[3] = (d) => { seen.push(3); d.gold *= 10; return d; };
  const out = g.migrate({ v: 2, gold: 1 });
  assert.deepStrictEqual(seen, [2, 3]);
  assert.strictEqual(out.gold, 20);
  assert.strictEqual(out.v, 4);
});

test('a save from a newer version still loads', () => {
  const g = loadGame();
  const f = g.parseSave(JSON.stringify({ v: 99, gold: 5, heroes: { 0: { lv: 1, exp: 0, star: 1, sig: 1, sk: [1, 1, 1] } } }));
  assert.ok(f);
  assert.strictEqual(f.gold, 5);
});

test('export -> import round-trips, including Thai text', () => {
  const g = loadGame();
  g.S.gold = 777; g.S.stage = 33;
  g.S.inv.push({ id: 1, nm: 'ดาบเพลิง +3', slot: 'weapon', r: 2, enh: 3, main: { s: 'atk', v: 0.3 }, af: [] });
  const code = g.exportSave();
  assert.ok(code.startsWith('IDLEHERO1:'));
  const f = g.decodeSave(code);
  assert.strictEqual(f.gold, 777);
  assert.strictEqual(f.stage, 33);
  assert.strictEqual(f.inv[0].nm, 'ดาบเพลิง +3');
  // whitespace / line breaks from copy-paste are tolerated
  const wrapped = code.slice(0, 20) + '\n' + code.slice(20, 50) + ' ' + code.slice(50);
  assert.strictEqual(g.decodeSave('  ' + wrapped + '\n').gold, 777);
});

test('import also accepts raw JSON', () => {
  const g = loadGame();
  const f = g.decodeSave(JSON.stringify({ gold: 3, heroes: { 2: { lv: 1, exp: 0, star: 1, sig: 1, sk: [1, 1, 1] } } }));
  assert.strictEqual(f.gold, 3);
  assert.strictEqual(f.active, 2);
});

test('import rejects garbage', () => {
  const g = loadGame();
  for (const bad of ['', 'hello', 'IDLEHERO1:!!!!', 'IDLEHERO1:' + Buffer.from('{"a":1}').toString('base64'), '[1,2]', '{"gold":1}', 'null']) {
    assert.strictEqual(g.decodeSave(bad), null, JSON.stringify(bad));
  }
});
