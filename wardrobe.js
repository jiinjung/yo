// Both shops share one outfit, including pieces worn in the other shop.
const boutiques = {
  alo: { brand: "alo", items: aloItems, draw: campusAlo, displayAt: aloDisplayAt, blocked: aloBlocked, product: aloProduct },
  aritzia: { brand: "ARITZIA", items: aritziaItems, draw: campusAritzia, displayAt: aritziaDisplayAt, blocked: aritziaBlocked, product: aritziaProduct },
};
const itemNames = { ...aloItems, ...aritziaItems };
const palettes = { ...aloColors, ...aritziaColors, taupe: { name: "타이다이", main: "#999085" } };
const defaults = { ...aloDefaults, ...aritziaDefaults };
const dresses = ["bowDress","slipDress"], coats = ["trench","shortCoat"];
const upperLayers = ["top","tube","hoodie", ...dresses];
const slots = [[...aloBottoms, ...dresses], upperLayers, [...coats,"hoodie"]];
const upperItems = [...upperLayers,...coats];
const hasUpperLayer = look => upperItems.some(item => look[item]);
function colorsFor(item) {
  if (item === "tote") return ["taupe"];
  return Object.keys(Object.hasOwn(aloItems, item) ? aloColors : aritziaColors);
}
function guestOutfit() {
  try {
    const look = JSON.parse(localStorage.palmOutfit || "{}");
    if (look && typeof look === "object" && !Array.isArray(look) &&
        slots.every(slot => slot.filter(item => Object.hasOwn(look,item)).length <= 1) &&
        Object.entries(look).every(([item,color]) => Object.hasOwn(itemNames,item) && colorsFor(item).includes(color))) return look;
  } catch {}
  return {};
}

// Lift the face just enough to leave a waistband below each character's smile.
function outfitLift(kind, look) {
  if (look && hasUpperLayer(look)) return [5, 6, 2, 3, 6][kind] || 0;
  if (look && aloBottoms.some(key => look[key])) return [2, 1, 0, 0, 3][kind] || 0;
  return 0;
}
function drawDressedSprite(kind, step, sleep, hideFeet, look) {
  const lift = outfitLift(kind, look), bottom = aloBottoms.find(key => look[key]);
  const skin = characterColors[kind], width = [9,7,7,6,10][kind];
  const dressed = !!(bottom || hasUpperLayer(look));
  if (dressed) {
    // Re-anchor feet to the floor even as the face moves. Preserve tails and ears.
    oval(0,-6,width,6,skin);
    if (!hideFeet) for (const d of [-1,1]) oval(d * (width-3), (bottom || look.slipDress || look.bowDress || look.trench ? 0 : -1)+d*step, 4, 2, skin);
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
  if (look.tote) {
    // Hold the tote beyond the sleeve so even the first letter of ARITZIA stays visible.
    const x = look.hoodie ? -21 : -Math.max(16, width + 9);
    const y = -5 + Math.round(step/2);
    const hand = x+5;
    const sleeve = palettes[look.trench || look.shortCoat || look.hoodie];
    const start = sleeve ? -width-3 : -width;
    for (const radius of [2,1]) {
      for (let i=0; i<=6; i++) {
        e(start+(hand-start)*i/6,-7+(y-1)*i/6,radius,radius,radius===2 ? dark : sleeve?.main || skin);
      }
    }
    at(x,y,() => aloTote(true));
    oval(hand,y-7,2,2,skin);
  }
  drawAritziaLayers(look, width, skin);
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
  for (const slot of slots) {
    if (slot.includes(item)) for (const key of slot) delete fittingLook[key];
  }
  fittingItem = item;
  fittingLook[item] = color;
  renderFitting();
}
function renderFitting() {
  const shop = boutiques[me.location], chosen = fittingLook[fittingItem];
  for (const button of $("fitItems").children) {
    const item = button.dataset.item;
    button.setAttribute("aria-pressed", String(fittingItem === item));
    button.classList.toggle("equipped", !!fittingLook[item]);
    button.setAttribute("aria-label", itemNames[item] + (fittingLook[item] ? " · " + palettes[fittingLook[item]].name + " 착용" : ""));
    drawAloCanvas(button.firstChild, () => at(16,17,() => shop.product(item, palettes[fittingLook[item] || defaults[item]])));
  }
  const bag = fittingItem === "tote";
  $("fitColors").hidden = bag;
  for (const button of $("fitColors").children)
    button.setAttribute("aria-pressed", String(chosen === button.dataset.color));
  const parts = Object.keys(fittingLook);
  $("fitLook").replaceChildren();
  if (!parts.length) $("fitLook").textContent = "기본 모습";
  for (const item of parts) {
    const tag = document.createElement("button");
    const name = palettes[fittingLook[item]].name + " " + itemNames[item];
    tag.textContent = name + " ×";
    tag.setAttribute("aria-label", name + " 빼기");
    tag.onclick = () => { delete fittingLook[item]; renderFitting(); };
    $("fitLook").append(tag);
  }
  $("fitColorTitle").textContent = bag ? "타이다이 토트백" : itemNames[fittingItem] + " 색상";
  $("fitRemove").textContent = bag ? (chosen ? "가방 내려놓기" : "가방 들기") : itemNames[fittingItem] + " 벗기";
  $("fitRemove").disabled = !chosen && !bag;
  $("fitReset").disabled = !parts.length;
  drawAloCanvas($("fitPreview"), () => {
    if (me.location === "aritzia") drawAritziaMirror();
    else drawAloMirror();
    at(fittingLook.tote ? 65 : 59,43,() => sprite(me.kind,0,false,false,true,fittingLook));
  });
}
function drawAloMirror() {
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
}

function showFitting(item, color) {
  if (!joined || !isBoutique(me.location)) return;
  keys = {}; route = []; message.blur(); log.hidden = true; act.close();
  const shop = boutiques[me.location], items = Object.keys(shop.items);
  fittingLook = { ...me.outfit };
  fittingItem = item || items.find(key => fittingLook[key]) || items[0];
  $("fitBrand").textContent = shop.brand;
  $("fitItems").replaceChildren();
  $("fitColors").replaceChildren();
  for (const key of items) {
    const button = document.createElement("button"), cv = document.createElement("canvas");
    cv.width = 32; cv.height = 34;
    button.dataset.item = key;
    button.append(cv, document.createTextNode(itemNames[key]));
    button.onclick = () => tryItem(key, fittingLook[key] || defaults[key]);
    $("fitItems").append(button);
  }
  for (const key of colorsFor(items[0])) {
    const button = document.createElement("button");
    button.dataset.color = key; button.style.setProperty("--swatch", palettes[key].main);
    button.textContent = palettes[key].name;
    button.onclick = () => tryItem(fittingItem, key);
    $("fitColors").append(button);
  }
  if (item && !fittingLook[item]) tryItem(item, color || defaults[item]);
  else renderFitting();
  $("fitting").showModal();
  $("fitting").scrollTop = 0;
}
$("fitClose").onclick = () => $("fitting").close();
$("fitReset").onclick = () => { fittingLook = {}; renderFitting(); };
$("fitRemove").onclick = () => {
  if (fittingItem === "tote" && !fittingLook.tote) { tryItem("tote","taupe"); return; }
  delete fittingLook[fittingItem]; renderFitting();
};
$("fitApply").onclick = () => {
  if (!isBoutique(me.location)) return;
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

