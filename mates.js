const mateRooms=(()=>{
  const modal=$('mateRoom'),welcome=$('mateWelcome'),panel=$('mrPanel'),create=$('mateNew');
  const {desks,slots,types,products,permitted,moods}=mateModel;
  const node=(tag,text,cls,id)=>{
    const el=document.createElement(tag);
    if(text!=null)el.textContent=text;
    if(cls)el.className=cls;
    if(id)el.id=id;
    return el;
  };
  const button=(text,fn,cls,id)=>{
    const b=node('button',text,cls,id);b.type='button';b.onclick=fn;return b;
  };
  const row=(...items)=>{const el=node('div',null,'mrRow');el.append(...items);return el;};
  const hint=t=>node('p',t),title=t=>node('h3',t);
  const field=(id,label,max,value='')=>{
    const el=node('input',null,null,id);el.maxLength=max;el.value=value;el.placeholder=label;
    el.setAttribute('aria-label',label);return el;
  };
  function select(id,label,values,value){
    const el=node('select',null,null,id);el.setAttribute('aria-label',label);
    for(const [key,label] of values)el.add(new Option(label,key,false,key===value));
    return el;
  }
  const dollars=cents=>'$'+(cents/100).toFixed(2);
  const uid=()=>account?.id;
  const meInRoom=()=>state.members.find(m=>m.id===uid());
  const stamp={heart:'💛',cup:'☕',letter:'✉️',talk:'💬',call:'🔔'};
  const seenKey=id=>'palm:mate:'+uid()+':'+id;
  function unread(r){try{return r.lastNote>Number(localStorage.getItem(seenKey(r.id)));}catch{return false;}}
  function markRead(){
    const last=state.notes.find(n=>n.recipient===uid())?.id;
    if(last)try{localStorage.setItem(seenKey(active),last);}catch{}
  }
  let active='',state,offset=0,tab='focus',people=[],selected,category='desk',task='',recipient='',draft='',minutes=25;
  let visit='',busy=false,token=0,reading=false,lastPanel='',lastPins='',boardDraft,alertTimer,bubbleTimer,newMail=false;
  const now=()=>Date.now()+offset;
  const call=(action,data={},room=active)=>api('/study',{op:'mates',owner:uid(),action,room,tab:visit||me.id,away:document.hidden,...data});
  function status(text){
    clearTimeout(alertTimer);$('mrStatus').textContent=text;
    alertTimer=setTimeout(()=>$('mrStatus').textContent='',5500);
  }
  function greeting(host){
    const checked=planState.checkin;
    host.append(button(checked?moods[checked.mood][0]+' 출석 완료 · 오늘의 한마디':'🌙 퇴근 출석 · 오늘 하루 어땠어요?',()=>checkin(),'mrWelcomeBtn'));
  }
  function checkin(saved=planState.checkin,edit=false){
    welcome.replaceChildren();
    const close=button('✕',()=>welcome.close(),'mwClose');close.setAttribute('aria-label','닫기');
    welcome.append(close,node('small','AFTER HOURS   ✦   '+planState.current.day.replaceAll('-','. ')));
    if(saved&&!edit){
      const [icon,label]=moods[saved.mood];
      welcome.append(node('h2',account.name+'님, 오늘도 수고했어요.',null,'mwTitle'),
        node('div',icon+'  '+label,'mwMood'),node('blockquote',mateModel.words(planState.current.day,saved.mood)),
        hint(saved.visible?'오늘 기분을 방 친구들과 공유하고 있어요.':'나만 볼 수 있게 내 달력에 남겼어요.'),
        row(button('기분 바꾸기',()=>checkin(saved,true)),button(modal.open?'우리 방으로':'메이트 보기',()=>{
          welcome.close();if(!modal.open)plannerUI.open('mates');
        },'mrMain','mwBack')));
    }else{
      welcome.append(node('h2','오늘 하루 어땠어요?',null,'mwTitle'),hint('가장 가까운 기분을 고르면 오늘의 한마디가 도착해요.'));
      const share=node('label'),box=node('input',null,null,'mwShare');box.type='checkbox';box.checked=!!saved?.visible;
      share.append(box,' 오늘 기분을 내 스터디룸 친구들에게 보여주기');
      const err=hint('');err.setAttribute('role','alert');
      moods.forEach(([icon,label],mood)=>welcome.append(button(icon+'  '+label,async()=>{
        const data={day:planState.current.day,mood,visible:box.checked},owner=uid();
        welcome.querySelectorAll('.mwChoice').forEach(b=>b.disabled=true);
        try{
          await call('checkin',data);
          if(owner!==uid())return;
          planState.checkin=data;
          if(welcome.open)checkin(data);
          document.dispatchEvent(new Event('palm-planner'));
          refreshStudy();if(active)read();
        }catch(e){err.textContent=e.message;welcome.querySelectorAll('.mwChoice').forEach(b=>b.disabled=false);}
      },'mwChoice','mwMood'+mood)));
      welcome.append(share,err);
    }
    if(saved&&!edit&&!modal.open){
      const inbox=planState.rooms?.find(r=>r.seat&&unread(r));
      if(inbox)welcome.append(button(inbox.name+'에 온 새 쪽지 읽기',()=>{
        welcome.close();plannerUI.open('mates');enter(inbox.id,inbox.name,'notes');
      }));
    }
    if(!welcome.open)welcome.showModal();
  }
  const accepting=new Set();
  function invitation(r){
    const owner=uid();
    const accept=button('수락하고 입장',async()=>{
      if(accepting.has(r.id))return;
      accepting.add(r.id);pending(true);
      try{
        await call('accept',{},r.id);
        if(uid()===owner&&!active)enter(r.id,r.name);
      }catch(e){
        if(uid()===owner)toast(e.status?e.message:'입장을 확인하지 못했어요. 메이트 목록에서 다시 눌러 주세요.');
      }finally{
        accepting.delete(r.id);pending(false);refreshStudy();
      }
    },'plan-cta mrAccept');
    const decline=button('거절',async()=>{
      try{await call('decline',{},r.id);refreshStudy();}catch(e){toast(e.message);}
    });
    function pending(on){
      accept.disabled=decline.disabled=on;
      accept.textContent=on?'입장 중…':'수락하고 입장';
    }
    pending(accepting.has(r.id));
    return row(accept,decline);
  }
  const deletion=node('dialog',null,'mr','mrDeleteDialog');
  deletion.setAttribute('aria-labelledby','mrDeleteTitle');
  document.body.append(deletion);
  function deleteButton(room){
    const b=button('방 삭제',()=>askDelete(room),'mrDelete');
    b.setAttribute('aria-label',room.name+' 방 삭제');
    return b;
  }
  function askDelete(room){
    const owner=uid();
    if(room.founder!==owner||deletion.open)return;
    const error=hint('');error.setAttribute('role','alert');
    const cancel=button('취소',()=>deletion.close(),'','mrDeleteCancel');
    const confirm=button('영구 삭제',async()=>{
      confirm.disabled=cancel.disabled=true;
      try{
        await call('delete',{},room.id);
        if(uid()!==owner)return;
        deletion.close();
        try{localStorage.removeItem(seenKey(room.id));}catch{}
        if(planState)planState.rooms=planState.rooms.filter(r=>r.id!==room.id);
        if(active===room.id)closeRoom(false);
        else{plannerUI.open('mates');refreshStudy();}
        toast('스터디룸을 삭제했어요.');
      }catch(e){
        error.textContent=e.message;confirm.disabled=cancel.disabled=false;
      }
    },'mrDanger','mrDeleteConfirm');
    deletion.oncancel=e=>{if(confirm.disabled)e.preventDefault();};
    deletion.replaceChildren(node('small','공동 스터디룸'),node('h2','「'+room.name+'」 방을 삭제할까요?',null,'mrDeleteTitle'),
      hint('모든 멤버의 목록에서 방이 사라져요. 초대, 가구, 쪽지와 방의 공동 기록은 복구할 수 없어요.'),
      hint('가구 구매액은 환불되지 않아요. 각자의 할 일, 집중 기록과 받은 보상은 남아요.'),
      error,row(cancel,confirm));
    deletion.showModal();cancel.focus();
  }
  function lobby(host){
    greeting(host);
    host.append(title('공동 스터디룸'),button('＋ 우리 방 만들기',()=>{
      $('mnName').value='';$('mnError').textContent='';create.showModal();$('mnName').focus();
    },'plan-cta','mrNew'));
    const rooms=planState.rooms||[];
    if(!rooms.length)host.append(node('p','친구와 자리를 꾸미고 2~6명이 같은 시간에 집중해요.','plan-hint'));
    for(const r of rooms){
      if(!r.seat){
        host.append(node('strong',r.inviter+'님의 초대 · '+r.name),invitation(r));
      }else{
        const b=button('',()=>enter(r.id,r.name),'mrEntry');
        b.append(node('strong',r.name),node('span',r.size+'/6명  ·  '+(unread(r)?'새 쪽지':r.ends>Date.now()+studyClockOffset?'집중 중':r.proposal?'모집 중':'입장하기')+'  ›'));
        host.append(r.founder===uid()?row(b,deleteButton(r)):b);
      }
    }
  }
  $('mnBack').onclick=()=>create.close();
  $('mnForm').onsubmit=async e=>{
    e.preventDefault();const id=crypto.randomUUID(),name=$('mnName').value.trim();
    if(!name)return $('mnError').textContent='이름을 입력해 주세요.';
    $('mnCreate').disabled=true;
    try{
      await call('create',{name},id);
      if(create.open){create.close();enter(id,name,'friends');}
      refreshStudy();
    }catch(e){$('mnError').textContent=e.message;}
    finally{$('mnCreate').disabled=false;}
  };
  async function loadPeople(){
    const session=token;
    try{
      const data=await api('/calendar',{op:'agenda',action:'read',owner:uid(),day:planState.current.day});
      if(session===token){people=data.people||[];render();}
    }catch{ /* An active friend may still be available in the regular board. */ }
  }
  function enter(id,name,start='focus'){
    keys={};message.blur();visit=crypto.randomUUID();active=id;state=null;tab=start;selected=boardDraft=null;
    task=recipient=draft=taskDraft=lastPins=lastPanel='';people=[];category='desk';minutes=25;
    reading=busy=newMail=false;token++;status('');
    $('mrName').textContent=name;$('mrPins').replaceChildren();$('mrBubble').hidden=true;
    for(const id of ['mrGoal','mrMeet','mrLevel','mrMode','mrClock','mrCount'])$(id).textContent='';
    $('mrCheck').textContent='퇴근 출석';$('mrCanvas').getContext('2d').clearRect(0,0,640,360);
    panel.replaceChildren(hint('우리 방에 불을 켜고 있어요…'));
    modal.showModal();cohoWatchRoom.enterClub(cmd=>read(cmd));
    read();
    if(start==='friends')loadPeople();
  }
  function leave(notify=true){
    if(!active)return;
    const id=active;
    token++;active='';state=null;draft='';people=[];panel.replaceChildren();$('mrPins').replaceChildren();
    cohoWatchRoom.exitClub();
    if(uid()){
      if(notify)call('exit',{},id).catch(()=>{});
      refreshStudy();
      if(!$('planner').hidden)plannerUI.open('mates');
    }
  }
  function closeRoom(notify=true){leave(notify);modal.close();}
  modal.addEventListener('close',()=>{if(!modal.open)leave();});
  modal.addEventListener('cancel',e=>{e.preventDefault();closeRoom();});
  $('mrClose').onclick=()=>closeRoom();
  $('mrCheck').onclick=()=>checkin();
  $('mrWatch').onclick=()=>{if(state)cohoWatchRoom.open();};
  document.addEventListener('palm-account-change',()=>{
    welcome.close();create.close();deletion.close();closeRoom(false);
  });
  function bubble(note){
    const el=$('mrBubble');clearTimeout(bubbleTimer);
    el.hidden=false;el.textContent=stamp[note.stamp]+' '+note.name+'  '+note.body;
    const seat=state.members.find(m=>m.id===note.author)?.seat;
    const [x,y]=desks[seat-1]||[320,181];
    el.style.left=x/6.4+'%';el.style.bottom=(360-y+59)/3.6+'%';
    bubbleTimer=setTimeout(()=>el.hidden=true,5500);
  }
  let seq=0,applied=0;
  async function read(cmd,force=false){
    if(!active||(!cmd&&reading&&!force))return;
    const session=token,num=++seq,t=performance.now();
    if(!cmd)reading=true;
    try{
      const next=await call(cmd?'screen':'read',cmd?{cmd}:{});
      if(session!==token)return;
      if(num<applied){
        if(cmd)cohoWatchRoom.clubState(state.screen,state.now,t,cmd);
        return;
      }
      applied=num;
      offset=next.now+(performance.now()-t)/2-Date.now();
      const prev=state;state=next;
      cohoWatchRoom.clubState(next.screen,next.now,t,cmd);
      if(prev){
        const n=next.notes[0];
        if(n&&n.id!==prev.notes[0]?.id){bubble(n);if(tab!=='notes'&&n.author!==uid())newMail=true;}
        const arrived=next.members.find(m=>m.here&&m.id!==uid()&&!prev.members.some(p=>p.here&&p.id===m.id));
        if(arrived)status(arrived.name+'님이 왔어요!');
        if(next.round?.id!==prev.round?.id||next.round?.settled!==prev.round?.settled)refreshStudy();
      }
      render();
    }catch(e){
      if(session!==token)return;
      if(cmd)cohoWatchRoom.clubState(state?.screen,Date.now(),t,cmd);
      if(e.status===403||e.status===401){
        if(deletion.open&&$('mrDeleteConfirm').disabled)return;
        deletion.close();closeRoom(false);toast(e.message);return;
      }
      status(e.message||'연결을 다시 확인하고 있어요.');
    }finally{if(session===token&&!cmd)reading=false;}
  }
  async function act(action,data={},msg=''){
    if(!active||busy)return false;
    const session=token;busy=true;
    try{
      await call(action,data);
      if(session!==token)return false;
      if(msg)status(msg);
      if(action==='leave'){closeRoom();return true;}
      if(['start','piece','invite','revoke','propose','cancel'].includes(action))refreshStudy();
      await read(null,true);return session===token;
    }catch(e){
      if(session===token){status(e.message);read();}
      return false;
    }finally{if(session===token)busy=false;}
  }
  function switchTo(next){
    if(!state)return;
    if(next==='friends')loadPeople();
    tab=next;selected=null;boardDraft=null;lastPanel=lastPins='';panel.scrollTop=0;
    render();
  }
  $('mrTabs').onclick=e=>{if(e.target.dataset.tab)switchTo(e.target.dataset.tab);};
  $('mrLevel').onclick=()=>switchTo('report');
  $('mrEdit').onclick=()=>switchTo('board');
  document.addEventListener('palm-planner',()=>{if(active&&state&&planState)render();});
  document.addEventListener('visibilitychange',()=>{if(active)read();});
  setInterval(()=>{if(active)read();},2500);
  function phase(){
    const round=state.round,t=now();
    if(round?.ends>t)return 'running';
    if(round?.rest_until>t)return 'rest';
    if(state.room.proposal&&state.room.expires>t)return 'waiting';
    return 'idle';
  }
  const ready=m=>!!state.room.proposal&&m.here&&m.ready===state.room.proposal;
  function tick(){
    if(!state)return;
    const {room,round}=state;
    const step=phase(),running=step==='running',rest=step==='rest',waiting=step==='waiting';
    const length=running?round.minutes:rest?5:waiting?room.minutes:minutes;
    const end=rest?round.rest_until:running?round.ends:0;
    $('mrClock').textContent=clockText(end?end-now():length*60000);
    $('mrMode').textContent=running?'함께 집중 중':rest?'함께 쉬는 시간':waiting?'준비하는 중':'그룹 뽀모도로';
    $('mrDial').style.setProperty('--turn',end?(1-(end-now())/(length*60000))*360+'deg':'0deg');
    $('mrCount').textContent=waiting?state.members.filter(ready).length+'명 준비':running?state.runs.filter(r=>r.active).length+'명 집중':state.members.filter(m=>m.here).length+'명 접속';
    const bar=panel.querySelector('progress');
    if(bar&&running)bar.value=now()-round.started;
    if($('mrDeadline')&&waiting)$('mrDeadline').textContent=clockText(room.expires-now());
  }
  setInterval(()=>{if(active&&state&&!document.hidden){tick();mateArt.draw($('mrCanvas'),state,performance.now());}},350);
  function pins(){
    const sig=JSON.stringify([state.members,state.pieces,selected,state.runs]);
    if(sig===lastPins)return;lastPins=sig;
    const host=$('mrPins');host.replaceChildren();
    function pin(text,x,y,fn,cls){
      const b=button(text,fn,'mrPin '+cls);
      b.style.left=x/6.4+'%';b.style.top=y/3.6+'%';host.append(b);
    }
    if(selected){
      slots.forEach(([x,y,type],slot)=>{
        if(canPlace(slot))pin('＋',x,y-(type==='rug'?0:type==='wall'?18:10),()=>place(slot),'mrSlot');
      });
      return;
    }
    desks.forEach(([x,y],i)=>{
      const m=state.members.find(m=>m.seat===i+1);
      const name=m?(m.here?(m.away?'☾ ':ready(m)?'✓ ':m.mood!=null?moods[m.mood][0]+' ':'● '):'')+m.name:'＋ '+(i+1)+'번';
      pin(name,x,y+15,()=>{
        if(!m)act('seat',{seat:i+1},(i+1)+'번 자리로 옮겼어요.');
        else if(m.id===uid())switchTo('focus');
        else{recipient=m.id;switchTo('notes');}
      },m?.id===uid()?'mrMine':m?.here?'mrHere':m?'mrAway':'mrEmpty');
    });
  }
  function render(force=false){
    if(!state||!account)return;
    const {room,members,notes,round,runs,pieces,stats}=state;
    $('mrCheck').textContent=planState?.checkin?'✓ 오늘의 한마디':'🌙 퇴근 출석';
    $('mrGoal').textContent=room.goal||'같이 이루고 싶은 목표를 적어 보세요.';
    $('mrMeet').textContent=room.next_meet?'다음 모임  ·  '+room.next_meet:'';
    $('mrLevel').textContent=(stats.wins>=6?'🌸':'🌱')+' 이번 주 '+stats.history.length+'/'+room.target+'회 · 우리 기록 ›';
    if(tab==='notes'){newMail=false;markRead();}
    for(const b of $('mrTabs').children){
      b.setAttribute('aria-pressed',String(tab===b.dataset.tab));
      if(b.dataset.tab==='notes')b.textContent=newMail||notes.some(n=>n.recipient===uid()&&unread({id:active,lastNote:n.id}))?'쪽지 •':'쪽지';
    }
    pins();tick();mateArt.draw($('mrCanvas'),state,performance.now());
    const tasks=studyTasks.filter(t=>t.mine&&!t.done&&['idle','finished'].includes(t.timer_state));
    const sig=JSON.stringify([tab,phase(),room,members,round,runs,tab==='report'&&stats,tab==='notes'&&notes,tab==='friends'&&[people,studyMembers.map(m=>[m.id,m.name])],
      tab==='focus'&&studyTasks.filter(t=>t.mine),tab==='design'&&[pieces,phoneStatus?.balanceCents]]);
    if(!force&&(sig===lastPanel||tab==='board'&&boardDraft||panel.contains(document.activeElement)&&document.activeElement.matches('input,textarea,select')))return;
    lastPanel=sig;const top=panel.scrollTop;
    panel.replaceChildren();
    if(tab==='focus')focus(tasks);
    if(tab==='friends')friends();
    if(tab==='notes')mail();
    if(tab==='design')design();
    if(tab==='board')board();
    if(tab==='report')report();
    panel.scrollTop=top;
  }
  let taskDraft='';
  function focus(tasks){
    const {room,members,round,runs}=state,step=phase(),self=meInRoom();
    const run=runs.find(r=>r.member===uid());
    if(step==='running'||step==='rest'){
      if(step==='rest'){
        panel.append(title('5분 동안 기지개 켜요'),hint(round.won?'모두 해냈어요! 참여한 메이트에게 $50씩 넣었어요.':'완주한 사람의 개인 보상과 집중 기록은 그대로 남아요.'),
          button('친구에게 수고했다고 하기',()=>{draft='오늘도 같이 해 줘서 고마워!';recipient='';switchTo('notes');},'mrMain'));
      }else{
        const own=studyTasks.find(t=>t.mine&&t.timer_state==='running'&&t.ends_at===round.ends);
        panel.append(title(round.minutes+'분 같이 집중하기'),hint(run?.active?own?.body||'우리 모두 함께하고 있어요.':run?'내 집중은 멈췄어요.':'다음 모집에 함께할 수 있어요.'));
        const progress=node('progress');progress.max=round.minutes*60000;progress.value=now()-round.started;
        panel.append(progress);
        if(run?.active&&own)panel.append(button('내 집중 중단',async()=>{
          if(confirm('내 타이머만 중단할까요? 이번 그룹의 전원 완료 보너스는 사라져요.')){
            await sendTask('reset',own.id);read();
          }
        }));
      }
      for(const u of runs){
        const m=members.find(m=>m.id===u.member);
        panel.append(node('div',(m?.name||'메이트')+'  ·  '+(u.finished?'완료':u.active?'집중 중':'중단'),'mrPerson'));
      }
      panel.append(hint('방을 닫아도 시작한 타이머는 계속 돌아가요.'));
      return;
    }
    if(step==='idle'){
      panel.append(title('오늘은 몇 분 같이 할까요?'));
      const group=row(...[10,25,45].map(n=>{
        const b=button(n+'분',()=>{minutes=n;render(true);},'','mrMin'+n);b.setAttribute('aria-pressed',String(n===minutes));return b;
      }));
      group.classList.add('mrSplit');
      panel.append(group,button(minutes+'분 같이 할 친구 모집',()=>act('propose',{minutes}),'mrMain','mrPropose'),
        hint('각자 할 일을 고르고 준비해요. 2명 이상 준비하면 같은 시각에 시작할 수 있어요.'));
      if(members.length<6)panel.append(button('＋ 친구 초대하기',()=>switchTo('friends')));
    }else{
      const proposal=room.proposal,group=members.filter(ready);
      const line=row(title(room.minutes+'분 집중 모집'),node('strong','',null,'mrDeadline'));
      panel.append(line,hint((group.length?group.map(m=>m.name).join(' · ')+' 준비 완료':'아직 준비한 친구가 없어요.')+'  /  6명'));
      if(ready(self)){
        panel.append(node('strong',tasks.find(t=>t.id===self.task)?.body||'내 할 일'),
          button('✓ 준비 취소',()=>act('ready',{proposal,task:null}),'','mrUnready'));
        const go=button(group.length>=2?group.length+'명 함께 시작':'친구의 준비를 기다려요',()=>act('start',{proposal},'같이 시작했어요!'),'mrMain','mrStart');
        go.disabled=group.length<2;panel.append(go,hint('방을 닫으면 준비가 풀려요. 시작 후에는 방을 나가도 돼요.'));
      }else{
        if(tasks.length){
          const picker=select('mrTask','내 할 일',tasks.map(t=>[t.id,t.body]),task);
          task=picker.value;picker.onchange=()=>task=picker.value;
          panel.append(node('strong','이번에 집중할 내 할 일'),picker,
            button('준비 완료',()=>act('ready',{proposal,task:picker.value}),'mrMain','mrReady'));
        }
        const add=field('mrAddBody','새로 할 일 적기',90,taskDraft);
        add.oninput=()=>taskDraft=add.value;
        const save=button('추가',async()=>{
          if(!add.value.trim())return add.focus();
          const id=crypto.randomUUID();
          if(await sendTask('add',id,add.value.trim())){
            task=id;taskDraft='';render(true);
          }else status(taskStatus.textContent);
        },'','mrAdd');
        add.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)save.click();};
        panel.append(row(add,save),hint('새 할 일은 기존 공유 목록에 올라가요. 비공개 목표는 이름을 공유하지 않아요.'));
      }
      if([room.founder,room.leader].includes(uid()))panel.append(button('모집 취소',()=>act('cancel',{proposal}),'mrQuiet'));
    }
    panel.append(node('div','완주하면 1분당 $10 · 모두 끝내면 각자 $50 더! 끝나고 5분간 함께 쉬어요.','mrBonus'));
  }
  function friends(){
    const {room,members}=state;
    const choices=Array.from(new Map([...studyMembers,...people].map(p=>[p.id,p])).values()).filter(p=>p.id!==uid()&&!members.some(m=>m.id===p.id));
    panel.append(row(title('우리 방 메이트  '+members.filter(m=>m.seat).length+'/6'),button('새로고침',loadPeople,'mrQuiet')));
    if(members.length<6){
      if(choices.length){
        const who=select('mrPeer','초대할 친구',choices.map(p=>[p.id,p.name+' @'+p.username]));
        panel.append(row(who,button('초대',()=>act('invite',{peer:who.value},'메이트 탭으로 초대를 보냈어요.'),'mrMain','mrInvite')));
      }else panel.append(hint('초대할 수 있는 다른 계정이 아직 없어요.'));
    }
    for(const m of members){
      const info=node('div');
      info.append(node('strong',(m.seat?m.seat+'  ':'')+m.name+(m.id===uid()?' (나)':'')),
        hint(!m.seat?'초대 중':(m.here?m.away?'다른 탭에 있어요':ready(m)?'준비 완료':'접속 중':'자리 비움')+(m.mood!=null?' · '+moods[m.mood][0]+' '+moods[m.mood][1]:'')));
      const line=row(info);line.classList.add('mrPerson');
      if(!m.seat){
        if([m.inviter,room.founder].includes(uid()))line.append(button('취소',()=>act('revoke',{peer:m.id})));
      }else if(m.id!==uid()){
        line.append(button('💛',()=>act('note',{peer:m.id,stamp:'heart',body:'오늘도 와 줘서 고마워. 내가 응원할게!'},'응원을 보냈어요.'),'mrHeart'),
          button('쪽지',()=>{recipient=m.id;switchTo('notes');},'mrPrivate'));
        line.querySelector('.mrHeart').setAttribute('aria-label',m.name+'님 응원하기');
      }
      panel.append(line);
    }
    panel.append(hint('빈자리 번호를 누르면 내 지정석이 바뀌어요. 화분은 전원 성공 1회, 3회, 6회에 자라요.'));
    if(room.founder===uid())panel.append(deleteButton(room));
    else panel.append(button('멤버에서 탈퇴',()=>{
      if(confirm('이 방에서 탈퇴할까요? 다시 오려면 초대가 필요해요. 방 가구와 기존 쪽지는 남아요.'))act('leave');
    },'mrQuiet'));
  }
  function mail(){
    const {members,notes}=state;
    panel.append(title('우리 방에 한마디'));
    const who=select('mrTo','쪽지 받는 사람',[['','방 전체에 보내기'],...members.filter(m=>m.seat&&m.id!==uid()).map(m=>[m.id,m.name+'님에게만'])],recipient);
    recipient=who.value;who.onchange=()=>recipient=who.value;panel.append(who);
    async function post(stamp,body){
      if(!body.trim())return;
      if(await act('note',{stamp,body,peer:recipient||null},'보냈어요.')){
        if(stamp==='letter')draft='';
        render(true);
      }
    }
    const input=field('mrLetter','오늘도 고생 많았어!',100,draft);input.oninput=()=>draft=input.value;
    input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)post('letter',input.value);};
    panel.append(row(input,button('전송',()=>post('letter',input.value),'mrMain','mrSend')),
      row(button('💛 응원',()=>post('heart','한 걸음씩 해 보자. 옆에서 응원할게!')),
        button('☕ 휴식',()=>post('cup','우선 따뜻한 한 모금, 잠깐 쉬어도 돼.')),
        button('🔔 콜',()=>post('call','지금 같이 한 판 할래?'))));
    if(!notes.length)panel.append(hint('친구가 퇴근하면 읽을 수 있게 첫 쪽지를 남겨 보세요.'));
    for(const n of notes){
      const el=node('div',null,'mrNote');
      const to=n.recipient?(n.recipient===uid()?' · 나에게만':' → '+(members.find(m=>m.id===n.recipient)?.name||'친구')):' · 전체';
      el.append(node('small',stamp[n.stamp]+' '+n.name+to+'  '+new Date(n.created).toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'})),node('div',n.body));
      panel.append(el);
    }
  }
  function report(){
    const {stats:{wins,minutes,history,week},room:{target}}=state;
    panel.append(title('함께한 일주일'),hint('전원이 끝까지 집중한 시간을 모았어요. 스탠포드 기준 월요일부터 새로 시작해요.'));
    const total=history.reduce((n,h)=>n+h.minutes,0);
    panel.append(node('strong','이번 주 '+total+'분 · '+history.length+' / '+target+'회'+(history.length>=target?'  ✓ 성공!':'')));
    const chart=node('div',null,'mrWeek');
    const amounts=Array.from({length:7},(_,i)=>{
      const day=new Date(Date.parse(week)+i*86400000).toISOString().slice(0,10);
      return history.filter(h=>h.day===day).reduce((n,h)=>n+h.minutes,0);
    });
    amounts.forEach((n,i)=>{
      const col=node('div'),bar=node('i');
      bar.style.height=(n?Math.ceil(n/Math.max(...amounts)*65):2)+'px';
      col.append(node('span',n?n+'분':'·'),bar,node('b','월화수목금토일'[i]));chart.append(col);
    });
    const next=[1,3,6].find(x=>x>wins);
    panel.append(chart,title('우리 사이 · '+(wins>=6?'꽃이 핀 메이트':wins>=3?'단짝 메이트':wins?'새싹 메이트':'첫 만남')),
      node('div','지금까지 '+wins+'회, '+minutes+'분을 함께했어요. '+(next?'앞으로 '+(next-wins)+'번 더 성공하면 창가 화분이 자라요.':'함께 키운 화분에 꽃이 피었어요!'),'mrBonus'),
      button('주간 도전 바꾸기',()=>switchTo('board')),button('집중으로 돌아가기',()=>switchTo('focus'),'mrMain'));
  }
  function board(){
    const {goal,next_meet,theme,revision}=state.room;
    boardDraft={revision};
    const goalInput=field('mrPlan','예) 이번 주에 함께 세 번 집중하기',62,goal);
    const meet=field('mrNext','예) 수요일 저녁 8시',36,next_meet);
    const target=select('mrTarget','주간 도전',[1,2,3,4,5,6,7,10].map(n=>[n,'주 '+n+'회 함께 집중']),state.room.target);
    const color=select('mrTheme','창밖 풍경',[[0,'노을 진 캠퍼스'],[1,'햇살 가득한 오후'],[2,'달빛 아래 서재']],theme);
    panel.append(title('우리 방 칠판'),node('strong','이번 주 목표'),goalInput,node('strong','주간 도전'),target,node('strong','다음 모임'),meet,
      node('strong','창밖 풍경'),color,row(button('취소',()=>switchTo('focus')),button('함께 쓰는 칠판 저장',async()=>{
        if(await act('board',{goal:goalInput.value,meet:meet.value,theme:+color.value,target:+target.value,revision},'칠판에 적었어요.'))switchTo('focus');
        else if(state.room.revision!==revision)switchTo('board');
      },'mrMain','mrSaveBoard')),hint('누구나 수정할 수 있어요. 월요일에 목표와 이번 주 횟수가 초기화돼요.'));
  }
  const canPlace=i=>selected&&permitted(selected.sku,i)&&!state.pieces.some(p=>p.slot===i);
  async function place(slot){
    const item=selected;
    if(!item||busy)return;
    const product=ikeaCatalog.byId[item.sku];
    if(!item.id&&!confirm('내 게임 머니 '+dollars(product.cents)+'로 '+product.name+'을(를) 이 방에 살까요? 방에 남아 모두가 사용해요.'))return;
    const data=item.id?{id:item.id,sku:item.sku,slot,previous:item.slot}:{id:crypto.randomUUID(),slot,sku:item.sku,price:product.cents};
    if(await act('piece',data,slot===null?'방 보관함에 넣었어요.':'우리 방에 놓았어요.')){
      selected=null;render(true);
    }
  }
  function design(){
    panel.append(row(title('우리 방 꾸미기'),node('strong',dollars(phoneStatus?.balanceCents||0))));
    if(selected){
      const p=ikeaCatalog.byId[selected.sku],count=slots.filter((_,i)=>canPlace(i)).length;
      panel.append(node('strong',p.name+'  ·  '+(selected.id?'방 보유':dollars(p.cents))),
        hint(count?'그림에서 ＋를 눌러 놓을 곳을 고르세요.':'빈자리가 없어요. 먼저 다른 가구를 보관해 주세요.'),
        button('선택 취소',()=>{selected=null;render(true);},'','mrDeselect'));
      if(selected.id&&selected.slot!==null)panel.append(button('보관함에 넣기',()=>place(null),'mrMain','mrStore'));
      return;
    }
    const nav=row();nav.classList.add('mrCategories');
    for(const [key,name] of Object.entries({owned:'보유',...types})){
      const b=button(name,()=>{category=key;render(true);},'','mrCat'+key);
      b.setAttribute('aria-pressed',String(category===key));nav.append(b);
    }
    const owned=category==='owned';
    panel.append(nav,hint(owned?'방 멤버라면 누구나 옮기거나 보관할 수 있어요.':'내 게임 머니로 사면 이 방에 남아요. 구매 전에 위치와 가격을 확인해요.'));
    const grid=node('div',null,'mrShop');panel.append(grid);
    const list=owned?state.pieces:products(category).map(p=>({sku:p.id}));
    if(!list.length)panel.append(hint('보유한 가구가 없어요. 다른 탭에서 골라 보세요.'));
    for(const item of list){
      const p=ikeaCatalog.byId[item.sku],type=owned?Object.keys(types).find(t=>products(t).includes(p)):category;
      const cv=node('canvas');cv.width=74;cv.height=52;
      paintPixelCanvas(cv,()=>mateArt.item(item.sku,type,37,type==='rug'||type==='wall'?26:49,type==='rug'?70:46,type==='rug'?36:46));
      const b=button('',()=>{selected=item;panel.scrollTop=0;render(true);},'mrProduct');
      b.append(cv,node('span',p.name),node('strong',owned?item.slot===null?'보관 중':'배치 중':dollars(p.cents)));
      grid.append(b);
    }
  }
  return {lobby,greeting,unread};
})();
