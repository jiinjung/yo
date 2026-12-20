// The same garments are used on the shop floor, in the fitting room and in the world.
const aloItems = { leggings: "레깅스", top: "브라탑", cap: "모자", pants: "바지", skirt: "테니스치마" };
const aloBottoms = ["leggings", "pants", "skirt"];
const aloColors = {
  black:  { name: "검정", main: "#33313c", light: "#585765", shade: "#191924", edge: "#14121a" },
  navy:   { name: "남색", main: "#294775", light: "#5574a4", shade: "#182d56", edge: "#121b39" },
  pink:   { name: "핑크", main: "#fa9ebd", light: "#ffdaea", shade: "#e2789d", edge: "#723550" },
  yellow: { name: "노랑", main: "#ffce4b", light: "#fff1a2", shade: "#e39b32", edge: "#753f24" },
};
const aloDefaults = { leggings: "black", top: "pink", cap: "navy", pants: "navy", skirt: "pink" };

function guestOutfit() {
  try {
    const look = JSON.parse(localStorage.palmOutfit || "{}");
    if (look && typeof look === "object" && !Array.isArray(look) &&
        aloBottoms.filter(item => look[item]).length <= 1 &&
        Object.entries(look).every(([item, color]) => Object.hasOwn(aloItems, item) && Object.hasOwn(aloColors, color))) return look;
  } catch {}
  return {};
}

function aloCap(palette) {
  const { main, light, shade, edge } = palette;
  // Origin at the underside of the brim.
  oval(0, -5, 9, 5, main, edge);
  r(-9, -5, 19, 4, edge); r(-8, -5, 17, 3, main);
  r(-2, -10, 4, 1, edge); r(-1, -10, 2, 1, light);
  r(-6, -7, 3, 1, light); r(-7, -6, 1, 3, light);
  r(6, -7, 1, 4, shade); r(7, -6, 1, 4, shade);
  r(-9, -3, 19, 3, edge); r(-7, -2, 19, 3, edge);
  r(-8, -2, 17, 1, light); r(-6, -1, 17, 1, main);
  r(6, -1, 5, 1, shade);
  const ink = palette === aloColors.yellow ? edge : "#fffaf1";
  r(-1, -6, 2, 2, ink); r(2, -7, 1, 3, ink); r(4, -6, 2, 2, ink);
}

// Draw a product at the center of a 32 by 34 pixel display cell.
function aloProduct(item, palette) {
  const { main, light, shade, edge } = palette;
  if (item === "cap") { at(-1, 6, () => aloCap(palette)); return; }
  if (item === "top") {
    for (const x of [-10, 6]) {
      box(x,-10,5,13,main,edge); r(x+1,-9,1,8,light);
    }
    box(-11,-3,23,13,main,edge);
    r(-9,-5,5,3,edge); r(5,-5,5,3,edge);
    r(-9,-4,4,3,main); r(6,-4,4,3,main);
    r(-10,-2,20,1,light); r(-10,-3,4,1,light); r(7,-3,3,1,light);
    r(-10,5,21,4,shade); r(-10,7,21,1,light); r(-10,0,2,5,light);
    r(9,-1,2,6,shade); r(5,3,3,1,"#fff9f4"); return;
  }
  if (item === "skirt") {
    pixelShape([[-9,-8],[10,-8],[15,10],[6,11],[0,10],[-6,11],[-14,10]],edge);
    pixelShape([[-8,-7],[9,-7],[14,9],[-13,9]],main);
    for (const d of [-1,1]) {
      pixelShape([[d*6,-3],[d*11,9],[d*8,9]],shade);
      pixelShape([[d*3,-3],[d*6,9],[d*4,9]],light);
      r(d*2,0,1,9,shade);
    }
    r(-9,-8,19,5,edge); r(-8,-7,17,3,main); r(-8,-7,17,1,light);
    r(4,-6,3,1,"#fff9f4"); return;
  }
  const wide = item === "pants";
  for (const side of [-1,1]) {
    const leg = (inset, color) => pixelShape([[side*(9-inset),-13],[side*(wide?12-inset:8-inset),14],
      [side*((wide?1:3)+inset),14],[side*inset,-2],[side*inset,-13]], color);
    leg(0, edge); leg(1, main);
    r(side*6,-8,1,wide?19:13,light);
    r(side*(wide?9:7),1,1,11,shade);
    if (wide) { r(side*4,-5,3,2,shade); r(side<0?-11:2,11,9,2,shade); }
    else r(side<0?-7:4,11,4,2,shade);
  }
  box(-9,-14,19,6,shade,edge); r(-8,-13,17,2,main); r(-8,-13,16,1,light);
  r(-1,-6,3,4,main); r(4,-12,3,1,"#fff9f4");
}

