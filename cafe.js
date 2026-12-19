// Coupa 주문과 테이블. 좌석 20–27은 Main Quad의 자리와 구분됩니다.
const cafeProducts = {
  americano: { name: "아메리카노", detail: "깔끔하고 진한 커피", food: false },
  latte: { name: "라떼", detail: "부드러운 우유와 커피", food: false },
  mocha: { name: "모카", detail: "달콤한 초콜릿 커피", food: false },
  arepa: { name: "아레빠", detail: "속을 채운 따뜻한 옥수수빵", food: true },
  taco: { name: "타코", detail: "한 입 가득 채운 타코", food: true },
};
const cafeSeats = [[114, 251], [526, 251], [165, 316], [475, 316]].flatMap(([x, y], table) =>
  [-26, 26].map((dx, side) => ({ id: 20 + table * 2 + side, x: x + dx, y, table: table + 1, side: side ? "오른쪽" : "왼쪽" })),
);
let selectedCafeSeat = -1, pendingCafeItem = "", cafeSeatJSON = "";
function isCafeSeat(p) { return sceneOf(p) === "coupa" && cafeSeats.some(seat => seat.id === p.seat); }
function cafeSeatGuest(id) { return others.find(p => sceneOf(p) === "coupa" && p.seat === id); }
function cafeSeatAt(x, y) {
  const chair = cafeSeats.find(seat => Math.abs(x - seat.x) < 14 && y > seat.y - 18 && y < seat.y + 12);
  if (chair) return chair.id;
  const tableSeat = cafeSeats.filter(seat => Math.abs(x - (seat.x + (seat.side === "왼쪽" ? 26 : -26))) < 24 && y > seat.y - 30 && y < seat.y + 8)
    .sort((a, b) => Number(!!cafeSeatGuest(a.id)) - Number(!!cafeSeatGuest(b.id)) || dist(x, y, a.x, a.y) - dist(x, y, b.x, b.y));
  return tableSeat[0]?.id ?? -1;
}
function showCafeOrder() {
  if (!joined || sceneOf(me) !== "coupa") { toast("Coupa로 먼저 이동해 주세요."); return; }
  placeMenu.close(); cafeMeetingMenu.close();
  keys = {}; message.blur(); log.hidden = true;
  cafeOrderMenu.showModal();
}
function buyCafeItem(key) {
  if (sceneOf(me) !== "coupa" || !Object.hasOwn(cafeProducts, key)) return;
  cafeOrderMenu.close();
  go(320, 216, -1, "coffee");
  if (route.length) pendingCafeItem = key;
}
function showCafeMeetings(seat = -1) {
  if (!joined || sceneOf(me) !== "coupa") { toast("Coupa로 먼저 이동해 주세요."); return; }
  placeMenu.close(); cafeOrderMenu.close();
  keys = {}; message.blur(); log.hidden = true;
  selectedCafeSeat = seat >= 20 ? seat : isCafeSeat(me) ? me.seat :
    [...cafeSeats].filter(s => !cafeSeatGuest(s.id)).sort((a, b) => dist(me.x, me.y, a.x, a.y) - dist(me.x, me.y, b.x, b.y))[0]?.id ?? -1;
  cafeSeatJSON = "";
  renderCafeSeats();
  cafeMeetingMenu.showModal();
}
function renderCafeSeats() {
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
  if (sceneOf(me) !== "coupa" || !["sit", "meetingSerious", "meetingCasual"].includes(mode)) return;
  const seat = cafeSeats.find(s => s.id === selectedCafeSeat);
  if (!seat || cafeSeatGuest(seat.id)) { cafeSeatJSON = ""; renderCafeSeats(); return; }
  cafeMeetingMenu.close();
  if (isCafeSeat(me) && me.seat === seat.id) {
    route = []; goal = -1; requested = ""; pendingCafeItem = "";
    me.activity = mode; me.startedAt = performance.now();
    toast(activityLabel(me) + " · 움직이면 일어나요."); sync();
  } else go(seat.x, seat.y, seat.id, mode);
}
for (const [key, product] of Object.entries(cafeProducts)) {
  const button = document.createElement("button"), canvas = document.createElement("canvas"), caption = document.createElement("span"), detail = document.createElement("small");
  button.type = "button"; button.className = "cafe-product"; button.dataset.item = key;
  canvas.width = 56; canvas.height = 48;
  const previous = c; c = canvas.getContext("2d");
  drawCampusGadget("coffee", 21, 35, 0, key); c = previous;
  caption.textContent = product.name; detail.textContent = product.detail;
  caption.append(detail); button.append(canvas, caption);
  button.onclick = () => buyCafeItem(key); cafeOrderList.append(button);
}
sitCafeBtn.onclick = () => showCafeMeetings();
cafeSitBtn.onclick = () => startCafeMeeting("sit");
seriousMeetingBtn.onclick = () => startCafeMeeting("meetingSerious");
casualMeetingBtn.onclick = () => startCafeMeeting("meetingCasual");
cafeStandBtn.onclick = () => { cafeMeetingMenu.close(); doAction("stop"); };
closeCafeOrder.onclick = () => cafeOrderMenu.close();
closeCafeMeeting.onclick = () => cafeMeetingMenu.close();
