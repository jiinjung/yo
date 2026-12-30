import test from 'node:test';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtemp, writeFile, mkdir, rm, copyFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { request } from 'node:https';
import { createConnection } from 'node:net';
import { once } from 'node:events';

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
import worker from './sync-worker.mjs';
import { migrate, databaseBinding } from './migrate.mjs';
import { startServer } from './server.mjs';

function cafeFixture(db, fields) {
  if (!fields.cafeItem || typeof fields.cafeItem !== 'string') return {};
  const token = '1'.repeat(64), receipt = crypto.randomUUID();
  db.prepare("INSERT OR IGNORE INTO accounts(id,username,name,password_salt,password_hash,created_at) VALUES('tester','tester','Tester','','',0)").run();
  db.prepare("INSERT OR IGNORE INTO account_sessions VALUES(?, 'tester', ?)").run(createHash('sha256').update(token).digest('hex'),Date.now()+60000);
  db.prepare("INSERT INTO shop_orders(account_id,request_id,receipt,store,item,title,cost_cents,purchased_at) VALUES('tester',?,?,?,?, 'test',100,0)")
    .run(receipt,receipt,fields.location || 'main',fields.cafeItem);
  return {cookie:'quadSession='+token, cafeReceipt:receipt};
}

function fixture(t) {
  const db = new DatabaseSync(':memory:');
  migrate(db);
  t.after(() => db.close());
  const DB = databaseBinding(db);
  async function visit(id, fields = {}) {
    const {cookie,cafeReceipt} = cafeFixture(db,fields);
    const response = await worker.fetch(new Request('https://offline.invalid/sync', {
      method: 'POST',
      headers: {Cookie:cookie||''},
      body: JSON.stringify({ id, cafeReceipt, name: '친구', kind: 0, x: 320, y: 276, seat: -1, ...fields }),
    }), { DB });
    const state = response.ok ? await response.json() : null;
    return { response, state, self: state?.g?.find((p) => p.self) };
  }
  return { db, DB, visit };
}

test('switching tabs marks a guest away, preserves their place, and clears the status on return', async (t) => {
  const { visit, db } = fixture(t);
  const a = crypto.randomUUID(), b = crypto.randomUUID();
  await visit(a, { location: 'coupa', seat: 20, activity: 'meetingCasual' });
  const hidden = await visit(a, { location: 'coupa', seat: 20, activity: 'meetingCasual', away: true });
  assert.equal(hidden.self.away, 1);
  assert.equal(hidden.self.seat, null);
  assert.equal(hidden.self.activity, '');
  const peer = await visit(b, { location: 'coupa', seat: 20, activity: 'sit' });
  assert.equal(peer.self.seat, 20);
  assert.equal(peer.state.g.find(p => p.uid === a.slice(0, 10)).away, 1);
  db.prepare('UPDATE guests SET t = ? WHERE id = ?').run(Date.now() - 120000, 'pub:' + a);
  assert.equal((await visit(b)).state.g.find(p => p.uid === a.slice(0, 10)).away, 1);
  const returned = await visit(a, { location: 'coupa', away: false });
  assert.equal(returned.self.away, 0);
  assert.equal(returned.self.location, 'coupa');
  for (const away of [1, 'true', null]) assert.equal((await visit(a, { away })).response.status, 400);
});

test('late background requests cannot undo a return, departure or scene change', async (t) => {
  const { visit } = fixture(t);
  const a = crypto.randomUUID(), b = crypto.randomUUID();
  await visit(a, { seq: 1, location: 'oval', away: true });
  await visit(a, { seq: 3, location: 'coupa', away: false });
  await visit(a, { seq: 2, location: 'oval', away: true });
  let peer = (await visit(b)).state.g.find(p => p.uid === a.slice(0, 10));
  assert.equal(peer.away, 0); assert.equal(peer.location, 'coupa');
  await visit(a, { seq: 4, leave: true });
  await visit(a, { seq: 3, location: 'oval', away: true });
  assert.equal((await visit(b)).state.g.some(p => p.uid === a.slice(0, 10)), false);
  await visit(a, { seq: 6, location: 'coupa' });
  await visit(a, { seq: 5, leave: true });
  assert.equal((await visit(b)).state.g.find(p => p.uid === a.slice(0, 10)).location, 'coupa');
});

