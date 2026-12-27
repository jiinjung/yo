import '../ikea-catalog.js';
import '../studio-plan.js';
import { balanceSQL } from './shop.mjs';

// IKEA orders are both debit entries and permanent furniture receipts.
// A repeated click or another tab buying the same article cannot double-charge.
async function furnitureOrder(db,owner,data,reply,error) {
  if(data.id!==owner)return error('계정이 바뀌었어요. 다시 열어 주세요.',409);
  const q=(sql,...args)=>db.prepare(sql).bind(...args);
  const batch=[];
  let product;
  if(data.op==='buy') {
    const {item,expectedCents,requestId}=data;
    if(typeof item!=='string'||!Object.hasOwn(ikeaCatalog.byId,item)||
      typeof requestId!=='string'||!/^[a-f0-9-]{36}$/.test(requestId))return error('상품을 확인해 주세요.');
    product=ikeaCatalog.byId[item];
    if(expectedCents!==product.cents)return error('가격이 바뀌었어요. 새로고침해 주세요.',409);
    batch.push(q(`INSERT OR IGNORE INTO shop_orders
      (account_id,request_id,receipt,store,item,title,cost_cents,purchased_at)
      SELECT ?,?,?,'ikea',?,?,?,?
      WHERE NOT EXISTS (SELECT 1 FROM shop_orders WHERE account_id=? AND store='ikea' AND item=?)
        AND (${balanceSQL})>=? RETURNING id`,
      owner,requestId,crypto.randomUUID(),item,'IKEA · '+product.name,product.cents,Date.now(),
      owner,item,owner,owner,product.cents));
  }
  batch.push(q("SELECT item FROM shop_orders WHERE account_id=? AND store='ikea' ORDER BY id DESC",owner),
    q(`SELECT (${balanceSQL}) AS cents`,owner,owner));
  const results=await db.batch(batch),owned=results.at(-2).results.map(x=>x.item);
  const balance=results.at(-1).results[0].cents;
  if(product&&!owned.includes(product.id))return error(balance<product.cents?'잔액이 부족해요.':'다시 시도해 주세요.',409);
  return reply({owned,balance,charged:product&&results[0].results.length?product.cents:0});
}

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
  if(op==='buy'||op==='inventory')return furnitureOrder(db,account.id,data,reply,error);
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
  const goods=studioPlan.goods(layout);
  if(goods.length) {
    const [inventory]=await db.batch([db.prepare("SELECT item FROM shop_orders WHERE account_id=? AND store='ikea'").bind(account.id)]);
    const owned=new Set(inventory.results.map(p=>p.item));
    if(!goods.every(id=>owned.has(id)))return error('보유한 가구만 놓을 수 있어요.',403);
  }
  const [result] = await db.batch([db.prepare(`UPDATE accounts SET studio_layout=?, studio_version=studio_version+1
    WHERE id=? AND studio_version=? RETURNING id,name,studio_layout,studio_version`)
    .bind(JSON.stringify(layout),account.id,version)]);
  return result.results.length ? reply(studioState(result.results[0])) : error('다른 기기에서 방을 변경했어요. 배치를 다시 열어 주세요.',409);
}
