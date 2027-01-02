import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import worker from './sync-worker.mjs';
import { migrate, databaseBinding } from './migrate.mjs';

function fixture(t) {
  const db = new DatabaseSync(':memory:'); migrate(db); t.after(() => db.close());
  const DB = databaseBinding(db);
  const files = new Map();
  const BUCKET = {put(k,bytes){files.set(k,{body:bytes})},get(k){return files.get(k)},delete(k){files.delete(k)}};
  async function call(path, data, cookie = '', extra = {}) {
    const response = await worker.fetch(new Request('https://room.test' + path, {
      method: data === undefined ? 'GET' : 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://room.test', Cookie: cookie, ...extra },
      ...(data === undefined ? {} : { body: JSON.stringify(data) }),
    }), { DB, BUCKET });
    return { status: response.status, data: response.headers.get('content-type')?.includes('application/json') ? await response.json() : await response.text(), cookie: response.headers.get('set-cookie')?.split(';')[0], headers: response.headers };
  }
  const signup = username => call('/auth/signup', { username, password: 'a test passphrase 123', name: '같은 이름', kind: 3 });
  return { db, call, signup };
}

test('username/password accounts use private sessions, survive login and reject foreign origins', async t => {
  const { db, call, signup } = fixture(t);
  const first = await signup('friend_one');
  assert.equal(first.status, 200);
  assert.match(first.headers.get('set-cookie'), /HttpOnly; Secure; SameSite=Lax/);
  assert.deepEqual(Object.keys(first.data.account).sort(), ['id', 'kind', 'name', 'outfit', 'username']);
  const stored = db.prepare('SELECT * FROM accounts').get();
  assert.notEqual(stored.password_hash, 'a test passphrase 123');
  assert.equal(stored.password_hash.length, 64);
  assert.equal(db.prepare('SELECT token_hash FROM account_sessions').get().token_hash.includes(first.cookie.slice(12)), false);
  assert.equal((await call('/auth/me', undefined, first.cookie)).data.account.id, stored.id);
  assert.equal((await signup('friend_one')).status, 409);
  assert.equal((await call('/auth/login', { username: 'friend_one', password: 'incorrect password' })).status, 401);
  assert.equal((await call('/auth/profile', { name: '위조', kind: 0 }, first.cookie, { Origin: 'https://evil.test' })).status, 403);
  assert.equal((await call('/auth/profile', { name: '위조', kind: 0 }, first.cookie, { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await call('/auth/profile', { name: '새 이름', kind: 4 }, first.cookie)).data.account.name, '새 이름');
  const second = await call('/auth/login', { username: 'FRIEND_ONE', password: 'a test passphrase 123' }, first.cookie);
  assert.equal(second.data.account.id, first.data.account.id);
  assert.equal((await call('/auth/me', undefined, first.cookie)).data.account, null);
  assert.equal((await call('/auth/logout', {}, second.cookie)).status, 200);
  assert.equal((await call('/auth/me', undefined, second.cookie)).data.account, null);
  const start = Date.now() - Date.now() % 300000;
  db.prepare('INSERT OR REPLACE INTO auth_limits VALUES(?,?,?)').run('user:friend_one', start, 10);
  assert.equal((await call('/auth/login', { username: 'friend_one', password: 'a test passphrase 123' })).status, 429);
});

test('shared lists have stable account ownership and a single persistent 25 minute timer', async t => {
  const { db, call, signup } = fixture(t);
  const a = await signup('friend_a'), b = await signup('friend_b');
  const id = crypto.randomUUID(), other = crypto.randomUUID();
  assert.equal((await call('/study', { op: 'add', id, body: '공부하기' })).status, 401);
  let result = await call('/study', { op: 'add', id, body: '공부하기', account_id: b.data.account.id }, a.cookie);
  assert.equal(result.data.tasks[0].account_id, a.data.account.id);
  assert.equal((await call('/study', { op: 'add', id: other, body: '책 읽기' }, b.cookie)).status, 200);
  let peer = (await call('/study', undefined, b.cookie)).data;
  assert.equal(peer.members.length, 2);
  assert.equal(peer.tasks.find(task => task.id === id).mine, 0);
  for (const op of ['done', 'undo', 'remove', 'start', 'pause', 'reset']) assert.equal((await call('/study', { op, id }, b.cookie)).status, 403);
  result = await call('/study', { op: 'start', id }, a.cookie);
  let task = result.data.tasks.find(task => task.id === id);
  assert.equal(task.timer_state, 'running');
  assert.ok(Math.abs(task.ends_at - result.data.t - 1500000) < 100);
  const end = task.ends_at;
  task = (await call('/study', { op: 'start', id }, a.cookie)).data.tasks.find(task => task.id === id);
  assert.equal(task.ends_at, end, 'retries must not extend timers');
  await call('/auth/logout', {}, a.cookie);
  assert.equal((await call('/study', undefined, b.cookie)).data.tasks.find(task => task.id === id).ends_at, end);
  a.cookie = (await call('/auth/login', { username: 'friend_a', password: 'a test passphrase 123' })).cookie;
  db.prepare('UPDATE tasks SET ends_at=? WHERE id=?').run(Date.now() + 900000, id);
  task = (await call('/study', { op: 'pause', id }, a.cookie)).data.tasks.find(task => task.id === id);
  assert.equal(task.timer_state, 'paused'); assert.ok(task.remaining_ms <= 900000 && task.remaining_ms > 899000);
  task = (await call('/study', { op: 'start', id }, a.cookie)).data.tasks.find(task => task.id === id);
  assert.ok(task.ends_at - Date.now() <= 900000);
  const next = crypto.randomUUID();
  await call('/study', { op: 'add', id: next, body: '다음 할 일' }, a.cookie);
  result = await call('/study', { op: 'start', id: next }, a.cookie);
  assert.equal(result.data.tasks.find(task => task.id === id).timer_state, 'paused');
  assert.equal(result.data.tasks.filter(task => task.account_id === a.data.account.id && task.timer_state === 'running').length, 1);
  db.prepare('UPDATE tasks SET ends_at=? WHERE id=?').run(Date.now() - 1, next);
  task = (await call('/study', undefined, b.cookie)).data.tasks.find(task => task.id === next);
  assert.equal(task.timer_state, 'finished'); assert.equal(task.sessions, 1); assert.equal(task.done, 0);
  assert.equal((await call('/study', undefined, b.cookie)).data.tasks.find(task => task.id === next).sessions, 1);
  await call('/study', { op: 'done', id: next }, a.cookie);
  assert.equal((await call('/study', { op: 'start', id: next }, a.cookie)).status, 400);
  db.prepare('UPDATE tasks SET t=? WHERE account_id=?').run(Date.now() - 10 * 86400000, a.data.account.id);
  assert.equal((await call('/study', undefined, a.cookie)).data.tasks.filter(task => task.mine).length, 2);
  const guest = crypto.randomUUID();
  const state = await call('/sync', { id: guest, name: '친구', kind: 3, x: 320, y: 270, seat: -1, location: 'oval', owner: a.data.account.id, account_id: b.data.account.id, job: { op: 'remove', id } }, a.cookie);
  assert.equal(state.data.g.find(p => p.self).account_id, a.data.account.id);
  assert.ok(db.prepare('SELECT id FROM tasks WHERE id=?').get(id));
});

test('Alo outfits sync to peers, persist per profile and reject invalid combinations', async t => {
  const { db, call, signup } = fixture(t);
  const { cookie } = await signup('alo_test');
  const outfit = { cap: 'black', top: 'pink', skirt: 'navy' };
  db.prepare('UPDATE accounts SET closet=?').run(JSON.stringify(['cap:black','top:pink','skirt:navy']));
  const profile = { name: '코디', kind: 4, outfit };
  const player = { id: crypto.randomUUID(), ...profile, x: 320, y: 270, seat: -1, location: 'alo' };
  await call('/auth/profile', profile, cookie);
  assert.deepEqual((await call('/auth/me', undefined, cookie)).data.account.outfit, outfit);
  assert.equal((await call('/sync', player, cookie)).status, 200);
  const peer = { ...player, id: crypto.randomUUID(), outfit: { leggings: 'yellow' } };
  const room = (await call('/sync', peer)).data;
  assert.deepEqual(room.g.find(p => !p.self).outfit, outfit);
  assert.equal(room.g.find(p => !p.self).location, 'alo');
  assert.deepEqual(room.g.find(p => p.self).outfit, {});
  for (const invalid of [null, [], { shoes: 'pink' }, { top: 'red' }, { ...outfit, pants: 'black' }]) {
    assert.equal((await call('/sync', { ...player, outfit: invalid })).status, 400);
    assert.equal((await call('/auth/profile', { ...profile, outfit: invalid }, cookie)).status, 400);
  }
  assert.equal((await call('/sync', { ...player, activity: 'photo' })).status, 400);
  assert.deepEqual((await call('/auth/profile', { ...profile, outfit: {} }, cookie)).data.account.outfit, {});
});

test('Aritzia layers and Alo tote persist and are visible across shops', async t => {
  const { db, call, signup } = fixture(t);
  const { cookie } = await signup('shopper');
  const player = { id: crypto.randomUUID(), name: '코디', kind: 0, x: 320, y: 267, seat: -1, location: 'aritzia' };
  const other = { ...player, id: crypto.randomUUID(), location: 'alo' };
  const closet = ['tote:taupe','cap:pink'];
  for (const key of ['trench','shortCoat','bowDress','slipDress','hoodie','tube']) {
    for (const color of ['black','navy','pink','yellow','ivory','camel']) {
      const outfit = { [key]: color, tote:'taupe', cap:'pink' };
      closet.push(key+':'+color);
      db.prepare('UPDATE accounts SET closet=?').run(JSON.stringify(closet));
      assert.equal((await call('/auth/profile',{ ...player, outfit },cookie)).status,200);
      const state = await call('/sync', { ...player, outfit }, cookie);
      assert.equal(state.status, 200);
      const peer = (await call('/sync', other)).data.g.find(p => !p.self);
      assert.equal(peer.location, 'aritzia');
      assert.deepEqual(peer.outfit, outfit);
    }
  }
  const look = { trench:'camel', slipDress:'navy', tote:'taupe' };
  await call('/auth/profile', { ...player, outfit:look }, cookie);
  assert.deepEqual((await call('/auth/me', undefined, cookie)).data.account.outfit, look);
  for (const outfit of [{tote:'black'}, {trench:'red'}, {cap:'camel'}, {tube:'pink',hoodie:'ivory'},
    {...look,shortCoat:'pink'}, {...look,skirt:'black'}, {...look,top:'pink'}, {...look,bowDress:'black'}]) {
    assert.equal((await call('/sync', { ...player, outfit })).status, 400);
    assert.equal((await call('/auth/profile', { ...player, outfit }, cookie)).status, 400);
  }
});

test('mail has one new release badge per account, with monotonic read receipts', async t => {
  const { call, signup } = fixture(t);
  const { releases } = (await call('/inbox')).data;
  const latest = releases[0].id;
  assert.ok(releases.every((r,i) => r.title && r.lines.length && (!i || releases[i-1].id > r.id)));
  const a = await signup('reader'), b = await signup('other_reader');
  const read = { owner: a.data.account.id, op: 'mail', release: latest };
  const summary = async cookie => (await call('/study', undefined, cookie)).data.inbox;
  assert.equal((await summary('')).release, latest);
  assert.equal((await call('/inbox',read)).status,401);
  assert.equal((await call('/inbox',read,b.cookie)).status,409);
  assert.equal((await call('/inbox',{...read, release:latest+1},a.cookie)).status,400);
  assert.equal((await call('/inbox',read,a.cookie)).status,200);
  await call('/inbox',{...read,release:releases[1].id},a.cookie);
  assert.equal((await summary(a.cookie)).mailRead,latest);
  assert.equal((await summary(b.cookie)).mailRead,null);
});

test('direct messages stay between the two accounts across offline delivery, retries, reads and pagination', async t => {
  const { call, signup } = fixture(t);
  const a = await signup('sender'), b = await signup('recipient'), c = await signup('third');
  const aid = a.data.account.id, bid = b.data.account.id;
  const post = (user,op,peer,extra) => call('/inbox',{op,peer,owner:user.data.account.id,...extra},user.cookie);
  const summary = async user => (await call('/study',undefined,user.cookie)).data.inbox;
  const contacts = async user => (await post(user,'contacts')).data.contacts;
  const thread = async (user,peer,before) => (await post(user,'thread',peer,{before})).data;
  const send = (body,clientId=crypto.randomUUID(),peer=bid) => post(a,'send',peer,{body,clientId});
  const secret = '오벌에서 둘이 만날래? <b>문자</b>';
  const nonce = crypto.randomUUID();
  assert.equal((await call('/inbox',{op:'contacts'})).status,401);
  assert.equal((await call('/inbox',{op:'contacts',owner:aid},a.cookie,{Origin:'https://unrelated.test'})).status,403);
  assert.equal((await post(c,'thread',bid,{owner:aid})).status,409);
  assert.equal((await send('   ')).status,400);
  assert.equal((await send('가'.repeat(501))).status,400);
  assert.equal((await send('no',nonce,aid)).status,400);
  assert.equal((await send('no',nonce,crypto.randomUUID())).status,404);
  await call('/auth/logout',{},b.cookie);
  assert.equal((await post(b,'contacts')).status,401);
  const list = await contacts(a);
  assert.deepEqual(list.map(p=>p.username).sort(),['recipient','third']);
  assert.ok(!JSON.stringify(list).includes('password'));
  const note = await send(secret,nonce);
  assert.equal(note.status,200);
  assert.equal((await send(secret,nonce)).data.id,note.data.id);
  assert.equal((await thread(a,bid)).messages.length,1);
  assert.equal((await thread(c,bid)).messages.length,0);
  assert.equal((await thread(c,aid)).messages.length,0);
  assert.ok(!JSON.stringify(await contacts(c)).includes(secret));
  assert.ok(!JSON.stringify((await call('/study',undefined,c.cookie)).data).includes(secret));
  assert.equal((await summary(c)).unread,0);
  b.cookie=(await call('/auth/login',{username:'recipient',password:'a test passphrase 123'})).cookie;
  assert.equal((await summary(b)).unread,1);
  const incoming = (await summary(b)).received;
  assert.deepEqual(incoming,{id:note.data.id,name:a.data.account.name,kind:a.data.account.kind,seen:0});
  assert.equal((await summary(a)).received,null);
  assert.equal((await summary(c)).received,null);
  assert.equal((await summary(b)).lastId,incoming.id);
  assert.equal((await contacts(b))[0].preview,secret);
  assert.equal((await thread(b,aid)).messages[0].mine,0);
  await post(b,'read',aid,{through:note.data.id});
  assert.deepEqual((await summary(b)).received,{...incoming,seen:1});
  await send('두 번째');
  assert.equal((await summary(b)).unread,1);
  const second = (await summary(b)).received;
  assert.ok(second.id > incoming.id);
  assert.equal(second.seen,0);
  await send('세 번째');
  await post(c,'read',aid,{through:note.data.id});
  assert.equal((await summary(b)).unread,2);
  await post(b,'read',aid,{through:second.id});
  assert.equal((await summary(b)).unread,1);
  await post(b,'send',aid,{clientId:crypto.randomUUID(),body:'좋아!'});
  assert.equal((await summary(a)).unread,1);
  assert.equal((await thread(a,bid)).messages[3].body,'좋아!');
  const replied = await summary(b);
  assert.ok(replied.lastId > replied.received.id);
  assert.equal(replied.received.seen,0);
  for (let i=0;i<40;i++) await send('테스트 '+i);
  const page=await thread(b,aid);
  assert.equal(page.more,true);
  assert.equal(page.messages.length,40);
  assert.equal((await thread(b,aid,page.messages[0].id)).messages.length,4);
});

test('only a completed Pomodoro pays its owner once, even across tabs, deletion and repeat sessions',async t => {
  const {db,call,signup}=fixture(t);
  const a=await signup('focus_owner'), b=await signup('focus_friend');
  const id=crypto.randomUUID(), owner=a.data.account.id;
  const change=op=>call('/study',{op,id,body:'논문 읽기',amount:999},a.cookie);
  const poll=async user=>(await call('/study',undefined,user.cookie)).data.inbox;
  const bank=async user=>(await call('/inbox',{op:'bank',owner:user.data.account.id},user.cookie)).data;
  await change('add');await change('start');
  const task=()=>db.prepare('SELECT * FROM tasks WHERE id=?').get(id);
  assert.ok(Math.abs(task().ends_at-Date.now()-1500000)<100);
  await change('pause');await change('reset');await change('done');await change('undo');
  assert.equal((await bank(a)).balance,0);
  await change('start');
  db.prepare('UPDATE tasks SET ends_at=? WHERE id=?').run(Date.now()-3000,id);
  await Promise.all([poll(b),poll(a),poll(a)]);
  assert.equal(task().sessions,1);
  const status=await poll(a);
  assert.equal(status.balance,250);assert.equal(status.bankUnread,1);
  assert.equal((await poll(b)).balance,0);
  assert.equal((await call('/inbox',{op:'bankRead',owner,through:status.bankLast},b.cookie)).status,409);
  await call('/inbox',{op:'bankRead',owner,through:status.bankLast},a.cookie);
  assert.equal((await poll(a)).bankUnread,0);
  await change('start');
  db.prepare('UPDATE tasks SET ends_at=? WHERE id=?').run(Date.now()-1,id);
  await change('remove');
  const ledger=await bank(a);
  assert.equal(ledger.balance,500);
  assert.equal(ledger.history.length,2);
  assert.equal(ledger.history[0].title,'논문 읽기');
  assert.equal((await poll(a)).bankUnread,1);
  assert.equal((await bank(b)).history.length,0);
});

test('album images are private until the owner sends a photo to a specific recipient',async t=>{
  const {call,signup}=fixture(t);
  const [a,b,c]=[await signup('camera_a'),await signup('camera_b'),await signup('camera_c')];
  const album=(user,op,extra)=>call('/photos',{owner:user.data.account.id,op,...extra},user.cookie);
  const send=(user,photoId)=>call('/inbox',{owner:user.data.account.id,op:'send',peer:b.data.account.id,clientId:crypto.randomUUID(),photoId},user.cookie);
  const data={place:'oval',image:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAACQCAYAAABeUmTwAAAAgklEQVR4nO3BMQEAAADCoPVPbQdvoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAeAywnwABx6aZsQAAAABJRU5ErkJggg=='};
  assert.equal((await call('/photos',{...data,op:'save'})).status,401);
  assert.equal((await album(a,'save',{...data,image:'data:text/plain;base64,AA=='})).status,400);
  assert.equal((await album(a,'save',{...data,owner:b.data.account.id})).status,409);
  const saved=await album(a,'save',data);
  assert.equal(saved.status,200);
  const photo=saved.data.photo, url='/photos/'+photo.id;
  assert.equal((await album(a,'list')).data.photos.length,1);
  assert.equal((await album(b,'list')).data.photos.length,0);
  assert.equal((await call(url,undefined,a.cookie)).headers.get('content-type'),'image/png');
  assert.equal((await call(url,undefined,b.cookie)).status,404);
  assert.equal((await send(c,photo.id)).status,403);
  assert.equal((await send(a,photo.id)).status,200);
  assert.equal((await call(url,undefined,b.cookie)).status,200);
  assert.equal((await call(url,undefined,c.cookie)).status,404);
  assert.equal((await call(url)).status,401);
  const thread=await call('/inbox',{owner:b.data.account.id,op:'thread',peer:a.data.account.id},b.cookie);
  assert.equal(thread.data.messages[0].photo_id,photo.id);
  assert.equal(thread.data.messages[0].body,'사진');
  assert.equal((await call('/study',undefined,b.cookie)).data.inbox.unread,1);
});

function wallet(db,call,user) {
  const owner = user.data.account.id;
  const credit = () => db.prepare('INSERT INTO bank_entries(account_id,task_id,title,amount,earned_at) VALUES(?,?,?,250,?)')
    .run(owner,crypto.randomUUID(),'집중',Date.now());
  const buy = data => call('/shop',{owner,requestId:crypto.randomUUID(),...data},user.cookie);
  const bank = async before => (await call('/inbox',{owner,op:'bank',before},user.cookie)).data;
  return {credit,buy,bank};
}
test('variants cost the full price once, and free profile/signup/sync paths cannot grant another color', async t => {
  const {db,call,signup} = fixture(t);
  const account = await signup('shop_colors');
  const {buy,bank,credit} = wallet(db,call,account);
  const cap = {store:'alo',outfit:{cap:'black'},expectedCents:6800,requestId:crypto.randomUUID()};
  assert.equal((await call('/shop',cap)).status,401);
  assert.equal((await buy(cap)).status,409);
  credit();
  assert.equal((await buy({...cap,owner:'other'})).status,409);
  assert.equal((await buy({...cap,expectedCents:1})).status,409);
  assert.equal((await buy({...cap,outfit:{cap:'camel'}})).status,400);
  assert.equal((await buy({...cap,outfit:{cap:'black',hoodie:'pink'}})).status,400);
  const paid = await buy(cap);
  assert.equal(paid.data.balanceCents,18200);
  assert.deepEqual(paid.data.owned,['cap:black']);
  assert.equal((await buy(cap)).data.receipt,paid.data.receipt);
  const outfit = {cap:'pink'}, profile={name:'옷장',kind:1,outfit};
  assert.equal((await call('/auth/profile',profile,account.cookie)).status,403);
  assert.equal((await call('/auth/signup',{username:'new_shop',password:'abcdefg123456',outfit})).status,403);
  const room=await call('/sync',{id:crypto.randomUUID(),x:300,y:270,location:'alo',seat:-1,...profile},account.cookie);
  assert.deepEqual(room.data.g.find(p=>p.self).outfit,cap.outfit);
  assert.equal((await buy({store:'alo',outfit,expectedCents:0})).status,409);
  assert.equal((await buy({...cap,outfit})).status,409);
  const second = await buy({store:'alo',outfit,expectedCents:6800});
  assert.equal(second.data.balanceCents,11400);
  assert.deepEqual(second.data.owned,['cap:black','cap:pink']);
  assert.deepEqual((await buy(cap)).data.outfit,outfit);
  const rewear=await buy({store:'alo',outfit:cap.outfit,expectedCents:0});
  assert.equal(rewear.data.chargedCents,0);
  assert.equal((await bank()).history.length,3);
  const mixed=await buy({store:'aritzia',outfit:{cap:'black',hoodie:'navy'},expectedCents:8500});
  assert.equal(mixed.data.balanceCents,2900);
  assert.equal((await buy({store:'aritzia',outfit:{hoodie:'ivory'},expectedCents:8500})).status,409);
  assert.deepEqual((await call('/study',undefined,account.cookie)).data.account.outfit,mixed.data.outfit);
  const other=await signup('shop_other');
  const board=(await call('/study',undefined,other.cookie)).data;
  assert.deepEqual(board.owned,[]);
  assert.equal(board.inbox.balance,0);
  assert.ok(board.members.every(m=>!('closet' in m)));
});

test('old accounts retain only their saved colors after taking off, and simultaneous orders cannot overdraw or double charge',async t=>{
  const {db,call,signup}=fixture(t);
  const user=await signup('shop_old');
  const {buy,credit,bank}=wallet(db,call,user);
  db.prepare('UPDATE accounts SET outfit=?').run(JSON.stringify({hoodie:'camel'}));
  const profile=outfit=>call('/auth/profile',{name:'old',kind:0,outfit},user.cookie);
  assert.equal((await profile({})).status,200);
  assert.equal((await profile({hoodie:'pink'})).status,403);
  assert.equal((await profile({hoodie:'camel'})).status,200);
  credit();
  const order={store:'alo',outfit:{skirt:'yellow',cap:'navy'},expectedCents:14600};
  const results=await Promise.all([buy(order),buy(order)]);
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
  assert.equal((await bank()).balance,104);
  const choices=await Promise.all(['pink','navy'].map(color=>buy({store:'aritzia',outfit:{hoodie:color},expectedCents:8500})));
  assert.deepEqual(choices.map(r=>r.status).sort(),[200,409]);
  assert.equal((await bank()).balance,19);
  assert.equal((await profile({hoodie:'camel'})).status,200);
});

test('each cafe order has a receipt, cents are exact, and mixed bank pages preserve deposit notifications',async t=>{
  const {db,call,signup}=fixture(t);
  const user=await signup('shop_coffee');
  const {buy,credit,bank}=wallet(db,call,user);
  credit();
  const catalog=(await call('/shop')).data.catalog;
  assert.equal(Object.values(catalog).flatMap(m=>Object.keys(m)).length,39);
  assert.equal((await buy({store:'starbucks',item:'arepa',expectedCents:1075})).status,400);
  const coffee={store:'coupa',item:'latte',expectedCents:475,requestId:crypto.randomUUID()};
  const [one,two]=await Promise.all([buy(coffee),buy(coffee)]);
  assert.equal(one.data.receipt,two.data.receipt);
  const player={id:crypto.randomUUID(),name:'a',kind:1,x:320,y:270,seat:-1,location:'coupa',activity:'coffee',cafeItem:'latte'};
  const sync=async fields=>(await call('/sync',{...player,...fields},user.cookie)).data.g.find(p=>p.self);
  assert.equal((await sync({})).cafeItem,'');
  assert.equal((await sync({cafeReceipt:one.data.receipt})).cafeItem,'latte');
  assert.equal((await sync({cafeReceipt:one.data.receipt,location:'starbucks'})).cafeItem,'');
  assert.equal((await sync({cafeReceipt:one.data.receipt,cafeItem:'mocha'})).activity,'');
  for(let i=0;i<21;i++) assert.equal((await buy({store:'starbucks',item:'cookie',expectedCents:455})).status,200);
  const ledger=await bank(), last=ledger.history.at(-1);
  assert.equal(ledger.balance,149.7);
  assert.equal(ledger.history.length,20);
  assert.equal(ledger.more,true);
  const older=await bank({time:last.earned_at,id:last.id});
  assert.equal(older.history.length,3);
  const combined=ledger.history.concat(older.history);
  assert.equal(new Set(combined.map(row=>row.id)).size,23);
  assert.equal(ledger.bankLast,combined.find(e=>e.amount===250).id);
  assert.equal((await call('/study',undefined,user.cookie)).data.inbox.bankUnread,1);
});

test('calendar uses campus midnight, keeps finished tasks, and dates every Pomodoro by its end',async t=>{
  const {db,signup,call}=fixture(t);
  t.mock.timers.enable({apis:['Date'],now:Date.parse('2027-01-01T07:59:50Z')});
  const a=await signup('december'), b=await signup('january'), owner=a.data.account.id;
  const done=crypto.randomUUID(), pending=crypto.randomUUID(), removed=crypto.randomUUID();
  const task=(op,id,body)=>call('/study',{op,id,body},a.cookie);
  const view=month=>call('/calendar',{op:'month',month,owner},b.cookie);
  await task('add',done,'논문 읽기');
  await task('add',pending,'이어서 하기');
  await task('add',removed,'서류 제출');
  await task('done',done);
  await task('undo',done);
  const before=(await view('2026-12')).data;
  assert.equal(before.today,'2026-12-31');
  assert.equal(before.days[before.today].filter(e=>e.type==='plan').length,3);
  await task('done',done);
  await task('done',removed);
  await task('remove',removed);
  await task('start',pending);
  db.prepare("UPDATE tasks SET ends_at=? WHERE id=?").run(Date.now()+9000,pending);
  t.mock.timers.tick(12000);
  const board=(await call('/study',undefined,a.cookie)).data;
  assert.equal(board.today,'2027-01-01');
  assert.deepEqual(board.tasks.map(x=>x.id),[pending]);
  assert.equal(board.inbox.balance,250);
  assert.equal((await task('undo',done)).status,403);
  await task('done',pending);
  const old=(await view('2026-12')).data;
  assert.equal(old.person.id,owner);
  assert.equal(old.days['2026-12-31'].filter(e=>e.type==='done').length,2);
  assert.ok(old.days['2026-12-31'].some(e=>e.type==='focus' && e.title==='이어서 하기'));
  assert.deepEqual((await view('2027-01')).data.days,{'2027-01-01':[{type:'done',title:'이어서 하기'}]});
  assert.equal((await view('2027-13')).status,400);
  assert.equal((await view('2027-02-01')).status,400);
  assert.equal((await call('/calendar',{op:'month',owner:crypto.randomUUID(),month:'2027-01'},a.cookie)).status,404);
  assert.deepEqual((await call('/calendar',{op:'month',owner:b.data.account.id,month:'2026-12'},a.cookie)).data.days,{});
  assert.deepEqual(Object.keys(old.person).sort(),['id','kind','name','outfit']);
});

test('workout claims are atomic, self-only and spendable once per Pacific date across the DST change',async t=>{
  const {db,signup,call}=fixture(t);
  t.mock.timers.enable({apis:['Date'],now:Date.parse('2027-03-14T08:05:00Z')});
  const a=await signup('runner'), b=await signup('observer'), owner=a.data.account.id;
  const {buy,bank,credit}=wallet(db,call,a);
  const claim=(day,cookie=a.cookie)=>call('/calendar',{op:'workout',owner,day,amount:999999},cookie);
  const day='2027-03-14';
  assert.equal((await claim(day,'')).status,401);
  assert.equal((await claim(day,b.cookie)).status,403);
  assert.equal((await claim('2027-03-13')).status,409);
  assert.equal((await claim('2027-03-15')).status,409);
  const attempts=await Promise.all([claim(day),claim(day),claim(day)]);
  assert.deepEqual(attempts.map(x=>x.data.credited).sort(),[0,0,500]);
  assert.equal((await bank()).balance,500);
  assert.equal((await bank()).history[0].amount,500);
  assert.equal((await bank()).bankLast,null);
  assert.equal((await call('/study',undefined,b.cookie)).data.inbox.balance,0);
  assert.equal((await call('/study',undefined,a.cookie)).data.inbox.lastWorkout,day);
  const purchase=await buy({store:'aritzia',outfit:{trench:'camel'},expectedCents:26500});
  assert.equal(purchase.data.balanceCents,23500);
  credit();
  const ledger=await bank();
  assert.equal(ledger.balance,485);
  assert.equal(new Set(ledger.history.map(x=>x.id)).size,3);
  t.mock.timers.tick(23*3600000);
  assert.equal((await claim(day)).status,409);
  assert.equal((await claim('2027-03-15')).data.credited,500);
  assert.equal((await bank()).balance,985);
  const calendar=(await call('/calendar',{op:'month',month:'2027-03',owner},b.cookie)).data;
  assert.equal(calendar.days[day].filter(e=>e.type==='workout').length,1);
  assert.deepEqual(calendar.days['2027-03-15'],[{type:'workout'}]);
  assert.equal(JSON.stringify(calendar).includes('trench:'),false);
  assert.equal(calendar.balance,undefined);
});

test('older finished work appears under registration date and does not block the board',async t=>{
  const {db,signup,call}=fixture(t);
  const a=await signup('legacy_calendar'), owner=a.data.account.id;
  db.prepare("INSERT INTO tasks(id,owner,name,account_id,body,done,t) VALUES(?,?,?,?,?,1,?)")
    .run(crypto.randomUUID(),'acct:'+owner,'학생',owner,'이전 완료',Date.parse('2024-03-01T06:55:00Z'));
  const feb=(await call('/calendar',{op:'month',owner,month:'2024-02'},a.cookie)).data;
  assert.deepEqual(feb.days['2024-02-29'],[{type:'legacy',title:'이전 완료'}]);
  assert.equal((await call('/study',undefined,a.cookie)).data.tasks.length,0);
});

test('CoHo uses a single private controller, shared playhead and independent cafe seats',async t=>{
  const {db,call}=fixture(t);
  const host=crypto.randomUUID(), guest=crypto.randomUUID(), session=crypto.randomUUID();
  let seq=0;
  const visit=(id,values={})=>call('/sync',{id,name:'친구',kind:0,x:210,y:260,location:'coho',seat:40,activity:'study',seq:++seq,...values});
  const start={op:'start',video:'abc123XYZ_-',session,playing:false,live:false,position:20,rate:1};
  const stop={op:'stop',session};
  const update={op:'update',session,position:33,playing:true,rate:1.5};
  assert.equal((await visit(host,{screen:{...start,video:'https://test.invalid'}})).status,400);
  assert.equal((await visit(host,{screen:{...start,position:-1}})).status,400);
  assert.equal((await visit(host,{location:'coupa',activity:'',screen:start})).status,400);
  const first=(await visit(host,{screen:start})).data;
  assert.equal(first.screen.mine,1);
  assert.equal(first.g[0].activity,'study');
  const peer=(await visit(guest,{screen:{...start,session:crypto.randomUUID()}})).data;
  assert.equal(peer.g.find(p=>p.self).seat,null);
  assert.equal(peer.g.find(p=>p.self).activity,'');
  assert.equal(peer.screen.session,session);
  assert.equal(peer.screen.mine,0);
  assert.equal(JSON.stringify(peer).includes(host),false);
  assert.equal((await visit(guest,{screen:update})).data.screen.playing,0);
  assert.equal((await visit(guest,{screen:stop})).data.screen.session,session);
  const playing=(await visit(host,{screen:update})).data.screen;
  const joined=(await visit(guest,{seat:41})).data.screen;
  assert.deepEqual(joined,{...playing,mine:0});
  assert.equal(joined.rate,1.5); assert.equal(joined.playing,1);
  assert.equal((await visit(host,{seq:1,screen:stop})).data.screen.playing,1);
  await visit(host,{screen:{...update,playing:false,position:59}});
  const paused=(await visit(guest)).data.screen;
  assert.equal(paused.position,59); assert.equal(paused.playing,0);
  assert.equal((await visit(host,{location:'main',seat:-1,activity:''})).data.screen,undefined);
  assert.equal((await visit(guest)).data.screen,null);
  assert.equal((await visit(guest,{screen:{...start,live:true}})).data.screen.live,1);
  await visit(guest,{leave:true});
  assert.equal((await visit(host)).data.screen,null);
  await visit(host,{screen:start});
  db.prepare('UPDATE guests SET t=t-19000 WHERE id=?').run('pub:'+host);
  assert.equal((await visit(guest,{screen:start})).data.screen.mine,1);
  assert.equal((await visit(guest,{screen:stop})).data.screen,null);
});

test('each of the six CoHo items requires its own paid receipt and can accompany study',async t=>{
  const {db,call,signup}=fixture(t);
  const user=await signup('shop_coho');
  const {buy,credit,bank}=wallet(db,call,user);
  credit();
  const person={id:crypto.randomUUID(),name:'a',kind:1,x:320,y:270,seat:43,location:'coho',activity:'study'};
  const sync=async fields=>(await call('/sync',{...person,...fields},user.cookie)).data.g.find(p=>p.self);
  const menu={sandwich:1200,cocoa:325,risotto:1250,coffee:250,lassi:600,ube:350};
  for(const [item,expectedCents] of Object.entries(menu)){
    const order=await buy({store:'coho',item,expectedCents});
    assert.equal(order.status,200);
    assert.equal((await sync({cafeItem:item})).cafeItem,'');
    const purchased=await sync({cafeItem:item,cafeReceipt:order.data.receipt});
    assert.equal(purchased.cafeItem,item);assert.equal(purchased.activity,'study');
  }
  assert.equal((await bank()).balance,210.25);
});

test('CoHo has one four-top, five bar stools and three sofa seats, with exclusive occupancy',async t=>{
  const {call}=fixture(t);
  const clients=Array.from({length:13},()=>crypto.randomUUID());
  const sit=async (user,seat,activity='sit',location='coho')=>{
    const {data,status}=await call('/sync',{id:clients[user],name:'친구'+user,kind:0,x:300,y:250,seat,location,activity});
    assert.equal(status,200);
    return {self:data.g.find(p=>p.self),peers:data.g.filter(p=>!p.self)};
  };
  for (let i=0;i<12;i++){
    const activity=i>=4&&i<9?'study':i<4?'meetingCasual':'sit';
    const {self}=await sit(i,40+i,activity);
    assert.equal(self.seat,i+40);
    assert.equal(self.activity,activity);
  }
  for(const seat of [39,40,43,48,51,52]){
    const {self,peers}=await sit(12,seat,'study');
    assert.equal(self.seat,null);
    assert.equal(self.activity,'');
    assert.equal(peers.length,12);
    assert.equal(new Set(peers.map(p=>p.seat)).size,12);
  }
  await sit(11,-1,'','main');
  assert.equal((await sit(12,51)).self.seat,51);
  assert.equal((await sit(11,38,'sit','starbucks')).self.seat,null);
  assert.equal((await sit(11,28,'sit','coupa')).self.seat,null);
});

test('Starbucks reserves two two-tops and two four-tops without taking seats from CoHo',async t=>{
  const {call}=fixture(t);
  const ids=Array.from({length:14},()=>crypto.randomUUID());
  const visit=async (i,seat,location='starbucks',activity='study')=>{
    const {status,data}=await call('/sync',{id:ids[i],name:'손님'+i,kind:0,x:280,y:250,seat,location,activity});
    assert.equal(status,200);
    return data.g;
  };
  const seats=[30,31,32,33,34,35,52,53,36,37,54,55];
  await visit(12,51,'coho');
  for(const [i,id] of seats.entries()){
    const guest=(await visit(i,id)).find(p=>p.self);
    assert.equal(guest.seat,id);
    assert.equal(guest.activity,'study');
  }
  for(const id of [34,52,55,40,51,56]){
    const guests=await visit(13,id);
    const self=guests.find(p=>p.self);
    assert.equal(self.seat,null);
    assert.equal(self.activity,'');
    assert.equal(guests.filter(p=>!p.self && p.location==='starbucks' && p.activity==='study').length,12);
    assert.equal(guests.find(p=>p.location==='coho').seat,51);
  }
  await visit(6,-1,'main','');
  assert.equal((await visit(13,52,'coho')).find(p=>p.self).seat,null);
  assert.equal((await visit(13,52,'starbucks','meetingCasual')).find(p=>p.self).seat,52);
});

test('Studio belongs to the account, supports offline visits, validates furniture and handles conflicting saves', async t => {
  const {call,signup} = fixture(t);
  const one=await signup('first_room'), two=await signup('second_room');
  const id=one.data.account.id, other=two.data.account.id;
  const visit={op:'visit',id};
  assert.equal((await call('/studio',visit)).status,401);
  const first=(await call('/studio',visit,two.cookie)).data;
  assert.equal(first.version,0);
  const directory=(await call('/studio',{op:'list'},two.cookie)).data.rooms;
  assert.deepEqual(directory.map(a=>a.id),[other,id]);
  assert.ok(directory.every(r=>!r.closet && !r.password_hash && !r.studio_layout));
  const layout={...first.layout,bed:[540,172]}, save={op:'save',id,version:0,layout};
  assert.equal((await call('/studio',save,two.cookie)).status,403);
  for(const bed of [null,[0,0],[540.1,172],layout.sofa,[350,180],[544,321],[544,160,3]]) {
    assert.equal((await call('/studio',{...save,layout:{...layout,bed}},one.cookie)).status,400);
  }
  assert.equal((await call('/studio',save,one.cookie)).data.version,1);
  assert.equal((await call('/studio',save,one.cookie)).status,409);
  await call('/auth/logout',{},one.cookie);
  assert.deepEqual((await call('/studio',visit,two.cookie)).data.layout,layout);
  assert.deepEqual((await call('/studio',{...visit,id:other},two.cookie)).data.layout,first.layout);
  const login=await call('/auth/login',{username:'first_room',password:'a test passphrase 123'});
  assert.deepEqual((await call('/studio',visit,login.cookie)).data.layout,layout);
});
test('Studio visits separate presence, chat and seats by room and clear the room on campus travel', async t => {
  const {call,signup} = fixture(t);
  const a=await signup('room_a'), b=await signup('room_b');
  const id=a.data.account.id, other=b.data.account.id;
  const p={id:crypto.randomUUID(),name:'Owner',location:'studio',studio_id:id,x:536,y:144,seat:-1,activity:'sleep',kind:1};
  const q={...p,id:crypto.randomUUID(),name:'Visitor',studio_id:other};
  assert.equal((await call('/sync',p)).status,401);
  assert.equal((await call('/sync',{...p,studio_id:crypto.randomUUID()},a.cookie)).status,400);
  await call('/sync',{...p,msg:'안녕'},a.cookie);
  const apart=(await call('/sync',q,b.cookie)).data;
  assert.equal(apart.c.length,0);
  assert.equal(apart.g.filter(r=>r.activity==='sleep').length,2);
  const together=(await call('/sync',{...q,studio_id:id},b.cookie)).data;
  assert.equal(together.g.filter(r=>r.studio_id===id).length,2);
  assert.equal(together.g.find(r=>r.self).activity,'');
  assert.equal(together.studio.id,id);
  assert.equal(together.c[0].msg,'안녕');
  const back=(await call('/sync',{...q,location:'main',activity:''},b.cookie)).data;
  assert.equal(back.g.find(r=>r.self).studio_id,null);
  assert.equal(back.c.length,0);
});

test('Studio turns preserve old layouts and validate oriented bounds, collisions and saved positions', async t => {
  const {call,signup}=fixture(t), user=await signup('turn_room'), id=user.data.account.id;
  const plan=globalThis.studioPlan, original=plan.initial;
  assert.ok(plan.valid(original));
  for (const key of plan.items) {
    let layout=original;
    for(const angle of [90,180,270,0]){
      layout=plan.turn(layout,key,90);
      assert.ok(plan.valid(layout));
      assert.equal(layout[key][2]??0,angle);
      const a=plan.rect(layout,key),[w,h]=plan.size(key);
      assert.equal(a.r-a.l,angle%180?h:w);
      for(const [x,y] of plan.spots(layout,key))assert.ok(x>a.l && x<a.r && y>a.t && y<a.b);
      for(const other of plan.items.filter(item=>item!==key))assert.deepEqual(layout[other],original[other]);
    }
  }
  const save=layout=>call('/studio',{op:'save',id,version:0,layout},user.cookie);
  for(const bed of [[536,164,90],[380,224,270],[536,164,360],[536,164,-90],[536,164,"90"],[536,164,null]]){
    assert.equal((await save({...original,bed})).status,400);
  }
  let layout=original;
  for(const key of plan.items)layout=plan.turn(layout,key,-90);
  assert.equal((await save(layout)).status,200);
  assert.deepEqual((await call('/studio',{op:'visit',id},user.cookie)).data.layout,layout);
  const [[x,y],[x2,y2]]=plan.spots(layout,'sofa');
  assert.equal(x,x2);assert.notEqual(y,y2);
  const person={name:'guest',kind:0,seat:-1,location:'studio',studio_id:id,activity:'sit',x,y};
  const sit=(py)=>call('/sync',{...person,id:crypto.randomUUID(),y:py},user.cookie);
  await sit(y);await sit(y2);
  const {g}=(await sit(y)).data;
  assert.equal(g.filter(p=>p.activity==='sit').length,2);
  assert.equal(g.find(p=>p.self).activity,'');
});

test('Studio outfits can mix owned purchases without charging again or changing another account',async t=>{
  const {db,call,signup}=fixture(t),user=await signup('closet_owner'),guest=await signup('closet_guest');
  const {buy,bank,credit}=wallet(db,call,user);
  credit();
  await buy({store:'alo',outfit:{cap:'black'},expectedCents:6800});
  await buy({store:'aritzia',outfit:{hoodie:'navy'},expectedCents:8500});
  const before=await bank(),owner=user.data.account.id;
  const wear=(outfit,cookie=user.cookie)=>call('/auth/profile',{owner,name:'코디',kind:3,outfit},cookie);
  const combo={cap:'black',hoodie:'navy'};
  assert.equal((await wear(combo,guest.cookie)).status,409);
  assert.equal((await wear({cap:'pink'})).status,403);
  assert.deepEqual((await wear(combo)).data.account.outfit,combo);
  assert.deepEqual((await wear({})).data.account.outfit,{});
  assert.deepEqual((await wear(combo)).data.account.outfit,combo);
  assert.deepEqual((await call('/auth/me',undefined,guest.cookie)).data.account.outfit,{});
  assert.deepEqual((await call('/study',undefined,user.cookie)).data.owned,['cap:black','hoodie:navy']);
  assert.deepEqual((await bank()).history,before.history);
});

test('IKEA US article ids, prices, slots and floor footprints are consistent', () => {
  const {all,byId}=ikeaCatalog,plan=studioPlan;
  assert.equal(all.length,270);
  assert.equal(Object.keys(byId).length,330);
  for(const p of Object.values(byId)){
    assert.match(p.url,/^https:\/\/www\.ikea\.com\/us\/en\/p\/[a-z0-9-]+\d{8}\/$/);
    assert.ok(Number.isInteger(p.cents)&&p.cents>0);
    const next=plan.arrange(plan.initial,p.id);
    assert.ok(plan.valid(next),p.name);
    assert.deepEqual(plan.goods(next),[p.id]);
    assert.deepEqual(plan.goods(plan.stow(next,plan.placements(next)[0].key)),[]);
  }
  const shark=all[71].id;
  assert.equal(plan.valid({...plan.initial,fittings:{d1:shark,s0:shark}}),false);
  assert.equal(plan.valid({...plan.initial,fittings:{bed:shark}}),false);
  assert.equal(plan.valid({...plan.initial,[shark]:[320,152]}),false);
  assert.equal(plan.valid({...plan.initial,[all[20].id]:plan.initial.desk}),false);
  assert.equal(plan.valid({...plan.initial,fittings:{s6:shark}}),false);
});
test('IKEA debits game cents once, verifies ownership and shares only the saved room', async t=>{
  const {db,signup,call}=fixture(t),owner=await signup('ikea_home'),visitor=await signup('ikea_guest');
  const id=owner.data.account.id,{bank,credit}=wallet(db,call,owner),{all}=ikeaCatalog;
  const act=(data,user=owner)=>call('/studio',{id,roomFormat:3,...data},user.cookie);
  const buy=(p,more={})=>act({op:'buy',item:p.id,requestId:crypto.randomUUID(),expectedCents:p.cents,...more});
  const shark=all[71],desk=all[13];
  assert.equal(shark.cents,2999);assert.equal(desk.cents,8999);
  assert.equal((await buy(shark)).status,409);
  credit();
  assert.equal((await buy(shark,{expectedCents:1})).status,409);
  assert.equal((await buy(shark,{item:'not-real'})).status,400);
  assert.equal((await act({op:'inventory'},visitor)).status,409);
  let layout=studioPlan.arrange(studioPlan.initial,shark.id);
  const save=()=>act({op:'save',layout,version:0});
  assert.equal((await save()).status,403);
  const requestId=crypto.randomUUID();
  const bills=await Promise.all([buy(shark,{requestId}),buy(shark,{requestId})]);
  assert.equal(bills[0].data.charged+bills[1].data.charged,2999);
  assert.equal((await buy(shark,{requestId})).data.charged,0);
  assert.equal((await bank()).balance,220.01);
  assert.equal((await buy(all[20])).status,409);
  credit();
  const goods=[desk,all[0],all[55],all[20],all[69]];
  for(const p of goods){
    assert.equal((await buy(p)).data.charged,p.cents);
    layout=studioPlan.arrange(layout,p.id);
  }
  assert.equal((await act({op:'inventory'})).data.owned.length,6);
  assert.equal((await save()).status,200);
  assert.deepEqual((await act({op:'visit'},visitor)).data.layout,layout);
  const guest={id:crypto.randomUUID(),name:'guest',kind:0,location:'ikea',seat:-1,x:320,y:256};
  assert.equal((await call('/sync',guest,visitor.cookie)).data.g.find(p=>p.self).location,'ikea');
  const sync=await call('/sync',{...guest,location:'studio',studio_id:id,roomFormat:3},visitor.cookie);
  assert.deepEqual(sync.data.studio.layout,layout);
  assert.equal((await bank()).balance,(47001-goods.reduce((a,p)=>a+p.cents,0))/100);
});

test('Studio keeps existing ornaments, follows rotations and detaches items with a stored table', ()=>{
  const plan=studioPlan,{all}=ikeaCatalog,shark=all[71].id,plush=all[72].id,table=all[120].id;
  const legacy={...plan.initial,fittings:{d0:shark,s4:plush}};
  let room=plan.upgrade(legacy);
  assert.ok(plan.valid(room));
  assert.equal(plan.point(room,room.decor[plush]).parent,'shelf2');
  const initial=plan.point(room,room.decor[shark]);
  for(let i=0;i<4;i++){
    room=plan.turn(room,"desk",90);
    const spot=plan.point(room,room.decor[shark]);
    assert.equal(plan.nearest(room,spot.x,spot.y)[0],"desk");
  }
  assert.deepEqual(plan.point(room,room.decor[shark]),initial);
  room=plan.arrange(room,table);
  room=plan.arrange(room,table);
  assert.ok(plan.valid(room));
  const copy=table+"~2",pose=[copy,65,30];
  room.decor[shark]=pose;
  assert.ok(plan.valid(room));
  assert.equal(plan.point(room,pose).parent,copy);
  for(const invalid of [[copy,101,0],[copy,-1,-101],[copy,22.1,0],['fake',0,0],[shark,0,0],[null,1,1]]){
    assert.equal(plan.valid({...room,decor:{[shark]:invalid}}),false);
  }
  assert.ok(!plan.valid({...room,decor:{[shark]:pose,[plush]:pose}}));
  const next=plan.stow(room,copy);
  assert.ok(plan.valid(next));
  assert.deepEqual(plan.goods(next).sort(),[table,plush].sort());
});
test('additional copies cost the full amount and cannot exceed paid quantities',async t=>{
  const {db,signup,call}=fixture(t),owner=await signup('copy_buyer'),id=owner.data.account.id;
  const {credit,bank}=wallet(db,call,owner);
  const act=data=>call('/studio',{roomFormat:3,id,...data},owner.cookie);
  const buy=p=>act({op:'buy',item:p.id,requestId:crypto.randomUUID(),expectedCents:p.cents});
  const {all}=ikeaCatalog,plan=studioPlan;
  credit();
  let layout=plan.initial,cents=25000,version=0;
  for(const product of [all[71],all[101],all[120]]){
    for(let count=1;count<=2;count++){
      layout=plan.arrange(layout,product.id);
      assert.equal((await act({op:'save',layout,version})).status,403);
      const order=await buy(product);
      cents-=product.cents;
      assert.equal(order.data.counts[product.id],count);
      assert.equal(order.data.balance,cents);
      assert.equal((await act({op:'save',layout,version})).status,200);
      version++;
    }
  }
  assert.equal((await buy(all[101])).data.counts[all[101].id],3);
  cents-=all[101].cents;
  assert.equal((await buy(all[101])).status,409);
  assert.equal((await bank()).balance,cents/100);
  assert.deepEqual((await act({op:'visit'})).data.layout,layout);
  const old=await call('/studio',{op:'visit',id},owner.cookie);
  assert.equal(old.data.layout.decor,undefined);
  assert.equal((await call('/studio',{id,op:'save',layout:old.data.layout,version},owner.cookie)).status,409);
});

test('20 new designs in each department, paid rug shapes and movable starter furniture',()=>{
  const plan=studioPlan,{all,byId}=ikeaCatalog;
  for(const mode of ['sofa','bed','desk','rug','mirror','art']){
    const range=all.slice(150).filter(p=>p.mode===mode);
    assert.equal(range.length,20);
    assert.equal(new Set(range.map(p=>p.style)).size,20);
    for(const p of range)assert.equal(p.id,'i'+p.url.slice(-9,-1));
  }
  let room=plan.upgrade(plan.initial);
  for(const key of Object.keys(plan.basics)){
    assert.equal(plan.isDefault(room,key),true);
    room=plan.stow(room,key);
    assert.ok(plan.valid(room));
    assert.equal(plan.isDefault(room,key),false);
  }
  assert.deepEqual(plan.keys(room),[]);
  assert.equal(plan.occupiedKey(room,'sit',520,270),undefined);
  for(const key of Object.keys(plan.basics)){
    room=plan.putDefault(room,key);
    assert.ok(plan.valid(room));
  }
  const old=all[95].id;
  const upgraded=plan.upgrade({...plan.initial,fittings:{rug:old}});
  assert.ok(plan.valid(upgraded));
  assert.deepEqual(plan.goods(upgraded),[old]);
  assert.ok(!upgraded.layers.mat);
  for(const p of all.filter(p=>p.mode==='rug')){
    for(const k of [p.id,p.id+'-o',p.id+'-h']){
      assert.equal(byId[k].cents,p.cents);
      let layout=plan.arrange(room,k);
      layout=plan.slide(layout,k,135,200);
      for(let step=0;step<4;step++){
        layout=plan.turn(layout,k,90);
        assert.ok(plan.valid(layout));
        assert.deepEqual(plan.goods(layout),[k]);
      }
    }
  }
  const frame=all[250].id,mirror=all[230].id;
  const wall=plan.arrange(plan.arrange(room,frame),mirror);
  assert.ok(plan.valid(wall));
  for(const pose of [[345,54,0],[423,54,0],[400,203,0],[550,58,90],null,wall.layers[mirror]]){
    assert.equal(plan.valid({...wall,layers:{...wall.layers,[frame]:pose}}),false);
  }
  for(const p of all.filter(p=>['chair','table'].includes(p.kind))){
    let layout=plan.arrange(room,p.id);
    for(let step=1;step<=4;step++){
      layout=plan.turn(layout,p.id,90);
      assert.ok(plan.valid(layout),p.name);
      assert.equal(layout[p.id][2]||0,90*step%360);
      if(p.kind==='chair')assert.equal(plan.occupiedKey(layout,'sit',...plan.spots(layout,p.id)[0]),p.id);
    }
  }
});

test('a different rug cut needs its own receipt; visitors share chairs but cannot occupy the same one',async t=>{
  const {db,signup,call}=fixture(t),owner=await signup('studio_host'),visitor=await signup('studio_friend');
  const id=owner.data.account.id,{bank,credit}=wallet(db,call,owner);
  const {all,byId}=ikeaCatalog,plan=studioPlan,chair=all[101].id,rug=all[212].id;
  const act=data=>call('/studio',{roomFormat:3,id,...data},owner.cookie);
  const buy=item=>act({op:'buy',item,expectedCents:byId[item].cents,requestId:crypto.randomUUID()});
  credit();credit();
  let room=plan.upgrade(plan.initial),cents=50000;
  for(const key of [rug,rug+'-o',rug+'-h',chair,chair,all[230].id,all[254].id]){
    room=plan.arrange(room,key);
    assert.equal((await act({op:'save',layout:room,version:0})).status,403);
    const bill=await buy(key);
    assert.equal(bill.data.charged,byId[key].cents);
    cents-=bill.data.charged;
  }
  assert.equal((await bank()).balance,cents/100);
  room=plan.turn(room,chair,90);
  assert.equal((await act({op:'save',layout:room,version:0})).status,200);
  const legacy=await call('/studio',{op:'visit',id,roomFormat:2},owner.cookie);
  assert.equal(legacy.data.layout.layers,undefined);
  assert.equal((await act({op:'save',roomFormat:2,layout:legacy.data.layout,version:1})).status,409);
  const seat=(who,uuid,key)=>{
    const [[x,y]]=plan.spots(room,key);
    return call('/sync',{roomFormat:3,id:uuid,studio_id:id,name:'player',kind:0,x,y,location:'studio',activity:'sit',seat:-1},who.cookie);
  };
  const a=crypto.randomUUID(),b=crypto.randomUUID();
  assert.equal((await seat(owner,a,chair)).data.g.find(p=>p.self).activity,'sit');
  assert.equal((await seat(visitor,b,chair)).data.g.find(p=>p.self).activity,'');
  const together=await seat(visitor,b,chair+'~2');
  assert.equal(together.data.g.filter(p=>p.activity==='sit').length,2);
  assert.deepEqual(together.data.studio.layout,room);
  assert.equal((await act({op:'save',layout:plan.stow(room,chair),version:1})).status,200);
  assert.equal((await seat(owner,a,chair)).data.g.find(p=>p.self).activity,'');
});

test('Blue Bottle and CoHo run independent screens, release on travel, and enforce local controls',async t=>{
  const {call}=fixture(t);
  const ids=Array.from({length:4},()=>crypto.randomUUID());
  let seq=0;
  const sync=async (n,location,screen)=> {
    const r=await call('/sync',{id:ids[n],seq:++seq,location,name:'reader'+n,kind:1,x:336,y:200,seat:-1,activity:'',screen});
    assert.equal(r.status,200);
    return r.data.screen;
  };
  const start={op:'start',video:'blueStudy01',live:false,session:crypto.randomUUID(),playing:false,position:8,rate:1};
  const other={...start,session:crypto.randomUUID(),video:'cohoStudy02',live:true};
  const blue='bluebottle';
  assert.equal((await sync(0,blue,start)).mine,1);
  assert.equal((await sync(1,'coho',other)).mine,1);
  assert.equal((await sync(2,blue,other)).session,start.session);
  assert.equal((await sync(3,'coho')).session,other.session);
  const play={...start,op:'update',position:24.7,rate:1.25,playing:true};
  assert.equal((await sync(2,blue,play)).playing,0);
  assert.equal((await sync(0,blue,play)).playing,1);
  const view=await sync(2,blue);
  assert.equal(view.video,start.video);
  assert.equal(view.position,24.7);assert.equal(view.rate,1.25);assert.equal(view.mine,0);
  assert.equal((await sync(3,'coho')).playing,0);
  await sync(0,blue,{...play,playing:false,position:52});
  assert.equal((await sync(2,blue)).position,52);
  assert.equal((await sync(0,'coho')).video,other.video);
  assert.equal(await sync(2,blue),null);
  assert.equal((await sync(2,blue,other)).live,1);
  await sync(1,'coho',{op:'stop',session:other.session});
  assert.equal(await sync(3,'coho'),null);
  assert.equal((await sync(2,blue)).mine,1);
});

test('Blue Bottle has twelve reservable study spots and charges only verified café orders',async t=>{
  const {db,call,signup}=fixture(t),user=await signup('blue_guest');
  const {bank,buy,credit}=wallet(db,call,user);
  const guests=Array.from({length:13},()=>crypto.randomUUID());
  const visit=async (n,seat,fields={})=>{
    const r=await call('/sync',{id:guests[n],name:'guest',kind:1,x:400,y:157,seat,location:'bluebottle',activity:'study',...fields},user.cookie);
    assert.equal(r.status,200);
    return r.data.g.find(p=>p.self);
  };
  for(let n=0;n<12;n++)assert.equal((await visit(n,56+n)).seat,n+56);
  for(const seat of [55,56,60,67,68])assert.equal((await visit(12,seat)).activity,'');
  assert.equal((await visit(12,56,{location:'coho'})).seat,null);
  credit();
  let balance=25000;
  for(const [item,expectedCents] of Object.entries({nola:750,latte:800,pourOver:650,icedMatcha:650,wafel:650,stickyBun:750})){
    const order=await buy({store:'bluebottle',item,expectedCents});
    assert.equal(order.status,200);
    assert.equal((await visit(1,57,{cafeItem:item})).cafeItem,'');
    const paid=await visit(1,57,{cafeItem:item,cafeReceipt:order.data.receipt});
    assert.equal(paid.cafeItem,item);
    assert.equal(paid.activity,'study');
    balance-=expectedCents;
  }
  assert.equal((await bank()).balance,balance/100);
});

test("Ralph's club: mutual invitations, one bill on acceptance, live chess and room boundaries",async t=>{
  const {db,call,signup}=fixture(t),user=await signup('ralph_host');
  const {credit,bank,buy}=wallet(db,call,user);
  const ids=Array.from({length:3},()=>crypto.randomUUID());
  let seq=0;
  async function visit(n,ralph,more={}){
    const res=await call('/sync',{id:ids[n],name:'user'+n,kind:n,x:210,y:247,location:'ralph',
      seat:-1,activity:'',seq:++seq,ralph,...more},n===0?user.cookie:'');
    assert.equal(res.status,200);return res.data;
  }
  const sync=async(...args)=>(await visit(...args)).ralph;
  for(let i=0;i<3;i++)await visit(i);
  const invite=(kind,cents=0)=>({op:'invite',kind,cents,rid:crypto.randomUUID(),peer:ids[1].slice(0,10)});
  const reply=(i,op='accept')=>({op,rid:i.rid});
  assert.ok((await sync(0,invite('tea',4800))).error);
  credit();
  assert.ok((await sync(0,invite('tea',1))).error);
  assert.equal((await visit(2,undefined,{activity:'tea'})).g.find(p=>p.self).activity,'');
  const flowers=invite('flowers',1500);
  assert.equal((await sync(0,flowers)).state,'waiting');
  assert.equal((await sync(1,reply(flowers,'close'))).state,'declined');
  assert.equal((await bank()).balance,250);
  for(const cmd of [invite('tea',4800),invite('flowers',1500),invite('film')]){
    assert.equal((await sync(0,cmd)).state,'waiting');
    assert.equal((await sync(2,reply(cmd))).rid,undefined);
    assert.equal((await sync(0)).state,'waiting');
    assert.equal((await sync(1,reply(cmd))).state,'active');
    assert.equal((await sync(1,reply(cmd))).state,'active');
    assert.equal((await sync(0)).rid,cmd.rid);
    const guest=await visit(1,undefined,{activity:cmd.kind});
    assert.equal(guest.g.find(p=>p.self).activity,cmd.kind);
    await sync(0,reply(cmd,'close'));
  }
  assert.equal((await bank()).balance,187);
  const chess=invite('chess');
  await sync(0,chess);
  const initial=await sync(1,reply(chess));
  assert.equal(initial.board.legal.length,20);
  const move=(n,ply,move)=>sync(n,{...reply(chess,'move'),move,ply});
  assert.ok((await move(1,0,'e2e4')).error);
  assert.ok((await move(0,0,'e2e5')).error);
  assert.equal((await move(2,0,'f2f3')).board,undefined);
  assert.equal((await move(0,0,'f2f3')).board.history.length,1);
  assert.equal((await move(0,0,'f2f3')).board.history.length,1);
  await move(1,1,'e7e5');await move(0,2,'g2g4');
  assert.match((await move(1,3,'d8h4')).board.result,/체크메이트/);
  await visit(1,undefined,{location:'main'});
  await visit(1);
  assert.equal((await sync(0)).state,'closed');
  const order=await buy({store:'ralph',item:'roast',expectedCents:500});
  assert.equal(order.status,200);
  const seat=(await visit(0,undefined,{seat:68,activity:'hearth',cafeItem:'roast',cafeReceipt:order.data.receipt})).g.find(p=>p.self);
  assert.equal(seat.activity,'hearth');assert.equal(seat.cafeItem,'roast');
  assert.equal((await bank()).balance,182);
  const other=await visit(2,undefined,{seat:68,activity:'novel'});
  assert.equal(other.g.find(p=>p.self).seat,null);
  assert.equal((await visit(2,undefined,{activity:'paper'})).g.find(p=>p.self).activity,'paper');
});

test('Paw House: 50 breeds, account billing, a single visible follower and independent home pets',async t=>{
  const {db,call,signup}=fixture(t),a=await signup('paw_one'),b=await signup('paw_two');
  const {credit,bank}=wallet(db,call,a);
  const owner=a.data.account.id,friend=b.data.account.id;
  const pet=(op,data={},user=a)=>call('/pets',{op,owner,...data},user.cookie);
  const buy=(breed,nickname)=>({breed,nickname,requestId:crypto.randomUUID(),cents:25000});
  const cat=buy('ragdoll','밀키'),dog=buy('corgi','초코');
  assert.equal(Object.keys(petBreeds.byId).length,50);
  assert.equal(petBreeds.all.filter(p=>p.cat).length,25);
  assert.equal((await call('/pets',{op:'list'})).status,401);
  assert.equal((await pet('adopt',cat)).status,409);
  credit();credit();
  assert.equal((await pet('adopt',{...cat,cents:0})).status,400);
  assert.equal((await pet('adopt',buy('other','몰라'))).status,400);
  assert.equal((await pet('adopt',cat,b)).status,409);
  assert.equal((await pet('adopt',cat)).data.charged,25000);
  assert.equal((await pet('adopt',cat)).data.charged,0);
  assert.equal((await pet('adopt',buy('ragdoll','또'))).status,409);
  assert.equal((await bank()).balance,250);
  assert.equal((await pet('adopt',dog)).data.balance,0);
  assert.equal((await pet('mode',{breed:'husky',mode:'follow'})).status,403);
  assert.equal((await pet('mode',{breed:'corgi',mode:'follow',owner:friend},b)).status,403);
  const follow=breed=>pet('mode',{breed,mode:'follow'});
  await follow('ragdoll');await follow('corgi');
  const list=(await pet('rename',{breed:'corgi',nickname:'초코칩'})).data.pets;
  assert.equal(list.filter(p=>p.mode==='follow').length,1);
  assert.equal(list.find(p=>p.breed==='ragdoll').mode,'home');
  const ids=[crypto.randomUUID(),crypto.randomUUID()];
  const visit=async(n,location,studio_id)=>{const r=await call('/sync',{id:ids[n],name:'visitor',kind:2,location,studio_id,x:244,y:221,activity:'',seat:-1,roomFormat:4,follower:'shiba'},[a,b][n].cookie);
    assert.equal(r.status,200);return r.data;};
  await visit(0,'petshop');
  const self=(await visit(1,'petshop')).g.find(p=>!p.self);
  assert.equal(self.follower,'corgi');assert.equal(self.petName,'초코칩');
  assert.equal((await visit(1,'studio',friend)).homePets.length,0);
  assert.deepEqual((await visit(1,'studio',owner)).homePets,[{breed:'ragdoll',nickname:'밀키'}]);
  await pet('mode',{breed:'corgi',mode:'home'});
  assert.equal((await visit(0,'main')).g.find(p=>p.self).follower,null);
  assert.equal((await visit(1,'studio',owner)).homePets.length,2);
  await pet('mode',{breed:'corgi',mode:'rest'});
  assert.equal((await visit(1,'studio',owner)).homePets.length,1);
  assert.equal((await bank()).balance,0);
});

test('Ralph’s: only an accepted and paid gift enters the recipient’s Studio, once per bouquet',async t=>{
  const {db,call,signup}=fixture(t),a=await signup('rose_host'),b=await signup('rose_friend');
  const {credit,bank}=wallet(db,call,a);credit();
  const ids=[crypto.randomUUID(),crypto.randomUUID()];
  let seq=0;
  async function visit(n,ralph,guest=false){
    const res=await call('/sync',{id:ids[n],seq:++seq,name:'rose'+n,kind:n,x:200,y:210,location:'ralph',
      seat:-1,activity:'',ralph,claimGifts:!guest},guest?'':[a,b][n].cookie);
    assert.equal(res.status,200);return res.data.ralph;
  }
  const inventory=async(user=b)=>(await call('/studio',{op:'inventory',roomFormat:4,id:user.data.account.id},user.cookie)).data.counts;
  const owner=b.data.account.id;
  const save=(layout,version=0)=>call('/studio',{id:owner,op:'save',layout,version,roomFormat:4},b.cookie);
  const layout=studioPlan.arrange(studioPlan.initial,'bouquet');
  assert.equal(layout.decor.bouquet[0],'desk');
  assert.equal((await save(layout)).status,403);
  await visit(0);await visit(1);
  async function give(op,guest=false){
    const rid=crypto.randomUUID();
    await visit(0,{op:'invite',kind:'flowers',cents:1500,rid,peer:ids[1].slice(0,10)});
    await visit(1,{op,rid},guest);await visit(1,{op,rid},guest);
    await visit(0,{op:'close',rid});
  }
  await give('close');
  assert.equal((await inventory()).bouquet,undefined);
  await give('accept');
  assert.equal((await inventory()).bouquet,1);
  assert.equal((await inventory(a)).bouquet,undefined);
  assert.equal((await save(studioPlan.arrange(layout,'bouquet'))).status,403);
  assert.equal((await save(layout)).status,200);
  const seen=async()=>(await call('/studio',{op:'visit',id:owner,roomFormat:4},a.cookie)).data.layout;
  assert.deepEqual((await seen()).decor,layout.decor);
  const sofa={...layout,decor:{bouquet:['sofa',50,0]}};
  assert.equal((await save(sofa,1)).status,200);
  assert.deepEqual((await seen()).decor,sofa.decor);
  await visit(1,undefined,true);await give('accept',true);
  assert.equal((await inventory()).bouquet,1);
  await visit(1);await visit(1);
  assert.equal((await inventory()).bouquet,2);
  db.exec('DELETE FROM ralph_pairs');
  assert.equal((await inventory()).bouquet,2);
  assert.equal((await bank()).balance,220);
});

test('Pet supplies: correct species, pack sizes, one debit per order, repeatable play and shared servings',async t=>{
  const {db,call,signup}=fixture(t),user=await signup("care_home"),friend=await signup("care_friend");
  const owner=user.data.account.id,ids=[crypto.randomUUID(),crypto.randomUUID()];
  const {bank,credit}=wallet(db,call,user);
  const pets=(op,data={},u=user)=>call('/pets',{owner,op,requestId:crypto.randomUUID(),...data},u.cookie);
  const buy=(item,cents,more={})=>pets("supply",{item,cents,...more});
  const use=(breed,action,more={})=>pets('care',{breed,action,...more});
  const reset=()=>db.prepare('UPDATE pet_actions SET started=started-6000 WHERE owner=?').run(owner);
  async function sync(n,room){
    const res=await call('/sync',{id:ids[n],name:'player'+n,kind:n,x:310,y:200,location:room?'studio':'main',
      studio_id:room,roomFormat:4,seat:-1,activity:'',petCare:true},n?friend.cookie:user.cookie);
    assert.equal(res.status,200);return res.data.petActions;
  }
  assert.equal((await buy('salmon',1500)).status,409);
  for(let i=0;i<4;i++)credit();
  for(const breed of ['corgi','ragdoll','kshort'])
    assert.equal((await pets('adopt',{breed,nickname:'pet',cents:25000})).status,200);
  assert.equal((await buy('salmon',1)).status,409);
  assert.equal((await buy('unknown',100)).status,400);
  assert.equal((await pets('supply',{item:'salmon',cents:1500},friend)).status,409);
  assert.equal((await use('husky','pet')).status,403);
  assert.equal((await use('corgi','feed')).status,409);
  const receipt={requestId:crypto.randomUUID()};
  assert.equal((await buy('salmon',1500,receipt)).data.charged,1500);
  assert.equal((await buy('salmon',1500,receipt)).data.charged,0);
  assert.equal((await use('corgi','feed',{item:'salmon'})).status,409);
  const first={requestId:crypto.randomUUID()};
  assert.equal((await use('ragdoll','feed',first)).data.bag.salmon,4);
  assert.equal((await use('ragdoll','feed',first)).data.bag.salmon,4);
  assert.equal((await sync(1,owner))[0].action,'feed');
  assert.equal((await sync(1,friend.data.account.id)).length,0);
  for(let n=3;n>=0;n--){
    reset();assert.equal((await use('kshort','feed')).data.bag.salmon,n);
  }
  reset();assert.equal((await use('ragdoll','feed')).status,409);
  assert.equal((await buy('salmon',1500)).data.bag.salmon,5);
  assert.equal((await buy('chicken',1500)).data.bag.chicken,5);
  assert.equal((await buy('puree',600)).data.bag.puree,3);
  assert.equal((await buy('yam',600)).data.bag.yam,3);
  assert.equal((await use('ragdoll','treat')).data.bag.puree,2);
  assert.equal((await use('corgi','treat')).data.bag.yam,2);
  reset();
  assert.equal((await use('corgi','play')).data.care.sku,null);
  assert.equal((await buy('ball',1200)).data.bag.ball,1);
  assert.equal((await buy('ball',1200)).status,409);
  assert.equal((await buy('wand',1200)).data.bag.wand,1);
  for(let i=0;i<2;i++){
    reset();
    for(const [breed,item] of [['ragdoll','wand'],['corgi','ball']]){
      const result=await use(breed,'play');
      assert.equal(result.data.care.sku,item);assert.equal(result.data.bag[item],1);
    }
  }
  assert.equal((await bank()).balance,169);
  await pets('mode',{breed:'corgi',mode:'follow'});
  reset();await sync(0);
  assert.equal((await use('corgi','pet')).status,200);
  assert.deepEqual((await sync(1)).map(e=>e.action),['pet']);
  assert.equal((await sync(1,owner)).length,0);
  await pets('mode',{breed:'corgi',mode:'rest'});
  reset();assert.equal((await use('corgi','feed')).status,409);
  assert.equal((await pets('list')).data.bag.chicken,5);
  assert.equal((await bank()).balance,169);
});

test('10 / 25 / 45 minutes survive pause, resume and midnight, pay once and total actual minutes',async t=>{
  const {db,call,signup}=fixture(t);
  t.mock.timers.enable({apis:['Date'],now:Date.parse('2027-03-14T07:55:00Z')});
  const a=await signup('timer_lengths'),b=await signup('timer_peer'),owner=a.data.account.id,id=crypto.randomUUID();
  const run=(op,minutes)=>call('/study',{op,id,minutes,body:'독서'},a.cookie);
  const poll=async user=>(await call('/study',undefined,user.cookie)).data;
  await run('add');
  for(const bad of [0,1,'10',20,60,1000,null])assert.equal((await run('start',bad)).status,400);
  let total=0;
  for(const n of [10,25,45]){
    const start=await run('start',n),end=Date.now()+n*60000;
    assert.equal(start.data.tasks[0].ends_at,end);
    assert.equal((await run('start',n===10?45:10)).data.tasks[0].minutes,n);
    t.mock.timers.tick(60000);
    const paused=await run('pause');assert.equal(paused.data.tasks[0].remaining_ms,(n-1)*60000);
    t.mock.timers.tick(60000);
    const resumed=(await run('start',45)).data.tasks[0];
    assert.equal(resumed.ends_at,end+60000);assert.equal(resumed.minutes,n);
    assert.equal((await poll(b)).tasks[0].ends_at,resumed.ends_at);
    t.mock.timers.tick((n-1)*60000);
    await Promise.all([poll(a),poll(b),poll(a)]);
    total+=n*10;
    const state=await poll(a);
    assert.equal(state.inbox.balance,total);assert.equal(state.inbox.deposit.amount,n*10);
    assert.equal(state.plan.minutes,total/10);
    await run('reset');
  }
  const bank=await call('/inbox',{op:'bank',owner},a.cookie);
  assert.deepEqual(bank.data.history.map(e=>e.amount),[450,250,100]);
  assert.equal((await poll(b)).inbox.balance,0);
  const cal=(await call('/calendar',{op:'month',month:'2027-03',owner},a.cookie)).data;
  assert.deepEqual(cal.days['2027-03-14'].filter(e=>e.type==='focus').map(e=>e.minutes),[10,25,45]);
  assert.equal(db.prepare('SELECT sum(amount) amount FROM plan_credits').get().amount,800);
});

test('planner goals pay exactly once per campus period, keep history and roll over without overwriting',async t=>{
  const {call,signup}=fixture(t);
  t.mock.timers.enable({apis:['Date'],now:Date.parse('2027-01-31T12:15:00Z')});
  const a=await signup('planner_1'),b=await signup('planner_2'),owner=a.data.account.id,today='2027-01-31';
  const op=(type,data={},cookie=a.cookie)=>call('/study',{op:type,today,owner,...data},cookie);
  const goal=(scope,slot,extra={})=>op('goal',{scope,slot,id:crypto.randomUUID(),body:scope+slot,...extra});
  assert.equal((await goal('day',4)).status,400);
  assert.equal((await goal('day',1,{today:'2027-01-30'})).status,409);
  let total=0,parent=null;
  for(const [scope,bonus] of [['month',5000],['week',2000],['day',500]]){
    for(let slot=1;slot<=3;slot++){
      const {data,status}=await goal(scope,slot,{parent});
      assert.equal(status,200);assert.equal(data.inbox.balance,total);
      assert.equal((await goal(scope,slot)).status,409);
      const item=data.tasks.find(g=>g.scope===scope&&g.slot===slot);
      assert.equal(item.parent_goal,parent);
      assert.equal((await op('done',{id:item.id},b.cookie)).status,409);
      if(scope==='day'&&slot===3){
        assert.equal((await op('carry')).data.result.copied,1);
        assert.equal((await op('carry')).data.result.copied,0);
      }
      await Promise.all([op('done',{id:item.id}),op('done',{id:item.id})]);
      await op('undo',{id:item.id});
      if(slot===3){total+=bonus;parent=item.id;}
      assert.equal((await op('done',{id:item.id})).data.inbox.balance,total);
    }
  }
  assert.equal(total,7500);
  t.mock.timers.tick(86400000);
  const board=(await call('/study',undefined,a.cookie)).data;
  assert.equal(board.plan.current.week,'2027-02-01');assert.equal(board.plan.current.month,'2027-02');
  assert.equal(board.plan.streak,1);assert.deepEqual(board.plan.paid,[]);
  assert.equal(board.tasks.length,1);assert.equal(board.tasks[0].body,'day3');
  const cal=await call('/calendar',{op:'month',owner,month:'2027-01'},b.cookie);
  assert.equal(cal.data.days[today].filter(e=>e.type==='reward').length,3);
  assert.equal((await call('/study',undefined,b.cookie)).data.inbox.balance,0);
});

test('mutual 25 minute session, paid coffee pickup, cheering and a single paired bonus',async t=>{
  const {db,call,signup}=fixture(t);
  const [a,b,c]=await Promise.all(['mate_one','mate_two','mate_three'].map(signup));
  const today=(await call('/study',undefined,a.cookie)).data.today;
  const id=u=>u.data.account.id;
  const act=async(u,op,fields={})=>call('/study',{op,id:crypto.randomUUID(),owner:id(u),today,...fields},u.cookie);
  const first=crypto.randomUUID(),second=crypto.randomUUID(),invite=crypto.randomUUID();
  await act(a,'add',{body:'발표',id:first});await act(b,'add',{body:'논문',id:second});
  assert.equal((await act(a,'invite',{peer:id(b),id:invite,task:first})).status,200);
  const accept={peer:id(a),id:invite,task:second};
  assert.equal((await act(c,'accept',accept)).status,409);
  assert.equal(db.prepare("SELECT count(*) n FROM tasks WHERE timer_state='running'").get().n,0);
  assert.equal((await act(b,'accept',accept)).status,200);
  const running=db.prepare("SELECT ends_at,minutes FROM tasks WHERE timer_state='running'").all();
  assert.equal(running.length,2);assert.equal(running[0].ends_at,running[1].ends_at);assert.equal(running[0].minutes,25);
  assert.equal((await act(b,'accept',accept)).status,409);
  for(const u of [a,b]){
    for(const slot of [1,2,3]){
      const key=crypto.randomUUID();
      await act(u,'goal',{scope:'day',slot,body:'목표'+slot,id:key});
      await act(u,'done',{id:key});await act(u,'done',{id:key});
    }
  }
  const read=async u=>(await call('/study',undefined,u.cookie)).data;
  assert.equal((await read(a)).inbox.balance,750);assert.equal((await read(b)).inbox.balance,750);
  assert.equal((await act(a,'encourage',{peer:id(b)})).status,200);
  assert.equal((await act(a,'coffee',{peer:id(b)})).status,200);
  assert.equal((await act(a,'coffee',{peer:id(b)})).status,409);
  const state=await read(b);
  assert.equal(state.inbox.unread,2);assert.equal(state.plan.coffee.length,1);
  assert.equal((await read(a)).inbox.balance,745);
  const key=state.plan.coffee[0].receipt;
  assert.equal((await act(c,'pickup',{id:key})).status,409);
  assert.equal((await act(b,'pickup',{id:key})).data.result.receipt,key);
  assert.equal((await act(b,'pickup',{id:key})).status,409);
  assert.equal((await read(b)).plan.coffee.length,0);
});

test('streak entitlements unlock the Studio lamp and companion crown and survive a missed day',async t=>{
  const {call,signup}=fixture(t);
  t.mock.timers.enable({apis:['Date'],now:Date.parse('2027-02-20T21:00:00Z')});
  const u=await signup('lamp_crown'),owner=u.data.account.id;
  for(let n=1;n<=30;n++){
    const today=(await call('/study',undefined,u.cookie)).data.today;
    let state;
    for(const slot of [1,2,3]){
      const fields={id:crypto.randomUUID(),today,owner,slot,scope:'day',body:'목표 '+slot};
      await call('/study',{op:'goal',...fields},u.cookie);
      state=(await call('/study',{op:'done',...fields},u.cookie)).data;
    }
    assert.equal(state.plan.streak,n);
    assert.equal(state.plan.badges.includes('starLamp'),n>=7);
    assert.equal(state.plan.badges.includes('crown'),n===30);
    t.mock.timers.tick(86400000);
  }
  // Thirty days have elapsed. Sign back in after the original cookie expires.
  const login=await call('/auth/login',{username:'lamp_crown',password:'a test passphrase 123'});
  assert.equal(login.status,200);u.cookie=login.cookie;
  const inventory=await call('/studio',{op:'inventory',roomFormat:4,id:owner},u.cookie);
  assert.equal(inventory.status,200);
  assert.equal(inventory.data.counts.starLamp,1);
  const layout=studioPlan.arrange(studioPlan.initial,'starLamp');
  assert.equal(layout.decor.starLamp[0],'desk');
  assert.equal((await call('/studio',{op:'save',layout,version:0,id:owner,roomFormat:4},u.cookie)).status,200);
  const visit=await call('/sync',{id:crypto.randomUUID(),seq:1,name:'lamp',kind:0,x:320,y:260,location:'studio',studio_id:owner,
    seat:-1,activity:'',roomFormat:4,petCare:true},u.cookie);
  assert.equal(visit.data.g.find(p=>p.self).petCrown,1);
  t.mock.timers.tick(86400000);
  const state=(await call('/study',undefined,u.cookie)).data;
  assert.equal(state.plan.streak,0);assert.equal(state.plan.badges.length,2);
});

test('5 minute breaks are personal, resumable, never paid, and use the server clock',async t=>{
  const {call,signup}=fixture(t);
  t.mock.timers.enable({apis:['Date'],now:Date.parse('2027-06-05T06:58:00Z')});
  const a=await signup('rest_own'),b=await signup('rest_friend'),owner=a.data.account.id;
  const id=crypto.randomUUID(),key=crypto.randomUUID();
  const run=(action,other=id,user=a)=>call('/study',{op:'break',action,id:other,owner,minutes:999,amount:999},user.cookie);
  const read=async(user=a)=>(await call('/study',undefined,user.cookie)).data;
  assert.equal((await run('start',id,b)).status,409);
  const end=Date.now()+300000;
  assert.equal((await run('start')).data.plan.rest.ends_at,end);
  assert.equal((await read(b)).plan.rest,null);
  assert.equal((await run('start',key)).status,409);
  t.mock.timers.tick(88500);
  assert.equal((await run('start')).data.plan.rest.ends_at,end);
  assert.equal((await run('pause')).data.plan.rest.remaining_ms,211500);
  t.mock.timers.tick(120000);
  assert.equal((await run('pause')).data.plan.rest.remaining_ms,211500);
  const resumed=(await run('resume')).data.plan.rest;
  assert.equal(resumed.ends_at,end+120000);
  t.mock.timers.tick(211501);
  const after=await read();
  assert.equal(after.plan.rest.ends_at,resumed.ends_at);
  assert.equal(after.inbox.balance,0);assert.equal(after.inbox.bankUnread,0);
  assert.equal(after.plan.minutes,0);assert.equal(after.plan.sessions,0);
  assert.equal(after.tasks.length,0);
  const calendar=await call('/calendar',{op:'month',month:'2027-06',owner},a.cookie);
  assert.deepEqual(calendar.data.days,{});
  assert.equal((await run('start',key)).data.plan.rest.id,key);
  assert.equal((await run('stop',id)).data.plan.rest.id,key);
  assert.equal((await run('stop',key)).data.plan.rest,null);
});

test('switching from focus to a break never overlaps another session or changes focus payouts',async t=>{
  const {call,signup}=fixture(t);
  t.mock.timers.enable({apis:['Date'],now:Date.parse('2027-05-17T12:10:00Z')});
  const a=await signup('switch_timer'),b=await signup('buddy_timer');
  const owner=a.data.account.id,today='2027-05-17',id=crypto.randomUUID(),rest=crypto.randomUUID();
  const act=(op,extra={})=>call('/study',{op,id,owner,body:'과제',today,...extra},a.cookie);
  const startBreak=()=>act('break',{id:rest,action:'start'});
  await act('add');await act('start',{minutes:10});
  assert.equal((await startBreak()).status,409);
  t.mock.timers.tick(600000);
  let state=(await startBreak()).data;
  assert.equal(state.inbox.balance,100);
  assert.equal(state.plan.lastFocusAt,Date.now());
  assert.equal(state.plan.rest.ends_at,Date.now()+300000);
  assert.equal((await act('invite',{task:id,peer:b.data.account.id})).status,409);
  t.mock.timers.tick(1000);
  state=(await act('start',{minutes:45})).data;
  assert.equal(state.plan.rest,null);assert.equal(state.tasks[0].minutes,45);
  await act('pause');await startBreak();
  t.mock.timers.tick(300000);
  state=(await act('start')).data;
  assert.equal(state.plan.rest,null);
  assert.equal(state.tasks[0].ends_at,Date.now()+45*60000);
  assert.equal(state.plan.minutes,10);assert.equal(state.inbox.balance,100);
});

test('agenda protects private plans, publishes only busy times, and handles invite consent and moves',async t=>{
  const {call,signup}=fixture(t);
  const users=await Promise.all(['agenda_host','agenda_peer','agenda_other'].map(signup));
  const ids=users.map(u=>u.data.account.id);
  const req=(n,action,p={})=>call('/calendar',{op:'agenda',owner:ids[n],action,...p},users[n].cookie);
  const day='2027-03-13',id=crypto.randomUUID();
  const read=async n=>(await req(n,'read',{day})).data;
  const data={id,day,start:540,duration:90,title:'private study',category:'Research',color:'#556677',place:'coho',reminder:5,cadence:'daily',until:'2027-03-15',peer:'',busy:false};
  assert.equal((await req(0,'save',data)).status,200);
  assert.equal((await req(1,'read',{day,owner:ids[0]})).status,401);
  assert.deepEqual((await read(1)).series,[]);
  assert.deepEqual((await req(1,'busy',{day,peer:ids[0]})).data.slots,[]);
  assert.equal(JSON.stringify((await call('/calendar',{op:'month',owner:ids[0],month:'2027-03'},users[1].cookie)).data).includes(data.title),false);
  assert.equal(JSON.stringify((await call('/study',undefined,users[1].cookie)).data).includes(data.title),false);
  assert.equal((await req(0,'save',{...data,id:crypto.randomUUID(),day:'2027-02-30'})).status,400);
  assert.equal((await req(0,'save',{...data,id:crypto.randomUUID(),start:1410})).status,400);
  assert.equal((await req(0,'save',{...data,revision:1,busy:true,peer:ids[1]})).status,200);
  assert.equal((await read(1)).invites.length,1);
  assert.equal((await read(1)).items.length,0);
  assert.deepEqual((await req(2,'busy',{day,peer:ids[0]})).data.slots, [day,'2027-03-14','2027-03-15'].map(day=>({day,start:540,duration:90})));
  const accept={id,status:'accepted',revision:2};
  assert.equal((await req(2,'respond',accept)).status,409);
  assert.equal((await req(1,'respond',accept)).status,200);
  assert.equal((await read(1)).items.length,3);
  assert.equal((await req(1,'delete',{id,revision:3})).status,403);
  assert.equal((await req(1,'check',{id,original:day,revision:3,done:true})).status,200);
  assert.equal((await read(0)).items[0].done,false);
  assert.equal((await read(1)).items[0].done,true);
  assert.equal((await req(0,'move',{id,original:day,revision:3,day:'2027-03-14',start:620})).status,200);
  assert.equal((await req(0,'delete',{id,revision:3})).status,409);
  assert.equal((await req(0,'skip',{id,original:'2027-03-15',revision:4})).status,200);
  assert.deepEqual((await read(1)).items.map(i=>[i.day,i.start,i.done]),[['2027-03-14',540,false],['2027-03-14',620,true]]);
  assert.equal((await req(0,'delete',{id,revision:5})).status,200);
  assert.equal((await read(1)).items.length,0);
  assert.equal((await req(0,'save',{...data,cadence:'once',peer:ids[1]})).status,200);
  assert.equal((await req(1,'respond',{id,revision:1,status:'declined'})).status,200);
  assert.equal((await req(0,'move',{id,original:day,day:'2027-03-14',start:465,revision:2})).status,200);
  assert.equal((await read(0)).items[0].start,465);
  assert.equal((await read(1)).items.length,0);
});
test('personal habits, local-day reports and a single seven-day studio prize',async t=>{
  const {signup,call}=fixture(t);
  t.mock.timers.enable({apis:['Date'],now:Date.parse('2027-02-04T20:10:00Z')});
  const u=await signup('habits_owner'),owner=u.data.account.id;
  const req=(action,p={})=>call('/calendar',{op:'agenda',owner,action,...p},u.cookie);
  const id=crypto.randomUUID();
  assert.equal((await req('category',{label:'Writing',color:'#333333'})).status,200);
  assert.equal((await req('habit',{id,title:'물 마시기'})).status,200);
  assert.equal((await req('tick',{day:'2027-02-05',id,done:true})).status,400);
  for(let i=0;i<7;i++){
    if(i)t.mock.timers.tick(86400000);
    const day=(await call('/study',undefined,u.cookie)).data.today;
    assert.equal((await req('tick',{id,day,done:true})).data.won,i===6);
    assert.equal((await req('tick',{id,day,done:true})).data.won,false);
  }
  const day='2027-02-10';
  const state=(await req('read',{day})).data;
  assert.equal(state.prize,day);assert.equal(state.ticks.length,7);assert.equal(state.categories[0].label,'Writing');
  const inventory=await call('/studio',{op:'inventory',roomFormat:4,id:owner},u.cookie);
  assert.equal(inventory.data.counts.sproutLamp,1);
  const layout=studioPlan.arrange(studioPlan.initial,'sproutLamp');
  assert.equal((await call('/studio',{op:'save',layout,version:0,id:owner,roomFormat:4},u.cookie)).status,200);
  await req('presence',{place:'coho'});t.mock.timers.tick(60000);await req('presence',{place:'main'});
  t.mock.timers.tick(600000);await req('presence',{place:'main'});
  await call('/calendar',{op:'workout',day,owner},u.cookie);
  const report=(await req('report',{day})).data;
  assert.equal(report.cash.total,500);assert.equal(report.stay.place,'coho');assert.equal(report.stay.seconds,60);
  assert.equal((await req('retire',{id})).status,200);
});

test('a human design persists per account, even after switching characters, and syncs with friends', async t => {
  const {call,signup}=fixture(t);
  const a=await signup('avatar_owner'),b=await signup('avatar_friend');
  const human={iris:'#369ACE',skin:'#ad6647',style:4,fringe:0,eye:9,glasses:2,train:false,slim:0};
  const profile={kind:7,name:'캠퍼스',human,owner:a.data.account.id};
  const saved=await call('/auth/profile',profile,a.cookie);
  assert.equal(saved.status,200);
  const expected={...palmHuman.defaults,...human};
  assert.deepEqual(saved.data.account.human,expected);
  assert.equal((await call('/auth/profile',profile,b.cookie)).status,409);
  await call('/auth/profile',{kind:2,name:'친구'},a.cookie);
  const restored=await call('/auth/profile',{kind:7,name:'캠퍼스',outfit:{}},a.cookie);
  assert.deepEqual(restored.data.account.human,expected);
  assert.deepEqual((await call('/auth/me',undefined,a.cookie)).data.account.human,expected);
  const player={kind:7,id:crypto.randomUUID(),name:'캠퍼스',seat:-1,x:320,y:270,location:'oval'};
  const sent=await call('/sync',{...player,human:{eye:1}},a.cookie);
  assert.equal(sent.status,200);
  const guest={...player,id:crypto.randomUUID(),human:{muscle:8}};
  const room=await call('/sync',guest);
  assert.deepEqual(room.data.g.find(p=>!p.self).human,expected);
  assert.equal(room.data.g.find(p=>p.self).human.muscle,8);
  const study=await call('/study',undefined,b.cookie);
  assert.deepEqual(study.data.members.find(p=>p.id===profile.owner).human,expected);
});

test('human choices validate on signup, profile updates and guest requests', async t=>{
  const {call}=fixture(t);
  const profile={kind:7,name:'새친구',human:{hair:'#c26581',length:10}};
  const a=await call('/auth/signup',{...profile,username:'human_user',password:'a test passphrase 123'});
  assert.equal(a.data.account.human.length,10);
  const player={id:crypto.randomUUID(),seat:-1,x:320,y:270,location:'main'};
  for(const invalid of [{kind:5},{kind:6},{kind:8},...[{train:1},{eye:11},{style:80},{perm:4},{muscle:-1},{slim:1.5},{skin:'bad'},{id:3},null,[]].map(human=>({human}))]){
    assert.equal((await call('/auth/profile',{...profile,...invalid},a.cookie)).status,400);
    assert.equal((await call('/sync',{...player,...profile,...invalid})).status,400);
  }
  assert.equal((await call('/auth/me',undefined,a.cookie)).data.account.human.hair,'#c26581');
});

test('gym and calendar changes respect manual height, limits and opting out',()=>{
  const h=palmHuman.normalize({muscle:8,slim:8,height:4});
  assert.deepEqual(palmHuman.exercise(h,'upper'),{...h,muscle:9});
  assert.deepEqual(palmHuman.exercise(h,'pullup'),{...h,muscle:9});
  const grow={...h,grow:true};
  assert.deepEqual(palmHuman.exercise(grow,'pullup'),{...grow,height:5,muscle:9});
  assert.deepEqual(palmHuman.exercise(grow,'daily'),{...grow,muscle:9,slim:9});
  assert.deepEqual(palmHuman.exercise({...grow,height:10},'pullup'),{...grow,height:10,muscle:9});
  assert.deepEqual(palmHuman.exercise(h,'lower'),{...h,slim:9});
  assert.deepEqual(palmHuman.exercise(h,'daily'),{...h,muscle:9,slim:9});
  assert.deepEqual(palmHuman.exercise({...h,train:false},'daily'),{...h,train:false});
  assert.deepEqual(palmHuman.exercise({...h,muscle:10,slim:10},'daily'),{...h,muscle:10,slim:10});
});

test('80 named salon cuts, editable at creation only, cannot be changed by switching characters',async t=>{
  const {db,call,signup}=fixture(t);
  const a=await signup('first_style'),b=await signup('other_style');
  const owned=a.data.account.id;
  assert.equal(palmHuman.cuts.length,80);
  assert.equal(new Set(palmHuman.cuts.map(c=>c.name)).size,80);
  for(const {id:style,length,fringe} of palmHuman.cuts)assert.ok(palmHuman.valid({style,length,fringe}));
  const draft={name:'솜',kind:7,human:{style:79,fringe:1,hair:'#abc123',length:8,perm:2}};
  const save=extra=>call('/auth/profile',{...draft,...extra},a.cookie);
  const first=await save({});
  assert.equal(first.status,200);
  const original=first.data.account.human;
  assert.equal(original.style,79);
  assert.equal(db.prepare('SELECT count(*) n FROM shop_orders WHERE account_id=?').get(owned).n,0);
  assert.equal((await save({human:{eye:1,muscle:7}})).data.account.human.style,79);
  for(const patch of [{style:0},{fringe:3},{length:0},{perm:0},{hair:'#ee3399'}]){
    assert.equal((await save({human:patch})).status,403);
    assert.equal((await save({outfit:{},human:patch})).status,403);
  }
  assert.equal((await save({kind:2})).status,200);
  assert.equal((await save({human:{style:3}})).status,403);
  assert.equal((await save({human:undefined})).data.account.human.perm,2);
  const profile={name:'두 번째',kind:7,human:{style:4}};
  assert.equal((await call('/auth/profile',profile,b.cookie)).status,200);
  assert.equal((await call('/auth/me',undefined,a.cookie)).data.account.human.style,79);
});

test('salon checks location and prices, debits once and shares the saved hair without changing the face',async t=>{
  const {call,db}=fixture(t);
  const a=await call('/auth/signup',{username:'salon_guest',password:'a test passphrase 123',name:'별',kind:7,human:{style:4,eye:8}});
  const {credit,buy,bank}=wallet(db,call,a);
  const before=palmHuman.hairOf(a.data.account.human);
  const hair={...before,style:68,fringe:19,length:4,hair:'#995588',perm:3};
  const player={id:crypto.randomUUID(),name:'별',kind:7,seat:-1,location:'salon',x:320,y:225,human:before};
  const order={visitor:player.id,requestId:crypto.randomUUID(),store:'salon',before,hair,expectedCents:24500};
  assert.equal((await buy(order)).status,409);
  credit();
  assert.equal((await buy(order)).status,409);
  assert.equal((await call('/sync',player,a.cookie)).status,200);
  assert.equal((await buy(order)).status,409);
  Object.assign(player,{seat:80,activity:'salonWait',x:113,y:202});
  const seated=await call('/sync',player,a.cookie);
  assert.equal(seated.data.g.find(p=>p.self).seat,80);
  assert.equal((await buy({...order,hair:{...hair,eye:2}})).status,400);
  assert.equal((await buy({...order,expectedCents:1})).status,409);
  assert.equal((await buy({...order,owner:'other'})).status,409);
  assert.equal((await bank()).balance,250);
  const [a1,a2]=await Promise.all([buy(order),buy(order)]);
  assert.equal(a1.status,200);assert.equal(a2.status,200);
  assert.equal(a1.data.receipt,a2.data.receipt);
  assert.equal(a1.data.human.eye,8);
  assert.deepEqual(palmHuman.hairOf(a1.data.human),hair);
  assert.equal((await bank()).balance,5);
  const entries=(await bank()).history.filter(row=>row.amount===-245);
  assert.equal(entries.length,1);
  assert.match(entries[0].title,/미용실/);
  const same=await call('/sync',player,a.cookie);
  assert.equal(same.data.g.find(p=>p.self).human.style,68);
  await call('/sync',{...player,activity:'salonService'},a.cookie);
  const guest=await call('/sync',{...player,id:crypto.randomUUID(),seat:-1,activity:''});
  const other=guest.data.g.find(p=>!p.self);
  assert.equal(other.human.perm,3);
  assert.deepEqual(JSON.parse(other.treatment).pair,[before,hair]);
  assert.equal(other.activity,'salonService');
  await call('/sync',player,a.cookie);
  const revert={store:'salon',visitor:player.id,before:hair,hair:{...hair,perm:0},expectedCents:12000};
  assert.equal((await buy(revert)).status,409);
  credit();
  assert.equal((await buy(revert)).data.balanceCents,13500);
  assert.equal((await buy({...order,requestId:crypto.randomUUID()})).status,409);
  assert.equal((await buy(order)).data.human.perm,0);
  assert.equal((await bank()).balance,135);
  assert.equal(palmHuman.bill(before,{...before,length:1,fringe:3}).cents,4500);
  assert.equal(palmHuman.bill(before,{...before,hair:'#654321'}).cents,8000);
  assert.equal(palmHuman.bill(before,before).cents,0);
});

test('salon seats are exclusive and released on standing up, with 20 valid fringes',async t=>{
  const {call,signup}=fixture(t);
  assert.equal(new Set(palmHuman.fringes).size,20);
  for(let fringe=0;fringe<20;fringe++)assert.ok(palmHuman.valid({fringe}));
  assert.equal(palmHuman.valid({fringe:20}),false);
  const h=palmHuman.defaults;
  assert.equal(palmHuman.bill(h,{...h,fringe:19}).cents,4500);
  const a=await signup('chair_first'),b=await signup('chair_second');
  for(const visitor of [a,b]){
    assert.equal((await call('/auth/profile',{name:'손님',kind:7,human:h},visitor.cookie)).status,200);
  }
  const first={id:crypto.randomUUID(),name:'별',kind:7,seat:83,location:'salon',x:527,y:202,activity:'salonWait'};
  const second={...first,id:crypto.randomUUID(),name:'달'};
  async function sit(p,owner){
    const r=await call('/sync',p,owner.cookie);
    assert.equal(r.status,200);
    const guest=r.data.g.find(p=>p.self);
    return [guest.seat,guest.activity];
  }
  assert.deepEqual(await sit(first,a),[83,'salonWait']);
  assert.deepEqual(await sit(second,b),[null,'']);
  assert.deepEqual(await sit({...second,seat:84},b),[null,'']);
  assert.deepEqual(await sit({...first,seat:-1,activity:''},a),[null,'']);
  assert.deepEqual(await sit(second,b),[83,'salonWait']);
});

test('goal sharing defaults to public, permits one reaction per friend and filters all private reads',async t=>{
  const {call,signup}=fixture(t);
  const a=await signup('plan_owner'),b=await signup('plan_reader'),c=await signup('plan_third');
  const owner=a.data.account.id,reader=b.data.account.id;
  const board=async u=>(await call('/study',undefined,u?.cookie)).data;
  const {today,plan}=await board(a);
  assert.deepEqual(plan.sharing,{day:1,week:1,month:1,agenda:1,focus:1});
  const op=(u,data)=>call('/study',{today,owner:u.data.account.id,...data},u.cookie);
  const read=scope=>call('/calendar',{owner:reader,op:'agenda',action:'shared',peer:owner,day:today,scope},b.cookie);
  const ids={};
  for(const scope of ['month','week','day']){
    ids[scope]=crypto.randomUUID();
    const goal=await op(a,{op:'goal',scope,body:'goal '+scope,slot:1,id:ids[scope],parent:scope==='day'?ids.week:null});
    assert.equal(goal.status,200);
    assert.equal((await read(scope)).data.goals[0].body,'goal '+scope);
  }
  const react=(u,reaction,peer=owner)=>op(u,{op:'reaction',id:ids.week,peer,reaction});
  assert.equal((await react(a,'good')).status,400);
  assert.equal((await react(b,'other')).status,400);
  assert.equal((await react(b,'heart',c.data.account.id)).status,409);
  assert.equal((await react(b,'heart')).status,200);
  await react(b,'heart');await react(c,'good');
  const week=async()=> (await read('week')).data.goals[0];
  const counts=await week();
  assert.deepEqual([counts.hearts,counts.goods,counts.reaction],[1,1,'heart']);
  await react(b,'good');assert.equal((await week()).goods,2);
  assert.equal((await board(a)).tasks.find(t=>t.id===ids.week).goods,2);
  await react(b,'');assert.equal((await week()).goods,1);
  const sharing={day:true,week:false,month:true,agenda:true,focus:true};
  assert.equal((await op(b,{op:'sharing',owner,sharing})).status,409);
  assert.equal((await op(a,{op:'sharing',sharing:{...sharing,week:'false'}})).status,400);
  assert.equal((await op(a,{op:'sharing',sharing})).status,200);
  assert.equal((await read('week')).data.goals.length,0);
  assert.equal((await react(b,'heart')).status,409);
  const shared=await board(b);
  assert.equal(shared.tasks.length,2);
  assert.ok(!JSON.stringify(shared).includes(ids.week));
  assert.equal((await board()).tasks.length,0);
  assert.equal((await board(a)).tasks.length,3);
  assert.equal((await board(a)).plan.sharing.week,0);
  const cal=await call('/calendar',{owner,op:'month',month:today.slice(0,7)},b.cookie);
  assert.ok(!JSON.stringify(cal.data).includes('goal week'));
  await op(a,{op:'sharing',sharing:{...sharing,week:true}});
  assert.equal((await week()).goods,1);
  await op(a,{op:'remove',id:ids.week});
  assert.equal((await react(b,'heart')).status,409);
});

test('friend planner shares published occurrences and records each completed focus exactly once on its campus day',async t=>{
  t.mock.timers.enable({apis:['Date'],now:Date.parse('2027-03-14T07:56:00Z')});
  const {call,signup}=fixture(t);
  const a=await signup('focus_owner'),b=await signup('focus_reader');
  const owner=a.data.account.id,reader=b.data.account.id,id=crypto.randomUUID();
  const day='2027-03-13',tomorrow='2027-03-14';
  const op=data=>call('/study',{owner,today:day,id,...data},a.cookie);
  const mine=(action,d={})=>call('/calendar',{op:'agenda',owner,action,day,...d},a.cookie);
  const shared=(scope='day',d=day)=>call('/calendar',{op:'agenda',action:'shared',owner:reader,peer:owner,day:d,scope},b.cookie);
  const event={title:'공개 미팅',id:crypto.randomUUID(),start:600,duration:60,place:'coho',reminder:5,
    cadence:'daily',until:tomorrow,category:'Study',color:'#c83567',peer:'',busy:false,shared:true};
  assert.equal((await op({op:'goal',slot:1,scope:'day',body:'독서'})).status,200);
  assert.equal((await mine('save',{...event,task:id})).status,200);
  await mine('save',{...event,id:crypto.randomUUID(),shared:false,title:'비밀'});
  await mine('save',{...event,id:crypto.randomUUID(),shared:false,busy:true,title:'바쁜 시간'});
  assert.equal((await mine('move',{id:event.id,revision:1,original:day,day:tomorrow,start:750})).status,200);
  const week=(await shared('week')).data;
  assert.deepEqual(week.events.map(e=>[e.title,e.start]),[['공개 미팅',600],['공개 미팅',750]]);
  assert.ok(!JSON.stringify(week).includes(event.id));
  assert.equal((await shared('day')).data.events.length,0);
  assert.equal((await shared('month')).data.events.length,2);
  assert.equal((await op({op:'start',minutes:10})).status,200);
  assert.equal((await shared()).data.focus.length,0);
  t.mock.timers.tick(600001);
  const record=[{day:tomorrow,end:6,minutes:10,title:'독서'}];
  assert.deepEqual((await shared('day',tomorrow)).data.focus,record);
  assert.deepEqual((await mine('read')).data.focus,record);
  assert.deepEqual((await shared('week')).data.focus,record);
  assert.equal((await shared('day')).data.focus.length,0);
  const toggle=s=>op({op:'sharing',sharing:{day:true,week:true,month:true,agenda:true,focus:true,...s}});
  await toggle({day:false});
  const hidden=(await shared('week')).data;
  assert.deepEqual(hidden.events,[]);assert.deepEqual(hidden.focus,[]);
  const cal=u=>call('/calendar',{op:'month',owner,month:'2027-03'},u.cookie);
  assert.ok(!JSON.stringify((await cal(b)).data).includes('독서'));
  assert.ok(JSON.stringify((await cal(a)).data).includes('독서'));
  await toggle({focus:false});assert.deepEqual((await shared('week')).data.focus,[]);
  await toggle({agenda:false});assert.deepEqual((await shared('week')).data.events,[]);
  assert.deepEqual((await shared('week')).data.focus,record);
  assert.equal((await shared('bogus')).status,400);
});

test('mate room uses invitations, assigned seats, shared purchases, private notes and isolated screens',async t=>{
  const {db,call,signup}=fixture(t);
  const a=await signup('room_admin'),b=await signup('room_friend'),c=await signup('room_guest');
  const user=u=>u.data.account.id,room=crypto.randomUUID(),tab=crypto.randomUUID();
  const run=(u,action,fields={})=>call('/study',{op:'mates',owner:user(u),room,action,tab,...fields},u.cookie);
  const read=async u=>(await run(u,'read')).data;
  const today=(await call('/study',undefined,a.cookie)).data.today;
  assert.equal((await run(a,'create',{name:'밤의 도서관'})).status,200);
  assert.equal((await run(b,'read')).status,403);
  assert.equal((await run(a,'invite',{peer:user(b)})).status,200);
  assert.equal((await run(b,'seat',{seat:3})).status,403);
  assert.equal((await run(c,'accept')).status,409);
  const invite=(await call('/study',undefined,b.cookie)).data.plan.rooms[0];
  assert.equal(invite.seat,null);assert.equal(invite.name,'밤의 도서관');
  assert.equal((await run(b,'accept')).status,200);
  assert.equal((await run(b,'seat',{seat:1})).status,409);
  assert.equal((await read(b)).members.find(m=>m.id===user(b)).seat,2);
  assert.equal((await run(b,'seat',{seat:4})).status,200);
  assert.equal((await run(b,'accept')).status,200);
  assert.equal((await read(b)).members.find(m=>m.id===user(b)).seat,4);
  assert.equal((await run(b,'checkin',{day:today,mood:1,visible:false})).status,200);
  assert.equal((await read(a)).members[1].mood,null);
  const calendar=async u=>(await call('/calendar',{op:'month',owner:user(b),month:today.slice(0,7)},u.cookie)).data.days[today]||[];
  assert.equal((await calendar(b)).filter(e=>e.type==='checkin').length,1);
  assert.equal((await calendar(a)).some(e=>e.type==='checkin'),false);
  await run(b,'checkin',{day:today,mood:2,visible:true});
  assert.equal((await read(a)).members[1].mood,2);
  assert.equal((await calendar(b)).filter(e=>e.type==='checkin').length,1);
  assert.equal((await calendar(a)).some(e=>e.type==='checkin'),false);
  assert.equal((await run(a,'board',{goal:'',theme:0,revision:0,meet:'',target:-1})).status,400);
  const board={goal:'주 3회 스터디',theme:1,revision:0,meet:'금요일 7시'};
  assert.equal((await run(b,'board',board)).status,200);
  assert.equal((await run(a,'board',board)).status,409);
  assert.equal((await read(a)).room.goal,board.goal);
  const p=mateModel.products('desk')[0],id=crypto.randomUUID(),purchase={id,slot:0,price:p.cents,sku:p.id};
  assert.equal((await run(a,'piece',purchase)).status,409);
  await call('/calendar',{op:'workout',owner:user(a),day:today},a.cookie);
  assert.equal((await run(a,'piece',{...purchase,price:1})).status,400);
  await Promise.all([run(a,'piece',purchase),run(a,'piece',purchase)]);
  assert.equal((await read(b)).pieces.length,1);
  assert.equal((await run(a,'piece',{...purchase,id:crypto.randomUUID()})).status,409);
  assert.equal((await run(b,'piece',{...purchase,previous:0,slot:3})).status,200);
  assert.equal((await run(a,'piece',{...purchase,previous:0,slot:5})).status,409);
  assert.equal((await read(a)).pieces[0].slot,3);
  assert.equal(db.prepare("SELECT count(*) n FROM shop_orders WHERE store='mate'").get().n,1);
  assert.equal((await run(b,'note',{peer:user(a),stamp:'heart',body:'파이팅'})).status,200);
  await run(a,'invite',{peer:user(c)});await run(c,'accept');
  assert.equal((await read(c)).members.find(m=>m.id===user(c)).seat,2);
  assert.equal((await run(c,'delete')).status,403);
  assert.equal((await read(c)).notes.length,0);assert.equal((await read(a)).notes.length,1);
  const cmd={op:'start',session:crypto.randomUUID(),video:'abc01234567',live:false,playing:true,position:1,rate:1};
  assert.equal((await run(a,'screen',{cmd})).data.screen.mine,1);
  assert.equal((await read(b)).screen.video,cmd.video);
  await run(b,'screen',{cmd:{op:'stop',session:cmd.session}});
  assert.equal((await read(b)).screen.mine,0);
  await run(a,'exit');assert.equal((await read(b)).screen,null);
  await run(b,'leave');assert.equal((await run(b,'read')).status,403);
  await run(a,'invite',{peer:user(b)});
  await run(a,'screen',{cmd});
  const other=crypto.randomUUID();
  await run(a,'create',{room:other,name:'다른 방'});
  assert.equal((await run(a,'delete')).status,200);
  for(const table of ['mate_members','mate_screens','mate_notes','mate_pieces','mate_rounds']){
    assert.equal(db.prepare('SELECT count(*) n FROM '+table+' WHERE room=?').get(room).n,0);
  }
  assert.equal((await run(c,'read')).status,403);
  assert.equal((await run(b,'accept')).status,409);
  assert.equal((await run(a,'read',{room:other})).status,200);
  assert.equal(db.prepare("SELECT count(*) n FROM shop_orders WHERE store='mate'").get().n,1);
  assert.equal((await calendar(b)).filter(e=>e.type==='checkin').length,1);
});

test('group pomodoro starts only consenting members together, pays once, rests, and handles interruption',async t=>{
  t.mock.timers.enable({apis:['Date'],now:Date.parse('2027-03-13T20:00:00Z')});
  const {db,call,signup}=fixture(t);
  const room=crypto.randomUUID(),tab=crypto.randomUUID(),users=[];
  const run=(i,action,p={})=>call('/study',{op:'mates',room,tab,action,owner:users[i].data.account.id,...p},users[i].cookie);
  const read=async i=>(await run(i,'read')).data;
  const tasks=[],board=async i=>(await call('/study',undefined,users[i].cookie)).data;
  for(let i=0;i<=6;i++){
    users.push(await signup('pomo_mate_'+i));
    if(!i)await run(0,'create',{name:'하나둘'});
    else{
      const invite=await run(0,'invite',{peer:users[i].data.account.id});
      if(i===6){assert.equal(invite.status,409);break;}
      assert.equal((await run(i,'accept')).status,200);
    }
    tasks.push(crypto.randomUUID());
    await call('/study',{op:'add',body:'공부 '+i,id:tasks[i]},users[i].cookie);
  }
  assert.equal((await run(1,'propose',{minutes:5})).status,400);
  assert.equal((await run(1,'propose',{minutes:10})).status,200);
  let proposal=(await read(0)).room.proposal;
  const ready=i=>run(i,'ready',{proposal,task:tasks[i]});
  const start=i=>run(i,'start',{proposal});
  await ready(0);assert.equal((await start(0)).status,409);
  assert.equal((await run(1,'ready',{proposal,task:tasks[0]})).status,409);
  for(let i=1;i<6;i++)assert.equal((await ready(i)).status,200);
  assert.equal((await start(0)).status,200);
  assert.equal((await start(1)).status,409);
  const state=await read(4);
  assert.deepEqual(state.members.map(m=>m.seat),[1,2,3,4,5,6]);
  assert.equal((await run(0,'delete')).status,409);
  assert.equal((await read(0)).runs.length,6);
  assert.equal(state.runs.length,6);
  assert.equal(new Set((await board(1)).tasks.map(t=>t.ends_at)).size,1);
  assert.equal(state.round.ends,Date.now()+600000);
  t.mock.timers.tick(600001);
  assert.equal((await read(3)).round.won,1);
  assert.equal((await board(1)).inbox.balance,150);
  assert.equal((await board(2)).plan.sessions,1);
  assert.equal(db.prepare("SELECT count(*) n FROM plan_credits WHERE kind='team'").get().n,6);
  assert.equal((await run(0,'propose',{minutes:25})).status,409);
  t.mock.timers.tick(300000);
  await run(0,'propose',{minutes:45});proposal=(await read(0)).room.proposal;
  await ready(0);await ready(1);await ready(2);await run(2,'ready',{proposal,task:null});
  await call('/study',{op:'start',id:tasks[1]},users[1].cookie);
  assert.equal((await start(0)).status,409);
  assert.equal((await board(0)).tasks.find(t=>t.mine).timer_state,'finished');
  await call('/study',{op:'reset',id:tasks[1]},users[1].cookie);
  assert.equal((await start(0)).status,200);
  assert.equal((await read(1)).runs.length,2);
  await call('/study',{op:'pause',id:tasks[0]},users[0].cookie);
  t.mock.timers.tick(2700000);
  assert.equal((await read(1)).round.won,0);
  assert.equal((await board(1)).inbox.balance,600);
  assert.equal((await board(2)).inbox.balance,150);
  assert.equal((await read(1)).stats.minutes,10);
  assert.deepEqual((await read(1)).stats.history,[{day:'2027-03-13',minutes:10}]);
  t.mock.timers.tick(48*3600000);
  assert.deepEqual((await read(1)).stats.history,[]);
  assert.equal((await read(1)).stats.wins,1);
  assert.equal((await run(0,'delete')).status,200);
  assert.equal(db.prepare('SELECT count(*) n FROM mate_runs').get().n,0);
  assert.equal(db.prepare('SELECT count(*) n FROM mate_rounds').get().n,0);
  assert.equal((await board(1)).inbox.balance,600);
  assert.equal((await board(1)).plan.rooms.length,0);
});
