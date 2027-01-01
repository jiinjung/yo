// Friends can browse published plans, but only their author can edit them.
const sharingUI=(()=>{
  const settings=$('shareSettings'),choices=$('shareChoices'),card=$('portraitCard'),body=$('fpBody');
  const sections={day:'일간 목표',week:'주간 목표',month:'월간 목표',agenda:'일정',focus:'뽀모도로 완료 기록'};
  const tag=(type,text,cls)=>{
    const el=document.createElement(type);
    if(text!=null)el.textContent=text;
    if(cls)el.className=cls;
    return el;
  };
  const buttons={heart:['❤️','응원해요'],good:['👍','꼭 하세요']};
  const iso=d=>new Date(d).toISOString().slice(0,10);
  const shift=(d,n)=>iso(Date.parse(d)+n*86400000);
  const short=d=>+d.slice(5,7)+'월 '+ +d.slice(-2)+'일';
  const time=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  const dateText=d=>short(d)+' ('+'일월화수목금토'[new Date(d).getUTCDay()]+')';
  const status=$('fpStatus');
  let peer='',scope='day',day='',ticket=0,signature='',previousDay='',pending=false;
  const privacyButtons=[];
  function setChoice(b,value){
    b.setAttribute('aria-pressed',String(!!value));b.textContent=value?'공개':'비공개';
  }
  for(const [key,label] of Object.entries(sections)){
    const row=tag('div'),b=tag('button');
    b.type='button';b.dataset.section=key;b.setAttribute('aria-label',label+' 공개');
    b.onclick=()=>setChoice(b,b.getAttribute('aria-pressed')!=='true');
    row.append(tag('strong',label),b);choices.append(row);privacyButtons.push(b);
  }
  $('planPrivacy').onclick=()=>{
    if(!planState?.sharing)return;
    for(const b of privacyButtons)setChoice(b,planState.sharing[b.dataset.section]);
    $('shareError').textContent='';settings.showModal();
  };
  $('shareAll').onclick=() =>privacyButtons.forEach(b=>setChoice(b,true));
  $('hideAll').onclick=() =>privacyButtons.forEach(b=>setChoice(b,false));
  $('shareCancel').onclick=()=>settings.close();
  $('shareForm').onsubmit=async e=>{
    e.preventDefault();
    if(studyBusy)return;
    const sharing=Object.fromEntries(privacyButtons.map(b=>[b.dataset.section,b.getAttribute('aria-pressed')==='true']));
    $('shareSave').disabled=true;choices.inert=true;
    $('shareAll').disabled=$('hideAll').disabled=$('shareCancel').disabled=true;
    const ok=await sendTask('sharing',null,null,{sharing});
    $('shareSave').disabled=false;choices.inert=false;
    $('shareAll').disabled=$('hideAll').disabled=$('shareCancel').disabled=false;
    if(ok){settings.close();toast('플래너 공개 설정을 저장했어요.');}
    else $('shareError').textContent=taskStatus.textContent;
  };
  function reactions(root,t,author){
    if(author===account?.id){
      const counts=[];
      if(t.hearts)counts.push('❤️ '+t.hearts);
      if(t.goods)counts.push('👍 '+t.goods);
      if(counts.length)root.append(tag('small',counts.join('　'),'goal-response'));
      return;
    }
    const strip=tag('div',null,'goal-cheers');
    for(const [value,[icon,label]] of Object.entries(buttons)){
      const b=tag('button'),selected=t.reaction===value;
      b.type='button';b.dataset.reaction=value;
      b.setAttribute('aria-pressed',String(selected));b.title=selected?'반응 취소':label;
      b.append(tag('span',icon),document.createTextNode(label),tag('b',t[value==='heart'?'hearts':'goods']));
      b.onclick=async()=>{
        if(studyBusy||pending)return;
        pending=true;
        for(const el of strip.children)el.disabled=true;
        const current=peer;
        try{
          const ok=await sendTask('reaction',t.id,null,{peer:author,reaction:selected?'':value});
          if(card.open&&current===peer){
            await load(true);
            status.textContent=ok?'':taskStatus.textContent;
          }else if(!ok)refreshStudy();
        }finally{pending=false;for(const el of strip.children)el.disabled=false;}
      };
      strip.append(b);
    }
    root.append(strip);
  }
  function show(id,selected){
    const live=others.find(p=>p.account_id===id);
    const member=studyMembers.find(p=>p.id===id);
    if(live||member)salon.portrait(live||{...member,offline:true,account_id:id},selected);
    else toast('친구 계정을 찾지 못했어요.');
  }
  function attach(id,selected){
    peer=id;scope='day';previousDay=phoneStatus?.today;
    day=selected?.startsWith('20')?selected:previousDay;
    ++ticket;signature='';status.textContent='';body.replaceChildren();
    $('friendPlan').hidden=!peer;
    card.classList.toggle('has-plan',!!peer);
    if(peer)load();
  }
  function render(data){
    const {from,to,goals,events,focus,sharing}=data;
    $('fpDates').textContent=scope==='day'?dateText(from):scope==='week'?short(from)+' – '+short(to):from.slice(0,4)+'년 '+ +from.slice(5,7)+'월';
    const active=body.contains(document.activeElement)?document.activeElement:null;
    const prevKey=active?.closest('[data-goal]')?.dataset.goal,prevReaction=active?.dataset.reaction;
    const scroll=body.scrollTop;body.replaceChildren();
    const heading=(title,summary)=>{
      const head=tag('div',null,'fp-section');
      head.append(tag('h4',title),tag('small',summary));body.append(head);
    };
    const empty=text=>body.append(tag('p',text,'fp-empty'));
    heading(sections[scope],sharing[scope]?goals.filter(g=>g.done).length+' / '+goals.length+' 완료':'비공개');
    if(!sharing[scope])empty('비공개로 설정한 목표예요.');
    else if(!goals.length)empty('아직 등록한 목표가 없어요.');
    for(const g of goals){
      const row=tag('article',null,'fp-goal');row.dataset.goal=g.id;
      const title=tag('div',null,'fp-goal-title');
      title.append(tag('b',g.done?'✓':g.slot,g.done?'achieved':''),tag('span',g.body));
      row.append(title);reactions(row,g,peer);body.append(row);
      if(g.id===prevKey)row.querySelector('[data-reaction="'+prevReaction+'"]')?.focus({preventScroll:true});
    }
    const minutes=focus.reduce((sum,f)=>sum+f.minutes,0);
    heading('일정과 집중 기록',sharing.focus?'🍅 '+minutes+'분 집중':'집중 기록 비공개');
    if(!sharing.agenda)empty('일정은 비공개예요.');
    const items=[...events,...focus.map(f=>({...f,start:f.end,focus:true}))];
    if(!items.length&&sharing.agenda)empty('이 기간에 공유한 일정이나 기록이 없어요.');
    let last;
    for(const e of items.sort((a,b)=>a.day.localeCompare(b.day)||a.start-b.start)){
      if(last!==e.day&&scope!=='day')body.append(tag('strong',dateText(e.day),'fp-date'));
      last=e.day;
      const li=tag('div',null,'fp-entry');
      li.style.setProperty('--mark',e.focus?'#bd4546':e.color);
      const info=tag('div');
      const place=campusPlaces[e.place]?.name;
      info.append(tag('strong',(e.focus?'🍅 ':e.done?'✓ ':'')+e.title),
        tag('small',e.focus?'뽀모도로 '+e.minutes+'분 완료':time(e.start+e.duration)+'까지'+(place?' · '+place:'')));
      li.append(tag('time',time(e.start)),info);body.append(li);
    }
    body.scrollTop=scroll;
  }
  async function load(quiet=false){
    if(!peer)return;
    const seq=++ticket,owner=account?.id;
    for(const b of $('friendPeriods').children)b.setAttribute('aria-pressed',String(scope===b.dataset.period));
    if(!quiet){
      signature='';body.replaceChildren();$('fpDates').textContent='';
      status.textContent='플래너를 불러오는 중…';
    }
    if(!owner){
      status.textContent='로그인하면 친구의 공개 플래너를 볼 수 있어요.';
      const join=tag('button','로그인','panel');join.onclick=()=>{card.close();openAccount();};body.replaceChildren(join);return;
    }
    day=day||phoneStatus?.today;
    if(!day)return;
    try{
      const data=await api('/calendar',{op:'agenda',action:'shared',owner,peer,day,scope});
      if(seq!==ticket||owner!==account?.id||!card.open)return;
      const next=JSON.stringify(data);
      if(signature!==next){render(data);signature=next;}
      status.textContent='';
    }catch(error){
      if(seq!==ticket)return;
      signature='';body.replaceChildren();status.textContent=error.message;
    }
  }
  $('friendPeriods').onclick=ev=>{
    const key=ev.target.dataset.period;
    if(key){scope=key;load();}
  };
  function navigate(dir){
    if(!day)return;
    const d=new Date(day);
    if(scope==='month')d.setUTCMonth(d.getUTCMonth()+dir,1);
    else d.setUTCDate(d.getUTCDate()+dir*(scope==='week'?7:1));
    if(!iso(d).startsWith('20'))return;
    day=iso(d);load();
  }
  $('fpPrev').onclick=()=>navigate(-1);
  $('fpNext').onclick=()=>navigate(1);
  $('fpNow').onclick=()=>{day=phoneStatus?.today;load();};
  card.addEventListener('close',()=>{
    if(!card.open){peer='';++ticket;body.replaceChildren();}
  });
  document.addEventListener('palm-account-change',()=>{++ticket;card.close();settings.close();});
  document.addEventListener('palm-planner',()=>{
    if(!card.open||!peer||!account||pending||document.hidden)return;
    if(previousDay!==phoneStatus.today&&day===previousDay)day=phoneStatus.today;
    previousDay=phoneStatus.today;load(true);
  });
  return {attach,reactions,show};
})();
