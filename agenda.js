// Personal schedules use the same Pacific civil day as the planner and rewards.
const agendaUI=(()=>{
  const side=$('agendaSide'),full=$('agenda'),sheet=$('agendaSheet'),notice=$('agendaNotice');
  const days='월화수목금토일',base={Research:'#875bc4',Meeting:'#3977ba',Personal:'#c75c8e',Workout:'#cb681d',Study:'#348064',Deadline:'#c64340'};
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const iso=t=>new Date(t).toISOString().slice(0,10);
  const add=(d,n)=>iso(Date.parse(d)+n*86400000);
  const dow=d=>(new Date(d).getUTCDay()+6)%7, monday=d=>add(d,-dow(d));
  const month=d=>d.slice(0,7)+'-01', range=d=>monday(month(d));
  const short=d=>+d.slice(5,7)+'월 '+ +d.slice(-2)+'일';
  const pad=n=>String(n).padStart(2,'0'),time=m=>pad(Math.floor(m/60))+':'+pad(m%60);
  const minutes=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
  const clock=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  function campusNow(){
    const [date,t]=clock.format(Date.now()+studyClockOffset).split(' ');
    return {day:date,min:minutes(t)};
  }
  const today=()=>campusNow().day;
  const btn=(act,label,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-a="'+act+'" '+attrs+'>'+label+'</button>';
  const attr=(name,val)=>'data-'+name+'="'+esc(val)+'"';
  const opt=(v,name,selected)=>'<option value="'+esc(v)+'"'+(v===selected?' selected':'')+'>'+esc(name)+'</option>';
  const asList=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const nameOf=p=>campusPlaces[p]?.name||'';
  const titleDay=d=>short(d)+' ('+days[dow(d)]+')';
  const call=(action,p={})=>api('/calendar',{...p,action,op:'agenda',owner:account?.id});
  const uuid=()=>crypto.randomUUID();
  const mine=()=>studyTasks.filter(t=>t.mine);
  const tint=e=>'style="--tone:'+e.color+'"';
  const series=id=>state?.series.find(s=>s.id===id);
  const categories=()=>new Map([...Object.entries(base),...(state?.categories||[]).map(c=>[c.label,c.color])]);
  let date=today(),mode='week',state=null,loaded='',seq=0,edit=null,drag=null,working=false,signature='',alertTimer,report=null,reportId=0;
  let byDay=new Map(),events=[],upcoming=[],alerts=[],lastRead=0,seenInvites=null,lastDay=today();
  const at=d=>byDay.get(d)||[];
  const activeSide=()=>!$('planner').hidden&&!side.hidden;
  const key=e=>e.id+'_'+e.original, get=k=>[...events,...upcoming].find(e=>key(e)===k);
  const keyAttr=e=>attr('event',key(e));
  const count=list=>list.filter(i=>i.done).length;
  function untimed(d){
    const linked=new Set(at(d).map(e=>e.task));
    return mine().filter(t=>!linked.has(t.id)&&((!t.scope&&d===today())||(t.scope==='day'&&t.period===d)));
  }
  function status(message){
    const box=sheet.open?$('aqError'):full.open?$('aqStatus'):null;
    if(box)box.textContent=message;else toast(message);
  }
  async function refresh(force=false){
    if(!account)return;
    const token=++seq, owner=account.id, from=range(date);
    try{
      const next=await call('read',{day:from});
      if(token!==seq||owner!==account?.id||from!==range(date))return;
      const sig=JSON.stringify({...next,now:0});
      lastRead=Date.now();
      if(!force&&sig===signature&&from===loaded){tick();return;}
      signature=sig;loaded=from;state=next;
      const map=new Map(next.series.map(e=>[e.id,e]));
      const join=o=>({...map.get(o.id),...o});
      const sessions=(next.focus||[]).map((f,i)=>({
        ...f,id:'session-'+i,original:f.day,focus:true,done:true,color:'#b33743',
        title:'🍅 '+f.minutes+'분 완료 · '+f.title,start:Math.max(0,f.end-f.minutes),duration:Math.max(1,Math.min(f.end,f.minutes))
      }));
      events=[...next.items.map(join),...sessions].sort((a,b)=>a.start-b.start);upcoming=next.upcoming.map(join);byDay=new Map();
      for(const e of events){if(!byDay.has(e.day))byDay.set(e.day,[]);byDay.get(e.day).push(e);}
      const fresh=next.invites.filter(i=>!seenInvites?.has(i.id+':'+i.revision));
      seenInvites=new Set(next.invites.map(i=>i.id+':'+i.revision));
      if(fresh.length)announce('일정 초대',fresh[0].partner+' · '+fresh[0].title,()=>open('invites'));
      draw();tick();
    }catch(err){
      if(token!==seq)return;
      if(full.open&&!state)full.innerHTML='<div class="aq-wait">'+btn('retry','다시 시도')+btn('close','닫기')+'<p id="aqStatus"></p></div>';
      if(!state)side.innerHTML='<p>일정을 불러오지 못했어요.</p>'+btn('retry','다시 시도');
      if(activeSide()||full.open)status(err.message);
    }
  }
  async function mutate(action,p,close=true){
    if(working)return false;
    working=true;const owner=account?.id;
    try{
      const result=await call(action,p);
      if(owner!==account?.id)return false;
      if(close)sheet.close();
      report=null;reportId++;
      if((action==='save'||action==='move')&&p.day){
        date=p.day;
        for(const root of [full,side]){root.dataset.jump=String(p.start);root.dataset.fresh='yes';}
      }
      await refresh(true);
      if(result.won)announce('7일 연속 달성','내 가구에 새싹 무드등이 도착했어요!',()=>open('habits'));
      return true;
    }catch(e){status(e.message);if(e.status===409)refresh(true);return false;}
    finally{working=false;}
  }
  function whenSigned(fn){
    if(account)return fn();
    $('authDialog').addEventListener('close',()=>{if(account)fn();},{once:true});openAccount();
  }
  function open(view='week',d=date){
    whenSigned(()=>{
      keys={};message.blur();log.hidden=true;
      if(sheet.open)sheet.close();
      if(!full.open)full.showModal();
      navigate(d,view,true);
    });
  }
  function navigate(d,view=mode,force=false){
    if(!/^20\d\d-/.test(d))return;
    const reset=d!==date||mode!==view;
    date=d;mode=view;
    if(reset){report=null;reportId++;full.dataset.fresh='yes';side.dataset.fresh='yes';}
    if(!state||loaded!==range(d)){
      if(full.open)full.innerHTML='<div class="aq-wait">일정 불러오는 중…'+btn('close','닫기')+'<p id="aqStatus"></p></div>';
      refresh(true);
    }else{draw();if(force||Date.now()-lastRead>12000)refresh();}
  }
  function moveDate(dir){
    const view=full.open?mode:'day';
    if(view==='month'){
      const dt=new Date(month(date));dt.setUTCMonth(dt.getUTCMonth()+dir);navigate(iso(dt));
    }else navigate(add(date,dir*(['week','habits'].includes(view)?7:1)));
  }
  function nav(){
    return btn('prev','‹','aq-round','aria-label="이전"')+btn('today','오늘','aq-today')+btn('next','›','aq-round','aria-label="다음"');
  }
  function weekStrip(){
    return '<div class="aq-strip">'+asList(7,i=>{
      const d=add(monday(date),i);
      return btn('select','<small>'+days[i]+'</small><b>'+ +d.slice(-2)+'</b>'+(at(d).length?'<i></i>':''),d===date?'selected':d===today()?'now':'',attr('day',d));
    })+'</div>';
  }
  function blocks(list){
    // Split only overlapping intervals into columns, ending each group at its last edge.
    const groups=[];
    for(const e of list){
      const end=e.start+Math.max(28,e.duration);
      let g=groups.at(-1);
      if(!g||g.end<=e.start){g={end,cols:[],list:[]};groups.push(g);}
      let lane=g.cols.findIndex(v=>v<=e.start);if(lane<0)lane=g.cols.length;
      g.cols[lane]=end;g.end=Math.max(g.end,end);g.list.push({e,lane});
    }
    return groups.map(g=>g.list.map(({e,lane})=>{
      const w=100/g.cols.length, desc=e.focus?time(e.end)+' 완료':time(e.start)+' – '+time(e.start+e.duration);
      const extra=e.place?' · '+nameOf(e.place):'';
      return '<button class="aq-block '+(e.focus?'aq-focus ':e.done?'done ':'')+(e.duration<46?'thin':'')+'" data-a="event" '+keyAttr(e)+
        ' title="'+esc(e.title+' · '+desc+extra)+'" style="--tone:'+e.color+';top:'+e.start/14.4+'%;height:'+e.duration/14.4+'%;left:'+w*lane+'%;width:calc('+w+'% - 4px)">'+
        '<b>'+(e.done&&!e.focus?'✓ ':'')+esc(e.title)+'</b><small>'+desc+esc(extra)+'</small></button>';
    }).join('')).join('');
  }
  function timeline(week=false){
    const first=week?monday(date):date, n=week?7:1;
    return '<div class="aq-scroll '+(week?'aq-week':'')+'"><div class="aq-schedule">'+
      (week?'<div class="aq-headrow"><span>PT</span>'+asList(7,i=>{
        const d=add(first,i);
        return btn('date',days[i]+' <b>'+ +d.slice(-2)+'</b>',d===today()?'today':'',attr('day',d));
      })+'</div>':'')+
      '<div class="aq-columns"><div class="aq-scale">'+asList(24,h=>'<span>'+pad(h)+':00</span>')+'</div>'+
      asList(n,i=>{
        const d=add(first,i);
        return '<div class="aq-lane" data-day="'+d+'">'+blocks(at(d))+(d===today()?'<div class="aq-now"><span></span></div>':'')+'</div>';
      })+'</div></div></div>';
  }
  function tasks(){
    const list=untimed(date);
    return '<details class="aq-loose" '+(list.length?'open':'')+'><summary>시간 미정 <b>'+list.length+'</b></summary><div>'+
      (list.map(t=>btn('task',(t.done?'✓ ':'＋ ')+esc(t.body),'',attr('id',t.id))).join('')||'<small>할 일을 선택하면 시간을 지정할 수 있어요.</small>')+'</div></details>';
  }
  function progress(){
    const all=[...at(date).filter(e=>!e.focus),...untimed(date)],done=count(all);
    return '<div class="aq-progress"><span>완료 '+done+' / '+all.length+'</span><meter min="0" max="'+(all.length||1)+'" value="'+done+'"></meter>'+btn('new','＋ 일정','aq-main')+'</div>';
  }
  function monthGrid(){
    const start=range(date),m=date.slice(0,7);
    const n=add(start,35).startsWith(m)?42:35;
    return '<div class="aq-month" style="--rows:'+n/7+'"><div class="aq-weekdays">'+[...days].map(c=>'<span>'+c+'</span>').join('')+'</div>'+
      asList(n,i=>{
        const d=add(start,i),list=at(d),shown=innerWidth<=660||innerHeight<850||n===42?2:3;
        return '<div class="aq-cell '+(!d.startsWith(m)?'outside ':'')+(d===today()?'today ':'')+(d===date?'chosen':'')+'" data-a="date" data-day="'+d+'">'+
          btn('date',+d.slice(-2),'aq-num',attr('day',d)+' aria-label="'+titleDay(d)+'"')+
          list.slice(0,shown).map(e=>'<button class="aq-mini '+(e.focus?'aq-focus':e.done?'done':'')+'" data-a="event" '+keyAttr(e)+' '+tint(e)+' title="'+esc(e.title)+'"><small>'+time(e.focus?e.end:e.start)+'</small> '+esc(e.title)+'</button>').join('')+
          (list.length>shown?'<small>+'+(list.length-shown)+'</small>':'')+'</div>';
      })+'</div>';
  }
  function habits(){
    const from=monday(date),ticks=new Set(state.ticks.map(r=>r.habit+r.day));
    const list=state.habits.filter(h=>!h.retired||h.retired>from);
    return '<section class="aq-page"><div class="aq-intro"><h3>나의 습관</h3><p>'+
      (state.prize?'새싹 무드등을 받았어요. Studio의 내 가구에서 확인하세요.':'같은 습관을 7일 연속 지키면 내 방에 놓을 새싹 무드등을 받아요.')+
      '</p></div><div class="aq-habits"><strong>이번 주</strong>'+asList(7,i=>{
        const d=add(from,i);return '<b class="'+(d===today()?'aq-current':'')+'">'+days[i]+'<br>'+ +d.slice(-2)+'</b>';
      })+list.map(h=>{
        let streak=0,d=ticks.has(h.id+today())?today():add(today(),-1);
        while(ticks.has(h.id+d)){streak++;d=add(d,-1);}
        return '<div><strong>'+esc(h.title)+'</strong><small>'+streak+'일 연속</small>'+(!h.retired?btn('retire','그만하기','aq-link',attr('id',h.id)):'')+'</div>'+
          asList(7,i=>{
            const day=add(from,i),checked=ticks.has(h.id+day);
            return btn('tick',checked?'✓':'',checked?'aq-checked':'',attr('id',h.id)+' aria-label="'+esc(h.title)+' '+day+'" aria-pressed="'+checked+'" '+(day!==today()||h.retired?'disabled':''));
          });
      }).join('')+'</div><form id="aqHabitForm"><input aria-label="새 습관" required maxlength="32" placeholder="예를 들어 매일 논문 한 편 읽기"><button class="aq-main">습관 추가</button></form></section>';
  }
  function invites(){
    const card=e=>{
      const owner=e.owner===account.id,incoming=!owner&&e.status==='pending';
      const labels={accepted:'함께하는 일정',declined:'거절됨',pending:owner?'답변 기다리는 중':'받은 초대'};
      return '<article class="aq-invite" '+tint(e)+'><div><small>'+labels[e.status]+' · '+esc(e.partner)+' @'+esc(e.login)+'</small><h3>'+esc(e.title)+'</h3><p>'+titleDay(e.day)+' · '+time(e.start)+' – '+time(e.start+e.duration)+
        (e.place?' · '+esc(nameOf(e.place)):'')+(e.cadence==='once'?'':' · '+(e.cadence==='daily'?'매일':'매주')+(e.until_day?' '+e.until_day+'까지':''))+'</p></div><div class="aq-actions">'+
        (incoming?btn('decline','거절','',attr('id',e.id))+btn('accept','수락','aq-main',attr('id',e.id)):
          btn('date','달력에서 보기','',attr('day',e.day)))+'</div></article>';
    };
    const list=[...state.invites,...state.series.filter(e=>e.peer).reverse()];
    return '<section class="aq-page"><div class="aq-intro"><h3>친구와 약속 잡기</h3><p>친구가 공유한 시간대를 보고 초대하세요. 수락하면 두 사람의 달력에 함께 표시돼요.</p>'+
      btn('invite','＋ 친구 초대','aq-main')+'</div>'+list.map(card).join('')+'</section>';
  }
  function recap(){
    if(!report||report.day!==date)return '<section class="aq-page">하루를 정리하는 중…</section>';
    const {cash,tasks,weekly,stay}=report, list=at(date).filter(e=>!e.focus),n=cash.minutes||0;
    const stats=[['집중 시간',Math.floor(n/60)+'시간 '+n%60+'분'],['완료한 할 일',(tasks.finished||0)+' / '+tasks.total],
      ['획득한 돈','$'+(cash.total||0).toLocaleString()],['이번 주 목표',weekly+' / 3'],['완료한 일정',count(list)+' / '+list.length],
      ['가장 오래 머문 곳',stay?nameOf(stay.place)+' · '+Math.floor(stay.seconds/60)+'분':'기록 없음']];
    return '<section class="aq-page"><div class="aq-intro"><h3>'+esc(account.name)+'님의 하루</h3><p>'+titleDay(date)+' · 스탠포드 시간</p></div><div class="aq-stats">'+
      stats.map(([l,v])=>'<div><span>'+l+'</span><strong>'+esc(v)+'</strong></div>').join('')+'</div><h3>내일 가장 중요한 일은 무엇인가요?</h3>'+
      btn('tomorrowNew','내일 일정 적기','aq-main')+
      (list.some(e=>!e.done)?'<h3 class="aq-unfinished">미완료 일정</h3>':'')+
      list.filter(e=>!e.done).map(e=>btn('event',time(e.start)+'　'+esc(e.title),'aq-remain',keyAttr(e))).join('')+'</section>';
  }
  function fill(root,html){
    const old=root.querySelector('.aq-scroll,.aq-page'),pos=old&&[old.scrollTop,old.scrollLeft];
    const fresh=!!root.dataset.fresh;delete root.dataset.fresh;
    const monthScroll=root.querySelector('.aq-month')?.scrollTop;
    if(root.contains(notice))document.body.append(notice);
    root.innerHTML=html;
    const monthView=root.querySelector('.aq-month');
    if(monthView){
      if(monthScroll!==undefined&&!fresh)monthView.scrollTop=monthScroll;
      else monthView.querySelector('.chosen')?.scrollIntoView({block:'nearest'});
    }
    const sc=root.querySelector('.aq-scroll,.aq-page');
    if(sc&&pos&&!fresh){sc.scrollTop=pos[0];sc.scrollLeft=pos[1];}
    else if(sc?.classList.contains('aq-scroll')){
      const now=campusNow(),first=at(date).find(e=>!e.done)||at(date)[0];
      const focus=root.dataset.jump!==undefined?Number(root.dataset.jump):
        first&&(date!==now.day||Math.abs(first.start-now.min)>180)?first.start:date===now.day?now.min:540;
      delete root.dataset.jump;
      sc.scrollTop=Math.max(0,sc.querySelector('.aq-columns').offsetHeight*focus/1440-sc.clientHeight*.30);
      if(sc.classList.contains('aq-week')){
        const w=sc.querySelector('.aq-lane').offsetWidth;
        sc.scrollLeft=Math.max(0,dow(date)-Math.floor((sc.clientWidth-60)/w/2))*w;
      }
    }
  }
  function draw(){
    if(!state||drag)return;
    const unread=state.invites.length;
    if(full.open&&mode==='invites')alerts=alerts.filter(a=>a.title!=='일정 초대');
    if(full.open&&mode==='report')alerts=alerts.filter(a=>a.title!=='오늘의 리포트');
    if(activeSide()){
      fill(side,'<div class="aq-side-head"><strong>'+titleDay(date)+'</strong>'+nav()+'</div>'+weekStrip()+
        '<div class="aq-views">'+btn('week','주간 크게')+btn('month','월간 크게')+btn('habits','습관')+btn('invites','초대'+(unread?' '+unread:''))+'</div>'+
        progress()+timeline()+tasks());
    }
    if(full.open){
      const tabs={day:'일간',week:'주간',month:'월간',habits:'습관',invites:'초대'+(unread?' '+unread:''),report:'리포트'};
      const label=['week','habits'].includes(mode)?short(monday(date))+' – '+short(add(monday(date),6)):mode==='month'?+date.slice(5,7)+'월':titleDay(date);
      const html='<div class="aq-bar"><h2>나의 일정</h2><span>스탠포드 시간</span>'+btn('new','＋ 일정','aq-main')+btn('close','×','aq-x','aria-label="닫기"')+'</div>'+
        '<div class="aq-tools"><div class="aq-period"><strong>'+date.slice(0,4)+'년 '+label+'</strong>'+(mode==='invites'?'':nav())+'</div>'+
        '<div class="aq-tabs">'+Object.entries(tabs).map(([k,v])=>btn(k,v,k===mode?'selected':'')).join('')+'</div></div>'+
        '<div id="aqStatus" role="status"></div>'+({month:monthGrid,week:()=>timeline(true),day:()=>progress()+timeline()+tasks(),habits,invites,report:recap}[mode])()+
        '<div class="aq-foot">'+(mode==='week'||mode==='day'?'빈 곳을 눌러 일정을 추가하고, 일정을 끌어 시간을 바꿔 보세요.':mode==='month'?'날짜를 누르면 하루 일정이 열려요.':'')+
        btn('activity','활동 기록','aq-link')+'</div>';
      const draft=$('aqHabitForm')?.querySelector('input');
      if(draft&&draft===document.activeElement)return;
      fill(full,html);
      if(mode==='report'&&!report){
        const token=++reportId,d=date;
        call('report',{day:d}).then(data=>{
          if(token===reportId&&d===date&&account){report={...data,day:d};draw();}
        }).catch(e=>status(e.message));
      }
    }
    updateClock();
  }
  function show(html){
    sheet.innerHTML=html;
    if(!sheet.open)sheet.showModal();sheet.scrollTop=0;
  }
  const sheetTitle=t=>'<div class="aq-sheet-head"><h2 id="aqTitle">'+t+'</h2>'+btn('dismiss','×','aq-x','aria-label="닫기"')+'</div>';
  const errorRow='<div id="aqError" role="alert"></div>';
  function describe(e){
    edit=e;
    if(e.focus){
      show(sheetTitle('뽀모도로 완료')+'<div class="aq-detail" '+tint(e)+'><small>집중 기록 · 자동 저장</small><h3>'+esc(e.title)+'</h3><p>'+titleDay(e.day)+' · '+time(e.end)+' 완료</p></div>');
      return;
    }
    const own=e.owner===account.id,seriesItem=e.cadence!=='once';
    const member=e.peer?' · '+esc(e.partner)+' ('+({accepted:'수락',pending:'초대 중',declined:'거절'}[e.status])+')':'';
    show(sheetTitle('일정 보기')+'<div class="aq-detail" '+tint(e)+'><small>'+esc(e.category)+' · '+(e.shared?'공개':e.busy?'시간대 공유':'비공개')+'</small><h3>'+esc(e.title)+'</h3>'+
      '<p>'+titleDay(e.day)+'　'+time(e.start)+' – '+time(e.start+e.duration)+'</p><p>'+esc(nameOf(e.place))+member+'</p>'+
      '<p>'+(seriesItem?(e.cadence==='daily'?'매일':'매주')+' 반복 · ':'')+(e.reminder===-1?'알림 없음':(e.reminder?e.reminder+'분 전':'시작 시간')+' 알림')+'</p></div>'+
      '<div class="aq-actions">'+btn('check',e.done?'완료 취소':'✓ 완료','aq-main')+(e.place?btn('go',esc(nameOf(e.place))+'로 이동'):'')+
      (own&&!e.done?btn('tomorrow','다음 날로 넘기기'):'')+'</div>'+
      (!e.done?'<h3>뽀모도로</h3><div class="aq-actions">'+[10,25,45].map(n=>btn('focus',n+'분','',attr('minutes',n))).join('')+
        '</div><p class="aq-help">'+(e.task?'연결한 공유 할 일로 집중해요.':'친구들에게는 ‘일정 집중’이라는 이름과 타이머만 보여요.')+'</p>':'')+
      '<div class="aq-bottom">'+(own?btn('delete',seriesItem?'전체 삭제':'삭제','aq-danger')+(seriesItem?btn('skip','이번만 건너뛰기'):'')+btn('edit',seriesItem?'반복 일정 수정':'수정','aq-main'):btn('leave','참여 취소','aq-danger'))+'</div>'+errorRow);
  }
  function editor(e=null,day=date,start=null,task=null,invite=false){
    edit=e;
    const rule=e&&series(e.id),first=rule?.day||day;
    const now=campusNow(),initial=rule?.start??start??(day===now.day?Math.min(1380,Math.ceil((now.min+1)/30)*30):540);
    const category=rule?.category||'Study',color=rule?.color||base.Study;
    const linked=task?.id||rule?.task;
    const peer=rule?.peer||'';
    const people=state.people.map(p=>opt(p.id,p.name+' @'+p.username,peer)).join('');
    const end=Math.min(1440,initial+(rule?.duration||60));
    show(sheetTitle(e?'일정 수정':invite?'친구 초대':'새 일정')+
      '<form id="aqEditor"><label class="wide">일정 이름<textarea name="title" maxlength="90" required rows="3" placeholder="무엇을 할 예정인가요?">'+esc(rule?.title||task?.body)+'</textarea></label>'+
      '<label class="wide">날짜<input name="day" type="date" min="2000-01-01" max="2099-12-31" required value="'+first+'"></label>'+
      '<label>시작<input name="start" type="time" required value="'+time(initial)+'"></label>'+
      '<label>종료<input name="end" type="time" required value="'+time(end%1440)+'"></label>'+
      '<label>카테고리<select name="category">'+[...categories()].map(([k])=>opt(k,k,category)).join('')+'<option value="">＋ 직접 만들기</option></select></label>'+
      '<label>표시 색상<input type="color" name="color" value="'+color+'"></label>'+
      '<label class="wide" id="aqCustom" hidden>새 카테고리<input maxlength="18" name="custom" placeholder="카테고리 이름"></label>'+
      '<label>반복<select name="cadence">'+[['once','한 번'],['daily','매일'],['weekly','매주']].map(([v,l])=>opt(v,l,rule?.cadence||'once')).join('')+'</select></label>'+
      '<label>알림<select name="reminder">'+[-1,0,5,10,30].map(n=>opt(n,n<0?'없음':n===0?'시작할 때':n+'분 전',rule?.reminder??10)).join('')+'</select></label>'+
      '<label class="wide" id="aqUntil" '+(!rule||rule.cadence==='once'?'hidden':'')+'>반복 종료일 (선택)<input type="date" name="until" value="'+(rule?.until_day||'')+'"></label>'+
      '<label>장소<select name="place">'+opt('','선택 안 함','')+Object.keys(campusPlaces).filter(p=>p!=='studio').map(k=>opt(k,nameOf(k),rule?.place)).join('')+'</select></label>'+
      '<label>친구 초대<select name="peer" '+(invite?'required':'')+'>'+opt('','혼자',peer)+people+'</select></label>'+
      '<div id="aqBusy" class="wide" hidden></div>'+
      '<label class="wide">공유 할 일 연결<select name="task"><option value="">연결 안 함</option>'+(linked&&!mine().some(t=>t.id===linked)?opt(linked,'기존 목표 연결 유지',linked):'')+mine().filter(t=>!t.done||t.id===linked).map(t=>opt(t.id,t.body,linked)).join('')+'</select></label>'+
      '<label class="wide">프로필 공개 범위<select name="visibility">'+
        [['public','공개 · 제목과 시간, 장소'],['busy','바쁜 시간만 공유'],['private','비공개']].map(([v,l])=>
          opt(v,l,rule?(rule.shared?'public':rule.busy?'busy':'private'):'public')).join('')+'</select></label>'+
      '<p class="wide aq-help">'+(planState?.sharing?.agenda===0?'플래너에서 일정 공개가 꺼져 있어요. ':'')+'비공개 목표와 연결한 일정은 프로필에 보이지 않아요. 초대한 친구에게는 내용이 보여요.'+(rule?.peer?' 수정하면 다시 초대해요.':'')+(rule?.cadence&&rule.cadence!=='once'?' 반복 전체에 적용돼요.':'')+'</p>'+
      '<div class="wide">'+errorRow+'</div><div class="wide aq-bottom">'+btn('dismiss','취소')+'<button class="aq-main">저장</button></div></form>');
    const f=$('aqEditor'),v=f.elements;
    v.title.focus();
    v.category.onchange=()=>{const custom=!v.category.value;$('aqCustom').hidden=!custom;v.custom.required=custom;
      if(!custom)v.color.value=categories().get(v.category.value);else v.custom.focus();};
    v.cadence.onchange=()=>{$('aqUntil').hidden=v.cadence.value==='once';};
    v.start.onchange=()=>{if(v.start.value)v.end.value=time(Math.min(1440,minutes(v.start.value)+(rule?.duration||60))%1440);};
    v.day.onchange=v.peer.onchange=()=>availability(f);
    if(peer)availability(f);
    if(invite&&!people)$('aqError').textContent='초대할 친구가 아직 없어요.';
  }
  async function availability(form){
    const box=$('aqBusy'),v=form.elements,day=v.day.value,peer=v.peer.value;
    box.hidden=!peer||!day;if(box.hidden)return;
    box.textContent='시간을 확인하고 있어요…';
    try{
      const r=await call('busy',{day,peer});
      if(!box.isConnected||v.peer.value!==peer||day!==v.day.value)return;
      const slots=r.slots.filter(e=>e.day===day);
      let end=480,free=[];
      for(const s of slots){
        if(Math.min(s.start,1320)-end>=30)free.push([end,Math.min(s.start,1320)]);
        end=Math.max(end,s.start+s.duration);
      }
      if(1320-end>=30)free.push([end,1320]);
      box.innerHTML='<strong>친구가 공유한 바쁜 시간</strong><p>'+(slots.map(s=>time(s.start)+'–'+time(s.start+s.duration)).join(', ')||'없음')+'</p>'+
        '<small>공유 기준 빈 시간 · 비공개 일정은 제외돼요</small><div class="aq-actions">'+
        (free.map(([s,e])=>btn('slot',time(s)+'–'+time(e),'',attr('start',s)+' '+attr('end',e))).join('')||'30분 이상 비는 시간이 없어요.')+'</div>';
    }catch(e){box.textContent=e.message;}
  }
  sheet.onsubmit=async ev=>{
    ev.preventDefault();if(working)return;
    const f=ev.target,v=f.elements,values=Object.fromEntries(new FormData(f));
    const start=minutes(values.start),end=minutes(values.end)||1440;
    if(end-start<5)return status('종료는 시작보다 5분 이상 늦게 설정해 주세요.');
    if(!values.title.trim())return v.title.focus();
    if(values.cadence!=='once'&&values.until&&values.until<values.day)return status('반복 종료일을 확인해 주세요.');
    if(!values.category){
      const label=values.custom.trim();
      if(!label||categories().has(label))return status('새 카테고리 이름을 적어 주세요.');
      if(!await mutate('category',{label,color:values.color},false))return;
      values.category=label;
      v.category.add(new Option(label,label,true,true));$('aqCustom').hidden=true;
    }
    const payload={...values,busy:values.visibility==='busy',shared:values.visibility==='public',start,duration:end-start,reminder:Number(values.reminder),
      id:edit?.id||uuid(),revision:edit?.revision||0};
    if(payload.cadence==='once')payload.until='';
    await mutate('save',payload);
  };
  full.onsubmit=async e=>{
    e.preventDefault();
    if(e.target.id==='aqHabitForm'){
      const input=e.target.querySelector('input');
      if(input.value.trim()){input.blur();await mutate('habit',{id:uuid(),title:input.value.trim()});}
    }
  };
  function move(e,day,start){
    if(e.owner!==account.id)return status('초대한 사람만 옮길 수 있어요.');
    return mutate('move',{id:e.id,original:e.original,revision:e.revision,day,start});
  }
  async function focus(e,n){
    if(studyBusy||working)return;
    working=true;
    try{
      let task=e.task?mine().find(t=>t.id===e.task):mine().find(t=>!t.scope&&!t.done&&t.body==='일정 집중');
      if(e.task&&(!task||task.done))return status('연결한 할 일을 확인하거나 연결을 해제해 주세요.');
      if(!task){
        const id=uuid();
        if(!await sendTask('add',id,'일정 집중'))return status(taskStatus.textContent);
        task={id};
      }
      if(await sendTask('start',task.id,undefined,{minutes:n})){
        sheet.close();full.close();toast('집중을 시작했어요.');
      }else status(taskStatus.textContent);
    }finally{working=false;}
  }
  async function action(ev){
    if(Date.now()<suppress){ev.preventDefault();return;}
    const b=ev.target.closest('[data-a]'),lane=ev.target.closest('.aq-lane');
    if(!b&&lane){
      const r=lane.getBoundingClientRect(),m=Math.max(0,Math.min(1425,Math.floor((ev.clientY-r.y)/r.height*96)*15));
      editor(null,lane.dataset.day,m);return;
    }
    if(!b||working)return;
    const {a,day,id,event}=b.dataset,e=edit, ref=e&&{id:e.id,original:e.original,revision:e.revision};
    if(['day','week','month','habits','invites','report'].includes(a)){if(a==='report')report=null;return open(a);}
    switch(a){
      case 'prev':case 'next':return moveDate(a==='prev'?-1:1);
      case 'retry':return refresh(true);
      case 'select':return navigate(day);
      case 'date':return navigate(day,'day');
      case 'today':
        (full.open?full:side).dataset.fresh='yes';
        (full.open?full:side).dataset.jump=String(campusNow().min);
        return navigate(today());
      case 'close':return full.close();
      case 'dismiss':return sheet.close();
      case 'activity':return openCalendar(account.id,date);
      case 'new':if(state)return editor();break;
      case 'task':return editor(null,date,null,mine().find(t=>t.id===id));
      case 'invite':return editor(null,date,null,null,true);
      case 'event':if(get(event))describe(get(event));break;
      case 'check':return mutate('check',{...ref,done:!e.done});
      case 'tomorrow':return move(e,add(e.day,1),e.start);
      case 'tomorrowNew':return editor(null,add(date,1),540);
      case 'edit':return editor(e);
      case 'delete':if(confirm('이 일정을 삭제할까요? 반복 일정은 모든 날짜에서 삭제돼요.'))return mutate('delete',ref);break;
      case 'skip':return mutate('skip',ref);
      case 'focus':return focus(e,+b.dataset.minutes);
      case 'go':
        sheet.close();full.close();plannerUI.fold();$('calendarDialog').close();
        if(!$('phoneDevice').hidden)$('phoneClose').click();
        return travelTo(e.place,false);
      case 'tick':return mutate('tick',{id,day:today(),done:b.getAttribute('aria-pressed')!=='true'});
      case 'retire':if(confirm('이 습관을 그만할까요?'))return mutate('retire',{id});break;
      case 'slot':{
        const v=$('aqEditor').elements;
        v.start.value=time(+b.dataset.start);v.end.value=time(Math.min(+b.dataset.start+60,+b.dataset.end));break;
      }
      case 'leave':case 'accept':case 'decline':{
        const item=a==='leave'?e:state.invites.find(i=>i.id===id);
        if(item)await mutate('respond',{id:item.id,revision:item.revision,status:a==='accept'?'accepted':'declined'});
        break;
      }
    }
  }
  let suppress=0;
  function dragStart(ev){
    const b=ev.target.closest('.aq-block,.aq-mini');
    if(!b||ev.button!==0||working)return;
    const e=get(b.dataset.event);if(e?.owner!==account.id)return;
    drag={b,e,x:ev.clientX,y:ev.clientY,p:ev.pointerId,offset:ev.clientY-b.getBoundingClientRect().top};
    b.setPointerCapture(ev.pointerId);
  }
  function dragMove(ev){
    if(!drag||drag.p!==ev.pointerId)return;
    const {b,x,y,offset,e}=drag;
    if(!drag.active&&Math.hypot(ev.clientX-x,ev.clientY-y)<7)return;
    drag.active=true;b.classList.add('aq-drag');
    b.style.transform='translate('+(ev.clientX-x)+'px,'+(ev.clientY-y)+'px)';
    const dest=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.aq-lane,.aq-cell');
    drag.dest=null;if(!dest)return;
    const r=dest.getBoundingClientRect();
    const start=dest.classList.contains('aq-cell')?e.start:Math.min(1440-e.duration,Math.max(0,Math.round((ev.clientY-offset-r.top)/r.height*96)*15));
    drag.dest={day:dest.dataset.day,start};b.dataset.time=time(start);
  }
  function dragEnd(ev){
    if(!drag||drag.p!==ev.pointerId)return;
    const {b,active,dest,e}=drag;drag=null;b.style.transform='';b.classList.remove('aq-drag');
    if(!active)return;
    suppress=Date.now()+240;
    if(dest&&ev.type==='pointerup'&&(e.day!==dest.day||dest.start!==e.start))move(e,dest.day,dest.start);
  }
  for(const el of [full,side,sheet]){
    el.addEventListener('click',action);
    el.addEventListener('pointerdown',dragStart);
    el.addEventListener('pointermove',dragMove);
    el.addEventListener('pointerup',dragEnd);
    el.addEventListener('pointercancel',dragEnd);
  }
  function updateClock(){
    const now=campusNow();
    document.querySelectorAll('.aq-now').forEach(el=>{
      el.style.top=now.min/14.4+'%';el.firstChild.textContent=time(now.min);
    });
    $('agendaToday').textContent=+now.day.slice(-2);
    const next=upcoming.find(e=>!e.done&&(e.day>now.day||e.start+e.duration>now.min));
    const pin=$('nextEvent');
    pin.hidden=!next;
    pin.textContent=next?((next.day!==now.day?short(next.day):next.start<=now.min?'진행 중':'다음')+' · '+time(next.start)+' '+next.title):'';
    const num=(state?.invites.length||0)+alerts.filter(a=>a.title!=='일정 초대').length;
    $('agendaBadge').hidden=!num;$('agendaBadge').textContent=num||'';
    $('agendaTab').querySelector('i').hidden=!num;
  }
  function announce(title,line,fn){
    alerts.unshift({title,line,fn});alerts.length=Math.min(12,alerts.length);
    if(notice.matches(':popover-open'))notice.hidePopover();
    if(full.open&&!sheet.open)full.append(notice);
    else document.body.append(notice);
    notice.innerHTML='<strong>'+esc(title)+'</strong><span>'+esc(line)+'</span>';
    if(!notice.matches(':popover-open'))notice.showPopover();
    clearTimeout(alertTimer);alertTimer=setTimeout(()=>notice.hidePopover(),8500);
    document.dispatchEvent(new Event('palm-agenda-alert'));
  }
  function once(stamp,fn){
    const id='palm.agenda.'+account.id;
    let list=[];
    try{list=JSON.parse(localStorage.getItem(id)||'[]');}catch{}
    if(!Array.isArray(list))list=[];
    if(list.includes(stamp)||sent.has(stamp))return;
    sent.add(stamp);list.push(stamp);
    try{localStorage.setItem(id,JSON.stringify(list.slice(-120)));}catch{}
    fn();
  }
  const sent=new Set();
  function tick(){
    updateClock();
    if(!account||!state||!joined||document.hidden)return;
    const now=campusNow();
    if(now.day!==lastDay){
      if(date===lastDay)date=now.day;
      lastDay=now.day;report=null;refresh(true);return;
    }
    for(const e of upcoming){
      if(e.done||e.reminder<0)continue;
      const diff=e.start-now.min+(e.day===now.day?0:e.day===add(now.day,1)?1440:Infinity);
      if(diff<=e.reminder&&diff>0)once(key(e)+e.start+'pre',()=>announce(diff+'분 후 · '+time(e.start),e.title,()=>{open('day',e.day);describe(e);}));
      if(diff<=0&&diff>=-1)once(key(e)+e.start+'start',()=>announce('지금 시작 · '+nameOf(e.place),e.title,()=>{open('day',e.day);describe(e);}));
    }
    if(now.min>=1260)once('recap'+now.day,()=>announce('오늘의 리포트','오늘 하루를 돌아보고 내일을 계획해 보세요.',()=>open('report',now.day)));
  }
  function readAlert(){
    const alert=alerts.shift();notice.hidePopover();updateClock();
    if(alert)alert.fn();else open(state?.invites.length?'invites':'week',today());
  }
  full.addEventListener('close',()=>{
    if(full.contains(notice)){notice.hidePopover();document.body.append(notice);}
  });
  notice.onclick=readAlert;
  $('agendaApp').onclick=readAlert;
  $('nextEvent').onclick=ev=>{
    ev.stopPropagation();
    const now=campusNow(),e=upcoming.find(x=>!x.done&&(x.day>now.day||x.start+x.duration>now.min));
    if(e){open('day',e.day);describe(e);}
  };
  $('agendaTab').onclick=()=>whenSigned(()=>{date=today();side.dataset.fresh='yes';plannerUI.open('timeline');});
  document.addEventListener('palm-timeline',()=>navigate(date,mode,true));
  document.addEventListener('palm-account-change',()=>{
    ++seq;++reportId;lastSession=null;report=state=edit=seenInvites=null;signature=loaded='';date=lastDay=today();
    events=[];upcoming=[];alerts=[];sent.clear();byDay.clear();side.replaceChildren();
    sheet.close();full.close();notice.hidePopover();document.body.append(notice);
    sheet.replaceChildren();full.replaceChildren();notice.replaceChildren();updateClock();
    if(account){refresh(true);heartbeat();}
  });
  let taskSig='',lastSession=null;
  document.addEventListener('palm-planner',()=>{
    if(planState&&lastSession!==planState.lastFocusAt){
      const first=lastSession===null;
      lastSession=planState.lastFocusAt;
      if(!first){report=null;refresh(true);}
    }
    const sig=JSON.stringify(mine().map(t=>[t.id,t.done,t.body]));
    if(taskSig!==sig){taskSig=sig;report=null;if(activeSide()||full.open)draw();}
  });
  function heartbeat(){
    if(account&&joined&&!document.hidden)call('presence',{place:locationOf(me)}).catch(()=>{});
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&account){tick();heartbeat();refresh();}});
  setInterval(()=>{if(account&&!document.hidden)refresh();},30000);
  setInterval(heartbeat,60000);
  setInterval(tick,10000);
  updateClock();
  if(account)refresh(true);
  return {open};
})();
