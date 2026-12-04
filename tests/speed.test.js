// Battle speed x1/x2/x3: unlocked by best stage reached
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { loadGame } = require('./harness');

test('only x1 is available on a new save', () => {
  const g = loadGame();
  assert.strictEqual(g.speedUnlocked(1), true);
  assert.strictEqual(g.speedUnlocked(2), false);
  assert.strictEqual(g.setSpeed(2), false);
  assert.strictEqual(g.gameSpeed(), 1);
});

test('x2 unlocks at stage 10, x3 at stage 30', () => {
  const g = loadGame();
  g.S.best = 10;
  assert.strictEqual(g.setSpeed(2), true);
  assert.strictEqual(g.gameSpeed(), 2);
  assert.strictEqual(g.setSpeed(3), false);
  g.S.best = 30;
  assert.strictEqual(g.setSpeed(3), true);
  assert.strictEqual(g.gameSpeed(), 3);
  assert.strictEqual(g.setSpeed(1), true);
  assert.strictEqual(g.gameSpeed(), 1);
});

test('a saved speed above what is unlocked falls back', () => {
  const g = loadGame();
  g.S.best = 12; g.S.spd = 3;
  assert.strictEqual(g.gameSpeed(), 2);
  g.S.best = 1;
  assert.strictEqual(g.gameSpeed(), 1);
  assert.strictEqual(g.setSpeed(7), false);
});