// Lift the face just enough to leave a waistband below each character's smile.
function outfitLift(kind, look) {
  if (look?.top) return [5, 6, 2, 3, 6][kind] || 0;
  if (look && aloBottoms.some(key => look[key])) return [2, 1, 0, 0, 3][kind] || 0;
  return 0;
}
function drawDressedSprite(kind, step, sleep, hideFeet, look) {
  const lift = outfitLift(kind, look), bottom = aloBottoms.find(key => look[key]);
  const skin = characterColors[kind], width = [9,7,7,6,10][kind];
  const dressed = !!(bottom || look.top);
  if (dressed) {
    // Re-anchor feet to the floor even as the face moves. Preserve tails and ears.
    oval(0,-6,width,6,skin);
    if (!hideFeet) for (const d of [-1,1]) oval(d * (width-3), (bottom ? 0 : -1)+d*step, 4, 2, skin);
  }
  at(0, -lift, () => sprite(kind, step, sleep, dressed || hideFeet, false));
  if (look.top) {
    const { main, light, shade, edge } = aloColors[look.top];
    const w = width;
    for (const d of [-1,1]) {
      const x = d * (w-2);
      r(x-1,-12,3,5,edge); r(x,-12,1,4,main);
    }
    box(-w,-10,2*w+1,6,main,edge);
    r(-w+1,-9,2*w-1,1,light);
    r(-w+1,-6,2*w-1,1,shade);
    r(w-4,-7,2,1,"#fff8ee");
  }
  if (bottom) {
    const { main, light, shade, edge } = aloColors[look[bottom]];
    const w = width;
    if (bottom === "skirt") {
      pixelShape([[-w,-6],[w+1,-6],[w+5,0],[w,1],[4,0],[0,1],[-5,0],[-w,1],[-w-4,0]],edge);
      pixelShape([[-w+1,-5],[w,-5],[w+3,-1],[-w-2,-1]],main);
      for (const d of [-1,1]) {
        r(d*3,-4,1,3,shade); r(d*4,-2,1,2,shade);
        r(d*(w-2),-3,1,2,light); r(d*(w-1),-2,1,2,light);
      }
      r(-1,-3,2,3,light);
    } else {
      const wide = bottom === "pants";
      for (const d of [-1,1]) {
        const end = wide ? w+1 : w-1, inside = wide ? 1 : 2;
        const y = hideFeet ? -1 : Math.round(step*d/2);
        const x = d < 0 ? -end : inside;
        box(x,-5,end-inside+1,6+y,main,edge);
        r(x+1,-4,1,4+y,light);
        r(x+end-inside-1,-4,1,4+y,shade);
        if (wide) r(x+1,y-1,end-inside-1,1,shade);
      }
    }
    r(-w,-5,2*w+1,2,edge); r(-w+1,-5,2*w-1,1,light); r(-w+1,-4,2*w-1,1,main);
  }
  if (look.top && (kind === 1 || kind === 4)) {
    for (const d of [-1,1]) oval(d*width,-9,2,2,skin);
  }
  if (look.cap) {
    if (kind === 1) {
      at(4, -24-lift, () => {
        pixelShape([[-2,3],[0,-2],[7,-6],[10,-5],[8,-1],[3,2]],"#24583f");
        pixelShape([[0,1],[2,-2],[8,-5],[6,-1]],"#79c447");
      });
    }
    const by = [-18,-16,-21,-21,-17][kind] - lift;
    at(kind === 2 ? -1 : 0, by, () => aloCap(aloColors[look.cap]));
  }
}

