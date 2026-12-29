// Ralph's clubhouse. The server matches two current visitors and owns the bill and chess rules.
const ralphCafe=(()=>{
  const dialog=$("ralphMenu"),body=$("rcBody"),note=$("rcNote"),invite=$("rcInvite"),resume=$("rcResume");
  const activities={
    order:["커피 주문","원형 바 · 음료 4종"],seat:["자리 고르기","공부 · 미팅 · 휴식"],
    paper:["신문 읽는 척하기","오늘의 캠퍼스 소식"],novel:["책 골라 읽기","서재의 짧은 소설"],
    hearth:["벽난로 앞에서 커피 마시기","음료가 필요해요"],
    chess:["체스 두기","친구와 한 판"],flowers:["꽃다발 선물","장미 꽃다발 · $15"],
    tea:["애프터눈 티","2인 세트 · $48"],film:["필름 사진 찍기","장미 아치 · 둘이서"]
  };
  const prices={flowers:1500,tea:4800};
  const stories=[
    ["돌아오는 책갈피","월요일마다 서재 맨 끝의 책을 펼쳤다. 한 번도 같은 쪽에 책갈피가 꽂혀 있지 않았다. 오늘은 딱 한 장 뒤에, 작은 글씨가 보였다.","‘여기서부터는 같이 읽어요.’ 책장 너머에서 누군가 조심스럽게 의자를 하나 더 꺼냈다."],
    ["사라진 나이트","테라스의 흰 나이트가 또 사라졌다. 커피 두 잔을 주문하고 창가로 돌아오니 작은 발자국이 체스판에서 화단까지 이어져 있었다.","장미 덤불 아래 루나가 흰 나이트를 품은 채 잠들어 있었다. 오늘 한 판은 무승부로 하기로 했다."],
    ["오후 네 시의 비","창문에 빗방울이 하나 맺힐 때마다 바리스타가 커피를 한 방울씩 내렸다. 빗줄기가 굵어질 무렵 내 잔은 가득 찼다.","우산을 두고 왔는데도 마음이 놓였다. 잔을 비우면 꼭 비가 그칠 것 같았다. 나는 한 모금을 남겨 두었다."]
  ];
  let view="",peerKey="",command=null,session=null,seatAfterOrder=false,story=0,from="",print=null,printStatus="";
  const el=(tag,text,cls="")=>{const n=document.createElement(tag);n.textContent=text;n.className=cls;return n;};
  function button(id,text,handler,hint=""){
    const b=el("button",text);b.type="button";b.dataset.rc=id;b.onclick=handler;
    if(hint)b.append(el("small",hint));
    body.append(b);return b;
  }
  function panel(id,title,sub){
    view=id;dialog.dataset.page=id;body.replaceChildren();note.textContent="";
    $("rcTitle").textContent=title;$("rcSub").textContent=sub;$("rcBack").hidden=id==="home";
    keys={};message.blur();log.hidden=true;
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
  }
  function open(){
    if(me.location!=="ralph")return;
    panel("home","Ralph’s Coffee","원형 바에서 주문하거나 매장 안의 가구를 눌러 보세요.");
    for(const [id,[name,detail]] of Object.entries(activities))
      button(id,name,()=>choose(id),detail);
    if(session)button("backToPair","진행 중 · "+activities[session.kind][0],showPair);
  }
  function choose(id){
    if(id==="order"){dialog.close();seatAfterOrder=false;showCafeOrder();return;}
    if(id==="seat"){dialog.close();showCafeMeetings();return;}
    if(id==="novel"){
      panel("library","The Library","책을 고르면 서재나 소파의 빈자리로 이동해요.");
      stories.forEach(([title],i)=>button("book"+i,title,()=>{
        story=i;takeSeat([74,75,70,71,72,73],"novel");
      },"단편 소설  ·  0"+(i+1)));return;
    }
    if(id==="paper"){
      if(others.some(p=>sameScene(p)&&p.activity==="paper")){toast("지금은 다른 친구가 신문을 보고 있어요.");return;}
      dialog.close();go(169,274,-1,id);return;
    }
    if(id==="hearth"){
      if(!me.cafeItem){
        dialog.close();seatAfterOrder=true;showCafeOrder();toast("음료를 주문하면 벽난로 앞으로 이동해요.");
      }else takeSeat([68,69],id);
      return;
    }
    if(session){showPair();return;}
    friends(id);
  }
  function takeSeat(ids,mode){
    const seat=ids.map(i=>currentShop().seats.find(s=>s.id===i)).find(s=>s&&!cafeSeatGuest(s.id));
    if(!seat){toast("지금은 빈자리가 없어요.");return false;}
    dialog.close();go(seat.x,seat.y,seat.id,mode);return true;
  }
  function collect(){
    if(!seatAfterOrder)return false;
    seatAfterOrder=false;return takeSeat([68,69],"hearth");
  }
  cafeOrderMenu.addEventListener("close",()=>seatAfterOrder=false);
  function page(n){
    panel("book",stories[story][0],"Ralph’s Library   ·   "+n+" / 2");
    body.append(el("article",stories[story][n]));
    button("turn",n===1?"다음 장 →":"← 앞장",()=>page(3-n));
    button("more","다른 책",()=>choose("novel"));
  }
  function arrive(mode){
    if(dialog.open)return;
    if(mode==="novel")page(1);
    if(mode==="paper"){
      panel("paper","The Palm Post","캠퍼스 일간지  ·  "+new Date().toLocaleDateString("ko-KR"));
      body.append(el("article","도서관에서 공부하겠다던 학생, 카페에서 네 번째 발견\n\n“자료 조사 중입니다.” 학생은 뒤집힌 신문을 다시 펼치며 말을 아꼈다."));
      button("pretend","고개 끄덕이며 읽는 척하기",()=>{dialog.close();toast("아주 중요한 기사를 읽는 중이에요.");});
    }
  }
  const nearby=()=>others.filter(p=>sameScene(p)&&!p.visitor&&!p.away);
  function friends(id,update=false){
    const peers=nearby(),key=JSON.stringify(peers.map(p=>[p.uid,p.name]));
    if(update&&key===peerKey)return;
    peerKey=key;
    panel("friends",activities[id][0],prices[id]?"친구가 수락하면 내가 $"+(prices[id]/100)+"를 내요. 거절하거나 초대가 만료되면 결제되지 않아요.":
      id==="film"?"수락하면 두 사람의 게임 앨범에 사진이 한 장씩 저장돼요.":"초대한 사람이 백으로 먼저 둬요. 체스판을 닫아도 계속 둘 수 있어요.");
    body.dataset.kind=id;
    if(prices[id]&&!account){note.textContent="게임 머니를 쓰려면 먼저 로그인해 주세요.";return;}
    if(!peers.length)note.textContent="지금 초대할 친구가 없어요. 같은 매장에 들어오면 여기에 표시돼요.";
    for(const p of peers)button("friend",p.name,()=>{
      if(command)return;
      send({op:"invite",kind:id,peer:p.uid,rid:crypto.randomUUID(),cents:prices[id]||0});
      note.textContent="초대를 보내는 중이에요…";
    },prices[id]?"초대 · 내가 $"+prices[id]/100+" 결제":"초대하기");
  }
  function send(data){
    if(command||me.location!=="ralph")return;
    command=data;sync();
  }
  function answer(op){if(session)send({op,rid:session.rid});}
  function controls(){
    const s=session,waiting=s?.state==="waiting",incoming=waiting&&!s.mine;
    invite.hidden=!incoming;resume.hidden=!s||incoming;
    if(!s)return;
    const who=s.mine?s.guest:s.host;
    if(incoming){
      $("rcInviteTitle").textContent=who+"님의 "+activities[s.kind][0]+
        (s.kind==="film"?" 초대 · 두 사람의 앨범에 저장돼요.":prices[s.kind]?" 초대 · 친구가 결제해요.":" 초대");
    }
    resume.textContent=waiting?"초대 확인 · "+who:activities[s.kind][0]+" · "+who;
  }
  function showPair(){
    const s=session;
    if(!s)return open();
    if(s.state==="waiting"){
      panel("waiting",activities[s.kind][0],s.mine?s.guest+"님의 수락을 기다리고 있어요. 초대는 1분 후에 만료돼요.":$("rcInviteTitle").textContent);
      if(!s.mine)button("accept","수락",()=>answer("accept"));
      button("finish",s.mine?"초대 취소":"거절",()=>answer("close"));return;
    }
    const who=s.mine?s.guest:s.host;
    if(s.kind==="chess")chess(s);
    if(s.kind==="film"){
      panel("film","Ralph’s · 35mm",s.host+" & "+s.guest);
      if(print){
        body.append(print);
        const a=el("a","사진 내려받기");a.download="Ralphs-Coffee.png";a.href=print.toDataURL();body.append(a);
        if(printStatus==="error")button("retry","앨범 저장 다시 시도",save);
      }
      note.textContent=printStatus==="error"?"앨범에 저장하지 못했어요.":printStatus;
    }
    if(s.kind==="tea"||s.kind==="flowers"){
      panel("together",activities[s.kind][0],s.kind==="tea"?who+"님과 정원에서 차를 마셔요.":"꽃다발을 "+(s.mine?who+"님께 건넸어요.":who+"님께 받았어요."));
      if(s.kind==="tea")body.append(el("article","Garden Afternoon Tea\n\n얼그레이 두 잔  ·  오이 샌드위치\n딸기 타르트  ·  갓 구운 스콘"));
      note.textContent=s.kind==="flowers"&&!s.mine?(account?"Studio → 내 방 → 내 가구 → 받은 선물에서 꺼내 놓아요.":"이 탭을 닫기 전에 로그인하면 내 방에 보관돼요."):s.host+"님이 $"+prices[s.kind]/100+"를 결제했어요.";
    }
    button("finish",s.kind==="chess"&&!s.board.result?"대국 종료":"함께하기 종료",()=>answer("close"));
  }
  async function save(){
    const pic=print;
    printStatus="앨범에 저장하는 중…";
    if(view==="film"&&dialog.open)showPair();
    try{await phoneExtras.saveFilm(pic);if(pic===print)printStatus="내 앨범에 저장했어요.";}
    catch{if(pic===print)printStatus="error";}
    if(view==="film"&&dialog.open&&pic===print)showPair();
  }
  function start(s){
    from="";
    const dest={film:[[500,150],[548,150]],tea:[[461,213],[566,213]],chess:[[27,279],[116,279]]};
    if(dest[s.kind])go(...dest[s.kind][s.mine?0:1],-1,s.kind);
    if(s.kind==="flowers"&&!s.mine)go(me.x,me.y,-1,"flowers");
    if(prices[s.kind]&&s.mine)refreshStudy();
    if(s.kind==="film"){
      const friend=others.find(p=>p.uid===s.peer);
      if(friend){
        print=ralphArt.film(...(s.mine?[me,friend]:[friend,me]));
        save();
      }
    }
    if(s.kind==="chess"||s.kind==="film")showPair();
    else{
      dialog.close();
      toast(s.kind==="flowers"?(s.mine?s.guest+"님에게 꽃다발을 선물했어요.":s.host+"님의 꽃다발 · "+(account?"내 방의 ‘내 가구’에 보관했어요.":"이 탭에서 로그인하면 방에 보관돼요.")):"둘이서 애프터눈 티를 즐겨요!");
    }
  }
  const glyph={k:"♚",q:"♛",n:"♞",r:"♜",b:"♝",p:"♟"};
  function chess(s){
    const b=s.board,side=s.mine?"w":"b",canMove=!b.result&&side===b.turn;
    panel("chess","Chess Club","백 "+s.host+"   ·   흑 "+s.guest);
    const board=el("div","","rc-board");
    body.append(board);
    const square=i=>"abcdefgh"[i%8]+(8-Math.floor(i/8));
    for(let pos=0;pos<64;pos++){
      const i=side==="w"?pos:63-pos,p=b.squares[i],sq=square(i);
      const cell=el("button",p?glyph[p[1]]:"");
      cell.type="button";cell.dataset.sq=sq;cell.dataset.side=p[0]||"";
      cell.classList.toggle("rc-dark",(pos+Math.floor(pos/8))%2===1);
      cell.classList.toggle("rc-selected",from===sq);
      const moves=from?b.legal.filter(m=>m.startsWith(from+sq)):[];
      if(moves.length)cell.classList.add("rc-legal");
      cell.setAttribute("aria-label",sq+(p?" "+p:""));
      cell.onclick=()=>{
        if(!canMove||command)return;
        if(moves.length>1){
          body.querySelector(".rc-promote")?.remove();
          const choices=el("div","","rc-promote");board.after(choices);
          for(let move of moves){
            const promote=el("button",glyph[move[4]]);promote.onclick=()=>play(move);choices.append(promote);
          }
          note.textContent="승격할 기물을 선택하세요.";return;
        }
        if(moves.length)return play(moves[0]);
        from=p[0]===side&&sq!==from?sq:"";showPair();
      };
      board.append(cell);
    }
    function play(move){
      from="";send({op:"move",rid:s.rid,ply:b.history.length,move});
    }
    note.textContent=b.result||((b.check?"체크!  ":"")+(canMove?"내 차례":"상대 차례")+"  ·  "+(b.history.slice(-4).join("  ")||"말을 고른 뒤 이동할 칸을 눌러요."));
  }
  const multi=["waiting","chess","film","together"];
  function receive(next,sent){
    if(command&&command!==sent)return;
    if(command===sent)command=null;
    const prev=session;
    session=["waiting","active"].includes(next.state)?next:null;
    if(prev && prev.rid!==session?.rid){
      if(requested===prev.kind||me.activity===prev.kind)doAction("stop");
      if(multi.includes(view))dialog.close();
      print=null;
    }
    if(!session){
      if(prev){
        toast(next.state==="failed"?"결제할 수 없어 초대가 취소됐어요.":next.state==="declined"?"초대가 거절됐어요.":"함께하기가 끝났어요.");
        print=null;controls();
      }
      if(dialog.open&&view==="friends"&&!sent)friends(body.dataset.kind,true);
    }else if(session.rid!==prev?.rid||session.state!==prev?.state){
      controls();
      if(session.state==="active")start(session);
      else if(session.mine){dialog.close();toast(session.guest+"님에게 초대를 보냈어요.");}
      else if(dialog.open)dialog.close();
    }else if(session.board&&session.board.history.length!==prev?.board?.history.length){
      from="";
      if(dialog.open&&view==="chess")showPair();
      else if(session.board.result||session.board.turn===(session.mine?"w":"b"))toast(session.board.result||"체스 · 내 차례예요.");
    }
    if(next.error){
      if(dialog.open)note.textContent=next.error;
      else toast(next.error);
    }
  }
  function interact(x,y){
    const hit=x<129&&y<=136?"novel":x>=140&&x<=246&&y<=136?"hearth":
      x>=225&&x<400&&y>=143&&y<=234?"order":x>=10&&x<=136&&y>=253&&y<=299?"chess":
      x>144&&x<208&&y>241&&y<291?"paper":x>=418&&x<=473&&y>=116&&y<175?"flowers":
      x>=475&&x<624&&y<=161?"film":x>=441&&x<=586&&y>174&&y<228?"tea":"";
    if(hit)choose(hit);
    return !!hit;
  }
  function leave(){
    session=command=print=null;seatAfterOrder=false;from="";dialog.close();controls();
  }
  $("rcAccept").onclick=()=>answer("accept");
  $("rcDecline").onclick=()=>answer("close");
  $("rcBack").onclick=open;$("rcDone").onclick=()=>dialog.close();
  resume.onclick=showPair;
  document.addEventListener("palm-account-change",leave);
  return {open,interact,receive,arrive,collect,leave,pending:()=>command||undefined};
})();
