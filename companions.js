const companions=(()=>{
  const dialog=$("petStore"),cards=$("petCards"),search=$("petSearch"),nick=$("petNick"),status=$("petStatus");
  const tabs=[...dialog.querySelectorAll("[data-pets]")],modes=[...dialog.querySelectorAll("[data-mode]")];
  const {all,byId,price}=petBreeds,usd=c=>"$"+(c/100).toFixed(c%100?2:0);
  const where={home:"내 방에서 산책 중",follow:"나를 따라다니는 중",rest:"쉬는 중"};
  let pets=[],balance=null,filter="all",selection=null,busy=false,ticket=0,retry,loginTo="",claim=true;
  const owned=id=>pets.find(p=>p.breed===id);
  const inShop=()=>me.location==="petshop";
  const element=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n;};
  const {supplies,forPet}=petBreeds;
  const careButtons=[...$("petCare").querySelectorAll("[data-care]")];
  const actions=new Map();
  let bag={},careRetry=null,buyRetry=null,wantedBreed="";
  function supplyShelf(){
    const tip=$("petTip");
    tip.textContent="사료는 5회분, 간식은 3회분이에요. 장난감은 한 번 사면 계속 쓸 수 있어요.";
    for(const [sku,item] of Object.entries(supplies)){
      const toy=item.action==="play",count=bag[sku]||0;
      const card=element("article",""),face=document.createElement("canvas");
      card.dataset.species=item.cat?"cat":"dog";
      face.width=80;face.height=80;petArt.supplyIcon(face,sku);
      const info=element("div","");
      info.append(element("small",(item.cat?"고양이":"강아지")+" · "+(toy?"장난감":item.action==="feed"?"사료":"간식")),
        element("strong",item.name),element("span",toy?(count?"보유 중":"영구 사용"):item.units+"회분 · 남은 양 "+count+"회"));
      const buy=element("button",toy&&count?"구매 완료":!account?"로그인 · "+usd(item.cents):"구매 · "+usd(item.cents));
      buy.dataset.supply=sku;
      buy.setAttribute("aria-label",item.name+" "+buy.textContent);
      buy.disabled=!!(busy||toy&&count||account&&balance===null);
      buy.onclick=()=>{
        if(!account)return login("supplies");
        if(balance<item.cents){status.textContent="잔액이 "+usd(item.cents-balance)+" 부족해요.";return;}
        if(buyRetry?.item!==sku)buyRetry={item:sku,cents:item.cents,requestId:crypto.randomUUID()};
        request("supply",buyRetry);
      };
      card.append(face,info,buy);cards.append(card);
    }
  }
  function careOptions(pet){
    $("petCare").hidden=!pet;
    if(!pet)return;
    const rest=pet.mode==="rest";
    $("petSupplies").textContent=inShop()?"펫 용품 보기":"펫 스토어로 이동";
    for(const b of careButtons){
      const action=b.dataset.care,sku=forPet(pet.breed,action),count=bag[sku]||0;
      b.disabled=busy||rest;
      const detail=action==="pet"?"살살 쓰담쓰담":action==="play"?(count?supplies[sku].name:"맨손 놀이"):
        (count?supplies[sku].name+" "+count+"회":"재고 없음");
      b.querySelector("small").textContent=detail;
    }
    $("petCareTip").textContent=rest?"쉬는 중이에요. 내 방에 풀어놓거나 따라다니기를 선택해 주세요.":"사료와 간식은 고양이끼리, 강아지끼리 나눠 먹어요.";
  }
  function noteAction(record){
    const id=record.owner+"/"+record.breed;
    if((actions.get(id)?.started||0)<record.started)actions.set(id,record);
  }
  function careReply(record){
    noteAction(record);
    const action=record.action,sku=record.sku,pet=owned(record.breed);
    const line=action==="pet"?"쓰다듬으니 좋아해요!":action==="play"?
      (sku?supplies[sku].name+" 놀이 중!":"손을 톡톡 쳐요!"):(action==="feed"?"밥":"간식")+"을 먹어요. "+supplies[sku].name+" "+bag[sku]+"회 남음";
    const notice=pet.nickname+" · "+line;
    if(positions.some(p=>p.mine&&p.breed===record.breed)){
      dialog.close();toast(notice);
    }
    return notice;
  }
  for(const button of careButtons)button.onclick=()=>{
    if(busy||!owned(selection))return;
    const action=button.dataset.care,item=forPet(selection,action);
    if((action==="feed"||action==="treat")&&!bag[item]){
      status.textContent=supplies[item].name+" 재고가 없어요. 펫 스토어에서 구입해 주세요.";
      $("petSupplies").focus();return;
    }
    if(careRetry?.action!==action||careRetry.breed!==selection)
      careRetry={action,breed:selection,requestId:crypto.randomUUID()};
    request("care",careRetry);
  };
  $("petSupplies").onclick=()=>{
    if(!inShop()){dialog.close();travelTo("petshop",false);open("supplies");}
    else browse("supplies");
  };
  function renderCards(){
    const key=search.value.replace(/\s+/g,"").toLowerCase();
    cards.replaceChildren();
    for(const b of tabs){
      b.hidden=!inShop()&&b.dataset.pets!=="mine";
      b.setAttribute("aria-pressed",String(filter===b.dataset.pets));
    }
    $("petFunds").textContent=!account?"게스트":balance===null?"불러오는 중":"잔액 "+usd(balance);
    const suppliesOpen=filter==="supplies";
    cards.classList.toggle("supply-shelf",suppliesOpen);search.hidden=suppliesOpen;
    if(suppliesOpen){supplyShelf();return;}
    const list=filter==="mine"?pets.map(p=>byId[p.breed]).filter(Boolean):all;
    for(const p of list){
      const pet=owned(p.id);
      if(filter==="cat"&&!p.cat||filter==="dog"&&p.cat)continue;
      if(key&&![p.name,p.id,pet?.nickname||""].some(s=>s.replace(/\s+/g,"").toLowerCase().includes(key)))continue;
      const card=document.createElement("button"),face=document.createElement("canvas");
      card.dataset.breed=p.id;card.dataset.type=p.cat?"cat":"dog";
      face.width=96;face.height=80;petArt.icon(face,p.id);
      card.append(face,element("strong",filter==="mine"?pet.nickname:p.name),
        element("small",pet?where[pet.mode]:(p.cat?"고양이":"강아지")+" · "+usd(price)));
      if(pet)card.classList.add("adopted");
      card.onclick=()=>detail(p.id);cards.append(card);
    }
    if(!cards.childElementCount){
      const info=element("p",key?"일치하는 동물이 없어요.":account&&balance===null?"반려동물을 불러오고 있어요.":!account?"로그인하면 내 반려동물과 함께할 수 있어요.":"아직 입양한 친구가 없어요.");
      if(!key&&(!account||balance!==null)){
        const action=element("button",!account?"로그인":inShop()?"입양할 친구 보기":"펫 스토어로 이동");
        action.id="petVisit";
        action.onclick=()=>{if(!account)login("mine");else if(inShop())browse("all");else{dialog.close();travelTo("petshop",false);}};
        info.append(action);
      }
      cards.append(info);
    }
    $("petTip").textContent=filter==="mine"?"돌볼 친구를 골라 주세요. 이름이나 지낼 곳도 바꿀 수 있어요.":"입양비는 한 마리당 "+usd(price)+"예요. 입양하면 내 방에서 기다려요.";
  }
  function browse(tab){
    filter=tab;wantedBreed="";selection=null;search.value="";status.textContent="";
    $("petBrowse").hidden=false;$("petDetail").hidden=true;renderCards();cards.scrollTop=0;
  }
  function detail(id,keepName=false){
    const p=byId[id],pet=owned(id);if(!p)return;
    selection=id;
    $("petBrowse").hidden=true;$("petDetail").hidden=false;
    $("breedName").textContent=p.name;
    $("petLocation").textContent=(p.cat?"고양이":"강아지")+" · "+(pet?where[pet.mode]:"입양비 "+usd(price));
    petArt.icon($("petPortrait"),id);
    if(!keepName)nick.value=pet?.nickname||p.nick;
    careOptions(pet);
    $("petModes").hidden=$("petRename").hidden=!pet;
    for(const b of modes){
      b.setAttribute("aria-pressed",String(pet?.mode===b.dataset.mode));
      b.disabled=busy||pet?.mode===b.dataset.mode;
    }
    $("petGuide").textContent=pet?
      "한 마리만 따라다닐 수 있어요. 새 친구를 데리고 나가면 이전 친구는 내 방으로 돌아가요.":
      !account?"로그인하면 입양하고 내 방에 풀어놓을 수 있어요.":balance===null?"잔액을 확인하고 있어요.":balance<price?
      "잔액 "+usd(balance)+" · 뽀모도로 25분으로 $250를 모을 수 있어요.":"입양 후 잔액 "+usd(balance-price)+" · 품종별로 한 마리씩 입양할 수 있어요.";
    $("petAdopt").hidden=!!pet;
    $("petAdopt").textContent=account?"입양하기 · "+usd(price):"로그인하고 입양하기";
    $("petAdopt").disabled=!!(busy||!inShop()||account&&(balance===null||balance<price));
    $("petRename").disabled=busy;
    if(!keepName)status.textContent="";
  }
  function login(target){loginTo=target;dialog.close();openAccount();}
  $("authDialog").addEventListener("close",()=>{
    if(loginTo&&account)open(loginTo);
    loginTo="";
  });
  async function request(op,more={}){
    if(!account||busy)return;
    const owner=account.id,seq=++ticket;
    busy=true;dialog.setAttribute("aria-busy","true");
    if(op!=="list"){dialog.inert=true;status.textContent="저장 중…";}
    let notice="";
    try{
      const state=await api("/pets",{owner,op,...more});
      if(seq!==ticket||account?.id!==owner)return;
      pets=state.pets;balance=state.balance;bag=state.bag||{};
      if(wantedBreed&&owned(wantedBreed)&&!selection)selection=wantedBreed;
      wantedBreed="";
      if(op!=="list"){
        sync();if(op==="adopt"||op==="supply")refreshStudy();
        if(op==="care"){
          careRetry=null;notice=careReply(state.care);
        }else if(op==="supply"){
          buyRetry=null;
          const product=supplies[more.item];
          notice=product.name+" 구매 완료 · "+(product.action==="play"?"계속 사용할 수 있어요.":bag[more.item]+"회 남음");
        }else{
          if(op==="adopt")retry=null;
          notice=op==="adopt"?more.nickname+" 입양 완료! 내 방에서 만나요.":op==="rename"?"이름을 바꿨어요.":where[more.mode];
        }
      }
    }catch(err){
      if(err.status){if(op==="supply")buyRetry=null;if(op==="care")careRetry=null;}
      notice=err.message||"다시 시도해 주세요.";
    }
    finally{
      if(seq===ticket){
        busy=false;dialog.inert=false;dialog.removeAttribute("aria-busy");
        if(dialog.open){
          const scroll=cards.scrollTop;
          renderCards();cards.scrollTop=scroll;
          if(selection)detail(selection,op!=="list"||document.activeElement===nick);
          status.textContent=notice;
        }
      }
    }
  }
  function open(target="all"){
    if(!joined||busy&&dialog.open)return;
    keys={};message.blur();log.hidden=true;
    $("petKicker").textContent=inShop()?"STANFORD SHOPPING CENTER":"PALM QUAD";
    $("petHeading").textContent=inShop()?"Paw House":"내 반려동물";
    browse(inShop()?["cat","dog","mine","supplies"].includes(target)?target:"all":"mine");
    if(byId[target]){
      if(owned(target)||inShop()&&!positions.some(p=>p.mine&&p.breed===target))detail(target);
      else wantedBreed=target;
    }
    if(!dialog.open)dialog.showModal();
    request("list");
  }
  for(const b of tabs)b.onclick=()=>browse(b.dataset.pets);
  for(const b of modes)b.onclick=()=>request("mode",{breed:selection,mode:b.dataset.mode});
  $("studioPets").onclick=()=>{$("studioHall").close();open("mine");};
  $("petClose").onclick=()=>dialog.close();
  $("petBack").onclick=()=>{selection=null;$("petDetail").hidden=true;$("petBrowse").hidden=false;status.textContent="";};
  search.oninput=()=>{renderCards();cards.scrollTop=0;};
  $("petAdopt").onclick=()=>{
    if(!account)return login(selection);
    if(!inShop()||!selection||owned(selection))return;
    if(!nick.value.trim()){status.textContent="이름을 지어 주세요.";nick.focus();return;}
    if(retry?.breed!==selection)retry={breed:selection,requestId:crypto.randomUUID()};
    request("adopt",{...retry,nickname:nick.value.trim(),cents:price});
  };
  $("petRename").onclick=()=>request("rename",{breed:selection,nickname:nick.value.trim()});
  dialog.oncancel=event=>{if(dialog.inert)event.preventDefault();};
  document.addEventListener("palm-account-change",()=>{
    ticket++;busy=false;claim=true;pets=[];retry=null;balance=null;
    bag={};wantedBreed="";actions.clear();careRetry=buyRetry=null;
    me.follower=me.petName=null;dialog.inert=false;dialog.close();
  });
  // Home pets use the room layout and server clock, even when the owner is offline.
  // Build a small connected walk over open floor once per pet and layout.
  let home=[],roomKey="",trails=new Map(),drift=0,positions=[],lastFrame=0;
  const followers=new Map();
  function receive(self,room,atHome,now,sentOwner,events=[]){
    for(const event of events)noteAction(event);
    for(const [k,event] of actions)if(now-event.started>=4800)actions.delete(k);
    if(sentOwner===me.account_id){
      me.petCrown=!!self?.petCrown;me.follower=self?.follower||null;me.petName=self?.petName||null;
      if(self?.account_id&&self.account_id===sentOwner)claim=false;
    }
    drift=now-Date.now();
    const next=room?room.id+":"+room.version:"";
    if(roomKey!==next){trails.clear();roomKey=next;}
    home=room&&room.id===me.studio_id?atHome||[]:[];
  }
  function wander(id){
    let seed=[...id].reduce((n,x)=>n*31+x.charCodeAt(0)>>>0,11);
    const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
    const ok=(x,y)=>!studioUI.blocked(x,y)&&!studioUI.blocked(x-7,y)&&!studioUI.blocked(x+7,y);
    let x=252,y=196;
    for(let i=0;i<48;i++){
      const a=280+rand(40)*8,b=124+rand(24)*8;
      if(ok(a,b)){x=a;y=b;break;}
    }
    const path=[[x,y]];
    const dirs=[[8,0],[0,8],[-8,0],[0,-8]];
    let d=rand(4);
    for(let i=0;i<34;i++){
      if(i%7===0)d=(d+1+rand(3))%4;
      for(let j=0;j<4;j++){
        const [dx,dy]=dirs[d];if(ok(x+dx,y+dy)){x+=dx;y+=dy;break;}
        d=(d+1)%4;
      }
      path.push([x,y]);
      if(i===12||i===28)for(let j=0;j<5;j++)path.push([x,y]);
    }
    return path.concat([...path].reverse());
  }
  function draw(t){
    positions=[];
    const elapsed=Math.min(70,t-lastFrame);lastFrame=t;
    if(me.location==="studio"&&roomKey.startsWith(me.studio_id+":")){
      const now=Date.now()+drift;
      for(const p of home){
        if(!trails.has(p.breed))trails.set(p.breed,wander(p.breed));
        const care=actions.get(me.studio_id+"/"+p.breed);
        // Hold at the current spot to eat. Ease back onto the shared trail after the animation.
        const elapsedCare=care?Math.max(0,now-care.started):0;
        const pause=Math.min(elapsedCare,Math.max(0,4800-elapsedCare)*2/3);
        const path=trails.get(p.breed),phase=(now-pause)/350%path.length,i=Math.floor(phase),u=phase-i;
        const [x,y]=path[i],[a,b]=path[(i+1)%path.length];
        positions.push({...p,care,x:x+(a-x)*u,y:y+(b-y)*u,walking:x!==a||y!==b,dir:a===x?1:a-x,mine:me.studio_id===me.account_id});
      }
    }
    const visible=new Set();
    for(const user of [me,...others]){
      if(!user.follower||!sameScene(user)||user.away||visible.has(user.account_id))continue;
      visible.add(user.account_id);
      const key=user.account_id;
      const scene=me.location+(me.studio_id||"");
      let pet=followers.get(key);
      const x=user.x,y=user.y;
      if(!pet||pet.scene!==scene||dist(x,y,pet.x,pet.y)>125){
        pet={x:x+29,y:y+6,scene,stuck:360};followers.set(key,pet);
      }
      // Stay a body length behind the owner. Move to the nearest open spot
      // beside a seated player rather than covering their chair.
      const dx=x-(pet.lastX??x),dy=y-(pet.lastY??y);
      pet.lastX=x;pet.lastY=y;
      const angle=Math.hypot(dx,dy)>.4?Math.atan2(-dy,-dx):Math.atan2(pet.y-y,pet.x-x);
      let a=x,b=y;
      for(const radius of [31,40,52,65]){
        for(let n=0;n<12;n++){
          const turn=angle+Math.ceil(n/2)*(n%2?-1:1)*Math.PI/6;
          const tx=x+Math.cos(turn)*radius,ty=y+Math.sin(turn)*radius;
          if(!blocked(tx,ty)&&ty>y-25){a=tx;b=ty;break;}
        }
        if(a!==x||b!==y)break;
      }
      // Move through the same walkable aisles as the player. If a teleport or
      // rearranged desk strands the pet, settle at the next open point.
      const distance=dist(a,b,pet.x,pet.y),walking=distance>1.6;
      if(walking){
        const u=Math.min(1,elapsed*.13/distance);
        if(Math.abs(a-pet.x)>1.5)pet.dir=a-pet.x;
        const tx=pet.x+(a-pet.x)*u,ty=pet.y+(b-pet.y)*u;
        if(!blocked(tx,ty)){pet.x=tx;pet.y=ty;pet.stuck=0;}
        else if(!blocked(tx,pet.y)&&Math.abs(tx-pet.x)>.15)pet.x=tx;
        else if(!blocked(pet.x,ty)&&Math.abs(ty-pet.y)>.15)pet.y=ty;
        else if((pet.stuck=(pet.stuck||0)+elapsed)>360){pet.x=a;pet.y=b;pet.stuck=0;}
      }
      positions.push({crown:user.petCrown,care:actions.get(key+"/"+user.follower),breed:user.follower,nickname:user.petName,x:pet.x,y:pet.y,dir:pet.dir||1,walking,mine:user===me});
    }
    for(const k of followers.keys())if(!visible.has(k))followers.delete(k);
    const now=Date.now()+drift;
    for(const pet of positions.sort((a,b)=>a.y-b.y)){
      if(pet.mine&&plannerUI.celebrating()){
        const wave=t/142+pet.x;
        petArt.reaction({...pet,x:pet.x+Math.round(Math.sin(wave)*5),y:pet.y-Math.round(Math.abs(Math.sin(wave))*6),walking:true,care:{action:"pet"}},t,Math.floor(t%1350));
      }else petArt.reaction(pet,t+pet.y*5,now-pet.care?.started);
    }
    if(dialog.open&&selection&&!$("petCare").hidden){
      const care=actions.get(me.account_id+"/"+selection),canvas=$("petPortrait");
      if(care){
        canvas.dataset.playing="yes";
        paintPixelCanvas(canvas,()=>at(72,106,()=>petArt.reaction({breed:selection,crown:me.petCrown,care,x:0,y:0,dir:1},t,now-care.started),2.5));
      }else if(canvas.dataset.playing){delete canvas.dataset.playing;petArt.icon(canvas,selection);}
    }
  }
  function interact(x,y){
    const p=positions.filter(a=>Math.abs(a.x-x)<15&&y>=a.y-25&&y<=a.y+3)
      .sort((a,b)=>dist(x,y,a.x,a.y-10)-dist(x,y,b.x,b.y-10))[0];
    if(p){if(p.mine)open(p.breed);else toast(p.nickname+" · "+byId[p.breed].name);return true;}
    return false;
  }
  function displayHit(x,y){
    if(inShop()){
      const id=petArt.hit(x,y);
      if(id){open(id);return true;}
    }
    return false;
  }
  return {open,draw,receive,interact,displayHit,claim:()=>!!account&&claim};
})();