let fittingLook = {}, fittingItem = "leggings";
function drawAloCanvas(canvas, paint) {
  const previous = c;
  try {
    c = canvas.getContext("2d"); c.clearRect(0,0,canvas.width,canvas.height);
    c.imageSmoothingEnabled = false;
    paint();
  } finally { c = previous; }
}
function tryItem(item, color) {
  if (aloBottoms.includes(item)) for (const key of aloBottoms) delete fittingLook[key];
  fittingItem = item;
  fittingLook[item] = color;
  renderFitting();
}
function renderFitting() {
  const chosen = fittingLook[fittingItem];
  for (const button of $("fitItems").children) {
    const item = button.dataset.item;
    button.setAttribute("aria-pressed", String(fittingItem === item));
    button.classList.toggle("equipped", !!fittingLook[item]);
    button.setAttribute("aria-label", aloItems[item] + (fittingLook[item] ? " · " + aloColors[fittingLook[item]].name + " 착용" : ""));
    drawAloCanvas(button.firstChild, () => at(16,17,() => aloProduct(item, aloColors[fittingLook[item] || aloDefaults[item]])));
  }
  for (const button of $("fitColors").children)
    button.setAttribute("aria-pressed", String(chosen === button.dataset.color));
  const parts = ["cap", "top", ...aloBottoms].filter(key => fittingLook[key]);
  $("fitLook").textContent = parts.map(key => aloColors[fittingLook[key]].name + " " + aloItems[key]).join(" · ") || "기본 모습";
  $("fitColorTitle").textContent = aloItems[fittingItem] + " 색상";
  $("fitRemove").textContent = aloItems[fittingItem] + " 벗기";
  $("fitRemove").disabled = !chosen;
  $("fitReset").disabled = !parts.length;
  drawAloCanvas($("fitPreview"), () => {
    r(0,0,118,52,"#f2dfcd");
    for (let x=0;x<118;x+=6) r(x,0,1,52,"#ecd5bf");
    for (const x of [16,102]) {
      r(x,0,1,11,"#57443b"); e(x,11,4,3,"#cc9263"); e(x,13,3,1,"#fff6c2");
      for (const y of [26,33,40]) { r(x-1,y,3,1,"#fffdf0"); r(x,y-1,1,3,"#fffdf0"); }
    }
    oval(59,32,28,31,"#fffbf2","#bc906c"); e(59,32,25,28,"#f9ebdf");
    pixelShape([[35,33],[42,9],[56,5],[35,39]],"#fff8eb");
    r(0,41,118,11,"#d1a37b"); r(0,42,118,1,"#e7c399");
    e(59,47,33,5,"#98725d"); e(59,45,33,5,"#fff6e9"); shadow(59,44,15,2);
    at(59,43,() => sprite(me.kind,0,false,false,true,fittingLook));
  });
}
function showFitting(item, color) {
  if (!joined || sceneOf(me) !== "alo") return;
  keys = {}; route = []; message.blur(); log.hidden = true; act.close();
  fittingLook = { ...me.outfit };
  fittingItem = item || Object.keys(fittingLook)[0] || "leggings";
  if (item && !fittingLook[item]) tryItem(item, color || aloDefaults[item]);
  else renderFitting();
  $("fitting").showModal();
}
for (const [item,name] of Object.entries(aloItems)) {
  const button = document.createElement("button"), cv = document.createElement("canvas");
  cv.width = 32; cv.height = 34;
  button.dataset.item = item;
  button.append(cv, document.createTextNode(name));
  button.onclick = () => tryItem(item, fittingLook[item] || aloDefaults[item]);
  $("fitItems").append(button);
}
for (const [key,color] of Object.entries(aloColors)) {
  const button = document.createElement("button");
  button.dataset.color = key; button.style.setProperty("--swatch", color.main);
  button.textContent = color.name;
  button.onclick = () => tryItem(fittingItem, key);
  $("fitColors").append(button);
}
$("fitClose").onclick = () => $("fitting").close();
$("fitReset").onclick = () => { fittingLook = {}; renderFitting(); };
$("fitRemove").onclick = () => { delete fittingLook[fittingItem]; renderFitting(); };
$("fitApply").onclick = () => {
  if (sceneOf(me) !== "alo") return;
  me.outfit = { ...fittingLook };
  $("fitting").close();
  profileView(); sync();
  toast(Object.keys(me.outfit).length ? "새 코디를 입었어요!" : "기본 모습으로 돌아왔어요.");
  if (account) saveAccountProfile();
  else {
    try { localStorage.palmOutfit = JSON.stringify(me.outfit); }
    catch { toast("입었어요. 이 브라우저에서는 코디를 저장할 수 없어요."); }
  }
};
const fittingAction = document.createElement("button");
fittingAction.className = "option"; fittingAction.dataset.mode = "outfit";
fittingAction.textContent = "옷 입어보기";
fittingAction.onclick = () => showFitting();
actOptions.append(fittingAction);
me.outfit = guestOutfit();
profileView();

