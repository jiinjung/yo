// A private, fictional dating app. Only the liked cards are stored on this browser.
(() => {
  const phone = $("palmPhone"), device = $("phoneDevice"), home = $("phoneHome");
  const profileNames = ["보리", "하루", "유자", "모카", "두부", "솜이", "구름", "설이", "쿠키", "나비", "호두", "라일락"];
  const prompts = {
    oval: ["나랑 산책한다면", "오벌에서 피크닉하자!", "난 팜트리 길을 걷는 게 좋아", "필름 카메라로 널 찍어 줄게"],
    cafe: ["첫 데이트는", "쿠파에서 라떼 한 잔 어때?", "아레빠 반씩 나눠 먹자", "내 최애 카페를 소개할게"],
    beach: ["내가 설레는 순간", "바다에서 노을을 볼 때", "같이 들을 노래를 골라 줄 때", "즉흥으로 바다 보러 갈 때"],
    gym: ["나의 취미는", "나는 운동을 좋아해", "같이 아침 러닝할 사람!", "요즘은 턱걸이에 빠졌어"],
    piano: ["나의 취미는", "나는 피아노 치는 걸 좋아해", "좋아하는 곡을 들려줄게", "요즘 재즈 피아노를 배워"],
    books: ["나만의 충전법", "서점에서 하루 종일 놀기", "나는 추리 소설을 좋아해", "소설 속 문장을 수첩에 적어"],
  };
  const places = { oval: "오벌에서 산책하는", cafe: "쿠파에서 커피를 든", beach: "노을 진 해변의",
    gym: "덤벨 운동을 하는", piano: "피아노를 연주하는", books: "안경을 쓰고 책을 읽는" };
  const locations = { oval:"Oval", cafe:"Coupa", beach:"해변", gym:"Gym", piano:"음악실", books:"서점" };
  const random = n => Math.floor(Math.random() * n);
  const pickOne = a => a[random(a.length)];
  const range = n => Array.from({ length: n }, (_, i) => i);
  let deck = [], current, selected, photo = 0, currentPhoto = 0, likes = [], owner = "";
  let noticeTimer, feedbackTimer;

  function newProfile() {
    // Deal each character once per round, with no immediate repeat between rounds.
    if (!deck.length) deck = range(phoneArt.characters);
    const options = deck.filter(n => n !== current?.kind);
    const kind = pickOne(options);
    deck.splice(deck.indexOf(kind), 1);
    const scenes = [pickOne(["oval", "cafe", "beach"]), pickOne(["gym", "piano"])];
    while (scenes.length < 4) scenes.push(pickOne(Object.keys(prompts).filter(s => !scenes.includes(s))));
    if (random(2)) [scenes[0], scenes[1]] = [scenes[1], scenes[0]];
    return {
      kind, age: 20 + random(21), shirt: random(phoneArt.shirts),
      shots: scenes.map(scene => ({ scene, answer: random(4) < 2 ? 1 : 2 + random(2) })),
    };
  }
  function validProfile(p) {
    const index = (n, size) => Number.isInteger(n) && n >= 0 && n < size;
    return p && index(p.kind, phoneArt.characters) && index(p.age - 20, 21) && Number.isInteger(p.age)
      && index(p.shirt, phoneArt.shirts) && Array.isArray(p.shots) && p.shots.length === 4
      && p.shots.every(s => s && Object.hasOwn(prompts, s.scene) && s.answer > 0 && index(s.answer, prompts[s.scene].length));
  }
  function saveLikes() {
    try { localStorage.setItem(owner, JSON.stringify(likes)); return true; }
    catch { return false; }
  }
  function loadOwner() {
    const key = "palm.hinge.v1." + (me.account_id ? "user." + me.account_id : "guest." + me.name);
    if (owner === key) return;
    owner = key;
    likes = [];
    try { likes = JSON.parse(localStorage.getItem(key) || "[]").filter(validProfile); } catch {}
    deck = [];
    current = selected = null;
    currentPhoto = photo = 0;
    $("hingeList").replaceChildren();
    showHome();
  }

  function clock() {
    const now = new Date();
    $("phoneTime").textContent = $("phoneClock").textContent =
      now.getHours() + ":" + String(now.getMinutes()).padStart(2, "0");
    $("phoneDay").textContent = now.toLocaleDateString("ko-KR", {month:"long",day:"numeric",weekday:"long"});
  }
  function showHome() {
    phoneInbox.hide();
    phoneExtras.hide();
    home.hidden = false;
    $("phoneNotice").hidden = $("hingeFeedback").hidden = $("hingeScreen").hidden = true;
    if (!device.hidden) $("hingeApp").focus({preventScroll:true});
  }
  function fold() {
    device.hidden = true;
    $("phoneOpen").hidden = false;
    $("phoneOpen").setAttribute("aria-expanded","false");
    $("phoneOpen").focus({preventScroll:true});
  }
  function open() {
    keys = {};
    loadOwner();
    clock();
    device.hidden = false;
    $("phoneOpen").hidden = true;
    $("phoneOpen").setAttribute("aria-expanded","true");
    if (!$("extrasScreen").hidden) phoneExtras.resume();
    else if (!$("inboxScreen").hidden) phoneInbox.resume();
    else (home.hidden ? $("hingeBack") : $("hingeApp")).focus({preventScroll:true});
  }
  function comingSoon(name) {
    clearTimeout(noticeTimer);
    $("phoneNotice").textContent = name + " 앱은 준비 중이에요";
    $("phoneNotice").hidden = false;
    noticeTimer = setTimeout(() => $("phoneNotice").hidden = true, 1600);
  }
  function feedback(text) {
    clearTimeout(feedbackTimer);
    $("hingeFeedback").textContent = text;
    $("hingeFeedback").hidden = false;
    feedbackTimer = setTimeout(() => $("hingeFeedback").hidden = true, 1100);
  }
  function buildPhotos() {
    const p = selected || current;
    $("hingeThumbs").replaceChildren(...p.shots.map(({scene},i) => {
      const button = document.createElement("button");
      button.setAttribute("aria-label", (i+1) + "번째 사진 · " + locations[scene]);
      const thumb = document.createElement("canvas");
      thumb.width = 120; thumb.height = 94;
      phoneArt.photo(thumb, p, scene);
      button.append(thumb);
      button.onclick = () => changePhoto(i - photo);
      return button;
    }));
    showPhoto();
  }
  function showPhoto() {
    const p = selected || current;
    const { scene, answer } = p.shots[photo];
    const image = $("hingeImage");
    const thumbs = $("hingeThumbs").children;
    image.getContext("2d").drawImage(thumbs[photo].firstChild, 0, 0);
    Array.from(thumbs).forEach((b,i) => b.setAttribute("aria-pressed",String(i === photo)));
    $("hingePlace").textContent = locations[scene];
    image.setAttribute("aria-label", places[scene] + " " + profileNames[p.kind]);
    $("photoNumber").textContent = (photo+1) + " / " + p.shots.length;
    $("hingeName").textContent = profileNames[p.kind];
    $("hingeAge").textContent = p.age + "세";
    $("hingePrompt").textContent = prompts[scene][0];
    $("hingeAnswer").textContent = prompts[scene][answer];
  }
  function changePhoto(delta) {
    const n = (selected || current).shots.length;
    photo = (photo + delta + n) % n;
    if (!selected) currentPhoto = photo;
    $("hingeFeedback").hidden = true;
    showPhoto();
  }
  function navigate(view) {
    const reading = view === "saved", listing = view === "list";
    home.hidden = true;
    $("hingeScreen").hidden = false;
    $("hingeFeedback").hidden = true;
    $("hingeTitle").textContent = listing ? "보낸 하트" : "Hinge";
    $("hingeTitle").lang = listing ? "ko" : "en";
    $("hingeCount").textContent = likes.length;
    $("hingeLikes").hidden = listing;
    $("hingeHistory").hidden = !listing;
    $("hingeProfile").hidden = listing;
    $("hingePass").hidden = $("hingeLike").hidden = reading;
    $("hingeRemove").hidden = !reading;
    if (!reading) selected = null;
    if (listing) {
      $("hingeEmpty").hidden = !!likes.length;
      $("hingeList").replaceChildren(...likes.map(p => {
        const button = document.createElement("button"), thumb = document.createElement("canvas");
        thumb.width = 120; thumb.height = 94;
        phoneArt.photo(thumb, p, p.shots[0].scene);
        const title = document.createElement("span"), intro = document.createElement("small");
        title.textContent = profileNames[p.kind] + " · " + p.age + "세";
        const {scene,answer} = p.shots[0];
        intro.textContent = prompts[scene][answer];
        title.append(intro); button.append(thumb, title);
        button.onclick = () => { selected = p; navigate("saved"); };
        return button;
      }));
    } else {
      current ??= newProfile();
      photo = reading ? 0 : currentPhoto;
      $("hingeProfile").scrollTop = 0;
      buildPhotos();
    }
    $("hingeBack").focus({ preventScroll: true });
  }
  function respond(like) {
    if (like) {
      likes.unshift(current);
      const saved = saveLikes();
      feedback(saved ? "♥ " + profileNames[current.kind] + "에게 하트를 보냈어요" : "이 창에서만 하트를 볼 수 있어요");
      $("hingeCount").textContent = likes.length;
    } else $("hingeFeedback").hidden = true;
    current = newProfile();
    currentPhoto = photo = 0;
    $("hingeProfile").scrollTop = 0;
    buildPhotos();
  }

  $("phoneOpen").onclick = open;
  $("phoneClose").onclick = fold;
  $("phoneHomeButton").onclick = showHome;
  $("slackApp").onclick = () => comingSoon("슬랙");
  $("emailApp").onclick = () => phoneInbox.open("mail", showHome);
  $("cameraApp").onclick = () => phoneExtras.open("camera",showHome);
  $("albumApp").onclick = () => phoneExtras.open("album",showHome);
  $("petsApp").onclick=()=>{fold();companions.open("mine");};
  $("bankApp").onclick = () => phoneExtras.open("bank",showHome);
  $("bankNotice").onclick = () => {
    if (board.open) board.close();
    if (device.hidden) open();
    showHome();
    $("bankApp").click();
  };
  $("messagesApp").onclick = () => phoneInbox.open("contacts", showHome);
  $("hingeApp").onclick = () => navigate("discover");
  $("hingeBack").onclick = () => {
    if (selected) navigate("list");
    else if (!$("hingeHistory").hidden) navigate("discover");
    else showHome();
  };
  $("hingeLikes").onclick = () => navigate("list");
  $("hingePass").onclick = () => respond(false);
  $("hingeLike").onclick = () => respond(true);
  $("hingeRemove").onclick = () => {
    likes = likes.filter(p => p !== selected);
    const saved = saveLikes();
    navigate("list");
    if (!saved) feedback("이 창에서만 변경됐어요");
  };

  // Tap either half or swipe once, without the trailing click advancing a second time.
  const frame = $("hingePhoto");
  let start, swiped = false;
  frame.onpointerdown = ev => {
    swiped = false;
    start = {x: ev.clientX, y: ev.clientY};
  };
  frame.onpointerup = ev => {
    if (!start) return;
    const dx = ev.clientX - start.x, dy = ev.clientY - start.y;
    start = null;
    swiped = Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy);
    if (swiped) changePhoto(dx < 0 ? 1 : -1);
  };
  frame.onpointercancel = () => { start = null; };
  $("photoPrev").onclick = ev => { if (!swiped || !ev.detail) changePhoto(-1); };
  $("photoNext").onclick = ev => { if (!swiped || !ev.detail) changePhoto(1); };
  phone.addEventListener("keydown", ev => {
    if (ev.key === "Escape" && !device.hidden) {
      ev.stopPropagation(); fold();
    } else if (!$("inboxScreen").hidden || ev.key === "Enter" || ev.key === " ") {
      ev.stopPropagation();
    } else if (!device.hidden && !$("hingeScreen").hidden && !$("hingeProfile").hidden && ["ArrowLeft","ArrowRight"].includes(ev.key)) {
      ev.preventDefault(); ev.stopPropagation(); changePhoto(ev.key === "ArrowLeft" ? -1 : 1);
    }
  });
  document.addEventListener("palm-account-change", loadOwner);
  $("save").addEventListener("click", loadOwner);
  phoneArt.wallpaper($("phoneWallpaper"), false);
  phoneArt.wallpaper($("phoneMini"), true);
  setInterval(() => { if (!device.hidden) clock(); }, 10000);
})();
