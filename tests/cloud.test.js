// Accounts + cloud save logic (js/cloud.js) against a fake Supabase.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { loadGame } = require('./harness');

const CLOUD_JS = fs.readFileSync(path.join(__dirname, '..', 'js', 'cloud.js'), 'utf8');

// fake fetch: routes(method, url, body, headers) -> {status, json}
function setup(routes, config) {
  const g = loadGame();
  const calls = [];
  g.fetch = (url, init) => {
    const body = init.body ? JSON.parse(init.body) : undefined;
    calls.push({ url, method: init.method, body, headers: init.headers, keepalive: !!init.keepalive });
    const r = routes(init.method, url, body, init.headers) || { status: 500, json: null };
    if (r.network) return Promise.reject(new Error('offline'));
    return Promise.resolve({ status: r.status, text: () => Promise.resolve(r.json === undefined ? '' : JSON.stringify(r.json)) });
  };
  vm.runInContext('var CLOUD_CONFIG=' + JSON.stringify(config || { url: 'https://p.supabase.co/', key: 'sb_publishable_x' }), g);
  vm.runInContext(CLOUD_JS, g, { filename: 'cloud.js' });
  g.calls = calls;
  return g;
}
const tokenReply = (extra) => ({ status: 200, json: Object.assign({ access_token: 'AT', refresh_token: 'RT', expires_in: 3600, user: { id: 'u1', email: 'a@b.co', user_metadata: { name: 'Golf' } } }, extra) });

test('cloud is off without config, so guest play is untouched', () => {
  const g = setup(() => null, { url: '', key: '' });
  assert.strictEqual(g.cloudOn(), false);
  assert.strictEqual(g.cloudUser(), null);
});

test('sign in stores the session and sends the public key', async () => {
  const g = setup((m, url) => (url.includes('grant_type=password') ? tokenReply() : null));
  const r = await g.cloudSignIn(' a@b.co ', 'secret1');
  assert.strictEqual(r.ok, true);
  assert.strictEqual(g.cloudUser().name, 'Golf');
  assert.strictEqual(g.calls[0].url, 'https://p.supabase.co/auth/v1/token?grant_type=password');
  assert.strictEqual(g.calls[0].headers.apikey, 'sb_publishable_x');
  assert.deepStrictEqual(g.calls[0].body, { email: 'a@b.co', password: 'secret1' });
  assert.strictEqual(JSON.parse(g.localStorage.getItem('idle-hero-session')).refresh_token, 'RT');
});

test('wrong password and network errors come back in Thai', async () => {
  const g = setup(() => ({ status: 400, json: { error_code: 'invalid_credentials', msg: 'Invalid login credentials' } }));
  assert.strictEqual((await g.cloudSignIn('a@b.co', 'nope12')).err, 'อีเมลหรือรหัสผ่านไม่ถูกต้อง');
  const off = setup(() => ({ network: true }));
  assert.match((await off.cloudSignIn('a@b.co', 'nope12')).err, /อินเทอร์เน็ต/);
  assert.strictEqual(off.cloudUser(), null);
});

test('sign up validates input before calling the server', async () => {
  const g = setup(() => tokenReply());
  assert.match((await g.cloudSignUp('not-an-email', 'secret1')).err, /อีเมล/);
  assert.match((await g.cloudSignUp('a@b.co', '123')).err, /6/);
  assert.strictEqual(g.calls.length, 0);
});

test('sign up with email confirmation on asks the player to confirm', async () => {
  const g = setup(() => ({ status: 200, json: { id: 'u1', email: 'a@b.co' } }));
  const r = await g.cloudSignUp('a@b.co', 'secret1', 'Golf');
  assert.deepStrictEqual(g.plain(r), { ok: true, confirm: true });
  assert.deepStrictEqual(g.calls[0].body.data, { name: 'Golf' });
  assert.strictEqual(g.cloudUser(), null);
});

test('expired token is refreshed before a cloud call', async () => {
  const g = setup((m, url) => {
    if (url.includes('grant_type=refresh_token')) return tokenReply({ access_token: 'AT2', refresh_token: 'RT2' });
    if (url.includes('/rest/v1/saves')) return { status: 200, json: [] };
  });
  g.setSession({ access_token: 'old', refresh_token: 'RT', expires_at: Date.now() - 1000, user: { id: 'u1', email: 'a@b.co', name: 'Golf' } });
  const r = await g.cloudPull();
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.save, null);
  assert.deepStrictEqual(g.calls[0].body, { refresh_token: 'RT' });
  assert.strictEqual(g.calls[1].headers.Authorization, 'Bearer AT2');
});

