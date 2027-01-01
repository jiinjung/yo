import { visibleScope, settingsSQL, reactionsSQL, focusQuery, focusItems } from './sharing.mjs';
import { periods } from './planner.mjs';
import { campusDay } from './calendar.mjs';

const places = ['main','oval','gym','coupa','starbucks','coho','bluebottle','ralph','alo','aritzia','ikea','petshop','studio'];
const iso = ms => new Date(ms).toISOString().slice(0,10);
const shift = (day,n) => iso(Date.parse(day)+86400000*n);
const isDay = day => typeof day==='string' && /^20\d\d-\d\d-\d\d$/.test(day) && Number.isFinite(Date.parse(day)) && iso(Date.parse(day))===day;
const validId = id => typeof id==='string' && /^[a-f0-9-]{36}$/.test(id);
const text = (s,n) => typeof s==='string' && s.trim() && s.length<=n;
const color = s => typeof s==='string' && /^#[a-f0-9]{6}$/i.test(s);
const fits = (m,len) => Number.isInteger(m) && Number.isInteger(len) && m>=0 && len>=5 && m+len<=1440;
const occurs = (e,d) => d>=e.day && (!e.until_day || d<=e.until_day) &&
  (e.cadence==='daily' || d===e.day || (e.cadence==='weekly' && new Date(d).getUTCDay()===new Date(e.day).getUTCDay()));
function midnight(day){
  const t=Date.parse(day)+7*3600000;
  return campusDay(t)===day?t:t+3600000;
}

// Recurrences use local wall-clock minutes. The original day stays stable after moving one occurrence.
function expand(events,moves,marks,from,n,availability=false){
  const results=[],until=shift(from,n);
  const moved=new Map(moves.map(m=>[m.event+m.original,m]));
  const done=new Set(marks.map(m=>m.event+m.original));
  const days=Array.from({length:n},(_,i)=>shift(from,i));
  for(const e of events){
    const add=(original,day,start)=>{
      if(day<from || day>=until)return;
      results.push(availability ? {day,start,duration:e.duration} :
        {id:e.id,original,day,start,done:done.has(e.id+original)});
    };
    for(const day of days)if(occurs(e,day)&&!moved.has(e.id+day))add(day,day,e.start);
    for(const m of moves)if(m.event===e.id && occurs(e,m.original) && m.day)add(m.original,m.day,m.start);
  }
  return results.sort((a,b)=>a.day.localeCompare(b.day)||a.start-b.start);
}

