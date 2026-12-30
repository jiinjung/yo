// Shared by the profile editor and the game server. Kinds 5 and 6 belong to NPCs.
globalThis.palmHuman = (() => {
  const kind = 7;
  const defaults = Object.freeze({
    skin:'#f4bc92', iris:'#72412e', hair:'#593831', shirt:'#a73443',
    eye:6, shape:0, brows:0, nose:1, mouth:0, blush:4, glasses:0, freckles:false,
    style:0, length:5, fringe:1, height:5, muscle:3, slim:5, train:true, grow:false
  });
  const ranges = {shape:3,brows:3,nose:3,mouth:5,glasses:3,style:5,fringe:4};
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
  return {kind,defaults,validKind,valid,normalize,encoded,profile,exercise};
})();
