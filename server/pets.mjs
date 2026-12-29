import '../pet-breeds.js';
import { balanceSQL } from './shop.mjs';

const {supplies,forPet}=petBreeds;
const validId=id=>typeof id==='string'&&/^[a-f0-9-]{36}$/.test(id);

// Paid packs and uses are the inventory ledger. All pets of one species share it.
function supplyOrder(batch,q,owner,data,error){
  const {item,requestId,cents}=data;
  if(typeof item!=='string'||!Object.hasOwn(supplies,item)||!validId(requestId))return error('용품을 골라 주세요.');
  const product=supplies[item];
  if(cents!==product.cents)return error('가격을 다시 확인해 주세요.',409);
  batch.push(q(`INSERT OR IGNORE INTO shop_orders
    (account_id,request_id,receipt,store,item,title,cost_cents,purchased_at)
    SELECT ?,?,?,'pet_supplies',?,?,?,? WHERE (${balanceSQL})>=?
    AND (?=0 OR NOT EXISTS(SELECT 1 FROM shop_orders WHERE account_id=? AND store='pet_supplies' AND item=?))
    RETURNING id`,owner,requestId,crypto.randomUUID(),item,'펫 스토어 · '+product.name,cents,Date.now(),
    owner,owner,cents,Number(product.action==='play'),owner,item),
    q("SELECT id FROM shop_orders WHERE account_id=? AND request_id=? AND store='pet_supplies' AND item=?",owner,requestId,item));
}
function careRequest(batch,q,owner,data,error){
  const {breed,action,requestId}=data;
  if(!validId(requestId)||!['feed','treat','pet','play'].includes(action))return error('돌보기 행동을 골라 주세요.');
  const now=Date.now(),item=forPet(breed,action)||null;
  const consumable=action==='feed'||action==='treat';
  // Select the matching toy from paid receipts, or play with hands.
  // Check and consume a serving with one conditional insert, including under concurrent requests.
  batch.push(q(`INSERT OR IGNORE INTO pet_actions(owner,request_id,breed,action,sku,started)
    SELECT ?,?,?,?,CASE WHEN ?='play' AND stock=0 THEN NULL ELSE ? END,? FROM
      (SELECT (SELECT COUNT(*) FROM shop_orders WHERE account_id=? AND store='pet_supplies' AND item=?)*?
        - (SELECT COUNT(*) FROM pet_actions WHERE owner=? AND sku=? AND action IN ('feed','treat')) AS stock)
    WHERE (?=0 OR stock>0) AND EXISTS(SELECT 1 FROM companions WHERE owner=? AND breed=? AND mode IN ('follow','home'))
      AND NOT EXISTS(SELECT 1 FROM pet_actions WHERE owner=? AND breed=? AND started>?)`,
    owner,requestId,breed,action,action,item,now,owner,item,supplies[item]?.units||0,owner,item,
    Number(consumable),owner,breed,owner,breed,now-800),
    q("SELECT owner,breed,action,sku,started FROM pet_actions WHERE owner=? AND request_id=? AND breed=? AND action=?",owner,requestId,breed,action),
    q("DELETE FROM pet_actions WHERE action IN ('pet','play') AND owner=? AND started<?",owner,now-86400000));
}