test('Mew and Ditto stay selected across scenes and are visible to peers', async (t) => {
  const { visit, db } = fixture(t);
  const mew = crypto.randomUUID(), ditto = crypto.randomUUID();
  for (const location of ['main', 'oval', 'coupa', 'starbucks', 'alo', 'aritzia']) {
    await visit(mew, { kind: 3, location });
    const { response, state } = await visit(ditto, { kind: 4, location });
    assert.equal(response.status, 200);
    assert.equal(state.g.find(p => p.uid === mew.slice(0, 10)).kind, 3);
    assert.equal(state.g.find(p => p.self).kind, 4);
    const seenByMew = (await visit(mew, { kind: 3, location })).state;
    assert.equal(seenByMew.g.find(p => p.uid === ditto.slice(0, 10)).kind, 4);
  }
  for (const kind of [-1, 5, 6, 1.5, '3']) {
    assert.equal((await visit(mew, { kind })).response.status, 400);
  }
  assert.equal(db.prepare('SELECT kind FROM guests WHERE id = ?').get('pub:' + mew).kind, 3);
});

test('friends exchange Main, Gym, Oval, and Coupa locations and activities', async (t) => {
  const { visit } = fixture(t);
  const users = [
    { id: crypto.randomUUID(), name: 'main', location: 'main', x: 320, activity: 'feedLuna', seat: -1 },
    { id: crypto.randomUUID(), name: 'gym', location: 'main', x: 560, activity: 'pullup', seat: 15 },
    { id: crypto.randomUUID(), name: 'oval', location: 'oval', x: 320, activity: 'photo', seat: -1 },
    { id: crypto.randomUUID(), name: 'coupa', location: 'coupa', x: 320, activity: 'coffee', cafeItem:'latte', seat: -1 },
  ];
  for (const user of users) assert.equal((await visit(user.id, user)).response.status, 200);
  for (const user of users) {
    const { state } = await visit(user.id, user);
    assert.equal(state.g.length, 4);
    for (const expected of users) {
      const peer = state.g.find((p) => p.uid === expected.id.slice(0, 10));
      assert.equal(peer.location, expected.location);
      assert.equal(peer.activity, expected.activity);
      assert.equal(peer.x, expected.x);
      assert.equal(Boolean(peer.self), expected.id === user.id);
    }
  }
});

test('travel clears a Main seat and releases it for another friend', async (t) => {
  const { visit } = fixture(t);
  const a = crypto.randomUUID(), b = crypto.randomUUID();
  assert.equal((await visit(a, { seat: 15, activity: 'pullup' })).self.seat, 15);
  assert.equal((await visit(b, { seat: 15, activity: 'upper' })).self.seat, null);
  const travelled = await visit(a, { location: 'oval', seat: 15, activity: 'photo' });
  assert.equal(travelled.self.seat, null);
  assert.equal(travelled.self.location, 'oval');
  assert.equal((await visit(b, { seat: 15, activity: 'upper' })).self.seat, 15);
  assert.equal((await visit(a, { location: 'coupa', seat: 4, activity: 'coffee' })).self.seat, null);
});

test('legacy clients default to Main and keep seat occupancy and leaving behavior', async (t) => {
  const { visit } = fixture(t);
  const a = crypto.randomUUID(), b = crypto.randomUUID();
  assert.equal((await visit(a, { seat: 4 })).self.location, 'main');
  assert.equal((await visit(b, { seat: 4 })).self.seat, null);
  await visit(a, { leave: true });
  const remaining = await visit(b, { seat: 4 });
  assert.equal(remaining.self.seat, 4);
  assert.equal(remaining.state.g.length, 1);
});

test('both cat feeds and all three gym exercises reach another client', async (t) => {
  const { visit } = fixture(t);
  const a = crypto.randomUUID(), b = crypto.randomUUID();
  for (const [activity, seat] of [['feedLuna', -1], ['feedKuni', -1], ['upper', 15], ['lower', 15], ['pullup', 15]]) {
    await visit(a, { activity, seat });
    const peer = (await visit(b)).state.g.find((p) => !p.self);
    assert.equal(peer.activity, activity);
    assert.equal(peer.location, 'main');
    assert.equal(peer.seat, seat === -1 ? null : seat);
  }
});

