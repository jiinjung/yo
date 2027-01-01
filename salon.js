// The salon and the first character editor share the same cut catalogue and preview.
const salon=(()=>{
  const {cuts,perms,hairOf,bill}=palmHuman;
  const dialog=$('portraitCard'),pay=$('salonPay'),gate=$('salonGate');
  let visit=null,busy=false,retry;
  const usd=cents=>'$'+(cents/100).toFixed(cents%100?2:0);
  function portraitCanvas(cv,h,look={}){
    const human=palmHuman.normalize(h),center=94+humanArt.dims(human).headY;
    cv.width=cv.height=72;
    const ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
    ctx.drawImage(humanArt.frame(human,look),14,center-34,72,72,0,0,72,72);
  }
  function portrait(player,selected){
    keys={};message.blur();log.hidden=true;
    const kind=appearanceOf(player),cv=$('portraitFace');
    if(kind===7)portraitCanvas(cv,player.human,player.outfit);
    else{cv.width=cv.height=36;icon(cv,kind,player.outfit);}
    $('portraitName').textContent=player.name;
    $('portraitPlace').textContent=player.offline?'@'+player.username:(player.studio_id?studioUI.name(player):campusPlaces[locationOf(player)].name)+' · '+activityLabel(player);
    $('portraitLook').textContent=kind===7&&player.human?
      cuts[player.human.style].name+' · '+perms[player.human.perm||0]:characterName(player);
    $('portraitCalendar').hidden=!player.account_id;
    $('portraitCalendar').onclick=()=>{dialog.close();openCalendar(player.account_id);};
    $('portraitActions').onclick=()=>{
      dialog.close();
      if(!others.some(p=>friendKey(p)===friendKey(player)))return toast('친구가 자리를 떠났어요.');
      showFriends('',friendKey(player));
    };
    $('portraitActions').hidden=!!player.offline;
    sharingUI.attach(player.account_id,selected);
    dialog.showModal();
    dialog.scrollTop=0;
  }
  $('portraitClose').onclick=()=>dialog.close();
  function open(preferredX){
    if(me.location!=='salon'||visit||edit.open)return;
    if(me.kind!==7||!account){
      const human=me.kind===7;
      $('gateInfo').textContent=human?'로그인하면 게임 머니로 시술을 받고 새 헤어를 저장할 수 있어요.':'사람 캐릭터 전용 미용실이에요. 처음 사람을 만들 때는 헤어도 무료로 고를 수 있어요.';
      $('gateGo').textContent=human?'로그인 · 회원가입':'사람 캐릭터 선택';
      $('gateGo').onclick=()=>{
        gate.close();
        if(human){
          $('authDialog').addEventListener('close',()=>{if(account&&me.location==='salon')open(preferredX);},{once:true});
          openAccount();
        }else{editCharacter();choices.querySelector('[data-kind="7"]').click();}
      };
      gate.showModal();return;
    }
    if(service)return;
    const point=Number.isFinite(preferredX)?preferredX:me.x;
    const candidates=stations.map((x,i)=>({x,id:80+i,distance:Math.abs(x-point)})).sort((a,b)=>a.distance-b.distance);
    const chosen=Number.isFinite(preferredX)&&candidates[0].distance<42?candidates[0]:candidates.find(s=>!busyBed(s.id));
    if(!chosen||busyBed(chosen.id))return toast('사용 중인 자리예요. 다른 빈 의자를 골라 주세요.');
    go(chosen.x,233,chosen.id,'salonWait');
  }
  let waiting=null,service=null;
  // Only open after the shared room has granted this particular seat.
  function confirm(seat){
    if(visit||waiting||!palmHuman.isSalonSeat(seat)||me.activity!=='salonWait')return;
    const start=me.startedAt;
    waiting=setTimeout(()=>{
      waiting=null;
      if(me.location!=='salon'||me.seat!==seat||me.startedAt!==start||me.activity!=='salonWait'||document.hidden)return;
      if(!account||me.kind!==7||document.querySelector('dialog[open]')){leaveSeat();sync();return;}
      consult();
    },Math.max(0,1180-(performance.now()-start)));
  }
  function consult(){
    keys={};visit={owner:account.id,before:{...me.human},seat:me.seat};
    humanDraft={...me.human};edit.classList.add('is-salon');
    $('salonBill').hidden=false;humanUI.open();edit.showModal();sync();refreshStudy();
  }
  function close(force=false){
    if(!visit||(busy&&!force))return;
    visit=null;edit.inert=false;
    edit.close();edit.classList.remove('is-salon');$('salonBill').hidden=true;
    humanDraft={...me.human};humanUI.list();highlight();
    if(!force){leaveSeat();sync();}
  }
  function stand(){
    clearTimeout(waiting);waiting=null;
    if(visit&&!busy)close(true);
    if($('serviceView').open)$('serviceView').close();
    service=null;
    me.y=234;
  }
  function finish(){
    if(!service)return;
    const note=service.notice;
    leaveSeat();sync();toast(note);
  }
  $('serviceSkip').onclick=finish;
  $('serviceView').oncancel=e=>{e.preventDefault();finish();};
  function playback(value,now,previous){
    const {time,pair}=JSON.parse(value);
    if(previous?.time===time)return previous;
    return salonMotion.plan(pair[0],pair[1],performance.now()-Math.max(0,now-time),time);
  }
  function seated(p,t){
    if(!palmHuman.isSalonSeat(p.seat)||p.kind!==7||!p.human)return false;
    const motion=p===me?service:p.treatment;
    const pose=salonMotion.pose(motion,t,p.startedAt);
    const x=stations[p.seat-80];
    at(x,202,()=>salonMotion.draw(p,pose,t),.5);
    if(p===me&&motion){
      if(pose.done)finish();
      else salonMotion.camera(x,p,pose,t);
    }
    return true;
  }
  function summary(){
    if(!visit)return;
    const {lines,cents}=bill(visit.before,humanDraft),balance=phoneStatus?.balanceCents;
    const known=Number.isFinite(balance),short=known&&balance<cents;
    $('salonLines').textContent=lines.length?lines.map(([label,n])=>label+' '+usd(n)).join(' + '):'커트 $45 · 염색 $80 · 펌 $120';
    $('salonFunds').textContent=!known?'잔액 확인 중…':'잔액 '+usd(balance)+(short?' · '+usd(cents-balance)+' 부족':cents?' · 결제 후 '+usd(balance-cents):' · 미리보기 무료');
    $('salonFunds').classList.toggle('short',short);
    pay.textContent=busy?'결제 중…':cents?usd(cents)+' 결제하기':'시술 선택';
    pay.disabled=busy||!known||!cents||short;
  }
  pay.onclick=async()=>{
    if(!visit||busy||pay.disabled||visit.owner!==account?.id||me.location!=='salon')return;
    const current=visit;
    const order={store:'salon',owner:visit.owner,visitor:me.id,before:hairOf(visit.before),hair:hairOf(humanDraft),expectedCents:bill(visit.before,humanDraft).cents};
    const signature=JSON.stringify(order);
    if(retry?.signature!==signature)retry={signature,id:crypto.randomUUID()};
    busy=true;edit.inert=true;$('humanError').textContent='';summary();
    try{
      const result=await api('/shop',{...order,requestId:retry.id});
      if(visit!==current||account?.id!==current.owner)return;
      retry=null;++studyRevision;
      account.human=me.human=result.human;
      if(phoneStatus)phoneStatus.balanceCents=result.balanceCents;
      rememberCharacter();profileView();close(true);
      const notice=cuts[me.human.style].name+' · '+usd(result.chargedCents)+' 결제 완료'+(me.outfit.cap?' · 모자를 벗으면 머리가 보여요.':'');
      if(me.location==='salon'&&me.seat===current.seat&&!document.hidden){
        me.activity='salonService';me.startedAt=performance.now();
        service=salonMotion.plan(current.before,me.human,me.startedAt);
        service.notice=notice;
        $('serviceStation').textContent=(me.seat-79)+'번 의자';
        $('serviceScene').dataset.phase='';
        $('serviceView').showModal();
      }else toast(notice);
      sync();
    }catch(error){
      if(visit===current)$('humanError').textContent=error.message;
    }finally{
      busy=false;edit.inert=false;summary();refreshStudy();
    }
  };
  document.addEventListener('palm-inbox',summary);
  const stations=palmHuman.salonSeats;
  const hit=(x,y)=>(y>40&&y<=224&&stations.some(s=>Math.abs(x-s)<=36))||(Math.abs(x-320)<59&&y>=76&&y<189);
  const blocked=(x,y)=>y<166||((x<64||x>576)&&y<204)||(Math.abs(x-320)<57&&y<206)||
    (y>177&&y<231&&stations.some(s=>Math.abs(s-x)<28));
  // Blush plaster, brass arched mirrors and four hydraulic chairs.
  const wine='#54263b',berry='#8f3952',gold='#cd904f',brass='#ffd993',cream='#fff2d7';
  function plant(x,y){
    shadow(x,y,19,4);
    for(let i=-3;i<4;i++){
      const u=x+i*6,v=y-34-(3-Math.abs(i))*6;
      for(let j=0;j<22;j++){
        const a=Math.round(x+(u-x)*j/21),b=y-11+Math.round((v-y+11)*j/21);
        e(a,b,Math.round(4*Math.sin(j/7)),2,i%2?'#326456':'#538368');
        r(a,b,1,1,'#b1b675');
      }
    }
    box(x-10,y-16,21,16,'#ce7353',wine);box(x-12,y-19,25,5,'#ffa572',wine);
    r(x-8,y-13,4,10,'#f79768');
  }
  function bottle(x,y,i){
    const shade=['#a04453','#f6c084','#80a59b','#eb8e7b','#754965'][i%5],v=8+(i%3)*2;
    box(x,y-v,6,v,shade,wine);r(x+1,y-v-3,4,3,wine);
    r(x+1,y-v+2,1,v-4,'#fff5dd99');r(x+1,y-5,4,3,cream);
  }
  function background(){
    r(-180,-120,1000,600,'#f3cfb7');
    for(let x=-180;x<820;x+=12){r(x,-120,2,258,'#eab6a3');r(x+3,-120,1,258,'#faddbe');}
    for(let y=146;y<480;y+=21)for(let x=-180;x<820;x+=36){
      box(x,y,36,21,((y-146)/21+(x+180)/36)%2?'#eed1b8':'#f9e6cb','#dfb497');
      r(x+2,y+1,32,1,'#fff3d3');r(x+2,y+17,32,1,'#eac3a3');
    }
    r(-180,101,1000,46,wine);
    for(let x=-180;x<820;x+=23)box(x,105,23,37,'#965266','#6a3243');
    for(const y of [4,99,141]){r(-180,y,1000,6,wine);r(-180,y+1,1000,2,brass);}
    for(const x of [32,608]){
      box(x-28,28,57,122,'#7f4651',wine);box(x-25,31,51,114,'#a36160',gold);
      for(let j=0;j<4;j++){
        const y=56+25*j;
        for(let i=0;i<5;i++)bottle(x-21+9*i,y,i+j);
        box(x-25,y,51,5,brass,wine);
      }
      plant(x,186);
    }
    for(const x of stations){
      for(const [w,clr] of [[37,wine],[35,gold],[33,brass],[31,wine],[30,'#94b5b5'],[28,'#c7ded6']]){
        e(x,72,w,w,clr);r(x-w,72,w*2+1,52,clr);
      }
      for(let i=0;i<50;i++){
        r(x-26+i,114-i,6,1,'#fff8e67a');r(x-25+i,104-i,2,1,'#ffffff85');
      }
      for(const d of [-1,1])for(let j=0;j<5;j++)oval(x+d*34,67+12*j,3,3,cream,gold);
      box(x-38,123,77,29,'#884253',wine);
      for(let j=-1;j<=1;j++){
        box(x+j*24-11,128,23,20,'#bd6b68',wine);r(x+j*24-3,133,7,2,brass);
      }
      box(x-40,120,81,7,cream,wine);
      bottle(x-30,120,1);bottle(x-22,120,3);
      box(x+19,110,10,10,'#f2a875',wine);
      for(let i=0;i<3;i++)r(x+20+i*3,102+i,2,11,wine);
      shadow(x,214,28,7);
      oval(x,215,17,5,'#987065',wine);oval(x,212,15,4,brass,wine);
      box(x-4,198,9,16,gold,wine);r(x-2,202,2,10,cream);
      box(x-16,164,33,27,wine);
      box(x-17,166,35,23,berry,wine);r(x-14,168,29,3,'#da7675');
      for(let j=-1;j<=1;j++)r(x+j*8,173,2,11,'#b75768');
      box(x-19,187,39,13,'#b64c63',wine);r(x-15,189,30,4,'#ed8c89');
      for(const d of [-1,1]){box(x+d*19-3,179,7,18,gold,wine);box(x+d*19-4,177,9,9,'#7d334a',wine);}
      box(x-12,207,25,4,'#885556',wine);
    }
    box(257,10,127,140,'#81394b',wine);box(261,14,119,132,'#913c53',gold);
    for(let x=265;x<379;x+=6)r(x,16,2,126,'#833747');
    box(256,34,129,50,brass,wine);box(258,36,125,46,wine,gold);
    sign(320,57,'PALM SALON',cream,16,800,'Georgia, serif');sign(320,72,'C U T   ·   C O L O R   ·   P E R M',brass,6);
    for(const x of [77,161,244,396,479,563]){
      r(x,-120,2,154,wine);box(x-4,27,10,7,gold,wine);
      oval(x,39,9,9,'#ffedb5',gold);e(x-2,38,5,5,cream);
    }
    shadow(320,188,59,8);
    box(267,150,107,40,berry,wine);
    for(let x=270;x<371;x+=5)r(x,155,2,31,'#c05f71');
    box(264,146,113,10,cream,wine);r(266,153,109,2,gold);
    box(288,161,65,21,wine,brass);sign(320,175,'RECEPTION',cream,8);
    plant(252,185);plant(388,185);
    // Waiting banquettes and a woven oval runner at the entrance.
    for(const x of [66,574]){
      shadow(x,309,59,7);box(x-48,265,97,43,wine);
      for(const d of [-1,1]){
        box(x+d*22-21,261,44,28,'#587770',wine);
        box(x+d*22-21,288,44,14,'#88a596',wine);
        r(x+d*22-19,290,39,3,'#c6ccaa');
        box(x+d*46-4,278,10,26,'#47665d',wine);
        box(x+d*36,307,5,5,gold,wine);
      }
    }
    for(const [w,h,color] of [[116,29,wine],[113,27,'#b05a6b'],[103,23,brass],[100,21,'#ac4e62']])e(320,306,w,h,color);
    sign(320,310,'P  A  L  M',cream,11,700,'Georgia, serif');
  }
  function animate(t){
    const x=320+Math.round(24*Math.sin(t/2950));
    at(x,145+Math.round(Math.sin(t/330)),()=>humanArt.draw({style:25,fringe:0,hair:'#462831',shirt:'#fdf1da',glasses:3},{}),1.24);
    box(265,139,111,8,cream,wine);r(267,144,107,2,brass);
    box(340,124,23,15,'#31464b',wine);r(342,126,19,9,'#65868b');r(350,137,4,5,wine);
    bottle(278,139,2);bottle(286,139,1);
    for(const [i,x] of stations.entries()){
      const n=Math.round(t/290+i*1.7)%14;
      if(n<4){r(x+17-n,59,1+n*2,1,cream);r(x+17,59-n,1,1+n*2,cream);}
    }
  }
  return {active:()=>!!visit,open,close,confirm,seated,playback,stand,summary,portrait,portraitCanvas,background,animate,hit,blocked};
})();
