import '../studio-plan.js';

export function studioState(row) {
  return {id:row.id, name:row.name, version:row.studio_version,
    layout:row.studio_layout ? JSON.parse(row.studio_layout) : studioPlan.initial};
}
export async function readStudio(db, id) {
  if (typeof id !== 'string' || id.length!==36) return null;
  const [result] = await db.batch([db.prepare(
    'SELECT id,name,studio_layout,studio_version FROM accounts WHERE id=?'
  ).bind(id)]);
  return result.results[0] ? studioState(result.results[0]) : null;
}
export async function studioRoute(db, account, data, reply, error) {
  const {op, id, layout, version} = data;
  if (op==='list') {
    const search = typeof data.search==='string' ? data.search.trim().toLowerCase().slice(0,32) : '';
    const [result] = await db.batch([db.prepare(`SELECT id,name,username,kind,outfit FROM accounts
      WHERE id=? OR instr(lower(name),?) OR instr(username,?)
      ORDER BY id=? DESC, EXISTS (SELECT 1 FROM guests WHERE account_id=accounts.id AND t>?) DESC, name,username LIMIT 81`)
      .bind(account.id,search,search,account.id,Date.now()-18000)]);
    return reply({rooms:result.results.slice(0,80).map(p=>({...p,outfit:JSON.parse(p.outfit)})),more:result.results.length>80});
  }
  if (op==='visit') {
    const room = await readStudio(db,id);
    return room ? reply(room) : error('방을 찾지 못했어요.',404);
  }
  if (op!=='save') return error('방을 다시 선택해 주세요.');
  if (id!==account.id) return error('내 방에서만 가구를 옮길 수 있어요.',403);
  if (!Number.isSafeInteger(version) || version<0 || !studioPlan.valid(layout)) return error('가구가 겹치거나 생활 공간을 벗어났어요.');
  const [result] = await db.batch([db.prepare(`UPDATE accounts SET studio_layout=?, studio_version=studio_version+1
    WHERE id=? AND studio_version=? RETURNING id,name,studio_layout,studio_version`)
    .bind(JSON.stringify(layout),account.id,version)]);
  return result.results.length ? reply(studioState(result.results[0])) : error('다른 기기에서 방을 변경했어요. 배치를 다시 열어 주세요.',409);
}
