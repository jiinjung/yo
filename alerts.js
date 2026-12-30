// Room snapshots contain public activity. Only the signed-in inbox supplies DM alerts.
(() => {
  const panel = $("alertSettings"), tray = $("socialNotices"), volume = $("alertVolume");
  const switches = [...panel.querySelectorAll("[data-alert]")];
  const settingsKey = "palm.alerts.v1";
  const prefs = {volume:35, join:true, dm:true, chat:true, timer:true};
  const bots = new Set(CAMPUS_VISITORS.map(p => p.uid));
  const cards = new Map();
  let context, previousRoom, lastRoomTime, lastIncoming;
  const tones = {join:[392,523.25], dm:[493.88,659.25], chat:[440], timer:[523.25,783.99]};
  const cooldown = {join:2500, dm:1800, chat:4500, timer:1000};
  const lastTone = {join:-Infinity, dm:-Infinity, chat:-Infinity, timer:-Infinity};

  // A user gesture unlocks a separate, quiet audio channel even when music is off.
  function unlock() {
    if (!prefs.volume || !joined || context?.state === "running") return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      context ??= new Audio();
      context.resume().catch(() => {});
    } catch { /* Text banners remain available without Web Audio. */ }
  }
  $("save").addEventListener("click",unlock);
  document.addEventListener("pointerdown",unlock,{passive:true});
  document.addEventListener("keydown",unlock);
  function chime(type, preview = false) {
    if (!prefs.volume || !context || context.state !== "running") return;
    const now = performance.now();
    if (!preview && (now-lastTone[type] < cooldown[type] || (type!=='timer' && now-Math.max(...Object.values(lastTone)) < 650))) return;
    if (!preview) lastTone[type] = now;
    // Smooth attack and release, with the public-chat note shorter and quieter.
    const start = context.currentTime + .012;
    const peak = (type === "timer" ? .068 : type === "chat" ? .052 : .084) * prefs.volume / 100;
    const length = type === "timer" ? 1.12 : type === "chat" ? .32 : .57;
    tones[type].forEach((frequency,i) => {
      const at = start + i*(type==='timer' ? .22 : .135), wave = context.createOscillator(), envelope = context.createGain();
      wave.type = "sine";
      wave.frequency.value = frequency;
      envelope.gain.setValueAtTime(0,at);
      envelope.gain.linearRampToValueAtTime(peak*(i ? .73 : 1),at+(type==='timer' ? .055 : .036));
      envelope.gain.exponentialRampToValueAtTime(.0001,at+length);
      envelope.gain.linearRampToValueAtTime(0,at+length+.03);
      wave.connect(envelope).connect(context.destination);
      wave.start(at);
      wave.stop(at+length+.04);
    });
  }
  // Do not let a simultaneous chat notification swallow a completed timer.
  // Only a tab that has an unlocked audio context should claim this sound.
  document.addEventListener("palm-timer-ended",({detail:{owner,stamp}})=>{
    const key="palm.timerSound."+owner;
    function play(){
      if(account?.id!==owner||!prefs.timer||!prefs.volume||context?.state!=="running")return;
      try{
        if(localStorage.getItem(key)===stamp)return;
        localStorage.setItem(key,stamp);
      }catch{}
      chime("timer");
    }
    if(navigator.locks)navigator.locks.request(key,play).catch(play);
    else play();
  });
  function remove(type) {
    const card = cards.get(type);
    if (!card) return;
    clearTimeout(card.timer);
    card.node.remove();
    cards.delete(type);
    if (!cards.size) {
      if (tray.hidePopover && tray.matches(":popover-open")) tray.hidePopover();
      tray.hidden = true;
    }
  }
  function display() {
    if (document.hidden || !cards.size) return;
    tray.hidden = false;
    if (tray.showPopover && !tray.matches(":popover-open")) tray.showPopover();
    for (const [type,card] of cards) {
      if (card.timer) continue;
      card.timer = setTimeout(() => remove(type),type === "dm" ? 4800 : 3500);
    }
  }
  document.addEventListener('palm-agenda-alert',()=>{if(prefs.timer)chime('timer');});
  function notify(type, player, heading, text) {
    if (!joined || !active || !prefs[type]) return;
    const old = cards.get(type);
    if (old) clearTimeout(old.timer);
    const node = document.createElement("div"), avatar = document.createElement("canvas");
    const title = document.createElement("strong"), line = document.createElement("span");
    avatar.width = avatar.height = 36;
    avatar.setAttribute("aria-hidden","true");
    icon(avatar,player.kind,player.outfit,player.human);
    node.className = "social-card " + type;
    title.textContent = heading;
    line.textContent = text;
    node.append(avatar,title,line);
    if (old) old.node.replaceWith(node);
    else tray.append(node);
    cards.set(type,{node});
    display();
    chime(type);
  }

  function room({detail:{players,messages,time,seenChat}}) {
    const self = players.find(p => p.self);
    const own = p => p.self || (p.account_id && p.account_id === self?.account_id);
    const peers = players.filter(p => !own(p) && !bots.has(p.uid));
    const placeKey=p=>p.studio_id||locationOf(p);
    const places = new Map(peers.map(p => [p.uid,placeKey(p)]));
    const accounts = new Set(peers.map(p => p.account_id).filter(Boolean));
    // The initial snapshot and a long reconnect are a baseline, not a set of arrivals.
    if (previousRoom && time-lastRoomTime < 20000) {
      const arrivals = peers.filter(p => {
        if (p.away || ((me.studio_id || p.studio_id) && !sameScene(p))) return false;
        const before = previousRoom.places.get(p.uid);
        if (!before) return !p.account_id || !previousRoom.accounts.has(p.account_id);
        return before !== places.get(p.uid) && places.get(p.uid) === placeKey(me);
      });
      if (arrivals.length) {
        const p = arrivals[0], place = p.studio_id ? studioUI.name(p) : campusPlaces[places.get(p.uid)].name;
        const label = arrivals.length > 1 ? p.name + "님 외 " + (arrivals.length-1) + "명" : p.name + "님";
        notify("join",p,"친구 입장 · " + place,label + "이 들어왔어요");
      }
      const fresh = messages.filter(m => m.id > seenChat && time-m.t < 15000 &&
        !bots.has(m.uid) && m.uid !== me.id.slice(0,10) && !players.some(p => p.uid === m.uid && own(p)));
      if (fresh.length) {
        const msg = fresh.at(-1);
        notify("chat",players.find(p=>p.uid===msg.uid)||msg,(me.studio_id?"방 채팅 · ":"공개 채팅 · ") + msg.name,msg.msg);
      }
    }
    previousRoom = {places,accounts};
    lastRoomTime = time;
  }
  function inbox() {
    if (!me.account_id || !phoneStatus) return;
    const incoming = phoneStatus.received;
    const next = incoming?.id || 0;
    if (lastIncoming !== undefined && next > lastIncoming && !incoming.seen) {
      notify("dm",incoming,"개인 메시지",incoming.name + "님이 메시지를 보냈어요");
    }
    lastIncoming = Math.max(lastIncoming || 0,next);
  }
  document.addEventListener("palm-inbox",inbox);
  document.addEventListener("palm-account-change",() => {
    lastIncoming = undefined;
    for (const type of cards.keys()) remove(type);
  });
  document.addEventListener("visibilitychange",display);
  inbox();

  function showPrefs() {
    volume.value = prefs.volume;
    $("volumeText").textContent = prefs.volume ? prefs.volume + "%" : "무음";
    $("testAlert").disabled = !prefs.volume;
    for (const box of switches) {
      box.checked = prefs[box.dataset.alert];
      if (!box.checked) remove(box.dataset.alert);
    }
    const quiet = !prefs.volume || switches.every(box => !box.checked);
    $("alertBtn").classList.toggle("quiet",quiet);
    $("alertBtn").title = quiet ? "알림 설정 · 무음" : "알림 설정";
    $("alertBtn").setAttribute("aria-label",$("alertBtn").title);
  }
  function readPrefs() {
    try {
      const saved = JSON.parse(localStorage.getItem(settingsKey));
      if (Number.isInteger(saved?.volume)) prefs.volume = Math.max(0,Math.min(100,saved.volume));
      for (const key of Object.keys(tones)) if (typeof saved?.[key] === "boolean") prefs[key] = saved[key];
    } catch {}
    showPrefs();
  }
  function updatePrefs() {
    prefs.volume = Number(volume.value);
    for (const box of switches) prefs[box.dataset.alert] = box.checked;
    showPrefs();
    try { localStorage.setItem(settingsKey,JSON.stringify(prefs)); } catch {}
    unlock();
  }
  readPrefs();
  window.addEventListener("storage",e => { if (e.key === settingsKey) readPrefs(); });
  $("alertBtn").onclick = () => {
    keys = {}; log.hidden = true; message.blur();
    panel.showModal();
  };
  $("closeAlerts").onclick = $("alertsDone").onclick = () => panel.close();
  for (const box of switches) box.onchange = updatePrefs;
  volume.oninput = updatePrefs;
  $("testAlert").onclick = async () => {
    unlock();
    try { await context?.resume(); } catch {}
    if (context?.state === "running") chime(prefs.timer?"timer":"dm",true);
    else $("alertHelp").textContent = "소리를 재생할 수 없어요. 브라우저의 소리 설정을 확인해 주세요.";
  };
  document.addEventListener("palm-room",room);
})();
