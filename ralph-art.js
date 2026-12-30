// Ralph's Coffee · Stanford Shopping Center
const ralphArt=(()=>{
  const ink="#252029", pine="#0e382e", green="#176047", mint="#398264", light="#fff7db",
    oak="#6e3b2b", mahogany="#401f22", caramel="#ae5e38", brass="#e6b362", shine="#ffe399",
    wine="#8d2339", brick="#b64144", porcelain="#f7edcf", serif="Georgia,serif";
  function rose(x,y,i){
    const col=i%3===0?["#bf6373","#ffb6b4","#ffdfbc"]:i%3===1?["#a32144","#ec4560","#ff9192"]:["#d89261","#ffda9c",light];
    e(x,y+1,4,3,col[0]);e(x,y-1,3,2,col[1]);r(x-2,y,2,1,col[2]);r(x,y-2,2,1,col[2]);r(x,y,1,2,col[0]);
  }
  function bush(x,y,rx,ry,flowers=0){
    e(x,y,rx,ry,pine);
    for(let i=0;i<rx*ry/5;i++){
      const a=R(630)/100,d=Math.sqrt(R(100)/100),v=Math.round(Math.sin(a)*d*ry);
      e(x+Math.cos(a)*d*rx,y+v,2+R(4),2+R(3),[pine,green,"#35804a","#5fa34d","#adc65c"][Math.max(0,Math.min(4,1+R(4)-Math.round(v/ry*2)))]);
    }
    for(let i=0;i<flowers;i++)rose(x+R(rx*2)-rx,y+R(ry)-ry,i);
  }
  function planter(x,y){
    shadow(x,y,16,4);box(x-10,y-18,21,17,green,pine);r(x-8,y-16,3,13,mint);
    box(x-13,y-21,27,6,brass,pine);box(x-10,y-4,21,4,brass,pine);
    box(x-2,y-54,5,34,oak,mahogany);bush(x,y-46,15,16,4);bush(x,y-23,12,4);
  }
  function terrace(){
    r(416,-120,404,600,"#9bd8e0");
    for(let i=0;i<35;i++)e(420+R(400),R(95),20+R(22),8+R(11),"#fff7e3");
    // Sunlit palms and the arcade across the courtyard.
    for(let x=420;x<820;x+=48){
      box(x,65,52,65,"#efc492","#b17750");r(x,65,52,7,"#b95d3f");
      oval(x+24,94,16,17,"#8f6048","#fff0ba");r(x+9,94,31,27,"#8f6048");
      bush(x+R(40),80+R(20),32,18);
    }
    r(414,128,406,352,"#ad8266");
    for(let j=0;j<32;j++)for(let i=0;i<14;i++){
      const x=410+i*36-j%2*18,y=128+j*12;
      r(x,y,35,11,["#e9c19a","#edceaa","#f1d7b8","#e4c09d"][R(4)]);r(x,y,35,1,"#fae2c4");
    }
    for(let x=420;x<820;x+=9){r(x,101,2,29,pine);e(x,100,2,3,pine);}
    for(let y of [105,122])r(420,y,400,3,pine);
    for(let x=426;x<820;x+=20)bush(x,125,18,7,3);
    // Iron rose arch and box camera.
    for(let i=0;i<13;i++){
      const a=Math.PI*i/12;
      bush(525+49*Math.cos(a),107-44*Math.sin(a),10,9,3);
    }
    for(const x of [476,574]){
      box(x-3,102,7,47,mint,pine);for(let n=0;n<4;n++)bush(x,108+n*10,6,6,2);
      box(x-9,137,19,14,green,pine);r(x-9,138,19,2,brass);
    }
    for(let d of [-1,1])pixelShape([[598,125],[600,125],[601+d*14,156],[598+d*14,156]],oak);
    box(586,109,26,19,oak,ink);box(589,106,11,5,brass,ink);oval(600,118,8,8,brass,ink);
    oval(600,118,6,6,"#414255",ink);r(598,115,3,2,light);box(580,150,40,11,pine,brass);
    sign(600,158,"FILM",light,7,700,serif);
    planter(653,158);
    // Green and cream striped scalloped canvas.
    for(let x=408;x<820;x+=16){
      const k=x%32===8?green:light;
      r(x,-120,16,153,k);e(x+7,32,8,6,k);r(x,31,16,2,"#482b201f");
    }
    r(408,25,412,3,pine);r(408,28,412,1,brass);
  }
  function floor(){
    // Inlaid marble diamonds with pale veins.
    c.save();c.beginPath();c.rect(-180,115,600,365);c.clip();
    r(-180,115,600,365,"#dbd1b8");
    for(let j=0;j<15;j++)for(let i=0;i<13;i++){
      const x=-190+i*52,y=124+j*28;
      pixelShape([[x-26,y],[x,y-14],[x+26,y],[x,y+14]],["#534e49","#484547","#423f3e"][R(3)]);
      for(let k=0;k<4;k++)r(x-9+R(18),y+R(12)-6,3+R(4),1,"#ffffff0e");
    }
    // Soft lamplight and long shadows from the mullions.
    for(let x of [118,222,332])pixelShape([[x,129],[x+70,129],[x-40,440],[x-124,440]],"#fff0be19");
    r(414,124,6,358,brass);r(414,124,2,358,oak);r(419,124,2,358,pine);c.restore();
  }
  function frame(x,y,w,h,col){
    box(x,y,w,h,caramel,mahogany);box(x+2,y+2,w-4,h-4,brass,shine);
    box(x+4,y+4,w-8,h-8,col,mahogany);
  }
  function walls(){
    r(-180,-120,594,249,pine);
    for(let x=-180;x<414;x+=36){
      box(x,0,36,124,green,pine);box(x+4,19,28,96,pine,mint);r(x+6,22,24,90,"#114735");
    }
    for(let y of [35,45,118,126]){
      r(-180,y,600,6,mahogany);r(-180,y+1,600,2,brass);
    }
    for(const x of [1,407]){
      box(x,0,14,137,green,ink);r(x+3,0,2,134,mint);
      for(let y of [43,115,132])box(x-3,y,20,6,brass,mahogany);
    }
    for(let x of [314,364]){
      frame(x,52,49,72,"#b4e3dd");bush(x+25,103,20,12);
      for(let j=0;j<3;j++)r(x+4,65+j*17,41,3,light);r(x+22,56,3,64,light);
      pixelShape([[x+5,58],[x+33,58],[x+5,89]],"#ffffff4a");
    }
    // Library, spines and brass title plates.
    box(15,46,111,89,oak,mahogany);
    for(let j=0;j<3;j++)for(let i=0;i<2;i++){
      const x=20+i*51,y=67+19*j;
      box(x,y-16,49,19,mahogany,caramel);
      for(let a=x+2;a<x+43;){
        const h=9+R(7),w=3+R(4);
        box(a,y-h,w+1,h,[wine,green,"#37344c",caramel,porcelain,"#825142"][R(6)],ink);
        r(a+1,y-h+3,w-1,1,brass);a+=w;
      }
      r(x,y,48,2,caramel);
    }
    box(30,111,84,17,pine,brass);sign(72,123,"LIBRARY",light,9,700,serif);
    // Framed racehorse over the stone mantel.
    frame(152,42,84,48,"#f4ca94");
    r(157,73,74,12,"#879153");e(166,72,9,6,"#667644");e(221,71,10,8,"#667644");
    at(187,65,()=>{
      for(let d of [-1,1])for(let a of [0,4])pixelShape([[d*9+a,1],[d*6+a,2],[d*10+a,10],[d*14+a,14],[d*16+a,14],[d*12+a,9]],mahogany);
      pixelShape([[-9,-3],[-17,-5],[-24,0],[-17,-1],[-24,5],[-16,3]],ink);
      oval(0,0,14,6,oak,mahogany);
      pixelShape([[5,-3],[13,-15],[21,-13],[26,-6],[20,-6],[17,-8],[14,1]],mahogany);
      r(19,-12,1,1,light);r(13,-16,2,4,mahogany);r(18,-16,2,4,mahogany);
      box(-5,-5,11,6,wine,brass);r(-4,-6,10,2,ink);
    });
    box(158,88,72,47,"#c3a37e",mahogany);box(167,96,54,37,"#ad6951",oak);box(172,98,44,34,"#341d24",mahogany);
    for(let x of [158,220]){box(x,91,10,41,"#edd4a4",oak);r(x+3,96,2,29,light);}
    box(151,85,86,8,brass,mahogany);r(153,86,82,2,light);box(151,130,86,7,"#cfac90",mahogany);
    oval(272,69,20,20,brass,ink);oval(272,69,17,17,light,oak);
    for(let i=0;i<12;i++)r(271+13*Math.sin(i*Math.PI/6),68+13*Math.cos(i*Math.PI/6),2,2,oak);
    r(271,59,2,12,ink);r(271,69,9,2,ink);e(272,69,2,2,caramel);
    for(let d of [-1,1]){
      at(273+d*11,102,()=>{
        oval(0,0,8,11,oak,brass);e(0,0,6,9,"#34382e");
        for(let i=-4;i<=4;i+=4)r(i,-7,1,15,"#cdad71");
        for(let i=-6;i<=6;i+=4)r(-5,i,11,1,"#cdad71");
        pixelShape([[-2,10],[2,10],[3-d*12,25],[-1-d*12,25]],caramel);
      });
    }
    for(let x of [133,305]){
      r(x,0,2,64,brass);e(x,65,20,19,"#ffdb6630");
      for(let i of [-1,0,1]){
        const y=68-7*Math.abs(i);r(x+i*11,y,2,11,brass);
        r(Math.min(x,x+i*11),y+9,13,2,brass);
        oval(x+i*11,y,6,7,light,brass);r(x+i*11-5,y+4,11,2,shine);
      }
      e(x,80,3,4,brass);
    }
  }
  function chair(x,y,cloth=caramel,accent=oak){
    shadow(x,y+9,20,5);
    for(let d of [-1,1])box(x+d*12-2,y,5,13,mahogany,ink);
    box(x-17,y-26,35,29,accent,ink);box(x-15,y-24,31,23,cloth,mahogany);
    for(let j=0;j<2;j++)for(let i=-1;i<=1;i++)r(x+i*9-1,y-19+j*7,2,2,accent);
    box(x-16,y-6,33,12,cloth,ink);r(x-14,y-5,29,2,"#fff3ca51");
    for(let d of [-1,1]){box(x+d*16-3,y-12,7,17,accent,ink);r(x+d*16-2,y-11,5,3,brass);}
  }
  function rug(x,y,w,h){
    box(x,y,w,h,wine,mahogany);
    for(let d of [3,7,11])box(x+d,y+d,w-2*d,h-2*d,d===11?"#9f3741":pine,brass);
    for(let j=y+15;j<y+h-10;j+=11)for(let i=x+15;i<x+w-9;i+=11){
      pixelShape([[i-4,j],[i,j-3],[i+4,j],[i,j+3]],"#722337");r(i,j,1,1,brass);
    }
    for(let i=x+1;i<x+w;i+=4){r(i,y-2,2,2,brass);r(i,y+h,2,2,brass);}
  }
  function sofa(y){
    shadow(68,y+8,56,7);box(11,y-27,115,32,oak,ink);
    for(let x of [37,99])chair(x,y);
    box(55,y-25,27,31,caramel,mahogany);box(55,y-5,27,11,caramel,mahogany);
    for(let x of [12,104]){box(x,y-21,20,16,green,ink);
      for(let i=2;i<18;i+=6)r(x+i,y-20,3,14,pine);
      for(let i=3;i<15;i+=5)r(x+1,y-21+i,18,2,"#eebb767a");
    }
    for(let x of [10,120])box(x,y-12,7,19,oak,ink);
  }
  function lamp(x,y){
    oval(x,y,8,3,brass,mahogany);box(x-2,y-19,5,19,brass,oak);
    e(x,y-20,17,12,"#ffdd885c");oval(x,y-20,12,7,green,pine);r(x-11,y-19,23,3,shine);r(x-7,y-25,12,1,mint);
  }
  function furniture(){
    rug(3,146,130,94);sofa(174);sofa(224);
    for(let x of [154,230])chair(x,156,wine,mahogany);
    chair(27,279,green,pine);chair(116,279,green,pine);
    shadow(71,292,22,6);box(66,273,10,20,oak,ink);box(47,255,48,31,oak,ink);
    for(let j=0;j<8;j++)for(let i=0;i<8;i++){
      r(51+i*5,257+j*3,5,3,(i+j)%2?green:light);
      if((j===0||j===6)&&i%2===0){r(52+i*5,254+j*3,3,5,j?brass:ink);r(51+i*5,258+j*3,5,2,j?brass:ink);}
    }
    box(47,282,48,13,pine,brass);sign(71,292,"CHESS",light,8,700,serif);
    chair(169,274);box(181,259,25,25,oak,ink);
    for(let i=0;i<3;i++){
      box(182+i*2,251+i*4,20,21,light,oak);r(185+i*2,254+i*4,14,2,ink);
      for(let j=0;j<3;j++)r(186+i*2,258+i*4+j*3,11,1,oak);
    }
    for(let x of [274,373]){
      chair(x,290,green,pine);shadow(x,306,33,5);
      for(let d of [-1,1])box(x+d*26-3,282,7,25,oak,ink);
      box(x-34,263,69,23,oak,ink);box(x-33,264,67,15,caramel,brass);
      box(x-15,266,29,12,green,mahogany);lamp(x-21,271);box(x+20,265,8,11,light,mahogany);
    }
    // Garden cart with cut flowers.
    for(let x of [434,458])oval(x,167,7,7,brass,oak);
    box(422,139,48,26,green,pine);box(420,139,52,5,light,pine);
    for(let x of [429,446,462]){box(x-6,129,12,17,brass,oak);bush(x,129,8,8,6);}
    sign(446,158,"FLEURS",shine,8,700,serif);
    for(let x of [461,566])chair(x,213,green,oak);
    chair(619,205,oak,mahogany);
    shadow(513,226,31,7);box(508,196,11,31,brass,mahogany);
    box(481,198,65,22,light,oak);oval(513,198,35,12,light,oak);
    for(let j=0;j<3;j++){
      oval(513,199-9*j,16-3*j,4,porcelain,brass);r(512,185,3,16,brass);
      for(let x of [-6,6])oval(513+x,196-j*9,4,3,j===1?brick:"#f9bf68",caramel);
    }
    for(let x of [489,536])at(x,202,()=>item("chai",0,false),.72);
    box(489,210,49,12,pine,brass);sign(513,219,"TEA · 2",light,8,700,serif);
    // Terrace parasol.
    shadow(538,299,69,16);r(536,245,4,55,oak);
    for(let x of [487,591])chair(x,292,light,green);
    box(534,285,8,20,brass,mahogany);oval(538,285,30,10,porcelain,oak);bush(538,278,7,5,4);
    for(let i=0;i<6;i++){
      const x=475+i*21,k=i%2?light:green;
      pixelShape([[538,230],[x+22,249],[x+22,253],[x,253],[x,249]],k);
      e(x+10,252,10,5,k);r(x,249,21,1,"#67493255");
    }
    e(538,230,3,3,brass);
    for(let x=426;x<820;x+=26)bush(x,345+R(10),22,14,7);
    planter(443,298);planter(639,306);
  }
  let counter;
  function coffeeBar(){
    shadow(312,218,92,25);oval(312,183,85,37,oak,mahogany);oval(312,180,84,36,light,mahogany);
    oval(312,181,69,28,green,brass);oval(312,185,66,25,mahogany,ink);
    counter=document.createElement("canvas");counter.width=182;counter.height=99;
    paintPixelCanvas(counter,()=>at(-221,-140,()=>{
      for(let i=-85;i<=85;i++){
        const y=Math.round(181+35*Math.sqrt(1-i*i/7225)),x=312+i;
        r(x,y,1,21,i%4===0?pine:green);r(x,y+18,1,4,ink);r(x,y+18,1,2,brass);
        r(x,y-5,1,8,oak);r(x,y-4,1,5,brass);r(x,y-10,1,9,light);
      }
      // Brass espresso machine and glass pâtisserie case.
      box(236,162,32,33,ink,mahogany);box(235,158,34,14,brass,ink);r(237,160,30,2,shine);
      for(let x of [244,258]){
        oval(x,166,3,3,light,oak);r(x-2,172,4,7,brass);at(x,192,()=>item("latte",0,false),.76);
        box(x-4,152,8,7,light,oak);
      }
      box(339,175,43,25,"#d8e6d8c9",oak);
      for(let j=0;j<2;j++)for(let i=0;i<3;i++){
        const x=347+i*13,y=183+j*10;oval(x,y,5,3,j?brick:brass,oak);r(x-2,y-2,4,2,light);
      }
      for(let x of [339,359,380])r(x,175,2,25,brass);r(340,185,40,2,light);r(339,199,43,3,oak);
      pixelShape([[342,177],[352,177],[342,193]],"#fffede99");
      box(263,204,99,28,pine,brass);box(265,206,95,24,pine,brass);
      for(let x of [270,354])e(x,218,2,2,shine);
    }));
    sign(312,219,"Ralph’s",light,15,700,serif);sign(312,227,"C O F F E E",shine,6,700,serif);
  }
  function background(){
    terrace();floor();walls();furniture();coffeeBar();
  }
  // Scale completed pixel sprites without softening the one-pixel features.
  const mini=document.createElement("canvas");mini.width=40;mini.height=56;
  function patron(x,y,draw,w=36){
    paintPixelCanvas(mini,()=>at(20,51,draw));
    c.drawImage(mini,Math.round(x-w/2),Math.round(y-51*w/40),w,Math.round(w*1.4));
  }
  function animate(t){
    for(let i=0;i<8;i++){
      const x=177+i*5,h=10+Math.round(5*Math.sin(i+t/180));
      e(x,119,5,Math.min(10,h),i%2?brick:"#ed6733");e(x,122,4,Math.min(7,Math.max(4,h-5)),"#ffac39");e(x,126,3,4,shine);
    }
    r(173,127,42,3,mahogany);
    at(287+Math.sin(t/1800)*11,189,()=>blueBottle.person(0,t,1,"serve",true));
    patron(337+Math.sin(t/1500+1)*9,181,()=>blueBottle.person(5,t,-1,"serve",true));
    c.drawImage(counter,221,140);
    patron(619,203,()=>blueBottle.person(7,t,-1,"read"),34);
    patron(386,132,()=>blueBottle.person(2,t+1600,-1,"read"),32);
  }
  function item(key,t,steam=true){
    const ice=key==="icedAmericano";
    if(ice){
      box(-5,-14,11,15,"#895344",ink);r(-3,-12,3,3,light);r(1,-11,3,2,light);r(1,-20,2,9,green);
    }else{
      oval(5,-6,4,4,porcelain,oak);e(5,-6,2,2,pine);
      box(-6,-12,13,13,light,ink);oval(0,-12,6,2,key==="roast"?oak:"#cb9054",light);
    }
    box(-3,-9,7,8,green,pine);r(-1,-7,1,4,light);r(0,-7,2,2,light);r(1,-4,1,1,light);
    if(steam&&!ice)for(let i of [-1,1])r(i*2+Math.sin(t/300),-17-(t/200+i*2)%5,1,3,"#fff8dcbd");
  }
  function book(t,paper=false){
    const w=paper?16:11,h=paper?19:13;
    for(let d of [-1,1]){
      const x=d<0?-w:0;
      box(x,-h,w+1,h,paper?light:wine,ink);
      r(x+1,-h+1,w-1,2,porcelain);r(x+2,-h+4,w-4,2,paper?ink:brass);
      if(paper)for(let j=0;j<4;j++)r(x+3,-h+8+2*j,w-6,1,oak);
      else r(x+4,-h+8,3,2,brass);
      oval(d*w,-4,2,2,brass,oak);
    }
    if(t%2800<460)r(-w+2*w*(t%2800)/460,-h,3,h-1,"#fff6d9bf");
  }
  function pair(p,x,y,t){
    const mode=p.activity;
    if(!["flowers","film","chess","tea","paper"].includes(mode))return false;
    at(x,y-1+Math.sin(t/480),()=>{
      if(mode==="paper")book(t,true);
      if(mode==="tea"){
        const side=x<513?1:-1,up=Math.sin(t/640)>0.65;
        at(side*(up?13:17),up?-6:-2,()=>{
          oval(0,0,7,2,porcelain,oak);oval(-side*5,-4,3,3,porcelain,oak);
          box(-5,-8,11,8,light,oak);r(-4,-6,9,2,green);oval(0,-8,5,2,caramel,light);
          r(Math.sin(t/280),-15+(t/220)%4,1,3,"#fffbedbe");
        });
      }
      if(mode==="film"){
        box(-9,-13,19,12,oak,ink);oval(0,-7,5,5,ink,brass);
        if(t%3000<180)e(7,-13,5,5,light);
      }
      if(mode==="chess"){
        box(4,-6,13,4,brass,ink);box(7,-12,7,8,light,ink);oval(10,-14,5,5,light,ink);
      }
      if(mode==="flowers"){
        pixelShape([[-4,-14],[18,-16],[9,1],[4,1]],light);
        r(2,-4,10,3,wine);
        for(let j=0;j<5;j++)rose(j*4-1,-14-j%2*5,j);
      }
    });
    return true;
  }
  function film(first,second){
    const print=document.createElement("canvas");print.width=192;print.height=144;
    paintPixelCanvas(print,()=>{
      c.imageSmoothingEnabled=false;r(0,0,192,144,"#fff3d8");c.save();c.beginPath();c.rect(7,6,178,119);c.clip();
      c.drawImage(makeCampusBackground("ralph"),615,158,178,119,7,6,178,119);
      for(let [who,x] of [[first,62],[second,126]]){
        shadow(x,114,28,6);paintPixelCanvas(mini,()=>at(20,51,()=>sprite(appearanceOf(who),0,false,false,false,who.outfit,who.human)));
        c.drawImage(mini,x-36,21,72,101);
      }
      r(7,6,178,119,"#ffb06230");
      const g=c.createRadialGradient(96,66,44,96,66,106);g.addColorStop(0,"#532b2600");g.addColorStop(1,"#41192188");
      r(7,6,178,119,g);
      for(let i=0;i<830;i++)r(7+i*13%178,6+(i*i*7+23*i)%119,1,1,i%2?"#ffebcc39":"#40262021");
      c.restore();c.fillStyle=pine;c.font="bold 11px Georgia, serif";c.fillText("Ralph’s Coffee",9,138);
      c.font="9px monospace";c.fillText(new Date().toISOString().slice(0,10),126,138);
    });return print;
  }
  function blocked(x,y){
    return ((x-312)/89)**2+((y-193)/45)**2<1 ||
      (x<130&&y<235&&y>140)||(x>134&&x<251&&y<166)||
      (x<132&&y>254&&y<293)||(x>150&&x<203&&y>251&&y<284)||
      (y>265&&y<304&&(Math.abs(x-274)<35||Math.abs(x-373)<35))||
      (x>422&&x<468&&y<170)||(x>441&&x<628&&y>188&&y<223)||
      (x>452&&x<613&&y>266&&y<304)||(x>593&&y<153);
  }
  function stand(p){
    if(!blocked(p.x,p.y))return;
    for(let d=6;d<120;d+=4)for(const [x,y] of [[p.x,p.y+d],[p.x,p.y-d],[p.x+d,p.y],[p.x-d,p.y]])
      if(x>=18&&x<=622&&y>=128&&y<=333&&!blocked(x,y)){p.x=x;p.y=y;return;}
  }
  return {background,animate,item,book,pair,stand,blocked,film};
})();