// Store layout. Display fronts are also the click targets on the shop floor.
const aloIslands = [166, 474];
function aloBlocked(x, y) {
  return y < 191 || aloIslands.some(cx => Math.abs(x-cx) < 88 && y > 217 && y < 287);
}
function aloDisplayAt(x, y) {
  for (const cx of aloIslands) {
    if (Math.abs(x-cx) < 84 && y >= 192 && y <= 283) {
      if (cx < 320) return x < cx-25 ? ["leggings","pink"] : x < cx+38 ? ["top","pink"] : ["skirt"];
      return x < cx-28 ? ["cap","yellow"] : x < cx+37 ? ["pants","navy"] : ["leggings","black"];
    }
  }
  if (y >= 347 && y < 427 && Math.abs(x-320) >= 50 && Math.abs(x-320) < 168)
    return Math.abs(x-320) < 93 ? ["top","pink"] : ["pants","navy"];
  if (y < 52 || y > 190) return null;
  if (y > 119 && x >= 100 && x <= 136) return y > 164 ? ["skirt","pink"] : ["top","pink"];
  if (y > 119 && x >= 508 && x <= 544) return y < 139 ? ["cap","black"] : y > 158 ? ["pants","navy"] : ["top"];
  if (x < 230) return x < 109 ? ["leggings"] : x < 142 ? ["pants"] : x < 175 ? ["top"] : ["skirt"];
  if (x < 410) return x > 340 && y > 103 && y < 137 ? ["cap","black"] : [];
  return x < 467 ? ["skirt"] : x < 500 ? ["top"] : x < 533 ? ["pants"] : ["leggings"];
}