test('friends can see reels activity in every campus scene', async (t) => {
  const { visit } = fixture(t);
  const a = crypto.randomUUID(), b = crypto.randomUUID();
  for (const location of ['main', 'oval', 'coupa', 'starbucks', 'alo', 'aritzia']) {
    const updated = await visit(a, { location, activity: 'reels' });
    assert.equal(updated.response.status, 200);
    const peer = (await visit(b)).state.g.find((p) => !p.self);
    assert.equal(peer.location, location);
    assert.equal(peer.activity, 'reels');
    assert.equal(peer.seat, null);
  }
});

test('both peers see every Coupa menu choice and old clients default to no item', async (t) => {
  const { visit } = fixture(t);
  const a = crypto.randomUUID(), b = crypto.randomUUID();
  for (const cafeItem of ['americano', 'latte', 'mocha', 'arepa', 'taco']) {
    const ordered = await visit(a, { location: 'coupa', activity: 'coffee', cafeItem });
    assert.equal(ordered.response.status, 200);
    assert.equal(ordered.self.cafeItem, cafeItem);
    const observer = await visit(b, { location: 'coupa', activity: 'coffee', cafeItem: 'americano' });
    assert.equal(observer.state.g.find((p) => !p.self).cafeItem, cafeItem);
    assert.equal(observer.self.cafeItem, 'americano');
    const refreshed = await visit(a, { location: 'coupa', activity: 'coffee', cafeItem });
    assert.equal(refreshed.state.g.find((p) => !p.self).cafeItem, 'americano');
  }
  const legacy = await visit(a, { location: 'coupa', activity: 'coffee' });
  assert.equal(legacy.self.cafeItem, '');
});

test('Starbucks orders and meetings sync independently of Coupa, including competing seats', async t => {
  const { visit } = fixture(t);
  const a = crypto.randomUUID(), b = crypto.randomUUID(), d = crypto.randomUUID();
  const shop = { location: 'starbucks', seat: 30 };
  await visit(d, { location: 'coupa', seat: 20, activity: 'meetingCasual', cafeItem: 'taco' });
  for (const cafeItem of ['americano', 'latte', 'mocha', 'cookie', 'croissant', 'refresher']) {
    await visit(a, { location: 'starbucks', cafeItem, activity: 'coffee' });
    const { state } = await visit(b, shop);
    const peer = state.g.find(p => !p.self && p.location === 'starbucks');
    assert.equal(peer.cafeItem, cafeItem);
    assert.equal(peer.activity, 'coffee');
    assert.equal(state.g.find(p => p.location === 'coupa').seat, 20);
  }
  await visit(b, { leave: true });
  for (let seat = 30; seat <= 37; seat++) {
    for (const activity of ['sit', 'meetingSerious', 'meetingCasual']) {
      const order = { ...shop, seat, activity, cafeItem: 'refresher' };
      assert.equal((await visit(a, order)).self.seat, seat);
      const second = await visit(b, order);
      assert.equal(second.self.seat, null);
      assert.equal(second.self.activity, '');
      const peer = second.state.g.find(p => !p.self && p.location === 'starbucks');
      assert.equal(peer.activity, activity);
      assert.equal(peer.cafeItem, 'refresher');
    }
  }
  for (const fields of [{...shop, cafeItem:'arepa'}, {...shop, cafeItem:'taco'}, {location:'coupa', cafeItem:'cookie'}, {...shop, activity:'photo'}])
    assert.equal((await visit(b, fields)).response.status, 400);
  assert.equal((await visit(b, { ...shop, seat: 21, activity: 'sit' })).self.seat, null);
  assert.equal((await visit(b, { location: 'coupa', seat: 30, activity: 'sit' })).self.seat, null);
  await visit(a, { location: 'oval' });
  assert.equal((await visit(b, { ...shop, seat: 37, activity: 'sit' })).self.seat, 37);
});

