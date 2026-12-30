// Studio directory, live room and owner-only furniture editor.
const studioUI = (() => {
  const hall=$("studioHall"), directory=$("studioDirectory"), search=$("roomSearch");
  const editor=$("studioEditor"), canvas=$("floorPlan"), status=$("planStatus");
  const {items,rect,size,valid,initial,turn,position,spots,bounds}=studioPlan;
  const selectedAction=()=>room&&studioPlan.occupiedKey(room.layout,me.activity,me.x,me.y);
  const inside=()=>me.location==="studio";
  const mine=()=>inside() && room?.id===account?.id;
  let room=null, rooms=[], pending=0, debounce, waitingLogin=false, signature="";
  const name=p=>p.studio_id && p.studio_id===account?.id?"내 방":(p.studio_name || "친구")+"의 방";
  function buildRow(button,user,self) {
    const people=[me,...others].filter(p=>p.location==="studio"&&p.studio_id===user.id);
    const face=document.createElement("canvas"), info=document.createElement("span"), sub=document.createElement("small"),
      enter=document.createElement("b");
    face.width=face.height=36; icon(face,user.kind,user.outfit,user.human);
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
    hall.close();collection.close();editor.close();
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
      const state=await api("/studio",{op:"visit",id,roomFormat:4});
      if(ticket!==pending||!account||!hall.open)return;
      hall.close();
      travelTo("studio",false,state);
    } catch(e){if(ticket===pending)$("hallStatus").textContent=e.message;}
  }
  function enter(state) {
    room=state?{...state,layout:studioPlan.upgrade(state.layout)}:null;
    me.studio_id=room?.id||null;
    me.studio_name=room?.name||"";
    $("openCloset").hidden=!room;
    $("roomInventory").hidden=$("arrangeStudio").hidden=!room || room.id!==account?.id;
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
    room={...state,layout:studioPlan.upgrade(state.layout)};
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
    if(!room.layout[key])key=plan.keys(room.layout).find(k=>plan.furnitureType(k)===key);
    if(!key){toast("먼저 방에 가구를 놓아 주세요.");return;}
    const action=plan.actionFor(key);
    const options=spots(room.layout,key).sort(([ax,ay],[bx,by])=>
      dist(clickX,clickY,ax,ay)-dist(clickX,clickY,bx,by));
    const target=options.find(([px,py])=>!others.some(p=>
      sameScene(p)&&p.activity===action&&p.tx===px&&p.ty===py));
    if(target==null){toast("친구가 사용 중이에요.");return;}
    go(...target,-1,action);
  }
  function interact(x,y) {
    if(mine()&&Object.entries(room.layout.decor||{}).some(([k,pose])=>{
      if(plan.sku(k)!=="bouquet")return false;
      const a=plan.point(room.layout,pose);
      return Math.abs(x-a.x)<a.size/2&&y>a.y-a.size&&y<=a.y;
    })){openInventory();return true;}
    const key=hit(room.layout,x,y);
    if(key&&plan.actionFor(key))use(key,x,y);
    else if(key)toast("IKEA · "+studioPlan.product(key).name);
    else if(x>=202&&x<=269&&y>=44&&y<=144)studioCloset.open();
    else if(x>=17&&x<=66&&y>=217&&y<=306)toast("주방 냉장고예요.");
    else if(x<66&&y>=179&&y<=210)open();
    else return false;
    return true;
  }
  function seated(p,x,y,t) {
    if(!["sleep","sit","study"].includes(p.activity))return false;
    const sleeping=p.activity==="sleep";
    at(x,y,()=>sprite(appearanceOf(p),0,sleeping,true,false,p.outfit,p.human));
    if(sleeping){
      box(x-16,y-7,33,14,"#8bbba6","#315978");r(x-15,y-6,31,3,"#ceebca");
      label(x+17,y-24,"Zz",dark,10);
    }else if(p.activity==="study"){
      const key=plan.occupiedKey(room.layout,p.activity,p.tx??p.x,p.ty??p.y);
      const angle=room.layout[key]?.[2]||0;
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

  const plan=studioPlan,collection=$("roomCollection");
  let draft,version,piece="bed",drag=null,busy=false;
  let origin=[256,20],full=false;
  const isLayer=()=>plan.layerType(piece);
  const isRug=()=>plan.furnitureType(piece)==="rug";
  const isDecor=()=>!!draft.decor?.[piece];
  const attachedTo=k=>items.includes(k)?({desk:"책상",bed:"침대",sofa:"소파"})[k]:
    k.startsWith("shelf")?"책장 "+(+k.slice(-1)+1)+"단":plan.product(k)?.name;
  const titleOf=key=>key?ikeaCatalog.byId[draft.fittings?.[key]]?.name||plan.basics[key]||attachedTo(key):"가구를 선택하세요";
  const canTurn=()=>plan.rotatable(piece);
  const hint=()=>!piece?"‘내 가구’에서 보관한 가구를 꺼내 보세요.":
    isRug()?"러그를 끌거나 바닥을 눌러 놓으세요. 가구 아래에도 놓을 수 있어요.":
    isLayer()?"창문 옆 빈 벽을 누르거나 끌어서 걸어 보세요.":
    isDecor()?"민트색 자리를 누르거나 소품을 끌어 옮기세요. 화살표로 미세 조절해요.":
    canTurn()?"가구를 끌어 옮기고 둥근 화살표로 90°씩 돌려 보세요.":"끌어서 옮기거나 화살표로 위치를 조절하세요.";
  function notify(text,invalid=false){
    status.classList.toggle("invalid",invalid);
    status.textContent=text;
  }
  function preview(layout=draft,ok=true,ghost=null){
    const small=isDecor(),placed=layout.decor?.[piece];
    const loc=placed?plan.point(layout,placed):null;
    const id=layout.fittings?.[piece]||plan.product(piece)?.id;
    const wide=full||isRug();
    origin=wide?[0,0]:[256,20];
    if(canvas.width!==(wide?640:384)){
      canvas.width=wide?640:384;canvas.height=wide?360:304;
    }
    $("studioZoom").textContent=wide?"확대":"방 전체";
    $("studioArrows").hidden=!piece;
    $("studioTurn").hidden=!canTurn();
    $("decorDone").hidden=!small;
    $("ikeaStow").hidden=!piece;
    $("pieceAngle").textContent=((layout.layers[piece]||layout[piece])?.[2]||0)+"°";
    $("pieceLabel").textContent=titleOf(piece)+(loc?"  ·  "+attachedTo(loc.parent):"");
    $("pieceIcon").hidden=!id;
    if(id)paintPixelCanvas($("pieceIcon"),()=>ikeaArt.draw(id,27,47,46));
    paintPixelCanvas(canvas,()=>{
      c.save();
      c.translate(-origin[0],-origin[1]);
      c.drawImage(makeCampusBackground("studio"),-180,-120);
      studioArt.furniture(layout);
      if(!piece){c.restore();return;}
      if(small){
        for(const s of plan.surfaces(layout)){
          const active=s.key===loc?.parent;
          c.fillStyle=active?"#97ffc53d":"#54ffca37";
          c.fillRect(s.x-s.w-4,s.y-s.h-3,2*s.w+8,2*s.h+6);
          c.strokeStyle=active?"#fffecc":"#087061";c.lineWidth=1.5;
          c.setLineDash([4,2]);
          c.strokeRect(s.x-s.w-4,s.y-s.h-3,2*s.w+8,2*s.h+6);
        }
        c.setLineDash([]);
        studioArt.ornaments(layout);
      }
      let a;
      if(small){
        const {x,y,size:n}=ghost||loc;
        ikeaArt.draw(id,x,y,n);
        a={l:x-n/2,r:x+n/2,t:y-n,b:y};
      }else a=rect(layout,piece);
      c.strokeStyle="#fffcdf";c.lineWidth=3;c.strokeRect(a.l-2,a.t-2,a.r-a.l+4,a.b-a.t+4);
      const color=ok?"#00746d":"#bb263c";
      c.strokeStyle=color;c.lineWidth=1.5;c.strokeRect(a.l-2,a.t-2,a.r-a.l+4,a.b-a.t+4);
      for(const x of [a.l,a.r])for(const y of [a.t,a.b])box(x-2,y-2,5,5,color,"#fff8dd");
      c.restore();
    });
    for(const b of $("studioPieces").children){
      b.disabled=!draft[b.dataset.piece];
      b.setAttribute("aria-pressed",String(b.dataset.piece===piece));
    }
  }
  function choose(key) {
    piece=key&&(draft[key]||draft.layers[key]||draft.decor[key])?key:null;
    notify(hint());preview();
  }
  $("studioZoom").onclick=()=>{
    full=!(full||isRug());
    if(isRug())choose(null);else preview();
  };
  function pick(key){
    full=false;choose(key==="cover"?"bed":key);
    if(key==="cover")notify(titleOf(key)+" 배치 중 · ‘내 가구’에서 교체하거나 보관할 수 있어요.");
  }
  function movePiece(x,y,commit){
    if(!piece)return;
    if(isLayer()){
      const target=plan.slide(draft,piece,x,y),ok=valid(target);
      if(commit&&ok)draft=target;
      notify(ok?hint():"창문과 책장, 다른 액자를 피해 빈 벽에 걸어 주세요.",!ok);
      preview(commit?draft:target,commit||ok);
      return;
    }
    if(isDecor()){
      const pose=plan.nearest(draft,x,y);
      const validPose=pose&&plan.fits(draft,piece,pose);
      if(!validPose){
        notify(pose?"다른 소품에서 조금 떨어뜨려 주세요.":"민트색으로 표시된 가구 위에 놓아 주세요.",true);
        if(commit)preview();
        else{
          const decor={...draft.decor};delete decor[piece];
          preview({...draft,decor},false,{x,y,size:26});
        }
        return;
      }
      const target={...draft,decor:{...draft.decor,[piece]:pose}};
      if(commit)draft=target;
      notify(hint());preview(target);return;
    }
    const target={...draft,[piece]:position(x,y,draft[piece][2])};
    const ok=valid(target);
    if(commit&&ok)draft=target;
    notify(ok?hint():"생활 공간 안에서 다른 가구와 조금 떨어뜨려 주세요.",!ok);
    preview(commit?draft:target,commit||ok);
  }
  function rotate(delta) {
    if(busy||drag||!canTurn())return;
    const next=turn(draft,piece,delta);
    if(!next){notify("돌릴 공간이 부족해요. 다른 가구를 조금 옮겨 주세요.",true);return;}
    draft=next;choose(piece);
  }
  $("rotateLeft").onclick=()=>rotate(-90);
  $("rotateRight").onclick=()=>rotate(90);
  $("decorDone").onclick=()=>choose(draft.decor[piece][0]);
  function nudge(dx,dy){
    if(!piece||drag||busy)return;
    if(isDecor()){
      const {x,y}=plan.point(draft,draft.decor[piece]);movePiece(x+dx/2,y+dy/2,true);
    }else{
      const [x,y]=draft.layers[piece]||draft[piece];movePiece(x+dx,y+dy,true);
    }
  }
  function showEditor(){
    if(!mine())return;
    keys={};message.blur();draft=plan.upgrade(room.layout);version=room.version;
    full=false;choose(plan.keys(draft)[0]);editor.showModal();
  }
  function place(id){
    if(!mine()||!editor.open||busy)return false;
    const next=plan.arrange(draft,id);
    if(!next)return false;
    const p=plan.product(id);
    const key=next.fittings[p.mode]===id&&draft.fittings[p.mode]!==id?p.mode:plan.freeKey(draft,id);
    draft=next;pick(key);
    if(!isDecor()&&!isLayer())notify(p.name+" 배치 · ‘배치 저장’을 누르면 내 방에 반영돼요.");
    return true;
  }
  function stow(key){
    const name=titleOf(key);
    draft=plan.stow(draft,key);
    choose(null);
    notify(name+" 보관 · ‘배치 저장’을 누르면 내 방에 반영돼요.");
  }
  $("arrangeStudio").onclick=showEditor;
  $("ikeaStow").onclick=()=>stow(piece);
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
    return [(e.clientX-b.left)*canvas.width/b.width+origin[0],(e.clientY-b.top)*canvas.height/b.height+origin[1]];
  };
  function decorHit(x,y){
    return Object.entries(draft.decor).map(([key,pose])=>({key,...plan.point(draft,pose)}))
      .filter(p=>Math.abs(x-p.x)<=p.size/2&&y>=p.y-p.size&&y<=p.y+3)
      .sort((a,b)=>Math.hypot(x-a.x,y-a.y+a.size/2)-Math.hypot(x-b.x,y-b.y+b.size/2))[0];
  }
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||busy||e.button!==0)return;
    const [x,y]=point(e),ornament=decorHit(x,y);
    const under=(key)=>{
      const a=rect(draft,key);return x>=a.l&&x<=a.r&&y>=a.t&&y<=a.b;
    };
    const layer=Object.keys(draft.layers).reverse().find(under);
    const active=isRug()&&y>=100||isLayer()&&!isRug()&&y<100;
    if(active||layer&&!hit(draft,x,y)&&!ornament&&!isDecor()){
      if(!active){
        if(plan.furnitureType(layer)==="rug"&&!full){choose(layer);return;}
        choose(layer);
      }
      const [px,py]=draft.layers[piece],grab=under(piece);
      drag={id:e.pointerId,dx:grab?px-x:0,dy:grab?py-y:0};
    }else if(ornament||isDecor()){
      if(isRug())full=true;
      if(ornament)choose(ornament.key);
      drag={id:e.pointerId,dx:ornament?ornament.x-x:0,dy:ornament?ornament.y-y:0};
    }else{
      const key=hit(draft,x,y);
      if(key){
        if(isRug())full=true;
        choose(key);
      }
      if(!piece||isLayer())return;
      const [px,py]=draft[piece];
      drag={id:e.pointerId,dx:key?px-x:0,dy:key?py-y:size(piece,draft[piece][2])[1]/2};
    }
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

  // One card per article in storage. Placed copies can also be picked up
  // individually, even when one is obscured by another piece of furniture.
  const group=$("collectionGroup"),query=$("collectionSearch"),grid=$("collectionGrid"),note=$("collectionStatus");
  let inventory,tab="all",fetchId=0;
  for(const name of ["받은 선물",...ikeaCatalog.groups])group.add(new Option(name,name));
  function renderCollection(){
    if(!inventory)return;
    grid.replaceChildren();
    const used=plan.placements(draft);
    const total=Object.values(inventory.counts).reduce((a,b)=>a+b,0);
    $("collectionTotals").textContent="보유 "+total+"개   ·   보관 중 "+(total-used.length)+"개   ·   배치 중 "+used.length+"개";
    const term=query.value.toLowerCase().trim();
    for(const b of $("collectionTabs").children)b.setAttribute("aria-pressed",String(tab===b.dataset.tab));
    for(const id of inventory.owned){
      const p=plan.product(id);
      if(!p||group.value&&p.group!==group.value||![p.name,p.model,p.group,p.id].some(t=>t.toLowerCase().includes(term)))continue;
      const count=inventory.counts[id],placed=used.filter(a=>a.id===id),free=count-placed.length;
      if(tab==="stored"&&!free||tab==="used"&&!placed.length)continue;
      const card=document.createElement("article"),face=document.createElement("canvas");
      const name=document.createElement("b"),qty=document.createElement("small");
      card.dataset.id=id;face.width=98;face.height=70;
      paintPixelCanvas(face,()=>ikeaArt.draw(id,49,68,68));
      name.textContent=p.name+(p.shape==="rect"?" · 사각":"");
      qty.textContent="보관 "+free+" · 배치 "+placed.length;
      card.append(face,name,qty);
      if(free&&tab!=="used"){
        const add=document.createElement("button");
        add.dataset.add=id;
        const single=p.mode==="cover";
        add.disabled=single&&!!placed.length;
        add.textContent=add.disabled?"사용 중":draft.fittings[p.mode]&&draft.fittings[p.mode]!==id?"교체하기":"놓기";
        add.onclick=()=>{
          if(place(id))collection.close();
          else note.textContent=p.mode==="cover"&&!draft.bed?"침대를 먼저 배치해 주세요.":"빈자리가 부족해요. 다른 가구를 옮기거나 보관해 주세요.";
        };
        card.append(add);
      }
      if(tab!=="stored")placed.forEach(({key},index)=>{
        const row=document.createElement("div"),remove=document.createElement("button");
        if(!["cover","rug"].includes(key)){
          const chooseBtn=document.createElement("button");
          chooseBtn.dataset.select=key;
          chooseBtn.textContent=(placed.length>1?(index+1)+"번 ":"")+"선택";
          chooseBtn.onclick=()=>{pick(key);collection.close();};
          row.append(chooseBtn);
        }
        remove.dataset.stow=key;
        remove.textContent="보관";
        remove.onclick=()=>{stow(key);renderCollection();note.textContent=p.name+" 보관 · 배치 화면에서 저장해 주세요.";};
        row.append(remove);card.append(row);
      });
      grid.append(card);
    }
    if(!group.value||group.value==="기본 가구")for(const [key,label] of Object.entries(plan.basics)){
      const used=plan.isDefault(draft,key);
      if(!label.includes(term)||tab==="stored"&&used||tab==="used"&&!used)continue;
      const card=document.createElement("article"),face=document.createElement("canvas"),
        name=document.createElement("b"),qty=document.createElement("small"),row=document.createElement("div");
      face.width=98;face.height=70;card.dataset.basic=key;
      paintPixelCanvas(face,()=>studioArt.basicPreview(key));
      name.textContent=label;qty.textContent=used?"배치 중":"보관 중";
      function option(type,text,fn){
        const b=document.createElement("button");
        b.dataset[type]=key;b.textContent=text;b.onclick=fn;row.append(b);
      }
      if(used){
        option("select","선택",()=>{pick(key);collection.close();});
        option("stow","보관",()=>{stow(key);renderCollection();});
      }else option("add",draft[key]?"교체하기":"놓기",()=>{
        const next=plan.putDefault(draft,key);
        if(!next){note.textContent="빈자리가 부족해요. 다른 가구를 옮기거나 보관해 주세요.";return;}
        draft=next;pick(key);collection.close();
      });
      card.append(face,name,qty,row);grid.append(card);
    }
    note.textContent=grid.children.length?"놓거나 선택한 뒤 원하는 위치로 옮기고 배치를 저장하세요.":
      total?"조건에 맞는 물건이 없어요.":"가구는 IKEA에서 사고 꽃다발은 랄프스에서 친구에게 받을 수 있어요.";
  }
  async function openInventory(){
    if(!mine()||busy)return;
    if(!editor.open)showEditor();
    const ticket=++fetchId;
    inventory=null;tab="all";group.value=query.value="";
    $("collectionTotals").textContent="";
    grid.replaceChildren();note.textContent="가구를 불러오고 있어요…";
    collection.showModal();
    try{
      const data=await api("/studio",{op:"inventory",id:account.id,roomFormat:4});
      if(fetchId!==ticket||!collection.open||!mine())return;
      inventory=data;renderCollection();grid.scrollTop=0;
    }catch(err){if(ticket===fetchId)note.textContent=err.message;}
  }
  $("roomInventory").onclick=$("ikeaInventory").onclick=openInventory;
  $("collectionClose").onclick=()=>collection.close();
  group.onchange=query.oninput=()=>{renderCollection();grid.scrollTop=0;};
  for(const b of $("collectionTabs").children)b.onclick=()=>{tab=b.dataset.tab;renderCollection();grid.scrollTop=0;};
  $("studioReset").onclick=()=>{draft=plan.upgrade(initial);choose("bed");};
  $("studioCancel").onclick=()=>editor.close();
  editor.oncancel=e=>{if(busy)e.preventDefault();};
  editor.onclose=()=>{if(!editor.open)drag=null;};
  $("studioSave").onclick=async()=>{
    if(!mine()||busy||drag)return;
    busy=editor.inert=true;
    try {
      const state=await api("/studio",{op:"save",id:room.id,layout:draft,version,roomFormat:4});
      if(!editor.open||!mine()||state.id!==room.id)return;
      apply(state);editor.close();sync();toast("내 방 배치를 저장했어요.");
    }catch(e){status.textContent=e.message;}
    finally{busy=editor.inert=false;}
  };
  return {showEditor,place,pick,open,enter,name,blocked,unstick,interact,draw,seated,receive,use};
})();
