import { balanceSQL } from './shop.mjs';
import releases from './releases.json' with { type: 'json' };

// Old deposits have a fixed $250 constraint. Keep them immutable and readable in the same feed.
const offset=4294967296;
const deposits=`(SELECT id,account_id,amount,earned_at,title,seen,'focus' AS kind FROM bank_entries
  UNION ALL SELECT id+${offset},account_id,amount,earned_at,title,seen,kind FROM plan_credits)`;
const latest = releases[0].id;
const query = (db, sql, ...params) => db.prepare(sql).bind(...params);
async function rows(db, sql, ...params) {
  return (await db.batch([query(db, sql, ...params)]))[0].results;
}

// The private poll distinguishes incoming messages from replies without including DM contents.
export function inboxStatus(db, id) {
  return query(db, `SELECT
    (${balanceSQL}) AS balanceCents,
    (SELECT count(*) FROM ${deposits} WHERE account_id=? AND seen=0) AS bankUnread,
    (SELECT max(id) FROM ${deposits} WHERE account_id=?) AS bankLast,
    (SELECT json_object('kind',kind,'title',title,'amount',amount) FROM ${deposits} WHERE account_id=? ORDER BY id DESC LIMIT 1) AS deposit,
    (SELECT max(day) FROM workout_rewards WHERE account_id=?) AS lastWorkout,
    (SELECT count(*) FROM accounts) AS directorySize,
    (SELECT release_id FROM update_receipts WHERE account_id=?) AS mailRead,
    (SELECT count(*) FROM direct_messages WHERE recipient_id=? AND seen=0) AS unread,
    (SELECT max(id) FROM direct_messages WHERE sender_id=?) AS sentId,
    (SELECT json_object('id',m.id,'name',a.name,'kind',a.kind,'seen',m.seen,'human',a.human)
      FROM direct_messages m JOIN accounts a ON a.id=m.sender_id
      WHERE m.recipient_id=? ORDER BY m.id DESC LIMIT 1) AS incoming`, id, id, id, id, id, id, id, id, id, id);
}
export function inboxSummary(status) {
  const {sentId, incoming, deposit, ...badges} = status || {};
  const received = incoming ? palmHuman.profile(JSON.parse(incoming)) : null;
  return { deposit:deposit?JSON.parse(deposit):null,release:latest, ...badges, balance:(badges.balanceCents || 0)/100,
    received, lastId:Math.max(sentId || 0, received?.id || 0) };
}

