// 계정별 공유 할 일과 서버 시각을 기준으로 하는 25분 뽀모도로.
const studyAPI = new URL(ENDPOINT, location.href).origin;
let account = null, studyTasks = [], studyMembers = [], studyClockOffset = 0;
let studySignature = '', studyBusy = false, studyReadBusy = false, studyRevision = 0, authMode = 'login';
const api = async (path, data) => {
  const response = await fetch(studyAPI + path, {
    method: data === undefined ? 'GET' : 'POST', credentials: 'include',
    headers: data === undefined ? {} : { 'Content-Type': 'application/json' },
    ...(data === undefined ? {} : { body: JSON.stringify(data) }), signal: AbortSignal.timeout(20000),
  });
  let result;
  try { result = await response.json(); } catch { throw new Error('서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.'); }
  if (!response.ok) throw Object.assign(new Error(result.error || '저장하지 못했어요.'), { status: response.status });
  return result;
};
function setAccount(value, restoreProfile = false) {
  const changed = account?.id !== value?.id;
  account = value;
  me.account_id = account?.id || null;
  $('accountBtn').textContent = account ? account.name + ' · 계정' : '로그인';
  $('editAccount').textContent = account ? account.username + ' · 계정' : '로그인 / 회원가입';
  $('boardAccount').textContent = account ? account.name + '의 할 일 · 모두에게 공유 중' : '로그인하면 내 할 일을 저장하고 뽀모도로를 시작할 수 있어요.';
  $('boardLogin').hidden = !!account;
  $('boardCalendar').hidden = !account;
  profile.title = account ? '내 달력 · 연필을 누르면 캐릭터 변경' : '캐릭터 변경';
  postTask.disabled = !account || studyBusy;
  taskInput.disabled = !account;
  if (!changed && account && JSON.stringify(me.outfit) !== JSON.stringify(account.outfit)) {
    me.outfit = account.outfit;
    profileView();
  }
  if (changed || restoreProfile) {
    if ($("fitting").open) $("fitting").close();
    me.outfit = account ? account.outfit || {} : guestOutfit();
    if (account) {
      me.name = account.name; me.kind = account.kind; pick = me.kind;
      nick.value = me.name; highlight();
      try { localStorage.palm = JSON.stringify({ name: me.name, kind: me.kind }); } catch {}
    }
    profileView();
  }
  if (changed) {
    document.dispatchEvent(new Event('palm-account-change'));
    studySignature = ''; sync();
  }
}
let phoneStatus;
function receiveStudy(data) {
  studyClockOffset = data.t - Date.now();
  setAccount(data.account);
  phoneStatus = data.inbox;
  phoneStatus.today = data.today;
  phoneStatus.owned = data.owned || [];
  document.dispatchEvent(new Event("palm-inbox"));
  studyTasks = data.tasks; studyMembers = data.members;
  renderStudy(); tickStudy();
}
async function refreshStudy() {
  if (studyReadBusy || studyBusy) return;
  studyReadBusy = true;
  const revision = studyRevision;
  try {
    const data = await api('/study');
    if (revision === studyRevision) {
      receiveStudy(data);
      if (taskStatus.dataset.network) { taskStatus.textContent = ''; delete taskStatus.dataset.network; }
    }
  } catch (error) {
    if (board.open) { taskStatus.textContent = '연결을 확인하고 있어요. 다시 연결되면 목록을 갱신할게요.'; taskStatus.dataset.network = '1'; }
  } finally { studyReadBusy = false; }
}
function showBoard() {
  keys = {}; log.hidden = true;
  board.showModal();
  if (account) taskInput.focus(); else $('boardLogin').focus();
  refreshStudy();
}
taskBtn.onclick = showBoard;
function openAccount() {
  keys = {};
  $('accountDetails').hidden = !account;
  $('authForm').hidden = !!account;
  $('authSwitch').hidden = !!account;
  $('authStatus').textContent = '';
  if (account) { $('authTitle').textContent = '내 계정'; $('accountName').textContent = account.name + ' · @' + account.username; }
  else updateAuthMode();
  $('authDialog').showModal();
  if (!account) $('loginId').focus();
}
$('accountBtn').onclick = $('editAccount').onclick = $('boardLogin').onclick = openAccount;
$('closeAuth').onclick = () => $('authDialog').close();
function updateAuthMode() {
  const signup = authMode === 'signup';
  $('authTitle').textContent = signup ? '같이 시작해요' : '다시 만나서 반가워요';
  $('authSubmit').textContent = signup ? '회원가입' : '로그인';
  $('authSwitch').textContent = signup ? '이미 계정이 있어요 · 로그인' : '처음 왔어요 · 회원가입';
  $('passwordConfirmLabel').hidden = !signup;
  $('passwordConfirm').required = signup;
  $('loginPassword').autocomplete = signup ? 'new-password' : 'current-password';
  $('authHint').textContent = signup ? '이메일 없이 가입해요. 아이디는 영문·숫자·밑줄 3~24자, 비밀번호는 10~128자예요.' : '만들어 둔 아이디와 비밀번호를 입력해 주세요.';
  $('authStatus').textContent = '';
}
$('authSwitch').onclick = () => { authMode = authMode === 'login' ? 'signup' : 'login'; updateAuthMode(); };
$('authForm').onsubmit = async event => {
  event.preventDefault();
  const password = $('loginPassword').value;
  if (authMode === 'signup' && password !== $('passwordConfirm').value) { $('authStatus').textContent = '비밀번호가 서로 달라요.'; return; }
  $('authSubmit').disabled = $('authSwitch').disabled = true;
  $('authStatus').textContent = authMode === 'signup' ? '계정을 만들고 있어요…' : '로그인 중…';
  ++studyRevision;
  try {
    const data = await api('/auth/' + authMode, { username: $('loginId').value, password, name: nick.value.trim() || me.name, kind: pick });
    setAccount(data.account, true);
    $('loginPassword').value = $('passwordConfirm').value = '';
    $('authDialog').close();
    toast(data.account.name + '님, 반가워요!');
    await refreshStudy();
  } catch (error) { $('authStatus').textContent = error.message; }
  finally { $('authSubmit').disabled = $('authSwitch').disabled = false; }
};
$('logoutAccount').onclick = async () => {
  $('logoutAccount').disabled = true; ++studyRevision;
  try {
    await api('/auth/logout', {}); setAccount(null); $('authDialog').close();
    await refreshStudy(); toast('로그아웃했어요. 저장한 할 일은 계정에 남아 있어요.');
  } catch (error) { $('authStatus').textContent = error.message; }
  finally { $('logoutAccount').disabled = false; }
};
async function saveAccountProfile() {
  if (!account) return;
  ++studyRevision;
  try { const data = await api('/auth/profile', { name: me.name, kind: me.kind }); setAccount(data.account); await refreshStudy(); }
  catch (error) { toast('계정 프로필을 저장하지 못했어요. ' + error.message); }
}
async function sendTask(op, id, body) {
  if (!account) return openAccount();
  if (studyBusy) return;
  studyBusy = true; ++studyRevision;
  postTask.disabled = true; taskInput.readOnly = true;
  taskStatus.textContent = '저장 중…'; delete taskStatus.dataset.network;
  for (const button of taskList.querySelectorAll('button')) button.disabled = true;
  try {
    const data = await api('/study', { op, id, body });
    receiveStudy(data);
    if (op === 'add') taskInput.value = '';
    taskStatus.textContent = op === 'start' ? '🍅 집중 시작! 친구들에게도 타이머가 보여요.' : '';
  } catch (error) {
    taskStatus.textContent = error.message;
    if (error.status === 401) setAccount(null);
  } finally {
    studyBusy = false; postTask.disabled = !account; taskInput.readOnly = false;
    studySignature = ''; renderStudy();
  }
}
postTask.onclick = () => {
  const body = taskInput.value.trim();
  if (body) sendTask('add', crypto.randomUUID(), body); else taskInput.focus();
};
taskInput.onkeydown = event => { if (event.key === 'Enter' && !event.isComposing) postTask.click(); };
function timeLeft(task) {
  return task.timer_state === 'running' ? Math.max(0, task.ends_at - (Date.now() + studyClockOffset)) : task.remaining_ms;
}
function clockText(ms) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
}
function focusFor(person) {
  const accountId = person === me ? account?.id : person.account_id;
  return accountId ? studyTasks.find(task => task.account_id === accountId && task.timer_state === 'running' && timeLeft(task) > 0) : null;
}
function focusLabel(person) {
  const task = focusFor(person);
  return task ? '🍅 ' + clockText(timeLeft(task)) + ' · ' + task.body : '';
}
function renderStudy() {
  const signature = JSON.stringify([account?.id, studyTasks, studyMembers]);
  if (signature === studySignature) return;
  studySignature = signature;
  taskList.replaceChildren();
  const groups = new Map(studyMembers.map(member => [member.id, { ...member, tasks: [] }]));
  for (const task of studyTasks) {
    const key = task.account_id || 'legacy:' + task.name;
    if (!groups.has(key)) groups.set(key, { id: key, name: task.name, username: task.username, kind: task.kind, legacy: !task.account_id, tasks: [] });
    groups.get(key).tasks.push(task);
  }
  const sorted = [...groups.values()].sort((a, b) => Number(b.id === account?.id) - Number(a.id === account?.id));
  if (!sorted.length) taskList.textContent = '아직 할 일이 없어요. 오늘의 첫 할 일을 적어 볼까요?';
  for (const group of sorted) {
    const section = document.createElement('section'); section.className = 'study-person'; section.dataset.account = group.id;
    const heading = document.createElement('div'); heading.className = 'study-person-heading';
    const avatar = document.createElement('canvas'); avatar.width = avatar.height = 36; icon(avatar, group.kind, group.outfit);
    const title = document.createElement('h3'); title.textContent = group.name + '의 할 일' + (group.id === account?.id ? ' · 나' : '');
    const detail = document.createElement('small'); detail.textContent = group.legacy ? '이전 게시판 · 24시간 후 만료' : '@' + group.username + ' · ' + group.tasks.filter(t => t.done).length + '/' + group.tasks.length + ' 완료';
    const text = document.createElement('div'); text.append(title, detail); heading.append(avatar, text); section.append(heading);
    if (!group.legacy) {
      const calendarButton = document.createElement('button');
      calendarButton.type = 'button'; calendarButton.className = 'task-calendar';
      calendarButton.setAttribute('aria-label',group.name + '의 달력 보기');
      calendarButton.append(avatar,text);
      const label = document.createElement('span'); label.textContent = '달력 보기 ›';
      calendarButton.append(label);
      calendarButton.onclick = () => openCalendar(group.id);
      heading.replaceChildren(calendarButton);
    }
    if (!group.tasks.length) { const empty = document.createElement('p'); empty.className = 'study-empty'; empty.textContent = '아직 적어 둔 할 일이 없어요.'; section.append(empty); }
    for (const task of group.tasks) {
      const row = document.createElement('article'); row.className = 'study-task' + (task.done ? ' is-done' : '') + (task.timer_state === 'running' ? ' is-focusing' : ''); row.dataset.task = task.id;
      const line = document.createElement('div'); line.className = 'study-task-line';
      const check = document.createElement('button'); check.className = 'study-check'; check.textContent = task.done ? '✓' : ''; check.disabled = !task.mine || studyBusy;
      check.setAttribute('aria-label', (task.done ? '완료 취소: ' : '완료: ') + task.body); check.setAttribute('aria-pressed', String(!!task.done));
      check.onclick = () => sendTask(task.done ? 'undo' : 'done', task.id);
      const body = document.createElement('span'); body.className = 'study-task-body'; body.textContent = task.body;
      line.append(check, body); row.append(line);
      if (!group.legacy) {
        const controls = document.createElement('div'); controls.className = 'study-timer-row';
        const timer = document.createElement('span'); timer.className = 'study-timer'; timer.dataset.timer = task.id; controls.append(timer);
        if (task.mine && !task.done) {
          const toggle = document.createElement('button'); toggle.textContent = task.timer_state === 'running' ? '일시정지' : task.timer_state === 'paused' ? '이어하기' : '25분 시작'; toggle.dataset.op = task.timer_state === 'running' ? 'pause' : 'start';
          toggle.disabled = studyBusy; toggle.onclick = () => sendTask(toggle.dataset.op, task.id); controls.append(toggle);
          if (task.timer_state !== 'idle') { const reset = document.createElement('button'); reset.textContent = '초기화'; reset.disabled = studyBusy; reset.onclick = () => sendTask('reset', task.id); controls.append(reset); }
        }
        if (task.mine) { const remove = document.createElement('button'); remove.textContent = '삭제'; remove.className = 'study-delete'; remove.disabled = studyBusy; remove.onclick = () => { if (confirm('목록에서 뺄까요? 완료 기록과 지난 날짜의 기록은 달력에 남아요.')) sendTask('remove', task.id); }; controls.append(remove); }
        row.append(controls);
      }
      section.append(row);
    }
    taskList.append(section);
  }
  tickStudy();
}
function tickStudy() {
  for (const element of taskList.querySelectorAll('[data-timer]')) {
    const task = studyTasks.find(t => t.id === element.dataset.timer);
    if (!task) continue;
    const text = task.timer_state === 'running' ? '🍅 집중 중 ' + clockText(timeLeft(task)) : task.timer_state === 'paused' ? '⏸ ' + clockText(timeLeft(task)) : task.timer_state === 'finished' ? '🍅 25분 완료!' : '🍅 25:00';
    element.textContent = text + (task.sessions ? ' · ' + task.sessions + '회 완료' : '');
  }
  const running = studyTasks.filter(t => t.timer_state === 'running' && timeLeft(t) > 0);
  const mine = running.find(t => t.account_id === account?.id);
  const pill = $('focusPill');
  pill.hidden = !running.length || !joined;
  pill.textContent = mine ? '🍅 ' + clockText(timeLeft(mine)) + ' · ' + mine.body : '🍅 ' + running.map(t => t.name + ' ' + clockText(timeLeft(t))).slice(0, 3).join(' · ') + (running.length > 3 ? ' 외 ' + (running.length - 3) + '명' : '');
  taskBtn.textContent = mine ? '🍅 ' + clockText(timeLeft(mine)) : '할 일';

}
$('focusPill').onclick = showBoard;
setInterval(tickStudy, 1000);
setInterval(refreshStudy, 3000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { tickStudy(); refreshStudy(); } });
refreshStudy();