test('all Coupa chairs support sitting and both meeting modes while sharing a table', async (t) => {
  const { visit } = fixture(t);
  const a = crypto.randomUUID(), b = crypto.randomUUID();
  for (const seat of [20, 22, 24, 26]) {
    for (const activity of ['sit', 'meetingSerious', 'meetingCasual']) {
      const first = await visit(a, { location: 'coupa', seat, activity, cafeItem: 'latte' });
      assert.equal(first.self.seat, seat);
      assert.equal(first.self.activity, activity);
      const second = await visit(b, { location: 'coupa', seat: seat + 1, activity, cafeItem: 'taco' });
      assert.equal(second.self.seat, seat + 1);
      assert.equal(second.self.activity, activity);
      assert.equal(second.state.g.find((p) => !p.self).seat, seat);
      assert.equal(second.state.g.find((p) => !p.self).activity, activity);
    }
  }
  const seatedOrder = await visit(a, { location: 'coupa', seat: 20, activity: 'coffee', cafeItem: 'mocha' });
  assert.equal(seatedOrder.self.seat, 20);
  assert.equal(seatedOrder.self.activity, 'coffee');
});

test('a contested Coupa chair has one owner and the other peer stops the seated activity', async (t) => {
  const { visit } = fixture(t);
  const a = crypto.randomUUID(), b = crypto.randomUUID();
  await visit(a, { location: 'coupa', seat: 20, activity: 'meetingSerious' });
  for (const activity of ['sit', 'meetingSerious', 'meetingCasual']) {
    const contender = await visit(b, { location: 'coupa', seat: 20, activity, cafeItem: 'arepa' });
    assert.equal(contender.self.seat, null);
    assert.equal(contender.self.activity, '');
    assert.equal(contender.self.cafeItem, 'arepa');
    const owner = contender.state.g.find((p) => !p.self);
    assert.equal(owner.seat, 20);
    assert.equal(owner.activity, 'meetingSerious');
  }
});

test('Coupa chairs are released on standing, leaving, and travel with incompatible state cleared', async (t) => {
  const { visit } = fixture(t);
  const a = crypto.randomUUID(), b = crypto.randomUUID();
  for (const departure of [
    { location: 'coupa', seat: -1, activity: '' },
    { location: 'oval', seat: 20, activity: 'photo', cafeItem: 'mocha' },
    { location: 'main', seat: 20, activity: '', cafeItem: 'taco' },
    { leave: true },
  ]) {
    await visit(b, { leave: true });
    await visit(a, { location: 'coupa', seat: 20, activity: 'meetingCasual', cafeItem: 'latte' });
    const departed = await visit(a, departure);
    if (!departure.leave) {
      assert.equal(departed.self.seat, null);
      if (departure.location !== 'coupa') assert.equal(departed.self.cafeItem, '');
    }
    const next = await visit(b, { location: 'coupa', seat: 20, activity: 'sit' });
    assert.equal(next.self.seat, 20);
    assert.equal(next.self.activity, 'sit');
  }
});

test('scene seat ranges stay separate and an unseated client cannot advertise a meeting', async (t) => {
  const { visit } = fixture(t);
  const a = crypto.randomUUID(), b = crypto.randomUUID();
  await visit(a, { location: 'main', seat: 4, activity: 'study' });
  const cafe = await visit(b, { location: 'coupa', seat: 24, activity: 'meetingCasual' });
  assert.equal(cafe.self.seat, 24);
  assert.equal(cafe.state.g.find((p) => !p.self).seat, 4);
  for (const seat of [-1, 4, 15, 19, 28]) {
    const misplaced = await visit(b, { location: 'coupa', seat, activity: 'meetingSerious' });
    assert.equal(misplaced.self.seat, null);
    assert.equal(misplaced.self.activity, '');
  }
  assert.equal((await visit(b, { location: 'main', seat: 20 })).self.seat, null);
  assert.equal((await visit(b, { location: 'oval', seat: 20, activity: 'photo' })).self.seat, null);
  const mainConflict = await visit(b, { location: 'main', seat: 4, activity: 'study' });
  assert.equal(mainConflict.self.seat, null);
  assert.equal(mainConflict.self.activity, '');
});

