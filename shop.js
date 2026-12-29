// The catalog and the private balance come from the game server. The fitting
// room keeps its draft separate from me.outfit until checkout has succeeded.
const shopUI = (() => {
  let catalog, selected = "", busy = false, retry, loadFailed = false;
  let owned = new Set(), balance = 0, lastStatus;
  const usd = cents => "$" + (cents/100).toFixed(cents % 100 ? 2 : 0);
  const clothes = () => isBoutique(me.location);
  const dialog = () => clothes() ? $("fitting") : cafeOrderMenu;
  const field = name => $((clothes() ? "fit" : "cafe") + name);
  const owns = (item,color) => owned.has(item + ":" + color);
  const price = item => catalog ? usd(catalog[me.location][item].cents) : "…";
  function purchase() {
    const items = catalog[me.location];
    if (!clothes()) return {item:selected, expectedCents:items[selected]?.cents || 0};
    let expectedCents = 0;
    for (const [item,color] of Object.entries(fittingLook)) {
      if (!owns(item,color) && items[item]) expectedCents += items[item].cents;
    }
    return {outfit:{...fittingLook}, expectedCents};
  }
  function summary() {
    const fitting = clothes(), pay = fitting ? $("fitApply") : $("cafePay");
    const cost = catalog ? purchase().expectedCents : 0;
    const note = field("Note"), short = account && cost > balance;
    field("Funds").textContent = account ? "내 잔액  " + usd(balance) : "게스트 · 미리보기";
    field("Total").textContent = cost ? (short ? usd(cost-balance) + " 부족" : "결제 후  " + usd(balance-cost)) : "";
    field("Total").classList.toggle("short",!!short);
    note.textContent = short ? "뽀모도로 25분을 완료하면 $250를 받아요." :
      fitting ? "색상별로 구매해요. 보유한 색은 무료로 다시 입을 수 있어요." : "";
    if (!fitting) {
      for (const row of cafeOrderList.children) row.setAttribute("aria-pressed",String(row.dataset.item === selected));
    }
    pay.disabled = busy || (!loadFailed && (!catalog || (account && (!fitting && !selected || short))));
    pay.textContent = busy ? "처리 중…" : loadFailed ? "가격 다시 불러오기" : !catalog ? "가격 확인 중…" :
      !account ? "로그인하고 구매하기" : fitting ? cost ? "구매하고 입기 · " + usd(cost) : "이대로 입기" :
      selected ? cafeProducts[selected].name + " 주문하기 · " + usd(cost) : "메뉴를 골라 주세요";
    dialog().setAttribute("aria-busy", String(busy));
  }
  function references() {
    const box = field("Prices");
    box.parentElement.open = false;
    box.replaceChildren();
    if (!catalog) return;
    box.append({
      alo:"미국 공식가 기준 · 토트백은 새 상품 재판매 등록가예요.",
      aritzia:"미국 공식가 기준 · 게임 속 디자인과 유사한 상품을 골랐어요.",
      ralph:"뉴욕 매장 후기의 아메리카노와 차이 가격을 참고했어요. 로스트와 라떼는 게임 가격이에요.",
      bluebottle:"Stanford Shopping Center점의 온라인 주문가를 참고했어요. 매장 가격과 다를 수 있어요.",
      coho:"Stanford CoHo 공식 메뉴 기준 · 커피와 핫초코는 M 사이즈예요.",
      coupa:"Green Library 공개 메뉴 기준 · 음료는 M 사이즈예요.",
      starbucks:"교내 Med Café(2024)와 팔로알토 배달가를 참고했어요. 북스토어점과 다를 수 있어요."
    }[me.location] + " 세금은 포함하지 않아요.");
    for (const ref of Object.values(catalog[me.location])) {
      const link = document.createElement("a");
      link.href = ref.source; link.target = "_blank"; link.rel = "noopener noreferrer";
      link.textContent = ref.name + " · " + ref.model + " ↗";
      box.append(link);
    }
  }
  function redraw() {
    if ($("fitting").open && clothes()) renderFitting();
    else if (cafeOrderMenu.open && currentShop()) summary();
  }
  async function loadCatalog() {
    loadFailed = false;
    try {
      ({catalog} = await api("/shop"));
      if (!catalog) throw new Error();
    } catch { loadFailed = true; }
    if ($("fitting").open || cafeOrderMenu.open) {
      references();
      if (currentShop()) renderCafeMenu(); else redraw();
    }
  }
  function start() {
    selected = "";
    if (!catalog) loadCatalog();
    references();
    refreshStudy();
  }
  function select(item) {
    if (!busy) { selected = item; summary(); }
  }
  async function apply() {
    if (busy) return;
    if (loadFailed) { loadCatalog(); summary(); return; }
    if (!account) { dialog().close(); openAccount(); return; }
    const owner = account.id, store = me.location, fitting = clothes(), panel = dialog();
    const order = {owner,store,...purchase()};
    if (order.expectedCents > balance || (!fitting && !order.item)) return;
    const signature = JSON.stringify(order);
    if (retry?.signature !== signature) retry = {signature, id:crypto.randomUUID()};
    busy = true;
    summary();
    panel.inert = true;
    let error;
    try {
      const result = await api("/shop",{...order,requestId:retry.id});
      retry = null;
      if (owner !== account?.id) return;
      ++studyRevision;
      balance = result.balanceCents;
      owned = new Set(result.owned);
      me.outfit = account.outfit = result.outfit;
      profileView();
      if (fitting) panel.close();
      else if (me.location === store) collectCafeItem(order.item,result.receipt);
      sync();
      toast(result.chargedCents ? usd(result.chargedCents) + " 결제 완료 · 잔액 " + usd(balance) :
        Object.keys(me.outfit).length ? "보유한 옷을 입었어요!" : "기본 모습으로 돌아왔어요.");
    } catch (err) {
      if (err.status) retry = null;
      error = err.status ? err.message : "응답을 받지 못했어요. 같은 선택으로 다시 눌러 확인해 주세요.";
    } finally {
      panel.inert = false;
      panel.setAttribute("aria-busy","false");
      busy = false;
      if (error && panel.open) { redraw(); field("Note").textContent = error; }
      refreshStudy();
    }
  }
  for (const panel of [$("fitting"),cafeOrderMenu]) {
    panel.addEventListener("cancel",event => { if (busy) event.preventDefault(); });
  }
  $("fitApply").onclick = $("cafePay").onclick = apply;
  document.addEventListener("palm-account-change", () => {
    owned.clear(); balance = 0; lastStatus = retry = null;
    selected = pendingCafeItem = me.cafeItem = me.cafeReceipt = "";
    if (me.activity === "coffee") me.activity = "";
    cafeOrderMenu.close();
  });
  document.addEventListener("palm-inbox", () => {
    const state = JSON.stringify([phoneStatus.balanceCents,phoneStatus.owned]);
    if (busy || state === lastStatus) return;
    lastStatus = state;
    balance = phoneStatus.balanceCents || 0;
    owned = new Set(phoneStatus.owned);
    redraw();
  });
  if (phoneStatus) {
    balance = phoneStatus.balanceCents || 0;
    owned = new Set(phoneStatus.owned);
  }
  return {price,owns,start,summary,select};
})();
