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
  const product=key=>ikeaCatalog.byId[sku(key)];
  const instanceKey=key=>/^i\d{8}(?:~[1-9]\d{0,2})?$/.test(key)&&!!product(key);
  const fixed=["bed","desk","sofa","cover","rug"];
  const smallSlots=["d0","d1","s0","s1","s2","s3","s4","s5"];
  const keys=layout=>Object.keys(layout).filter(k=>k!=="fittings"&&k!=="decor");
  const furnitureType=key=>items.includes(key)?key:product(key)?.kind;
  function size(key,angle=0) {
    const [w,h]=sizes[furnitureType(key)]||(
      product(key)?.i>=120 && product(key).i<140 ? [72,48] :
      product(key)?.i>=100 && product(key).i<120 ? [40,40] : [48,48]);
    return angle%180?[h,w]:[w,h];
  }
  function rect(layout,key) {
    const [x,y,angle]=layout[key],[w,h]=size(key,angle);
    return {l:x-w/2,t:y-h,r:x+w/2,b:y};
  }
  function placements(layout){
    const list=keys(layout).filter(k=>!items.includes(k)).map(key=>({key,id:sku(key)}));
    for(const [key,id] of Object.entries(layout.fittings||{}))list.push({key,id});
    for(const key of Object.keys(layout.decor||{}))list.push({key,id:sku(key)});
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
    if(!["desk","bed","sofa","table","chair","storage"].includes(type)||!Object.hasOwn(layout,key))return null;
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
      dy=product(key).i>=100?-15:-17;w=9;h=4;s=22;
    }else if(type==="table"){
      const i=product(key).i;
      dy=i>=130?-29:i>=120?-21:-30;w=i>=120?24:14;h=i>=120?6:4;s=23;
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
    const next={...layout,fittings,decor};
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
    const {fittings={},decor={}}=layout;
    if([fittings,decor].some(obj=>!obj||typeof obj!=="object"||Array.isArray(obj)))return false;
    const placed=[];
    for(const key of keys(layout)){
      const pos=layout[key],main=items.includes(key);
      if(!main&&(!instanceKey(key)||!["floor",...items].includes(product(key).mode)))return false;
      if(!Array.isArray(pos)||(pos.length!==2&&pos.length!==3)||
        !pos.slice(0,2).every(v=>Number.isInteger(v)&&v%4===0)||
        (pos.length===3&&(!items.includes(furnitureType(key))||![0,90,180,270].includes(pos[2]))))return false;
      const {l,t,r,b}=rect(layout,key);
      if(l<bounds.l||r>bounds.r||t<bounds.t||b>bounds.b)return false;
      if(placed.some(p=>l<p.r+8&&r>p.l-8&&t<p.b+8&&b>p.t-8))return false;
      placed.push({l,t,r,b});
    }
    for(const [slot,id] of Object.entries(fittings)){
      const legacy=smallSlots.includes(slot);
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
    while(Object.hasOwn(layout,key)||Object.hasOwn(layout.decor||{},key))key=id+"~"+(++n);
    return key;
  }
  function arrange(layout,id){
    const {mode}=ikeaCatalog.byId[id],next=upgrade(layout),key=freeKey(next,id);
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
    if(fixed.includes(key))delete next.fittings[key];
    else if(Object.hasOwn(next.decor,key))delete next.decor[key];
    else{
      delete next[key];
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
    if(key==="desk") {
      if(angle===90 || angle===270)return [[x+(angle===90?17:-17),y-49]];
      return [[x,y-(angle===180?23:33)]];
    }
    const offsets=key==="sofa"?[[-21,9],[21,9]]:[[22,8]];
    return offsets.map(([u,v])=>{
      const [dx,dy]=angle===90?[-v,u]:angle===180?[-u,-v]:angle===270?[v,-u]:[u,v];
      return [x+dx,y-h/2+dy+6];
    });
  }
  return {sku,product,keys,goods,placements,arrange,stow,upgrade,freeKey,smallSlots,furnitureType,surface,surfaces,point,attachment,nearest,fits,initial,items,rect,valid,position,turn,spots,size,bounds};
})();