test('invalid cafe choices and meeting locations are rejected without changing the order', async (t) => {
  const { visit, db } = fixture(t);
  const a = crypto.randomUUID();
  await visit(a, { location: 'coupa', seat: 20, activity: 'meetingCasual', cafeItem: 'latte' });
  for (const fields of [
    { location: 'coupa', cafeItem: 'espresso' }, { location: 'coupa', cafeItem: null },
    { location: 'coupa', cafeItem: 1 }, { location: 'coupa', cafeItem: '__proto__' },
    { location: 'main', activity: 'meetingSerious' }, { location: 'oval', activity: 'meetingCasual' },
    { location: 'main', activity: 'sit' }, { location: 'coupa', activity: 'study', seat: 20 },
  ]) assert.equal((await visit(a, fields)).response.status, 400, JSON.stringify(fields));
  const stored = db.prepare('SELECT location, activity, cafeItem, seat FROM guests').get();
  assert.deepEqual({ ...stored }, { location: 'coupa', activity: 'meetingCasual', cafeItem: 'latte', seat: 20 });
});

test('invalid locations and activities are rejected before modifying state', async (t) => {
  const { visit, db } = fixture(t);
  const a = crypto.randomUUID();
  await visit(a, { location: 'oval', activity: 'photo' });
  for (const fields of [
    { location: 'gym' }, { location: '__proto__' }, { location: null }, { location: 42 },
    { location: '' }, { activity: 'unknown' }, { activity: null },
    { location: 'main', activity: 'photo' }, { location: 'main', activity: 'coffee' },
    { location: 'oval', activity: 'coffee' }, { location: 'coupa', activity: 'photo' },
    { location: 'oval', activity: 'pullup', seat: 15 },
  ]) assert.equal((await visit(a, fields)).response.status, 400, JSON.stringify(fields));
  const stored = db.prepare('SELECT location, activity FROM guests').get();
  assert.equal(stored.location, 'oval');
  assert.equal(stored.activity, 'photo');
});

test('coordinates and actual request size remain bounded', async (t) => {
  const { visit } = fixture(t);
  const a = crypto.randomUUID();
  for (const fields of [{ x: -1 }, { x: 641 }, { y: 99 }, { y: 356 }, { x: 3.5 }]) {
    assert.equal((await visit(a, fields)).response.status, 400);
  }
  assert.equal((await visit(a, { msg: '가'.repeat(1600) })).response.status, 400);
});

test('stale guests expire after 18 seconds across all locations', async (t) => {
  const { visit, db } = fixture(t);
  const a = crypto.randomUUID(), b = crypto.randomUUID();
  await visit(a, { location: 'coupa', activity: 'coffee' });
  db.prepare('UPDATE guests SET t = ?').run(Date.now() - 18001);
  const { state } = await visit(b, { location: 'oval' });
  assert.equal(state.g.length, 1);
  assert.equal(state.g[0].uid, b.slice(0, 10));
});

