// Bottom-centre anchors. Existing two-coordinate layouts face forward (0°).
// The editor, renderer and server use the same oriented footprints.
globalThis.studioPlan = (() => {
  const sizes = {bed:[128,64], desk:[104,64], sofa:[120,56]};
  const initial = {bed:[536,164], desk:[380,204], sofa:[520,288]};
  const items = Object.keys(sizes);
  const bounds={l:276,t:96,r:620,b:308};
  function size(key, angle=0) {
    const [w,h]=sizes[key] || [48,48];
    return angle%180 ? [h,w] : [w,h];
  }
  function rect(layout, key) {
    const [x,y,angle]=layout[key], [w,h]=size(key,angle);
    return {l:x-w/2, t:y-h, r:x+w/2, b:y};
  }
  // A floor item gets its own grid position. Textiles and desktop objects
  // stay attached to a slot, so moving the desk also moves its contents.
  const smallSlots=["d0","d1","s0","s1","s2","s3","s4","s5"];
  const slots=[...items,"cover","rug",...smallSlots];
  const keys=layout=>Object.keys(layout).filter(k=>k!=="fittings");
  const goods=layout=>keys(layout).filter(k=>!items.includes(k)).concat(Object.values(layout.fittings||{}));
  function valid(layout) {
    if (!layout || typeof layout!=="object" || Array.isArray(layout) || !items.every(k=>Object.hasOwn(layout,k)))return false;
    const {fittings={}}=layout;
    if(!fittings || typeof fittings!=="object" || Array.isArray(fittings))return false;
    for(const [slot,id] of Object.entries(fittings)){
      const mode=smallSlots.includes(slot)?"small":slot;
      if(!slots.includes(slot) ||
          typeof id!=="string" || ikeaCatalog.byId[id]?.mode!==mode)return false;
    }
    const ids=goods(layout);
    if(new Set(ids).size!==ids.length)return false;
    const placed = [];
    for (const key of keys(layout)) {
      if(!items.includes(key) && (ikeaCatalog.byId[key]?.mode!=="floor" || layout[key]?.length!==2))return false;
      const pos = layout[key];
      if (!Array.isArray(pos) || (pos.length!==2 && pos.length!==3) ||
          !pos.slice(0,2).every(v => Number.isInteger(v) && v%4===0) ||
          (pos.length===3 && ![0,90,180,270].includes(pos[2]))) return false;
      const {l,t,r,b} = rect(layout,key);
      if (l<bounds.l || r>bounds.r || t<bounds.t || b>bounds.b) return false;
      if (placed.some(p => l<p.r+8 && r>p.l-8 && t<p.b+8 && b>p.t-8)) return false;
      placed.push({l,t,r,b});
    }
    return true;
  }
  function arrange(layout,id,slot) {
    const {mode}=ikeaCatalog.byId[id];
    const fittings={...layout.fittings},next={...layout,fittings};
    if(goods(layout).includes(id)){
      if(mode==="floor")delete next[id];
      else delete fittings[Object.keys(fittings).find(k=>fittings[k]===id)];
      return next;
    }
    if(mode!=="floor"){
      if(mode==="small"&&!smallSlots.includes(slot))return null;
      fittings[mode==="small"?slot:mode]=id;
      return valid(next)?next:null;
    }
    const [w,h]=size(id);
    for(let y=bounds.t+h;y<=bounds.b;y+=4)for(let x=bounds.l+w/2;x<=bounds.r-w/2;x+=4) {
      next[id]=[x,y];
      if(valid(next))return next;
    }
    return null;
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
  return {keys,goods,arrange,smallSlots,initial,items,rect,valid,position,turn,spots,size,bounds};
})();
