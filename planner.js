// The planner and the shared board operate on the same three dated task slots.
const plannerUI=(()=>{
  const panel=$('planner'),pin=$('weekPin'),content=$('planContent'),editor=$('goalEditor');
  const periods={day:'오늘',week:'이번 주',month:'이번 달'};
  const award={day:500,week:2000,month:5000};
  const prompts={day:'오늘 꼭 마치고 싶은 일은?',week:'이번 주에 무엇을 끝내고 싶나요?',month:'이번 달에 꼭 이루고 싶은 것은?'};
  let view='goals',signature='',goalDraft,showTimer='',preferred='',activeTask='',lastPlan=null,tipTimer,celebrateUntil=0;
  const tag=(type,text,cls)=>{
    const node=document.createElement(type);
    if(text!==null)node.textContent=text;
    if(cls)node.className=cls;
    return node;
  };
  const button=(text,fn,cls,label)=>{
    const node=tag('button',text,cls);node.type='button';node.onclick=fn;
    if(label)node.setAttribute('aria-label',label);
    return node;
  };
  const list=scope=>studyTasks.filter(t=>t.mine&&t.scope===scope&&t.period===planState.current[scope]).sort((a,b)=>a.slot-b.slot);
  const count=scope=>list(scope).filter(t=>t.done).length;
  const money=n=>'$'+n.toLocaleString('en-US');
  const addDays=(day,n)=>new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10);
  const shortDate=day=>Number(day.slice(5,7))+'월 '+Number(day.slice(-2))+'일';
  function notice(line){
    clearTimeout(tipTimer);$('plannerStatus').textContent=line;
    tipTimer=setTimeout(()=>$('plannerStatus').textContent='',5200);
    if(panel.hidden)toast(line);
  }
  function open(tab='goals'){
    keys={};message.blur();log.hidden=true;
    panel.hidden=false;pin.setAttribute('aria-expanded','true');
    view=tab;
    $('agendaTab').setAttribute('aria-expanded',String(tab==='timeline'));
    render(true);$('planScroll').scrollTop=0;
    if(!planState)refreshStudy();
  }
  function fold(){
    panel.hidden=true;$('agendaTab').setAttribute('aria-expanded','false');pin.setAttribute('aria-expanded','false');
    panel.querySelector(':focus')?.blur();
  }
  pin.onclick=()=>panel.hidden?open():fold();
  $('planFold').onclick=fold;
  document.addEventListener('keydown',ev=>{
    if(ev.key==='Escape'&&!panel.hidden&&!document.querySelector('dialog[open]'))fold();
  });
  $('planTabs').onclick=e=>{if(e.target.dataset.tab)open(e.target.dataset.tab);};
  $('planCalendar').onclick=()=>view==='timeline'?agendaUI.open('month'):account?openCalendar(account.id):openAccount();
  $('planBoard').onclick=showBoard;
  $('goalCancel').onclick=()=>editor.close();
  $('goalRemove').onclick=async()=>{
    if(!goalDraft.task||!confirm('이 목표를 지울까요?'))return;
    if(await sendTask('remove',goalDraft.task.id))editor.close();
    else $('goalError').textContent=taskStatus.textContent;
  };
  const updateGoalCount=bindWritingField($('goalText'),$('goalCount'),$('goalSave'));
  function edit(scope,slot,task){
    if(!account)return openAccount();
    if(task?.done)return notice('완료 표시를 해제하면 수정할 수 있어요.');
    if(task?.timer_state==='running')return notice('타이머를 잠시 멈추고 수정해 주세요.');
    goalDraft={scope,slot,task,id:task?.id||crypto.randomUUID(),period:planState.current[scope]};
    $('goalTitle').textContent=periods[scope]+' 목표 '+slot;
    $('goalPrompt').textContent=prompts[scope];
    $('goalText').value=task?.body||'';
    updateGoalCount();
    $('goalRemove').hidden=!task;$('goalError').textContent='';
    const parent={day:'week',week:'month'}[scope],options=parent?list(parent):[];
    $('parentLabel').hidden=!options.length;
    $('goalParent').replaceChildren(new Option('연결 안 함',''),...options.map(t=>new Option(periods[parent]+' · '+t.body,t.id)));
    $('goalParent').value=task?.parent_goal||'';
    editor.showModal();$('goalText').focus();
  }
  $('goalForm').onsubmit=async e=>{
    e.preventDefault();
    const {scope,slot,task,id,period}=goalDraft;
    const body=$('goalText').value.trim();
    if(!body)return $('goalText').focus();
    if(planState?.current[scope]!==period){$('goalError').textContent='날짜가 바뀌었어요. 다시 열어 주세요.';return;}
    $('goalSave').disabled=true;
    const ok=await sendTask('goal',id,body,{scope,slot,edit:!!task,previous:task?.body,parent:$('goalParent').value});
    $('goalSave').disabled=false;
    if(ok)editor.close();else $('goalError').textContent=taskStatus.textContent||'잠시 후 다시 시도해 주세요.';
  };
  function week(){
    const signed=!!account&&!!planState,goals=signed?list('week'):[];
    $('pinCount').textContent=(signed?count('week'):0)+'/3';
    $('pinStats').textContent=signed?'오늘 '+count('day')+'/3  ·  집중 '+planState.sessions+'회  ·  연속 '+planState.streak+'일':'로그인하고 목표 세우기';
    const slots=$('pinGoals');slots.replaceChildren();
    for(let n=1;n<=3;n++){
      const t=goals.find(t=>t.slot===n);
      const row=tag('span',null,t?.done?'checked':t?'':'blank');
      row.append(tag('i',t?.done?'✓':n),tag('span',t?.body||('목표 '+n+' 적기')));
      row.title=t?.body||prompts.week;slots.append(row);
    }
    $('mateDot').hidden=!signed||!planState.pairs.some(m=>m.peer===account.id&&!m.started)&&!planState.coffee.length&&!planState.rooms?.some(r=>!r.seat||mateRooms.unread(r));
  }
  function dates(){
    const strip=$('planStrip');strip.replaceChildren();
    const current=planState.current;
    $('planDate').textContent=current.day.slice(0,4)+'년 '+shortDate(current.day)+' · 스탠포드';
    for(let i=0;i<7;i++){
      const day=addDays(current.week,i),n=Number(day.slice(-2)),won=planState.weekDays.includes(day);
      const btn=button(null,()=>openCalendar(account.id,day),won?'won':'',shortDate(day)+(won?' 목표 달성':'')+' 달력');
      btn.append(tag('small','월화수목금토일'[i]),tag('b',n));
      if(day===current.day)btn.setAttribute('aria-current','date');
      strip.append(btn);
    }
  }
  function goalGroup(scope){
    const group=tag('section',null,'plan-section'),head=tag('div',null,'goal-head');
    group.dataset.scope=scope;
    const label=periods[scope],goals=list(scope),done=count(scope),paid=planState.paid.includes(scope);
    const stats=tag('span',done+'/3','count');
    head.append(tag('h3',label+' 목표'),stats,tag('strong',(paid?'받음 ':'+')+money(award[scope]),paid?'earned':''));
    if(!planState.sharing?.[scope])head.insertBefore(tag('span','비공개','private-goals'),head.lastChild);
    group.append(head);
    for(let i=1;i<=3;i++){
      const t=goals.find(t=>t.slot===i);
      if(!t){
        const add=button(null,()=>edit(scope,i),'goal-add',label+' 목표 '+i+' 적기');
        add.dataset.slot=i;
        add.append(tag('i','＋'),tag('span',!goals.length&&i===1?prompts[scope]:'목표 '+i+' 적기'));
        group.append(add);continue;
      }
      const running=t.timer_state==='running';
      const row=tag('div',null,'goal-row'+(t.done?' checked':''));
      row.dataset.slot=i;
      const toggle=button(t.done?'✓':'',async()=>{
        if((running||t.timer_state==='paused')&&!confirm('집중을 종료하고 완료할까요? 미완료 세션은 입금되지 않아요.'))return;
        await sendTask(t.done?'undo':'done',t.id);
      },'goal-check',(t.done?'완료 취소 ':'완료 ')+t.body);
      toggle.setAttribute('aria-pressed',String(!!t.done));
      const title=button(null,()=>edit(scope,i,t),'goal-name');
      title.append(tag('span',t.body));
      const parent=studyTasks.find(p=>p.id===t.parent_goal&&p.mine);
      sharingUI.reactions(title,t,account.id);
      if(parent)title.append(tag('small',periods[parent.scope]+' · '+parent.body));
      row.append(toggle,title);
      if(!t.done){
        const play=button(running?'집중 중':t.timer_state==='paused'?'정지':'집중',()=>{
          showTimer=showTimer===t.id?'':t.id;render(true);
          content.querySelector('.plan-choose')?.scrollIntoView({block:'nearest'});
        },'goal-play',t.body+' 뽀모도로');
        play.setAttribute('aria-expanded',String(t.id===showTimer||running));
        row.append(play);
      }
      group.append(row);
      if(showTimer===t.id&&!t.done&&!running){
        const clock=tag('div',null,'plan-choose');addTimerControls(clock,t);group.append(clock);
      }
    }
    content.append(group);
  }
  function petLine(line){
    const label=tag('div',null,'plan-pet');
    label.append(tag('b',planState.pet||'오늘의 한마디'),tag('span',line));content.append(label);
  }
  function goals(){
    mateRooms.greeting(content);
    goalGroup('week');goalGroup('day');goalGroup('month');
    const previous=planState.adjacent.filter(t=>t.period<planState.current.day);
    if(previous.length&&list('day').length<3)content.append(button('어제 남은 목표 가져오기',()=>carry(true),'plan-cta'));
    if(planState.pet)petLine(count('day')===3?'오늘 할 일을 다 해냈어! 같이 놀자.':'오늘은 뭐 할 거야? 세 가지만 정해 보자!');
    content.append(tag('p','공개한 목표는 친구에게 자동으로 보여요. 기간별로 3개를 모두 끝내면 한 번씩 입금돼요.','plan-hint'));
  }
  async function carry(yesterday){
    const data=await sendTask('carry',crypto.randomUUID(),null,{yesterday});
    if(data)notice(data.result.copied?(yesterday?'오늘':'내일')+' 목표에 '+data.result.copied+'개를 추가했어요.':'이미 추가했거나 빈칸이 없어요.');
  }
  function recap(){
    const p=planState;
    const daily=tag('section',null,'daily-stats');
    const summary=[['완료한 일',p.finished+'개'],['집중 시간',p.minutes+'분 · '+p.sessions+'회'],['오늘 수입',money(p.income)],['운동',phoneStatus.lastWorkout===p.current.day?'완료':'미기록'],['펫 돌보기',p.care+'회'],['연속 달성',p.streak+'일']];
    for(const [label,value] of summary){
      const cell=tag('div',null);cell.append(tag('span',label),tag('b',value));daily.append(cell);
    }
    content.append(tag('h3',account.name+'의 하루'),daily);
    const openGoals=list('day').filter(g=>!g.done),future=p.adjacent.filter(g=>g.period>p.current.day);
    content.append(tag('h3','오늘 남은 목표 '+openGoals.length+'개'));
    for(const t of openGoals)content.append(tag('p',t.body,'plan-note'));
    if(openGoals.length)content.append(button('내일 빈칸에 담기',()=>carry(false),'plan-cta'));
    if(future.length)content.append(tag('p','내일 · '+future.map(t=>t.body).join(' / '),'plan-note'));
    content.append(tag('p','일반 할 일은 끝낼 때까지 그대로 남아요. 매일 목표 표시 3개를 채워 연속 기록을 쌓아요.','plan-hint'));
    for(const [key,n,text] of [['starLamp',7,'내 가구 · 별빛 스탠드'],['crown',30,'반려동물 왕관']]){
      content.append(tag('p',(p.badges.includes(key)?'✓ 획득':'연속 '+n+'일')+' · '+text,'plan-prize'));
    }
    if(p.pet)petLine('오늘도 수고했어. 내일 또 만나!');
  }
  function mates(){
    const p=planState,owner=account.id;
    const buddy=p.pairs.find(x=>x.started),outgoing=p.pairs.find(x=>!x.started&&x.sender===owner);
    const incoming=p.pairs.filter(x=>!x.started&&x.peer===owner);
    const friends=studyMembers.filter(m=>m.id!==owner);
    const name=id=>friends.find(m=>m.id===id)?.name||'친구';
    const tasks=studyTasks.filter(t=>t.mine&&!t.done&&['finished','idle'].includes(t.timer_state));
    async function act(op,peer,id=crypto.randomUUID()){
      const result=await sendTask(op,id,null,{peer,task:activeTask});
      if(result)notice({invite:'5분 동안 초대를 기다려요.',accept:'같이 25분 집중을 시작했어요!',decline:'초대를 취소했어요.',coffee:'커피를 선물했어요.',encourage:'응원을 보냈어요.'}[op]);
    }
    mateRooms.lobby(content);
    if(p.coffee.length){
      const gift=p.coffee[0];
      content.append(button(nameOfGift(gift)+' 커피 받기 · '+p.coffee.length+'잔',async()=>{
        if(me.location!=='ralph'){fold();travelTo('ralph',false);open('mates');return;}
        const result=await sendTask('pickup',gift.receipt);
        if(result){fold();collectCafeItem('roast',result.result.receipt);toast(gift.name+'님이 보낸 랄프스 로스트예요.');}
      },'plan-cta'));
    }
    function nameOfGift(g){return me.location==='ralph'?g.name+'님의':'랄프스로 이동해';}
    content.append(tag('h3','1:1 스터디 메이트'));
    if(buddy){
      const peer=buddy.peer===owner?buddy.sender:buddy.peer;
      const other=studyTasks.filter(t=>t.account_id===peer&&t.scope==='day'&&t.period===p.current.day);
      content.append(tag('p',name(peer)+' · 오늘 목표 '+other.filter(t=>t.done).length+'/3','plan-note'));
    }
    content.append(tag('p',p.paid.includes('team')?'같이 퇴근 성공! 각자 $250를 받았어요.':'초대를 수락하면 두 사람의 25분 타이머가 함께 시작돼요. 둘 다 오늘 목표를 마치면 각자 $250를 더 받아요.','plan-hint'));
    function select(label,options,chosen,onChange){
      const wrap=tag('label',label),input=tag('select',null);
      for(const t of options)input.add(new Option(t.body||t.name+' · @'+t.username,t.id));
      if(options.some(t=>t.id===chosen))input.value=chosen;
      input.onchange=()=>onChange(input.value);wrap.append(input);content.append(wrap);
      return input.value;
    }
    if(!buddy){
      if(tasks.length)activeTask=select('같이 집중할 내 할 일',tasks,activeTask,v=>activeTask=v);
      else content.append(tag('p','시작할 할 일을 먼저 등록하거나 정지 중인 타이머를 초기화해 주세요.','plan-note'));
      for(const m of incoming){
        content.append(tag('b',name(m.sender)+'님의 초대'));
        const accept=button('수락하고 25분 시작',()=>act('accept',m.sender,m.id),'plan-cta');accept.disabled=!tasks.length;
        content.append(accept,button('거절',()=>act('decline',m.sender,m.id),'plan-text'));
      }
      if(outgoing)content.append(button(name(outgoing.peer)+' 초대 취소',()=>act('decline',outgoing.peer,outgoing.id),'plan-text'));
    }
    if(!friends.length){content.append(tag('p','친구가 로그인하면 여기에서 초대할 수 있어요.','plan-note'));return;}
    preferred=select('친구 선택',friends,preferred,v=>{preferred=v;render(true);});
    if(!buddy&&!outgoing){
      const invite=button('25분 같이 공부하기 초대',()=>act('invite',preferred),'plan-cta');
      invite.disabled=!tasks.length;content.append(invite);
    }
    content.append(button('친구 플래너 보기',()=>sharingUI.show(preferred),'plan-cta'));
    const personal=studyTasks.filter(t=>t.account_id===preferred&&t.scope==='day'&&t.period===p.current.day);
    content.append(tag('h3',name(preferred)+'의 오늘 목표'));
    for(const t of personal)content.append(tag('p',(t.done?'✓ ':'○ ')+t.body,'plan-note'));
    if(!personal.length)content.append(tag('p','공개된 오늘 목표가 없어요.','plan-hint'));
    content.append(button('응원 보내기',()=>act('encourage',preferred),'plan-cta'),
      button('랄프스 커피 선물 · $5',()=>{
        if(confirm(name(preferred)+'님에게 게임 머니 $5로 커피를 선물할까요?'))act('coffee',preferred);
      },'plan-cta gold'),tag('p','응원과 선물은 친구별로 하루에 한 번씩 메시지로 보내요.','plan-hint'));
  }
  function render(force=false){
    const p=planState;
    const next=JSON.stringify([account?.id,p,phoneStatus?.lastWorkout,studyTasks,studyMembers]);
    if(!force&&signature===next)return;
    signature=next;week();
    if(panel.hidden)return;
    const scroll=$('planScroll'),top=scroll.scrollTop;
    content.replaceChildren();$('planStrip').hidden=!p;
    const live=$('planLive');live.replaceChildren();live.hidden=true;
    for(const b of $('planTabs').children)b.setAttribute('aria-pressed',String(view===b.dataset.tab));
    $('planTabs').hidden=!p;
    $('planPrivacy').hidden=!p;
    const timeline=view==='timeline'&&!!account&&!!p;
    $('agendaSide').hidden=!timeline;
    scroll.hidden=timeline;
    if(!account||!p){
      $('planDate').textContent='STANFORD';
      content.append(tag('h3','오늘 마치고 싶은 세 가지'),tag('p','오늘, 이번 주, 이번 달 목표를 세우고 세 개씩 달성할 때마다 게임 머니를 모아요.','plan-hint'),
        button(account?'다시 불러오기':'로그인 / 회원가입',account?refreshStudy:openAccount,'plan-cta'));
      return;
    }
    dates();
    if(timeline){
      $('planStrip').hidden=true;
      document.dispatchEvent(new Event('palm-timeline'));
    }else if(view==='goals')goals();else if(view==='mates')mates();else recap();
    const running=studyTasks.find(t=>t.mine&&t.timer_state==='running');
    if(restTimer){
      live.hidden=false;restControls(live);
    }else if(running){
      live.hidden=false;
      const controls=tag('div',null,'plan-choose');addTimerControls(controls,running);
      live.append(tag('b',running.body),controls);
    }
    scroll.scrollTop=top;
  }
  document.addEventListener('palm-account-change',()=>{
    lastPlan=planState=null;preferred=activeTask=showTimer='';view='goals';celebrateUntil=0;
    if(editor.open)editor.close();
    $('plannerStatus').textContent='';render(true);
  });
  document.addEventListener('palm-planner',()=>{
    const p=planState;
    if(p&&joined){
      if(!lastPlan||p.current.day!==lastPlan.current.day){
        if(p.pet)notice(p.pet+' · '+(count('day')===3?'오늘도 다 해냈어!':list('day').length?'오늘도 같이 힘내자!':'오늘은 뭐 할 거야? 세 가지만 정해 보자!'));
      }else{
        if(p.badges.length>lastPlan.badges.length){
          const crown=p.badges.includes('crown');
          notice(crown?'30일 연속 달성! 펫에게 왕관이 생겼어요.':'7일 연속 달성! 내 가구에 별빛 스탠드가 도착했어요.');
        }
        if(p.pet&&p.sessions>lastPlan.sessions)notice(p.pet+' · 벌써 하나 끝냈어? 대단한데!');
        if(p.paid.includes('day')&&!lastPlan.paid.includes('day')){
          celebrateUntil=performance.now()+4500;
          if(p.badges.length===lastPlan.badges.length)notice((p.pet?p.pet+' · ':'')+'오늘 목표 달성! +$500');
        }
        if(p.rooms?.some(r=>!r.seat&&!lastPlan.rooms?.some(old=>old.id===r.id)))notice('공동 스터디룸에 초대받았어요. 메이트에서 확인해 보세요.');
        else if(p.rooms?.some(r=>r.seat&&r.lastNote&&lastPlan.rooms?.some(old=>old.id===r.id&&old.lastNote!==r.lastNote)))notice('스터디룸에 나를 위한 쪽지가 왔어요.');
        if(p.pairs.some(m=>m.peer===account.id&&!m.started&&!lastPlan.pairs.some(x=>x.id===m.id)))notice('스터디 초대가 왔어요. 플래너의 메이트를 확인해 주세요.');
        if(!lastPlan.pairs.some(m=>m.started)&&p.pairs.some(m=>m.started))notice('스터디 메이트와 25분 집중을 시작했어요!');
      }
      lastPlan=p;
    }
    render();
  });
  render(true);
  return {open,fold,celebrating:()=>performance.now()<celebrateUntil};
})();
