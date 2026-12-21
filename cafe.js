// 같은 테이블 배치를 쓰되 매장마다 다른 메뉴와 좌석 번호를 사용합니다.
const cafeProducts = {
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
function makeCafeSeats(base) {
  return cafeTables.flatMap(([x, y], table) => [-26, 26].map((dx, side) => ({
    id: base + table * 2 + side, x: x + dx, y, table: table + 1, side: side ? "오른쪽" : "왼쪽",
  })));
}
const cafeShops = {
  coupa: { title: "COUPA CAFE", seats: makeCafeSeats(20), menu: ["americano", "latte", "mocha", "arepa", "taco"] },
  starbucks: { title: "STARBUCKS", seats: makeCafeSeats(30), menu: ["americano", "latte", "mocha", "cookie", "croissant", "refresher"] },
};
function isCafe(place) { return Object.hasOwn(cafeShops, place); }
function currentShop() { return cafeShops[sceneOf(me)]; }
let selectedCafeSeat = -1, pendingCafeItem = "", cafeSeatJSON = "";
function isCafeSeat(p) { return cafeShops[sceneOf(p)]?.seats.some(seat => seat.id === p.seat); }
function cafeSeatGuest(id) { return others.find(p => sameScene(p) && p.seat === id); }
function cafeSeatAt(x, y) {
  const cafeSeats = currentShop().seats;
  const chair = cafeSeats.find(seat => Math.abs(x - seat.x) < 14 && y > seat.y - 18 && y < seat.y + 12);
  if (chair) return chair.id;
  const tableSeat = cafeSeats.filter(seat => Math.abs(x - (seat.x + (seat.side === "왼쪽" ? 26 : -26))) < 24 && y > seat.y - 30 && y < seat.y + 8)
    .sort((a, b) => Number(!!cafeSeatGuest(a.id)) - Number(!!cafeSeatGuest(b.id)) || dist(x, y, a.x, a.y) - dist(x, y, b.x, b.y));
  return tableSeat[0]?.id ?? -1;
}
function showCafeOrder() {
  if (!joined || !currentShop()) { toast("카페로 먼저 이동해 주세요."); return; }
  placeMenu.close(); cafeMeetingMenu.close();
  keys = {}; message.blur(); log.hidden = true;
  shopUI.start();
  renderCafeMenu();
  cafeOrderMenu.showModal();
}
function collectCafeItem(key,receipt) {
  if (!currentShop()?.menu.includes(key)) return;
  cafeOrderMenu.close();
  me.cafeItem = key; me.cafeReceipt = receipt;
  // Keep a second customer visible when a friend is already at the counter.
  const pickupX = [320, 278, 362, 236, 404].find(x =>
    !others.some(p => sameScene(p) && dist(x, 216, p.tx ?? p.x, p.ty ?? p.y) < 38));
  go(pickupX ?? 320, 216, -1, "coffee");
  if (route.length) pendingCafeItem = key;
}
function showCafeMeetings(seat = -1) {
  if (!joined || !currentShop()) { toast("카페로 먼저 이동해 주세요."); return; }
  placeMenu.close(); cafeOrderMenu.close();
  keys = {}; message.blur(); log.hidden = true;
  const cafeSeats = currentShop().seats;
  cafeMeetingMenu.querySelector(".cafe-eyebrow").textContent = currentShop().title + " · TABLES";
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
  for (let table = 1; table <= 4; table++) {
    const section = document.createElement("section"), title = document.createElement("h3");
    title.textContent = table + "번 테이블"; section.append(title);
    for (const seat of cafeSeats.filter(s => s.table === table)) {
      const button = document.createElement("button"), guest = cafeSeatGuest(seat.id), occupiedByMe = isCafeSeat(me) && me.seat === seat.id;
      button.type = "button"; button.dataset.seat = seat.id;
      button.textContent = seat.side + " · " + (guest?.name || (occupiedByMe ? "내 자리" : "빈자리"));
      button.disabled = !!guest;
      button.setAttribute("aria-pressed", String(selectedCafeSeat === seat.id));
      button.onclick = () => { selectedCafeSeat = seat.id; renderCafeSeats(); };
      section.append(button);
    }
    cafeSeatList.append(section);
  }
  const chosen = cafeSeats.find(s => s.id === selectedCafeSeat), guest = cafeSeatGuest(selectedCafeSeat);
  const available = !!chosen && !guest;
  for (const button of [cafeSitBtn, seriousMeetingBtn, casualMeetingBtn]) button.disabled = !available;
  cafeStandBtn.hidden = !isCafeSeat(me);
  cafeSeatStatus.textContent = guest ? "이 자리는 " + guest.name + "님이 사용 중이에요. 다른 빈자리를 골라 주세요." : chosen ? chosen.table + "번 테이블 · " + chosen.side + "에서 뭐 할까요?" : "지금은 빈자리가 없어요. 자리가 나면 선택해 주세요.";
}
function startCafeMeeting(mode) {
  if (!currentShop() || !["sit", "meetingSerious", "meetingCasual"].includes(mode)) return;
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
  cafeOrderTitle.textContent = sceneOf(me) === "starbucks" ? "음료와 베이커리" : "뭐 먹을까?";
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
    caption.textContent = product.name; detail.textContent = product.detail;
    const price = document.createElement("b");
    price.textContent = shopUI.price(key);
    caption.append(detail); button.append(canvas, caption, price);
    button.onclick = () => shopUI.select(key); cafeOrderList.append(button);
  }
  shopUI.summary();
}
sitCafeBtn.onclick = () => showCafeMeetings();
cafeSitBtn.onclick = () => startCafeMeeting("sit");
seriousMeetingBtn.onclick = () => startCafeMeeting("meetingSerious");
casualMeetingBtn.onclick = () => startCafeMeeting("meetingCasual");
cafeStandBtn.onclick = () => { cafeMeetingMenu.close(); doAction("stop"); };
closeCafeOrder.onclick = () => cafeOrderMenu.close();
closeCafeMeeting.onclick = () => cafeMeetingMenu.close();
