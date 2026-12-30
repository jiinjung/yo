// Bottom-centre anchors. Existing two-coordinate layouts face forward (0°).
// The editor, renderer and server use the same oriented footprints.
globalThis.studioPlan = (() => {
  const sizes = {bed:[128,64], desk:[104,64], sofa:[120,56]};
  const initial = {bed:[536,164], desk:[380,204], sofa:[520,288]};
  const items = Object.keys(sizes);
  const bounds={l:276,t:96,r:620,b:308};
  // An article can have several independent placements. The suffix identifies
  // the copy within this room, never a receipt or a different product.
  const sku=key=>typeof key==="string"?key.split("~")[0]:"";
  const bouquet={id:"bouquet",mode:"small",kind:"flowers",name:"랄프스 장미 꽃다발",model:"Ralph’s Coffee",group:"받은 선물"};
  const lamp={id:"starLamp",mode:"small",kind:"lamp",name:"별빛 스탠드",model:"7일 연속 달성",group:"받은 선물"};
  const sprout={id:"sproutLamp",mode:"small",kind:"lamp",name:"새싹 무드등",model:"습관 7일 연속",group:"받은 선물"};
  const product=key=>sku(key)==="sproutLamp"?sprout:sku(key)==="starLamp"?lamp:sku(key)==="bouquet"?bouquet:ikeaCatalog.byId[sku(key)];
  const instanceKey=key=>/^(?:sproutLamp|starLamp|bouquet|i\d{8}(?:-[oh])?)(?:~[1-9]\d{0,2})?$/.test(key)&&!!product(key);
  const fixed=["bed","desk","sofa","cover","rug"];
  const smallSlots=["d0","d1","s0","s1","s2","s3","s4","s5"];
  const keys=layout=>Object.keys(layout).filter(k=>k!=="fittings"&&k!=="decor"&&k!=="layers"&&!(items.includes(k)&&layout[k]===null));
  const furnitureType=key=>key==="mat"?"rug":key==="painting"?"art":items.includes(key)?key:product(key)?.kind;
  // Rugs are below furniture, prints and mirrors are on the wall. Both use
  // centre anchors, independently of the collision grid used for walking.
  const layerDefaults={mat:[446,229,0],painting:[587,62,0]};
  const basics={bed:"기본 침대",desk:"기본 책상",sofa:"기본 소파",mat:"기본 러그",painting:"기본 그림"};
  const rotatable=key=>["desk","bed","sofa","table","chair","rug"].includes(furnitureType(key));
  const layerType=key=>["rug","art","mirror"].includes(furnitureType(key));
  const floor={l:12,t:104,r:628,b:332},wall={l:272,t:26,r:624,b:94};
  const windows=[{l:325,r:386,t:36,b:96},{l:391,r:455,t:37,b:96},{l:461,r:522,t:36,b:96}];
  const shapeSizes={rect:[144,76],round:[108,96],half:[120,54]};
  function layerSize(key,a=0){
    const p=product(key);
    if(key==="mat")return a%180?[100,220]:[276,124];
    if(key==="painting")return [48,36];
    if(p.mode==="rug"){
      const [w,h]=shapeSizes[p.shape];
      return a%180?[h,w]:[w,h];
    }
    if(p.mode==="mirror")return [[38,38],[26,58],[26,46],[38,38],[42,42],[28,38],[28,28],[30,44],[28,38],[36,36],[26,56],[34,38],[30,54],[28,46],[44,32],[26,48],[26,40],[22,50],[30,40],[26,38]][p.style];
    return [[42,30],[32,32],[46,26],[26,36],[30,30],[34,34]][p.style%6];
  }
  const overlaps=(a,b,d=2)=>a.l<b.r+d&&a.r>b.l-d&&a.t<b.b+d&&a.b>b.t-d;
  function layerRect(key,[x,y,a]){
    const [w,h]=layerSize(key,a);
    return {l:x-w/2,t:y-h/2,r:x+w/2,b:y+h/2};
  }
  function layerFits(layers,key,pose){
    if(!["mat","painting"].includes(key)&&(!instanceKey(key)||!layerType(key)))return false;
    const rug=furnitureType(key)==="rug";
    if(!Array.isArray(pose)||pose.length!==3||!pose.every(Number.isInteger)||
      !(rug?[0,90,180,270]:[0]).includes(pose[2]))return false;
    const a=layerRect(key,pose),zone=rug?floor:wall;
    if(a.l<zone.l||a.t<zone.t||a.r>zone.r||a.b>zone.b)return false;
    if(rug)return true;
    return !windows.some(w=>overlaps(a,w,1))&&!Object.entries(layers).some(([k,pos])=>
      k!==key&&furnitureType(k)!=="rug"&&overlaps(a,layerRect(k,pos)));
  }
  function slide(layout,key,x,y,a=layout.layers[key][2]){
    const zone=furnitureType(key)==="rug"?floor:wall,[w,h]=layerSize(key,a);
    const lock=(v,l,r)=>Math.round(Math.min(r,Math.max(l,v)));
    const pose=[lock(x,zone.l+w/2,zone.r-w/2),lock(y,zone.t+h/2,zone.b-h/2),a];
    return {...layout,layers:{...layout.layers,[key]:pose}};
  }
  function hang(next,key){
    const layers=next.layers;
    if(furnitureType(key)==="rug"){
      const count=Object.keys(layers).filter(k=>furnitureType(k)==="rug").length;
      layers[key]=key==="mat"?layerDefaults.mat:[420+(count%3-1)*86,196+count%2*58,0];
      return next;
    }
    const start=layerDefaults[key];
    if(start&&layerFits(layers,key,start)){layers[key]=start;return next;}
    const [w,h]=layerSize(key);
    // Try wall centre height first, then scan every pixel for close fits.
    const ys=Array.from({length:wall.b-wall.t-h+1},(_,i)=>wall.t+h/2+i);
    ys.sort((a,b)=>Math.abs(a-60)-Math.abs(b-60));
    for(const y of ys)for(let x=wall.l+w/2;x<=wall.r-w/2;x++){
      if(layerFits(layers,key,[x,y,0])){layers[key]=[x,y,0];return next;}
    }
    return null;
  }
  function putDefault(layout,key){
    const next=upgrade(layout);
    if(Object.hasOwn(layerDefaults,key))return hang(next,key);
    if(!items.includes(key))return null;
    delete next.fittings[key];
    if(next[key])return next;
    next[key]=initial[key];
    return valid(next)?next:turn(next,key,0);
  }
  function isDefault(layout,key){
    return items.includes(key)?!!layout[key]&&!layout.fittings?.[key]:!!layout.layers?.[key];
  }

  function size(key,angle=0) {
    const [w,h]=sizes[furnitureType(key)]||(
      product(key)?.i>=120 && product(key).i<140 ? [72,48] :
      product(key)?.i>=100 && product(key).i<120 ? [40,40] : [48,48]);
    return angle%180?[h,w]:[w,h];
  }
  function rect(layout,key) {
    if(layerType(key))return layerRect(key,layout.layers[key]);
    const [x,y,angle]=layout[key],[w,h]=size(key,angle);
    return {l:x-w/2,t:y-h,r:x+w/2,b:y};
  }
  function placements(layout){
    const list=keys(layout).filter(k=>!items.includes(k)).map(key=>({key,id:sku(key)}));
    for(const [key,id] of Object.entries(layout.fittings||{}))list.push({key,id});
    for(const key of Object.keys(layout.decor||{}))list.push({key,id:sku(key)});
    for(const key of Object.keys(layout.layers||{}))if(!Object.hasOwn(layerDefaults,key))list.push({key,id:sku(key)});
    return list;
  }
  const goods=layout=>placements(layout).map(p=>p.id);

  // Surface coordinates follow the furniture, including when its owner rotates it.
  // Each rectangle is the usable top of the illustrated piece in room pixels.
  const shelfKeys=["shelf0","shelf1","shelf2"];
  function surface(layout,key){
    const row=shelfKeys.indexOf(key);
    if(row>=0)return {key,x:422,y:57+row*16,w:19,h:0,angle:0,size:17};
    const type=furnitureType(key);
    if(!["desk","bed","sofa","table","chair","storage"].includes(type)||!Object.hasOwn(layout,key)||!layout[key])return null;
    const [x,y,angle=0]=layout[key],side=angle%180!==0;
    let dx=0,dy,w,h,s=26;
    if(type==="desk"){
      dx=side?(angle===90?-11:11):0;
      dy=side?-61:angle?-44:-31;w=side?12:43;h=side?32:7;
    }else if(type==="bed"){
      dy=side?-63:-32;w=side?23:51;h=side?42:14;s=30;
    }else if(type==="sofa"){
      dy=side?-58:-18;w=side?15:43;h=side?37:7;s=29;
    }else if(type==="chair"){
      dx=side?(angle===90?-4:4):0;dy=product(key).i>=100?-15:-17;w=9;h=4;s=22;
    }else if(type==="table"){
      const i=product(key).i;
      dy=i>=130?-29:i>=120?-21:-30;w=i>=120?24:14;h=i>=120?6:4;s=23;
      if(side){dy=i>=120?-43:-31;w=14;h=i>=120?21:11;}
    }else{
      const i=product(key).i;
      dy=i===32?-42:i===38?-36:-41;w=i===36?16:9;h=2;s=22;
    }
    return {key,x:x+dx,y:y+dy,w,h,angle,size:s};
  }
  const surfaces=layout=>[...keys(layout),...shelfKeys].map(k=>surface(layout,k)).filter(Boolean);
  const rotate=(u,v,a)=>a===90?[-v,u]:a===180?[-u,-v]:a===270?[v,-u]:[u,v];
  function point(layout,[parent,u,v]){
    const s=surface(layout,parent),[a,b]=rotate(u,v,s.angle);
    return {x:s.x+Math.round(a*s.w/100),y:s.y+Math.round(b*s.h/100),size:s.size,parent};
  }
  function attachment(s,x,y){
    const offset=(value,range)=>range?Math.max(-100,Math.min(100,Math.round(100*value/range))):0;
    return [s.key,...rotate(offset(x-s.x,s.w),offset(y-s.y,s.h),(360-s.angle)%360)];
  }
  function nearest(layout,x,y){
    let best=null,distance=Infinity;
    for(const s of surfaces(layout)){
      const dx=Math.max(0,Math.abs(x-s.x)-s.w),dy=Math.max(0,Math.abs(y-s.y)-s.h);
      const d=dx*dx+dy*dy;
      if(d<distance && dx<=12 && dy<=(s.h?16:8)){best=s;distance=d;}
    }
    return best&&attachment(best,x,y);
  }
  function fits(layout,key,pose){
    const a=point(layout,pose);
    for(const [other,pos] of Object.entries(layout.decor||{})){
      if(other===key||pos[0]!==pose[0])continue;
      const b=point(layout,pos);
      if(Math.hypot(a.x-b.x,a.y-b.y)<a.size*.5)return false;
    }
    return true;
  }
  // First-generation desk and bookcase slots retain their original positions.
  function upgrade(layout){
    const fittings={...layout.fittings},decor={...layout.decor};
    const layers={...(layout.layers||layerDefaults)};
    if(fittings.rug){
      delete layers.mat;
      layers[fittings.rug]=layerDefaults.mat;
      delete fittings.rug;
    }
    const next={...layout,fittings,decor,layers};
    for(const slot of smallSlots){
      if(!fittings[slot])continue;
      const n=Number(slot[1]),parent=slot[0]==="d"?"desk":"shelf"+Math.floor(n/2);
      const s=surface(layout,parent);
      const pose=parent==="desk"?[parent,n?77:-77,0]:attachment(s,n%2?435:410,s.y);
      decor[fittings[slot]]=pose;
      delete fittings[slot];
    }
    return next;
  }
  function valid(layout){
    if(!layout||typeof layout!=="object"||Array.isArray(layout)||!items.every(k=>Object.hasOwn(layout,k)))return false;
    const {fittings={},decor={},layers={}}=layout;
    if([fittings,decor,layers].some(obj=>!obj||typeof obj!=="object"||Array.isArray(obj)))return false;
    // Check all keys and pose shapes before any pairwise wall collision tests.
    for(const [key,pose] of Object.entries(layers)){
      if(!Object.hasOwn(layerDefaults,key)&&(!instanceKey(key)||!layerType(key)))return false;
      if(!Array.isArray(pose)||pose.length!==3||!pose.every(Number.isInteger))return false;
    }
    if(!Object.entries(layers).every(([k,pos])=>layerFits(layers,k,pos)))return false;
    if(layout.layers&&fittings.rug||!layout.bed&&fittings.cover||!layout.layers&&items.some(k=>!layout[k]))return false;
    const placed=[];
    for(const key of keys(layout)){
      const pos=layout[key],main=items.includes(key);
      if(!main&&(!instanceKey(key)||!["floor",...items].includes(product(key).mode)))return false;
      if(!Array.isArray(pos)||(pos.length!==2&&pos.length!==3)||
        !pos.slice(0,2).every(v=>Number.isInteger(v)&&v%4===0)||
        (pos.length===3&&(!rotatable(key)||![0,90,180,270].includes(pos[2]))))return false;
      const {l,t,r,b}=rect(layout,key);
      if(l<bounds.l||r>bounds.r||t<bounds.t||b>bounds.b)return false;
      if(placed.some(p=>l<p.r+8&&r>p.l-8&&t<p.b+8&&b>p.t-8))return false;
      placed.push({l,t,r,b});
    }
    for(const [slot,id] of Object.entries(fittings)){
      const legacy=smallSlots.includes(slot);
      if(items.includes(slot)&&!layout[slot]||!layout.desk&&/^d[01]$/.test(slot))return false;
      if((!legacy&&!fixed.includes(slot))||typeof id!=="string"||
         ikeaCatalog.byId[id]?.mode!==(legacy?"small":slot))return false;
      if(legacy&&(Object.keys(decor).length||Object.values(fittings).filter(x=>x===id).length>1))return false;
    }
    for(const [key,pose] of Object.entries(decor)){
      if(!instanceKey(key)||product(key).mode!=="small"||!Array.isArray(pose)||pose.length!==3||
        typeof pose[0]!=="string"||!surface(layout,pose[0])||
        !pose.slice(1).every(n=>Number.isInteger(n)&&Math.abs(n)<=100))return false;
    }
    return Object.entries(decor).every(([key,pose])=>fits(layout,key,pose));
  }
  function freeKey(layout,id){
    let key=id,n=1;
    while(Object.hasOwn(layout,key)||Object.hasOwn(layout.decor||{},key)||Object.hasOwn(layout.layers||{},key))key=id+"~"+(++n);
    return key;
  }
  function arrange(layout,id){
    const {mode}=product(id),next=upgrade(layout),key=freeKey(next,id);
    if(layerType(key))return hang(next,key);
    if(mode==="cover"&&!next.bed)return null;
    if(items.includes(mode)&&!next[mode]){
      const restored=putDefault(next,mode);
      if(!restored)return null;
      restored.fittings[mode]=id;
      return restored;
    }
    if(mode==="small"){
      const surfacesByPriority=["desk","sofa","bed",...shelfKeys,...keys(next).filter(k=>!items.includes(k))];
      for(const parent of surfacesByPriority){
        const s=surface(next,parent);
        if(!s)continue;
        for(const u of [-72,72,0,-36,36,-100,100]){
          const pose=[parent,u,0];
          if(fits(next,key,pose)){
            next.decor[key]=pose;return next;
          }
        }
      }
      return null;
    }
    if(fixed.includes(mode)&&(!items.includes(mode)||next.fittings[mode]!==id)){
      next.fittings[mode]=id;
      return next;
    }
    const [w,h]=size(key);
    // Test rectangles before checking the full layout, even in a crowded room.
    const placed=keys(next).map(k=>rect(next,k));
    for(let y=bounds.t+h;y<=bounds.b;y+=4)for(let x=bounds.l+w/2;x<=bounds.r-w/2;x+=4){
      if(placed.some(p=>x-w/2<p.r+8&&x+w/2>p.l-8&&y-h<p.b+8&&y>p.t-8))continue;
      next[key]=[x,y];return next;
    }
    return null;
  }
  function stow(layout,key){
    const next=upgrade(layout);
    if(Object.hasOwn(next.layers,key))delete next.layers[key];
    else if(key==="cover")delete next.fittings.cover;
    else if(Object.hasOwn(next.decor,key))delete next.decor[key];
    else{
      if(items.includes(key)){
        next[key]=null;
        delete next.fittings[key];
        if(key==="bed")delete next.fittings.cover;
      }else delete next[key];
      for(const [other,pose] of Object.entries(next.decor))if(pose[0]===key)delete next.decor[other];
    }
    return next;
  }
  function position(x,y,angle=0) {
    const pos=[Math.round(x/4)*4,Math.round(y/4)*4];
    if(angle) pos.push(angle);
    return pos;
  }
  function turn(layout,key,delta) {
    if(!rotatable(key))return null;
    if(layerType(key)){
      const [x,y,a]=layout.layers[key];
      return slide(layout,key,x,y,(a+delta+360)%360);
    }
    const [x,y,old=0]=layout[key],angle=(old+delta+360)%360;
    const [w,h]=size(key,angle), cy=y+(h-size(key,old)[1])/2;
    // Keep the centre fixed. At an edge, slide just this piece to the nearest free grid point.
    let best=null, distance=Infinity;
    for(let top=bounds.t;top+h<=bounds.b;top+=4) {
      for(let left=bounds.l;left+w<=bounds.r;left+=4) {
        const nx=left+w/2,ny=top+h,d=(nx-x)**2+(ny-cy)**2;
        if(d>=distance)continue;
        const next={...layout,[key]:position(nx,ny,angle)};
        if(!valid(next))continue;
        if(!d)return next;
        distance=d;best=next;
      }
    }
    return best;
  }
  // Offset each usable spot from the centre, then turn it with the furniture.
  function spots(layout,key) {
    const [x,y,angle=0]=layout[key], [,h]=size(key,angle);
    // The chair faces the desk. Its seat moves to the right/left in the two side views.
    const type=furnitureType(key);
    if(type==="chair"){
      const s=surface(layout,key);
      return [[s.x,s.y+3]];
    }
    if(type==="desk") {
      if(angle===90 || angle===270)return [[x+(angle===90?17:-17),y-49]];
      return [[x,y-(angle===180?23:33)]];
    }
    const offsets=type==="sofa"?[[-21,9],[21,9]]:[[22,8]];
    return offsets.map(([u,v])=>{
      const [dx,dy]=angle===90?[-v,u]:angle===180?[-u,-v]:angle===270?[v,-u]:[u,v];
      return [x+dx,y-h/2+dy+6];
    });
  }
  const actionFor=key=>({sofa:"sit",chair:"sit",bed:"sleep",desk:"study"})[furnitureType(key)];
  function occupiedKey(layout,activity,x,y){
    return activity&&keys(layout).find(k=>actionFor(k)===activity&&spots(layout,k).some(([a,b])=>x===a&&y===b));
  }
  return {basics,rotatable,layerType,layerSize,slide,putDefault,isDefault,occupiedKey,actionFor,sku,product,keys,goods,placements,arrange,stow,upgrade,freeKey,smallSlots,furnitureType,surface,surfaces,point,attachment,nearest,fits,initial,items,rect,valid,position,turn,spots,size,bounds};
})();
