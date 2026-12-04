// English translation coverage: every Thai phrase in the game must come out of tr() with no Thai left.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { loadGame, makeStorage } = require('./harness');

const ROOT = path.join(__dirname, '..');
const THAI = /[\u0E00-\u0E7F]/;

function loadI18n(storage) {
  const ctx = vm.createContext({ console, localStorage: storage || makeStorage() });
  for (const f of ['data', 'i18n']) {
    const file = path.join(ROOT, 'js', f + '.js');
    vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
  }
  return ctx;
}

// strip comments so notes for developers don't need translating
function stripComments(src, isHtml) {
  if (isHtml) return src.replace(/<!--[\s\S]*?-->/g, '');
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1');
}

function sourcePhrases() {
  const files = ['index.html'].concat(fs.readdirSync(path.join(ROOT, 'js')).filter((f) => f.endsWith('.js') && f !== 'i18n.js').map((f) => 'js/' + f));
  const out = new Map();
  const re = /[\u0E00-\u0E7F]+(?:[ ]+[\u0E00-\u0E7F]+)*/g;
  for (const f of files) {
    const src = stripComments(fs.readFileSync(path.join(ROOT, f), 'utf8'), f.endsWith('.html'));
    let m;
    while ((m = re.exec(src))) if (!out.has(m[0])) out.set(m[0], f);
  }
  return out;
}

test('every Thai phrase in the game has an English translation', () => {
  const g = loadI18n();
  const missing = [];
  for (const [p, f] of sourcePhrases()) if (THAI.test(g.tr(p))) missing.push(f + ': ' + p + ' -> ' + g.tr(p));
  assert.deepStrictEqual(missing, [], 'add these to EN in js/i18n.js');
});

test('names built at runtime translate fully (monsters, bosses, stage weapons, random gear)', () => {
  const g = loadGame();
  const file = path.join(ROOT, 'js', 'i18n.js');
  vm.runInContext(fs.readFileSync(file, 'utf8'), g, { filename: file });
  const names = vm.runInContext(`(function(){var a=[];
    for(var mk in MNAME)a.push(MNAME[mk]);
    for(var k in KNAME)ZONES.forEach(function(z){a.push(KNAME[k]+z.adj,'ราชา'+KNAME[k]+z.adj)});
    for(var n=1;n<=150;n++)a.push(stageWeaponInfo(n).nm);
    for(var s in NOUN)NOUN[s].forEach(function(nn){GRN.forEach(function(gr){a.push(nn+' '+gr)})});
    HEROES.forEach(function(h){a.push(h.n,h.c,h.sig.n);h.sk.forEach(function(k){a.push(k.n)})});
    PETS.forEach(function(p){a.push(p.n,p.an)});
    DUN.forEach(function(d){a.push(d.n,d.boss)});
    return a})()`, g);
  const bad = Array.from(names).filter((n) => THAI.test(g.tr(n)));
  assert.deepStrictEqual(bad, []);
  assert.strictEqual(g.tr('ราชาสไลม์ป่า'), 'Forest Slime King');
  assert.strictEqual(g.tr('ดาบสั้น ตำนาน'), 'Legendary Short Sword');
});

test('sentence templates keep numbers in the right place', () => {
  const g = loadI18n();
  assert.strictEqual(g.tr('ด่าน 12'), 'Stage 12');
  assert.strictEqual(g.tr('โล่ 30% HP นาน 6 วิ'), 'Shield 30% HP for 6s');
  assert.strictEqual(g.tr('ดาเมจ 220% ×3 ครั้ง'), 'Damage 220% ×3 hits');
  assert.strictEqual(g.tr('⚔️ ส่ง ไลโอเนล ลงสนาม'), '⚔️ Lionel enters the field');
  assert.strictEqual(g.tr('ทุก 10 วิ: โจมตี 150% ของพลังโจมตี'), 'Every 10s: strike for 150% of ATK');
  assert.strictEqual(g.tr('🎁 รับรางวัลทั้งหมด 3 รายการ: 20💎'), '🎁 Claimed 3 rewards: 20💎');
  assert.strictEqual(g.tr('Lv.5'), 'Lv.5');
});

test('language choice is remembered and defaults to Thai', () => {
  const st = makeStorage();
  let g = loadI18n(st);
  assert.strictEqual(g.LANG, 'th');
  assert.strictEqual(g.T('ทอง'), 'ทอง');
  g.setLang('en');
  assert.strictEqual(st.getItem('idle-hero-lang'), 'en');
  g = loadI18n(st);
  assert.strictEqual(g.LANG, 'en');
  assert.strictEqual(g.T('ทอง'), 'Gold');
});
