// One shared screen per café. The host reports the actual player clock. Viewers
// follow that clock and never write their local buffering or volume into the room.
const cohoWatchRoom = (() => {
  const setup = $("watchSetup"), dock = $("watchDock"), frame = $("watchFrame");
  const join = $("watchJoin"), status = $("watchStatus"), source = $("watchSource");
  let room = null, command, dismissed, player, api, ready = false, generation = 0;
  let blocked = false, failed = false, started = false, timeout, lastSeek = 0;
  let clockBase = 0, lastReport = 0;
  const now = () => performance.now();
  const target = () => room.position + (room.playing ? Math.max(0, now() + clockBase - room.changed) * room.rate / 1000 : 0);

  function parseLink(raw) {
    let url;
    try {
      raw = raw.trim();
      url = new URL(/^https?:\/\//i.test(raw) ? raw : "https://" + raw);
    } catch { return; }
    if (url.username || url.password || url.port) return;
    const host = url.hostname.replace(/^www\./, "");
    const [,type,key] = url.pathname.split("/");
    let video;
    if (host === "youtu.be") video = type;
    else if (["youtube.com","m.youtube.com","music.youtube.com","youtube-nocookie.com"].includes(host)) {
      if (type === "watch") video = url.searchParams.get("v");
      if (["shorts","embed","live"].includes(type)) video = key;
    }
    if (!video || !/^[A-Za-z0-9_-]{11}$/.test(video)) return;
    const stamp = url.searchParams.get("t") || url.searchParams.get("start") || url.hash.replace(/^#t=/,"");
    const m = stamp.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
    const position = m ? Number(m[1]||0)*3600 + Number(m[2]||0)*60 + Number(m[3]||0) : 0;
    return {video, live:type === "live", position:position <= 31536000 ? position : 0};
  }

  function loadApi() {
    if (window.YT?.Player) return Promise.resolve();
    if (!api) api = new Promise((resolve,reject) => {
      const script = document.createElement("script");
      const cancel = () => {
        clearTimeout(timer);
        script.remove();
        api = null;
        reject(new Error("YouTube API unavailable"));
      };
      const timer = setTimeout(cancel,12000);
      window.onYouTubeIframeAPIReady = () => { clearTimeout(timer); resolve(); };
      script.onerror = cancel;
      script.src = "https://www.youtube.com/iframe_api";
      document.head.append(script);
    });
    return api;
  }

  let club=null;
  function send(next) {
    command = next;
    if (club) return club(next);
    sync();
  }
  function dispose() {
    generation++;
    clearTimeout(timeout); timeout = null;
    ready = blocked = failed = started = false;
    lastSeek = lastReport = 0;
    player?.destroy();
    player = null;
    frame.replaceChildren();
    dock.hidden = join.hidden = source.hidden = true;
  }
  function open() {
    if ((!club && !hasSharedScreen(me.location))) return;
    placeMenu.close();
    keys = {}; message.blur(); log.hidden = true;
    if (room) {
      dismissed = null;
      if (dock.hidden || failed) mount();
      else if (blocked) resume();
      else dock.focus();
      return;
    }
    if (command) return;
    $("watchHint").textContent = "";
    setup.querySelector(".cafe-eyebrow").textContent=club?'공동 스터디룸':currentShop().title;
    setup.showModal();
    $("watchLink").focus();
  }
  $("watchBtn").onclick = $("cohoWatch").onclick = open;
  $("watchCancel").onclick = () => setup.close();
  $("watchLink").oninput = e => {
    $("watchLive").checked = !!parseLink(e.target.value)?.live;
    $("watchHint").textContent = "";
  };
  $("watchForm").onsubmit = ev => {
    ev.preventDefault();
    const link = parseLink($("watchLink").value);
    if (!link) {
      $("watchHint").textContent = "영상이나 라이브 방송의 유튜브 공유 링크를 확인해 주세요.";
      return;
    }
    if (room || command || (!club && !hasSharedScreen(me.location))) return;
    setup.close();
    const live = $("watchLive").checked;
    // Reserve the screen first. Guests wait for the host's first PLAYING event.
    send({op:"start", session:crypto.randomUUID(), video:link.video, live, position:live ? 0 : link.position, playing:false, rate:1});
  };
  // Resize the same iframe, keeping the room clock and playback intact.
  $("watchSize").onclick = () => {
    const large = dock.classList.toggle("expanded");
    $("watchSize").textContent = large ? "축소" : "확대";
    $("watchSize").setAttribute("aria-pressed",String(large));
  };
  $("watchSide").onclick = () => {
    const side = dock.classList.toggle("on-right") ? "왼쪽" : "오른쪽";
    $("watchSide").textContent = side;
    $("watchSide").setAttribute("aria-label","플레이어를 " + side + "으로 옮기기");
  };
  $("watchExit").onclick = () => {
    if (!room) return;
    dismissed = room.session;
    dispose();
    if (room.mine) send({op:"stop",session:room.session});
    else $("watchBtn").textContent = "▶ 다시 보기";
  };

  function notice(text, action) {
    if (status.textContent !== text) status.textContent = text;
    join.hidden = !action;
    if (action) join.textContent = action;
  }
  function unavailable(code) {
    clearTimeout(timeout);
    failed = true;
    const reason = [101,150].includes(code) ? "외부 재생이 제한된 영상이에요." :
      code === 100 ? "삭제되었거나 비공개인 영상이에요." : "유튜브를 불러오지 못했어요.";
    notice(reason,"다시 시도");
    source.hidden = false;
    if (room.mine && room.playing) send({op:"update",session:room.session,playing:false,position:Math.min(target(),31536000),rate:room.rate});
  }
  function askToPlay() {
    if (failed) return;
    blocked = true;
    notice("자동 재생이 멈췄어요.","시청 시작");
  }
  function resume() {
    if (failed) { mount(); return; }
    if (!ready || !room) return;
    if (room.mine && player.getPlayerState() === 1) { player.pauseVideo(); return; }
    blocked = false;
    if (!room.mine && !room.playing) { follow(); return; }
    if (!room.mine) align(true);
    player.playVideo();
    if (!room.mine && player.getPlayerState() === 1) notice("함께 재생 중");
  }
  join.onclick = resume;

  // Seek only for real drift, never on every presence poll. Live broadcasts
  // start on the live edge, then use the host's DVR position if available.
  function align(force = false) {
    const point = target(), drift = Math.abs(player.getCurrentTime() - point);
    if (room.live && (!room.position || !player.getDuration())) return;
    if (drift > (room.playing ? (room.live ? 5 : 1.6) : .45) && (force || now()-lastSeek > 2200)) {
      lastSeek = now();
      player.seekTo(point,true);
    }
  }
  function follow(changed = false) {
    if (!room || room.mine || !ready || failed) return;
    const state = player.getPlayerState();
    if (!room.playing) {
      if (state === 1 || state === 3) player.pauseVideo();
      if (state !== -1 && state !== 3) align(changed);
      notice("공유 화면 일시정지");
      return;
    }
    if (blocked) { notice("지금 장면부터 함께 봐요.","시청 시작"); return; }
    if (state !== 3) {
      align(changed);
      if (player.getPlaybackRate() !== room.rate) player.setPlaybackRate(room.rate);
    }
    if (state !== 1 && state !== 3) {
      player.playVideo();
      armAutoplayCheck();
    }
    notice(room.live ? "LIVE · 함께 시청 중" : "함께 재생 중");
  }
  function report(force = false) {
    if (!ready || !room?.mine || !started || failed || blocked || command?.op === "stop") return;
    const state = player.getPlayerState();
    if (![0,1,2,3].includes(state)) return;
    const position = player.getCurrentTime(), playing = state === 1;
    const rate = player.getPlaybackRate() || 1;
    if (!Number.isFinite(position) || position < 0 || position > 31536000) return;
    const elapsed = now()-lastReport;
    if (!force && (command || elapsed < 850 || (Math.abs(target()-position) < .85 && (!playing || elapsed < 10000)))) return;
    lastReport = now();
    notice(playing ? (room.live ? "LIVE · 공유 중" : "친구들과 함께 재생 중") :
      state === 3 ? "버퍼링 중…" : state === 0 ? "재생 완료" : "공유 화면 일시정지",
      playing ? "일시정지" : state === 3 ? "" : "재생");
    send({op:"update",session:room.session,position,playing,rate});
  }
  function onState(state) {
    if (!ready || failed) return;
    if (state === 1) {
      clearTimeout(timeout); timeout = null;
      blocked = false;
      started = true;
    }
    if (room.mine) {
      // A brief BUFFERING between two seek events is not a user pause.
      if (state !== 3) report(true);
    } else if (state === 2 && room.playing) {
      // A viewer can pause locally without pausing the room.
      blocked = true;
      notice("내 화면만 멈췄어요.","다시 합류");
    } else if (state === 1 || state === 5) follow();
  }
  function armAutoplayCheck() {
    if (timeout || player.getPlayerState() === 1) return;
    timeout = setTimeout(() => {
      timeout = null;
      if (ready && !failed && ![1,3].includes(player.getPlayerState()) && (room.playing || (room.mine && !started))) askToPlay();
    },3500);
  }
  async function mount() {
    dispose();
    const token = generation;
    dock.hidden = false;
    $("watchHost").textContent = (room.mine ? "내가" : room.name + "님이") + " 공유 중";
    $("watchExit").textContent = room.mine ? "공유 종료" : "나만 닫기";
    $("watchBtn").textContent = "▶ 같이 보기";
    source.href = "https://www.youtube.com/watch?v=" + room.video;
    notice("유튜브 연결 중…");
    try {
      await loadApi();
      if (token !== generation) return;
      const node = document.createElement("div");
      frame.append(node);
      const guard = fn => event => { if (token === generation) fn(event); };
      timeout = setTimeout(() => unavailable(),18000);
      player = new YT.Player(node,{
        width:"100%",height:"100%",videoId:room.video,
        playerVars:{origin:location.origin,playsinline:1,rel:0,...(room.live ? {} : {start:Math.floor(target())})},
        events:{
          onReady:guard(() => {
            clearTimeout(timeout); timeout = null;
            ready = true;
            if (room.mine) {
              notice("재생 준비 중…","재생 시작");
              player.playVideo();
              armAutoplayCheck();
            } else follow(true);
          }),
          onStateChange:guard(event => onState(event.data)),
          onPlaybackRateChange:guard(() => report(true)),
          onAutoplayBlocked:guard(askToPlay),
          onError:guard(event => unavailable(event.data))
        }
      });
    } catch { if (token === generation) unavailable(); }
  }
  function receive(next, time, start, sent) {
    if (sent && command === sent) command = undefined;
    if (command?.op === "stop" || command?.op === "start") return;
    if (sent?.op === "start" && !next?.mine) toast(next ? "친구가 먼저 재생했어요. 함께 볼게요." : "공유를 시작하지 못했어요.");
    const previous = room;
    room = next;
    clockBase = time - (start + now()) / 2;
    if (!next) {
      if (previous) {
        dispose();
        $("watchBtn").textContent = "▶ 같이 보기";
        if (!previous.mine && dismissed !== previous.session) toast("같이 보기가 끝났어요.");
      }
      return;
    }
    if (dismissed === next.session) return;
    if (previous?.session !== next.session || previous.mine !== next.mine) {
      setup.close();
      mount();
    } else if (!next.mine) follow(previous.changed !== next.changed);
  }
  setInterval(() => report(),500);
  document.addEventListener("visibilitychange",() => { if (!document.hidden) follow(true); });
  function leave() {
    command = undefined;
    dismissed = room = null;
    setup.close();
    dispose();
    $("watchBtn").textContent = "▶ 같이 보기";
  }
  window.addEventListener("pagehide",leave);
  return {
    open, pending:()=>club?undefined:command,
    receive(...args){if(!club)receive(...args);},
    leave(){if(!club)leave();},
    enterClub(fn){leave();club=fn;$('mateRoom').append(dock);},
    clubState(...args){if(club)receive(...args);},
    exitClub(){leave();club=null;document.body.append(dock);}
  };
})();
