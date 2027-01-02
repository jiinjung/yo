import { settingsSQL } from './sharing.mjs';
import { campusDay } from './calendar.mjs';
import { balanceSQL } from './shop.mjs';

const shift=(day,n)=>new Date(Date.parse(day)+86400000*n).toISOString().slice(0,10);
const valid=id=>typeof id==='string'&&/^[a-f0-9-]{36}$/.test(id);
const titles={day:'오늘',week:'이번 주',month:'이번 달'};
const prizes={day:500,week:2000,month:5000};
export function periods(day){
  return {day,week:shift(day,-((new Date(day).getUTCDay()+6)%7)),month:day.slice(0,7)};
}
// Only server-generated ISO dates enter this predicate. Old goals remain in the calendar.
export function currentGoals(day) {
  const {week,month}=periods(day);
  return `(scope IS NULL OR (scope='day' AND period='${day}') OR (scope='week' AND period='${week}') OR (scope='month' AND period='${month}'))`;
}
export function plannerQueries(db,owner,today,now) {
  const q=(sql,...params)=>db.prepare(sql).bind(...params);
  const start=Date.parse(today),p=periods(today);
  return [
    q(`SELECT kind,ref,amount,earned_at FROM plan_credits WHERE account_id=? AND
       (earned_at>=? OR kind='day' OR (kind='week' AND ref=?) OR (kind='month' AND ref=?))
       UNION ALL SELECT 'focus','',amount,earned_at FROM bank_entries WHERE account_id=? AND earned_at>=?
       UNION ALL SELECT 'workout',day,amount,earned_at FROM workout_rewards WHERE account_id=? AND day=?`,
       owner,start,p.week,p.month,owner,start,owner,today),
    q(`SELECT badge FROM plan_badges WHERE account_id=?`,owner),
    q(`SELECT id,body,period,carried_from,slot FROM tasks WHERE account_id=? AND scope='day' AND archived=0 AND done=0
       AND period IN (?,?) ORDER BY slot`,owner,shift(today,-1),shift(today,1)),
    q(`SELECT id,sender,peer,started,CASE WHEN sender=? THEN task END AS task FROM study_pairs WHERE day=? AND (sender=? OR peer=?) AND (started IS NOT NULL OR sent>?) ORDER BY sent DESC`,owner,today,owner,owner,now-300000),
    q(`SELECT receipt,a.name FROM shop_orders s JOIN accounts a ON s.account_id=a.id
       WHERE s.item=? AND s.store='coffeeGift' AND NOT EXISTS(SELECT 1 FROM coffee_pickups WHERE receipt=s.receipt) ORDER BY s.id`,owner),
    q('SELECT id,ends_at,remaining_ms FROM study_breaks WHERE account_id=?',owner),
    q(`SELECT (SELECT COUNT(*) FROM tasks WHERE account_id=? AND done=1 AND completed_on=?) AS finished,
       (SELECT COUNT(*) FROM pet_actions WHERE owner=? AND started>=?) AS care,
       (SELECT nickname FROM companions WHERE owner=? AND mode!='rest' ORDER BY mode='follow' DESC,adopted LIMIT 1) AS pet`,
       owner,today,owner,midnight(today),owner),
    q(`SELECT ${settingsSQL} FROM accounts WHERE id=?`,owner),
    q(`SELECT m.room AS id,r.name,m.seat,a.name AS inviter,r.founder,
        (SELECT count(seat) FROM mate_members WHERE room=r.id) AS size,
        (SELECT ends FROM mate_rounds WHERE room=r.id ORDER BY started DESC LIMIT 1) AS ends,
        CASE WHEN m.seat IS NOT NULL AND r.expires>? THEN r.proposal END AS proposal,
        (SELECT max(id) FROM mate_notes WHERE room=r.id AND recipient=m.member) AS lastNote
      FROM mate_members m JOIN mate_rooms r ON r.id=m.room JOIN accounts a ON a.id=m.inviter
      WHERE m.member=? ORDER BY m.seat IS NOT NULL,r.created DESC`,now,owner),
    q('SELECT mood,visible,entered FROM mate_checkins WHERE member=? AND day=?',owner,today)
  ];
}
// Narrow the Pacific midnight boundary using its two possible UTC offsets.
export function midnight(day){
  const seven=Date.parse(day)+7*3600000;
  return campusDay(seven)===day?seven:seven+3600000;
}
export function plannerState(results,today){
  const [credits,badges,adjacent,pairs,coffee,breaks,stats,sharing,rooms,checkins]=results.map(r=>r.results);
  const earnedDays=new Set(credits.filter(c=>c.kind==='day').map(c=>c.ref));
  let streak=0,day=earnedDays.has(today)?today:shift(today,-1);
  while(earnedDays.has(day)){streak++;day=shift(day,-1);}
  const current=periods(today),floor=midnight(today),entries=credits.filter(c=>c.earned_at>=floor);
  const focus=entries.filter(c=>c.kind==='focus');
  const lastFocusAt=credits.reduce((end,c)=>c.kind==='focus'?Math.max(c.earned_at,end):end,0);
  return {rooms,checkin:checkins[0]||null,sharing:sharing[0],current,streak,lastFocusAt,rest:breaks[0]||null,weekDays:Array.from({length:7},(_,i)=>shift(current.week,i)).filter(d=>earnedDays.has(d)),
    paid:credits.filter(c=>c.ref===(c.kind==='team'?today:current[c.kind])).map(c=>c.kind),
    badges:badges.map(b=>b.badge),adjacent,pairs,coffee,...stats[0],
    income:entries.reduce((sum,c)=>sum+c.amount,0),sessions:focus.length,minutes:focus.reduce((sum,c)=>sum+c.amount/10,0)};
}
function teamRewards(q,owner,today,now){
  return q(`INSERT OR IGNORE INTO plan_credits(account_id,kind,ref,title,earned_at,amount)
    SELECT d.account_id,'team',?,'스터디 메이트 · 같이 퇴근',?,250 FROM study_pairs p
    JOIN plan_credits d ON d.account_id IN (p.sender,p.peer) AND d.kind='day' AND d.ref=p.day
    WHERE p.started IS NOT NULL AND p.day=? AND ? IN(p.sender,p.peer)
      AND (SELECT COUNT(*) FROM plan_credits WHERE account_id IN(p.sender,p.peer) AND kind='day' AND ref=p.day)=2`,today,now,today,owner);
}
export function goalRewards(q,owner,scope,today,now){
  const period=periods(today)[scope];
  const bonus=q(`INSERT OR IGNORE INTO plan_credits(account_id,kind,ref,title,earned_at,amount)
    SELECT ?,?,?,?,?,? WHERE (SELECT count(*) FROM tasks WHERE account_id=? AND scope=? AND period=? AND done=1 AND archived=0)=3`,
    owner,scope,period,titles[scope]+' 목표 3개 달성',now,prizes[scope],owner,scope,period);
  if(scope!=='day')return [bonus];
  const badge=(key,n)=>q(`INSERT OR IGNORE INTO plan_badges(account_id,badge,day)
    SELECT ?,?,? WHERE (SELECT count(*) FROM plan_credits WHERE account_id=? AND kind='day' AND ref BETWEEN ? AND ?)=?`,
    owner,key,today,owner,shift(today,1-n),today,n);
  return [bonus,badge('starLamp',7),badge('crown',30),teamRewards(q,owner,today,now)];
}
export async function planAction(db,account,data,now,today,error){
  const q=(sql,...args)=>db.prepare(sql).bind(...args);
  const owner=account.id,{op,id,slot,scope,peer}=data;
  const conflict=()=>error('목록이 바뀌었어요. 다시 확인해 주세요.',409);
  if(data.owner!==owner || data.today!==today)return conflict();
  if(op==='goal'){
    const body=typeof data.body==='string'?data.body.trim():'';
    if(!Object.hasOwn(prizes,scope)||!Number.isInteger(slot)||slot<1||slot>3||!body||body.length>90||!valid(id))return error('목표를 1~90자로 입력해 주세요.');
    const period=periods(today)[scope],parent=data.parent||null;
    if(parent){
      const higher={day:'week',week:'month'}[scope];
      if(!higher||!valid(parent))return conflict();
      const [ref]=await db.batch([q(`SELECT id FROM tasks WHERE id=? AND account_id=? AND scope=? AND period=? AND archived=0`,parent,owner,higher,periods(today)[higher])]);
      if(!ref.results.length)return conflict();
    }
    const statement=data.edit?q(`UPDATE tasks SET body=?,parent_goal=? WHERE id=? AND account_id=? AND scope=? AND period=? AND slot=? AND archived=0 AND done=0 AND timer_state!='running' AND body=? RETURNING id`,
        body,parent,id,owner,scope,period,slot,String(data.previous)):
      q(`INSERT OR IGNORE INTO tasks(id,owner,name,body,t,account_id,scope,period,slot,parent_goal)
         VALUES(?,?,?,?,?,?,?,?,?,?) RETURNING id`,id,'acct:'+owner,account.name,body,now,owner,scope,period,slot,parent);
    const [save]=await db.batch([statement]);
    if(!save.results.length)return conflict();
    return;
  }
  if(op==='carry'){
    const from=data.yesterday?shift(today,-1):today,to=shift(from,1);
    // Each statement chooses an empty slot after the previous insert; retries skip copied goals.
    const [a,b,c]=await db.batch([1,2,3].map(n=>q(`INSERT OR IGNORE INTO tasks(id,owner,name,body,t,account_id,scope,period,slot,carried_from)
      SELECT ?,owner,name,body,?,account_id,'day',?,
        (SELECT MIN(num) FROM (SELECT 1 num UNION SELECT 2 UNION SELECT 3)
         WHERE num NOT IN (SELECT slot FROM tasks WHERE account_id=? AND period=? AND scope='day' AND archived=0)),id
       FROM tasks WHERE account_id=? AND scope='day' AND period=? AND slot=? AND archived=0 AND done=0
       AND (SELECT COUNT(*) FROM tasks WHERE account_id=? AND scope='day' AND period=? AND archived=0)<3
       AND NOT EXISTS(SELECT 1 FROM tasks dest WHERE dest.account_id=? AND dest.scope='day' AND dest.period=? AND dest.archived=0
          AND (dest.body=tasks.body OR dest.carried_from=tasks.id)) RETURNING id`,
      crypto.randomUUID(),now,to,owner,to,owner,from,n,owner,to,owner,to)));
    return {copied:[a,b,c].reduce((n,r)=>n+r.results.length,0)};
  }
  if(op==='pickup'){
    if(!valid(id))return conflict();
    const [pick]=await db.batch([q(`INSERT OR IGNORE INTO coffee_pickups(receipt,picked_at)
      SELECT receipt,? FROM shop_orders WHERE receipt=? AND store='coffeeGift' AND item=? RETURNING receipt`,now,id,owner)]);
    if(!pick.results.length)return conflict();
    return {receipt:id};
  }
  if(op==='decline'){
    if(!valid(id))return conflict();
    await db.batch([q('DELETE FROM study_pairs WHERE id=? AND ? IN(sender,peer) AND started IS NULL',id,owner)]);
    return;
  }
  if(!valid(peer)||peer===owner||!valid(id))return error('친구를 선택해 주세요.');
  if(op==='encourage'||op==='coffee'){
    const gift=op==='coffee',key=op+'-'+today+'-'+peer;
    const note=gift?'☕ 랄프스 로스트 한 잔을 선물했어요! 플래너에서 받아요.':'오늘의 목표를 응원해요! 우리 조금만 더 힘내요 🌱';
    const batch=[];
    if(gift)batch.push(q(`INSERT OR IGNORE INTO shop_orders(account_id,request_id,receipt,store,item,title,cost_cents,purchased_at)
      SELECT ?,?,?,'coffeeGift',id,'커피 선물 · '||name,500,? FROM accounts WHERE id=? AND (${balanceSQL})>=500`,owner,key,id,now,peer,owner,owner));
    batch.push(q(`INSERT OR IGNORE INTO direct_messages(sender_id,recipient_id,client_id,body,sent_at)
      SELECT ?,id,?,?,? FROM accounts WHERE id=? AND (?=0 OR EXISTS(
        SELECT 1 FROM shop_orders WHERE account_id=? AND request_id=? AND receipt=?)) RETURNING id`,
      owner,key,note,now,peer,Number(gift),owner,key,id));
    const results=await db.batch(batch);
    if(!results.at(-1).results.length)return error(gift?'오늘 이미 선물했거나 잔액이 부족해요.':'오늘은 이미 응원했어요.',409);
    return;
  }
  if(!valid(data.task))return error('시작할 할 일을 골라 주세요.');
  const ready=`done=0 AND archived=0 AND timer_state IN('idle','finished') AND ${currentGoals(today)}`;
  if(op==='invite'){
    const [,,saved]=await db.batch([
      q('DELETE FROM study_pairs WHERE day<? OR (started IS NULL AND sent<=?)',today,now-300000),
      q('DELETE FROM study_pairs WHERE sender=? AND started IS NULL',owner),
      q(`INSERT OR IGNORE INTO study_pairs(id,day,sender,peer,task,sent)
        SELECT ?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM tasks WHERE id=? AND account_id=? AND ${ready})
        AND EXISTS(SELECT 1 FROM accounts WHERE id=?)
        AND NOT EXISTS(SELECT 1 FROM tasks WHERE account_id IN(?,?) AND timer_state='running')
        AND NOT EXISTS(SELECT 1 FROM study_breaks WHERE account_id IN(?,?) AND ends_at>?)
        AND NOT EXISTS(SELECT 1 FROM study_pairs WHERE started IS NOT NULL AND day=? AND (sender IN(?,?) OR peer IN(?,?))) RETURNING id`,
        id,today,owner,peer,data.task,now,data.task,owner,peer,owner,peer,owner,peer,now,today,owner,peer,owner,peer)]);
    if(!saved.results.length)return error('이미 메이트가 있거나 집중·휴식 타이머가 진행 중이에요.',409);
    return;
  }
  if(op==='accept'){
    // Both players consent to starting their chosen task. A stale invitation never interrupts another session.
    const acceptance=crypto.randomUUID();
    const [accepted]=await db.batch([
      q(`UPDATE study_pairs SET started=?,acceptance=? WHERE id=? AND sender=? AND peer=? AND day=? AND started IS NULL AND sent>?
        AND EXISTS(SELECT 1 FROM tasks WHERE id=study_pairs.task AND account_id=? AND ${ready})
        AND EXISTS(SELECT 1 FROM tasks WHERE id=? AND account_id=? AND ${ready})
        AND NOT EXISTS(SELECT 1 FROM tasks WHERE account_id IN(?,?) AND timer_state='running')
        AND NOT EXISTS(SELECT 1 FROM study_breaks WHERE account_id IN(?,?) AND ends_at>?)
        AND NOT EXISTS(SELECT 1 FROM study_pairs WHERE started IS NOT NULL AND day=? AND (sender IN(?,?) OR peer IN(?,?))) RETURNING id`,
        now,acceptance,id,peer,owner,today,now-300000,peer,data.task,owner,owner,peer,owner,peer,now,today,owner,peer,owner,peer),
      q(`UPDATE tasks SET timer_state='running',minutes=25,ends_at=?,remaining_ms=1500000
         WHERE EXISTS(SELECT 1 FROM study_pairs WHERE id=? AND acceptance=?) AND id IN (?,(SELECT task FROM study_pairs WHERE id=?))`,now+1500000,id,acceptance,data.task,id),
      q(`DELETE FROM study_breaks WHERE account_id IN(?,?) AND EXISTS(
          SELECT 1 FROM study_pairs WHERE id=? AND acceptance=?)`,owner,peer,id,acceptance),
      q(`DELETE FROM study_pairs WHERE started IS NULL AND (sender IN(?,?) OR peer IN(?,?))
         AND EXISTS(SELECT 1 FROM study_pairs WHERE id=? AND started IS NOT NULL)`,owner,peer,owner,peer,id),
      teamRewards(q,owner,today,now)]);
    if(!accepted.results.length)return conflict();
    return;
  }
  return error('플래너 메뉴를 확인해 주세요.');
}