const aloIvory = {main:"#fff9e9", light:"#ffffff", shade:"#dfd6cd", edge:"#796559"};
const aloStone = {main:"#beb7b2", light:"#e3dfd8", shade:"#978d89", edge:"#5d5455"};
function aloStack(x, y, palette, n, w=30) {
  const {main, light, shade, edge} = palette;
  for (let i=0; i<n; i++) {
    const xx = x-Math.floor(w/2)+(i%2), yy = y-i*4;
    box(xx,yy-5,w,6,main,edge);
    r(xx+1,yy-4,w-2,1,light); r(xx+2,yy-2,w-5,2,shade);
    r(xx+3,yy-3,3,1,light);
    if (i === n-1) {
      pixelShape([[xx,yy-5],[xx+4,yy-11],[xx+w-4,yy-11],[xx+w,yy-5]],edge);
      pixelShape([[xx+1,yy-5],[xx+5,yy-10],[xx+w-5,yy-10],[xx+w-1,yy-5]],main);
      r(xx+5,yy-10,w-10,1,light); r(xx+w-10,yy-7,4,1,"#fff9f1");
    }
  }
}
function aloLeafPot(x, y, scale) {
  at(x,y,() => {
    shadow(0,1,24,5);
    r(-2,-64,4,54,"#4f5931");
    for (const [dx,dy] of [[-4,-70],[13,-60],[-17,-55],[2,-48],[18,-39],[-20,-32],[5,-27]]) {
      const d=dx<0?-1:1;
      pixelShape([[0,dy+13],[dx,dy-3],[dx+2,dy],[0,dy+16]],"#405436");
      at(dx,dy,() => {
        c.scale(d,1);
        pixelShape([[-7,4],[-7,-4],[-2,-10],[11,-13],[12,-3],[8,5],[0,9]],"#233f31");
        pixelShape([[-6,3],[-6,-4],[-1,-9],[10,-11],[6,-5],[0,1],[-4,5]],"#507744");
        pixelShape([[-3,6],[10,-9],[9,0],[6,5],[0,7]],"#346044");
        pixelShape([[-6,8],[6,-7],[2,1]],"#8da657");
      });
    }
    box(-12,-20,25,21,"#d7c0aa","#79604c");
    r(-9,-19,6,19,"#f6ebda"); r(7,-19,5,19,"#b1957f");
    box(-14,-23,29,5,"#f8e7cc","#79604c");
  },scale);
}
function aloRack(x, right) {
  const steel="#302b2e", brass="#b08b61";
  at(x,0,() => {
    box(-76,56,153,107,"#c4a486","#7f5f49");
    r(-73,58,147,4,"#fff1c0");
    for(let i=0;i<10;i++) r(-73,62+i*9,147,9,"rgba(255,237,192,"+(.46-i*.042)+")");
    for(const dx of [-71,71]) {
      r(dx-1,24,3,151,steel); r(dx,24,1,151,"#63514b");
      box(dx-6,171,14,4,brass,steel);
    }
    r(-71,73,145,4,steel); r(-70,74,143,1,brass);
    const picks=right ? [aloColors.pink,aloIvory,aloColors.navy,aloColors.black] : [aloColors.black,aloStone,aloColors.pink,aloIvory];
    for(let col=0;col<4;col++) {
      const x0=-59+col*33;
      const item=(right?["skirt","top","pants","leggings"]:["leggings","pants","top","skirt"])[col];
      const palette=picks[col];
      for(let j=0;j<3;j++){
        const px=x0+j*5;
        r(px-1,71,4,2,steel); r(px+2,73,1,7,steel);
        pixelShape([[px+2,78],[px+17,88],[px-13,88]],steel);
        pixelShape([[px+2,80],[px+13,87],[px-9,87]],"#d7b08d");
        const h=item==="leggings"||item==="pants"?52:30;
        box(px-9,86,17,h,palette.shade,palette.edge);
        r(px-8,89,2,h-5,palette.light);
      }
      const px=x0+10;
      if (item==="leggings"||item==="pants") {
        at(px,113,() => {c.scale(1,2); aloProduct(item,palette);});
      } else {
        at(px,125,()=>aloProduct("skirt",palette));
        at(px,97,()=>aloProduct("top",palette));
      }
    }
    box(-75,146,151,26,"#b78861","#604332");
    for(const dx of [-72,-24,24]) {
      box(dx,150,47,19,"#d8ad7e","#936944"); r(dx+19,153,10,2,steel);
      r(dx+1,151,45,1,"#efce99");
    }
    box(-78,144,157,5,"#f3d3a2","#805c43");
  });
}
function aloMannequin(x, y, right) {
  at(x,y,()=>{
    const porcelain="#fff8e9", rim="#8e7567";
    e(0,0,18,3,"#86654c");
    for(const d of [-1,1]) {
      box(d*6-3,-32,7,30,porcelain,rim); oval(d*7,-2,5,2,porcelain,rim);
      box(d*13-3,-47,7,25,porcelain,rim); oval(d*13,-22,3,4,porcelain,rim);
    }
    box(-9,-49,19,23,porcelain,rim);
    box(-3,-56,7,10,porcelain,rim); oval(0,-60,8,10,porcelain,rim);
    e(-2,-62,4,5,"#ffffff"); r(5,-64,1,8,"#e9d9c4");
    at(0,-42,()=>aloProduct("top",right ? aloIvory : aloColors.pink));
    at(0,right?-18:-23,()=>aloProduct(right?"pants":"skirt",right?aloColors.navy:aloColors.pink));
    if (right) at(-1,-63,()=>aloCap(aloColors.black));
  });
}
function aloIsland(x,right) {
  const {black,pink,navy,yellow} = aloColors;
  at(x,276,()=>{
    e(4,1,91,11,"#77513e33"); r(-75,-8,151,14,"#79523e");
    box(-80,-34,161,36,"#c29065","#764c36");
    for(let i=-77;i<=77;i+=5){
      r(i,-32,2,32,"#ad7954"); r(i+2,-32,2,32,"#e3b586");
    }
    r(-79,-33,158,4,"#95603c"); r(-78,-1,157,2,"#e0b080");
    pixelShape([[-83,-32],[-71,-62],[72,-62],[84,-32]],"#785039");
    pixelShape([[-81,-32],[-70,-61],[71,-61],[82,-32]],"#eec497");
    for(let i=0;i<25;i++) r(-69+R(116),-60+R(26),6+R(16),1,"#be82523d");
    box(-83,-34,167,6,"#e4ac78","#895f40"); r(-82,-33,165,2,"#ffdfae");
    for(const dx of [-52,-15,21,56]) e(dx,-40,17,3,"#83594356");
    if (right) {
      aloStack(-51,-40,aloIvory,2);
      aloStack(-14,-40,navy,4); aloStack(22,-40,aloStone,3);
      aloStack(56,-40,black,4,27);
      at(-51,-51,()=>aloCap(yellow));
    } else {
      aloStack(-54,-40,pink,5,33); aloStack(-16,-40,aloStone,2);
      at(20,-46,()=>aloProduct("top",aloColors.pink));
      aloStack(57,-41,aloIvory,4,25);
    }
    box(-16,-23,33,16,"#332d30","#553d33");
  });
  sign(x,264,"alo","#fff5e8",12,650);
}
function campusAlo() {
  const oak="#b17a52", ink="#30282b", cream="#fff1d7";
  r(-180,-120,1000,600,"#e3cbb3");
  // Travertine tiles and two shafts of daylight from the storefront.
  for(let y=155;y<480;y+=32) {
    r(-180,y,1000,1,"#cbb19d"); r(-180,y+1,1000,1,"#f6dfca");
    for (let x=-180;x<840;x+=72) {
      r(x+(y%64>32?36:0),y,1,32,"#ceb4a1");
      for(let i=0;i<5;i++) r(x+R(70),y+R(28)+2,2+R(6),1,"#b8997d24");
    }
  }
  for(const x of [0,56,123,520,600]) pixelShape([[x,158],[x+46,158],[x-104,480],[x-150,480]],"#fff5cf44");
  // Recessed ceiling, blond oak slats and soft backlighting.
  r(-180,-120,1000,283,"#ac7a56");
  for(let x=-180;x<820;x+=6) {
    r(x,-120,2,283,"#855539"); r(x+3,-120,2,283,"#d3a273");
  }
  r(-180,13,1000,21,"#6d4b37"); r(-180,14,1000,12,oak);
  r(-180,24,1000,2,"#e0ad79"); r(-180,31,1000,3,"#ffe4a3");
  r(-180,161,1000,6,"#92664e");
  for(const x of [-99,140,500,739]) aloRack(x,x>320);
  for(const x of [25,615]) {
    oval(x,95,29,51,"#ffeac5","#644533"); box(x-29,96,59,69,"#ffeac5","#644533");
    e(x,94,25,45,"#97a4a6"); r(x-25,94,51,67,"#97a4a6");
    pixelShape([[x-24,100],[x+14,59],[x+24,76],[x-24,137]],"#dfddd5");
    pixelShape([[x-24,148],[x+24,87],[x+24,95],[x-24,155]],"#f4e8db");
    r(x-24,130,49,1,"#fff7dc");
  }
  box(238,35,165,130,"#f3dec5","#966844");
  r(240,37,161,4,"#ffefc4");
  for (const x of [245,393]) r(x,39,2,115,"#ccad91");
  c.save();
  c.globalCompositeOperation = "screen";
  cafeGlow(320,80,96,61,"#fffcdf9d");
  c.restore();
  sign(320,87,"alo",ink,42,650);
  sign(320,100,"S T A N F O R D","#624538",7,800);
  for (const x of [258,382]) {
    r(x,24,1,39,ink); box(x-2,59,5,6,"#b38756",ink);
    oval(x,69,6,6,"#fffdd9","#bf8a55"); c.save(); c.globalCompositeOperation="screen"; cafeGlow(x,69,21,22,"#ffefaf99"); c.restore();
  }
  for(const x of [98,180,460,542]) {
    box(x-5,24,11,8,ink,ink); r(x-4,31,9,2,cream);
    pixelShape([[x-4,33],[x+5,33],[x+24,74],[x-24,74]],"#fff0c024");
    c.save(); c.globalCompositeOperation="screen"; cafeGlow(x,50,34,41,"#ffedba66"); c.restore();
  }
  // Counter and bags.
  box(248,139,145,40,"#cc9968","#79503a");
  for(let x=251;x<391;x+=5) { r(x,142,2,34,"#a97450"); r(x+2,142,1,34,"#f4cca0"); }
  box(244,134,153,8,cream,"#77523f"); r(245,135,151,2,"#fffef2");
  for (const x of [271,291]) {
    oval(x,116,6,7,"#f7e7cb",ink);
    box(x-10,116,21,19,x===271?ink:"#fff9f0",ink);
    sign(x,129,"alo",x===271?"#fffaf1":ink,8);
  }
  box(314,130,14,4,"#4f4240",ink); box(309,116,24,15,"#52474b",ink);
  r(311,118,20,10,"#867b78"); r(318,122,5,2,cream);
  aloStack(366,133,aloColors.pink,3); at(365,119,()=>aloCap(aloColors.black));
  box(284,149,73,22,ink,ink); sign(320,163,"FITTING ROOM","#fff9ed",8,700);
  for (const x of [221,419]) aloLeafPot(x,185,1);
  for (const x of [35,605]) aloLeafPot(x,193,1);
  for (const [x,right] of [[118,false],[526,true]]) {
    e(x,213,32,6,"#66432b55"); box(x-26,196,53,19,"#c7aa92","#835d48");
    box(x-28,192,57,9,"#fff2d9","#926849");
    aloMannequin(x,194,right);
  }
  // Blush runner with a woven trim, leaving the middle aisle open for friends.
  box(251,201,139,114,"#c99486","#a57965");
  box(253,203,135,110,"#eac0ad","#ffe5c7");
  box(258,208,125,100,"#edc6b2","#c48d79");
  for(let x=253;x<389;x+=3) { r(x,315,2,3,"#c79380"); r(x,198,2,3,"#c79380"); }
  for(const x of [262,378]) for(let y=215;y<306;y+=14) {
    pixelShape([[x,y-3],[x+2,y],[x,y+3],[x-2,y]],"#fff1d3");
  }
  sign(320,301,"alo","#9f6a5f",20,650);
  aloIslands.forEach((x,i)=>aloIsland(x,i===1));
  for (const x of [-23,663]) aloLeafPot(x,307,1.3);
  for (const x of [44,596]) aloLeafPot(x,389,1.2);
  // On portrait displays the entrance is visible below the aisle.
  for (const x of [211,429]) {
    box(x-55,372,111,55,"#ae7951","#664532");
    box(x-58,366,117,12,"#f4cea0","#996944");
    aloStack(x-33,373,aloColors.navy,3);
    aloStack(x+2,373,aloColors.pink,5);
    aloStack(x+36,373,aloIvory,2);
    aloLeafPot(x + (x<320 ? -46 : 46),380,1);
  }
}