export async function petRoute(db,owner,data,reply,error) {
  if(data.owner!==owner)return error('계정이 바뀌었어요. 다시 열어 주세요.',409);
  const {op,breed,requestId,mode}=data;
  const pet=Object.hasOwn(petBreeds.byId,breed)?petBreeds.byId[breed]:null;
  const nickname=typeof data.nickname==='string'?data.nickname.trim():'';
  const q=(sql,...args)=>db.prepare(sql).bind(...args);
  if(op!=='list'&&op!=='supply'&&(!pet||typeof breed!=='string'))return error('품종을 선택하세요.');
  if((op==='adopt'||op==='rename')&&(!nickname||nickname.length>12||/[\x00-\x1f]/.test(nickname)))return error('이름은 1~12자로 적어 주세요.');
  const batch=[];
  if(op==='supply'||op==='care'){
    const problem=(op==='supply'?supplyOrder:careRequest)(batch,q,owner,data,error);
    if(problem)return problem;
  }else if(op==='adopt'){
    const price=petBreeds.price;
    if(typeof requestId!=='string'||!/^[a-f0-9-]{36}$/.test(requestId)||data.cents!==price)return error('입양비를 다시 확인해 주세요.');
    const now=Date.now();
    batch.push(q(`INSERT OR IGNORE INTO shop_orders
      (account_id,request_id,receipt,store,item,title,cost_cents,purchased_at)
      SELECT ?,?,?,'pets',?,?,?,? WHERE (${balanceSQL})>=?
      AND NOT EXISTS(SELECT 1 FROM companions WHERE owner=? AND breed=?) RETURNING id`,
      owner,requestId,crypto.randomUUID(),breed,'펫 스토어 · '+pet.name+' 입양',price,now,owner,owner,price,owner,breed),
      q(`INSERT OR IGNORE INTO companions(owner,breed,nickname,mode,adopted)
        SELECT account_id,item,?,'home',purchased_at FROM shop_orders
        WHERE account_id=? AND request_id=? AND store='pets' AND item=?`,nickname,owner,requestId,breed),
      q("SELECT id FROM shop_orders WHERE account_id=? AND request_id=? AND store='pets' AND item=?",owner,requestId,breed));
  }else if(op==='mode'){
    if(!['home','follow','rest'].includes(mode))return error('지낼 곳을 골라 주세요.');
    // Moving a new pet into the single follower slot returns its predecessor to the owner's room.
    if(mode==='follow')batch.push(q(`UPDATE companions SET mode='home' WHERE owner=? AND mode='follow'
      AND EXISTS(SELECT 1 FROM companions WHERE owner=? AND breed=?)`,owner,owner,breed));
    batch.push(q('UPDATE companions SET mode=? WHERE owner=? AND breed=? RETURNING breed',mode,owner,breed));
  }else if(op==='rename'){
    batch.push(q('UPDATE companions SET nickname=? WHERE owner=? AND breed=? RETURNING breed',nickname,owner,breed));
  }else if(op!=='list')return error('다시 선택해 주세요.');
  const bagIndex=batch.length;
  batch.push(q(`SELECT item,COUNT(*) AS qty FROM shop_orders WHERE account_id=? AND store='pet_supplies' GROUP BY item`,owner),
    q(`SELECT sku,COUNT(*) AS used FROM pet_actions WHERE owner=? AND action IN ('feed','treat') GROUP BY sku`,owner));
  batch.push(q('SELECT breed,nickname,mode FROM companions WHERE owner=? ORDER BY adopted DESC,breed',owner),
    q(`SELECT (${balanceSQL}) AS cents`,owner,owner));
  const rows=await db.batch(batch),pets=rows.at(-2).results,balance=rows.at(-1).results[0].cents;
  const bag=Object.fromEntries(Object.keys(supplies).map(key=>[key,0]));
  for(const {item,qty} of rows[bagIndex].results)if(Object.hasOwn(supplies,item))bag[item]=qty*supplies[item].units;
  for(const {sku,used} of rows[bagIndex+1].results)if(Object.hasOwn(bag,sku))bag[sku]-=used;
  if(op==='supply'&&!rows[1].results.length){
    if(supplies[data.item].action==='play'&&bag[data.item])return error('이미 가지고 있는 장난감이에요.',409);
    return error(balance<data.cents?'잔액이 부족해요.':'주문을 다시 확인해 주세요.',409);
  }
  if(op==='care'&&!rows[1].results.length){
    const companion=pets.find(p=>p.breed===breed);
    if(!companion)return error('입양한 반려동물만 돌볼 수 있어요.',403);
    if(companion.mode==='rest')return error('쉬는 중이에요. 먼저 내 방에 풀어놓거나 데리고 나가 주세요.',409);
    const item=forPet(breed,data.action);
    if(item&&data.action!=='play'&&!bag[item])return error(supplies[item].name+' 재고가 없어요.',409);
    return error('잠깐만요. 다시 눌러 주세요.',409);
  }
  if(op==='adopt'&&!rows[2].results.length)return error(pets.some(p=>p.breed===breed)?'이미 입양한 품종이에요.':balance<petBreeds.price?'잔액이 부족해요.':'주문을 다시 확인해 주세요.',409);
  if((op==='rename'||op==='mode')&&!rows[bagIndex-1].results.length)return error('내 반려동물만 선택할 수 있어요.',403);
  const charged=(op==='adopt'||op==='supply')&&rows[0].results.length?data.cents:0;
  return reply({pets,balance,bag,charged,care:op==='care'?rows[1].results[0]:undefined});
}
