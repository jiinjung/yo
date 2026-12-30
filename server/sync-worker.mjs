import { ralphSync } from './ralph.mjs';
import { readStudio } from './studio.mjs';
import { validScreen, syncScreen, releaseScreens } from './coho.mjs';
import { catalog } from './catalog.mjs';
import { paidCafeItem } from './shop.mjs';
import { studyRoute, currentAccount, validOutfit } from './study.mjs';
export default {async fetch(req,{DB,BUCKET}){
 const studyResponse=await studyRoute(req,DB,BUCKET); if(studyResponse)return studyResponse;
 if(new URL(req.url).pathname!='/sync')return new Response('Not found',{status:404})
 const headers={'Access-Control-Allow-Origin':'*','Cache-Control':'no-store','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'}
 const requestOrigin=req.headers.get('origin');
 if(requestOrigin && [new URL(req.url).origin,'https://yoyoyo-one.vercel.app'].includes(requestOrigin))Object.assign(headers,{'Access-Control-Allow-Origin':requestOrigin,'Access-Control-Allow-Credentials':'true','Vary':'Origin'});
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers})
 const bad=()=>new Response('Bad request',{status:400,headers})
 if(req.method!=='POST'||Number(req.headers.get('content-length'))>4096)return bad()
 let data
 try{
  const body=await req.text()
  if(new TextEncoder().encode(body).byteLength>4096)return bad()
  data=JSON.parse(body)
 }catch{return bad()}
 if(!data||typeof data!=='object')return bad()
 const {id:token,name,kind,x,y,seat,msg,leave}=data
 if(typeof token!=='string'||!/^[a-f0-9-]{36}$/.test(token)||typeof name!=='string'||(msg!=null&&typeof msg!=='string')||![kind,x,y,seat].every(Number.isInteger)||!palmHuman.validKind(kind)||x<0||x>640||y<100||y>355)return bad()
 const location=data.location===undefined?'main':data.location
 const cafeActivities=['','coffee','reels','sit','meetingSerious','meetingCasual']
 const studyCafeActivities=[...cafeActivities,'study']
 const ralphActivities=[...studyCafeActivities,'paper','novel','hearth','chess','tea','film','flowers']
 const allowed={salon:['','reels','salonWait','salonService'],petshop:['','reels'],ralph:ralphActivities,ikea:['','reels'],studio:['','sleep','study','sit','reels'],main:['','gym','upper','lower','pullup','study','play','reels','work','sleep','feedLuna','feedKuni'],oval:['','photo','reels'],coho:studyCafeActivities,bluebottle:studyCafeActivities,coupa:cafeActivities,starbucks:studyCafeActivities,alo:['','reels'],aritzia:['','reels']}
 const requestedActivity=data.activity===undefined?'':data.activity
 if(typeof location!=='string'||!Object.hasOwn(allowed,location)||typeof requestedActivity!=='string'||!allowed[location].includes(requestedActivity))return bad()
 if(data.away!==undefined&&typeof data.away!=='boolean')return bad()
 if(data.outfit!==undefined&&!validOutfit(data.outfit))return bad()
 const away=data.away===true?1:0
 const seq=data.seq===undefined?null:data.seq;
 if(seq!==null&&(!Number.isSafeInteger(seq)||seq<0))return bad();
 const requestedCafeItem=data.cafeItem===undefined?'':data.cafeItem
 // Seat IDs are unique across the room, including different cafés.
 const isCafe=location==='ralph'||allowed[location]===studyCafeActivities||allowed[location]===cafeActivities
 const hasScreen=location==='coho'||location==='bluebottle'
 const firstSeat=location==='ralph'?68:location==='bluebottle'?56:location==='coho'?40:location==='starbucks'?30:20
 const seatCount=location==='ralph'?10:hasScreen?12:8
 // Older clients can carry a Coupa item for one tick when returning to Main.
 const menu=isCafe?catalog[location]:catalog.coupa
 if(typeof requestedCafeItem!=='string'||(requestedCafeItem&&!Object.hasOwn(menu,requestedCafeItem)))return bad()
 let cafeItem=isCafe?requestedCafeItem:''
 // Starbucks has a second row on each four-top. CoHo occupies IDs 40–51.
 const extraChair=location==='starbucks'&&seat>=52&&seat<=55
 const atSalon=location==='salon'&&kind===7&&['salonWait','salonService'].includes(requestedActivity)
 const validSeat=atSalon?palmHuman.isSalonSeat(seat):location==='main'?seat>=0&&seat<=16:isCafe&&((seat>=firstSeat&&seat<firstSeat+seatCount)||extraChair)
 const assignedSeat=!away&&validSeat?seat:null
 const seatedCafeActivities=['novel','hearth','study','sit','meetingSerious','meetingCasual']
 let activity=away?'':atSalon?(assignedSeat===null?'':requestedActivity):isCafe?(seatedCafeActivities.includes(requestedActivity)&&assignedSeat===null?'':requestedActivity):(location==='oval'||location==='studio')?requestedActivity:
  assignedSeat>=15?(['upper','lower','pullup'].includes(requestedActivity)?requestedActivity:'gym'):
  assignedSeat!==null&&assignedSeat<10&&requestedActivity==='study'?'study':
  assignedSeat===14?'play':requestedActivity==='reels'?'reels':
  assignedSeat>=10?(requestedActivity==='work'?'work':'sleep'):
  ['feedLuna','feedKuni'].includes(requestedActivity)?requestedActivity:''
 const account=await currentAccount(req,DB);
 const inStudio=location==='studio'&&!leave;
 if(inStudio&&!account)return new Response('Login required',{status:401,headers});
 const studio=inStudio?await readStudio(DB,data.studio_id,data.roomFormat):null;
 if(inStudio&&!studio)return bad();
 const roomId=studio?.id??null;
 if(inStudio&&[3,4].includes(data.roomFormat)&&['study','sleep','sit'].includes(activity)&&
    !studioPlan.occupiedKey(studio.layout,activity,x,y))activity='';
 if(kind===7 && data.human!==undefined && !palmHuman.valid(data.human))return bad()
 const human=kind===7 ? (account?(account.human||palmHuman.encoded()):palmHuman.encoded(data.human)) : null
 if(atSalon&&!leave&&!away&&(account?.kind!==7||!account.human))return bad()
 const outfit=account?.outfit || '{}'
 if(isCafe && (cafeItem || activity==='coffee'||activity==='hearth') && !await paidCafeItem(DB,account,location,cafeItem,data.cafeReceipt)){
  cafeItem=''
  if(activity==='coffee'||activity==='hearth')activity=''
 }
 const id='pub:'+token,uid='p:'+token.slice(0,10)
 let t=Date.now(),n=name.trim().slice(0,16)||'손님',q=(sql,...args)=>DB.prepare(sql).bind(...args)
 const closePair=()=>q("UPDATE ralph_pairs SET state='closed',updated=? WHERE (sender=? OR receiver=?) AND state IN ('waiting','active') AND NOT EXISTS (SELECT 1 FROM guests WHERE id=? AND location='ralph')",t,id,id,id)
 const fresh = 'NOT EXISTS(SELECT 1 FROM presence_receipts WHERE id=? AND seq>?)';
 const remember = () => q('INSERT INTO presence_receipts(id,seq,t) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET seq=MAX(seq,excluded.seq),t=excluded.t',id,seq,t);
 if(data.screen!==undefined && (!hasScreen||seq===null||!validScreen(data.screen)))return bad()
 if(leave){
  const departure=seq===null?[q('delete from guests where id=?',id)]:[q('DELETE FROM guests WHERE id=? AND '+fresh,id,id,seq),remember()]
  await DB.batch([...departure,...releaseScreens(q,id),closePair()]);
  return Response.json({},{headers});
 }
 let batch=[q('delete from guests where (away=0 and t<?) or (away=1 and t<?)',t-18000,t-3600000),q('insert or replace into guests (id,name,kind,x,y,seat,t,activity,location,cafeItem,away,account_id,outfit,human,studio_id) select ?,?,?,?,?,case when exists(select 1 from guests where seat=? and id<>?) then null else ? end,?,?,?,?,?,?,?,?,? WHERE (? IS NULL OR '+fresh+')',id,n,kind,x,y,assignedSeat,id,assignedSeat,t,activity,location,cafeItem,away,account?.id||null,outfit,human,roomId,seq,id,seq),
  // A requested seat may belong to someone else. Never broadcast a seated
  // activity until this same transaction has successfully reserved its seat.
  q("update guests set activity='' where id=? and studio_id is null and seat is null and activity in ('salonWait','salonService','gym','upper','lower','pullup','study','play','work','sleep','sit','novel','hearth','meetingSerious','meetingCasual')",id)]
 if(inStudio && ['study','sleep','sit'].includes(activity)) {
  batch.push(q("UPDATE guests SET activity='' WHERE id=? AND studio_id=? AND EXISTS (SELECT 1 FROM guests WHERE studio_id=? AND id<>? AND activity=? AND x=? AND y=?)",id,roomId,roomId,id,activity,x,y))
 }
 if(location!=='ralph')batch.push(closePair())
 if(location==='ralph' && ['tea','chess','film','flowers'].includes(activity)){
  batch.push(q("UPDATE guests SET activity='' WHERE id=? AND location='ralph' AND NOT EXISTS (SELECT 1 FROM ralph_pairs WHERE kind=guests.activity AND (receiver=? OR (sender=? AND kind!='flowers')) AND state='active' AND expires>?)",id,id,id,t))
 }
 batch.push(...releaseScreens(q,id))
 const screenIndex=hasScreen?syncScreen(batch,q,id,seq,t,data.screen,location):-1
 if(seq!==null)batch.push(remember(),q('DELETE FROM presence_receipts WHERE t<?',t-300000));
 if(msg)batch.push(q('insert into chat(uid,name,kind,msg,t,studio_id) select ?,?,?,?,?,? where not exists(select 1 from chat where uid=? and t>?)',uid,n,kind,msg.slice(0,100),t,roomId,uid,t-650))
 // Claim only gifts tied to the same private presence token. Older sessions
 // can be restored while the corresponding invitation and receipt still exist.
 if(account&&data.claimGifts===true){
   batch.push(q(`INSERT OR IGNORE INTO studio_bouquets(order_id,recipient)
     SELECT o.id,? FROM ralph_pairs p JOIN shop_orders o ON o.account_id=p.payer AND o.request_id=p.rid
     WHERE p.receiver=? AND p.kind='flowers' AND p.state IN ('active','closed')
     AND o.store='ralph' AND o.item='flowers'`,account.id,id),
     q('UPDATE studio_bouquets SET recipient=?,guest=NULL WHERE guest=?',account.id,id));
 }
 const homeIndex=batch.length;
 if(inStudio)batch.push(q("SELECT breed,nickname FROM companions WHERE owner=? AND mode='home' ORDER BY breed",roomId));
 const crownIndex=batch.length;
 if(inStudio&&data.petCare===true)batch.push(q("SELECT 1 FROM plan_badges WHERE account_id=? AND badge='crown'",roomId));
 const careIndex=batch.length;
 if(data.petCare===true)batch.push(q(`SELECT a.owner,a.breed,a.action,a.sku,a.started FROM pet_actions a
   JOIN companions p ON p.owner=a.owner AND p.breed=a.breed
   WHERE a.started>? AND ((p.mode='home' AND a.owner=?) OR (p.mode='follow' AND EXISTS(
     SELECT 1 FROM guests g WHERE g.account_id=a.owner AND g.location=? AND g.studio_id IS ? AND g.away=0)))
   ORDER BY a.started`,t-4800,roomId,location,roomId));
 // Derive recent treatment frames from paid orders. No receipt, balance or
 // player-supplied costume data is shared with the salon audience.
 const salonView=location==='salon' ? `CASE WHEN activity='salonService' AND location='salon' THEN
   (SELECT json_object('time',purchased_at,'pair',json(item)) FROM shop_orders o
    WHERE o.store='salon' AND o.account_id=guests.account_id AND o.purchased_at>?
    ORDER BY o.id DESC LIMIT 1) END AS treatment,` : ''
 const guestIndex=batch.length+1
 batch.push(q('delete from chat where t<?',t-1800000),q("select "+salonView+"name,kind,x,y,seat,activity,location,cafeItem,away,account_id,outfit,human,studio_id,(select breed from companions where owner=guests.account_id and mode='follow') as follower,(select nickname from companions where owner=guests.account_id and mode='follow') as petName,exists(select 1 from plan_badges where account_id=guests.account_id and badge='crown') as petCrown,(select a.name from accounts a where a.id=guests.studio_id) as studio_name,id=? as self,substr(id,5,10) as uid from guests where id like 'pub:%'",...(salonView?[t-24000]:[]),id),q("select id,substr(uid,3) as uid,name,kind,msg,t from chat where studio_id IS ? and uid like 'p:%' order by id desc limit 40",roomId))
 const owner=typeof data.owner==='string'&&/^[a-f0-9-]{36}$/.test(data.owner)?data.owner:token
 const job=data.job
 batch.push(q('delete from tasks where account_id is null and t<?',t-86400000))
 if(job&&typeof job.id==='string'&&/^[a-f0-9-]{36}$/.test(job.id)){
 if(job.op==='add'&&typeof job.body==='string'&&job.body.trim())batch.push(q('insert or ignore into tasks(id,owner,name,body,t) select ?,?,?,?,? where (select count(*) from tasks where owner=?)<10',job.id,owner,n,job.body.trim().slice(0,90),t,owner))
 if(job.op==='remove')batch.push(q('delete from tasks where account_id is null and owner=? and id=?',owner,job.id))
 if(['done','undo'].includes(job.op))batch.push(q('update tasks set done=? where account_id is null and owner=? and id=?',job.op==='done'?1:0,owner,job.id))
 }
 batch.push(q('select id,name,body,done,owner=? as mine from tasks where account_id is null order by mine desc,t desc limit 100',owner))
 const results=await DB.batch(batch),[g,c]=results.slice(guestIndex),tasks=results.at(-1).results
 const ralph=location==='ralph'&&!away?await ralphSync(DB,id,account,data.ralph,t,seq):undefined
 return Response.json({petActions:data.petCare===true?results[careIndex].results:undefined,homePets:inStudio?results[homeIndex].results.map(p=>data.petCare===true&&results[crownIndex].results.length?{...p,crown:true}:p):undefined,ralph,studio:studio??undefined,screen:screenIndex<0?undefined:results[screenIndex].results[0]??null,tasks,g:g.results.map(p=>palmHuman.profile({...p,outfit:JSON.parse(p.outfit)})),c:c.results.reverse(),t},{headers})
}}