test('schema upgrade preserves old rows and local migrations can run repeatedly', async (t) => {
  const db = new DatabaseSync(':memory:');
  const oldMigrations = await mkdtemp(join(tmpdir(), 'palm-migrations-'));
  t.after(async () => { db.close(); await rm(oldMigrations, { recursive: true, force: true }); });
  for (const file of ['0000_room.sql', '0001_activity.sql', '0002_tasks.sql']) {
    await copyFile(new URL('./drizzle/' + file, import.meta.url), join(oldMigrations, file));
  }
  migrate(db, oldMigrations);
  db.prepare('INSERT INTO guests (id,name,kind,x,y,seat,t,activity) VALUES (?,?,?,?,?,?,?,?)')
    .run('old-guest', '이전 친구', 0, 320, 276, null, Date.now(), '');
  migrate(db);
  migrate(db);
  assert.equal(db.prepare('SELECT location FROM guests WHERE id = ?').get('old-guest').location, 'main');
  assert.equal(db.prepare('SELECT count(*) AS n FROM guests').get().n, 1);
  assert.equal(db.prepare('SELECT cafeItem FROM guests WHERE id = ?').get('old-guest').cafeItem, '');
  const applied = db.prepare('SELECT name FROM _local_migrations ORDER BY name').all().map(row=>row.name);
  assert.deepEqual(applied, (await readdir(new URL('./drizzle/', import.meta.url))).filter(n=>n.endsWith('.sql')).sort());
  assert.equal(db.prepare('SELECT count(*) AS n FROM agenda_events').get().n, 0);
  assert.equal(db.prepare('SELECT count(*) AS n FROM study_breaks').get().n, 0);
  assert.equal(db.prepare('SELECT count(*) AS n FROM plan_credits').get().n, 0);
  assert.equal(db.prepare('SELECT count(*) AS n FROM pet_actions').get().n, 0);
  assert.equal(db.prepare('SELECT count(*) AS n FROM studio_bouquets').get().n, 0);
  assert.equal(db.prepare('SELECT count(*) AS n FROM companions').get().n, 0);
  assert.equal(db.prepare('SELECT count(*) AS n FROM ralph_pairs').get().n, 0);
  assert.equal(db.prepare('SELECT count(*) AS n FROM blue_screen').get().n, 0);
  assert.equal(db.prepare('SELECT studio_id FROM guests WHERE id=?').get('old-guest').studio_id,null);
  assert.equal(db.prepare("SELECT count(*) AS n FROM pragma_table_info('guests') WHERE name = 'location'").get().n, 1);
  assert.equal(db.prepare("SELECT count(*) AS n FROM pragma_table_info('guests') WHERE name = 'cafeItem'").get().n, 1);
  assert.equal(db.prepare('SELECT away FROM guests WHERE id = ?').get('old-guest').away, 0);
});

test('upgrading the current campus database preserves location and adds a default cafe item', async (t) => {
  const db = new DatabaseSync(':memory:');
  const previousMigrations = await mkdtemp(join(tmpdir(), 'palm-campus-migrations-'));
  t.after(async () => { db.close(); await rm(previousMigrations, { recursive: true, force: true }); });
  for (const file of ['0000_room.sql', '0001_activity.sql', '0002_tasks.sql', '0003_location.sql']) {
    await copyFile(new URL('./drizzle/' + file, import.meta.url), join(previousMigrations, file));
  }
  migrate(db, previousMigrations);
  db.prepare('INSERT INTO guests (id,name,kind,x,y,seat,t,activity,location) VALUES (?,?,?,?,?,?,?,?,?)')
    .run('campus-guest', '카페 친구', 0, 320, 276, null, Date.now(), 'coffee', 'coupa');
  migrate(db);
  migrate(db);
  const guest = db.prepare('SELECT location,activity,cafeItem FROM guests WHERE id = ?').get('campus-guest');
  assert.deepEqual({ ...guest }, { location: 'coupa', activity: 'coffee', cafeItem: '' });
});

async function httpPost(url, fields) {
  return fetch(url + '/sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:5500' },
    body: JSON.stringify(fields),
  });
}

// These checks start ephemeral servers on all local interfaces and temporary databases.
test('silent TCP connections expire while HTTP and HTTPS remain usable', { timeout: 12000 }, async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'palm-silent-tcp-'));
  await writeFile(join(root, 'index.html'), 'ready');
  const running = await startServer({ projectRoot: root, databasePath: join(root, 'room.sqlite'), port: 0 });
  const socket = createConnection({ host: '127.0.0.1', port: running.server.address().port });
  t.after(async () => {
    socket.destroy();
    await running.close();
    await rm(root, { recursive: true, force: true });
  });
  const closed = once(socket, 'close');
  await once(socket, 'connect');
  assert.equal(socket.destroyed, false);
  const redirect = await fetch(running.url.replace('https:', 'http:') + '/', { redirect: 'manual' });
  assert.equal(redirect.status, 308);
  await redirect.text();
  assert.equal(await (await fetch(running.url)).text(), 'ready');
  await closed;
  assert.equal(socket.destroyed, true);
  assert.equal(await (await fetch(running.url)).text(), 'ready');
});

