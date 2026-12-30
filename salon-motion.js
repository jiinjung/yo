// Poses are drawn twice: at the salon chair and in the customer's close-up.
// The animation uses the same face, clothes and joint positions as the world.
const salonMotion=(()=>{
  const ink='#32202e',gold='#edb660',white='#fff3d9',rose='#b04162',teal='#36857d',navy='#293349';
  const round=Math.round,pi=Math.PI,clamp=n=>Math.max(0,Math.min(1,n));
  const ease=a=>{const n=clamp(a);return n*n*(3-2*n);};
  const names={cut:'커트',dye:'염색',perm:'펌'};
  const times={cut:3400,dye:3700,perm:3900};
  function plan(a,b,start,time){
    const from=palmHuman.hairOf(a),to=palmHuman.hairOf(b),steps=[];
    if(from.style!==to.style||from.length!==to.length||from.fringe!==to.fringe)steps.push('cut');
    if(from.hair!==to.hair)steps.push('dye');
    if(from.perm!==to.perm)steps.push('perm');
    return {from,to,steps,start,time,duration:steps.reduce((n,k)=>n+times[k],2350)};
  }
  function pose(plan,t,arrived){
    if(!plan)return {mode:'consult',walk:ease((t-arrived)/960),u:0};
    const elapsed=Math.max(0,t-plan.start),progress=clamp(elapsed/plan.duration);
    const common={progress,steps:plan.steps,done:elapsed>=plan.duration};
    let local=elapsed-950;
    if(local<0)return {...common,mode:'start',hair:plan.from,walk:ease(elapsed/950),u:0};
    let hair={...plan.from};
    for(const k of plan.steps){
      const u=clamp(local/times[k]),next=plan.to;
      if(k==='cut'){
        hair.length=round(hair.length+(next.length-hair.length)*ease(u));
        if(u>.46)hair.style=next.style;
        if(u>.67)hair.fringe=next.fringe;
      }else if(k==='dye'){
        const mix=ease((u-.1)/.77);
        hair.hair='#'+[1,3,5].map(i=>{
          const a=parseInt(hair.hair.slice(i,i+2),16),b=parseInt(next.hair.slice(i,i+2),16);
          return round(a+(b-a)*mix).toString(16).padStart(2,'0');
        }).join('');
      }else if(u>.78)hair.perm=next.perm;
      if(local<times[k])return {...common,mode:k,u,hair,walk:1,color:next.hair};
      local-=times[k];
    }
    return {...common,mode:'done',u:clamp(local/1400),hair:plan.to,walk:1-ease((local-400)/1000)};
  }
  function stroke(x,y,x1,y1,width,color){
    const n=Math.max(1,Math.ceil(Math.hypot(x-x1,y-y1)));
    for(let i=0;i<=n;i++)e(round(x+(x1-x)*i/n),round(y+(y1-y)*i/n),width,width,color);
  }
  function shine(x,y,n){
    const d=round(Math.sin(pi*clamp(n))*4);
    if(d){r(x-d,y,2*d+1,1,white);r(x,y-d,1,2*d+1,white);e(x,y,1,1,'#fff');}
  }
  function arm(x0,y0,x1,y1,x2,y2,skin){
    for(const [w,clr] of [[6,ink],[4,navy]])stroke(x0,y0,x1,y1,w,clr);
    for(const [w,clr] of [[5,ink],[3,skin]])stroke(x1,y1,x2,y2,w,clr);
    stroke(x1,y1,round(x1*.66+x2*.34),round(y1*.66+y2*.34),4,navy);
    oval(x2,y2,5,5,skin,ink);r(x2-2,y2-2,4,1,white);
  }
  function shears(x,y,u){
    const aperture=round((1+Math.sin(u*16*pi))*2.3);
    for(const d of [-1,1]){
      const ay=y+d*aperture;
      stroke(x-12,ay,x,y,1,ink);stroke(x-11,ay,x,y,0,'#e8f7f4');
      stroke(x,y,x+6,y-d*(aperture+1),1,ink);
      oval(x+7,y-d*(aperture+2),4,3,white,ink);e(x+7,y-d*(aperture+2),2,1,navy);
    }
    oval(x,y,2,2,gold,ink);
    if(aperture===0)shine(x-13,y-2,.55);
  }
  function dyeBrush(x,y,color){
    stroke(x-4,y+3,x+10,y-8,2,ink);
    stroke(x-4,y+3,x+9,y-8,1,rose);
    for(let i=-3;i<=3;i++){
      stroke(x-3+i,y+i,x-9+i,y+5+i,1,ink);
      stroke(x-4+i,y+i,x-9+i,y+5+i,0,i%2?color:'#eed7bb');
    }
    e(x-10,y+6,3,3,color);
  }
  function roller(x,y,j){
    const color=j%2?'#f2869d':'#90cdcc';
    box(x-6,y-4,13,9,color,ink);
    for(const d of [-1,1])box(x+d*6-1,y-5,3,11,color,ink);
    r(x-4,y-2,9,2,white);r(x-4,y+2,9,1,rose);
    r(x-2,y-4,2,9,ink);
  }
  function rollers(cy,u){
    const points=[[-16,-11],[-9,-20],[2,-23],[13,-19],[19,-9]];
    const n=u<.46?Math.floor(u*11):u<.8?5:Math.ceil((.97-u)*30);
    points.slice(0,Math.max(0,n)).forEach(([x,y],i)=>roller(x,cy+y,i));
    const coverage=ease((u-.39)/.13)-ease((u-.71)/.11);
    if(coverage>0){
      // Suspended dryer lowers over the rollers, then lifts away.
      const y=cy-55+round(46*coverage);
      box(-4,y-57,9,38,'#beb5b1',ink);
      for(let i=0;i<24;i++){
        const w=round(30*Math.sqrt(1-((i-23)/24)**2));
        r(-w,y+i-24,w*2+1,2,ink);if(i>1)r(2-w,y+i-24,w*2-3,1,i<9?'#de95a3':'#bb4c72');
      }
      box(-31,y-3,63,7,'#faadac',ink);r(-22,y-13,5,6,white);
      for(let j=0;j<3;j++)r(11+j*4,y-12,2,4,ink);
      e(0,y-9,2,2,Math.sin(50*u)>0?gold:white);
      if(coverage>.9)for(let i=0;i<4;i++){
        const n=(u*7+i*.26)%1;
        const x=(i%2?1:-1)*(28+round(3*Math.cos(8*n))),v=y+6-round(23*n);
        e(x,v,1+round(2*n),2,'#fff4e6bb');
      }
    }
  }
  const team=[
    {style:27,fringe:6,hair:'#663d35',skin:'#f5b88d'},
    {style:54,fringe:15,hair:'#312634',skin:'#efb489'},
    {style:24,fringe:5,hair:'#9b4a3f',skin:'#cf8b69'},
    {style:67,fringe:17,hair:'#52302a',skin:'#e39e72'}
  ];
  function draw(p,pose,t){
    const {mode,walk,u}=pose,working=!!names[mode],customer={...p.human,...pose.hair};
    const cy=-22-humanArt.dims(customer).body;
    const staff={...team[p.seat-80],height:8,shirt:navy,eye:5,mouth:0};
    const step=walk<1?round(2*Math.sin(t/65)):0;
    const sx=round(145-91*walk),sy=round(-22+20*walk)-Math.abs(step)+round(Math.sin(t/265));
    // A fitted apron and brass name badge distinguish stylists from visitors.
    shadow(sx,sy,18,4);
    c.drawImage(humanArt.frame(staff,{},step,false,false,working?'stylist':''),sx-50,sy-94);
    box(sx-9,sy-34,19,21,teal,ink);r(sx-6,sy-30,7,3,gold);
    r(sx-6,sy-23,13,1,'#a6c6ac');r(sx+1,sy-26,2,7,'#a6c6ac');
    if(working)arm(sx+10,sy-33,sx+18,sy-19,sx+9,sy-14,staff.skin);
    const clothes={...p.outfit};delete clothes.cap;delete clothes.tote;
    const frame=humanArt.frame(customer,clothes,0,false,true);
    c.drawImage(frame,-50,-94);
    // Salon cape is tied below the chin. Feet rest on the chair's foot bar.
    if(mode!=='done'){
      const neck=cy+16;
      pixelShape([[-10,neck],[10,neck],[19,neck+6],[25,0],[16,4],[-16,4],[-25,0],[-19,neck+6]],ink);
      pixelShape([[-9,neck+1],[9,neck+1],[17,neck+6],[23,-1],[14,2],[-14,2],[-23,-1],[-17,neck+6]],'#69314d');
      for(let j=-2;j<=2;j++)stroke(j*5,neck+5,j*9,0,1,'#974762');
      r(-8,neck+1,17,2,gold);e(1,neck+4,2,2,white);
    }
    for(const d of [-1,1]){
      box(d*7-5,4,11,8,white,ink);r(d*7-3,6,7,2,rose);
    }
    if(mode==='done'){
      for(let i=0;i<7;i++)shine(round(Math.cos(i*.95)*30),cy+round(Math.sin(i*.95)*28)-5,(u*2+i*.32)%1);
      return;
    }
    if(!working)return;
    let hx,hy;
    if(mode==='cut'){
      // Move from the ends to the fringe, with a new snip at every stop.
      const pass=u*8,part=pass%1;
      // Keep the blades beside the cheek until they are above the eyebrows.
      hx=round(30-29*ease((u-.43)/.52));
      hy=cy+round(10-26*ease(u/.49)+Math.sin(part*pi)*2);
      for(let i=0;i<5;i++){
        const fall=(u*5+i*.22)%1;
        const x=hx-10+round(fall*18+i*2),y=hy+3+round(36*fall*fall);
        if(Math.abs(x)>16||y<cy-11||y>cy+14)
          stroke(x,y,x+round(Math.sin(fall*9)*4),y+3,1,customer.hair);
      }
    }else if(mode==='dye'){
      const strokeTime=(u*5)%1;
      hx=round(8+Math.sin(u*8)*11+8*strokeTime);
      hy=cy-31+round(15*ease(strokeTime));
      oval(sx+11,sy-14,10,6,navy,ink);oval(sx+11,sy-17,11,4,pose.color,ink);
      for(let j=0;j<3;j++)shine(13-j*9,cy-12-j*2,(strokeTime+j*.3)%1);
    }else{
      hx=round(22-31*Math.cos(Math.min(1,u*2.4)*pi)*.6);
      hy=cy-15-round(12*Math.sin(Math.min(1,u*2.4)*pi));
      if(u>.42&&u<.82){hx=36;hy=cy-10+round(Math.sin(u*36)*4);}
    }
    const palmX=hx+(mode==='cut'?9:mode==='dye'?8:0),palmY=hy-(mode==='dye'?6:0);
    const ex=round((sx-9+palmX)*.5+3),ey=round((sy-32+palmY)*.5+10+Math.sin(12*u)*3);
    arm(sx-10,sy-32,ex,ey,palmX,palmY,staff.skin);
    if(mode==='cut')shears(hx,hy,u);
    else if(mode==='dye')dyeBrush(hx,hy,pose.color);
    else rollers(cy,u);
  }
  function camera(x,p,pose,t){
    const cv=$('serviceScene'),ctx=cv.getContext('2d');
    paintPixelCanvas(cv,()=>{
      ctx.save();
      const bg=makeCampusBackground('salon');
      ctx.drawImage(bg,180+x-50,120+202-62,124,82,0,0,248,164);
      at(100,124,()=>draw(p,pose,t));ctx.restore();
    });
    if(cv.dataset.phase!==pose.mode){
      cv.dataset.phase=pose.mode;
      $('serviceTitle').textContent=pose.mode==='start'?'시술 준비 중':pose.mode==='done'?'새로운 스타일 완성!':names[pose.mode]+' 중';
      $('serviceSteps').replaceChildren(...pose.steps.map(s=>{
        const label=document.createElement('span');label.textContent=names[s];
        if(s===pose.mode)label.className='current';return label;
      }));
    }
    $('serviceProgress').value=pose.progress;
  }
  return {plan,pose,draw,camera};
})();
