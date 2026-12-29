const cafeProducts = {
  roast:{name:"랄프스 로스트",detail:"따뜻한 하우스 커피",food:false},
  icedAmericano:{name:"아이스 아메리카노",detail:"더블 샷과 얼음",food:false},
  chai:{name:"차이 라떼",detail:"시나몬과 밀크티",food:false},
  nola:{name:"아이스 놀라",detail:"치커리 커피와 우유",food:false},
  pourOver:{name:"핸드 드립",detail:"천천히 내린 오늘의 원두",food:false},
  icedMatcha:{name:"아이스 말차",detail:"말차와 차가운 우유",food:false},
  wafel:{name:"리에주 와플",detail:"바삭한 펄 슈거",food:true},
  stickyBun:{name:"스티키 번",detail:"달콤한 글레이즈",food:true},
  sandwich: { name: "샌드위치", detail: "든든한 클럽 샌드위치", food: true },
  cocoa: { name: "핫초코", detail: "포근한 초콜릿 한 잔", food: false },
  risotto: { name: "연어리조토", detail: "연어와 아스파라거스", food: true },
  coffee: { name: "커피", detail: "따뜻한 오늘의 커피", food: false },
  lassi: { name: "망고라시", detail: "달콤한 망고와 요거트", food: false },
  ube: { name: "우베도넛", detail: "보랏빛 우베 글레이즈", food: true },
  americano: { name: "아메리카노", detail: "깔끔하고 진한 커피", food: false },
  latte: { name: "라떼", detail: "부드러운 우유와 커피", food: false },
  mocha: { name: "모카", detail: "달콤한 초콜릿 커피", food: false },
  arepa: { name: "아레빠", detail: "속을 채운 따뜻한 옥수수빵", food: true },
  taco: { name: "타코", detail: "한 입 가득 채운 타코", food: true },
  cookie: { name: "쿠키", detail: "초콜릿 칩이 콕콕", food: true },
  croissant: { name: "크로아상", detail: "겹겹이 바삭한 버터 향", food: true },
  refresher: { name: "리프레셔", detail: "딸기와 얼음을 가득", food: false },
};
const cafeTables = [[114, 251], [526, 251], [165, 316], [475, 316]];
// Draw and hit-test the same furniture the server reserves (CoHo seats 40–51).
const cohoZones = [
  { name:"4인 테이블", key:"table", start:40, bounds:[394,213,582,320],
    places:[[432,244,"왼쪽 위"],[544,244,"오른쪽 위"],[432,304,"왼쪽 아래"],[544,304,"오른쪽 아래"]] },
  { name:"노트북 바", key:"bar", start:44, bounds:[26,256,342,312],
    places:[66,126,186,246,306].map((x,i)=>[x,296,(i+1)+"번"]) },
  { name:"창가 소파", key:"sofa", start:49, bounds:[388,137,590,193],
    places:[[428,172,"왼쪽"],[488,172,"가운데"],[548,172,"오른쪽"]] }
];
// Keep legacy Starbucks seats 30–37. The second rows use 52–55, after CoHo.
const starbucksZones = [76,564,210,430].map((cx,i)=>{
  const large = i>=2, dx=large ? 50 : 26, y=large ? 246 : 252;
  const places = [[cx-dx,y,"왼쪽"],[cx+dx,y,"오른쪽"]];
  const ids = [30+2*i,31+2*i];
  if (large) {
    for (const place of places) place[2]+=" 위";
    places.push([cx-dx,304,"왼쪽 아래"],[cx+dx,304,"오른쪽 아래"]);
    ids.push(52+2*(i-2),53+2*(i-2));
  }
  return {name:(i+1)+"번 테이블 · "+places.length+"인", key:"desk"+i, places, ids, cx, large,
    bounds:large ? [cx-68,218,cx+68,318] : [cx-38,216,cx+38,264],
    obstacle:large ? [cx-37,229,cx+37,300] : [cx-19,y-18,cx+19,y+5]};
});
function seatsForZones(zones) {
  return zones.flatMap((zone,i)=>zone.places.map(([x,y,side],n)=>({
    id:zone.ids?.[n] ?? zone.start+n, x,y,side,table:i+1,area:zone.name,zone:zone.key
  })));
}
const cohoSeats = seatsForZones(cohoZones);
function makeCafeSeats(base) {
  return cafeTables.flatMap(([x, y], table) => [-26, 26].map((dx, side) => ({
    id: base + table * 2 + side, x: x + dx, y, table: table + 1, side: side ? "오른쪽" : "왼쪽",
  })));
}
const blueZones = [
  {name:"통유리 창가 바",key:"bar",start:56,bounds:[368,120,548,175],
    places:[[402,156,"왼쪽"],[460,156,"가운데"],[518,156,"오른쪽"]]},
  {name:"포커스 부스",key:"pods",start:59,bounds:[9,211,211,310],
    places:[[45,279,"01"],[110,279,"02"],[175,279,"03"]]},
  {name:"계단식 독서석",key:"steps",start:62,bounds:[225,258,378,322],
    places:[[266,296,"왼쪽"],[339,296,"오른쪽"]]},
  {name:"나무 원형 테이블",key:"tree",start:64,bounds:[410,215,596,320],
    places:[[444,246,"왼쪽 위"],[558,246,"오른쪽 위"],[444,302,"왼쪽 아래"],[558,302,"오른쪽 아래"]]}
];
const ralphZones=[
  {name:"벽난로 옆",key:"fire",start:68,bounds:[137,122,251,176],places:[[154,156,"왼쪽"],[230,156,"오른쪽"]]},
  {name:"가죽 소파",key:"club",start:70,bounds:[10,139,128,237],places:[[37,174,"왼쪽 위"],[99,174,"오른쪽 위"],[37,224,"왼쪽 아래"],[99,224,"오른쪽 아래"]]},
  {name:"개인 서재",key:"study",start:74,bounds:[236,252,421,318],places:[[274,290,"01"],[373,290,"02"]]},
  {name:"정원 파라솔",key:"garden",start:76,bounds:[451,246,623,318],places:[[487,292,"왼쪽"],[591,292,"오른쪽"]]},
];
const cafeShops = {
  ralph:{title:"RALPH’S COFFEE",zones:ralphZones,study:true,seats:seatsForZones(ralphZones),menu:["roast","icedAmericano","latte","chai"]},
  bluebottle:{title:"BLUE BOTTLE COFFEE",zones:blueZones,study:true,seats:seatsForZones(blueZones),
    menu:["nola","latte","pourOver","icedMatcha","wafel","stickyBun"]},
  coho: { title: "CoHo · COFFEE HOUSE", zones:cohoZones, study:true, seats: cohoSeats, menu: ["sandwich", "cocoa", "risotto", "coffee", "lassi", "ube"] },
  coupa: { title: "COUPA CAFE", seats: makeCafeSeats(20), menu: ["americano", "latte", "mocha", "arepa", "taco"] },
  starbucks: { title: "STARBUCKS", zones:starbucksZones, study:true, seats:seatsForZones(starbucksZones), menu: ["americano", "latte", "mocha", "cookie", "croissant", "refresher"] },
};
function hasSharedScreen(place) { return place==="coho"||place==="bluebottle"; }
function isCafe(place) { return Object.hasOwn(cafeShops, place); }
function currentShop() { return cafeShops[sceneOf(me)]; }
let selectedCafeSeat = -1, pendingCafeItem = "", cafeSeatJSON = "";
function isCafeSeat(p) { return cafeShops[sceneOf(p)]?.seats.some(seat => seat.id === p.seat); }
function cafeSeatGuest(id) { return others.find(p => sameScene(p) && p.seat === id); }
function cafeSeatAt(x, y) {
  const {seats:cafeSeats,zones} = currentShop();
  if (zones) {
    const zone = zones.find(({bounds:[l,t,r,b]})=>x>=l && x<=r && y>=t && y<=b);
    if (!zone) return -1;
    // Chairs select a position. The rest of the furniture suggests a nearby free seat.
    const near = cafeSeats.filter(s=>s.zone===zone.key)
      .sort((a,b)=>dist(x,y,a.x,a.y-10)-dist(x,y,b.x,b.y-10));
    const first = near[0];
    if (Math.abs(first.x-x) <= 19 && Math.abs(first.y-y-8) <= 17) return first.id;
    return (near.find(s=>!cafeSeatGuest(s.id)) || first).id;
  }
  const chair = cafeSeats.find(seat => Math.abs(x - seat.x) < 14 && y > seat.y - 18 && y < seat.y + 12);
  if (chair) return chair.id;
  const tableSeat = cafeSeats.filter(seat => Math.abs(x - (seat.x + (seat.side === "왼쪽" ? 26 : -26))) < 24 && y > seat.y - 30 && y < seat.y + 8)
    .sort((a, b) => Number(!!cafeSeatGuest(a.id)) - Number(!!cafeSeatGuest(b.id)) || dist(x, y, a.x, a.y) - dist(x, y, b.x, b.y));
  return tableSeat[0]?.id ?? -1;
}
// The name on the cup is local to this order. It never edits the player's profile.
const starbucksEnglish = {
  americano:"An Americano", latte:"A latte", mocha:"A mocha",
  cookie:"A cookie", croissant:"A croissant", refresher:"A Refresher"
};
let orderName = "", starbucksPickup = null, baristaX = 344;
function talkAtStarbucks() {
  if (!joined || me.location !== "starbucks") return;
  placeMenu.close(); keys = {}; message.blur(); log.hidden = true;
  paintPixelCanvas($("baristaPortrait"), drawBaristaPortrait);
  $("pickupName").value = me.name;
  $("baristaTalk").showModal();
  $("pickupName").select();
}
$("talkToBarista").onclick = talkAtStarbucks;
$("leaveBarista").onclick = () => $("baristaTalk").close();
$("baristaForm").onsubmit = event => {
  event.preventDefault();
  const name = $("pickupName").value.trim().replace(/\s+/g," ");
  $("baristaTalk").close();
  if (me.location === "starbucks") showCafeOrder(name || me.name);
};
function resetStarbucksOrder() {
  starbucksPickup = null;
  orderName = $("pickupName").value = "";
  $("baristaCall").textContent = "";
  $("baristaTalk").close();
}
document.addEventListener("palm-account-change",resetStarbucksOrder);