test('local HTTP server shares presence, persists tasks/chat, and only serves allowlisted assets', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'palm-http-'));
  const databasePath = join(root, '.local/palm-quad.sqlite');
  const assets = ['index.html', 'style.css', 'app.js', 'alo.js', 'phone.js', 'calendar.js', 'planner.css', 'planner.js', 'alerts.js', 'shop.js', 'extras.js', 'extras.css', 'inbox.js', 'phone-art.js', 'phone.css', 'aritzia.js', 'wardrobe.js', 'campus.js', 'campus-scenes.js', 'coho.js', 'watch.js', 'favicon.svg', 'cafe.js', 'campus-map.svg', 'campus-map.png'];
  for (const file of assets) await writeFile(join(root, file), 'fixture:' + file);
  await mkdir(join(root, '.git'));
  await writeFile(join(root, '.git/config'), 'private git config');
  await writeFile(join(root, '.env'), 'private setting');
  let running = await startServer({ projectRoot: root, databasePath, port: 0 });
  t.after(async () => { if (running) await running.close(); await rm(root, { recursive: true, force: true }); });
  assert.equal(running.server.address().address, '0.0.0.0');
  const redirected = await fetch(running.url.replace('https:', 'http:') + '/', { redirect: 'manual' });
  assert.equal(redirected.status, 308);
  assert.equal(redirected.headers.get('location'), running.url + '/');
  for (const file of assets) {
    const response = await fetch(running.url + '/' + file);
    assert.equal(response.status, 200);
    if (file.endsWith('.svg')) assert.equal(response.headers.get('content-type'), 'image/svg+xml');
    if (file === 'campus-map.png') assert.equal(response.headers.get('content-type'), 'image/png');
    assert.equal(await response.text(), 'fixture:' + file);
  }
  assert.equal(await (await fetch(running.url + '/')).text(), 'fixture:index.html');
  assert.equal((await fetch(running.url + '/app.js', { method: 'HEAD' })).status, 200);
  for (const path of ['/.env', '/.git/config', '/.local/palm-quad.sqlite', '/server/server.mjs', '/%2eenv']) {
    assert.equal((await fetch(running.url + path)).status, 404, path);
  }
  assert.equal((await fetch(running.url + '/index.html', { method: 'POST' })).status, 405);
  const preflight = await fetch(running.url + '/sync', { method: 'OPTIONS', headers: { Origin: 'http://localhost:5500' } });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), 'http://localhost:5500');
  assert.equal(preflight.headers.get('access-control-allow-credentials'), 'true');
  const blocked = await fetch(running.url + '/sync', { method: 'OPTIONS', headers: { Origin: 'https://evil.example' } });
  assert.equal(blocked.status, 403);
  assert.equal(blocked.headers.get('access-control-allow-origin'), null);
  const a = crypto.randomUUID(), b = crypto.randomUUID();
  const base = { id: a, name: '로컬 친구', kind: 0, x: 320, y: 276, seat: -1 };
  const added = await httpPost(running.url, { ...base, location: 'coupa', activity: 'coffee', cafeItem: 'latte', seat: 20, msg: '커피 마시는 중', owner: a, job: { op: 'add', id: crypto.randomUUID(), body: '할 일 유지' } });
  assert.equal(added.status, 200);
  assert.equal(added.headers.get('access-control-allow-origin'), 'http://localhost:5500');
  const ownerCookie = added.headers.get('set-cookie');
  assert.match(ownerCookie, /quadOwner=[a-f0-9-]{36}; HttpOnly; Secure; SameSite=Strict/);
  assert.match(running.url, /^https:\/\//);
  const before = await added.json();
  assert.equal(before.tasks[0].body, '할 일 유지');
  assert.equal(before.tasks[0].mine, 1);
  assert.equal(before.c[0].msg, '커피 마시는 중');
  assert.equal((await httpPost(running.url, { ...base, msg: '가'.repeat(1600) })).status, 413);
  const malformed = await fetch(running.url + '/sync', { method: 'POST', body: '{bad json' });
  assert.equal(malformed.status, 400);
  const replay = await (await httpPost(running.url, { ...base, id: b, owner: a, job: { op: 'done', id: before.tasks[0].id } })).json();
  assert.equal(replay.tasks[0].done, 0);
  const cookieToken = ownerCookie.split(';')[0].slice('quadOwner='.length);
  const stolen = await (await httpPost(running.url, { ...base, id: b, owner: cookieToken, job: { op: 'done', id: before.tasks[0].id } })).json();
  assert.equal(stolen.tasks[0].done, 0);
  const kept = await (await fetch(running.url + '/sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:5500', Cookie: ownerCookie.split(';')[0] },
    body: JSON.stringify({ ...base, id: b, location: 'oval', activity: 'photo' }),
  })).json();
  assert.equal(kept.tasks[0].mine, 1);
  assert.equal(kept.tasks[0].done, 0);
  await running.close();
  running = null;
  running = await startServer({ projectRoot: root, databasePath, port: 0 });
  const after = await (await fetch(running.url + '/sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:5500', Cookie: ownerCookie.split(';')[0] },
    body: JSON.stringify({ ...base, id: b, location: 'oval', activity: 'photo' }),
  })).json();
  assert.equal(after.tasks[0].mine, 1);
  assert.equal(after.tasks[0].body, '할 일 유지');
  assert.equal(after.c[0].msg, '커피 마시는 중');
  assert.equal(after.g.find((p) => p.self).location, 'oval');
  assert.equal(after.g.find((p) => !p.self).location, 'coupa');
  assert.equal(after.g.find((p) => !p.self).cafeItem, ''); // Anonymous orders have no receipt.
  assert.equal(after.g.find((p) => !p.self).seat, 20);
});

