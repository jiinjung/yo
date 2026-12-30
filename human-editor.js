const humanUI=(()=>{
  const root=$('humanStudio'),tools=$('humanTools'),preview=$('humanCanvas');
  const labels={eye:'눈 크기',shape:'눈매',brows:'눈썹',nose:'코',mouth:'입',blush:'볼터치',glasses:'안경',freckles:'주근깨',
    style:'머리 모양',fringe:'앞머리',length:'머리 길이',skin:'피부색',iris:'눈 색',hair:'머리색',shirt:'기본 티셔츠',
    height:'키',muscle:'근육',slim:'체형',train:'운동에 따라 체형 바꾸기',grow:'턱걸이로 키도 키우기'};
  const styles={
    shape:['동그란','올라간','처진','웃는'],brows:['일자','또렷한','순한','도톰한'],nose:['생략','작은','오똑한','둥근'],
    mouth:['미소','활짝','일자','동그란','고양이','입술'],glasses:['없음','동그란','사각','금테'],
    style:['스트레이트','웨이브','곱슬','숏컷','양갈래','더블 번'],fringe:['이마 보이기','옆가르마','일자','시스루','컬']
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
  function controls(){
    for(const b of $('humanTabs').children)b.setAttribute('aria-pressed',String(part===b.dataset.part));
    const keys={face:['eye','shape','brows','nose','mouth','glasses','freckles'],hair:['style','length','fringe','hair'],colors:['skin','iris','shirt','blush'],body:['height','muscle','slim','train','grow']};
    tools.innerHTML=keys[part].map(section).join('')+(part==='body'?'<p>Gym에서 5회마다 상체 운동과 턱걸이는 근육이, 하체 운동은 슬림함이 한 단계씩 늘어요. 키 성장도 켜면 턱걸이 5회마다 키가 한 단계 커져요. 달력의 오늘 운동은 근육과 슬림함에만 반영돼요.</p>':'');
    tools.scrollTop=0;paint();
  }
  function paint(){
    const ctx=preview.getContext('2d'),d=humanArt.dims(humanDraft);
    const frame=humanArt.frame(humanDraft,clothed?me.outfit:{});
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
    icon(choices.querySelector('[data-kind="7"] canvas'),7,{},humanDraft);
  }
  function open(){
    original={...humanDraft};part='face';zoom=false;clothed=false;
    edit.classList.add('is-human');root.hidden=false;edit.scrollTop=0;
    $('humanError').textContent='';controls();
  }
  function list(){edit.classList.remove('is-human');root.hidden=true;edit.scrollTop=0;$('humanError').textContent='';}
  $('humanOpen').onclick=open;$('humanBack').onclick=list;
  $('humanUndo').onclick=()=>{humanDraft={...original};controls();};
  $('humanZoom').onclick=()=>{zoom=!zoom;paint();};
  $('humanClothes').onclick=()=>{clothed=!clothed;paint();};
  $('humanRandom').onclick=()=>{
    const pickOne=a=>a[Math.floor(Math.random()*a.length)];
    for(const [k,v] of Object.entries(palettes))humanDraft[k]=pickOne(v);
    for(const [k,v] of Object.entries(styles))humanDraft[k]=Math.floor(Math.random()*v.length);
    for(const k in ranges)humanDraft[k]=Math.floor(Math.random()*11);
    humanDraft.freckles=Math.random()<.25;controls();
  };
  $('humanTabs').onclick=e=>{
    if(!e.target.dataset.part)return;
    part=e.target.dataset.part;
    if(part==='body'||part==='hair')zoom=false;
    if(part==='hair')clothed=false;
    controls();
  };
  tools.onclick=ev=>{
    const b=ev.target.closest('[data-pick]');if(!b)return;
    const {pick:k,value}=b.dataset;
    humanDraft[k]=palettes[k]?value:Number(value);
    for(const sibling of b.parentElement.querySelectorAll('button'))sibling.setAttribute('aria-pressed',String(sibling===b));
    if(palettes[k])$('hs-'+k).value=value;
    paint();
  };
  tools.oninput=({target:el})=>{
    const k=el.dataset.trait;if(!k)return;
    humanDraft[k]=el.type==='range'?el.valueAsNumber:el.type==='checkbox'?el.checked:el.value;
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