function showCafeOrder(name = me.name) {
  if (!joined || !currentShop()) { toast("카페로 먼저 이동해 주세요."); return; }
  placeMenu.close(); cafeMeetingMenu.close();
  orderName = me.location === "starbucks" ? name : "";
  keys = {}; message.blur(); log.hidden = true;
  shopUI.start();
  renderCafeMenu();
  cafeOrderMenu.showModal();
}
function collectCafeItem(key,receipt) {
  if (!currentShop()?.menu.includes(key)) return;
  cafeOrderMenu.close();
  me.cafeItem = key; me.cafeReceipt = receipt;
  if(me.location==="ralph"&&ralphCafe.collect())return;
  // Keep a second customer visible when a friend is already at the counter.
  const blue=me.location==="bluebottle",coho=me.location==="coho",pickupY=me.location==="ralph"?245:blue?187:coho?196:216;
  const counter = me.location==="ralph"?[316,270,360]:blue ? [224,180,136,92,48] : coho ? [244,200,284,156,116] : [320,278,362,236,404];
  const pickupX = counter.find(x =>
    !others.some(p => sameScene(p) && dist(x, pickupY, p.tx ?? p.x, p.ty ?? p.y) < 38));
  go(pickupX ?? counter[0], pickupY, -1, "coffee");
  if (route.length) pendingCafeItem = key;
  if (me.location === "starbucks") {
    starbucksPickup = {item:key, text:starbucksEnglish[key] + " for " + (orderName || me.name) + "!",
      startX:baristaX, start:performance.now(), called:null};
  }
}
function showCafeMeetings(seat = -1, preferBar = false) {
  if (!joined || !currentShop()) { toast("카페로 먼저 이동해 주세요."); return; }
  placeMenu.close(); cafeOrderMenu.close();
  keys = {}; message.blur(); log.hidden = true;
  const cafeSeats = currentShop().seats;
  const coho = hasSharedScreen(me.location);
  $("cafeStudyBtn").hidden = !currentShop().study;
  cafeMeetingTitle.textContent = currentShop().study ? "어디에 앉을까요?" : "앉아서 얘기할까?";
  cafeMeetingMenu.querySelector("p").textContent = coho ? "공부하면서 같이 봐요. 할 일에서 10분, 25분, 45분 타이머를 시작할 수 있어요." :
    me.location === "ralph" ? "각 자리에서 공부하거나 친구와 미팅할 수 있어요." :
    me.location === "starbucks" ? "3번과 4번 테이블은 네 명이 함께 앉을 수 있어요." : "같은 테이블의 빈자리에 앉아 함께 미팅해요.";
  cafeMeetingMenu.querySelector(".cafe-eyebrow").textContent = currentShop().title + " · TABLES";
  if (coho && preferBar) seat = cafeSeats.find(s => s.zone === "bar" && !cafeSeatGuest(s.id))?.id ?? -1;
  selectedCafeSeat = cafeSeats.some(s => s.id === seat) ? seat : isCafeSeat(me) ? me.seat :
    [...cafeSeats].filter(s => !cafeSeatGuest(s.id)).sort((a, b) => dist(me.x, me.y, a.x, a.y) - dist(me.x, me.y, b.x, b.y))[0]?.id ?? -1;
  cafeSeatJSON = "";
  renderCafeSeats();
  cafeMeetingMenu.showModal();
}
function renderCafeSeats() {
  const cafeSeats = currentShop().seats;
  const signature = JSON.stringify([selectedCafeSeat, me.seat, me.activity, cafeSeats.map(s => [s.id, cafeSeatGuest(s.id)?.name || ""])]);
  if (signature === cafeSeatJSON) return;
  cafeSeatJSON = signature;
  cafeSeatList.replaceChildren();
  const zoned = !!currentShop().zones;
  for (const table of new Set(cafeSeats.map(seat=>seat.table))) {
    const section = document.createElement("section"), title = document.createElement("h3");
    const row = cafeSeats.filter(s=>s.table===table);
    title.textContent = row[0].area || table + "번 테이블";
    if (zoned) {
      section.dataset.zone = row[0].zone;
      section.style.setProperty("--seats", row.length);
      const count = document.createElement("small");
      count.textContent = "빈자리 " + row.filter(s=>s.id!==me.seat && !cafeSeatGuest(s.id)).length + " / " + row.length;
      title.append(count);
    }
    section.append(title);
    for (const seat of row) {
      const button = document.createElement("button"), guest = cafeSeatGuest(seat.id), occupiedByMe = isCafeSeat(me) && me.seat === seat.id;
      button.type = "button"; button.dataset.seat = seat.id;
      button.textContent = seat.side + " · " + (guest?.name || (occupiedByMe ? "내 자리" : "빈자리"));
      if (zoned) {
        const occupant = document.createElement("small");
        occupant.textContent = guest?.name || (occupiedByMe ? "내 자리" : "빈자리");
        button.replaceChildren(seat.side,occupant);
        button.title = seat.area + " " + seat.side + " · " + occupant.textContent;
      }
      button.disabled = !!guest;
      button.setAttribute("aria-pressed", String(selectedCafeSeat === seat.id));
      button.onclick = () => { selectedCafeSeat = seat.id; renderCafeSeats(); };
      section.append(button);
    }
    cafeSeatList.append(section);
  }
  const chosen = cafeSeats.find(s => s.id === selectedCafeSeat), guest = cafeSeatGuest(selectedCafeSeat);
  const available = !!chosen && !guest;
  for (const button of [$("cafeStudyBtn"), cafeSitBtn, seriousMeetingBtn, casualMeetingBtn]) button.disabled = !available;
  $("cafeStudyBtn").textContent=chosen?.zone==="steps"?"책 펴고 공부하기":"노트북 펴고 공부하기";
  cafeStandBtn.hidden = !isCafeSeat(me);
  cafeSitBtn.textContent = chosen?.zone === "sofa" ? "소파에 앉아 쉬기" : "그냥 앉기";
  cafeSeatStatus.textContent = guest ? "이 자리는 " + guest.name + "님이 사용 중이에요. 다른 빈자리를 골라 주세요." : chosen ? (chosen.area || chosen.table + "번 테이블") + " · " + chosen.side + "에서 뭐 할까요?" : "지금은 빈자리가 없어요. 자리가 나면 선택해 주세요.";
}
function startCafeMeeting(mode) {
  if (!currentShop() || (mode === "study" ? !currentShop().study : !["sit", "meetingSerious", "meetingCasual"].includes(mode))) return;
  const seat = currentShop().seats.find(s => s.id === selectedCafeSeat);
  if (!seat || cafeSeatGuest(seat.id)) { cafeSeatJSON = ""; renderCafeSeats(); return; }
  cafeMeetingMenu.close();
  if (isCafeSeat(me) && me.seat === seat.id) {
    route = []; goal = -1; requested = ""; pendingCafeItem = "";
    me.activity = mode; me.startedAt = performance.now();
    toast(activityLabel(me) + " · 움직이면 일어나요."); sync();
  } else go(seat.x, seat.y, seat.id, mode);
}
function renderCafeMenu() {
  const shop = currentShop();
  cafeOrderMenu.querySelector(".cafe-eyebrow").textContent = shop.title;
  cafeOrderTitle.textContent = me.location === "starbucks" ? "What can I get for you, " + orderName + "?" :
    me.location === "bluebottle" ? "커피와 베이커리" : me.location === "coho" ? "음료와 식사" : "뭐 먹을까?";
  cafeOrderTitle.lang = me.location === "starbucks" ? "en" : "ko";
  cafeOrderList.replaceChildren();
  for (const key of shop.menu) {
    const product = cafeProducts[key];
    const button = document.createElement("button"), canvas = document.createElement("canvas");
    const caption = document.createElement("span"), detail = document.createElement("small");
    button.type = "button"; button.className = "cafe-product"; button.dataset.item = key;
    canvas.width = 32; canvas.height = 30;
    const previous = c;
    try {
      c = canvas.getContext("2d");
      drawCafeItem(key, 16, product.food ? 20 : 24, 0, false);
    } finally { c = previous; }
    caption.textContent = product.name;
    detail.textContent = me.location === "starbucks" ? starbucksEnglish[key].replace(/^An? /,"") : product.detail;
    const price = document.createElement("b");
    price.textContent = shopUI.price(key);
    caption.append(detail); button.append(canvas, caption, price);
    button.onclick = () => shopUI.select(key); cafeOrderList.append(button);
  }
  shopUI.summary();
}
sitCafeBtn.onclick = () => showCafeMeetings();
$("cafeStudyBtn").onclick = () => startCafeMeeting("study");
cafeSitBtn.onclick = () => startCafeMeeting("sit");
seriousMeetingBtn.onclick = () => startCafeMeeting("meetingSerious");
casualMeetingBtn.onclick = () => startCafeMeeting("meetingCasual");
cafeStandBtn.onclick = () => { cafeMeetingMenu.close(); doAction("stop"); };
closeCafeOrder.onclick = () => cafeOrderMenu.close();
closeCafeMeeting.onclick = () => cafeMeetingMenu.close();