test('local HTTP server rejects oversized chunked requests without trusting Content-Length', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'palm-chunked-'));
  const running = await startServer({ projectRoot: root, port: 0 });
  t.after(async () => { await running.close(); await rm(root, { recursive: true, force: true }); });
  const status = await new Promise((resolveStatus, reject) => {
    const req = request(running.url + '/sync', { method: 'POST', rejectUnauthorized: false, headers: { 'Transfer-Encoding': 'chunked' } }, (res) => {
      res.resume();
      res.on('end', () => resolveStatus(res.statusCode));
    });
    req.on('error', reject);
    req.write('a'.repeat(3000));
    req.end('b'.repeat(2000));
  });
  assert.equal(status, 413);
});

test('campus bots walk every place, act, and speak in character', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'palm-bots-'));
  const running = await startServer({
    projectRoot: root,
    port: 0,
    bots: true,
    botOptions: { intervalMs: 60, actionMs: 180, talkMs: 240, speed: 48 },
  });
  t.after(async () => { await running.close(); await rm(root, { recursive: true, force: true }); });
  const visitor = crypto.randomUUID();
  const seenPlaces = new Set();
  const seenActions = new Set();
  const seenLines = new Set();
  const deadline = Date.now() + 12000;
  while (Date.now() < deadline && (seenPlaces.size < 5 || seenActions.size < 3 || seenLines.size < 2)) {
    const state = await (await httpPost(running.url, { id: visitor, name: '관찰자', kind: 0, x: 320, y: 276, seat: -1, location: 'main' })).json();
    for (const guest of state.g.filter((person) => person.name === '지나가던 교수님' || person.name === '지나가던 대학원생')) {
      const x = guest.x, y = guest.y;
      const inGym = guest.seat >= 15 || ['upper', 'lower', 'pullup'].includes(guest.activity) || (x >= 536 && y >= 134);
      const place = guest.location !== 'main' ? guest.location : inGym ? 'gym' : 'main';
      seenPlaces.add(place);
      if (guest.activity) seenActions.add(guest.name + ':' + guest.activity);
    }
    for (const line of state.c) {
      if (line.name === '지나가던 교수님' || line.name === '지나가던 대학원생') seenLines.add(line.name + ':' + line.msg);
    }
    await new Promise((resolve) => setTimeout(resolve, 80));
  }
  assert.deepEqual([...seenPlaces].sort(), ['coupa', 'gym', 'main', 'oval', 'starbucks']);
  assert.ok(seenActions.size >= 3, 'bots should perform campus actions');
  assert.ok([...seenLines].some((line) => line.startsWith('지나가던 교수님:')));
  assert.ok([...seenLines].some((line) => line.startsWith('지나가던 대학원생:')));
});
