'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { loadGame } = require('./harness');

const g = loadGame();
const FIRE = 0, WATER = 1, WIND = 2, EARTH = 3, LIGHT = 4, DARK = 5;

test('element names line up with indices', () => {
  assert.deepStrictEqual(g.plain(g.ELEMS.map((e) => e.n)), ['ไฟ', 'น้ำ', 'ลม', 'ดิน', 'แสง', 'มืด']);
});

test('cycle: fire > wind > earth > water > fire', () => {
  assert.strictEqual(g.elemMult(FIRE, WIND), 1.5);
  assert.strictEqual(g.elemMult(WIND, EARTH), 1.5);
  assert.strictEqual(g.elemMult(EARTH, WATER), 1.5);
  assert.strictEqual(g.elemMult(WATER, FIRE), 1.5);
});

test('disadvantage deals 0.75x and neutral deals 1x', () => {
  assert.strictEqual(g.elemMult(WIND, FIRE), 0.75);
  assert.strictEqual(g.elemMult(FIRE, EARTH), 1);
  assert.strictEqual(g.elemMult(FIRE, FIRE), 1);
});

test('light and dark beat each other', () => {
  assert.strictEqual(g.elemMult(LIGHT, DARK), 1.5);
  assert.strictEqual(g.elemMult(DARK, LIGHT), 1.5);
});

test('element bonus only adds on advantage', () => {
  assert.strictEqual(g.elemMult(FIRE, WIND, 0.25), 1.75);
  assert.strictEqual(g.elemMult(FIRE, EARTH, 0.25), 1);
});

test('incoming damage multiplier', () => {
  assert.strictEqual(g.elemIn(FIRE, WIND), 1.25); // monster fire hits wind hero harder
  assert.strictEqual(g.elemIn(WIND, FIRE), 0.85);
  assert.strictEqual(g.elemIn(FIRE, EARTH), 1);
});

test('every hero has a valid element', () => {
  assert.strictEqual(g.HEL.length, g.HEROES.length);
  g.HEROES.forEach((h) => assert.ok(h.el >= 0 && h.el < 6, h.n));
});
