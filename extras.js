// Campus camera, album and game-currency bank. Photos never use a device camera.
const phoneExtras = (() => {
  const screen = $("extrasScreen"), preview = $("cameraPreview"), notice = $("bankNotice");
  const names = {camera:"카메라", album:"앨범", photo:"사진", bank:"은행"};
  const placeName = id => campusPlaces[id]?.name || "Palm Quad";
  const money = n => "$" + Number(n).toLocaleString("en-US",{minimumFractionDigits:Number.isInteger(n) ? 0 : 2});
  const when = n => new Date(n).toLocaleString("ko-KR",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});
  const active = () => !screen.hidden && !$("phoneDevice").hidden && !document.hidden;
  let view = "", epoch = 0, goHome, picker, selected, zoom = 1, frameId;
  let albumBefore, bankBefore, bankLast, bankAmount, notified = 0, noticeTimer, cameraTimer;
  let recent, bankRequest = 0;
  const source = photo => photo.image || studyAPI + "/photos/" + photo.id;
  const request = (path,op,fields={}) => api(path,{owner:me.account_id,op,...fields});
  const explain = err => err.status ? err.message : "연결과 저장 공간을 확인하고 다시 시도해 주세요.";

  // Guest shots stay in this browser, separated by guest nickname.
  function guestAlbum(image, place, before = Number.MAX_SAFE_INTEGER) {
    const owner = me.name;
    return new Promise((resolve,reject) => {
      const dbRequest = indexedDB.open("palm-guest-albums",1);
      dbRequest.onupgradeneeded = () => {
        const store = dbRequest.result.createObjectStore("photos",{keyPath:"seq",autoIncrement:true});
        store.createIndex("ownerTime",["owner","seq"]);
      };
      dbRequest.onerror = () => reject(dbRequest.error);
      dbRequest.onsuccess = () => {
        const db = dbRequest.result;
        const tx = db.transaction("photos", image ? "readwrite" : "readonly");
        const store = tx.objectStore("photos");
        const photos = [];
        tx.onabort = () => reject(tx.error);
        tx.oncomplete = () => {
          db.close();
          resolve({photos:photos.slice(0,18),more:photos.length>18,photo:photos[0]});
        };
        if (image) {
          const item = {image,place,owner,taken_at:Date.now()};
          const add = store.add(item);
          add.onsuccess = () => photos.push({...item,seq:add.result});
        } else {
          const range = IDBKeyRange.bound([owner,0],[owner,before],false,true);
          const cursor = store.index("ownerTime").openCursor(range,"prev");
          cursor.onsuccess = () => {
            if (!cursor.result) return;
            photos.push(cursor.result.value);
            if (photos.length < 19) cursor.result.continue();
          };
        }
      };
    });
  }
  function hide() {
    ++epoch;
    cancelAnimationFrame(frameId);
    screen.hidden = true;
    selected = picker = null;
    $("albumImage").removeAttribute("src");
    $("albumDownload").removeAttribute("href");
    $("albumGrid").replaceChildren();
    view = "";
  }
  function open(next, home) {
    if (home) goHome = home;
    ++epoch;
    cancelAnimationFrame(frameId);
    view = next;
    $("phoneHome").hidden = $("hingeScreen").hidden = true;
    screen.hidden = false;
    screen.dataset.view = next;
    $("extrasTitle").textContent = picker && view === "album" ? "사진 선택" : names[view];
    for (const key in names) $(key+"View").hidden = key !== view;
    $("extrasBack").focus({preventScroll:true});
    $(view+"View").scrollTop = 0;
    if (view === "camera") {
      $("cameraStatus").textContent = me.account_id ? "앨범에 자동 저장" : "이 브라우저에 저장";
      showRecent();
      live();
    } else if (view === "album") {
      $("albumGrid").replaceChildren();
      $("albumHint").textContent = "사진을 불러오는 중…";
      $("albumMore").hidden = true;
      loadAlbum();
    } else if (view === "bank") {
      $("bankEntries").replaceChildren();
      $("bankMore").hidden = true;
      loadBank();
    }
  }
  function resume() {
    cancelAnimationFrame(frameId);
    if (view === "camera") live();
    if (view === "bank" && active() && !board.open) loadBank();
  }
  function pick(done) {
    picker = done;
    open("album");
  }
  function finishPick(photo) {
    const done = picker;
    hide();
    done(photo);
  }
  $("extrasBack").onclick = () => {
    if (view === "photo" || (view === "camera" && picker)) open("album");
    else if (picker) finishPick();
    else goHome();
  };

  // Crop the game layer only. The separate text layer contains names and public chat.
  function crop(target, magnification) {
    const w = Math.min(Math.round(48 / magnification)*4, world.width, Math.floor(world.height*4/3));
    const h = Math.round(w * .75);
    const x = Math.max(0,Math.min(world.width-w,Math.round(me.x+ox-w/2)));
    const y = Math.max(0,Math.min(world.height-h,Math.round(me.y+oy-h/2-(me.activity==="pullup"?38:20))));
    const ctx = target.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(world,x,y,w,h,0,0,192,144);
  }
  function live() {
    if (!active() || view !== "camera") return;
    crop(preview,zoom);
    const title = placeName(locationOf(me));
    if ($("cameraLocation").textContent !== title) $("cameraLocation").textContent = title;
    frameId = requestAnimationFrame(live);
  }
  function showRecent() {
    const button = $("cameraRoll");
    button.style.backgroundImage = recent ? 'url("' + source(recent) + '")' : "";
    button.querySelector("svg").style.visibility = recent ? "hidden" : "";
  }
  async function capture(oval) {
    const account = me.account_id, nickname = me.name;
    const canvas = oval ? document.createElement("canvas") : preview;
    if (oval) { canvas.width=192;canvas.height=144; }
    crop(canvas,oval ? 1 : zoom);
    const image = canvas.toDataURL("image/png"), place = locationOf(me);
    const status = $(oval ? "ovalSaveStatus" : "cameraStatus");
    status.textContent = "저장 중…";
    if (!oval) {
      $("shutter").disabled = true;
      $("viewfinder").animate([{opacity:.15},{opacity:1}],{duration:240});
    }
    try {
      const result = account ? await request("/photos","save",{image,place}) : await guestAlbum(image,place);
      if (account !== me.account_id || (!account && nickname !== me.name)) return;
      recent = result.photo;
      showRecent();
      status.textContent = "✓ 앨범에 저장했어요";
      if (view === "album") open("album");
      if (!oval) {
        clearTimeout(cameraTimer);
        cameraTimer = setTimeout(() => status.textContent = account ? "앨범에 자동 저장" : "이 브라우저에 저장",1900);
      }
    } catch (error) { status.textContent = explain(error); }
    finally { if (!oval) $("shutter").disabled = false; }
  }
  $("shutter").onclick = () => capture(false);
  $("cameraRoll").onclick = () => open("album");
  $("albumCamera").onclick = () => open("camera");
  $("cameraGrid").onclick = () => {
    const on = $("viewfinder").classList.toggle("with-grid");
    $("cameraGrid").setAttribute("aria-pressed",String(on));
  };
  for (const button of $("cameraZoom").children) button.onclick = () => {
    zoom = Number(button.dataset.zoom);
    for (const b of $("cameraZoom").children) b.setAttribute("aria-pressed",String(b===button));
  };

  async function loadAlbum(before) {
    const token = epoch;
    $("albumMore").disabled = true;
    try {
      const data = me.account_id ? await request("/photos","list",{before}) : await guestAlbum(null,null,before);
      if (token !== epoch) return;
      if (!before) recent = data.photos[0];
      for (const photo of data.photos) {
        const button = document.createElement("button"), img = new Image();
        img.alt = placeName(photo.place) + " · " + when(photo.taken_at);
        img.loading = "lazy";
        img.src = source(photo);
        button.append(img);
        button.onclick = () => showPhoto(photo);
        $("albumGrid").append(button);
      }
      albumBefore = data.photos.at(-1)?.seq;
      $("albumMore").hidden = !data.more;
      $("albumHint").textContent = !$("albumGrid").childElementCount ? "아직 사진이 없어요. 첫 장을 찍어 보세요!" :
        picker ? "대화에 첨부할 사진을 골라 주세요." : me.account_id ? "최근 사진" : "게스트 앨범 · 이 브라우저에 저장";
    } catch (err) { if (token === epoch) $("albumHint").textContent = explain(err); }
    finally { if (token === epoch) $("albumMore").disabled = false; }
  }
  function showPhoto(photo) {
    selected = photo;
    open("photo");
    $("albumImage").src = $("albumDownload").href = source(photo);
    $("albumDownload").download = "palm-quad-" + photo.place + "-" + photo.taken_at + ".png";
    $("albumPlace").textContent = placeName(photo.place);
    $("albumWhen").textContent = when(photo.taken_at);
    $("albumShare").textContent = !me.account_id ? "로그인 후 계정 앨범에 복사" :
      picker ? "대화에 첨부하기" : "메시지로 보내기";
  }
  $("albumMore").onclick = () => loadAlbum(albumBefore);
  $("albumShare").onclick = () => {
    const photo = selected;
    if (!me.account_id && photo.image) {
      // Only the selected guest shot is copied. Sending still requires the recipient and Send button.
      $("authDialog").addEventListener("close", async () => {
        const accountId = me.account_id;
        if (!accountId) return;
        const token = epoch;
        try {
          const copied = await request("/photos","save",{image:photo.image,place:photo.place});
          if (me.account_id !== accountId) return;
          recent = copied.photo;
          if (token === epoch && !$("phoneDevice").hidden) showPhoto(copied.photo);
          toast("선택한 사진을 내 계정 앨범에 복사했어요.");
        } catch (err) { toast(explain(err)); }
      },{once:true});
      openAccount();
      return;
    }
    if (picker) return finishPick(photo);
    hide();
    phoneInbox.open("contacts",goHome,photo);
  };

  function dismissNotice() {
    clearTimeout(noticeTimer);
    if (notice.hidePopover && notice.matches(":popover-open")) notice.hidePopover();
    notice.hidden = true;
  }
  function notify() {
    if (!me.account_id || !phoneStatus || !joined || document.hidden) return;
    const {bankLast,bankUnread} = phoneStatus;
    if (!bankUnread || !bankLast || bankLast <= notified) return;
    notified = bankLast;
    const gain=phoneStatus.deposit;
    notice.textContent = (gain?.kind==="focus"?"🍅 뽀모도로 완료":gain?.title||"보상")+" · $"+(gain?.amount||250).toLocaleString()+" 입금" + (bankUnread > 1 ? " · 미확인 " + bankUnread + "건" : "");
    notice.hidden = false;
    notice.showPopover?.();
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(dismissNotice,5200);
  }
  function updateBank() {
    if (!me.account_id || !phoneStatus) return;
    notify();
    if (!board.open && active() && view === "bank" && (bankLast !== phoneStatus.bankLast || bankAmount !== phoneStatus.balance)) loadBank();
  }
  async function loadBank(before) {
    const token = ++bankRequest, page = epoch;
    const owner = me.account_id;
    $("bankOwner").textContent = owner ? account.name + " · @" + account.username : "로그인하고 보상을 모아 보세요";
    $("bankAction").textContent = owner ? "할 일 열기" : "로그인 / 회원가입";
    if (!owner) {
      $("bankBalance").textContent = "$0";
      $("bankEntries").textContent = "로그인하면 거래 내역이 여기에 보여요.";
      return;
    }
    if (before === undefined && bankLast !== phoneStatus?.bankLast && !board.open) dismissNotice();
    $("bankMore").disabled = true;
    try {
      const data = await request("/inbox","bank",{before});
      if (page !== epoch || token !== bankRequest) return;
      $("bankBalance").textContent = money(data.balance);
      if (!before) {
        $("bankEntries").replaceChildren();
        bankLast = data.bankLast;
        bankAmount = data.balance;
      }
      if (!data.history.length && !before) $("bankEntries").textContent = "아직 거래 내역이 없어요.";
      for (const entry of data.history) {
        const line = document.createElement("div"), title = document.createElement("strong");
        const stamp = document.createElement("small"), amount = document.createElement("b");
        title.textContent = entry.title;
        stamp.textContent = when(entry.earned_at);
        amount.textContent = (entry.amount < 0 ? "−" : "+") + money(Math.abs(entry.amount));
        amount.classList.toggle("debit",entry.amount < 0);
        line.append(title,amount,stamp);
        $("bankEntries").append(line);
      }
      const last = data.history.at(-1);
      bankBefore = last && {time:last.earned_at,id:last.id};
      $("bankMore").hidden = !data.more;
      if (!before && bankLast && active()) {
        const through = bankLast;
        await request("/inbox","bankRead",{through});
        if (owner === me.account_id) {
          if (phoneStatus?.bankLast === through) dismissNotice();
          notified = Math.max(notified,through);
          phoneInbox.readBank(through);
        }
      }
    } catch (err) { if (page === epoch) $("bankEntries").textContent = explain(err); }
    finally { if (token === bankRequest) $("bankMore").disabled = false; }
  }
  $("bankMore").onclick = () => loadBank(bankBefore);
  $("bankAction").onclick = () => {
    if (me.account_id) return showBoard();
    $("authDialog").addEventListener("close", () => {
      if (me.account_id && !$("phoneDevice").hidden) open("bank",goHome);
    },{once:true});
    openAccount();
  };
  function reset() {
    hide();
    dismissNotice();
    clearTimeout(cameraTimer);
    recent = bankLast = null;
    notified = 0;
    showRecent();
    $("bankEntries").replaceChildren();
    $("bankBalance").textContent = "$0";
    $("bankOwner").textContent = "";
  }
  board.addEventListener("close", () => { if (view === "bank" && active()) loadBank(); });
  document.addEventListener("palm-account-change",reset);
  document.addEventListener("palm-inbox",updateBank);
  document.addEventListener("visibilitychange",() => { resume(); notify(); });
  $("save").addEventListener("click",() => { if (!me.account_id) recent = null; notify(); });
  async function saveFilm(canvas){
    const image=canvas.toDataURL("image/png"),owner=me.account_id;
    const result=owner?await request("/photos","save",{image,place:"ralph"}):await guestAlbum(image,"ralph");
    if(owner!==me.account_id)return;
    recent=result.photo;showRecent();
    if(view==="album")open("album");
  }
  return { open, hide, resume, pick, saveFilm, saveOval:() => capture(true) };
})();
