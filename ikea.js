const ikeaUI=(()=>{
  const {all,groups,byId}=ikeaCatalog;
  const dialog=$("ikeaShop"),grid=$("ikeaCards"),filter=$("ikeaGroup"),search=$("ikeaSearch"),
    action=$("ikeaAction"),status=$("ikeaStatus"),mine=$("ikeaOwned"),slots=$("ikeaSlot");
  const money=cents=>"$"+(cents/100).toFixed(2);
  const uses={bed:"기존 침대 프레임 교체",desk:"기존 책상 교체",sofa:"기존 소파 교체",
    cover:"침대에 씌우기",rug:"거실 러그 교체",small:"책상이나 책장에 놓기",floor:"바닥에 자유롭게 배치"};
  let inventory=null,editing=false,onlyOwned=false,product=null,busy=false,request=0;
  for(const group of groups)filter.add(new Option(group,group));
  const owned=p=>inventory?.owned.includes(p.id);
  const placed=p=>editing&&studioPlan.goods(studioUI.getDraft()).includes(p.id);
  const slotLabel=k=>k[0]==="d"?"책상 "+(+k[1]?"오른쪽":"왼쪽"):
    "책장 "+(Math.floor(+k[1]/2)+1)+"단 "+(+k[1]%2?"오른쪽":"왼쪽");
  function select(p){
    product=p;
    status.textContent="";
    grid.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed","false");
    if(p)grid.querySelector('[data-id="'+p.id+'"]').setAttribute("aria-pressed","true");
    $("ikeaDetail").hidden=!p;
    if(!p)return;
    const have=owned(p),inUse=placed(p);
    $("ikeaModel").textContent=p.model;
    $("ikeaName").textContent=p.name;
    $("ikeaSpec").textContent=p.variant;
    $("ikeaPrice").textContent=money(p.cents);
    $("ikeaLink").href=p.url;
    $("ikeaLink").title="품번 "+p.id.slice(1);
    $("ikeaHint").textContent=inUse?"내 방에 배치 중":uses[p.mode];
    paintPixelCanvas($("ikeaPreview"),()=>ikeaArt.draw(p.id,80,130,126));
    slots.hidden=p.mode!=="small"||!have||inUse;
    if(!slots.hidden){
      const fit=editing?studioUI.getDraft().fittings||{}:{};
      slots.replaceChildren();
      if(!editing)slots.add(new Option("빈자리에 자동 배치",""));
      for(const k of studioPlan.smallSlots){
        slots.add(new Option(slotLabel(k)+(fit[k]?" · "+byId[fit[k]].name+" 교체":""),k));
      }
      if(editing)slots.value=studioPlan.smallSlots.find(k=>!fit[k])||"d0";
    }
    action.disabled=busy||!!account&&!inventory;
    action.textContent=!account?"로그인하고 구매":!inventory?"불러오는 중…":
      editing?(inUse?"보관하기":"배치하기"):have?"내 방에 놓기":money(p.cents)+" 구매";
    if(inventory&&!have&&inventory.balance<p.cents){
      action.disabled=true;action.textContent=money(p.cents-inventory.balance)+" 부족";
      status.textContent="뽀모도로로 게임 머니를 모아 보세요.";
    }
  }
  function list(reset=false){
    const term=search.value.toLowerCase().trim();
    const products=all.filter(p=>(!onlyOwned||owned(p))&&(!filter.value||p.group===filter.value)&&
      [p.name,p.model,p.variant,p.id,p.group].some(v=>v.toLowerCase().includes(term)));
    const pos=reset?0:grid.scrollTop;
    grid.replaceChildren();
    $("ikeaCount").textContent=products.length+"종";
    $("ikeaBalance").textContent=inventory?"잔액 "+money(inventory.balance):"";
    mine.setAttribute("aria-pressed",String(onlyOwned));
    mine.textContent="내 가구"+(inventory?" "+inventory.owned.length:"");
    if(!products.length){
      const empty=document.createElement("p");
      empty.textContent=onlyOwned&&!inventory?"보유 가구를 불러오고 있어요…":
        onlyOwned&&!inventory.owned.length?"보유한 가구가 없어요. 지도에서 IKEA를 찾아보세요.":"검색 조건에 맞는 상품이 없어요.";
      grid.append(empty);
    }
    for(const p of products){
      const btn=document.createElement("button"),pic=document.createElement("canvas"),
        name=document.createElement("span"),price=document.createElement("b");
      btn.dataset.id=p.id;
      pic.width=100;pic.height=86;
      paintPixelCanvas(pic,()=>ikeaArt.draw(p.id,50,83,80));
      name.textContent=p.name;
      price.textContent=money(p.cents);
      btn.append(pic,name,price);
      if(owned(p)){
        const badge=document.createElement("small");
        badge.textContent=placed(p)?"배치 중":"보유";btn.append(badge);
      }
      btn.onclick=()=>select(p);
      grid.append(btn);
    }
    grid.scrollTop=pos;
    select(!reset&&products.includes(product)?product:products[0]);
  }
  function lock(value){
    busy=value;
    for(const control of [search,mine,filter,action,slots])control.disabled=value;
    grid.inert=value;
  }
  async function open(zone="",fromEditor=false){
    const featured=typeof zone==="number"?all[zone]:null;
    function showProducts(){
      list(true);
      if(featured){
        select(featured);
        grid.querySelector('[data-id="'+featured.id+'"]').scrollIntoView({block:"nearest"});
      }
    }
    const ticket=++request;
    keys={};message.blur();log.hidden=true;
    inventory=null;editing=onlyOwned=fromEditor;
    search.value="";filter.value=featured?featured.group:zone;
    mine.hidden=editing||!account;
    $("ikeaTitle").textContent=editing?"내 가구":"가구 쇼핑";
    dialog.showModal();
    lock(!!account);showProducts();
    if(!account)return;
    try {
      const data=await api("/studio",{op:"inventory",id:account.id});
      if(ticket!==request||!dialog.open)return;
      inventory=data;lock(false);showProducts();
    }catch(err){
      if(ticket!==request||!dialog.open)return;
      lock(false);action.disabled=true;action.textContent="불러오기 실패";
      if(editing)grid.textContent=err.message;
      else status.textContent=err.message;
    }
  }
  search.oninput=filter.onchange=()=>list(true);
  mine.onclick=()=>{onlyOwned=!onlyOwned;search.value="";filter.value="";list(true);};
  $("ikeaClose").onclick=()=>dialog.close();
  dialog.onclose=()=>{if(!dialog.open)++request;};
  document.addEventListener("palm-account-change",()=>dialog.close());
  action.onclick=async()=>{
    if(busy||!product)return;
    if(!account){
      const index=product.i;dialog.close();
      $("authDialog").addEventListener("close",()=>{
        if(account&&me.location==="ikea")open(index);
      },{once:true});
      openAccount();return;
    }
    const p=product,ticket=request,id=account.id;
    if(editing){
      if(studioUI.place(p.id,slots.value))dialog.close();
      else status.textContent="빈자리가 부족해요. 다른 가구를 옮겨 보세요.";
      return;
    }
    const have=owned(p);
    lock(true);
    status.textContent=have?"내 방으로 이동 중…":"결제 중…";
    try{
      if(have){
        const state=await api("/studio",{op:"visit",id});
        if(ticket!==request||!dialog.open||account?.id!==id)return;
        dialog.close();travelTo("studio",false,state);studioUI.showEditor();
        const slot=slots.value||studioPlan.smallSlots.find(k=>!state.layout.fittings?.[k]);
        if(studioPlan.goods(state.layout).includes(p.id))$("planStatus").textContent="이미 배치한 가구예요. ‘내 가구’에서 보관할 수 있어요.";
        else if(!studioUI.place(p.id,slot))$("planStatus").textContent="빈자리가 부족해요. 다른 물건을 보관한 뒤 ‘내 가구’에서 꺼내세요.";
      }else{
        const data=await api("/studio",{op:"buy",item:p.id,id,requestId:crypto.randomUUID(),expectedCents:p.cents});
        refreshStudy();
        if(ticket!==request||!dialog.open||account?.id!==id)return;
        inventory=data;lock(false);list();
        status.textContent=data.charged?"구매 완료 · 내 가구에 저장했어요.":"이미 보유한 상품이에요.";
      }
    }catch(err){
      if(ticket===request&&dialog.open){lock(false);status.textContent=err.message;}
    }
  };
  return {open};
})();
