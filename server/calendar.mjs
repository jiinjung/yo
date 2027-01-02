import '../mate-model.js';
import { visibleScope, focusQuery } from './sharing.mjs';
// Use the same civil day for everyone on campus, including on both DST transitions.
const pacific = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit'
});
export function campusDay(time) {
  const parts = Object.fromEntries(pacific.formatToParts(time).map(p => [p.type,p.value]));
  return parts.year + '-' + parts.month + '-' + parts.day;
}

export async function calendarRoute(db, account, data, reply, error) {
  const q = (sql,...args) => db.prepare(sql).bind(...args);
  const now = Date.now(), today = campusDay(now);
  if (data.op === 'workout') {
    if (!account) return error('먼저 로그인해 주세요.',401);
    if (data.owner !== account.id) return error('내 달력에서만 운동을 기록할 수 있어요.',403);
    if (data.day !== today) return error('스탠포드 날짜가 바뀌었어요. 오늘 날짜를 다시 확인해 주세요.',409);
    // This row is both the calendar event and the deposit. A retry cannot create either twice.
    const [insert] = await db.batch([q(`INSERT INTO workout_rewards(account_id,day,earned_at)
      VALUES(?,?,?) ON CONFLICT(account_id,day) DO NOTHING RETURNING amount`,account.id,today,now)]);
    return reply({today, credited:insert.results[0]?.amount || 0});
  }

  const {owner,month} = data;
  if (data.op !== 'month' || typeof owner !== 'string' || !/^[a-f0-9-]{36}$/.test(owner) ||
      typeof month !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || month < '1900-01' || month > '9999-12')
    return error('계정과 날짜를 확인해 주세요.');

  // Narrow the timestamp scans with UTC bounds, then resolve exact Pacific dates.
  const [year,number] = month.split('-').map(Number);
  const start = Date.UTC(year,number-1,1), end = Date.UTC(year,number,1)+86400000;
  const mine=account?.id===owner;
  const visible=key=>mine?'1':account?visibleScope(key):'0';
  const [profile,tasks,focus,workouts,credits,checkins] = await db.batch([
    q('SELECT id,name,kind,outfit,human FROM accounts WHERE id=?',owner),
    q(`SELECT body,t,done,completed_on,scope,period FROM tasks t JOIN accounts a ON a.id=t.account_id
       WHERE t.account_id=? AND (t.scope IS NULL OR ${visible('t.scope')}) AND
        ((t>=? AND t<?) OR completed_on BETWEEN ? AND ? OR (scope='day' AND period BETWEEN ? AND ?)) ORDER BY t`,
      owner,start,end,month+'-01',month+'-31',month+'-01',month+'-31'),
    focusQuery(q,owner,start,end,mine),
    q('SELECT day FROM workout_rewards WHERE account_id=? AND day BETWEEN ? AND ?',owner,month+'-01',month+'-31'),
    q(`SELECT title,amount,c.kind,earned_at FROM plan_credits c JOIN accounts a ON a.id=c.account_id
      WHERE account_id=? AND c.kind<>'focus' AND ${visible("CASE WHEN c.kind='team' THEN 'day' ELSE c.kind END")}
      AND earned_at>=? AND earned_at<? ORDER BY earned_at`,owner,start,end),
    ...(mine?[q('SELECT day,mood FROM mate_checkins WHERE member=? AND day BETWEEN ? AND ?',owner,month+'-01',month+'-31')]:[])
  ]);
  const person = profile.results[0];
  if (!person) return error('계정을 찾지 못했어요.',404);
  person.outfit = JSON.parse(person.outfit);
  const days = {};
  function add(day,entry) {
    if (day.startsWith(month+'-')) (days[day] ??= []).push(entry);
  }
  for (const task of tasks.results) {
    const created = task.scope==='day'?task.period:campusDay(task.t);
    if (created !== task.completed_on)
      add(created,{type:task.done && !task.completed_on ? 'legacy' : 'plan',title:task.body});
    if (task.completed_on) add(task.completed_on,{type:'done',title:task.body});
  }
  if(account)for (const entry of focus.results) add(campusDay(entry.earned_at),{type:'focus',title:entry.title,minutes:entry.minutes});
  for (const item of credits.results) add(campusDay(item.earned_at),{type:'reward',title:item.title,amount:item.amount});
  for (const ci of checkins?.results||[]){
    const [icon,mood]=mateModel.moods[ci.mood];
    add(ci.day,{type:'checkin',title:icon+' '+mood+' · '+mateModel.words(ci.day,ci.mood)});
  }
  for (const record of workouts.results) add(record.day,{type:'workout'});
  return reply({person:palmHuman.profile(person),month,today,days});
}
