// Every zone monster has a name, an English name and a sprite.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { loadGame } = require('./harness');

test('each zone has 2 monsters + a boss, all named and drawn', () => {
  const g = loadGame();
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'monsters.js'), 'utf8');
  const zm = g.ZONE_MON;
  assert.strictEqual(zm.length, 7);
  const seen = new Set();
  zm.forEach((z) => { assert.strictEqual(z.length, 3); z.forEach((k) => {
    assert.ok(!seen.has(k), 'duplicate ' + k); seen.add(k);
    assert.ok(g.MNAME[k], 'no name for ' + k);
    assert.ok(new RegExp('^ ' + k + ':\\{', 'm').test(src), 'no sprite for ' + k);
    assert.ok(!g.KINDS.includes(k), k + ' clashes with an old monster kind');
  }); });
});

test('stage monsters come from their zone; boss stages use the zone boss', () => {
  const g = loadGame();
  for (let n = 1; n <= 140; n++) {
    const z = g.zoneOf(n) % 7, m = g.makeMonster(n);
    if (g.isBoss(n)) assert.strictEqual(m.kind, g.ZONE_MON[z][2]);
    else assert.ok(g.ZONE_MON[z].slice(0, 2).includes(m.kind));
    assert.strictEqual(m.name, g.MNAME[m.kind]);
  }
});
