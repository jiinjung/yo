// 계정별 공유 할 일과 서버 시각을 기준으로 하는 10·25·45분 뽀모도로.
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
  if(account)hairSet=!!account.human;
  $('accountBtn').textContent = account ? account.name + ' · 계정' : '로그인';
  $('editAccount').textContent = account ? account.username + ' · 계정' : '로그인 / 회원가입';
  $('boardAccount').textContent = account ? account.name + '의 할 일 · 목표별 공개 설정 적용' : '로그인하면 내 할 일을 저장하고 뽀모도로를 시작할 수 있어요.';
  $('boardLogin').hidden = !!account;
  $('boardCalendar').hidden = !account;
  profile.title = account ? '내 달력 · 연필을 누르면 캐릭터 변경' : '캐릭터 변경';
  postTask.disabled = !account || studyBusy;
  taskInput.disabled = !account;
  if (!changed && account && !edit.open && !humanUI.saving() &&
      (account.kind!==me.kind || (account.kind===7 && JSON.stringify(account.human)!==JSON.stringify(me.human)))) {
    me.kind=account.kind;me.human=palmHuman.normalize(account.human);
    rememberCharacter();profileView();
  }
  if (!changed && account && JSON.stringify(me.outfit) !== JSON.stringify(account.outfit)) {
    me.outfit = account.outfit;
    profileView();
  }
  if (changed || restoreProfile) {
    if(salon.active())salon.close(true);
    if ($("fitting").open) $("fitting").close();
    me.outfit = account ? account.outfit || {} : guestOutfit();
    if (account) {
      me.name = account.name; me.kind = account.kind; pick = me.kind;
      me.human=palmHuman.normalize(account.human);
      humanDraft={...me.human};humanUI.list();
      nick.value = me.name; highlight();
      rememberCharacter();
    }
    profileView();
  }
  if (changed) {
    studySignature = '';
    studyTasks=[];studyMembers=[];taskList.replaceChildren();
    document.dispatchEvent(new Event('palm-account-change'));
    sync();
  }
}
let phoneStatus, planState;
function receiveStudy(data) {
  studyClockOffset = data.t - Date.now();
  setAccount(data.account);
  phoneStatus = data.inbox;
  phoneStatus.today = data.today;
  phoneStatus.owned = data.owned || [];
  document.dispatchEvent(new Event("palm-inbox"));
  studyTasks = data.tasks; studyMembers = data.members;
  planState=data.plan;
  receiveTimers(data.t);
  document.dispatchEvent(new Event("palm-planner"));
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
  board.showModal();tickStudy();
  if (restTimer) $('boardRest').querySelector('button')?.focus();
  else if (account) taskInput.focus();
  else $('boardLogin').focus();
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
    const data = await api('/auth/' + authMode, { username: $('loginId').value, password, name: nick.value.trim() || me.name, kind: pick, human:pick===7?humanDraft:undefined });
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
async function saveAccountProfile(profile) {
  const owner=account?.id;
  if(!owner)return false;
  ++studyRevision;
  try {
    const data=await api('/auth/profile',{owner,name:profile.name,kind:profile.kind,human:profile.kind===7?profile.human:undefined});
    if(owner!==account?.id)return false;
    ++studyRevision;
    setAccount(data.account);
    return true;
  } catch(error) {
    if(edit.open)$('humanError').textContent=error.message;
    else toast('계정 프로필을 저장하지 못했어요. '+error.message);
    return false;
  }
}
async function sendTask(op, id, body, extra={}) {
  if (!account) return openAccount();
  if (studyBusy) return;
  studyBusy = true; ++studyRevision;
  postTask.disabled = true; taskInput.readOnly = true;
  taskStatus.textContent = '저장 중…'; delete taskStatus.dataset.network;
  for (const button of taskList.querySelectorAll('button')) button.disabled = true;
  try {
    const owner=account.id;
    const data=await api('/study',{...extra,op,id,body,owner,today:phoneStatus?.today});
    if(owner!==account?.id)return;
    receiveStudy(data);
    if (op === 'add') {
      taskInput.value = '';
      updateTaskCount();
    }
    taskStatus.textContent = op === 'start' ? '🍅 집중 시작! 끝나면 일정에 자동으로 기록돼요.' : '';
    return data;
  } catch (error) {
    taskStatus.textContent = error.message;
    if(!board.open&&!$('goalEditor').open)toast(error.message);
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
function bindWritingField(field, counter, submit) {
  const update = () => { counter.textContent = field.value.length + ' / ' + field.maxLength; };
  field.addEventListener('input', update);
  field.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing || !(event.ctrlKey || event.metaKey)) return;
    event.preventDefault();
    if (!event.repeat) submit.click();
  });
  update();
  return update;
}
const updateTaskCount = bindWritingField(taskInput, $('taskCount'), postTask);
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
function updateDial(timer,task) {
  const total=task.minutes*60000;
  const left=timeLeft(task),active=task.timer_state==='running',paused=task.timer_state==='paused';
  const progress=Math.max(0,Math.min(1,1-left/total));
  timer.style.setProperty('--angle',progress*360+'deg');
  timer.style.setProperty('--second',((total-left)/60000)*360+'deg');
  timer.classList.toggle('ticking',active);
  const label=active?clockText(left):paused?'정지 · '+clockText(left):
    task.timer_state==='finished'?task.minutes+'분 완료!':clockText(total);
  if(timer.lastElementChild.textContent!==label)timer.lastElementChild.textContent=label;
  timer.title=task.isBreak?'5분 휴식':task.minutes+'분 집중 · $'+task.minutes*10+(task.sessions?' · 누적 '+task.sessions+'회':'');
}
function makeDial(task) {
  const timer=document.createElement('span');timer.className='study-timer';timer.dataset.timer=task.id;
  const dial=document.createElement('span');dial.className='focus-clock';dial.setAttribute('aria-hidden','true');
  dial.append(document.createElement('i'),document.createElement('b'));
  timer.append(dial,document.createElement('span'));updateDial(timer,task);return timer;
}
function addTimerControls(controls,task) {
  controls.append(makeDial(task));
  if(!task.mine||task.done)return;
  function button(text,op,minutes){
    const b=document.createElement('button');b.textContent=text;b.dataset.op=op;b.disabled=studyBusy&&controls.classList.contains('study-timer-row');
    if(minutes){b.dataset.minutes=minutes;b.title=minutes+'분 시작 · $'+minutes*10;}
    b.onclick=()=>sendTask(op,task.id,undefined,{minutes});
    controls.append(b);
  }
  if(['paused','running'].includes(task.timer_state)){
    if(task.timer_state==='running')button('일시정지','pause');
    else button('이어하기','start');
    button('초기화','reset');
  }else for(const m of [10,25,45])button(m+'분','start',m);
}
// The server settles focus sessions and stores breaks separately. Sound is based
// on a newly completed personal deadline, never on an old bank notification.
let restTimer=null, timerSnapshot=null, timerWake, finishPrompt=null;
function manageBreak(action){
  if(studyBusy)return;
  const id=action==='start'?crypto.randomUUID():restTimer?.id;
  if(id)sendTask('break',id,undefined,{action});
}
$('planBreak').onclick=$('boardBreak').onclick=()=>manageBreak('start');
function restControls(container){
  const row=document.createElement('div');
  row.className='plan-choose break-controls';
  const control=(label,action)=>{
    const button=document.createElement('button');
    button.textContent=label;button.dataset.op=action;
    button.onclick=()=>manageBreak(action);
    row.append(button);
  };
  row.append(makeDial(restTimer));
  if(restTimer.timer_state==='paused')control('이어하기','resume');
  else control('일시정지','pause');
  control('종료','stop');
  const label=document.createElement('b');label.textContent='5분 휴식';
  container.replaceChildren(label,row);
}
function receiveTimers(now){
  clearTimeout(timerWake);
  const owner=account?.id, rest=planState?.rest;
  const focus=studyTasks.find(t=>t.mine&&t.timer_state==='running');
  const focusEnd=planState?.lastFocusAt||0;
  const restEnd=rest?.ends_at&&rest.ends_at<=now?rest.ends_at:0;
  restTimer=rest&&!restEnd?{...rest,isBreak:true,minutes:5,timer_state:rest.ends_at?'running':'paused'}:null;
  if(timerSnapshot&&timerSnapshot.owner===owner&&owner){
    const ended=restEnd>timerSnapshot.restEnd?restEnd:focusEnd>timerSnapshot.focusEnd?focusEnd:0;
    if(ended&&now-ended<90000){
      const kind=ended===restEnd?'rest':'focus';
      finishPrompt={kind,until:ended+60000};
      $('timerMessage').textContent=kind==='rest'?'5분 휴식이 끝났어요.':'집중 완료! 5분 쉬어 갈까요?';
      document.dispatchEvent(new CustomEvent('palm-timer-ended',{detail:{owner,stamp:kind+':'+ended}}));
    }
  }
  timerSnapshot={owner,focusEnd,restEnd};
  if(!owner||focus||restTimer||(finishPrompt&&now>=finishPrompt.until))finishPrompt=null;
  $('boardBreak').hidden=$('planBreak').hidden=!owner||!!focus||!!restTimer;
  const bar=$('boardRest');
  bar.hidden=!restTimer;
  const key=restTimer?[restTimer.id,restTimer.ends_at,restTimer.remaining_ms].join(':'):'';
  if(bar.dataset.key!==key){
    bar.dataset.key=key;bar.replaceChildren();
    if(restTimer)restControls(bar);
  }
  const end=focus?.ends_at||restTimer?.ends_at;
  if(end>now)timerWake=setTimeout(refreshStudy,end-now+60);
}
document.addEventListener('palm-account-change',()=>{
  clearTimeout(timerWake);
  restTimer=timerSnapshot=finishPrompt=null;
  $('timerMessage').textContent='';
  $('boardBreak').hidden=$('planBreak').hidden=$('boardRest').hidden=true;
});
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
    const avatar = document.createElement('canvas'); avatar.width = avatar.height = 36; icon(avatar, group.kind, group.outfit,group.human);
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
      if(group.id!==account?.id){
        label.textContent='프로필 보기';
        calendarButton.setAttribute('aria-label',group.name+'의 플래너 보기');
      }
      calendarButton.onclick = () => group.id===account?.id?openCalendar(group.id):sharingUI.show(group.id);
      heading.replaceChildren(calendarButton);
    }
    if (!group.tasks.length) { const empty = document.createElement('p'); empty.className = 'study-empty'; empty.textContent = '아직 적어 둔 할 일이 없어요.'; section.append(empty); }
    for (const task of group.tasks) {
      const row = document.createElement('article'); row.className = 'study-task' + (task.done ? ' is-done' : '') + (task.timer_state === 'running' ? ' is-focusing' : ''); row.dataset.task = task.id;
      const line = document.createElement('div'); line.className = 'study-task-line';
      const check = document.createElement('button'); check.className = 'study-check'; check.textContent = task.done ? '✓' : ''; check.disabled = !task.mine || studyBusy;
      check.setAttribute('aria-label', (task.done ? '완료 취소: ' : '완료: ') + task.body); check.setAttribute('aria-pressed', String(!!task.done));
      check.onclick = () => {
        if(!task.done&&['running','paused'].includes(task.timer_state)&&!confirm('집중을 종료하고 완료할까요? 미완료 세션은 입금되지 않아요.'))return;
        sendTask(task.done ? 'undo' : 'done', task.id);
      };
      const body = document.createElement('span'); body.className = 'study-task-body'; body.textContent = task.body;
      if(task.scope){
        const tag=document.createElement('b');tag.className='plan-chip';
        tag.textContent=({day:'오늘',week:'이번 주',month:'이번 달'})[task.scope];
        line.append(check,tag,body);
      }else line.append(check,body);
      row.append(line);
      if (!group.legacy) {
        const controls = document.createElement('div'); controls.className = 'study-timer-row';
        addTimerControls(controls,task);
        if (task.mine) { const remove = document.createElement('button'); remove.textContent = '삭제'; remove.className = 'study-delete'; remove.disabled = studyBusy; remove.onclick = () => { if (confirm('목록에서 뺄까요? 완료 기록과 지난 날짜의 기록은 달력에 남아요.')) sendTask('remove', task.id); }; controls.append(remove); }
        row.append(controls);
      }
      if(task.scope)sharingUI.reactions(row,task,task.account_id);
      section.append(row);
    }
    taskList.append(section);
  }
  tickStudy();
}
function tickStudy() {
  const clocks = board.open ? document.querySelectorAll('[data-timer]') :
    document.querySelectorAll('#focusPill [data-timer],#planner:not([hidden]) [data-timer]');
  for (const element of clocks) {
    const task=restTimer&&element.dataset.timer===restTimer.id?restTimer:
      studyTasks.find(t=>t.id===element.dataset.timer&&t.timer_state==='running');
    if(task)updateDial(element,task);
  }
  const running = studyTasks.filter(t => t.timer_state === 'running' && timeLeft(t) > 0);
  const mine = running.find(t => t.account_id === account?.id);
  const pill = $('focusPill');
  const current=mine||restTimer||running[0];
  pill.hidden=(!current&&!finishPrompt)||!joined;
  pill.classList.toggle('break-mode',!!restTimer);
  pill.classList.toggle('timer-finished',!!finishPrompt);
  if(finishPrompt){
    const focusDone=finishPrompt.kind==='focus';
    const action=focusDone?'집중 완료 · 5분 쉬기':'휴식 완료 · 할 일 열기';
    if(pill.textContent!==action)pill.textContent=action;
    pill.setAttribute('aria-label',action);
    taskBtn.textContent='할 일';
    return;
  }
  pill.setAttribute('aria-label',restTimer?'5분 휴식 · 타이머 조절':'진행 중인 뽀모도로 · 할 일 열기');
  if(current){
    if(pill.firstElementChild?.dataset.timer!==current.id){
      const clock=makeDial(current);pill.replaceChildren(clock,document.createElement('span'));
    }
    const body=restTimer?'5분 휴식':mine ? mine.body : running.map(t => t.name + (t===current?'':' '+clockText(timeLeft(t)))).slice(0, 3).join(' · ') + (running.length > 3 ? ' 외 ' + (running.length - 3) + '명' : '');
    if(pill.lastElementChild.textContent!==body)pill.lastElementChild.textContent=body;
  }else pill.replaceChildren();
  const title=mine?'🍅 '+clockText(timeLeft(mine)):restTimer?'☕ '+clockText(timeLeft(restTimer)):'할 일';
  if(taskBtn.textContent!==title)taskBtn.textContent=title;

}
$('focusPill').onclick = ()=>{
  if(finishPrompt?.kind==='focus')return manageBreak('start');
  finishPrompt=null;
  showBoard();
};
// Match the second hand to the same deadline as the in-world name tag.
setInterval(()=>{if(!document.hidden&&(restTimer?.ends_at||studyTasks.some(t=>t.timer_state==='running')))tickStudy();},250);
setInterval(refreshStudy, 3000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { tickStudy(); refreshStudy(); } });
refreshStudy();
