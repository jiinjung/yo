// Game updates and private conversations. Nothing from a DM is sent through public chat.
const phoneInbox = (() => {
  const screen = $("inboxScreen"), scroll = $("dmScroll"), input = $("dmText");
  const guestKey = "palm.update.read";
  const drafts = new Map();
  const time = new Intl.DateTimeFormat("ko-KR", { hour: "numeric", minute: "2-digit" });
  const day = new Intl.DateTimeFormat("ko-KR", { year: "numeric", month: "long", day: "numeric" });
  let view = "", goHome, epoch = 0, version = 0, read = 0, unread = 0, lastId = 0;
  let contacts = [], peer, messages = [], more = false, acked = 0, loading = false, sending = false;
  let attachment, pendingShare, bankUnread = 0, bankRead = 0;
  let retry, errorTimer, directorySize, queuedRefresh = false;
  const visible = () => !screen.hidden && !$("phoneDevice").hidden && !document.hidden;
  const post = (op, extra = {}) => api("/inbox", { op, owner: me.account_id, ...extra });
  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function status(message = "") {
    clearTimeout(errorTimer);
    $("inboxStatus").textContent = message;
    $("inboxStatus").hidden = !message;
    if (message) errorTimer = setTimeout(() => $("inboxStatus").hidden = true, 4500);
  }
  function report(error, token) {
    if (token !== epoch) return;
    if (error.status === 401 || error.status === 409) refreshStudy();
    status(error.status ? error.message : "연결이 끊겼어요. 잠시 후 다시 시도해 주세요.");
  }
  function badge(id, count, title) {
    const el = $(id);
    el.hidden = count === 0;
    el.textContent = count > 99 ? "99+" : String(count);
    el.closest("button").setAttribute("aria-label", title + (count ? " · 새 소식 " + count + "개" : ""));
  }
  function badges() {
    const updated = Number(version > read);
    badge("mailBadge", updated, "이메일");
    badge("dmBadge", unread, "메시지");
    badge("bankBadge", bankUnread, "은행");
    badge("miniBadge", unread + updated + bankUnread, "휴대폰 열기");
  }
  function receive() {
    if (!phoneStatus) return;
    const next = phoneStatus;
    const changed = next.lastId !== lastId || next.unread !== unread ||
      (view === "contacts" && next.directorySize !== directorySize);
    directorySize = next.directorySize;
    const newMail = next.release > version;
    version = next.release;
    if (me.account_id) read = Math.max(read, next.mailRead || 0);
    else {
      try { read = Number(localStorage.getItem(guestKey)) || 0; } catch {}
    }
    unread = next.unread || 0;
    bankUnread = next.bankLast > bankRead ? next.bankUnread : 0;
    lastId = next.lastId || 0;
    badges();
    if (visible() && ((changed && (view === "thread" || view === "contacts")) || (newMail && view === "mail"))) refresh();
  }
  function resetAccount() {
    bankUnread = bankRead = read = unread = lastId = 0;
    drafts.clear();
    if ($("messagePhoto").open) $("messagePhoto").close();
    hide();
    try { if (!me.account_id) read = Number(localStorage.getItem(guestKey)) || 0; } catch {}
    badges();
  }
  function switchView(next) {
    epoch++;
    queuedRefresh = loading = sending = false;
    status();
    view = next;
    screen.hidden = !next;
    $("mailView").hidden = next !== "mail";
    $("dmLogin").hidden = next !== "login";
    $("dmContacts").hidden = next !== "contacts";
    $("dmThread").hidden = next !== "thread";
    $("chatAvatar").hidden = next !== "thread";
    $("inboxTitle").textContent = next === "thread" ? peer.name : next === "mail" ? "이메일" : "메시지";
    $("inboxSubtitle").textContent = next === "thread" ? "@" + peer.username : next === "contacts" && pendingShare ? "사진을 보낼 친구 선택" : "";
    if (next) $("inboxBack").focus({preventScroll:true});
    fitKeyboard();
  }
  function setPhoto(photo) {
    attachment = photo;
    $("dmAttached").hidden = !photo;
    if (photo) $("dmAttachment").src = photoURL(photo.id);
    else $("dmAttachment").removeAttribute("src");
    $("dmSend").disabled = sending || (!attachment && !input.value.trim());
  }
  function photoURL(id) { return studyAPI + "/photos/" + encodeURIComponent(id); }
  function clearThread() {
    setPhoto(null);
    peer = retry = null;
    messages = [];
    input.value = "";
    input.readOnly = false;
    $("dmSend").disabled = true;
    $("dmBubbles").replaceChildren();
    $("chatAvatar").getContext("2d").clearRect(0,0,36,36);
  }
  function hide() {
    clearThread();
    pendingShare = null;
    contacts = [];
    $("dmPeople").replaceChildren();
    $("dmSearch").value = "";
    switchView("");
  }
  function open(next, home, share = null) {
    pendingShare = share;
    goHome = home;
    $("phoneHome").hidden = $("hingeScreen").hidden = true;
    switchView(next === "contacts" && !me.account_id ? "login" : next);
    refresh();
  }
  function resume() {
    $("inboxBack").focus({preventScroll:true});
    refresh();
  }
  function refresh() {
    if (!visible()) return;
    if (loading) { queuedRefresh = true; return; }
    if (view === "mail") showMail();
    else if (view === "contacts") loadContacts();
    else if (view === "thread") loadThread();
  }

  function loaded(token) {
    if (token !== epoch) return;
    loading = false;
    if (queuedRefresh) {
      queuedRefresh = false;
      refresh();
    }
  }
  function renderLetter(releases, letter) {
    $("mailVersion").textContent = "업데이트 " + letter.id;
    $("mailSubject").textContent = letter.title;
    $("mailText").replaceChildren(...letter.lines.map(line => element("p", line)));
    $("mailArchive").replaceChildren(...releases.filter(item => item !== letter).map(item => {
      const row = element("button");
      row.append(element("span",item.id),element("strong",item.title),element("span","›"));
      row.onclick = () => renderLetter(releases, item);
      return row;
    }));
    $("mailView").scrollTop = 0;
  }
  async function showMail() {
    const token = epoch;
    if (loading) return;
    loading = true;
    $("mailSky").getContext("2d").drawImage(makeCampusBackground("oval"), 240, 106, 520, 146, 0, 0, 260, 73);
    try {
      const { releases } = await api("/inbox");
      if (token !== epoch || !visible()) return;
      const letter = releases[0];
      renderLetter(releases, letter);
      version = Math.max(version, letter.id);
      if (read >= letter.id) return;
      if (me.account_id) await post("mail", { release: letter.id });
      else localStorage.setItem(guestKey, String(letter.id));
      if (token !== epoch) return;
      read = letter.id;
      badges();
    } catch (err) { report(err, token); }
    finally { loaded(token); }
  }

  function renderPeople() {
    const q = $("dmSearch").value.trim().toLowerCase().replace(/^@/, "");
    const matches = contacts.filter(p => p.username.includes(q) || p.name.toLowerCase().includes(q));
    const list = $("dmPeople");
    list.replaceChildren();
    if (!matches.length) {
      list.append(element("p", q ? "일치하는 계정이 없어요." : "아직 등록된 친구가 없어요.", "inbox-empty"));
      return;
    }
    for (const p of matches) {
      const button = element("button", undefined, "dm-person");
      const avatar = element("canvas");
      avatar.width = avatar.height = 36;
      icon(avatar, p.kind, p.outfit,p.human);
      const info = element("span", undefined, "dm-person-info");
      info.append(element("strong",p.name), element("small","@" + p.username));
      if (p.preview) info.append(element("span",(p.mine ? "나 · " : "") + p.preview,"dm-preview"));
      button.append(avatar,info);
      if (p.unread) button.append(element("b",p.unread > 99 ? "99+" : p.unread,"dm-count"));
      else button.append(element("span","›","dm-arrow"));
      button.onclick = () => select(p);
      list.append(button);
    }
  }
  async function loadContacts() {
    const token = epoch;
    if (loading) return;
    loading = true;
    if (!contacts.length) $("dmPeople").replaceChildren(element("p","친구를 찾고 있어요…","inbox-empty"));
    try {
      const result = await post("contacts");
      if (token !== epoch) return;
      contacts = result.contacts;
      unread = contacts.reduce((n,p) => n + p.unread, 0);
      badges();
      renderPeople();
    } catch (err) {
      if (token === epoch && !contacts.length) $("dmPeople").replaceChildren(element("p","목록을 다시 열어 주세요.","inbox-empty"));
      report(err,token);
    } finally { loaded(token); }
  }
  function select(person) {
    peer = person;
    switchView("thread");
    icon($("chatAvatar"), peer.kind, peer.outfit,peer.human);
    input.value = drafts.get(peer.id) || "";
    setPhoto(pendingShare);
    pendingShare = null;
    $("dmOlder").hidden = true;
    acked = 0;
    loadThread();
  }
  const atEnd = () => scroll.scrollHeight - scroll.clientHeight - scroll.scrollTop < 40;
  function renderMessages(older, jump) {
    const height = scroll.scrollHeight;
    const list = $("dmBubbles");
    list.replaceChildren();
    if (!messages.length) list.append(element("p", peer.name + "님에게 첫 메시지를 보내 보세요.", "inbox-empty"));
    let date;
    for (const message of messages) {
      const label = day.format(message.sent_at);
      if (label !== date) list.append(element("div",label,"dm-day"));
      date = label;
      const row = element("div",undefined,"dm-line" + (message.mine ? " mine" : ""));
      const bubble = element("span", undefined,"dm-bubble");
      if (message.photo_id) {
        const button = element("button",undefined,"dm-photo"), img = element("img");
        img.alt = "사진 크게 보기";
        img.loading = "lazy";
        img.src = photoURL(message.photo_id);
        button.append(img);
        button.onclick = () => {
          $("messageImage").src = img.src;
          $("messagePhoto").showModal();
        };
        bubble.append(button);
      }
      if (!message.photo_id || message.body !== "사진") bubble.append(document.createTextNode(message.body));
      row.append(bubble, element("time",time.format(message.sent_at)));
      list.append(row);
    }
    $("dmOlder").hidden = !more;
    if (jump) scroll.scrollTop = scroll.scrollHeight;
    else if (older) scroll.scrollTop += scroll.scrollHeight - height;
    markRead();
  }
  async function markRead() {
    const through = messages.findLast(m => !m.mine)?.id;
    if (view !== "thread" || !through || through <= acked || !visible() || !atEnd() || document.querySelector("dialog[open]")) return;
    const token = epoch;
    const old = acked;
    acked = through;
    try {
      await post("read",{peer:peer.id, through});
      if (token !== epoch) return;
      unread = Math.max(0, unread - peer.unread);
      peer.unread = 0;
      badges();
      refreshStudy();
    } catch (err) {
      if (token === epoch && acked === through) acked = old;
      report(err,token);
    }
  }
  async function loadThread(older = false, sent = false) {
    const token = epoch;
    if (loading) { if (sent) queuedRefresh = true; return; }
    loading = true;
    const id = peer.id;
    try {
      const result = await post("thread",{peer:id, before:older ? messages[0]?.id : undefined});
      if (token !== epoch) return;
      const jump = !older && (sent || !messages.length || atEnd());
      const page = result.messages;
      if (older) {
        messages = [...page, ...messages];
        more = result.more;
      } else if (messages.length && page.some(m => m.id === messages.at(-1).id)) {
        messages.push(...page.filter(m => m.id > messages.at(-1).id));
      } else if (!messages.length || (page.at(-1)?.id || 0) > messages.at(-1).id) {
        messages = page;
        more = result.more;
      }
      renderMessages(older,jump);
    } catch (err) { report(err, token); }
    finally { loaded(token); }
  }
  async function send() {
    const text = input.value.trim();
    if ((!text && !attachment) || sending || view !== "thread" || !me.account_id) return;
    const token = epoch, id = peer.id;
    if (retry?.body !== text || retry.photoId !== attachment?.id)
      retry = {clientId:crypto.randomUUID(),body:text,photoId:attachment?.id};
    sending = input.readOnly = $("dmSend").disabled = true;
    status();
    try {
      await post("send",{peer:id,...retry});
      if (drafts.get(id)?.trim() === text) drafts.delete(id);
      if (token !== epoch) return;
      retry = null;
      input.value = "";
      setPhoto(null);
      await loadThread(false,true);
    } catch (err) { report(err,token); }
    finally {
      if (token === epoch) {
        sending = input.readOnly = false;
        $("dmSend").disabled = !attachment && !input.value.trim();
        if (visible()) input.focus({preventScroll:true});
      }
    }
  }

  // Mobile keyboards often resize only the visual viewport, leaving fixed controls behind them.
  function fitKeyboard() {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const panel = $("palmPhone");
    const compact = (view === "thread" || view === "contacts") && innerHeight - viewport.height > 90;
    panel.style.top = compact ? (viewport.offsetTop + viewport.height / 2) + "px" : "";
    $("phoneDevice").style.maxHeight = compact ? Math.max(170,viewport.height - 16) + "px" : "";
  }
  window.visualViewport?.addEventListener("resize",fitKeyboard);
  window.visualViewport?.addEventListener("scroll",fitKeyboard);
  $("inboxBack").onclick = () => {
    if (view !== "thread") return goHome();
    clearThread();
    switchView("contacts");
    loadContacts();
  };
  $("dmLoginButton").onclick = () => {
    $("authDialog").addEventListener("close", () => {
      if (me.account_id && !$("phoneDevice").hidden) open("contacts",goHome);
    }, {once:true});
    openAccount();
  };
  $("dmSearch").oninput = renderPeople;
  $("dmOlder").onclick = () => loadThread(true);
  scroll.onscroll = markRead;
  input.oninput = () => {
    if (!peer) return;
    drafts.set(peer.id,input.value);
    $("dmSend").disabled = sending || (!attachment && !input.value.trim());
  };
  input.onkeydown = ev => {
    if (ev.key === "Enter" && !ev.isComposing && ev.keyCode !== 229) {
      ev.preventDefault(); send();
    }
  };
  $("dmAttach").onclick = () => {
    if (sending) return;
    const token = epoch;
    screen.hidden = true;
    phoneExtras.pick(photo => {
      if (token !== epoch) return;
      screen.hidden = false;
      if (photo) setPhoto(photo);
      resume();
    });
  };
  $("dmDetach").onclick = () => { if (!sending) setPhoto(null); };
  $("closeMessagePhoto").onclick = () => $("messagePhoto").close();
  $("messagePhoto").onclose = () => $("messageImage").removeAttribute("src");
  $("dmSend").onclick = send;
  document.addEventListener("palm-account-change",resetAccount);
  document.addEventListener("palm-inbox",receive);
  document.addEventListener("visibilitychange",refresh);
  document.addEventListener("close",markRead,true);
  receive();
  function readBank(through) {
    bankRead = Math.max(bankRead,through);
    if ((phoneStatus?.bankLast || 0) <= bankRead) bankUnread = 0;
    badges();
  }
  return { open, resume, hide, readBank };
})();
