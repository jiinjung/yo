import { catalog, shopNames, colorNames } from './catalog.mjs';

// Credits are stored in whole dollars. Never round a debit or compare floating point amounts.
export const balanceSQL = `(SELECT coalesce(sum(amount),0)*100 FROM (
    SELECT account_id,amount FROM bank_entries
    UNION ALL SELECT account_id,amount FROM plan_credits
    UNION ALL SELECT account_id,amount FROM workout_rewards
  ) WHERE account_id=?)
  - (SELECT coalesce(sum(cost_cents),0) FROM shop_orders WHERE account_id=?)`;
export const variants = outfit => Object.entries(outfit).map(([item,color]) => item + ':' + color);
export function ownedFor(account) {
  // Pre-shop accounts retain just the variants in their last saved outfit.
  return account.closet === null ? variants(JSON.parse(account.outfit)) : JSON.parse(account.closet);
}
export async function shopRoute(db, account, data, reply, error) {
  if (!data) return reply({catalog});
  const { store, requestId, expectedCents, outfit } = data;
  const id = account.id, q = (sql,...values) => db.prepare(sql).bind(...values);
  if (data.owner !== id) return error('계정이 바뀌었어요. 다시 확인해 주세요.',409);
  if (typeof store !== 'string' || (store!=='salon' && !Object.hasOwn(catalog,store)) ||
      typeof requestId !== 'string' || !/^[a-f0-9-]{36}$/.test(requestId)) return error('주문을 확인해 주세요.');
  if(store==='salon')return salonOrder(db,account,data,reply,error);
  const clothes = store === 'alo' || store === 'aritzia';
  const items = catalog[store];
  if (!clothes && (typeof data.item !== 'string' || !Object.hasOwn(items,data.item))) return error('메뉴를 확인해 주세요.');
  const item = clothes ? JSON.stringify(variants(outfit).sort()) : data.item;
  const getOrder = () => q('SELECT store,item,cost_cents,receipt FROM shop_orders WHERE account_id=? AND request_id=?',id,requestId);
  const owned = ownedFor(account), additions = [], names = [];
  let cost = 0;
  if (clothes) {
    for (const key of variants(outfit)) {
      if (owned.includes(key)) continue;
      const [style,color] = key.split(':');
      if (!Object.hasOwn(items,style)) return error('새 옷은 해당 매장에서 구매해 주세요.');
      cost += items[style].cents;
      additions.push(key);
      names.push(colorNames[color] + ' ' + items[style].name);
    }
  } else {
    cost = items[item].cents;
    names.push(items[item].name);
  }
  const receipt = crypto.randomUUID(), statements = [];
  if (cost === expectedCents && cost > 0) {
    // The balance check and insert run in the same write. An old tab cannot
    // charge a second time for clothing that another tab has already unlocked.
    statements.push(q(`INSERT OR IGNORE INTO shop_orders
      (account_id,request_id,receipt,store,item,title,cost_cents,purchased_at)
      SELECT ?,?,?,?,?,?,?,? WHERE (${balanceSQL})>=?
        AND EXISTS (SELECT 1 FROM accounts WHERE id=? AND closet IS ?)`,
      id,requestId,receipt,store,item,shopNames[store] + ' · ' + names.join(', '),cost,Date.now(),id,id,cost,id,account.closet));
    if (clothes) statements.push(q(`UPDATE accounts SET closet=?,outfit=?
      WHERE id=? AND EXISTS (SELECT 1 FROM shop_orders WHERE receipt=?)`,
      JSON.stringify([...owned,...additions]),JSON.stringify(outfit),id,receipt));
  } else if (clothes && cost === 0 && expectedCents === 0) {
    statements.push(q(`UPDATE accounts SET closet=coalesce(closet,?),outfit=? WHERE id=?
      AND NOT EXISTS (SELECT 1 FROM shop_orders WHERE account_id=? AND request_id=?)`,
      JSON.stringify(owned),JSON.stringify(outfit),id,id,requestId));
  }
  const results = await db.batch([...statements,getOrder(),
    q(`SELECT closet,outfit,(${balanceSQL}) AS balanceCents FROM accounts WHERE id=?`,id,id,id)]);
  const order = results.at(-2).results[0], state = results.at(-1).results[0];
  if (order && (order.store !== store || order.item !== item || order.cost_cents !== expectedCents))
    return error('이미 다른 주문에 사용된 번호예요.',409);
  if (!order && (cost !== 0 || expectedCents !== 0)) {
    if (cost === expectedCents && state.balanceCents < cost) return error('잔액이 부족해요. 운동을 기록하거나 뽀모도로를 완료해 보세요.',409);
    return error('보유한 색상이나 가격이 바뀌었어요. 금액을 다시 확인해 주세요.',409);
  }
  return reply({balanceCents:state.balanceCents, owned:ownedFor(state), outfit:JSON.parse(state.outfit),
    chargedCents:order?.cost_cents || 0, receipt:order?.receipt || null});
}

