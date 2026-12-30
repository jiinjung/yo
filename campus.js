// 캠퍼스 지도, 장소 이동, 장소별 행동. 실제 위치는 /sync로 함께 공유합니다.
const campusPlaces = {
  salon:{name:"미용실",scene:"salon",x:320,y:255,description:"Stanford Shopping Center · 팜 살롱에서 80가지 헤어를 미리 보세요. 커트 $45 · 염색 $80 · 펌 $120"},
  petshop:{name:"펫 스토어",scene:"petshop",x:320,y:254,description:"Paw House에서 고양이 25종과 강아지 25종을 만나요. 사료, 간식, 장난감을 사고 입양한 친구를 눌러 돌봐 주세요."},
  ikea: {name:"IKEA", scene:"ikea", x:320, y:238, description:"쇼룸에서 가구와 러그, 거울, 그림 등 270종을 둘러보세요. 구매한 가구는 Studio의 내 방에 놓을 수 있어요."},
  studio: {name:"Studio", scene:"studio", x:360, y:232, description:"내 방을 꾸미거나 친구 방에 놀러 가요. 의자와 소파를 눌러 친구와 함께 앉거나 책상에서 공부해요."},
  alo: { name: "Alo", scene: "alo", x: 320, y: 267, description: "팜트리 길 끝, Stanford Shopping Center의 알로 매장이에요. 운동복을 입고 타이다이 토트백을 들어 보세요." },
  aritzia: { name: "Aritzia", scene: "aritzia", x: 264, y: 267, description: "Stanford Shopping Center의 아리치아예요. 쇼윈도에서 코트, 원피스, 로고 후드티와 튜브탑을 입어 보세요." },
  main: { name: "Main Quad", scene: "main", x: 320, y: 276, description: "익숙한 Main Quad에서 공부하고 쉬어요. 루나와 쿠니에게 따로 밥을 줄 수도 있어요." },
  gym: { name: "Gym", scene: "main", x: 560, y: 220, description: "ACSR 운동관이에요. 상체 조지기, 하체 조지기, 턱걸이 조지기 중에서 골라 함께 운동해요." },
  oval: { name: "Oval", scene: "oval", x: 320, y: 272, description: "나무로 둘러싸인 잔디 광장이에요. 친구들과 기념사진을 찍고 사진을 저장해 보세요." },
  coupa: { name: "Coupa", scene: "coupa", x: 320, y: 272, description: "음료와 간식을 주문하고 테이블에 앉아 미팅해요. 진지하게 얘기해도, 편하게 수다 떨어도 좋아요." },
  ralph:{name:"Ralph’s Coffee",scene:"ralph",x:217,y:247,description:"쇼핑센터의 초록빛 카페예요. 벽난로 앞에서 책을 읽고, 친구와 체스를 두거나 정원에서 티타임과 필름 사진을 즐겨요."},
  bluebottle: {name:"Blue Bottle",scene:"bluebottle",x:351,y:204,description:"창가 바, 1인 유리 부스, 계단 독서석, 나무를 둘러싼 테이블에서 공부해요. 친구들과 유튜브도 함께 볼 수 있어요."},
  coho: { name: "CoHo", scene: "coho", x: 312, y: 231, description: "창가 소파에서 쉬거나 긴 바에 노트북을 펴 보세요. 4인 테이블에서 친구들과 모여 유튜브도 함께 봐요." },
  starbucks: { name: "Starbucks", scene: "starbucks", x: 320, y: 274, description: "스탠포드 북스토어 옆 카페예요. 바리스타에게 주문하고 4인 테이블에서 친구들과 공부해요." },
};
let selectedPlace = "main", campusSyncReady = false, campusMapJSON = "", currentPlaceLabel = "", sceneFriendsJSON = "";
function sceneOf(p) { return p.location === "salon" || p.location === "petshop" || p.location === "ikea" || p.location === "studio" || p.location === "oval" || isBoutique(p.location) || isCafe(p.location) ? p.location : "main"; }
function sameScene(p) { return sceneOf(p) === sceneOf(me) && (me.location !== "studio" || me.studio_id === p.studio_id); }
function locationOf(p) {
  const scene = sceneOf(p);
  if (scene !== "main") return scene;
  const x = p === me ? p.x : p.tx ?? p.x, y = p === me ? p.y : p.ty ?? p.y;
  return p.seat >= 15 || (x >= gymArea.left && x <= gymArea.right && y >= gymArea.top && y <= gymArea.bottom) ? "gym" : "main";
}
function campusBlocked(x, y) {
  if(me.location==="studio")return studioUI.blocked(x,y);
  if (x < 18 || x > 622 || y < 128 || y > 333) return true;
  if(me.location==="salon")return salon.blocked(x,y);
  if(me.location==="petshop")return y<156 || (x>=230&&x<=407&&y<192) || ((x<220||x>420)&&y<178);
  if(me.location==="ikea")return y<176 || ((x<216||x>424)&&y>=218&&y<267);
  if (isBoutique(me.location)) return boutiques[me.location].blocked(x, y);
  if (!currentShop()) return false;
  if(me.location==="ralph")return ralphArt.blocked(x,y);
  if(me.location==="bluebottle")return blueBottle.blocked(x,y);
  if (me.location === "coho") {
    return y < 168 || (x < 360 && y < 180) || (x >= 386 && x <= 590 && y < 170) ||
      (x >= 28 && x <= 341 && y >= 264 && y <= 288) ||
      (x >= 448 && x <= 528 && y >= 228 && y <= 303) ||
      (x >= 454 && x <= 522 && y >= 193 && y <= 202);
  }
  const atTable = me.location === "starbucks"
    ? starbucksZones.some(({obstacle:[l,t,r,b]}) => x>=l && x<=r && y>=t && y<=b)
    : cafeTables.some(([tx,ty]) => Math.abs(x-tx)<=19 && y>=ty-18 && y<=ty+5);
  return atTable ||
    [[180, 128, 460, 183], [83, 128, 169, 180], [472, 128, 558, 180]]
    .some(([left, top, right, bottom]) => x >= left && x <= right && y >= top && y <= bottom);
}
function campusHit(x, y) {
  if(me.location==="ralph")return false;
  if(me.location==="bluebottle")return x<=291&&y>=39&&y<=169;
  if (me.location === "coho") return x >= 15 && x <= 353 && y >= 47 && y <= 174;
  return sceneOf(me) === "oval" ? dist(x, y, 320, 244) < 44 :
    !!currentShop() && ((x >= 180 && x <= 460 && y >= 65 && y <= 183) ||
      (x >= 240 && x <= 400 && y > 183 && y <= 236));
}
function actionAtPlace(mode) {
  if (["todo", "reels", "nag", "shout"].includes(mode)) return true;
  if(me.location==="studio" && ["study","sleep"].includes(mode))return true;
  if (mode === "study" && currentShop()?.study) return true;
  if (mode === "outfit") return isBoutique(me.location);
  if (mode === "photo") return sceneOf(me) === "oval";
  if (mode === "coffee" || mode === "cafeSit") return !!currentShop();
  return sceneOf(me) === "main";
}
function updatePlaceLabel() {
  const place = locationOf(me);
  const atBlueDesk=place==="bluebottle"&&isCafeSeat(me);
  if(document.body.classList.contains("blue-seated")!==atBlueDesk)
    document.body.classList.toggle("blue-seated",atBlueDesk);
  updateSceneFriends();
  if (place === currentPlaceLabel) return;
  currentPlaceLabel = place;
  document.body.dataset.place = place;
  locationLabel.textContent = campusPlaces[place].name;
  $("watchBtn").hidden = !hasSharedScreen(place);
  placeAction.hidden = place === "main";
  placeAction.textContent = { salon:"헤어 시술", petshop:"입양 · 펫 용품", ikea:"가구 쇼핑", studio:"방 찾기", gym: "운동하기", oval: "사진 찍기", ralph:"메뉴 · 즐길 거리", bluebottle:"메뉴 · 공부", coho: "메뉴 · 공부", coupa: "메뉴 · 앉기", starbucks: "메뉴 · 자리", alo: "옷 입어보기", aritzia: "옷 입어보기" }[place] || "";
  if (campusMap.open) renderCampusMap();
}
function updateSceneFriends() {
  if (!sceneFriends) return;
  const scene = sceneOf(me);
  if (scene === "main") {
    sceneFriends.hidden = true;
    sceneFriendsJSON = "";
    return;
  }
  const present = [me, ...others].filter(sameScene);
  const signature = JSON.stringify([scene, me.studio_id, me.studio_name, present.map((p) => [friendKey(p), p.account_id, p.name, p.kind, p.outfit, p.human, p.away])]);
  sceneFriends.hidden = false;
  if (signature === sceneFriendsJSON) return;
  sceneFriendsJSON = signature;
  sceneFriends.replaceChildren();
  const title = document.createElement("strong");
  title.textContent = (scene==="studio" ? studioUI.name(me) : campusPlaces[scene].name) + " · " + present.length + "명";
  sceneFriends.append(title);
  for (const p of present) {
    const badge = document.createElement("button"), face = document.createElement("canvas");
    badge.type = "button";
    badge.onclick = () => showPlayerCalendar(p);
    face.width = face.height = 36;
    icon(face, appearanceOf(p), p.outfit,p.human);
    badge.append(face, document.createTextNode(p === me ? p.name + " (나)" : p.name + (p.away ? " · 다른 탭에 가 있는 중이에요" : "")));
    sceneFriends.append(badge);
  }
}
function selectPlace(place) {
  if (!campusPlaces[place]) return;
  selectedPlace = place;
  campusMapJSON = "";
  renderCampusMap();
}
function showCampusMap() {
  if (!joined) return;
  keys = {};
  message.blur();
  log.hidden = true;
  selectedPlace = locationOf(me);
  campusMapJSON = "";
  renderCampusMap();
  campusMap.showModal();
}
function activityLabel(p) {
  const focus = typeof focusLabel === "function" ? focusLabel(p) : "";
  if (p.away) return "다른 탭에 가 있는 중이에요" + (focus ? " · " + focus : "");
  if(p.activity==='salonWait')return '미용실에서 상담 중';
  if(p.activity==='salonService')return '헤어 시술 중';
  if (focus) return focus;
  if(p.location==="ralph"){
    const label={novel:"책 읽는 중",paper:"신문 읽는 척하는 중",hearth:"벽난로 앞 커피 타임",tea:"애프터눈 티 즐기는 중",chess:"체스 두는 중",film:"필름 사진 찍는 중",flowers:"꽃다발을 받았어요"}[p.activity];
    if(label)return label;
  }
  if (p.activity === "coffee") return (cafeProducts[p.cafeItem]?.name || "커피") + (cafeProducts[p.cafeItem]?.food ? " 먹는 중" : " 마시는 중");
  if (p.activity === "meetingSerious") return "ㅈㄴ 진지한 미팅 중";
  if (p.activity === "meetingCasual") return "안진지한 미팅 중";
  if(p.location==="studio" && p.activity==="sit")return "앉아서 쉬는 중";
  if (isCafeSeat(p) && p.activity === "sit") {
    const where = cafeShops[p.location].seats.find(s => s.id === p.seat).area?.split(" · ")[0] || "테이블";
    return where + "에 앉아 쉬는 중";
  }
  return { photo: "사진 찍는 중", coffee: "커피 마시는 중", pullup: "턱걸이 조지는 중", upper: "상체 운동 중", lower: "스쿼트 중", study: "공부 중", feedLuna: "루나 밥 주는 중", feedKuni: "쿠니 밥 주는 중", play: "루나와 노는 중", sleep: "쉬는 중", work: "일하는 중", reels: "릴스 보는 중" }[p.activity] || "산책 중";
}
function renderCampusMap() {
  const players = joined ? [me, ...others] : [];
  const signature = JSON.stringify([selectedPlace, failures, campusSyncReady, players.map(p => [p === me ? "self" : friendKey(p), p.account_id, p.name, p.kind, p.outfit, p.human, locationOf(p), p.studio_id, p.studio_name, p.activity, p.cafeItem, p.away, activityLabel(p)])]);
  if (signature === campusMapJSON) return;
  campusMapJSON = signature;
  for (const button of document.querySelectorAll(".map-place")) {
    const place = button.dataset.place, guests = players.filter(p => locationOf(p) === place);
    button.setAttribute("aria-pressed", String(place === selectedPlace));
    if (locationOf(me) === place) button.setAttribute("aria-current", "location");
    else button.removeAttribute("aria-current");
    button.querySelector(".map-count").textContent = guests.length + "명";
    button.setAttribute("aria-label", campusPlaces[place].name + " · " + guests.length + "명" + (guests.length ? " · " + guests.map(p => p === me ? "나" : p.name).join(", ") : ""));
    let faces = button.querySelector(".map-avatars");
    if (!faces) { faces = document.createElement("span"); faces.className = "map-avatars"; button.append(faces); }
    faces.replaceChildren();
    for (const p of guests.slice(0, 3)) {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 36;
      cv.title = p === me ? p.name + " (나)" : p.name + (p.away ? " · 다른 탭에 가 있는 중이에요" : "");
      cv.setAttribute("aria-label", cv.title);
      icon(cv, appearanceOf(p), p.outfit,p.human);
      faces.append(cv);
    }
  }
  const destination = campusPlaces[selectedPlace], present = players.filter(p => locationOf(p) === selectedPlace);
  mapPlaceTitle.textContent = destination.name;
  mapPlaceInfo.textContent = destination.description;
  travelBtn.textContent = locationOf(me) === selectedPlace ? selectedPlace === "main" ? "Main Quad로 돌아가기" : { salon:"헤어 시술", petshop:"입양 · 펫 용품", ikea:"가구 쇼핑", gym: "운동 고르기", oval: "사진 찍으러 가기", ralph:"메뉴 · 즐길 거리", bluebottle:"메뉴 · 공부", coho: "메뉴 · 공부", coupa: "메뉴 · 앉기", starbucks: "메뉴 · 자리", alo: "옷 입어보기", aritzia: "옷 입어보기" }[selectedPlace] : destination.name + "로 이동";
  if(selectedPlace==="studio")travelBtn.textContent="내 방 · 친구 방 찾기";
  mapFriends.replaceChildren();
  if (!present.length) {
    const empty = document.createElement("p"); empty.textContent = "아직 아무도 없어요. 먼저 가 볼까요?"; mapFriends.append(empty);
  }
  for (const p of present) {
    const row = document.createElement("button"), cv = document.createElement("canvas"), text = document.createElement("span"), state = document.createElement("small");
    cv.width = cv.height = 36; icon(cv, appearanceOf(p), p.outfit,p.human);
    text.textContent = p.name + (p === me ? " (나)" : "");
    state.textContent = (p.location==="studio"?studioUI.name(p)+" · ":"")+activityLabel(p); text.append(document.createElement("br"), state);
    row.append(cv, text);
    row.type = "button"; row.onclick = () => { campusMap.close(); showPlayerCalendar(p); };
    mapFriends.append(row);
  }
  mapStatus.textContent = failures ? "재연결 중 · 친구 위치는 마지막 연결 기준이에요." : campusSyncReady ? "친구 위치를 실시간으로 보여줘요. ●는 내가 있는 곳이에요." : "친구 위치를 연결하고 있어요. ●는 내가 있는 곳이에요.";
}
function arrivalPoint(place) {
  const destination = campusPlaces[place];
  if (destination.scene === "main") return destination;
  if (isBoutique(place) || hasSharedScreen(place) || place === "starbucks") {
    for (const [dx,dy] of [[0,0],[44,-5],[-44,-5],[20,-37],[-20,-37]]) {
      const x = destination.x + dx, y = destination.y + dy;
      if (!others.some(p => sameScene(p) && dist(p.tx ?? p.x, p.ty ?? p.y, x, y) < 34)) return { x, y };
    }
  }
  const seed = [...String(me.id)].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  for (let step = 0; step < 16; step++) {
    const x = destination.x + (((seed + step * 5) % 9) - 4) * 14;
    const y = destination.y + (((Math.floor(seed / 3) + step) % 5) - 2) * 10;
    if (!campusBlocked(x, y) && !others.some(p => sameScene(p) && dist(p.tx ?? p.x, p.ty ?? p.y, x, y) < 33)) return { x, y };
  }
  return place==="studio"?{x:242,y:193}:destination;
}
function travelTo(place, openAction = true, room = null) {
  if(place==="studio"&&!room){campusMap.close();studioUI.open();return;}
  const destination = campusPlaces[place];
  if (!joined || !destination) return;
  $("petStore").close();campusMap.close(); placeMenu.close(); gymMenu.close(); act.close(); petMenu.close(); photoAlbum.close();
  cafeOrderMenu.close(); cafeMeetingMenu.close(); $("fitting").close();
  keys = {}; route = []; goal = -1; requested = ""; selectedBed = -1;
  selectedCafeSeat = -1;
  if(me.location==="ralph")ralphCafe.leave();
  if (hasSharedScreen(me.location) && destination.scene !== me.location) cohoWatchRoom.leave();
  if (me.location === "starbucks") resetStarbucksOrder();
  if (sceneOf(me) !== destination.scene) { me.cafeItem = ""; me.cafeReceipt = ""; }
  leaveSeat();
  if(me.location==="studio" || room)studioUI.enter(room);
  const changeZoom = (isBoutique(me.location)||me.location==="salon"||me.location==="petshop"||me.location==="studio"||me.location==="ikea") !== (isBoutique(destination.scene)||place==="salon"||place==="petshop"||place==="studio"||place==="ikea");
  me.location = destination.scene;
  if (changeZoom && innerWidth < innerHeight) resize();
  const spot = arrivalPoint(place);
  me.x = spot.x; me.y = spot.y; me.walk = false;
  me.said = ""; me.until = 0;
  updatePlaceLabel();
  toast(place==="salon" ? "빈 의자나 거울을 눌러 앉아 보세요." : room ? studioUI.name(me)+"에 왔어요. 가구를 눌러 보세요." : isBoutique(place) ? "마네킹이나 ‘옷 입어보기’를 눌러 보세요." : destination.name + "에 도착했어요.");
  sync();
  if (openAction && place !== "salon" && place !== "petshop" && place !== "ralph" && place !== "ikea" && !hasSharedScreen(place) && place !== "starbucks" && place !== "main" && !isBoutique(place)) showPlaceMenu();
}
function showPlaceMenu() {
  const place = locationOf(me);
  keys = {}; message.blur(); log.hidden = true;
  if(place==="salon"){salon.open();return;}
  if (place==="petshop") {companions.open();return;}
  if (place==="ralph") {ralphCafe.open();return;}
  if (place==="studio") {studioUI.open();return;}
  if (place==="ikea") {ikeaUI.open();return;}
  if (isBoutique(place)) { showFitting(); return; }
  if (place === "gym") { doAction("gym"); return; }
  if (place !== "oval" && !isCafe(place)) return;
  const shop = currentShop();
  placeTitle.textContent = shop ? campusPlaces[place].name + "에서 잠깐 쉬기" : "Oval에서 추억 남기기";
  placeDescription.textContent = shop
    ? shop.menu.map(key => cafeProducts[key].name).join(" · ") + "\n빈자리에 앉아 친구와 미팅할 수 있어요."
    : "잔디 광장에서 캐릭터와 친구들의 기념사진을 찍어요. 찍은 사진은 PNG로 저장할 수 있어요.";
  $("talkToBarista").hidden = place !== "starbucks";
  $("cohoWatch").hidden = !hasSharedScreen(place);
  sitCafeBtn.textContent = place === "coho" ? "테이블 · 노트북 바 · 소파" : "앉아서 미팅하기";
  coffeeBtn.textContent = place === "coho" ? "음료와 식사 주문하기" : "커피 사기 · 메뉴 고르기";
  if (place === "starbucks") {
    sitCafeBtn.textContent = "공부 · 미팅 자리 고르기";
    placeDescription.textContent = "음료와 베이커리를 주문하거나 2인석과 4인석에서 함께 공부해요.";
  }
  if(place==="bluebottle"){
    placeTitle.textContent="Blue Bottle Coffee";
    placeDescription.textContent=campusPlaces.bluebottle.description;
    sitCafeBtn.textContent="공부 · 독서 자리 고르기";
    coffeeBtn.textContent="커피와 베이커리 주문하기";
  }
  if (place === "coho") {
    placeTitle.textContent = "CoHo · Coffee House";
    placeDescription.textContent = campusPlaces.coho.description;
  }
  photoBtn.hidden = !!shop; coffeeBtn.hidden = sitCafeBtn.hidden = !shop;
  placeMenu.showModal();
}
function startCampusAction(mode) {
  if (mode === "coffee") { showCafeOrder(); return; }
  if (mode !== "photo" || sceneOf(me) !== "oval") { toast("Oval로 먼저 이동해 주세요."); return; }
  placeMenu.close();
  go(320, 244, -1, mode);
}
function onCampusArrival(mode) {
  if (mode === "coffee" && pendingCafeItem) {
    me.cafeItem = pendingCafeItem; pendingCafeItem = "";
    if (me.location !== "starbucks") toast(cafeProducts[me.cafeItem].name + " 주문 완료! 테이블에 앉아 쉬어 가요.");
  }
  if(me.location==="ralph")ralphCafe.arrive(mode);
  if (isCafeSeat(me)) toast(activityLabel(me) + " · 움직이면 일어나요.");
  if (mode !== "photo") return;
  const startedAt = me.startedAt;
  toast("찰칵! Oval에서 추억을 남겼어요.");
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (sceneOf(me) !== "oval" || me.activity !== "photo" || me.startedAt !== startedAt) return;
    phoneExtras.saveOval();
    const photo = document.createElement("canvas"), zoom = 2;
    photo.width = world.width * zoom; photo.height = world.height * zoom + 54;
    const ctx = photo.getContext("2d"); ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#fff7dd"; ctx.fillRect(0, 0, photo.width, photo.height);
    ctx.drawImage(world, 0, 0, world.width * zoom, world.height * zoom);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(textLayer, 0, 0, world.width * zoom, world.height * zoom);
    ctx.fillStyle = "#522f34"; ctx.textAlign = "center"; ctx.font = "bold 18px system-ui";
    ctx.fillText("THE OVAL · " + new Date().toLocaleDateString("ko-KR"), photo.width / 2, photo.height - 20);
    const png = photo.toDataURL("image/png");
    photoPreview.src = downloadPhoto.href = png;
    downloadPhoto.download = "palm-quad-oval-" + Date.now() + ".png";
    if (!document.querySelector("dialog[open]")) photoAlbum.showModal();
  }));
}
mapBtn.onclick = showCampusMap;
closeMap.onclick = () => campusMap.close();
travelBtn.onclick = () => {
  if(selectedPlace==="salon"&&me.location==="salon"){campusMap.close();salon.open();}
  else if(selectedPlace===me.location&&selectedPlace==="ralph"){campusMap.close();ralphCafe.open();}
  else if(selectedPlace==="bluebottle"&&me.location==="bluebottle"){campusMap.close();showPlaceMenu();}
  else if(selectedPlace==="petshop"&&me.location==="petshop"){campusMap.close();companions.open();}
  else if (selectedPlace==="ikea" && me.location==="ikea") {campusMap.close(); ikeaUI.open();}
  else if (isBoutique(selectedPlace) && locationOf(me) === selectedPlace) { campusMap.close(); showFitting(); }
  else travelTo(selectedPlace);
};
for (const button of document.querySelectorAll(".map-place")) button.onclick = () => selectPlace(button.dataset.place);
placeAction.onclick = showPlaceMenu;
closePlace.onclick = () => placeMenu.close();
photoBtn.onclick = () => doAction("photo");
coffeeBtn.onclick = () => doAction("coffee");
closePhoto.onclick = () => photoAlbum.close();
for (const [mode, title] of [["photo", "사진 찍기"], ["coffee", "커피 사기"], ["cafeSit", "앉아서 미팅하기"]]) {
  const button = document.createElement("button"); button.className = "option"; button.dataset.mode = mode;
  button.textContent = (mode === "photo" ? "📷 " : mode === "cafeSit" ? "🪑 " : "☕ ") + title;
  button.onclick = () => doAction(mode); actOptions.append(button);
}
updatePlaceLabel();



