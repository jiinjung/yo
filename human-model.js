// Shared by the profile editor and the game server. Kinds 5 and 6 belong to NPCs.
globalThis.palmHuman = (() => {
  const kind = 7;
  const defaults = Object.freeze({
    skin:'#f4bc92', iris:'#72412e', hair:'#593831', shirt:'#a73443',
    eye:6, shape:0, brows:0, nose:1, mouth:0, blush:4, glasses:0, freckles:false,
    style:0, perm:0, length:5, fringe:1, height:5, muscle:3, slim:5, train:true, grow:false
  });
  // Stable IDs 0–5 keep the six original silhouettes. Each cut specifies its
  // back shape, front detail, suggested length and fringe, independent of dyes.
  const cuts=[
    ['스트레이트','sleek','side',5,1],['웨이브','wave','side',7,1],['곱슬','coil','soft',5,4],
    ['숏컷','crop','spike',1,1],['양갈래','twins','side',6,1],['더블 번','buns','soft',3,3],
    ['턱선 단발','bob','flat',2,2],['태슬 컷','blunt','split',3,0],['보브 컷','bob','sweep',3,1],
    ['프렌치 보브','bob','micro',1,2],['히메 컷','hime','flat',9,2],['허쉬 컷','wolf','feather',5,3],
    ['롱 레이어드','layer','feather',9,0],['윈드 컷','flip','sweep',5,1],['클라비 컷','blunt','airy',4,3],
    ['슬릭 롱','sleek','split',10,0],['인어 웨이브','wave','fan',10,3],['러플 단발','wave','micro',3,2],
    ['구름 컬','puff','cloud',6,4],['베이비 컬','coil','micro',2,4],['하이 포니','high','sweep',8,1],
    ['로우 포니','low','split',6,0],['사이드 포니','side','airy',8,3],['반묶음','half','fan',7,0],
    ['리본 포니','high','ribbon',7,2],['발레 번','bun','split',2,0],['메시 번','bun','feather',4,3],
    ['로우 번','chignon','sweep',2,1],['뿌까 번','buns','flat',1,2],['스페이스 번','space','star',6,1],
    ['한쪽 땋기','braid','airy',8,3],['양갈래 땋기','braids','flat',7,2],['피시테일','braid','fan',10,0],
    ['버블 트윈','bubble','ribbon',8,3],['로우 트윈','lowtwins','micro',5,2],['픽시 컷','pixie','sweep',1,1],
    ['숏 울프','wolf','spike',3,3],['비대칭 단발','asym','side',4,1],['플라워 롱','layer','flower',8,3],
    ['헤어밴드','flip','band',4,2],
    ['댄디 컷','round','flat',2,2],['시스루 댄디','round','airy',2,3],['투블럭','fade','flat',1,2],
    ['소프트 투블럭','taper','sweep',2,1],['크롭 컷','crop','micro',1,2],['버즈 컷','buzz','buzz',0,0],
    ['크루 컷','fade','crew',1,0],['아이비리그','taper','ivy',1,0],['리젠트','fade','quiff',2,0],
    ['포마드','taper','slick',2,0],['슬릭백','back','slick',3,0],['사이드 파트','round','part',2,1],
    ['센터 파트','mop','split',3,0],['가르마 6:4','round','fan',3,1],['가르마 7:3','taper','part',2,1],
    ['콤마 헤어','round','comma',2,1],['애즈 컷','mop','airy',3,3],['커튼 헤어','curtain','fan',4,0],
    ['샤기 컷','wolf','feather',4,3],['리프 컷','layer','part',4,1],['세미 울프','mullet','flat',4,2],
    ['울프 컷','mullet','spike',6,3],['멀릿','mullet','crew',5,0],['모히칸','fade','hawk',2,0],
    ['스파이키','crop','spike',2,3],['메시 헤어','mop','spike',3,3],['숏 컬','fade','cloud',1,4],
    ['테디 컬','round','cloud',2,4],['볼륨 컬','coil','fan',3,1],['아프로','puff','cloud',2,4],
    ['쉐도우 컷','mop','feather',3,4],['스핀 컷','taper','twist',2,4],['서퍼 헤어','wave','split',5,0],
    ['장발 레이어','layer','sweep',8,1],['맨 번','bun','slick',2,0],['하프 번','half','split',6,0],
    ['로우 테일','low','slick',4,0],['탑 노트','fadebun','ivy',2,0],['로프 브레이드','rows','rows',5,0],
    ['헤드밴드','mop','band',3,3]
  ].map(([name,back,front,length,fringe],id)=>({id,name,back,front,length,fringe}));
  // Existing fringe IDs keep their original meaning on saved profiles.
  const fringes=['올백','사이드뱅','풀뱅','시스루뱅','베이비 컬','커튼뱅','페더뱅','프렌치뱅','마이크로뱅','처피뱅',
    '애교 잔머리','하트뱅','초승달뱅','슬릭 가르마','애즈뱅','쉼표뱅','비대칭뱅','소프트 웨이브','젖은 머리','핀 포인트'];
  const salonSeats=[113,209,431,527];
  const isSalonSeat=id=>Number.isInteger(id)&&id>=80&&id<80+salonSeats.length;
  const perms=['기본 결','C컬','S컬','히피펌'];
  const hairOf=h=>({style:h.style,length:h.length,fringe:h.fringe,hair:h.hair.toLowerCase(),perm:h.perm??0});
  const prices={cut:4500,dye:8000,perm:12000};
  function bill(previous,next){
    const a=hairOf(previous),b=hairOf(next),lines=[];
    if(a.style!==b.style||a.length!==b.length||a.fringe!==b.fringe)lines.push(['커트',prices.cut]);
    if(a.hair!==b.hair)lines.push(['염색',prices.dye]);
    if(a.perm!==b.perm)lines.push(['펌',prices.perm]);
    return {lines,cents:lines.reduce((sum,line)=>sum+line[1],0)};
  }
  const ranges = {shape:3,brows:3,nose:3,mouth:5,glasses:3,style:cuts.length-1,perm:perms.length-1,fringe:fringes.length-1};
  const validKind = k => Number.isInteger(k) && ((k>=0 && k<=4)||k===kind);
  function valid(obj){
    return !!obj && typeof obj==='object' && !Array.isArray(obj) && Object.entries(obj).every(([k,v])=>{
      if(!Object.hasOwn(defaults,k))return false;
      switch(typeof defaults[k]){
        case 'string':return typeof v==='string' && /^#[0-9a-fA-F]{6}$/.test(v);
        case 'boolean':return typeof v==='boolean';
        default:return Number.isInteger(v)&&v>=0&&v<=(ranges[k]??10);
      }
    });
  }
  const normalize = obj => valid(obj) ? {...defaults,...obj} : {...defaults};
  const encoded = obj => JSON.stringify(normalize(obj));
  function profile(row){
    const {human,...rest}=row;
    if(human||row.kind===kind)rest.human=normalize(human?JSON.parse(human):null);
    return rest;
  }
  // Manual editing is always available. Training is cosmetic and never gives currency.
  function exercise(obj,mode){
    const h=normalize(obj);
    if(!h.train)return h;
    if(mode==='pullup'&&h.grow)h.height=Math.min(10,h.height+1);
    if(['upper','pullup','daily'].includes(mode))h.muscle=Math.min(10,h.muscle+1);
    if(['lower','daily'].includes(mode))h.slim=Math.min(10,h.slim+1);
    return h;
  }
  return {cuts,fringes,salonSeats,isSalonSeat,perms,prices,bill,hairOf,kind,defaults,validKind,valid,normalize,encoded,profile,exercise};
})();