export async function inboxRoute(db, account, data, reply, error) {
  if (!data) return reply({ releases });
  if (!account) return error('먼저 로그인해 주세요.', 401);
  const me = account.id;
  // A tab with an old account must not send, read or acknowledge as the new account.
  if (data.owner !== me) return error('계정이 바뀌었어요. 메시지를 다시 열어 주세요.', 409);
  if (data.op === 'bank') {
    const before = data.before ?? {time:Number.MAX_SAFE_INTEGER,id:Number.MAX_SAFE_INTEGER};
    if (!Number.isSafeInteger(before.time) || !Number.isSafeInteger(before.id)) return error('거래 위치를 확인해 주세요.');
    // Keep deposit IDs for read receipts. Purchases and workouts get distinct negative pagination IDs.
    const [page, totals] = await db.batch([query(db, `SELECT * FROM (
      SELECT id,title,amount,earned_at FROM ${deposits} WHERE account_id=?
      UNION ALL SELECT -2*id,title,-cost_cents/100.0,purchased_at FROM shop_orders WHERE account_id=?
      UNION ALL SELECT 1-2*id,'오늘 운동 완료',amount,earned_at FROM workout_rewards WHERE account_id=?
    ) WHERE (earned_at,id)<(?,?) ORDER BY earned_at DESC,id DESC LIMIT 21`, me,me,me,before.time,before.id),
      inboxStatus(db,me)]);
    const {balanceCents,bankLast} = totals.results[0];
    return reply({history:page.results.slice(0,20), more:page.results.length>20, balance:balanceCents/100, bankLast});
  }
  if (data.op === 'bankRead') {
    if (!Number.isSafeInteger(data.through) || data.through <= 0) return error('입금 내역을 확인해 주세요.');
    await db.batch([query(db,'UPDATE bank_entries SET seen=1 WHERE account_id=? AND id<=? AND seen=0',me,data.through),
      query(db,'UPDATE plan_credits SET seen=1 WHERE account_id=? AND id<=? AND seen=0',me,data.through-offset)]);
    return reply({ok:true});
  }
  if (data.op === 'mail') {
    if (!releases.some(item => item.id === data.release)) return error('업데이트를 확인해 주세요.');
    await rows(db, `INSERT INTO update_receipts(account_id,release_id) VALUES(?,?)
      ON CONFLICT(account_id) DO UPDATE SET release_id=max(release_id,excluded.release_id)`, me, data.release);
    return reply({ ok: true });
  }
  if (data.op === 'contacts') {
    const contacts = await rows(db, `WITH recent AS (
      SELECT CASE WHEN sender_id=? THEN recipient_id ELSE sender_id END AS peer, max(id) AS last_id,
        sum(CASE WHEN recipient_id=? AND seen=0 THEN 1 ELSE 0 END) AS unread
      FROM direct_messages WHERE sender_id=? OR recipient_id=? GROUP BY peer
    )
    SELECT a.id,a.username,a.name,a.kind,a.outfit,a.human,CASE WHEN m.photo_id IS NOT NULL THEN '📷 사진' ELSE m.body END AS preview,m.sent_at,
      m.sender_id=? AS mine,coalesce(r.unread,0) AS unread
    FROM accounts a LEFT JOIN recent r ON r.peer=a.id
    LEFT JOIN direct_messages m ON m.id=r.last_id
    WHERE a.id<>? ORDER BY r.last_id DESC,a.name,a.username`, me, me, me, me, me, me);
    return reply({ contacts: contacts.map(p => palmHuman.profile({ ...p, outfit: JSON.parse(p.outfit) })) });
  }
  const peer = data.peer;
  const validId = id => typeof id === 'string' && /^[a-f0-9-]{36}$/.test(id);
  if (!validId(peer) || peer === me) return error('친구 계정을 선택해 주세요.');
  if (data.op === 'thread') {
    const before = data.before ?? Number.MAX_SAFE_INTEGER;
    if (!Number.isSafeInteger(before) || before <= 0) return error('잘못된 대화 위치예요.');
    const messages = await rows(db, `SELECT id,body,photo_id,sent_at,sender_id=? AS mine
      FROM direct_messages WHERE ((sender_id=? AND recipient_id=?) OR (sender_id=? AND recipient_id=?))
      AND id<? ORDER BY id DESC LIMIT 41`, me, me, peer, peer, me, before);
    return reply({ messages: messages.slice(0,40).reverse(), more: messages.length > 40 });
  }
  if (data.op === 'read') {
    if (!Number.isSafeInteger(data.through) || data.through <= 0) return error('잘못된 대화 위치예요.');
    await rows(db, `UPDATE direct_messages SET seen=1 WHERE recipient_id=? AND sender_id=? AND seen=0 AND id<=?`, me, peer, data.through);
    return reply({ ok: true });
  }
  if (data.op !== 'send') return error('알 수 없는 동작이에요.');
  const body = typeof data.body === 'string' ? data.body.trim() : '';
  const photo = data.photoId ?? null;
  if (photo !== null && (!validId(photo) ||
    !(await rows(db, 'SELECT 1 FROM album_photos WHERE owner_id=? AND id=?', me,photo)).length))
    return error('내 앨범의 사진만 보낼 수 있어요.',403);
  const stored = body || (photo ? '사진' : '');
  if (!stored || body.length > 500 || body.includes('\0') || !validId(data.clientId)) return error('메시지를 1~500자로 적어 주세요.');
  if (!(await rows(db, 'SELECT 1 FROM accounts WHERE id=?', peer)).length) return error('친구 계정을 찾지 못했어요.', 404);
  // A retry of the same send must not create a second bubble.
  const now = Date.now();
  const result = await db.batch([
    query(db, `INSERT OR IGNORE INTO direct_messages(sender_id,recipient_id,client_id,body,sent_at,photo_id)
      SELECT ?,?,?,?,?,? WHERE (SELECT count(*) FROM direct_messages WHERE sender_id=? AND sent_at>?)<60`,
      me, peer, data.clientId, stored, now, photo, me, now - 60000),
    query(db, `SELECT id FROM direct_messages WHERE sender_id=? AND client_id=? AND recipient_id=? AND body=? AND photo_id IS ?`,
      me, data.clientId, peer, stored, photo),
  ]);
  const sent = result[1].results[0];
  return sent ? reply(sent) : error('잠시 후 다시 보내 주세요.', 429);
}
