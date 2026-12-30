import '../ikea-catalog.js';
import '../studio-plan.js';
import { balanceSQL } from './shop.mjs';

function inventoryQuery(db,owner,gifts){
  const items="SELECT item,COUNT(*) AS qty,MAX(id) AS recent FROM shop_orders WHERE account_id=? AND store='ikea' GROUP BY item";
  if(!gifts)return db.prepare(items+" ORDER BY recent DESC").bind(owner);
  return db.prepare(`SELECT item,qty FROM (SELECT 'bouquet' AS item,COUNT(*) AS qty,0 AS recent
    FROM studio_bouquets WHERE recipient=? HAVING COUNT(*)>0
    UNION ALL SELECT 'starLamp',1,0 FROM plan_badges WHERE account_id=? AND badge='starLamp'
    UNION ALL SELECT 'sproutLamp',1,0 FROM agenda_prizes WHERE owner=?
    UNION ALL ${items}) ORDER BY item='bouquet' DESC,recent DESC`).bind(owner,owner,owner,owner);
}

// IKEA orders are both debit entries and permanent furniture receipts.
// Each intentional purchase gets its own request ID. A retry reuses the same receipt.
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
      WHERE (${balanceSQL})>=? RETURNING id`,
      owner,requestId,crypto.randomUUID(),item,'IKEA · '+product.name,product.cents,Date.now(),
      owner,owner,product.cents));
    batch.push(q("SELECT store,item FROM shop_orders WHERE account_id=? AND request_id=?",owner,requestId));
  }
  batch.push(inventoryQuery(db,owner,data.roomFormat===4),
    q(`SELECT (${balanceSQL}) AS cents`,owner,owner));
  const results=await db.batch(batch),rows=results.at(-2).results;
  const owned=rows.map(x=>x.item),counts=Object.fromEntries(rows.map(x=>[x.item,x.qty]));
  const balance=results.at(-1).results[0].cents;
  if(product){
    const receipt=results[1].results[0];
    if(!receipt)return error(balance<product.cents?'잔액이 부족해요.':'다시 시도해 주세요.',409);
    if(receipt.store!=='ikea'||receipt.item!==product.id)return error('이미 사용한 주문 번호예요.',409);
  }
  return reply({owned,counts,balance,charged:product&&results[0].results.length?product.cents:0});
}

export function studioState(row) {
  return {id:row.id, name:row.name, version:row.studio_version,
    layout:row.studio_layout ? JSON.parse(row.studio_layout) : studioPlan.initial};
}
export async function readStudio(db, id, format) {
  if (typeof id !== 'string' || id.length!==36) return null;
  const [result] = await db.batch([db.prepare(
    'SELECT id,name,studio_layout,studio_version FROM accounts WHERE id=?'
  ).bind(id)]);
  if(!result.results[0])return null;
  const state=studioState(result.results[0]);
  // Older tabs only understand one of each original floor item. Leave their
  // rooms readable and prevent a partial view overwriting the full layout.
  if(format===4)return state;
  for(const key of Object.keys(state.layout.decor||{}))if(studioPlan.sku(key)==='bouquet')delete state.layout.decor[key];
  if(format===3)return state;
  if(state.layout.layers||studioPlan.items.some(k=>!state.layout[k])){
    const layout={...state.layout,fittings:{...state.layout.fittings},decor:{...state.layout.decor}};
    delete layout.layers;
    for(const key of studioPlan.items){
      layout[key]??=studioPlan.initial[key];
      if(ikeaCatalog.byId[layout.fittings[key]]?.i>=150)delete layout.fittings[key];
    }
    for(const key of studioPlan.keys(layout)){
      if(studioPlan.product(key)?.i>=150)delete layout[key];
      else if(!studioPlan.items.includes(key))layout[key]=layout[key].slice(0,2);
    }
    for(const [key,[parent]] of Object.entries(layout.decor))if(!studioPlan.surface(layout,parent))delete layout.decor[key];
    state.layout=layout;
  }
  if(format!==2&&state.layout.decor){
    const layout={...state.layout};
    delete layout.decor;
    for(const key of studioPlan.keys(layout))if(!studioPlan.items.includes(key)&&
      (key.includes("~")||studioPlan.product(key)?.i>=100||studioPlan.product(key)?.mode!=="floor"))delete layout[key];
    return {...state,layout};
  }
  return state;
}
export async function studioRoute(db, account, data, reply, error) {
  const {op, id, layout, version} = data;
  if(op==='buy'||op==='inventory')return furnitureOrder(db,account.id,data,reply,error);
  if (op==='list') {
    const search = typeof data.search==='string' ? data.search.trim().toLowerCase().slice(0,32) : '';
    const [result] = await db.batch([db.prepare(`SELECT id,name,username,kind,outfit,human FROM accounts
      WHERE id=? OR instr(lower(name),?) OR instr(username,?)
      ORDER BY id=? DESC, EXISTS (SELECT 1 FROM guests WHERE account_id=accounts.id AND t>?) DESC, name,username LIMIT 81`)
      .bind(account.id,search,search,account.id,Date.now()-18000)]);
    return reply({rooms:result.results.slice(0,80).map(p=>palmHuman.profile({...p,outfit:JSON.parse(p.outfit)})),more:result.results.length>80});
  }
  if (op==='visit') {
    const room = await readStudio(db,id,data.roomFormat);
    return room ? reply(room) : error('방을 찾지 못했어요.',404);
  }
  if (op!=='save') return error('방을 다시 선택해 주세요.');
  if (id!==account.id) return error('내 방에서만 가구를 옮길 수 있어요.',403);
  if (!Number.isSafeInteger(version) || version<0 || !studioPlan.valid(layout)) return error('가구가 겹치거나 생활 공간을 벗어났어요.');
  if(data.roomFormat!==4){
    const current=await readStudio(db,id,4);
    if(Object.keys(current?.layout.decor||{}).some(k=>studioPlan.sku(k)==='bouquet'))return error('꽃다발이 있는 방이에요. 최신 버전으로 새로고침해 주세요.',409);
    if(data.roomFormat!==3 && (current?.layout.layers||data.roomFormat!==2&&current?.layout.decor))return error('새 가구가 있는 방이에요. 최신 버전에서 저장해 주세요.',409);
  }
  const goods=studioPlan.goods(layout);
  if(goods.length) {
    const [inventory]=await db.batch([inventoryQuery(db,account.id,true)]);
    const available=new Map(inventory.results.map(p=>[p.item,p.qty]));
    for(const id of goods){
      if(!available.get(id))return error(id==='bouquet'?'선물 받은 꽃다발만 놓을 수 있어요.':'구매한 수량만큼만 놓을 수 있어요.',403);
      available.set(id,available.get(id)-1);
    }
  }
  const [result] = await db.batch([db.prepare(`UPDATE accounts SET studio_layout=?, studio_version=studio_version+1
    WHERE id=? AND studio_version=? RETURNING id,name,studio_layout,studio_version`)
    .bind(JSON.stringify(layout),account.id,version)]);
  return result.results.length ? reply(studioState(result.results[0])) : error('다른 기기에서 방을 변경했어요. 배치를 다시 열어 주세요.',409);
}
