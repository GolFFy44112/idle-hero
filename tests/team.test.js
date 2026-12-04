'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { loadGame, makeStorage } = require('./harness');

const KEY = 'idle-hero-knight-v2';
const own = (g, id, lv) => { g.S.heroes[id] = { lv: lv || 1, exp: 0, star: 1, sig: 1, sk: [1, 1, 1] }; };

test('a new game starts with a team of one', () => {
  const g = loadGame();
  assert.deepStrictEqual(g.plain(g.S.team), [0]);
  assert.strictEqual(g.S.active, 0);
});

test('teamPut appends, replaces and swaps; leader follows slot 1', () => {
  const g = loadGame();
  own(g, 3); own(g, 7); own(g, 9);
  assert.ok(g.teamPut(3, 2));           // past the end -> appended
  assert.deepStrictEqual(g.plain(g.S.team), [0, 3]);
  g.teamPut(7, 2);
  assert.deepStrictEqual(g.plain(g.S.team), [0, 3, 7]);
  g.teamPut(9, 1);                      // full team -> replaces slot 2
  assert.deepStrictEqual(g.plain(g.S.team), [0, 9, 7]);
  g.teamPut(7, 0);                      // already in team -> swap
  assert.deepStrictEqual(g.plain(g.S.team), [7, 9, 0]);
  assert.strictEqual(g.S.active, 7);
  assert.strictEqual(g.teamPut(20, 0), false); // not owned
});

test('teamRemove keeps at least one hero', () => {
  const g = loadGame();
  own(g, 3);
  g.teamPut(3, 1);
  assert.ok(g.teamRemove(0));
  assert.deepStrictEqual(g.plain(g.S.team), [3]);
  assert.strictEqual(g.S.active, 3);
  assert.strictEqual(g.teamRemove(3), false);
});

test('autoTeam picks the 3 strongest, highest HP in front', () => {
  const g = loadGame();
  own(g, 3, 30); own(g, 7, 30); own(g, 9, 30); own(g, 12, 1);
  const t = g.autoTeam();
  assert.strictEqual(t.length, 3);
  assert.ok(t.indexOf(0) < 0 && t.indexOf(12) < 0);
  assert.ok(g.stats(t[0]).hp >= g.stats(t[1]).hp && g.stats(t[1]).hp >= g.stats(t[2]).hp);
});

test('version 2 saves get a team: active hero first, then the strongest others', () => {
  const store = makeStorage();
  const hero = (lv) => ({ lv, exp: 0, star: 1, sig: 1, sk: [1, 1, 1] });
  store.setItem(KEY, JSON.stringify({ v: 2, heroes: { 0: hero(5), 4: hero(9), 20: hero(2), 28: hero(1) }, active: 4 }));
  const g = loadGame({ localStorage: store });
  assert.strictEqual(g.load(), true);
  // HEROES ordered by rarity, so 28 and 20 outrank 0
  assert.deepStrictEqual(g.plain(g.S.team), [4, 28, 20]);
  assert.strictEqual(g.S.active, 4);
});

test('bad team entries are cleaned on load', () => {
  const store = makeStorage();
  store.setItem(KEY, JSON.stringify({ v: 3, heroes: { 2: { lv: 1, exp: 0, star: 1, sig: 1, sk: [1, 1, 1] } }, team: [9, 2, 2, 'x'], active: 9 }));
  const g = loadGame({ localStorage: store });
  g.load();
  assert.deepStrictEqual(g.plain(g.S.team), [2]);
  assert.strictEqual(g.S.active, 2);
});