export async function paidCafeItem(db,account,store,item,receipt) {
  if (!account || !item || typeof receipt !== 'string') return false;
  const [match] = await db.batch([db.prepare(
    `SELECT 1 FROM shop_orders WHERE receipt=? AND account_id=? AND store=? AND item=?
     UNION ALL SELECT 1 FROM shop_orders s JOIN coffee_pickups p ON p.receipt=s.receipt
     WHERE s.receipt=? AND s.store='coffeeGift' AND s.item=? AND ?='ralph' AND ?='roast'`
  ).bind(receipt,account.id,store,item,receipt,account.id,store,item)]);
  return match.results.length > 0;
}

async function salonOrder(db,account,data,reply,error){
  const {requestId,expectedCents,hair,before,visitor}=data,id=account.id;
  const q=(sql,...args)=>db.prepare(sql).bind(...args);
  const valid=h=>palmHuman.valid(h)&&Object.keys(h).length===5&&
    ['style','length','fringe','hair','perm'].every(key=>Object.hasOwn(h,key));
  if(!valid(hair)||!valid(before)||!Number.isSafeInteger(expectedCents)||expectedCents<=0||
      typeof visitor!=='string'||!/^[a-f0-9-]{36}$/.test(visitor))return error('시술 내용을 확인해 주세요.');
  if(account.kind!==7||!account.human)return error('사람 캐릭터를 먼저 만들어 주세요.',409);
  const current=palmHuman.profile(account).human;
  const from=palmHuman.hairOf(before),to=palmHuman.hairOf(hair);
  const item=JSON.stringify([from,to]),receipt=crypto.randomUUID();
  const bill=palmHuman.bill(current,to),now=Date.now();
  const title='미용실 · '+bill.lines.map(line=>line[0]).join(' + ')+' · '+palmHuman.cuts[to.style].name;
  const statements=[];
  if(bill.cents===expectedCents&&!palmHuman.bill(current,from).cents){
    // One batch ties the debit to the exact saved look and to a fresh salon visit.
    statements.push(q(`INSERT OR IGNORE INTO shop_orders
      (account_id,request_id,receipt,store,item,title,cost_cents,purchased_at)
      SELECT ?,?,?,'salon',?,?,?,? WHERE (${balanceSQL})>=?
        AND EXISTS(SELECT 1 FROM accounts WHERE id=? AND kind=7 AND human=?)
        AND EXISTS(SELECT 1 FROM guests WHERE id=? AND account_id=? AND location='salon' AND seat BETWEEN 80 AND 83 AND activity='salonWait' AND away=0 AND t>?)`,
      id,requestId,receipt,item,title,bill.cents,now,id,id,bill.cents,id,account.human,'pub:'+visitor,id,now-18000));
    statements.push(q(`UPDATE accounts SET human=? WHERE id=?
      AND EXISTS(SELECT 1 FROM shop_orders WHERE receipt=?)`,palmHuman.encoded({...current,...to}),id,receipt));
  }
  const result=await db.batch([...statements,
    q('SELECT store,item,cost_cents,receipt FROM shop_orders WHERE account_id=? AND request_id=?',id,requestId),
    q(`SELECT human,(${balanceSQL}) AS balanceCents FROM accounts WHERE id=?`,id,id,id)]);
  const order=result.at(-2).results[0],state=result.at(-1).results[0];
  if(order&&order.store==='salon'&&order.item===item&&order.cost_cents===expectedCents)
    return reply({...palmHuman.profile(state),chargedCents:order.cost_cents,receipt:order.receipt});
  if(!order&&state.balanceCents<bill.cents)return error('잔액이 부족해요. 뽀모도로를 완료해 보세요.',409);
  if(!order&&statements.length&&state.human===account.human)return error('미용실 의자를 확인하고 있어요. 잠시 후 다시 눌러 주세요.',409);
  return error('헤어나 금액이 달라졌어요. 미용실을 다시 열어 주세요.',409);
}
