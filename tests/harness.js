// Loads the game's logic files into an isolated Node VM context (no browser needed).
// Drawing/UI files are skipped; the few UI hooks the logic calls are stubbed as no-ops.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const LOGIC_FILES = ['data', 'state', 'combat', 'gear', 'systems', 'offline'];

function fakeEl() {
  return {
    textContent: '', innerHTML: '', style: {}, dataset: {},
    classList: { add() {}, remove() {}, toggle() {} },
    addEventListener() {},
  };
}

function makeStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    clear: () => m.clear(),
  };
}

function loadGame(opts) {
  opts = opts || {};
  const storage = opts.localStorage || makeStorage();
  const noop = () => {};
  const sandbox = {
    console,
    // browser base64 (latin1 strings), strict like the real atob
    btoa: (s) => Buffer.from(s, 'latin1').toString('base64'),
    atob: (s) => { if (!/^[A-Za-z0-9+/=]*$/.test(s)) throw new Error('bad base64'); return Buffer.from(s, 'base64').toString('latin1'); },
    setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0,
    localStorage: storage,
    document: { getElementById: fakeEl, querySelectorAll: () => [], addEventListener: noop, createElement: fakeEl },
    $: fakeEl,
    // UI hooks called from game logic; real versions live in ui.js / draw.js
    uiDirty: false, buildSkills: noop, refreshUI: noop, renderAll: noop, refreshCd: noop,
    // result screens live in summon.js (UI only)
    showResults: noop, showResultsX: noop, showGearPull: noop,
    // canvas portraits (draw.js)
    portrait: () => '',
  };
  sandbox.window = sandbox;
  const ctx = vm.createContext(sandbox);
  for (const f of LOGIC_FILES) {
    const file = path.join(ROOT, 'js', f + '.js');
    vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
  }
  // deterministic randomness helper: ctx.setRandom([0.5, 0.1, ...]) or a single number
  ctx.setRandom = (vals) => {
    const seq = [].concat(vals);
    let i = 0;
    vm.runInContext('Math', ctx).random = () => seq[Math.min(i++, seq.length - 1)];
  };
  ctx.localStorage = storage;
  // values from the VM have their own prototypes; use plain() before deepStrictEqual
  ctx.plain = (v) => JSON.parse(JSON.stringify(v));
  return ctx;
}

module.exports = { loadGame, makeStorage };
