// Ralph's invitations are local to two live presences. Never send their private
// tokens to the browser. The participant facing identifier is an invitation ID.
import { Chess } from './chess.mjs';
import { balanceSQL } from './shop.mjs';
const cost={flowers:1500,tea:4800,chess:0,film:0};
const title={flowers:"꽃다발",tea:"애프터눈 티 2인 세트"};
const uuid=/^[a-f0-9-]{36}$/;
const present="location='ralph' AND t>=? AND away=0";
const active="state IN ('waiting','active')";
const names=`SELECT p.*,a.name host,b.name guest,substr(a.id,5,10) hostUid,substr(b.id,5,10) guestUid
  FROM ralph_pairs p JOIN guests a ON a.id=p.sender JOIN guests b ON b.id=p.receiver`;
const boardCache=new Map();
function chessBoard(record) {
  const key=record.rid+":"+record.moves;
  if(boardCache.has(key))return boardCache.get(key);
  const game=new Chess();
  for(const move of JSON.parse(record.moves))game.move(move);
  const result=game.isCheckmate()?(game.turn()==="w"?"흑":"백")+" 승리 · 체크메이트":
    game.isDraw()?"무승부":"";
  const board={squares:game.board().flat().map(p=>p?p.color+p.type:""),turn:game.turn(),
    check:game.isCheck(),result,history:game.history(),legal:result?[]:game.moves({verbose:true}).map(m=>m.lan)};
  if(boardCache.size>=24)boardCache.delete(boardCache.keys().next().value);
  boardCache.set(key,board);
  return board;
}
export async function ralphSync(db,id,account,cmd,t,seq) {
  const q=(sql,...args)=>db.prepare(sql).bind(...args);
  const row=async statement=>(await db.batch([statement]))[0].results[0];
  const current=()=>row(q(`${names} WHERE (sender=? OR receiver=?) AND (${active} OR updated>?)
    ORDER BY CASE WHEN ${active} THEN 0 ELSE 1 END,updated DESC LIMIT 1`,id,id,t-12000));
  const expiry=t-18000;
  const cleanup=q(`UPDATE ralph_pairs SET state='closed',updated=? WHERE ${active} AND (
    expires<=? OR NOT EXISTS(SELECT 1 FROM guests WHERE id=sender AND location='ralph' AND t>=? AND account_id IS payer)
    OR NOT EXISTS(SELECT 1 FROM guests WHERE id=receiver AND location='ralph' AND t>=?))`,t,t,expiry,expiry);
  const [,,live]=await db.batch([cleanup,q("DELETE FROM ralph_pairs WHERE updated<?",t-86400000),
    q(`SELECT 1 FROM guests WHERE id=? AND ${present} AND account_id IS ?
      AND EXISTS(SELECT 1 FROM presence_receipts WHERE id=? AND seq=?)`,id,expiry,account?.id??null,id,seq??-1)]);
  if(!live.results.length)return {};
  let problem="";
  if(cmd?.op==="invite"){
    const {kind,peer,rid}=cmd;
    if(!Object.hasOwn(cost,kind)||!uuid.test(rid)||typeof peer!=="string"||peer.length!==10)return {error:"초대 정보를 확인해 주세요."};
    if(cost[kind]&&!account)return {error:"로그인하고 이용해 주세요."};
    if(cost[kind]&&cmd.cents!==cost[kind])return {error:"가격을 다시 확인해 주세요."};
    if(cost[kind]&&!(await row(q(`SELECT 1 WHERE (${balanceSQL})>=?`,account.id,account.id,cost[kind]))))
      return {error:"잔액이 부족해요. 뽀모도로나 운동으로 게임 머니를 모아 주세요."};
    const ok=await row(q(`INSERT OR IGNORE INTO ralph_pairs(rid,kind,sender,receiver,payer,created,updated,expires)
      SELECT ?,?,?,b.id,?,?,?,? FROM guests b WHERE substr(b.id,5,10)=? AND b.id<>? AND ${present}
      AND NOT EXISTS (SELECT 1 FROM ralph_pairs WHERE ${active}
        AND (sender IN (?,b.id) OR receiver IN (?,b.id) OR (kind=? AND kind IN ('chess','tea','film'))))
      LIMIT 1 RETURNING rid`,rid,kind,id,account?.id??null,t,t,t+60000,peer,id,expiry,id,id,kind));
    if(!ok)problem="친구나 자리가 다른 초대를 진행 중이거나 친구가 매장을 떠났어요.";
  }else if(cmd&&uuid.test(cmd.rid)){
    const r=await row(q(`${names} WHERE rid=? AND (sender=? OR receiver=?)`,cmd.rid,id,id));
    if(r&&cmd.op==="accept"&&r.receiver===id&&r.state==="waiting"){
      const price=cost[r.kind],duration={flowers:15000,film:120000,tea:180000,chess:3600000}[r.kind];
      const sql=[];
      // The bill and acceptance are a single transaction. Retries cannot charge twice.
      if(price)sql.push(q(`INSERT OR IGNORE INTO shop_orders
        (account_id,request_id,receipt,store,item,title,cost_cents,purchased_at)
        SELECT payer,rid,?,'ralph',kind,?,?,? FROM ralph_pairs WHERE rid=? AND state='waiting'
        AND EXISTS(SELECT 1 FROM guests WHERE id=sender AND account_id=payer AND ${present})
        AND (${balanceSQL})>=?`,crypto.randomUUID(),"Ralph’s Coffee · "+title[r.kind],price,t,r.rid,expiry,r.payer,r.payer,price));
      sql.push(q(`UPDATE ralph_pairs SET updated=?,expires=?,state=CASE
        WHEN ?=0 OR EXISTS(SELECT 1 FROM shop_orders WHERE account_id=payer AND request_id=rid AND store='ralph' AND item=kind)
        THEN 'active' ELSE 'failed' END WHERE rid=? AND state='waiting'`,t,t+duration,price,r.rid));
      // Only a paid, accepted gift creates a decoration. The order ID makes retries harmless.
      if(r.kind==='flowers')sql.push(q(`INSERT OR IGNORE INTO studio_bouquets(order_id,recipient,guest)
        SELECT o.id,?,? FROM ralph_pairs p JOIN shop_orders o ON o.account_id=p.payer AND o.request_id=p.rid
        WHERE p.rid=? AND p.receiver=? AND p.state='active' AND o.store='ralph' AND o.item='flowers'`,
        account?.id??null,account?null:id,r.rid,id));
      await db.batch(sql);
    }else if(r&&cmd.op==="close"){
      await db.batch([q(`UPDATE ralph_pairs SET state=CASE WHEN state='waiting' AND receiver=? THEN 'declined'
        ELSE 'closed' END,updated=? WHERE rid=? AND ${active}`,id,t,r.rid)]);
    }else if(r&&cmd.op==="move"&&r.kind==="chess"&&r.state==="active"){
      const board=chessBoard(r);
      if(board.turn!==(id===r.sender?"w":"b")||cmd.ply!==board.history.length||!board.legal.includes(cmd.move)){
        problem="차례와 둘 수 있는 칸을 확인해 주세요.";
      }else{
        const moves=JSON.stringify([...JSON.parse(r.moves),cmd.move]);
        await db.batch([q("UPDATE ralph_pairs SET moves=?,updated=?,expires=? WHERE rid=? AND state='active' AND moves=?",
          moves,t,t+3600000,r.rid,r.moves)]);
      }
    }
  }
  const pair=await current();
  if(!pair)return {error:problem};
  const {rid,kind,state,host,guest,hostUid,guestUid,updated,expires}=pair;
  const mine=pair.sender===id;
  return {error:cmd?.op==="invite"&&cmd.rid===rid?"":problem,rid,kind,state,mine,host,guest,updated,expires,
    peer:mine?guestUid:hostUid,board:kind==="chess"&&state==="active"?chessBoard(pair):undefined};
}
