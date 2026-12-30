const humanUI=(()=>{
  const root=$('humanStudio'),tools=$('humanTools'),preview=$('humanCanvas');
  const labels={eye:'눈 크기',shape:'눈매',brows:'눈썹',nose:'코',mouth:'입',blush:'볼터치',glasses:'안경',freckles:'주근깨',
    perm:'펌',style:'머리 모양',fringe:'앞머리',length:'머리 길이',skin:'피부색',iris:'눈 색',hair:'머리색',shirt:'기본 티셔츠',
    height:'키',muscle:'근육',slim:'체형',train:'운동에 따라 체형 바꾸기',grow:'턱걸이로 키도 키우기'};
  const styles={
    shape:['동그란','올라간','처진','웃는'],brows:['일자','또렷한','순한','도톰한'],nose:['생략','작은','오똑한','둥근'],
    mouth:['미소','활짝','일자','동그란','고양이','입술'],glasses:['없음','동그란','사각','금테'],
    style:palmHuman.cuts.map(c=>c.name),perm:palmHuman.perms,fringe:palmHuman.fringes
  };
  const palettes={
    skin:['#ffe6d6','#ffd6ae','#f4bc92','#e5a575','#cc875a','#a66041','#824b37','#553227'],
    iris:['#231b23','#72412e','#ac6d29','#367765','#388ac6','#686782','#9263bd','#d56382'],
    hair:['#282330','#593831','#9e593b','#c28038','#e5bd70','#cabbb0','#e1879b','#8075bf'],
    shirt:['#a73443','#f19088','#edb846','#388069','#3c69a5','#9983c5','#35313c','#faf0da']
  };
  const ranges={eye:['작게','크게'],blush:['옅게','진하게'],length:['짧게','길게'],height:['작게','크게'],muscle:['부드럽게','탄탄하게'],slim:['넉넉하게','슬림하게']};
  let part='face',zoom=false,clothed=false,original,training=false,repKey='',trained=0;
  function section(k){
    const value=humanDraft[k],name=labels[k],id='hs-'+k;
    if(typeof value==='boolean')return '<label class="hs-switch"><input type="checkbox" id="'+id+'" data-trait="'+k+'" '+(k==="grow"&&!humanDraft.train?"disabled ":"")+(value?'checked':'')+'>'+name+'</label>';
    if(ranges[k])return '<div class="hs-slider"><label for="'+id+'">'+name+' <output>'+value+'</output></label><div><small>'+ranges[k][0]+'</small>'+
      '<input type="range" min="0" max="10" step="1" data-trait="'+k+'" id="'+id+'" value="'+value+'"><small>'+ranges[k][1]+'</small></div></div>';
    if(styles[k])return '<div class="hs-set"><b>'+name+'</b><div role="group" aria-label="'+name+'">'+styles[k].map((l,i)=>
      '<button type="button" data-pick="'+k+'" data-value="'+i+'" aria-pressed="'+(i===value)+'">'+l+'</button>').join('')+'</div></div>';
    return '<div class="hs-palette"><b>'+name+'</b><div role="group" aria-label="'+name+'">'+palettes[k].map((hex,i)=>
      '<button type="button" data-pick="'+k+'" data-value="'+hex+'" style="--swatch:'+hex+'" aria-label="'+name+' '+(i+1)+'" aria-pressed="'+(hex===value)+'"></button>').join('')+
      '<label class="hs-custom" title="직접 고르기"><input type="color" id="'+id+'" value="'+value+'" data-trait="'+k+'" aria-label="'+name+' 직접 고르기"></label></div></div>';
  }
  const nav=$('hairNav');
  let tab='cut',group=0;
  function drawBangs(){
    for(const button of tools.querySelectorAll('[data-pick=fringe]')){
      const h={...humanDraft,fringe:Number(button.dataset.value)};
      const cv=button.querySelector('canvas')||document.createElement('canvas');
      cv.width=56;cv.height=48;
      const ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
      ctx.drawImage(humanArt.frame(h),22,94+humanArt.dims(h).headY-26,56,48,0,0,56,48);
      if(!cv.parentNode)button.prepend(cv);
    }
  }
  function hairControls(){
    const h=humanDraft,cut=palmHuman.cuts[h.style],inShop=salon.active();
    if(hairSet&&!inShop){
      nav.hidden=true;
      tools.innerHTML='<div class="hair-lock"><span>✂</span><h3>'+cut.name+' · '+palmHuman.perms[h.perm]+'</h3><p>처음 저장한 뒤에는 스탠포드 쇼핑센터의 미용실에서 헤어를 바꿀 수 있어요.</p><p>커트 $45 · 염색 $80 · 펌 $120</p>'+
        (joined?'<button type="button" id="goSalon">저장하고 미용실 가기</button>':'<p>입장 후 지도에서 미용실을 선택하세요.</p>')+'</div>';
      if(joined)$('goSalon').onclick=async()=>{
        if(save.disabled)return;
        await save.onclick();
        if(!edit.open){travelTo('salon',false);salon.open();}
      };
      return;
    }
    nav.hidden=false;
    nav.innerHTML='<div class="hair-services">'+[['cut','스타일'],['trim','길이·앞머리'],['dye','염색'],['perm','펌']].map(([k,l])=>
      '<button type="button" data-hair-tab="'+k+'" aria-pressed="'+(tab===k)+'">'+l+'</button>').join('')+'</div>'+
      (tab==='cut'?'<div class="hair-group">'+['여자','남자'].map((l,i)=>'<button type="button" data-group="'+i+'" aria-pressed="'+(group===i)+'">'+l+' 40</button>').join('')+
       '<b>'+cut.name+'</b></div>':'');
    const price=palmHuman.prices[tab==='trim'?'cut':tab]/100;
    const hint=inShop?['길이와 앞머리를 함께 바꿔도 커트 한 번만 결제해요.','저장한 색으로 돌아가면 염색 비용이 빠져요.','기본 결로 되돌리는 시술도 같은 가격이에요.'][tab==='dye'?1:tab==='perm'?2:0]:'처음 저장할 때만 무료예요. 이후에는 미용실에서 바꿀 수 있어요.';
    const note='<p class="hair-hint"><b>'+(inShop?'$'+price:'첫 설정 무료')+'</b> '+hint+'</p>';
    if(tab!=='cut'){
      tools.innerHTML=note+(tab==='trim'?section('length')+section('fringe'):tab==='dye'?section('hair'):section('perm'));
      if(tab==='trim'){
        tools.querySelector('.hs-set').classList.add('salon-fringes');
        drawBangs();
      }
      if(tab==='perm')for(const b of tools.querySelectorAll('button[data-pick="perm"]')){
        const cv=document.createElement('canvas');b.prepend(cv);
        salon.portraitCanvas(cv,{...h,perm:Number(b.dataset.value)});
      }
      return;
    }
    tools.innerHTML='<div class="hair-grid"></div>';
    const grid=tools.firstElementChild;
    for(const item of palmHuman.cuts.slice(group*40,group*40+40)){
      const b=document.createElement('button'),cv=document.createElement('canvas');
      b.type='button';b.dataset.pick='style';b.dataset.value=item.id;
      b.setAttribute('aria-pressed',String(h.style===item.id));
      b.append(cv,document.createTextNode(item.name));grid.append(b);
      salon.portraitCanvas(cv,{...h,style:item.id,length:item.length,fringe:item.fringe});
    }
    const selected=grid.querySelector('[aria-pressed=true]');
    if(selected)requestAnimationFrame(()=>{
      if(selected.isConnected)tools.scrollTop=Math.max(0,selected.getBoundingClientRect().top-tools.getBoundingClientRect().top+tools.scrollTop-10);
    });
  }
  nav.onclick=ev=>{
    const b=ev.target.closest('button');if(!b)return;
    if(b.dataset.group!==undefined)group=Number(b.dataset.group);
    else{
      tab=b.dataset.hairTab;
      zoom=tab==='trim';
    }
    controls();
  };
  function controls(){
    nav.hidden=true;
    if(part==="hair"){tools.scrollTop=0;hairControls();paint();return;}
    for(const b of $('humanTabs').children)b.setAttribute('aria-pressed',String(part===b.dataset.part));
    const keys={face:['eye','shape','brows','nose','mouth','glasses','freckles'],colors:['skin','iris','shirt','blush'],body:['height','muscle','slim','train','grow']};
    tools.innerHTML=keys[part].map(section).join('')+(part==='body'?'<p>Gym에서 5회마다 상체 운동과 턱걸이는 근육이, 하체 운동은 슬림함이 한 단계씩 늘어요. 키 성장도 켜면 턱걸이 5회마다 키가 한 단계 커져요. 달력의 오늘 운동은 근육과 슬림함에만 반영돼요.</p>':'');
    tools.scrollTop=0;paint();
  }
  function paint(){
    const ctx=preview.getContext('2d'),d=humanArt.dims(humanDraft);
    const look=clothed?{...me.outfit}:{};
    if(salon.active())delete look.cap;
    const frame=humanArt.frame(humanDraft,look);
    ctx.imageSmoothingEnabled=false;
    ctx.clearRect(0,0,preview.width,preview.height);
    if(zoom){
      ctx.drawImage(frame,12,94+d.headY-32,76,82,0,0,152,164);
    }else{
      ctx.fillStyle='#75492833';ctx.beginPath();ctx.ellipse(76,147,30,5,0,0,2*Math.PI);ctx.fill();
      ctx.drawImage(frame,2,6,148,148);
    }
    $('humanZoom').textContent=zoom?'전신 보기':'얼굴 확대';
    $('humanZoom').setAttribute('aria-pressed',String(zoom));
    $('humanClothes').hidden=!Object.keys(me.outfit||{}).length;
    $('humanClothes').textContent=clothed?'기본 복장':'의상 보기';
    $('humanClothes').setAttribute('aria-pressed',String(clothed));
    if(salon.active())salon.summary();
    else if(!hairSet)$('humanTitle').textContent=part==='hair'?'첫 헤어 · 무료':'사람 꾸미기';
    if(nav.querySelector('b'))nav.querySelector('b').textContent=palmHuman.cuts[humanDraft.style].name;
    icon(choices.querySelector('[data-kind="7"] canvas'),7,{},humanDraft);
  }
  function open(){
    original={...humanDraft};part=salon.active()?'hair':'face';zoom=false;clothed=false;
    tab='cut';group=Math.floor(humanDraft.style/40);
    $('humanTitle').textContent=salon.active()?'✂  팜 살롱':'사람 꾸미기';
    $('humanBack').textContent=salon.active()?'취소':'캐릭터 목록';
    edit.classList.add('is-human');root.hidden=false;edit.scrollTop=0;
    $('humanError').textContent='';controls();
  }
  function list(){edit.classList.remove('is-human');root.hidden=true;edit.scrollTop=0;$('humanError').textContent='';}
  $('humanOpen').onclick=open;$('humanBack').onclick=()=>salon.active()?salon.close():list();
  $('humanUndo').onclick=()=>{humanDraft={...original};group=Math.floor(original.style/40);controls();};
  $('humanZoom').onclick=()=>{zoom=!zoom;paint();};
  $('humanClothes').onclick=()=>{clothed=!clothed;paint();};
  $('humanRandom').onclick=()=>{
    const pickOne=a=>a[Math.floor(Math.random()*a.length)];
    for(const [k,v] of Object.entries(palettes))humanDraft[k]=pickOne(v);
    for(const [k,v] of Object.entries(styles))humanDraft[k]=Math.floor(Math.random()*v.length);
    for(const k in ranges)humanDraft[k]=Math.floor(Math.random()*11);
    humanDraft.freckles=Math.random()<.25;
    if(hairSet)Object.assign(humanDraft,palmHuman.hairOf(original));
    group=Math.floor(humanDraft.style/40);controls();
  };
  $('humanTabs').onclick=e=>{
    if(!e.target.dataset.part||salon.active())return;
    part=e.target.dataset.part;
    if(part==='body'||part==='hair')zoom=false;
    if(part==='hair')clothed=false;
    controls();
  };
  tools.onclick=ev=>{
    const b=ev.target.closest('[data-pick]');if(!b)return;
    const {pick:k,value}=b.dataset;
    if(k==='style'&&humanDraft.style!==Number(value)){
      const {length,fringe}=original.style===Number(value)?original:palmHuman.cuts[Number(value)];
      Object.assign(humanDraft,{length,fringe});
    }
    humanDraft[k]=palettes[k]?value:Number(value);
    for(const sibling of b.parentElement.querySelectorAll('button'))sibling.setAttribute('aria-pressed',String(sibling===b));
    if(palettes[k])$('hs-'+k).value=value;
    paint();
  };
  tools.oninput=({target:el})=>{
    const k=el.dataset.trait;if(!k)return;
    humanDraft[k]=el.type==='range'?el.valueAsNumber:el.type==='checkbox'?el.checked:el.value;
    if(k==='length')drawBangs();
    if(k==='train')$('hs-grow').disabled=!humanDraft.train;
    if(el.type==='range')el.closest('.hs-slider').querySelector('output').textContent=el.value;
    if(el.type==='color')for(const b of el.closest('.hs-palette').querySelectorAll('button'))
      b.setAttribute('aria-pressed',String(b.dataset.value===el.value));
    paint();
  };
  async function train(mode){
    if(me.kind!==7||!me.human.train||training||!joined||edit.open)return;
    const next=palmHuman.exercise(me.human,mode),owner=account?.id;
    const changes=['muscle','slim','height'].filter(k=>next[k]!==me.human[k]);
    if(!changes.length)return;
    training=true;
    try{
      if(account&&!await saveAccountProfile({kind:7,name:me.name,human:next}))return;
      if(owner!==account?.id||me.kind!==7)return;
      me.human=next;
      if(!edit.open)humanDraft={...next};
      rememberCharacter();profileView();sync();
      if(mode!=='daily')toast('운동 5회 완료 · '+changes.map(k=>(k==='slim'?'슬림':labels[k])+' +1').join(' · '));
    }finally{training=false;}
  }
  setInterval(()=>{
    if(me.kind!==7||![15,16].includes(me.seat)||!workoutDuration[me.activity]||!me.startedAt||document.hidden)return;
    const key=[me.account_id,me.activity,me.startedAt].join('/');
    if(repKey!==key){repKey=key;trained=0;}
    const sets=Math.floor((performance.now()-me.startedAt)/(5*workoutDuration[me.activity]));
    if(sets>trained&&!edit.open&&!training){trained=sets;train(me.activity);}
  },250);
  return {open,list,train,saving:()=>training||save.disabled};
})();