// 공개 방처럼 서버 봇이 없을 때도 같은 두 사람이 캠퍼스를 돌게 합니다.
const CAMPUS_VISITORS = [
  {
    uid: "11111111-1",
    name: "지나가던 교수님",
    kind: 2,
    offset: 0,
    lines: {
      main: ["오늘은 논문 초고를 좀 볼까.", "세미나 자료는 여기서 읽지.", "좋은 질문은 결과보다 오래 남지.", "파일명이 최종_진짜최종_이번엔진짜.pptx더군.", "줌에서 나만 말하고 있었나.", "그 과제는 제출 버튼까지 눌러야 제출이지."],
      gym: ["연구만큼 몸도 챙겨야지.", "잠깐 어깨를 풀고 가겠네.", "학회 전에 체력도 논문이지.", "운동복 입고 오피스아워 하면 안 되겠지."],
      oval: ["Oval은 사진 남기기 좋은 날이군.", "학생들도 가끔은 햇빛을 봐야지.", "바람 쐬면 막힌 문장이 풀리지.", "사진보다 그림자가 더 잘 나왔군."],
      starbucks: ["북스토어 신간은 다 봤나?", "오늘은 리프레셔로 하지.", "쿠키 하나 나눠 먹겠나?"],
      coupa: ["아메리카노 하나 하지.", "오피스아워는 여기서 이어가지.", "라떼는 학생들 거고 나는 아메리카노지.", "영수증은 연구비로 안 되지?"],
    },
    spots: {
      main: { x: 148, y: 205, seat: 0, activity: "study" },
      gym: { x: 560, y: 278, seat: 15, activity: "pullup" },
      oval: { x: 320, y: 244, seat: -1, activity: "photo" },
      starbucks: { x: 291, y: 210, seat: -1, activity: "coffee", cafeItem: "refresher" },
      coupa: { x: 320, y: 216, seat: -1, activity: "coffee", cafeItem: "americano" },
    },
  },
  {
    uid: "22222222-2",
    name: "지나가던 대학원생",
    kind: 1,
    offset: 48000,
    lines: {
      main: ["마감이 내일인데 아직 서론이야...", "랩 가기 전에 과제만 보고 갈게.", "제출 11시 59분까지가 오늘이야.", "팀플인데 나만 파일 올리고 있네.", "교수님 메일 왔는데 제목만 봐도 숨 막혀.", "카톡 읽고 답장은 내일의 나에게."],
      gym: ["논문 쓰다 허리 나가겠다.", "한 세트만 하고 다시 코딩.", "헬스장 왔는데 노트북 생각이 나.", "운동은 출석이고 논문은 결석이야."],
      oval: ["잠깐 바람 쐬고 다시 들어갈게.", "사진만 찍고 바로 랩.", "산책이라고 해 놓고 결과는 안 나왔어.", "햇빛 충전하고 다시 밤샐게."],
      starbucks: ["책 사러 왔다가 쿠키만 샀어.", "딸기 리프레셔 마시고 다시 랩으로!", "크로아상 부스러기가 키보드에…"],
      coupa: ["라떼 수혈하고 다시 코딩.", "교수님 아직 안 오셨지?", "아아 말고 라떼. 오늘은 버텨야 해.", "자리 맡기고 화장실 다녀와도 되지?"],
    },
    spots: {
      main: { x: 215, y: 205, seat: 1, activity: "study" },
      gym: { x: 608, y: 278, seat: 16, activity: "lower" },
      oval: { x: 360, y: 250, seat: -1, activity: "photo" },
      starbucks: { x: 349, y: 210, seat: -1, activity: "coffee", cafeItem: "cookie" },
      coupa: { x: 320, y: 216, seat: -1, activity: "coffee", cafeItem: "latte" },
    },
  },
];
const VISITOR_PLACES = Object.keys(CAMPUS_VISITORS[0].spots);
const VISITOR_STAY = 24000;
function campusVisitorState(spec, now) {
  const elapsed = now + spec.offset;
  const place = VISITOR_PLACES[Math.floor(elapsed / VISITOR_STAY) % VISITOR_PLACES.length];
  const local = elapsed % VISITOR_STAY;
  const spot = spec.spots[place];
  const arrive = isCafe(place) ? [300, 300] : place === "gym" ? [500, 280] : [250, 300];
  let x = spot.x, y = spot.y, seat = spot.seat, activity = spot.activity, cafeItem = spot.cafeItem || "";
  if (local < 5000) {
    const f = local / 5000;
    x = arrive[0] + (spot.x - arrive[0]) * f;
    y = arrive[1] + (spot.y - arrive[1]) * f;
    seat = -1;
    activity = "";
    cafeItem = "";
  } else if (local >= 20000) {
    const f = (local - 20000) / 4000;
    x = spot.x + (320 - spot.x) * f;
    y = spot.y + (300 - spot.y) * f;
    seat = -1;
    activity = "";
    cafeItem = "";
  }
  const talking = local % 8000 < 4500;
  return {
    uid: spec.uid,
    name: spec.name,
    kind: spec.kind,
    x,
    y,
    seat,
    activity,
    cafeItem,
    location: campusPlaces[place].scene,
    said: talking ? spec.lines[place][Math.floor(elapsed / 8000) % spec.lines[place].length] : "",
    until: talking ? performance.now() + 250 : 0,
    visitor: true,
  };
}
function refreshCampusVisitors() {
  if (!joined) return;
  const live = others.filter((p) => !p.visitor);
  const present = new Set(live.map((p) => p.uid));
  const visitors = CAMPUS_VISITORS.map((spec) => campusVisitorState(spec, Date.now())).filter((visitor) => !present.has(visitor.uid));
  others = [
    ...live,
    ...visitors.map((visitor) => {
      const prev = others.find((p) => p.uid === visitor.uid);
      const movedScene = prev && sceneOf(prev) !== sceneOf(visitor);
      return {
        ...prev,
        ...visitor,
        x: movedScene ? visitor.x : prev?.x ?? visitor.x,
        y: movedScene ? visitor.y : prev?.y ?? visitor.y,
        tx: visitor.x,
        ty: visitor.y,
      };
    }),
  ];
  online.textContent = others.length + 1 + "명 접속";
}

// 모든 장소 모듈을 준비한 뒤 입장 화면과 애니메이션을 시작합니다.
profile.click();
requestAnimationFrame(frame);
