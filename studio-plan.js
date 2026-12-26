// Pixel coordinates use the centre of the bottom edge. The same rules run
// in the room editor and the server, including for old and new accounts.
globalThis.studioPlan = (() => {
  const sizes = {bed:[128,64], desk:[104,64], sofa:[120,56]};
  const initial = {bed:[536,164], desk:[380,204], sofa:[520,288]};
  const items = Object.keys(sizes);
  function rect(layout, key) {
    const [x,y] = layout[key], [w,h] = sizes[key];
    return {l:x-w/2, t:y-h, r:x+w/2, b:y};
  }
  function valid(layout) {
    if (!layout || typeof layout !== "object" || Object.keys(layout).length !== items.length) return false;
    const placed = [];
    for (const key of items) {
      const pos = layout[key];
      if (!Array.isArray(pos) || pos.length !== 2 || !pos.every(v => Number.isInteger(v) && v%4===0)) return false;
      const {l,t,r,b} = rect(layout,key);
      if (l<276 || r>620 || t<96 || b>308) return false;
      if (placed.some(p => l<p.r+8 && r>p.l-8 && t<p.b+8 && b>p.t-8)) return false;
      placed.push({l,t,r,b});
    }
    return true;
  }
  return {initial,sizes,items,rect,valid};
})();
