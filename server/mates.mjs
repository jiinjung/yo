import '../ikea-catalog.js';
import '../mate-model.js';
import { balanceSQL } from './shop.mjs';
import { validScreen } from './coho.mjs';
import { campusDay } from './calendar.mjs';
import { currentGoals, periods, midnight } from './planner.mjs';

const valid=v=>typeof v==='string'&&/^[a-f0-9-]{36}$/.test(v);
const text=(v,n)=>typeof v==='string'&&v.trim()&&v.length<=n;
const occupied='SELECT 1 FROM mate_members WHERE room=? AND member=? AND seat IS NOT NULL';
// One VALUES table keeps six seats within D1's compound SELECT limit.
const freeSeat=`(SELECT MIN(column1) FROM (VALUES (1),(2),(3),(4),(5),(6))
  WHERE column1 NOT IN (SELECT seat FROM mate_members WHERE room=? AND seat IS NOT NULL))`;

// Settle against exactly the deposit for the selected task and common deadline.
// Keeping this in the personal timer batch also handles closed rooms and retries.
export function settleRounds(q,now){
  const complete=`NOT EXISTS(SELECT 1 FROM mate_runs u WHERE u.round=r.id AND u.finished=0)`;
  return [
    q(`UPDATE mate_runs AS u SET finished=1 WHERE EXISTS(
      SELECT 1 FROM mate_rounds r JOIN plan_credits c ON c.account_id=u.member
        AND c.kind='focus' AND c.ref=u.task||':'||r.ends
      WHERE r.id=u.round AND r.settled=0 AND r.ends<=?) AND u.round IN
      (SELECT id FROM mate_rounds WHERE settled=0 AND ends<=?)`,now,now),
    q(`INSERT OR IGNORE INTO plan_credits(account_id,kind,ref,title,amount,earned_at)
      SELECT u.member,'team','room:'||r.id,'메이트 · 전원 집중 완료',50,r.ends
      FROM mate_rounds r JOIN mate_runs u ON u.round=r.id
      WHERE r.settled=0 AND r.ends<=? AND ${complete}`,now),
    q(`UPDATE mate_rounds AS r SET won=(${complete}),settled=1 WHERE settled=0 AND ends<=?`,now)
  ];
}
export async function mateRoute(db,user,d,now,today,reply,error){
  const {action,room,peer,tab}=d,week=periods(today).week;
  const q=(sql,...args)=>db.prepare(sql).bind(...args);
  const rows=async(...args)=>(await db.batch([q(...args)]))[0].results;
  const one=async(...args)=>(await rows(...args))[0];
  const invalid=()=>error('요청 내용을 확인해 주세요.');
  const conflict=(msg='방이 바뀌었어요. 새로 확인해 주세요.')=>error(msg,409);
  const ok=()=>reply({ok:true});
  if(action==='checkin'){
    if(!Number.isInteger(d.mood)||!mateModel.moods[d.mood]||typeof d.visible!=='boolean'||d.day!==today)return invalid();
    await rows(`INSERT INTO mate_checkins(member,day,mood,visible,entered) VALUES(?,?,?,?,?)
      ON CONFLICT(member,day) DO UPDATE SET mood=excluded.mood,visible=excluded.visible`,user,today,d.mood,+d.visible,now);
    return ok();
  }
  if(action==='create'){
    if(!text(d.name,24)||!valid(room))return invalid();
    const [added]=await db.batch([
      q(`INSERT OR IGNORE INTO mate_rooms(id,name,founder,created) SELECT ?,?,?,?
        WHERE (SELECT COUNT(*) FROM mate_rooms WHERE founder=?)<12 RETURNING id`,room,d.name.trim(),user,now,user),
      q(`INSERT OR IGNORE INTO mate_members(room,member,seat,inviter)
        SELECT id,founder,1,founder FROM mate_rooms WHERE id=? AND founder=?`,room,user)]);
    return added.results.length?ok():conflict('내가 만들 수 있는 방은 12개까지예요.');
  }
  if(!valid(room))return invalid();
  if(action==='accept'){
    // A retry after a lost response must keep the assigned (or moved) seat.
    const member=await one(`UPDATE mate_members SET seat=COALESCE(seat,${freeSeat})
      WHERE room=? AND member=? RETURNING seat`,room,room,user);
    return member?.seat?ok():conflict('이미 여섯 명이 찼거나 초대가 끝났어요.');
  }
  if(action==='decline'){
    await rows('DELETE FROM mate_members WHERE member=? AND room=? AND seat IS NULL',user,room);
    return ok();
  }
  const info=await one(`SELECT * FROM mate_rooms WHERE id=? AND EXISTS(${occupied})`,room,room,user);
  if(!info)return error('삭제된 방이거나 참여 중인 방이 아니에요.',403);
  if(action==='delete'){
    if(info.founder!==user)return error('방장만 방을 삭제할 수 있어요.',403);
    // Recheck inside the transaction in case a group started after the initial read.
    // Unsettled rounds still need their roster to award the team bonus.
    const allowed=`SELECT id FROM mate_rooms WHERE id=? AND founder=?
      AND NOT EXISTS (SELECT 1 FROM mate_rounds r WHERE r.room=mate_rooms.id AND r.settled=0)`;
    const deleted=await db.batch([
      q(`DELETE FROM mate_runs WHERE round IN (SELECT id FROM mate_rounds WHERE room IN (${allowed}))`,room,user),
      ...['mate_screens','mate_notes','mate_pieces','mate_members','mate_rounds'].map(table=>
        q(`DELETE FROM ${table} WHERE room IN (${allowed})`,room,user)),
      q(`DELETE FROM mate_rooms WHERE id IN (${allowed}) RETURNING id`,room,user)
    ]);
    return deleted.at(-1).results.length?ok():conflict('그룹 집중이 끝난 뒤에 방을 삭제할 수 있어요.');
  }
  if(action==='invite'){
    if(!valid(peer)||peer===user)return invalid();
    const added=await one(`INSERT OR IGNORE INTO mate_members(room,member,inviter)
      SELECT ?,id,? FROM accounts WHERE id=? AND (SELECT COUNT(*) FROM mate_members WHERE room=?)<6 RETURNING member`,
      room,user,peer,room);
    return added?ok():conflict('초대 중인 친구를 포함해 최대 6명이에요. 이미 초대한 친구인지도 확인해 주세요.');
  }
  if(action==='revoke'){
    await rows('DELETE FROM mate_members WHERE room=? AND member=? AND seat IS NULL AND (inviter=? OR ?=?)',room,peer,user,info.founder,user);
    return ok();
  }
  if(action==='leave'){
    if(info.founder===user)return conflict('방장은 방 목록에서 다시 입장할 수 있어요.');
    await rows('DELETE FROM mate_members WHERE room=? AND member=?',room,user);
    return ok();
  }
  if(action==='exit'){
    if(!valid(tab))return invalid();
    await db.batch([
      q('UPDATE mate_members SET seen=0,ready=NULL,task=NULL WHERE room=? AND member=? AND tab=?',room,user,tab),
      q('DELETE FROM mate_screens WHERE room=? AND host=? AND NOT EXISTS (SELECT 1 FROM mate_members WHERE room=? AND member=? AND seen>0)',room,user,room,user)]);
    return ok();
  }
  if(action==='seat'){
    if(!Number.isInteger(d.seat)||d.seat<1||d.seat>6)return invalid();
    return await one('UPDATE OR IGNORE mate_members SET seat=? WHERE member=? AND room=? RETURNING seat',d.seat,user,room)
      ?ok():conflict('다른 메이트의 지정석이에요.');
  }
  if(action==='board'){
    const target=d.target??info.target;
    if(![1,2,3,4,5,6,7,10].includes(target)||typeof d.goal!=='string'||d.goal.length>62||typeof d.meet!=='string'||d.meet.length>36||
      ![0,1,2].includes(d.theme)||!Number.isInteger(d.revision))return invalid();
    return await one(`UPDATE mate_rooms SET goal=?,week=?,theme=?,next_meet=?,target=?,revision=revision+1
      WHERE id=? AND revision=? RETURNING id`,d.goal.trim(),week,d.theme,d.meet.trim(),target,room,d.revision)
      ?ok():conflict('친구가 먼저 칠판을 바꿨어요. 다시 열어 주세요.');
  }
  if(action==='piece'){
    const {slot,sku,id,previous}=d,product=ikeaCatalog.byId[sku];
    if(!valid(id)||!product||(slot!==null&&!mateModel.permitted(sku,slot)))return invalid();
    const saved=await one('SELECT sku,slot FROM mate_pieces WHERE room=? AND id=?',room,id);
    if(saved){
      if(sku!==saved.sku)return invalid();
      if(slot===saved.slot)return ok();
      if(saved.slot!==previous)return conflict();
      return await one('UPDATE OR IGNORE mate_pieces SET slot=? WHERE room=? AND id=? AND slot IS ? RETURNING id',slot,room,id,previous)
        ?ok():conflict('이미 물건이 있는 자리예요.');
    }
    if(previous!==undefined||slot===null||d.price!==product.cents)return invalid();
    const receipt=crypto.randomUUID();
    const [,placed]=await db.batch([
      q(`INSERT OR IGNORE INTO shop_orders(account_id,request_id,receipt,store,item,title,cost_cents,purchased_at)
        SELECT ?,?,?,'mate',?,?,?,? WHERE (${balanceSQL})>=?
        AND NOT EXISTS(SELECT 1 FROM mate_pieces WHERE id=? OR (room=? AND slot=?))
        AND EXISTS(${occupied})`,user,id,receipt,sku,'공동 스터디룸 · '+product.name,product.cents,now,user,user,product.cents,id,room,slot,room,user),
      q(`INSERT INTO mate_pieces(id,room,sku,slot,buyer) SELECT ?,?,?,?,? WHERE EXISTS
        (SELECT 1 FROM shop_orders WHERE receipt=?) RETURNING id`,id,room,sku,slot,user,receipt)]);
    return placed.results.length?ok():conflict('잔액이 부족하거나 다른 친구가 먼저 배치했어요.');
  }
  if(action==='note'){
    if(!text(d.body,100)||!['talk','letter','cup','heart','call'].includes(d.stamp)
      ||(peer!=null&&!valid(peer)))return invalid();
    if(peer&&!await one(occupied,room,peer))return conflict();
    const posted=await one(`INSERT INTO mate_notes(room,author,recipient,body,stamp,created)
      SELECT ?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM mate_notes WHERE room=? AND author=? AND created>?) RETURNING id`,
      room,user,peer||null,d.body.trim(),d.stamp,now,room,user,now-900);
    return posted?ok():conflict('잠시 후 다시 보내 주세요.');
  }

  const alive='NOT EXISTS(SELECT 1 FROM mate_rounds WHERE room=? AND rest_until>?)';
  if(action==='propose'){
    if(![10,25,45].includes(d.minutes))return invalid();
    const opened=await one(`UPDATE mate_rooms SET proposal=?,leader=?,minutes=?,expires=?
      WHERE id=? AND (proposal IS NULL OR expires<=?) AND ${alive} RETURNING id`,
      crypto.randomUUID(),user,d.minutes,now+600000,room,now,room,now);
    return opened?ok():conflict('이미 모집 중이거나 집중·휴식 중이에요.');
  }
  if(action==='cancel'){
    if(!valid(d.proposal))return invalid();
    return await one(`UPDATE mate_rooms SET proposal=NULL WHERE id=? AND proposal=? AND (leader=? OR founder=?) RETURNING id`,room,d.proposal,user,user)
      ?ok():conflict();
  }
  const readyTask=`t.done=0 AND t.archived=0 AND t.timer_state IN ('idle','finished') AND ${currentGoals(today)}
    AND NOT EXISTS(SELECT 1 FROM tasks running WHERE running.account_id=t.account_id AND running.timer_state='running')
    AND NOT EXISTS(SELECT 1 FROM study_breaks b WHERE b.account_id=t.account_id AND (b.ends_at=0 OR b.ends_at>?))`;
  if(action==='ready'){
    if(!valid(d.proposal)||!valid(tab))return invalid();
    if(!d.task){
      await rows('UPDATE mate_members SET ready=NULL,task=NULL WHERE room=? AND member=? AND ready=?',room,user,d.proposal);
      return ok();
    }
    if(!valid(d.task))return invalid();
    const [ready]=await db.batch([
      q(`UPDATE mate_members SET ready=?,task=?,seen=?,tab=?,away=0 WHERE room=? AND member=? AND seat IS NOT NULL
        AND EXISTS(SELECT 1 FROM mate_rooms WHERE id=? AND proposal=? AND expires>?)
        AND EXISTS(SELECT 1 FROM tasks t WHERE t.account_id=? AND t.id=? AND ${readyTask}) RETURNING ready`,
        d.proposal,d.task,now,tab,room,user,room,d.proposal,now,user,d.task,now),
      q(`UPDATE mate_members SET ready=NULL,task=NULL WHERE member=? AND room<>?
        AND EXISTS(SELECT 1 FROM mate_members WHERE room=? AND member=? AND ready=?)`,user,room,room,user,d.proposal)
    ]);
    return ready.results.length?ok():conflict('모집 시간과 내 할 일, 진행 중인 타이머를 확인해 주세요.');
  }
  if(action==='start'){
    if(!valid(d.proposal))return invalid();
    // Snapshot all consenting members inside a single transaction. Revalidate tasks,
    // breaks and liveness before starting even the first personal clock.
    const round=crypto.randomUUID(),ends=now+info.minutes*60000;
    const roster='SELECT member,task FROM mate_members WHERE room=? AND ready=? AND seat IS NOT NULL AND seen>?';
    const args=[room,d.proposal,now-18000];
    const [started]=await db.batch([
      q(`WITH ready AS (${roster})
         INSERT INTO mate_rounds(id,room,started,minutes,ends,rest_until)
         SELECT ?,id,?,minutes,?,? FROM mate_rooms
         WHERE id=? AND proposal=? AND expires>? AND ${alive}
           AND EXISTS(SELECT 1 FROM ready WHERE member=?)
           AND (SELECT COUNT(*) FROM ready) BETWEEN 2 AND 6
           AND NOT EXISTS(SELECT 1 FROM ready WHERE NOT EXISTS (
             SELECT 1 FROM tasks t WHERE t.id=ready.task AND t.account_id=ready.member AND ${readyTask}))
         RETURNING id`,...args,round,now,ends,ends+300000,room,d.proposal,now,room,now,user,now),
      q(`INSERT INTO mate_runs(round,member,task) SELECT ?,member,task FROM (${roster})
        WHERE EXISTS(SELECT 1 FROM mate_rounds WHERE id=?)`,round,...args,round),
      q(`UPDATE tasks SET timer_state='running',minutes=?,ends_at=?,remaining_ms=?
        WHERE id IN (SELECT task FROM mate_runs WHERE round=?)`,info.minutes,ends,info.minutes*60000,round),
      q(`UPDATE mate_rooms SET proposal=NULL WHERE id=? AND EXISTS(SELECT 1 FROM mate_rounds WHERE id=?)`,room,round),
      q(`UPDATE mate_members SET ready=NULL,task=NULL WHERE ready=? AND EXISTS(SELECT 1 FROM mate_rounds WHERE id=?)`,d.proposal,round)
    ]);
    return started.results.length?ok():conflict('준비한 두 명 이상이 필요해요. 각자 할 일과 타이머도 확인해 주세요.');
  }
  if(action==='screen'){
    if(!validScreen(d.cmd))return invalid();
    const v=d.cmd;
    if(v.op==='start')await rows(`INSERT OR IGNORE INTO mate_screens VALUES(?,?,?,?,?,?,?,?,?)`,
      room,user,v.session,v.video,+v.live,+v.playing,v.position,v.rate,now);
    if(v.op==='stop')await rows('DELETE FROM mate_screens WHERE room=? AND host=? AND session=?',room,user,v.session);
    if(v.op==='update')await rows('UPDATE mate_screens SET playing=?,position=?,rate=?,changed=? WHERE room=? AND host=? AND session=?',
      +v.playing,v.position,v.rate,now,room,user,v.session);
  }else if(action!=='read')return invalid();
  if(!valid(tab))return invalid();
  const [entry,,profile,people,pieces,last,players,stats,mail,video,history]=await db.batch([
    q(`UPDATE mate_members SET tab=?,seen=?,away=? WHERE member=? AND room=? AND seat IS NOT NULL RETURNING seat`,tab,now,+!!d.away,user,room),
    q(`DELETE FROM mate_screens WHERE room=? AND NOT EXISTS
      (SELECT 1 FROM mate_members WHERE room=? AND member=host AND seen>?)`,room,room,now-20000),
    q(`SELECT id,name,founder,CASE WHEN week=? THEN goal ELSE '' END AS goal,target,theme,revision,next_meet,
      CASE WHEN expires>? THEN proposal END AS proposal,leader,minutes,expires FROM mate_rooms WHERE id=?`,week,now,room),
    q(`SELECT m.member AS id,a.name,a.username,a.kind,a.outfit,a.human,m.seat,m.inviter,
      m.seen>? AS here,m.away,CASE WHEN m.seen>? THEN m.ready END AS ready,
      CASE WHEN m.member=? THEN m.task END AS task,
      CASE WHEN (ci.visible=1 AND m.seat IS NOT NULL) OR m.member=? THEN ci.mood END AS mood
      FROM mate_members m JOIN accounts a ON a.id=m.member
      LEFT JOIN mate_checkins ci ON ci.member=m.member AND ci.day=?
      WHERE m.room=? ORDER BY seat IS NULL,seat`,now-18000,now-18000,user,user,today,room),
    q(`SELECT id,sku,slot,buyer FROM mate_pieces WHERE room=? ORDER BY rowid DESC`,room),
    q('SELECT * FROM mate_rounds WHERE room=? ORDER BY started DESC LIMIT 1',room),
    q(`SELECT u.member,u.finished,t.timer_state='running' AND t.ends_at=r.ends AS active
       FROM mate_runs u JOIN mate_rounds r ON r.id=u.round LEFT JOIN tasks t ON t.id=u.task
       WHERE u.round=(SELECT id FROM mate_rounds WHERE room=? ORDER BY started DESC LIMIT 1)`,room),
    q(`SELECT coalesce(sum(minutes),0) AS minutes,count(*) AS wins FROM mate_rounds WHERE room=? AND won=1`,room),
    q(`SELECT n.id,n.author,n.recipient,a.name,n.body,n.created,n.stamp FROM mate_notes n JOIN accounts a ON a.id=n.author
       WHERE n.room=? AND (n.recipient IS NULL OR n.recipient=? OR n.author=?) ORDER BY n.id DESC LIMIT 40`,room,user,user),
    q(`SELECT s.session,s.video,s.live,s.playing,s.position,s.rate,s.changed,a.name,s.host=? AS mine
       FROM mate_screens s JOIN accounts a ON a.id=s.host WHERE room=?`,user,room),
    q('SELECT ends,minutes FROM mate_rounds WHERE room=? AND won=1 AND ends>=? ORDER BY ends',room,midnight(week))
  ]);
  if(!entry.results.length)return error('멤버 정보를 확인해 주세요.',403);
  return reply({now,room:profile.results[0],members:people.results.map(m=>palmHuman.profile({...m,outfit:JSON.parse(m.outfit)})),
    pieces:pieces.results,round:last.results[0]||null,runs:players.results,stats:{...stats.results[0],week,history:history.results.map(r=>({day:campusDay(r.ends),minutes:r.minutes}))},
    notes:mail.results,screen:video.results[0]||null});
}
