import { scryptAsync } from '@noble/hashes/scrypt.js';

import { mateRoute, settleRounds } from './mates.mjs';
import { petRoute } from './pets.mjs';
import { studioRoute } from './studio.mjs';
import '../human-model.js';
import { agendaRoute } from './agenda.mjs';
import { calendarRoute, campusDay } from './calendar.mjs';
import { shopRoute, variants, ownedFor } from './shop.mjs';
import { photosRoute, photoLimit } from './photos.mjs';
import { inboxRoute, inboxStatus, inboxSummary } from './inbox.mjs';

import { sharingAction, visibleScope, reactionsSQL } from './sharing.mjs';
import { periods, currentGoals, goalRewards, planAction, plannerQueries, plannerState } from './planner.mjs';
const SESSION_AGE = 30 * 86400;
const encoder = new TextEncoder();
const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
const unhex = text => Uint8Array.from(text.match(/../g) || [], pair => parseInt(pair, 16));
const query = (DB, sql, ...args) => DB.prepare(sql).bind(...args);
async function rows(DB, sql, ...args) { return (await DB.batch([query(DB, sql, ...args)]))[0].results; }
// Shared profile and live-room validation. Dresses occupy both clothing slots.
const classicColors = ['black', 'navy', 'pink', 'yellow'];
const boutiqueColors = [...classicColors, 'ivory', 'camel'];
const wardrobe = {
  cap: classicColors, top: classicColors, leggings: classicColors, pants: classicColors,
  skirt: classicColors, tote: ['taupe'], trench: boutiqueColors, shortCoat: boutiqueColors,
  bowDress: boutiqueColors, slipDress: boutiqueColors, hoodie: boutiqueColors, tube: boutiqueColors,
};
export function validOutfit(outfit) {
  if (!outfit || typeof outfit !== 'object' || Array.isArray(outfit)) return false;
  const oneOf = keys => keys.filter(key => Object.hasOwn(outfit, key)).length <= 1;
  return Object.entries(outfit).every(([item, color]) => Object.hasOwn(wardrobe,item) && wardrobe[item].includes(color)) &&
    oneOf(['leggings','pants','skirt','bowDress','slipDress']) &&
    oneOf(['top','tube','hoodie','bowDress','slipDress']) &&
    oneOf(['trench','shortCoat','hoodie']);
}
const publicAccount = a => a ? palmHuman.profile({ id:a.id, username:a.username, name:a.name, kind:a.kind, outfit:JSON.parse(a.outfit), human:a.human }) : null;
function rawSession(req) {
  const token = req.headers.get('cookie')?.split(';').map(s => s.trim()).find(s => s.startsWith('quadSession='))?.slice(12);
  return /^[a-f0-9]{64}$/.test(token || '') ? token : '';
}
async function digest(token) { return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(token)))); }
export async function currentAccount(req, DB) {
  const token = rawSession(req);
  if (!token) return null;
  const found = await rows(DB, 'SELECT a.id,a.username,a.name,a.kind,a.outfit,a.human,a.closet FROM accounts a JOIN account_sessions s ON s.account_id=a.id WHERE s.token_hash=? AND s.expires_at>?', await digest(token), Date.now());
  return found[0] || null;
}
function sessionCookie(value, age = SESSION_AGE) {
  return `quadSession=${value}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${age}`;
}
async function newSession(req, DB, accountId) {
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  const old = rawSession(req);
  const batch = [query(DB, 'DELETE FROM account_sessions WHERE expires_at<?', Date.now())];
  if (old) batch.push(query(DB, 'DELETE FROM account_sessions WHERE token_hash=?', await digest(old)));
  batch.push(query(DB, 'INSERT INTO account_sessions(token_hash,account_id,expires_at) VALUES(?,?,?)', await digest(token), accountId, Date.now() + SESSION_AGE * 1000));
  await DB.batch(batch);
  return sessionCookie(token);
}
// OWASP's scrypt configuration: 32 MiB, three passes. Passwords are never stored or returned.
const hashPassword = (password, salt) => scryptAsync(password, unhex(salt), { N: 32768, r: 8, p: 3, dkLen: 32, maxmem: 64 * 1024 * 1024, asyncTick: 8 });
function sameHash(a, b) {
  let difference = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) difference |= a[i] ^ (b[i] || 0);
  return difference === 0;
}
async function limited(req, DB, username) {
  const now = Date.now(), start = now - now % 300000;
  const keys = [['user:' + username, 10]];
  // Only use the provider-set client address, never an untrusted forwarded header.
  const ip = req.headers.get('cf-connecting-ip');
  if (ip) keys.push(['ip:' + ip, 40]);
  const batch = [query(DB, 'DELETE FROM auth_limits WHERE window_start<?', start)];
  for (const [key] of keys) batch.push(query(DB, 'INSERT INTO auth_limits(key,window_start,attempts) VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN window_start=? THEN attempts+1 ELSE 1 END,window_start=?', key, start, start, start));
  for (const [key] of keys) batch.push(query(DB, 'SELECT attempts FROM auth_limits WHERE key=?', key));
  const result = await DB.batch(batch);
  return keys.some(([, limit], i) => result[1 + keys.length + i].results[0].attempts > limit);
}
function safeOrigin(req) {
  const origin = req.headers.get('origin');
  if (!origin) return req.headers.get('sec-fetch-site') !== 'cross-site';
  if (origin === new URL(req.url).origin) return true;
  // Vercel's same-origin API rewrite forwards its original Origin.
  if (origin === 'https://yoyoyo-one.vercel.app') return true;
  try {
    const a = new URL(origin), b = new URL(req.url);
    return ['localhost', '127.0.0.1', '[::1]'].includes(b.hostname) && a.hostname === b.hostname && ['5500', '5501'].includes(a.port);
  } catch { return false; }
}
// The credit and the timer transition share a transaction. Any poll can settle
// an offline user's timer. Resetting or deleting the task never deletes a deposit.
function settleTimers(DB, now) {
  return [
    query(DB, `INSERT OR IGNORE INTO plan_credits(account_id,kind,ref,title,earned_at,amount)
      SELECT account_id,'focus',id||':'||ends_at,body,ends_at,minutes*10 FROM tasks
      WHERE account_id IS NOT NULL AND timer_state='running' AND ends_at>0 AND ends_at<=?`, now),
    query(DB, "UPDATE tasks SET timer_state='finished',ends_at=0,remaining_ms=0,sessions=sessions+1 WHERE timer_state='running' AND ends_at<=?", now),
    ...settleRounds((...args)=>query(DB,...args),now),
  ];
}
// At campus midnight yesterday's completions leave the board without erasing their history.
// Older completed tasks have no reliable finish time. They live in the calendar
// under the creation date and no longer consume an active task slot.
const onBoard = today=>`archived=0 AND (scope IS NOT NULL OR done=0 OR completed_on>=? OR account_id IS NULL) AND (${currentGoals(today)} OR timer_state IN ('running','paused'))`;
export async function studyBoard(DB, account) {
  const now = Date.now(), today = campusDay(now);
  const settlement=settleTimers(DB,now);
  const result = await DB.batch([
    ...settlement,
    query(DB, 'DELETE FROM tasks WHERE account_id IS NULL AND t<?', now - 86400000),
    query(DB, `SELECT t.id,t.body,t.done,t.timer_state,t.ends_at,t.remaining_ms,t.sessions,a.share_focus,t.account_id,t.minutes,t.scope,t.period,t.slot,
      CASE WHEN t.account_id=? THEN t.parent_goal END AS parent_goal,${reactionsSQL},
      COALESCE(a.name,t.name) AS name,COALESCE(a.kind,0) AS kind,a.username,
      CASE WHEN t.account_id=? THEN 1 ELSE 0 END AS mine
      FROM tasks t LEFT JOIN accounts a ON a.id=t.account_id WHERE ${onBoard(today)}
      AND (t.scope IS NULL OR t.account_id=? OR (?<>'' AND ${visibleScope('t.scope')}))
      ORDER BY mine DESC,t.t DESC LIMIT 2000`, account?.id||'',account?.id||'',account?.id||'',today,account?.id||'',account?.id||''),
    query(DB, 'SELECT DISTINCT a.id,a.username,a.name,a.kind,a.outfit,a.human FROM accounts a WHERE a.id=? OR EXISTS(SELECT 1 FROM tasks t WHERE t.account_id=a.id) OR EXISTS(SELECT 1 FROM workout_rewards w WHERE w.account_id=a.id) OR EXISTS(SELECT 1 FROM bank_entries b WHERE b.account_id=a.id) OR EXISTS(SELECT 1 FROM guests g WHERE g.account_id=a.id AND g.t>?) ORDER BY a.name LIMIT 200', account?.id || '', now - 3600000),
    ...(account ? [inboxStatus(DB, account.id),...plannerQueries(DB,account.id,today,now)] : []),
  ]);
  const [tasks,members,status,...plan]=result.slice(settlement.length+1);
  for(const t of tasks.results){
    // Retain the existing live-study indicator. Never leak completion history.
    if(!t.mine && t.share_focus===0){
      t.sessions=0;
      if(t.timer_state==='finished'){t.timer_state='idle';t.remaining_ms=t.minutes*60000;}
    }
    delete t.share_focus;
  }
  return { today, plan:account?plannerState(plan,today):null, owned: account ? ownedFor(account) : [], inbox: inboxSummary(status?.results[0]), account: publicAccount(account), tasks: tasks.results, members: members.results.map(publicAccount), t: now };
}
export async function studyRoute(req, DB, bucket) {
  const path = new URL(req.url).pathname;
  const photoPath = path.startsWith('/photos/');
  if (!photoPath && path !== '/photos' && !path.startsWith('/auth/') && path !== '/study' && path !== '/inbox' && path !== '/shop' && path !== '/calendar' && path !== '/studio' && path !== '/pets') return null;
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  const reply = (body, status = 200, extra = {}) => Response.json(body, { status, headers: { ...headers, ...extra } });
  const error = (message, status = 400) => reply({ error: message }, status);
  if (!safeOrigin(req)) return error('허용되지 않은 요청이에요.', 403);
  const origin = req.headers.get('origin');
  if (origin) Object.assign(headers, { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true', Vary: 'Origin' });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...headers, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' } });
  if (req.method === 'GET') {
    if (path === '/shop') return shopRoute(DB, null, null, reply, error);
    if (path === '/inbox') return inboxRoute(DB, null, null, reply, error);
    const account = await currentAccount(req, DB);
    if (photoPath) return photosRoute(DB, bucket, account, null, path.slice(8), headers, reply, error);
    if (path === '/auth/me') return reply({ account: publicAccount(account) });
    if (path === '/study') return reply(await studyBoard(DB, account));
    return error('찾을 수 없어요.', 404);
  }
  if (req.method !== 'POST') return error('허용되지 않은 요청이에요.', 405);
  if (!req.headers.get('content-type')?.startsWith('application/json')) return error('JSON 요청이 필요해요.', 415);
  const maxBytes = path === '/photos' ? photoLimit : 4096;
  if (Number(req.headers.get('content-length')) > maxBytes) return error('요청이 너무 길어요.', 413);
  let data;
  try {
    const body = await req.text();
    if (encoder.encode(body).length > maxBytes) return error('요청이 너무 길어요.', 413);
    data = JSON.parse(body);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return error('잘못된 요청이에요.');
  } catch { return error('잘못된 요청이에요.'); }
  if (path === '/auth/signup' || path === '/auth/login') {
    const username = typeof data.username === 'string' ? data.username.trim().toLowerCase() : '';
    const password = data.password;
    if (!/^[a-z0-9_]{3,24}$/.test(username)) return error('아이디는 영문, 숫자, 밑줄로 3~24자 입력해 주세요.');
    if (typeof password !== 'string' || password.length < 10 || password.length > 128 || encoder.encode(password).length > 512) return error('비밀번호는 10~128자로 입력해 주세요.');
    if (await limited(req, DB, username)) return error('시도가 너무 많아요. 5분 뒤 다시 시도해 주세요.', 429);
    let account = (await rows(DB, 'SELECT * FROM accounts WHERE username=?', username))[0];
    if (path === '/auth/signup') {
      if (account) return error('이미 사용 중인 아이디예요.', 409);
      if (data.outfit !== undefined && !validOutfit(data.outfit)) return error('의상과 색상을 확인해 주세요.');
      if (data.outfit && Object.keys(data.outfit).length) return error('옷은 가입한 후 매장에서 구매해 주세요.',403);
      const salt = hex(crypto.getRandomValues(new Uint8Array(16))), hash = hex(await hashPassword(password, salt));
      const accountId = crypto.randomUUID(), name = typeof data.name === 'string' ? data.name.trim().slice(0, 16) || username : username;
      const kind = palmHuman.validKind(data.kind) ? data.kind : 0;
      if(data.human!==undefined&&!palmHuman.valid(data.human))return error('캐릭터 설정을 확인해 주세요.');
      await rows(DB, 'INSERT OR IGNORE INTO accounts(id,username,name,kind,password_salt,password_hash,created_at,outfit,human) VALUES(?,?,?,?,?,?,?,?,?)', accountId, username, name, kind, salt, hash, Date.now(), JSON.stringify(data.outfit || {}),kind===7?palmHuman.encoded(data.human):null);
      account = (await rows(DB, 'SELECT id,username,name,kind,outfit,human FROM accounts WHERE id=?', accountId))[0];
      if (!account) return error('이미 사용 중인 아이디예요.', 409);
    } else {
      const hash = await hashPassword(password, account?.password_salt || '00000000000000000000000000000000');
      if (!account || !sameHash(hash, unhex(account.password_hash))) return error('아이디 또는 비밀번호를 확인해 주세요.', 401);
    }
    return reply({ account: publicAccount(account) }, 200, { 'Set-Cookie': await newSession(req, DB, account.id) });
  }
  if (path === '/auth/logout') {
    const token = rawSession(req);
    if (token) await rows(DB, 'DELETE FROM account_sessions WHERE token_hash=?', await digest(token));
    return reply({ account: null }, 200, { 'Set-Cookie': sessionCookie('', 0) });
  }
  const account = await currentAccount(req, DB);
  if (path === '/calendar') {
    if (data.op === 'agenda') {
      if (!account || data.owner !== account.id) return error('계정을 다시 확인해 주세요.',401);
      if (['report','read','shared'].includes(data.action)) await DB.batch(settleTimers(DB,Date.now()));
      return agendaRoute(DB,account.id,data,reply,error);
    }
    if (data.op === 'month') await DB.batch(settleTimers(DB, Date.now()));
    return calendarRoute(DB, account, data, reply, error);
  }
  if (!account) return error('먼저 로그인해 주세요.', 401);
  if (path === '/pets') {
    if(['adopt','list','supply'].includes(data.op))await DB.batch(settleTimers(DB,Date.now()));
    return petRoute(DB,account.id,data,reply,error);
  }
  if (path === '/studio' && ['inventory','buy'].includes(data.op)) await DB.batch(settleTimers(DB, Date.now()));
  if (path === '/studio') return studioRoute(DB, account, data, reply, error);
  if (path === '/photos') return photosRoute(DB, bucket, account, data, null, headers, reply, error);
  if (path === '/inbox') return inboxRoute(DB, account, data, reply, error);
  if (path === '/shop') {
    if ((data.store === 'alo' || data.store === 'aritzia') && !validOutfit(data.outfit)) return error('의상과 색상을 확인해 주세요.');
    await DB.batch(settleTimers(DB, Date.now()));
    return shopRoute(DB, account, data, reply, error);
  }
  if (path === '/auth/profile') {
    if (data.owner !== undefined && data.owner !== account.id) return error('계정이 바뀌었어요. 옷장을 다시 열어 주세요.',409);
    if (typeof data.name !== 'string' || !data.name.trim() || !palmHuman.validKind(data.kind)) return error('이름과 캐릭터를 확인해 주세요.');
    account.name = data.name.trim().slice(0, 16); account.kind = data.kind;
    if(data.human!==undefined&&!palmHuman.valid(data.human))return error('캐릭터 설정을 확인해 주세요.');
    // A non-null human profile permanently marks the one free initial hairstyle.
    const previous=account.human;
    let human=null;
    if(account.kind===7){
      const old=palmHuman.profile(account).human;
      const next={...old,...data.human};
      if(previous&&palmHuman.bill(old,next).cents)return error('헤어 변경은 쇼핑센터 미용실에서 결제해 주세요.',403);
      human=palmHuman.encoded(next);
    }
    const guardedUpdate=async(sql,...params)=>{
      const updated=await rows(DB,sql+' AND human IS ? RETURNING id',...params,previous);
      return updated.length>0;
    };
    let saved;
    if (data.outfit !== undefined && !validOutfit(data.outfit)) return error('의상과 색상을 확인해 주세요.');
    if (data.outfit !== undefined) {
      const owned = ownedFor(account);
      if (!variants(data.outfit).every(key => owned.includes(key))) return error('먼저 이 색상을 구매해 주세요.',403);
      account.outfit = JSON.stringify(data.outfit);
      saved=await guardedUpdate('UPDATE accounts SET name=?,kind=?,human=coalesce(?,human),closet=coalesce(closet,?),outfit=? WHERE id=?',
        account.name, account.kind, human, JSON.stringify(owned), account.outfit, account.id);
    } else {
      saved=await guardedUpdate('UPDATE accounts SET name=?,kind=?,human=coalesce(?,human) WHERE id=?', account.name, account.kind, human, account.id);
    }
    if(!saved)return error('다른 창에서 캐릭터가 변경됐어요. 다시 열어 주세요.',409);
    if(human)account.human=human;
    return reply({ account: publicAccount(account) });
  }
  if (path !== '/study') return error('찾을 수 없어요.', 404);
  const { op, id } = data;
  if (data.owner!==undefined && data.owner!==account.id)return error('계정이 바뀌었어요.',409);
  const now = Date.now(), today = campusDay(now);
  await DB.batch(settleTimers(DB, now));
  if(op==='mates'){
    if(data.owner!==account.id)return error('계정을 확인해 주세요.',409);
    return mateRoute(DB,account.id,data,now,today,reply,error);
  }
  if(op==='sharing'||op==='reaction'){
    if(data.owner!==account.id)return error('계정을 확인해 주세요.',409);
    const failure=await sharingAction((...args)=>rows(DB,...args),account.id,data,error);
    return failure||reply(await studyBoard(DB,account));
  }
  if(['goal','carry','invite','decline','accept','coffee','encourage','pickup'].includes(op)){
    const result=await planAction(DB,account,data,now,today,error);
    if(result instanceof Response)return result;
    return reply({...(await studyBoard(DB,account)),result});
  }
  if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/.test(id)) return error('할 일을 확인해 주세요.');
  if (op === 'break') {
    if(data.owner!==account.id)return error('계정을 다시 확인해 주세요.',409);
    const owner=account.id;
    // One private, unpaid break per account. Only the server chooses its length.
    // An old tab can never pause or cancel a replacement break.
    if(data.action==='start'){
      const result=await rows(DB,`INSERT INTO study_breaks(account_id,id,ends_at)
        SELECT ?,?,? WHERE NOT EXISTS (SELECT 1 FROM tasks WHERE account_id=? AND timer_state='running')
        ON CONFLICT(account_id) DO UPDATE SET id=excluded.id,ends_at=excluded.ends_at,remaining_ms=0
        WHERE study_breaks.id<>excluded.id AND study_breaks.ends_at>0 AND study_breaks.ends_at<=?
        RETURNING id`,owner,id,now+300000,owner,now);
      if(!result.length){
        const previous=await rows(DB,'SELECT id FROM study_breaks WHERE account_id=?',owner);
        if(previous[0]?.id!==id)return error('진행 중인 집중 또는 휴식 타이머가 있어요.',409);
      }
    }else if(data.action==='pause'){
      await rows(DB,'UPDATE study_breaks SET remaining_ms=ends_at-?,ends_at=0 WHERE account_id=? AND id=? AND ends_at>?',now,owner,id,now);
    }else if(data.action==='resume'){
      await rows(DB,'UPDATE study_breaks SET ends_at=?+remaining_ms,remaining_ms=0 WHERE account_id=? AND id=? AND ends_at=0',now,owner,id);
    }else if(data.action==='stop'){
      await rows(DB,'DELETE FROM study_breaks WHERE account_id=? AND id=?',owner,id);
    }else return error('휴식 타이머 동작을 확인해 주세요.');
  } else if (op === 'add') {
    if (typeof data.body !== 'string' || !data.body.trim() || data.body.length > 90) return error('할 일을 1~90자로 적어 주세요.');
    const existing = (await rows(DB, 'SELECT id,account_id FROM tasks WHERE id=?', id))[0];
    if (existing && existing.account_id !== account.id) return error('저장하지 못했어요.', 409);
    if (!existing) {
      const added = await rows(DB, `INSERT INTO tasks(id,owner,name,body,t,account_id) SELECT ?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM tasks WHERE account_id=? AND scope IS NULL AND ${onBoard(today)})<50 RETURNING id`, id, 'acct:' + account.id, account.name, data.body.trim(), now, account.id, account.id, today);
      if (!added.length) return error('할 일은 한 사람당 50개까지 저장할 수 있어요.', 409);
    }
  } else {
    const task = (await rows(DB, `SELECT * FROM tasks WHERE id=? AND account_id=? AND ${onBoard(today)}`, id, account.id, today))[0];
    if (!task) return error('내 할 일만 수정할 수 있어요.', 403);
    if(task.scope&&periods(today)[task.scope]!==task.period&&!['pause','reset','start'].includes(op))return error('이전 기간의 목표예요.',409);
    const q = (sql, ...args) => query(DB, sql, ...args);
    if (op === 'start') {
      const minutes=data.minutes===undefined?25:data.minutes;
      if(![10,25,45].includes(minutes))return error('10분, 25분, 45분 중 선택해 주세요.');
      if (task.done) return error('완료한 할 일은 완료 취소 후 시작해 주세요.');
      // SQL uses the latest row state inside the batch, so retries do not extend a running timer.
      await DB.batch([
        q("UPDATE tasks SET remaining_ms=MAX(0,ends_at-?),ends_at=0,timer_state='paused' WHERE account_id=? AND timer_state='running' AND id<>?", now, account.id, id),
        q("UPDATE tasks SET minutes=CASE WHEN timer_state='paused' THEN minutes ELSE ? END,ends_at=?+CASE WHEN timer_state='paused' AND remaining_ms>0 THEN remaining_ms ELSE ? END,remaining_ms=CASE WHEN timer_state='paused' AND remaining_ms>0 THEN remaining_ms ELSE ? END,timer_state='running' WHERE id=? AND account_id=? AND timer_state<>'running' AND done=0 AND archived=0", minutes,now,minutes*60000,minutes*60000,id,account.id),
        q("DELETE FROM study_breaks WHERE account_id=? AND EXISTS(SELECT 1 FROM tasks WHERE account_id=? AND id=? AND timer_state='running')",account.id,account.id,id),
      ]);
    } else if (op === 'pause') await rows(DB, "UPDATE tasks SET remaining_ms=MAX(0,ends_at-?),ends_at=0,timer_state='paused' WHERE id=? AND account_id=? AND timer_state='running'", now, id, account.id);
    else if (op === 'reset') await rows(DB, "UPDATE tasks SET remaining_ms=minutes*60000,ends_at=0,timer_state='idle' WHERE id=? AND account_id=?", id, account.id);
    else if (op === 'done' || op === 'undo') {
      const done = op === 'done';
      await DB.batch([
        q("UPDATE tasks SET done=?,completed_on=?,remaining_ms=minutes*60000,ends_at=0,timer_state='idle' WHERE id=? AND account_id=? AND archived=0 AND done<>?",
          Number(done),done?today:null,id,account.id,Number(done)),
        ...(done&&task.scope?goalRewards(q,account.id,task.scope,today,now):[])
      ]);
    } else if (op === 'remove') {
      // Removing unfinished work created today cancels it. Historical days and completed work stay in the calendar.
      await DB.batch([
        q("UPDATE tasks SET archived=1,ends_at=0,timer_state='idle' WHERE id=? AND account_id=? AND (done=1 OR (scope IS NOT NULL AND sessions>0) OR ?<>?)",id,account.id,campusDay(task.t),today),
        q('DELETE FROM tasks WHERE id=? AND account_id=? AND archived=0',id,account.id)
      ]);
    }
    else return error('알 수 없는 동작이에요.');
  }
  return reply(await studyBoard(DB, account));
}
