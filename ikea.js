const ikeaUI=(()=>{
  const {all,groups}=ikeaCatalog;
  const dialog=$("ikeaShop"),grid=$("ikeaCards"),filter=$("ikeaGroup"),search=$("ikeaSearch"),
    action=$("ikeaAction"),status=$("ikeaStatus"),mine=$("ikeaOwned"),home=$("ikeaGoHome");
  const money=cents=>"$"+(cents/100).toFixed(2);
  const uses={bed:"침대 교체 또는 추가 배치",desk:"책상 교체 또는 추가 배치",sofa:"소파 교체 또는 추가 배치",
    cover:"침대에 씌우기",rug:"게임 내 모양별 별도 구매",mirror:"내 방 벽에 거울 걸기",art:"내 방 벽에 그림 걸기",small:"가구 위에 자유롭게 놓기",floor:"바닥에 자유롭게 배치"};
  let inventory=null,onlyOwned=false,onlyNew=false,product=null,busy=false,request=0;
  for(const group of groups)filter.add(new Option(group,group));
  const arrivals=$("ikeaNew");
  const owned=p=>inventory?.owned.includes(p.id);
  const quantity=p=>inventory?.counts[p.id]||0;
  let confirmAgain=false,retryId;
  function select(p){
    if(product!==p)retryId=null;
    confirmAgain=false;
    product=p;
    status.textContent="";
    grid.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed","false");
    if(p)grid.querySelector('[data-id="'+(onlyOwned?p.id:p.base||p.id)+'"]')?.setAttribute("aria-pressed","true");
    $("ikeaDetail").hidden=!p;
    if(!p)return;
    const have=owned(p);
    $("rugOptions").hidden=p.mode!=="rug"||onlyOwned;
    for(const button of $("rugOptions").children){
      const id=(p.base||p.id)+button.dataset.suffix;
      button.setAttribute("aria-pressed",String(p.id===id));
      button.onclick=()=>select(ikeaCatalog.byId[id]);
    }
    $("ikeaModel").textContent=p.model;
    $("ikeaName").textContent=p.name+(p.shape==="rect"?" · 사각":"");
    $("ikeaSpec").textContent=p.variant;
    $("ikeaPrice").textContent=money(p.cents);
    $("ikeaLink").href=p.url;
    $("ikeaLink").title="품번 "+p.id.slice(1,9);
    $("ikeaHint").textContent=(have?"보유 "+quantity(p)+"개 · ":"")+uses[p.mode];
    paintPixelCanvas($("ikeaPreview"),()=>ikeaArt.draw(p.id,80,130,126));
    home.hidden=!have;
    home.disabled=busy;
    action.disabled=busy||!!account&&!inventory;
    action.textContent=!account?"로그인하고 구매":!inventory?"불러오는 중…":
      money(p.cents)+(have?" 하나 더 구매":" 구매");
    if(inventory&&inventory.balance<p.cents){
      action.disabled=true;action.textContent=money(p.cents-inventory.balance)+" 부족";
      if(!have)status.textContent="뽀모도로로 게임 머니를 모아 보세요.";
    }
  }
  function list(reset=false){
    const term=search.value.toLowerCase().trim();
    const products=(onlyOwned&&inventory?inventory.owned.map(id=>ikeaCatalog.byId[id]).filter(Boolean):all).filter(p=>(!onlyNew||p.i>=150)&&(!onlyOwned||owned(p))&&(!filter.value||p.group===filter.value)&&
      [p.name,p.model,p.variant,p.id,p.group].some(v=>v.toLowerCase().includes(term)));
    const pos=reset?0:grid.scrollTop;
    grid.replaceChildren();
    $("ikeaCount").textContent=products.length+"종";
    $("ikeaBalance").textContent=inventory?"잔액 "+money(inventory.balance):"";
    arrivals.setAttribute("aria-pressed",String(onlyNew));
    mine.setAttribute("aria-pressed",String(onlyOwned));
    mine.textContent="내 가구"+(inventory?" "+Object.values(inventory.counts).reduce((a,b)=>a+b,0):"");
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
      name.textContent=p.name+(onlyOwned&&p.shape==="rect"?" · 사각":"");
      price.textContent=money(p.cents);
      btn.append(pic,name,price);
      if(owned(p)){
        const badge=document.createElement("small");
        badge.textContent="보유 "+quantity(p)+"개";btn.append(badge);
      }
      btn.onclick=()=>select(p);
      grid.append(btn);
    }
    grid.scrollTop=pos;
    select(!reset&&product&&products.some(p=>p===product||!onlyOwned&&p.id===product.base)?product:products[0]);
  }
  function lock(value){
    busy=value;
    for(const control of [search,mine,arrivals,filter,action,home])control.disabled=value;
    grid.inert=value; $("rugOptions").inert=value;
  }
  async function open(zone=""){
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
    inventory=null;onlyOwned=onlyNew=false;retryId=null;
    search.value="";filter.value=featured?featured.group:zone;
    mine.hidden=!account;
    $("ikeaTitle").textContent="가구 쇼핑";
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
      status.textContent=err.message;
    }
  }
  search.oninput=()=>list(true);
  filter.onchange=()=>{if(groups.indexOf(filter.value)<15)onlyNew=false;list(true);};
  arrivals.onclick=()=>{onlyNew=!onlyNew;onlyOwned=false;search.value="";filter.value="";list(true);};
  mine.onclick=()=>{onlyNew=false;onlyOwned=!onlyOwned;search.value="";filter.value="";list(true);};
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
    if(owned(p)&&!confirmAgain){
      confirmAgain=true;
      action.textContent=money(p.cents)+" 결제하기";
      status.textContent=p.mode==="cover"?"이 상품은 여러 장을 사도 한 번에 한 장만 사용해요.":"하나 더 사면 총 "+(quantity(p)+1)+"개가 돼요.";
      return;
    }
    lock(true);status.textContent="결제 중…";
    retryId=retryId||crypto.randomUUID();
    try{
      const data=await api("/studio",{op:"buy",item:p.id,id,requestId:retryId,expectedCents:p.cents});
      refreshStudy();
      if(ticket!==request||!dialog.open||account?.id!==id)return;
      retryId=null;inventory=data;lock(false);list();
      status.textContent="구매 완료 · 내 가구에 "+quantity(p)+"개 있어요.";
    }catch(err){
      if(ticket===request&&dialog.open){lock(false);status.textContent=err.message;}
    }
  };
  home.onclick=async()=>{
    if(!account||busy||!product||!owned(product))return;
    const p=product,ticket=request,id=account.id;
    lock(true);status.textContent="내 방으로 이동 중…";
    try{
      const state=await api("/studio",{op:"visit",id,roomFormat:3});
      if(ticket!==request||!dialog.open||account?.id!==id)return;
      dialog.close();travelTo("studio",false,state);studioUI.showEditor();
      const copies=studioPlan.placements(studioPlan.upgrade(state.layout)).filter(item=>item.id===p.id);
      if(copies.length>=quantity(p)||copies.length&&p.mode==="cover"){
        studioUI.pick(copies[0].key);
      }else if(!studioUI.place(p.id))$("planStatus").textContent="공간이 부족해요. 다른 물건을 보관한 뒤 ‘내 가구’에서 꺼내세요.";
    }catch(err){
      if(ticket===request&&dialog.open){lock(false);status.textContent=err.message;}
    }
  };
  return {open};
})();
