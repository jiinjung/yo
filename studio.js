// Studio directory, live room and owner-only furniture editor.
const studioUI = (() => {
  const hall=$("studioHall"), directory=$("studioDirectory"), search=$("roomSearch");
  const editor=$("studioEditor"), canvas=$("floorPlan"), status=$("planStatus");
  const {items,rect,size,valid,initial,turn,position,spots,bounds}=studioPlan;
  const actions={bed:"sleep",desk:"study",sofa:"sit"};
  const selectedAction=()=>items.find(k=>actions[k]===me.activity);
  const inside=()=>me.location==="studio";
  const mine=()=>inside() && room?.id===account?.id;
  let room=null, rooms=[], pending=0, debounce, waitingLogin=false, signature="";
  const name=p=>p.studio_id && p.studio_id===account?.id?"내 방":(p.studio_name || "친구")+"의 방";
  function buildRow(button,user,self) {
    const people=[me,...others].filter(p=>p.location==="studio"&&p.studio_id===user.id);
    const face=document.createElement("canvas"), info=document.createElement("span"), sub=document.createElement("small"),
      enter=document.createElement("b");
    face.width=face.height=36; icon(face,user.kind,user.outfit);
    info.append(self?"내 방":user.name+"의 방");
    sub.textContent="@"+user.username+" · "+(people.length ? people.length+"명"+(people.some(p=>p.account_id===user.id&&!p.away)?" · 주인 있음":"") : "빈 방");
    info.append(sub);
    const here=me.studio_id===user.id;
    enter.textContent=here?"현재 위치":self?"들어가기 →":"놀러 가기 →";
    button.dataset.room=user.id;
    button.replaceChildren(face,info,enter);
    button.onclick=()=>here ? hall.close() : visit(user.id);
  }
  function renderList() {
    if(!hall.open || !account) return;
    const sig=JSON.stringify([me.studio_id,others.filter(p=>p.studio_id).map(p=>[p.uid,p.studio_id,p.away])]);
    if(signature===sig) return;
    signature=sig;
    buildRow($("myStudio"),account,true);
    directory.replaceChildren();
    for(const user of rooms){
      const button=document.createElement("button");
      button.className="room-row";buildRow(button,user,false);directory.append(button);
    }
  }
  async function list() {
    const ticket=++pending;
    $("hallStatus").textContent="방 목록을 불러오고 있어요…";
    try {
      const result=await api("/studio",{op:"list",search:search.value.trim().replace(/^@/,"")});
      if(ticket!==pending || !account || !hall.open) return;
      rooms=result.rooms.filter(r=>r.id!==account.id);
      signature="";renderList();
      $("hallStatus").textContent=!rooms.length?(search.value?"일치하는 친구가 없어요.":"아직 다른 방이 없어요."):result.more?"더 많은 친구는 아이디로 찾아보세요.":"";
    } catch(e){ if(ticket===pending)$("hallStatus").textContent=e.message; }
  }
  function open() {
    keys={};message.blur();log.hidden=true;
    if(!account) {waitingLogin=true;openAccount();return;}
    rooms=[];signature="";search.value="";
    hall.showModal();renderList();list();
  }
  $("authDialog").addEventListener("close",()=>{
    if(waitingLogin && account)open();
    waitingLogin=false;
  });
  document.addEventListener("palm-account-change",()=>{
    hall.close();editor.close();
    if(inside())travelTo("main",false);
  });
  $("hallClose").onclick=()=>hall.close();
  hall.onclose=()=>{if(!hall.open){++pending;clearTimeout(debounce);}};
  search.oninput=()=>{++pending;clearTimeout(debounce);debounce=setTimeout(list,150);};
  document.addEventListener("palm-room",renderList);
  async function visit(id) {
    clearTimeout(debounce);
    const ticket=++pending;
    $("hallStatus").textContent="방으로 이동하고 있어요…";
    try {
      const state=await api("/studio",{op:"visit",id});
      if(ticket!==pending||!account||!hall.open)return;
      hall.close();
      travelTo("studio",false,state);
    } catch(e){if(ticket===pending)$("hallStatus").textContent=e.message;}
  }
  function enter(state) {
    room=state||null;
    me.studio_id=room?.id||null;
    me.studio_name=room?.name||"";
    $("openCloset").hidden=!room;
    $("arrangeStudio").hidden=!room || room.id!==account?.id;
    message.placeholder=room?"방 채팅...":"공개 채팅...";
    log.replaceChildren();message.value="";
    seenChat=0;started=false;queue.length=0;
    currentPlaceLabel="";sceneFriendsJSON="";
  }
  function blocked(x,y) {
    if(x<20||x>620||y<111||y>326) return true;
    if(x<209 && y<182 && !(x>=135 && x<=174 && y>130)) {
      if(y>=163 || x>186 || x<85 || y<131) return true;
    }
    if(x>=196 && x<275 && y<150) return true;
    if((x<80 && y>235 && y<310)||(x<266 && y>251 && y<312))return true;
    return studioPlan.keys(room.layout).some(k=>{
      const a=rect(room.layout,k);
      return x>a.l-5&&x<a.r+5&&y>a.t+12&&y<a.b+4;
    });
  }
  function unstick() {
    if(!inside() || !blocked(me.x,me.y))return;
    for(let d=4;d<=160;d+=4)for(const [dx,dy] of [[0,d],[d,0],[-d,0],[0,-d]]) {
      if(!blocked(me.x+dx,me.y+dy)){me.x+=dx;me.y+=dy;return;}
    }
    me.x=252;me.y=196;
  }
  function apply(state) {
    if(!inside()||!state||state.id!==room.id||state.version<room.version)return;
    me.studio_name=state.name;
    if(state.version===room.version)return;
    const seated=selectedAction(),before=room.layout;
    room=state;
    route=[];goal=-1;requested="";
    if(!seated || String(before[seated])!==String(state.layout[seated])) {
      leaveSeat();unstick();
    }
  }
  function hit(layout,x,y) {
    return studioPlan.keys(layout).find(k=>{
      const a=rect(layout,k);return x>=a.l&&x<=a.r&&y>=a.t&&y<=a.b;
    });
  }
  function use(key,clickX=me.x,clickY=me.y) {
    const action=actions[key];
    const options=spots(room.layout,key).sort(([ax,ay],[bx,by])=>
      dist(clickX,clickY,ax,ay)-dist(clickX,clickY,bx,by));
    const target=options.find(([px,py])=>!others.some(p=>
      sameScene(p)&&p.activity===action&&p.tx===px&&p.ty===py));
    if(target==null){toast("친구가 사용 중이에요.");return;}
    go(...target,-1,action);
  }
  function interact(x,y) {
    const key=hit(room.layout,x,y);
    if(key && !items.includes(key))toast("IKEA · "+ikeaCatalog.byId[key].name);
    else if(key)use(key,x,y);
    else if(x>=202&&x<=269&&y>=44&&y<=144)studioCloset.open();
    else if(x>=17&&x<=66&&y>=217&&y<=306)toast("주방 냉장고예요.");
    else if(x<66&&y>=179&&y<=210)open();
    else return false;
    return true;
  }
  function seated(p,x,y,t) {
    if(!["sleep","sit","study"].includes(p.activity))return false;
    const sleeping=p.activity==="sleep";
    at(x,y,()=>sprite(appearanceOf(p),0,sleeping,true,false,p.outfit));
    if(sleeping){
      box(x-16,y-7,33,14,"#8bbba6","#315978");r(x-15,y-6,31,3,"#ceebca");
      label(x+17,y-24,"Zz",dark,10);
    }else if(p.activity==="study"){
      const angle=room.layout.desk[2]||0;
      const side=angle===90?-1:angle===270?1:0;
      gadget("work",x+side*18,y+(side?-4:angle===180?-10:4),t);
    }
    return true;
  }
  function receive(state,self,sent) {
    apply(state);
    if(self && sent===me.activity && selectedAction() && !self.away && !self.activity){
      leaveSeat();toast("친구가 먼저 앉았어요.");
    }
  }
  const draw=()=>studioArt.furniture(room.layout);

  let draft,version,piece="bed",drag=null,busy=false;
  const hint="가구를 끌어 옮기고 둥근 화살표로 90°씩 돌려 보세요.";
  function preview(layout=draft,ok=true) {
    const extra=!items.includes(piece);
    $("studioTurn").hidden=extra;
    $("ikeaStow").hidden=!extra;
    if(extra)$("ikeaStow").textContent=ikeaCatalog.byId[piece].name+" 보관";
    $("pieceAngle").textContent=(layout[piece][2]||0)+"°";
    paintPixelCanvas(canvas,()=>{
      c.drawImage(makeCampusBackground("studio"),-180,-120);
      r(0,0,640,360,"#1c263254");
      const {l,t,r:right,b}=bounds;
      c.drawImage(makeCampusBackground("studio"),l+180,t+120,right-l,b-t,l,t,right-l,b-t);
      for(let x=l;x<=right;x+=8)for(let y=t;y<=b;y+=8)r(x,y,1,1,"#33213265");
      studioArt.furniture(layout);
      const a=rect(layout,piece),color=ok?"#00746d":"#bb263c";
      c.strokeStyle="#fffcdf";c.lineWidth=4;c.strokeRect(a.l-2,a.t-2,a.r-a.l+4,a.b-a.t+4);
      c.strokeStyle=color;c.lineWidth=2;c.strokeRect(a.l-2,a.t-2,a.r-a.l+4,a.b-a.t+4);
      for(let x of [a.l,a.r])for(let y of [a.t,a.b])box(x-4,y-4,8,8,color,"#fff8dd");
    });
    for(const b of $("studioPieces").children)b.setAttribute("aria-pressed",String(b.dataset.piece===piece));
  }
  function choose(key) {piece=key;status.classList.remove("invalid");status.textContent=items.includes(piece)?hint:"원하는 자리에 끌어 놓거나 보관할 수 있어요.";preview();}
  function movePiece(x,y,commit) {
    const target={...draft,[piece]:position(x,y,draft[piece][2])};
    const ok=valid(target);
    if(commit&&ok)draft=target;
    status.textContent=ok?(items.includes(piece)?hint:"원하는 자리에 끌어 놓거나 보관할 수 있어요."):"생활 공간 안에서 다른 가구와 조금 떨어뜨려 주세요.";
    status.classList.toggle("invalid",!ok);
    preview(commit?draft:target,!commit?ok:true);
  }
  function rotate(delta) {
    if(busy||drag||!items.includes(piece))return;
    const next=turn(draft,piece,delta);
    if(!next){
      status.textContent="돌릴 공간이 부족해요. 다른 가구를 조금 옮겨 주세요.";
      status.classList.add("invalid");
      return;
    }
    draft=next;choose(piece);
  }
  $("rotateLeft").onclick=()=>rotate(-90);
  $("rotateRight").onclick=()=>rotate(90);
  function nudge(dx,dy) {const [x,y]=draft[piece];movePiece(x+dx,y+dy,true);}
  function showEditor(){
    if(!mine())return;
    keys={};message.blur();draft=room.layout;version=room.version;
    status.classList.remove("invalid");choose("bed");editor.showModal();
  };
  $("arrangeStudio").onclick=showEditor;
  $("ikeaInventory").onclick=()=>ikeaUI.open("",true);
  $("ikeaStow").onclick=()=>place(piece);
  function place(id,slot){
    if(!mine()||!editor.open||busy)return false;
    const next=studioPlan.arrange(draft,id,slot);
    if(!next)return false;
    const p=ikeaCatalog.byId[id],added=studioPlan.goods(next).includes(id);
    draft=next;
    choose(added&&p.mode==="floor"?id:items.includes(p.mode)?p.mode:p.mode==="small"?"desk":"bed");
    status.textContent=p.name+(added?" 배치 · ":" 보관 · ")+"‘배치 저장’을 누르면 내 방에 반영돼요.";
    return true;
  }
  for(const b of $("studioPieces").children)b.onclick=()=>choose(b.dataset.piece);
  for(const b of $("studioArrows").children)b.onclick=()=>nudge(+b.dataset.dx||0,+b.dataset.dy||0);
  editor.onkeydown=e=>{
    if(e.code==="KeyR"&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
      e.preventDefault();rotate(e.shiftKey?-90:90);return;
    }
    const d={ArrowUp:[0,-4],ArrowDown:[0,4],ArrowLeft:[-4,0],ArrowRight:[4,0]}[e.key];
    if(d&&!busy){e.preventDefault();nudge(...d);}
  };
  const point=e=>{
    const b=canvas.getBoundingClientRect();
    return [(e.clientX-b.left)*640/b.width,(e.clientY-b.top)*360/b.height];
  };
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||busy || e.button!==0)return;
    const [x,y]=point(e), key=hit(draft,x,y);
    if(key)choose(key);
    const [px,py]=draft[piece];
    drag={id:e.pointerId,dx:key?px-x:0,dy:key?py-y:size(piece,draft[piece][2])[1]/2};
    canvas.setPointerCapture(e.pointerId);
    movePiece(x+drag.dx,y+drag.dy,false);
  };
  canvas.onpointermove=canvas.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const [x,y]=point(e),end=e.type==="pointerup";
    movePiece(x+drag.dx,y+drag.dy,end);
    if(end)drag=null;
  };
  canvas.onlostpointercapture=()=>{if(drag){drag=null;preview();}};
  $("studioReset").onclick=()=>{draft=initial;choose("bed");};
  $("studioCancel").onclick=()=>editor.close();
  editor.oncancel=e=>{if(busy)e.preventDefault();};
  editor.onclose=()=>{if(!editor.open)drag=null;};
  $("studioSave").onclick=async()=>{
    if(!mine()||busy||drag)return;
    busy=editor.inert=true;
    try {
      const state=await api("/studio",{op:"save",id:room.id,layout:draft,version});
      if(!editor.open||!mine()||state.id!==room.id)return;
      apply(state);editor.close();sync();toast("내 방 배치를 저장했어요.");
    }catch(e){status.textContent=e.message;}
    finally{busy=editor.inert=false;}
  };
  return {showEditor,place,getDraft:()=>draft,open,enter,name,blocked,unstick,interact,draw,seated,receive,use};
})();