export async function agendaRoute(db,owner,data,reply,error){
  const now=Date.now(),today=campusDay(now),{action,id,day}=data;
  const q=(sql,...args)=>db.prepare(sql).bind(...args);
  const rows=async (...args)=>(await db.batch([q(...args)]))[0].results;
  const conflict=()=>error('일정이 바뀌었어요. 다시 열어 확인해 주세요.',409);
  const invalid=()=>error('날짜와 일정을 다시 확인해 주세요.');
  const allowed="(e.owner=? OR (e.peer=? AND e.status='accepted'))";
  // Public and busy-only events both respect the owner's master switch and
  // the scope of any linked goal. Received invitations never get republished.
  const sharedEvents=`FROM agenda_events e JOIN accounts a ON a.id=e.owner
    LEFT JOIN tasks t ON t.id=e.task AND t.account_id=a.id
    WHERE e.owner=? AND a.share_agenda=1
    AND (e.task IS NULL OR (t.id IS NOT NULL AND ${visibleScope('t.scope')}))`;
  if(action==='shared'){
    const {peer,scope}=data;
    if(!validId(peer)||!isDay(day)||!['day','week','month'].includes(scope))return invalid();
    const period=periods(day)[scope],from=scope==='month'?period+'-01':period;
    const n=scope==='month'?new Date(Date.UTC(+day.slice(0,4),+day.slice(5,7),0)).getUTCDate():scope==='week'?7:1;
    const to=shift(from,n);
    const allowedEvents=sharedEvents+' AND e.shared=1';
    const [profile,goals,series,moves,checks,focus]=await db.batch([
      q(`SELECT ${settingsSQL} FROM accounts WHERE id=?`,peer),
      q(`SELECT t.id,t.body,t.done,t.slot,${reactionsSQL}
        FROM tasks t JOIN accounts a ON a.id=t.account_id
        WHERE a.id=? AND t.scope=? AND t.period=? AND t.archived=0 AND ${visibleScope('t.scope')}
        ORDER BY t.slot`,owner,peer,scope,period),
      q(`SELECT e.id,e.title,e.start,e.duration,e.day,e.cadence,e.until_day,e.place,e.color ${allowedEvents}`,peer),
      q(`SELECT * FROM agenda_moves WHERE event IN (SELECT e.id ${allowedEvents})`,peer),
      q('SELECT event,original FROM agenda_done WHERE owner=?',peer),
      focusQuery(q,peer,midnight(from),midnight(to),false)
    ]);
    const sharing=profile.results[0];
    if(!sharing)return error('친구 계정을 찾지 못했어요.',404);
    const lookup=new Map(series.results.map(e=>[e.id,e]));
    const events=expand(series.results,moves.results,checks.results,from,n).map(({id,day,start,done})=>{
      const {title,duration,place,color}=lookup.get(id);
      return {title,day,start,duration,place,color,done};
    });
    return reply({sharing,from,to:shift(to,-1),goals:goals.results,events,focus:focusItems(focus.results,campusDay)});
  }
  if(action==='read'){
    if(!isDay(day))return invalid();
    const [series,exceptions,checks,invites,categories,people,habits,ticks,prizes,focus]=await db.batch([
      q(`SELECT e.*,a.name AS partner,a.username AS login FROM agenda_events e LEFT JOIN accounts a
        ON a.id=CASE WHEN e.owner=? THEN e.peer ELSE e.owner END WHERE ${allowed} ORDER BY e.created`,owner,owner,owner),
      q(`SELECT m.* FROM agenda_moves m JOIN agenda_events e ON e.id=m.event WHERE ${allowed}`,owner,owner),
      q(`SELECT event,original FROM agenda_done WHERE owner=?`,owner),
      q(`SELECT e.*,a.name AS partner,a.username AS login FROM agenda_events e JOIN accounts a ON a.id=e.owner
         WHERE e.peer=? AND e.status='pending' ORDER BY e.created DESC`,owner),
      q('SELECT label,color FROM agenda_categories WHERE owner=? ORDER BY rowid',owner),
      q('SELECT id,name,username FROM accounts WHERE id<>? ORDER BY name LIMIT 500',owner),
      q('SELECT id,title,created,retired FROM agenda_habits WHERE owner=? ORDER BY rowid',owner),
      q('SELECT t.* FROM agenda_ticks t JOIN agenda_habits h ON t.habit=h.id WHERE h.owner=? ORDER BY day',owner),
      q('SELECT day FROM agenda_prizes WHERE owner=?',owner),
      focusQuery(q,owner,midnight(day),midnight(shift(day,42)),true)
    ]);
    for(const e of [...series.results,...invites.results])if(e.owner!==owner)delete e.task;
    const range=(from,n)=>expand(series.results,exceptions.results,checks.results,from,n);
    return reply({today,now,focus:focusItems(focus.results,campusDay),series:series.results,items:range(day,42),upcoming:range(today,32),invites:invites.results,
      categories:categories.results,people:people.results,habits:habits.results,ticks:ticks.results,prize:prizes.results[0]?.day||null});
  }
  if(action==='busy'){
    if(!isDay(day)||!validId(data.peer)||data.peer===owner)return invalid();
    // Availability never includes event names, titles, identifiers or places.
    const slots=sharedEvents+' AND (e.busy=1 OR e.shared=1)';
    const [events,moves]=await db.batch([
      q(`SELECT e.* ${slots}`,data.peer),
      q(`SELECT * FROM agenda_moves WHERE event IN (SELECT e.id ${slots})`,data.peer)
    ]);
    return reply({slots:expand(events.results,moves.results,[],day,7,true)});
  }
  if(action==='save'){
    const {title,start,duration,category,place,reminder,cadence,until,peer,busy,shared=false}=data;
    if(typeof shared!=='boolean'||(shared&&busy))return invalid();
    if(!validId(id)||!text(title,90)||!isDay(day)||!fits(start,duration)||!text(category,18)||!color(data.color)
      || !(place===''||places.includes(place))||![-1,0,5,10,30].includes(reminder)
      || !['once','daily','weekly'].includes(cadence)||!(until===''||(isDay(until)&&until>=day))
      || !(peer===''||(validId(peer)&&peer!==owner))||typeof busy!=='boolean')return invalid();
    if(peer && !(await rows('SELECT id FROM accounts WHERE id=?',peer)).length)return invalid();
    const task=data.task||null;
    if(task && (!validId(task)||!(await rows(`SELECT id FROM tasks WHERE account_id=? AND id=? AND archived=0
        UNION ALL SELECT task FROM agenda_events WHERE owner=? AND id=? AND task=?`,owner,task,owner,id,task)).length))return invalid();
    const fields=[title.trim(),day,start,duration,category.trim(),data.color,place,reminder,cadence,
      cadence==='once'?'':until,Number(busy),Number(shared),peer||null,peer?'pending':'solo',task];
    if(!data.revision){
      const inserted=await rows(`INSERT OR IGNORE INTO agenda_events
        (id,owner,title,day,start,duration,category,color,place,reminder,cadence,until_day,busy,shared,peer,status,task,created)
        VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) RETURNING id`,id,owner,...fields,now);
      if(!inserted.length)return conflict();
    }else{
      const [old]=await rows('SELECT * FROM agenda_events WHERE owner=? AND id=? AND revision=?',owner,id,data.revision);
      if(!old)return conflict();
      const edits=[q(`UPDATE agenda_events SET title=?,day=?,start=?,duration=?,category=?,color=?,place=?,reminder=?,
        cadence=?,until_day=?,busy=?,shared=?,peer=?,status=?,task=?,revision=revision+1 WHERE id=? AND owner=? AND revision=? RETURNING id`,
        ...fields,id,owner,data.revision)];
      // Keep checks and exceptions on cosmetic edits. Re-keying a series starts a fresh schedule.
      const guard=' AND EXISTS(SELECT 1 FROM agenda_events WHERE id=? AND owner=? AND revision=?)';
      const reset=old.day!==day||old.cadence!==cadence;
      if(reset||old.duration!==duration)edits.unshift(q('DELETE FROM agenda_moves WHERE event=?'+guard,id,id,owner,data.revision));
      if(reset||old.peer)edits.unshift(q('DELETE FROM agenda_done WHERE event=?'+(reset?'':' AND owner<>?')+guard,id,...(reset?[]:[owner]),id,owner,data.revision));
      if(!(await db.batch(edits)).at(-1).results.length)return conflict();
    }
    return reply({id});
  }
  if(action==='respond'){
    if(!validId(id)||!['accepted','declined'].includes(data.status)||!Number.isInteger(data.revision))return invalid();
    const result=await rows(`UPDATE agenda_events SET status=?,revision=revision+1 WHERE id=? AND peer=?
      AND revision=? AND (status='pending' OR (status='accepted' AND ?='declined')) RETURNING id`,
      data.status,id,owner,data.revision,data.status);
    return result.length?reply({ok:true}):conflict();
  }
  if(['move','skip','delete','check'].includes(action)){
    if(!validId(id)||!Number.isInteger(data.revision))return invalid();
    const [e]=await rows(`SELECT e.* FROM agenda_events e WHERE e.id=? AND e.revision=? AND ${allowed}`,id,data.revision,owner,owner);
    if(!e)return conflict();
    if(action!=='check'&&e.owner!==owner)return error('초대한 사람만 바꿀 수 있어요.',403);
    if(action==='delete'){
      await db.batch([q('DELETE FROM agenda_moves WHERE event=? AND EXISTS(SELECT 1 FROM agenda_events WHERE id=? AND revision=?)',id,id,e.revision),
        q('DELETE FROM agenda_done WHERE event=? AND EXISTS(SELECT 1 FROM agenda_events WHERE id=? AND revision=?)',id,id,e.revision),
        q('DELETE FROM agenda_events WHERE id=? AND owner=? AND revision=?',id,owner,e.revision)]);
      return reply({ok:true});
    }
    const original=data.original;
    if(!isDay(original)||!occurs(e,original))return invalid();
    if(action==='check'){
      if(typeof data.done!=='boolean')return invalid();
      if(data.done)await rows(`INSERT OR IGNORE INTO agenda_done SELECT id,?,? FROM agenda_events e
        WHERE e.id=? AND revision=? AND ${allowed}`,original,owner,id,e.revision,owner,owner);
      else await rows('DELETE FROM agenda_done WHERE event=? AND original=? AND owner=?',id,original,owner);
      return reply({ok:true});
    }
    const skip=action==='skip';
    if(!skip && (!isDay(day)||!fits(data.start,e.duration)))return invalid();
    const edits=[];
    if(e.cadence==='once'&&!skip){
      edits.push(q('UPDATE agenda_done SET original=? WHERE event=? AND EXISTS(SELECT 1 FROM agenda_events WHERE id=? AND revision=?)',day,id,id,e.revision),
        q("UPDATE agenda_events SET day=?,start=?,revision=revision+1 WHERE owner=? AND id=? AND revision=? RETURNING id",day,data.start,owner,id,e.revision));
    }else{
      edits.push(q(`INSERT INTO agenda_moves(event,original,day,start) SELECT id,?,?,? FROM agenda_events WHERE id=? AND revision=?
        ON CONFLICT(event,original) DO UPDATE SET day=excluded.day,start=excluded.start`,original,skip?'':day,skip?0:data.start,id,e.revision),
        q('UPDATE agenda_events SET revision=revision+1 WHERE owner=? AND id=? AND revision=? RETURNING id',owner,id,e.revision));
    }
    return (await db.batch(edits)).at(-1).results.length?reply({ok:true}):conflict();
  }
  if(action==='category'){
    if(!text(data.label,18)||!color(data.color))return invalid();
    await rows(`INSERT INTO agenda_categories VALUES(?,?,?) ON CONFLICT(owner,label) DO UPDATE SET color=excluded.color`,owner,data.label.trim(),data.color);
    return reply({ok:true});
  }
  if(action==='habit'){
    if(!validId(id)||!text(data.title,32))return invalid();
    const result=await rows(`INSERT OR IGNORE INTO agenda_habits(id,owner,title,created) SELECT ?,?,?,?
      WHERE (SELECT COUNT(*) FROM agenda_habits WHERE owner=? AND retired IS NULL)<16 RETURNING id`,id,owner,data.title.trim(),today,owner);
    return result.length?reply({ok:true}):error('습관은 16개까지 등록할 수 있어요.');
  }
  if(action==='retire' && validId(id)){
    await rows('UPDATE agenda_habits SET retired=? WHERE owner=? AND id=? AND retired IS NULL',today,owner,id);
    return reply({ok:true});
  }
  if(action==='tick'){
    if(!validId(id)||day!==today||typeof data.done!=='boolean')return error('오늘의 습관만 체크할 수 있어요.');
    const [changed,prize]=await db.batch([
      data.done?q(`INSERT OR IGNORE INTO agenda_ticks SELECT id,? FROM agenda_habits
        WHERE owner=? AND id=? AND retired IS NULL RETURNING habit`,today,owner,id):
        q('DELETE FROM agenda_ticks WHERE habit=? AND day=? AND habit IN(SELECT id FROM agenda_habits WHERE owner=?) RETURNING habit',id,day,owner),
      q(`INSERT OR IGNORE INTO agenda_prizes SELECT ?,? WHERE
        (SELECT COUNT(*) FROM agenda_ticks t JOIN agenda_habits h ON h.id=t.habit
        WHERE h.owner=? AND h.id=? AND day BETWEEN ? AND ?)=7 RETURNING owner`,owner,today,owner,id,shift(today,-6),today)
    ]);
    return reply({changed:!!changed.results.length,won:!!prize.results.length});
  }
  if(action==='presence'&&places.includes(data.place)){
    // A stale tab or closed game must never add an entire offline interval.
    await db.batch([
      q(`INSERT INTO agenda_stays SELECT owner,?,place,CAST((?-last_seen)/1000 AS INTEGER)
        FROM agenda_presence WHERE owner=? AND last_seen BETWEEN ? AND ? AND last_seen>=?
        ON CONFLICT(owner,day,place) DO UPDATE SET seconds=seconds+excluded.seconds`,
        today,now,owner,now-95000,now-1000,midnight(today)),
      q(`INSERT INTO agenda_presence VALUES(?,?,?) ON CONFLICT(owner) DO UPDATE SET
        last_seen=excluded.last_seen,place=excluded.place WHERE last_seen<excluded.last_seen`,owner,data.place,now)
    ]);
    return reply({ok:true});
  }
  if(action==='report' && isDay(day)){
    const from=midnight(day),end=midnight(shift(day,1));
    const [cash,tasks,stays,goals]=await db.batch([
      q(`SELECT SUM(amount) AS total,SUM(CASE WHEN kind='focus' THEN amount/10 ELSE 0 END) AS minutes FROM
       (SELECT amount,kind FROM plan_credits WHERE account_id=? AND earned_at>=? AND earned_at<?
        UNION ALL SELECT amount,'focus' FROM bank_entries WHERE account_id=? AND earned_at>=? AND earned_at<?
        UNION ALL SELECT amount,'workout' FROM workout_rewards WHERE account_id=? AND day=?)`,
        owner,from,end,owner,from,end,owner,day),
      q(`SELECT COUNT(*) AS total,SUM(CASE WHEN completed_on=? THEN 1 ELSE 0 END) AS finished FROM tasks
        WHERE account_id=? AND archived=0 AND (completed_on=? OR (scope='day' AND period=?) OR
        (scope IS NULL AND t<? AND (done=0 OR completed_on>=?)))`,day,owner,day,day,end,day),
      q('SELECT place,seconds FROM agenda_stays WHERE owner=? AND day=? ORDER BY seconds DESC LIMIT 1',owner,day),
      q("SELECT SUM(done) AS done FROM tasks WHERE account_id=? AND archived=0 AND scope='week' AND period=?",
        owner,shift(day,-((new Date(day).getUTCDay()+6)%7)))
    ]);
    return reply({cash:cash.results[0],tasks:tasks.results[0],stay:stays.results[0],weekly:goals.results[0].done||0});
  }
  return invalid();
}
