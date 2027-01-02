// Six assigned desks overlooking the quad. The painted layer is reused between frames.
const mateArt=(()=>{
  const ink='#392939',paper='#fff4cc',pine='#29544d',oak='#d0824f';
  const palettes=[
    ['#543771','#e47784','#ffd084','#663f58','#7b4542','#e6a566','#37645d'],
    ['#699ec0','#a7dddf','#ffe4a0','#527e78','#995947','#f1c988','#4f7971'],
    ['#18223f','#374887','#a28ac7','#303356','#573948','#be7b55','#394f69']
  ];
  function glow(x,y,size){
    const g=c.createRadialGradient(x,y,1,x,y,size);
    g.addColorStop(0,'#ffdf8aa6');g.addColorStop(1,'#ffa85400');r(x-size,y-size,size*2,size*2,g);
  }
  function palm(x,y,h){
    const k='#393348';
    r(x-1,y-h,4,h,k);
    for(let i=0;i<18;i++){
      for(const side of [-1,1]){
        r(x+side*i,y-h-5+Math.round((i-8)**2/10),3,4,k);
        r(x+side*i*.75,y-h-11+Math.round((i-2)**2/12),3,4,k);
      }
    }
  }
  function skyline(theme){
    const [top,mid,low,far]=palettes[theme];
    const g=c.createLinearGradient(0,0,0,102);
    g.addColorStop(0,top);g.addColorStop(.66,mid);g.addColorStop(1,low);
    r(101,3,438,103,g);
    for(let i=0;i<55;i++){
      const x=104+(i*91)%426,y=9+(i*37)%52;
      if(theme!==1)r(x,y,i%3?1:2,i%3?1:2,'#fffbe8bf');
      if(i%7===0)r(x-4,y+18,30,3,'#fff1d428');
    }
    glow(399,40,43);e(399,40,13,13,paper);
    if(theme===2)e(404,35,11,11,'#384983');
    for(let i=0;i<44;i++)e(107+i*10,96,12,15+i*7%13,far);
    for(let i=0;i<9;i++){
      const x=108+i*48,y=77+i*23%11;
      r(x,y,44,26,'#a85a4b');r(x+2,y+5,40,20,'#774254');
      for(let j=0;j<4;j++){
        e(x+6+j*10,y+12,3,4,'#ffc281');r(x+3+j*10,y+12,7,8,'#ffc281');
      }
      for(let j=0;j<6;j++)r(x+j*3,y-j,44-j*6,1,'#743748');
    }
    box(307,47,26,55,'#de8762',ink);r(326,48,6,51,'#974452');
    box(305,49,30,4,oak);box(306,62,28,4,'#ffbc76');
    for(let i=0;i<3;i++){r(310+7*i,55,4,6,ink);r(311+i*7,55,1,4,'#fcd77a');}
    r(319,22,2,15,ink);e(319,45,11,11,ink);e(319,45,9,9,'#c8664e');r(315,37,4,9,'#e98558');
    for(const x of [139,226,282,362,437,503])palm(x,99,(x*13)%26+30);
    for(let i=0;i<49;i++)e(104+i*9,101,11,5+i%6,ink);
    for(const x of [99,180,261,375,456,537]){
      r(x-3,0,7,106,ink);r(x-2,0,2,105,'#9b5553');r(x+4,0,2,105,'#ffefb824');
    }
    r(98,21,440,5,ink);r(98,25,440,1,oak);
    box(94,101,452,9,'#ab5c44');r(95,102,450,2,'#ffc576');
  }
  function library(x){
    box(x,9,84,105,'#824438');box(x+4,13,76,97,'#472d38');
    const colors=['#e4a04e','#a84840','#488982','#798855','#fae19e','#a27073'];
    for(let j=0;j<4;j++){
      const y=34+j*25;
      for(let i=0;i<10;i++){
        const h=11+(j*5+i*7+x)%10,u=x+6+i*7;
        if(j===2||j===1)continue;
        box(u,y-h,7,h,colors[(i*13+j*23+x)%6],ink);r(u+1,y-h+3,5,1,'#ffe7ae');
      }
      box(x+1,y,82,4,oak);r(x+2,y+1,80,1,'#ffd88c');
    }
    box(x+17,39,50,45,'#c78a53');box(x+20,42,44,39,pine);r(x+23,45,38,33,'#355f54');
    e(x+42,61,10,10,'#ffd279');e(x+46,57,9,9,'#355f54');
    box(x-2,7,88,7,oak);
  }
  function background(theme){
    const [,,,,wall,floor]=palettes[theme];
    r(0,0,640,360,wall);
    for(let j=0;j<12;j++){
      const y=120+j*22;
      r(0,y,640,21,floor);r(0,y+1,640,2,'#ffdca72f');
      for(let x=j%2?0:-70;x<640;x+=140){
        r(x,y,1,21,'#7734327d');r(x+5,y+5,50,1,'#83433529');r(x+28,y+14,67,1,'#8343351a');
      }
    }
    for(let x=0;x<640;x+=12)r(x,8,2,111,'#663543');
    box(-1,115,642,8,oak);r(0,124,640,7,'#79384240');
    skyline(theme);library(12);library(544);
    box(-1,-3,642,12,'#743e3e');r(0,6,640,2,oak);
    for(const x of [119,203,277,363,437,521]){
      const y=x===119||x===521?36:17;
      r(x-1,0,2,y,ink);oval(x,y+5,6,6,'#fff2b0');
      oval(x,y,10,6,pine);box(x-13,y,27,5,'#448475');
      glow(x,y+7,32);
    }
    for(const x of [106,534])plant(x,109);
    for(let i=0;i<18;i++)r(112+i*24,107,3,1,'#ffe697');
    // A woven runner lines the aisle.
    box(110,207,420,24,palettes[theme][6]);r(114,210,412,1,paper);r(114,227,412,1,paper);
    for(let i=0;i<26;i++){const x=120+i*16;r(x,217,5,5,'#ce9956');r(x+1,215,3,9,paper);}
  }
  function desk([x,y],m,theme,time,active){
    const tint=palettes[theme][6];
    shadow(x,y+13,65,10);
    box(x-21,y-46,42,48,ink);box(x-19,y-44,38,45,tint);
    r(x-15,y-41,30,1,'#ffeba566');
    if(m?.here)at(x,y-(m.kind===7?7:14)+Math.round(Math.sin(time/690+x)),()=>sprite(m.kind,0,!!m.away,true,false,m.outfit,m.human),m.kind===7?1.45:1.56);
    for(const a of [-58,49]){
      box(x+a,y,9,19,'#a75939');r(x+a+2,y,2,17,oak);
    }
    box(x-65,y-12,130,21,'#924535');
    box(x-66,y-14,132,16,'#f4b971');r(x-64,y-13,128,2,'#ffe3a2');r(x-63,y-6,125,1,'#aa644939');
    box(x-43,y-11,28,11,paper);r(x-30,y-10,1,8,'#ad7052');
    for(let i=0;i<3;i++){r(x-40,y-9+i*3,8,1,'#7b6d6d');r(x-27,y-9+i*3,7,1,'#7b6d6d');}
    if(m?.here){
      box(x-9,y-20,31,20,active?'#87bec2':'#aea6a1');box(x-11,y-3,35,4,'#e2d5bb');
      r(x+5,y-14,4,4,paper);r(x+6,y-15,2,6,paper);
      if(active)glow(x+7,y-14,24);
    }else{
      box(x-7,y-7,28,6,tint);r(x-5,y-5,24,2,paper);box(x-4,y-12,22,6,'#bf624c');
    }
    box(x-60,y-22,4,16,'#564450');box(x-63,y-9,11,4,'#9a6335');
    box(x-60,y-28,14,6,tint);box(x-64,y-24,22,5,tint);r(x-60,y-19,14,2,paper);
    if(m?.here)glow(x-53,y-16,27);
  }
  function item(sku,type,x,y,w=48,h=w){
    if(type==='wall')ikeaArt.wallItem(sku,x,y,w,h);
    else if(type==='rug')ikeaArt.rug(sku,x,y,0,w,h);
    else ikeaArt.draw(sku,x,y,w,h);
  }
  let layer,painted;
  function draw(canvas,state,time){
    const theme=state.room.theme;
    if(!layer||painted!==theme){
      layer=document.createElement('canvas');layer.width=640;layer.height=360;
      paintPixelCanvas(layer,()=>background(theme));painted=theme;
    }
    paintPixelCanvas(canvas,()=>{
      c.drawImage(layer,0,0);
      const things=state.pieces.filter(p=>p.slot!==null);
      const rug=things.find(p=>p.slot===16);
      if(rug)item(rug.sku,'rug',320,329,238,60);
      mateModel.desks.forEach((pt,i)=>{
        const m=state.members.find(m=>m.seat===i+1);
        desk(pt,m,theme,time,state.runs.some(run=>run.member===m?.id&&run.active));
      });
      for(const {slot,sku} of things){
        if(slot===16)continue;
        const [x,y,type]=mateModel.slots[slot];
        if(type==='wall')item(sku,type,x,y-18,48,43);
        else if(type==='desk')item(sku,type,x,y,28);
        else {shadow(x,y,25,5);item(sku,type,x,y,58);}
      }
      const wins=state.stats.wins;
      at(320,108,()=>plant(0,0),wins>=6?1.75:wins>=3?1.4:wins?1:.62);
      if(wins>=6)for(const x of [309,323,332]){e(x,68+x%5,5,5,'#ff9276');e(x,68+x%5,2,2,paper);}
    });
  }
  return {draw,item};
})();
