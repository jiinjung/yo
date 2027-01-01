// Only the authenticated owner can change these switches. Goals are opt-out.
// An event also needs explicit publication by its author.
const sections=['day','week','month','agenda','focus'];
export const settingsSQL=sections.map(k=>'share_'+k+' AS '+k).join(',');
export const visibleScope=scope=>`CASE ${scope} WHEN 'day' THEN a.share_day
  WHEN 'week' THEN a.share_week WHEN 'month' THEN a.share_month ELSE 1 END`;
export const reactionsSQL=`
  (SELECT COUNT(*) FROM goal_reactions WHERE task_id=t.id AND reaction='heart') AS hearts,
  (SELECT COUNT(*) FROM goal_reactions WHERE task_id=t.id AND reaction='good') AS goods,
  (SELECT reaction FROM goal_reactions WHERE task_id=t.id AND actor_id=?) AS reaction`;

export async function sharingAction(q,owner,data,error){
  if(data.op==='sharing'){
    const s=data.sharing;
    if(!s || !sections.every(k=>typeof s[k]==='boolean'))return error('공개 범위를 확인해 주세요.');
    await q('UPDATE accounts SET share_day=?,share_week=?,share_month=?,share_agenda=?,share_focus=? WHERE id=?',
      ...sections.map(k=>Number(s[k])),owner);
    return;
  }
  const {peer,id,reaction}=data;
  if(peer===owner||typeof peer!=='string'||typeof id!=='string'||!['heart','good',''].includes(reaction))
    return error('친구의 목표와 반응을 확인해 주세요.');
  // Check the live permission in the write itself, even for a stale open profile.
  const target=`SELECT t.id FROM tasks t JOIN accounts a ON a.id=t.account_id
    WHERE a.id=? AND t.id=? AND t.archived=0 AND t.scope IS NOT NULL AND ${visibleScope('t.scope')}`;
  const rows=reaction ? await q(`INSERT INTO goal_reactions(task_id,actor_id,reaction)
    SELECT id,?,? FROM (${target}) WHERE 1
    ON CONFLICT(task_id,actor_id) DO UPDATE SET reaction=excluded.reaction RETURNING task_id`,owner,reaction,peer,id)
    : await q(`DELETE FROM goal_reactions WHERE actor_id=? AND task_id IN (${target}) RETURNING task_id`,owner,peer,id);
  if(!rows.length)return error('목표가 삭제되었거나 공개 범위가 바뀌었어요.',409);
}

// A completed focus session is already a unique, durable deposit. Read it directly
// so repeated visits, simultaneous clients and offline finishes cannot duplicate it.
export function focusQuery(q,owner,start,end,mine){
  const allowed=mine?'':`AND a.share_focus=1 AND
    (CASE WHEN t.id IS NULL THEN (a.share_day AND a.share_week AND a.share_month) ELSE ${visibleScope('t.scope')} END)`;
  const source=(table,key,minutes)=>`SELECT c.title,c.earned_at,${minutes} AS minutes FROM ${table} c
    JOIN accounts a ON a.id=c.account_id LEFT JOIN tasks t ON t.id=${key} AND t.account_id=a.id
    WHERE c.account_id=? AND c.earned_at>=? AND c.earned_at<? ${allowed}`;
  return q(`${source('plan_credits','substr(c.ref,1,36)','c.amount/10')} AND c.kind='focus'
    UNION ALL ${source('bank_entries','c.task_id','25')} ORDER BY earned_at`,owner,start,end,owner,start,end);
}
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'America/Los_Angeles',hourCycle:'h23',hour:'2-digit',minute:'2-digit'});
export function focusItems(rows,campusDay){
  return rows.map(({title,earned_at,minutes})=>{
    const [h,m]=clock.format(earned_at).split(':').map(Number);
    return {day:campusDay(earned_at),end:h*60+m,minutes,title};
  });
}