test('every team member attacks; the monster hits the front member', () => {
  const g = loadGame();
  own(g, 3); own(g, 7);
  g.teamPut(3, 1); g.teamPut(7, 2);
  g.resetTeam();
  assert.strictEqual(g.G.tm.length, 3);
  g.S.stage = 1; g.G.state = 'fight';
  g.G.m = g.makeMonster(1); g.G.m.hp = g.G.m.max = 1e12; g.G.m.atk = 1; g.G.mT = 99;
  const hit = new Set();
  const real = g.dealDamage;
  g.dealDamage = function (b, k, o) { if (k === 'basic') hit.add(o.id); return real(b, k, o); };
  for (let i = 0; i < 200; i++) g.update(0.02);
  assert.deepStrictEqual([...hit].sort((a, b) => a - b), [0, 3, 7]);
  const front = g.G.tm[0], back = g.G.tm[2];
  const fh = front.hp, bh = back.hp;
  g.heroHurt(5);
  assert.ok(front.hp < fh && back.hp === bh);
});

test('team is defeated only when every member falls', () => {
  const g = loadGame();
  own(g, 3); g.teamPut(3, 1); g.resetTeam();
  g.G.state = 'fight'; g.G.m = g.makeMonster(1);
  g.heroHurt(1e9);
  assert.ok(g.G.tm[0].dead);
  assert.strictEqual(g.G.state, 'fight');
  g.heroHurt(1e9); // next standing member takes it
  assert.ok(g.G.tm[1].dead);
  assert.strictEqual(g.G.state, 'hdead');
});

test('team power adds up the members', () => {
  const g = loadGame();
  const solo = g.heroPower();
  own(g, 3); g.teamPut(3, 1);
  assert.ok(g.heroPower() > solo);
  assert.ok(Math.abs(g.teamDps() - g.heroDps(g.stats(0)) - g.heroDps(g.stats(3))) < 1e-9);
});

test('skills of any slot can be cast and use that hero', () => {
  const g = loadGame();
  own(g, 3); g.teamPut(3, 1); g.resetTeam();
  g.G.state = 'fight'; g.G.m = g.makeMonster(1); g.G.m.hp = g.G.m.max = 1e12;
  assert.ok(g.castSkill(0, 1));
  assert.ok(g.G.tm[1].cds[0] > 0);
  assert.strictEqual(g.G.tm[0].cds[0], 0);
});

const item = (g, slot, v) => ({ id: g.S.nid++, slot, r: 1, enh: 0, nm: 'x', main: { s: g.MAINST[slot], v }, af: [] });

test('each hero has their own gear; it only boosts that hero', () => {
  const g = loadGame();
  own(g, 3); g.teamPut(3, 1);
  const a0 = g.stats(0).atk, a3 = g.stats(3).atk;
  g.EQ(3).weapon = item(g, 'weapon', 0.5); g.markDirty();
  assert.strictEqual(g.stats(0).atk, a0);
  assert.ok(g.stats(3).atk > a3);
  assert.strictEqual(g.EQ(0).weapon, null);
});

test('drops auto-equip on the team member who gains the most', () => {
  const g = loadGame();
  own(g, 3); g.teamPut(3, 1);
  g.S.autoEquip = true;
  g.EQ(0).weapon = item(g, 'weapon', 0.3);
  const it = item(g, 'weapon', 0.2);
  assert.strictEqual(g.gainItem(it), 'equip');
  assert.strictEqual(g.EQ(3).weapon, it);      // empty slot gains more than replacing 0.3
  const weak = item(g, 'weapon', 0.1);
  g.S.autoSellWeak = true;
  assert.strictEqual(g.gainItem(weak), 'sold'); // worse than both
});

test('version 3 saves move the shared gear to the team leader', () => {
  const store = makeStorage();
  const hero = () => ({ lv: 1, exp: 0, star: 1, sig: 1, sk: [1, 1, 1] });
  const ring = { id: 1, slot: 'ring', r: 0, enh: 0, nm: 'x', main: { s: 'crit', v: 0.01 }, af: [] };
  store.setItem(KEY, JSON.stringify({ v: 3, heroes: { 0: hero(), 4: hero() }, team: [4, 0], active: 4, eq: { weapon: null, helm: null, armor: null, boots: null, ring } }));
  const g = loadGame({ localStorage: store });
  g.load();
  assert.strictEqual(g.S.eq, undefined);
  assert.strictEqual(g.EQ(4).ring.id, 1);
  assert.strictEqual(g.EQ(0).ring, null);
});
