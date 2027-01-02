// A calendar belongs to an account, even if two players share a nickname.
function showPlayerCalendar(player) {
  if(player!==me)return salon.portrait(player);
  if (player === me && !account) {
    $("authDialog").addEventListener("close",() => {
      if (account) openCalendar(account.id);
    },{once:true});
    return openAccount();
  }
  if (!player.account_id) return showFriends("",friendKey(player));
  openCalendar(player.account_id);
}

const openCalendar = (() => {
  const dialog = $("calendarDialog"), grid = $("calendarGrid"), status = $("calendarStatus");
  const nudge = $("exerciseNudge"), question = $("exerciseQuestion");
  const labels = {plan:"등록",done:"완료",legacy:"이전 완료",focus:"집중",workout:"운동",reward:"달성",checkin:"퇴근"};
  const weekdays = ["일","월","화","수","목","금","토"];
  const two = n => String(n).padStart(2,"0");
  const dateOf = key => new Date(key + "T12:00:00Z");
  const mine = () => owner && owner === me.account_id;
  let owner, month, selected, days, today, serial = 0, claiming = false, loading = false;
  let later = false, dismissed, lastUpdate = 0;
  function remind() {
    const key = me.account_id + ":" + today;
    try { dismissed = localStorage.getItem("palm.exercise."+me.account_id) === today ? key : dismissed; } catch {}
    nudge.hidden = !joined || !me.account_id || !today || dismissed === key || phoneStatus?.lastWorkout === today;
  }
  function dismiss() {
    nudge.hidden = true;
    dismissed = me.account_id + ":" + today;
    try { localStorage.setItem("palm.exercise."+me.account_id,today); } catch {}
  }
  function renderGrid() {
    const [year,m] = month.split("-").map(Number);
    $("monthLabel").textContent = year + "년 " + m + "월";
    $("calendarPrev").disabled = month === "1900-01";
    $("calendarNext").disabled = month === "9999-12";
    const first = new Date(Date.UTC(year,m-1,1)).getUTCDay();
    const count = new Date(Date.UTC(year,m,0)).getUTCDate();
    const focused = grid.contains(document.activeElement);
    grid.replaceChildren();
    for (let n=1; n<=count; n++) {
      const day = month + "-" + two(n), button = document.createElement("button");
      button.dataset.day = day;
      if (n === 1) button.style.gridColumnStart = String(first+1);
      const weekday = (first+n-1)%7;
      button.dataset.week = weekday;
      if (day === today) button.setAttribute("aria-current","date");
      button.setAttribute("aria-pressed",String(day === selected));
      button.textContent = n;
      const marks = document.createElement("span"), signs = [];
      const types = new Set((days?.[day] || []).map(e => e.type === "legacy" ? "done" : e.type));
      for (const type of ["plan","done","focus","workout","reward","checkin"]) {
        if (!types.has(type)) continue;
        signs.push(labels[type]);
        const dot = document.createElement("span");
        dot.className = type;
        marks.append(dot);
      }
      button.append(marks);
      button.setAttribute("aria-label",m+"월 "+n+"일 "+weekdays[weekday]+"요일 "+signs.join(", "));
      button.onclick = () => {
        selected = day;
        grid.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed","false");
        button.setAttribute("aria-pressed","true");
        if (days) renderDay();
      };
      grid.append(button);
    }
    if (focused) grid.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
  }
  function renderDay() {
    const entries = days[selected] || [], events = $("dayEvents");
    const date = dateOf(selected);
    const prefix = selected === today ? "오늘 · " : "";
    $("dayTitle").textContent = prefix + (date.getUTCMonth()+1)+"월 "+date.getUTCDate()+"일 ("+weekdays[date.getUTCDay()]+")";
    events.replaceChildren();
    const workout = entries.some(e => e.type === "workout");
    question.hidden = !mine() || selected !== today || workout;
    $("exerciseYes").disabled = $("exerciseLater").disabled = claiming;
    $("exerciseLater").hidden = later;
    $("exerciseYes").firstChild.textContent = later ? "운동 기록하기 " : "네, 했어요 ";
    question.querySelector("strong").textContent = later ? "운동 후에 기록해요" : "오늘 운동했나요?";
    status.textContent = "";
    function row(type,title,detail) {
      const li = document.createElement("li"), tag = document.createElement("b");
      tag.className = type === "legacy" ? "done" : type;
      tag.textContent = labels[type];
      const name = document.createElement("span"); name.textContent = title;
      li.append(tag,name);
      if (detail) {
        const value = document.createElement("strong"); value.textContent = detail; li.append(value);
      }
      events.append(li);
    }
    if (workout) row("workout","운동 완료","+$500");
    const focus = new Map();
    for (const entry of entries) {
      if (entry.type === "focus") {
        const total=focus.get(entry.title)||{n:0,minutes:0};
        total.n++;total.minutes+=entry.minutes||25;focus.set(entry.title,total);
      } else if(entry.type==="reward") row(entry.type,entry.title,"+$"+entry.amount.toLocaleString());
      else if (entry.type !== "workout") row(entry.type,entry.title,entry.type === "legacy" ? "등록일 기준" : "");
    }
    for (const [title,total] of focus) row("focus",title,total.minutes+"분 · "+total.n+"회");
    if (!entries.length) status.textContent = selected > today ? "아직 오지 않은 날이에요." : "이날은 기록이 없어요.";
  }
  async function load(background = false) {
    const token = ++serial;
    loading = true;
    if (!background) {
      days = null;
      $("calendarRetry").hidden = question.hidden = true;
      $("dayTitle").textContent = "";
      $("dayEvents").replaceChildren();
      status.textContent = "기록을 불러오는 중…";
      renderGrid();
    }
    try {
      const data = await api("/calendar",{op:"month",owner,month});
      if (token !== serial || !dialog.open) return;
      lastUpdate = Date.now();
      const person = data.person;
      $("calendarTitle").textContent = person.name + "의 달력";
      icon($("calendarFace"),person.kind,person.outfit,person.human);
      if (background && today === data.today && JSON.stringify(days) === JSON.stringify(data.days)) return;
      today = data.today;
      days = data.days;
      $("calendarRetry").hidden = true;
      renderGrid();
      renderDay();
    } catch (error) {
      if (token !== serial || background) return;
      status.textContent = error.status ? error.message : "연결을 확인해 주세요.";
      $("calendarRetry").hidden = false;
    } finally { if (token === serial) loading = false; }
  }
  function navigate(day) {
    month = day.slice(0,7);
    selected = day;
    load();
  }
  function shift(delta) {
    const [year,m] = month.split("-").map(Number);
    const next = new Date(Date.UTC(year,m-1+delta,1)).toISOString().slice(0,7);
    navigate(next === today.slice(0,7) ? today : next+"-01");
  }
  function open(id,day) {
    if (!id) return openAccount();
    keys = {}; message.blur(); log.hidden = true;
    today = phoneStatus?.today || new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Los_Angeles"}).format(Date.now()+studyClockOffset);
    owner = id;
    later = false;
    $("calendarAgenda").textContent=mine()?"내 일정":"친구 일정";
    $("calendarAgenda").onclick=()=>{
      dialog.close();
      if(mine())agendaUI.open("month",selected);
      else sharingUI.show(id,selected);
    };
    $("calendarProfile").hidden = !mine();
    $("calendarTasks").hidden = !mine();
    $("calendarFriend").hidden = !!mine() || !others.some(p=>p.account_id===id);
    $("calendarTitle").textContent = "달력";
    $("calendarFace").getContext("2d").clearRect(0,0,36,36);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    navigate(day||today);
  }
  $("calendarPrev").onclick = () => shift(-1);
  $("calendarNext").onclick = () => shift(1);
  $("calendarToday").onclick = () => navigate(today);
  $("calendarRetry").onclick = () => load();
  $("calendarClose").onclick = () => dialog.close();
  $("calendarProfile").onclick = () => { dialog.close(); editCharacter(); };
  $("calendarTasks").onclick = () => { dialog.close(); if (!board.open) showBoard(); };
  $("calendarFriend").onclick = () => {
    const target = others.find(p => p.account_id === owner);
    if (!target) { status.textContent = "친구가 방을 나갔어요."; return; }
    dialog.close();
    showFriends("",friendKey(target));
  };
  $("boardCalendar").onclick = $("openExercise").onclick = () => open(me.account_id);
  $("laterExercise").onclick = dismiss;
  $("exerciseLater").onclick = () => { dismiss(); later = true; renderDay(); };
  $("exerciseYes").onclick = async () => {
    if (!mine() || claiming || selected !== today || !days) return;
    const id = owner, day = selected;
    // A background refresh that started before the claim must not erase its receipt.
    ++serial; loading = false;
    claiming = true;
    $("exerciseYes").disabled = $("exerciseLater").disabled = true;
    status.textContent = "운동을 기록하는 중…";
    try {
      const result = await api("/calendar",{op:"workout",owner:id,day});
      if (id !== me.account_id) return;
      if(result.credited)await humanUI.train("daily");
      dismiss();
      if (dialog.open && owner === id && days && month === day.slice(0,7)) {
        if (!days[day]?.some(e => e.type === "workout")) (days[day] ??= []).push({type:"workout"});
        renderGrid(); renderDay();
        if (selected === day) status.textContent = result.credited ? "은행에 $500가 입금됐어요!" : "오늘 운동 보상은 이미 받았어요.";
      } else if (result.credited) toast("운동 완료 · $500 입금!");
      await refreshStudy();
    } catch (error) {
      if (dialog.open && id === owner && day === selected)
        status.textContent = error.status ? error.message : "연결을 확인하고 다시 눌러 주세요.";
      refreshStudy();
    } finally {
      claiming = false;
      $("exerciseYes").disabled = $("exerciseLater").disabled = false;
    }
  };
  dialog.addEventListener("close",() => {
    if (!dialog.open) { ++serial; loading = false; }
  });
  document.addEventListener("palm-account-change",() => {
    dialog.close(); nudge.hidden = true; dismissed = null;
  });
  function update() {
    if (!phoneStatus?.today) return;
    const previous = today;
    today = phoneStatus.today;
    remind();
    if (!dialog.open || claiming || document.hidden) return;
    if (previous !== today) {
      later = false;
      if (selected === previous) navigate(today); else load();
    } else if (days && !loading && (!mine() || month === today.slice(0,7)) &&
        (Date.now()-lastUpdate > (mine()?9000:2400) || (mine() && phoneStatus.lastWorkout === today && !days[today]?.some(e=>e.type==="workout")))) load(true);
  }
  document.addEventListener("palm-inbox",update);
  $("save").addEventListener("click",update);
  return open;
})();