test('a dead refresh token logs the player out', async () => {
  const g = setup(() => ({ status: 400, json: { error_code: 'refresh_token_not_found' } }));
  g.setSession({ access_token: 'old', refresh_token: 'RT', expires_at: 0, user: { id: 'u1' } });
  const r = await g.cloudPull();
  assert.strictEqual(r.ok, false);
  assert.strictEqual(g.cloudUser(), null);
});

function loggedIn(routes) {
  const g = setup(routes);
  g.setSession({ access_token: 'AT', refresh_token: 'RT', expires_at: Date.now() + 3600e3, user: { id: 'u1', email: 'a@b.co', name: 'Golf' } });
  return g;
}

test('first upload inserts a row and remembers the stamp', async () => {
  const g = loggedIn(() => ({ status: 201 }));
  const r = await g.cloudPush({ last: 1000, best: 5 }, null);
  assert.strictEqual(r.ok, true);
  assert.strictEqual(g.calls[0].method, 'POST');
  assert.strictEqual(g.calls[0].body.user_id, 'u1');
  assert.strictEqual(g.calls[0].body.stamp, 1000);
  assert.deepStrictEqual(g.plain(g.Cloud.link), { uid: 'u1', stamp: 1000 });
});

test('upload only overwrites the save this device last saw', async () => {
  const g = loggedIn(() => ({ status: 200, json: [{ stamp: 2000 }] }));
  assert.strictEqual((await g.cloudPush({ last: 2000 }, 1000)).ok, true);
  assert.strictEqual(g.calls[0].method, 'PATCH');
  assert.match(g.calls[0].url, /user_id=eq\.u1&stamp=eq\.1000$/);
  // another device wrote in between: no row matched
  const h = loggedIn(() => ({ status: 200, json: [] }));
  assert.strictEqual((await h.cloudPush({ last: 3000 }, 1000)).conflict, true);
  assert.strictEqual(h.Cloud.link, null);
});

test('syncPlan: push, pull or ask', () => {
  const g = setup(() => null);
  const local = { last: 10_000_000 };
  assert.strictEqual(g.syncPlan(local, null, null, 'u1'), 'push');
  // nothing changed in the cloud since this device synced
  assert.strictEqual(g.syncPlan(local, { stamp: 5 }, { uid: 'u1', stamp: 5 }, 'u1'), 'push');
  // cloud moved on, this device has not played since syncing
  assert.strictEqual(g.syncPlan({ last: 9_990_000 }, { stamp: 99_000_000 }, { uid: 'u1', stamp: 9_950_000 }, 'u1'), 'pull');
  // both moved on
  assert.strictEqual(g.syncPlan(local, { stamp: 99_000_000 }, { uid: 'u1', stamp: 1_000_000 }, 'u1'), 'ask');
  // different account on this device
  assert.strictEqual(g.syncPlan(local, { stamp: 5 }, { uid: 'u2', stamp: 5 }, 'u1'), 'ask');
  assert.strictEqual(g.syncPlan(local, { stamp: 5 }, null, 'u1'), 'ask');
});

test('moreProgress prefers souls, then best stage', () => {
  const g = setup(() => null);
  assert.strictEqual(g.moreProgress({ souls: 2, best: 10 }, { souls: 1, best: 90 }), 'a');
  assert.strictEqual(g.moreProgress({ souls: 1, best: 10 }, { souls: 1, best: 90 }), 'b');
});

test('the cloud save round-trips through parseSave', async () => {
  const g = loggedIn(() => ({ status: 200, json: [{ data: { v: 2, best: 42, gold: 7, heroes: { 0: { lv: 3, exp: 0, star: 1, sig: 1, sk: [1, 1, 1] } }, last: 5 }, stamp: 5 }] }));
  const r = await g.cloudPull();
  const f = g.parseSave(JSON.stringify(r.save.data));
  assert.strictEqual(f.best, 42);
  assert.strictEqual(r.save.stamp, 5);
});

test('email links (confirm / reset password) log the player in', async () => {
  const g = setup((m, url) => (url.endsWith('/auth/v1/user') && m === 'GET' ? { status: 200, json: { id: 'u1', email: 'a@b.co', user_metadata: { name: 'Golf' } } } : { status: 200, json: {} }));
  assert.strictEqual(g.parseAuthHash('#foo=1'), null);
  const q = g.parseAuthHash('#access_token=AT&expires_in=3600&refresh_token=RT&token_type=bearer&type=recovery');
  const r = await g.cloudFromHash(q);
  assert.deepStrictEqual(g.plain(r), { ok: true, type: 'recovery' });
  assert.strictEqual(g.cloudUser().id, 'u1');
  assert.strictEqual((await g.cloudSetPassword('newpass1')).ok, true);
  assert.deepStrictEqual(g.calls[1].body, { password: 'newpass1' });
  assert.strictEqual(g.calls[1].method, 'PUT');
});
