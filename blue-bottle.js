// Stanford Shopping Center • a light oak coffee bar and glass reading room.
// The art uses the same 640 × 360 world as the other cafés.
const blueBottle=(()=>{
  const ink="#213d56",edge="#56849b",oat="#f3cf98",oak="#d69f65",tan="#af7549",
    snow="#fffdf5",sky="#72d7f4",blue="#009bd5",navy="#105587",glass="#d6f7ff",
    tile="#bee2ee",sea="#307b9f";
  const boxy=(x,y,w,h,k,outline=ink)=>box(x,y,w,h,k,outline);
  const disc=(x,y,w,h,k,outline=ink)=>oval(x,y,w,h,k,outline);
  function strip(x,y,w,h,light,dark,grain=false){
    const fill=c.createLinearGradient(x,y,x,y+h);
    fill.addColorStop(0,light);fill.addColorStop(1,dark);
    r(x,y,w,h,fill);
    if(grain)for(let n=0;n<w*h/72;n++)r(x+R(w-10),y+R(h),2+R(9),1,n%2?"#fff9e144":"#ae805523");
  }
  function round(x,y,w,h,radius,k,line){
    c.beginPath();c.roundRect(x+.5,y+.5,w-1,h-1,radius);c.fillStyle=k;c.fill();
    if(line){c.strokeStyle=line;c.lineWidth=1;c.stroke();}
  }
  function gleam(x,y,w,h,k="#ffffff56"){
    pixelShape([[x,y],[x+w,y],[x+w-h*.47,y+h],[x-h*.47,y+h]],k);
  }
  function logo(x,y,s=1,k=blue){
    at(x,y,()=>{
      r(-3,-19,6,12,k);r(-4,-19,8,2,k);
      e(-1,-22,4,1,k);r(-6,-24,3,2,k);r(2,-23,3,1,k);
      e(0,-6,10,6,k);r(-10,-6,21,19,k);e(0,12,10,4,k);
      r(-8,12,17,5,k);
    },s);
  }
  function pendant(x,y,s=1){
    at(x,y,()=>{
      r(0,-160,1,160,"#596473");r(-2,-3,5,4,ink);
      const light=c.createRadialGradient(0,6,1,0,6,20);
      light.addColorStop(0,"#fff4afcf");light.addColorStop(1,"#fff9ca00");
      r(-20,-14,40,40,light);
      disc(0,6,6,6,"#fffce1","#ccb693");e(-1,4,4,3,snow);r(-2,-1,5,2,"#9b7956");
    },s);
  }
  function plant(x,y,s=1){
    at(x,y,()=>{
      for(let i=-3;i<=3;i++){
        const l=21-Math.abs(i)*4;
        pixelShape([[-2,-4],[i*3-3,-l-6],[i*4,-l-11],[i*3+2,-l-4],[2,-4]],i%2?"#15716e":"#51975d");
        r(i*3,-l-5,1,5,"#a3d57f");
      }
      round(-8,-11,17,13,3,snow,edge);r(-6,-2,13,3,tile);r(-8,-9,17,2,sky);
    },s);
  }
  function canopy(x,y,s=1){
    at(x,y,()=>{
      for(const d of [-1,1]){
        pixelShape([[0,1],[1,-26],[d*14,-43],[d*5,-23],[3,1]],"#845737");
        r(0,-35,3,36,tan);
      }
      for(const [u,v,rad] of [[-14,-39,11],[10,-44,15],[-4,-55,16],[2,-36,9]]){
        e(u,v,rad,rad-3,"#176464");e(u-1,v-3,rad-1,rad-4,"#388665");
        for(let i=0;i<24;i++){
          const ax=u+R(rad*2)-rad,ay=v+R(rad)-rad;
          e(ax,ay,2+R(3),1+R(2),["#70ae63","#2a8567","#aad469","#61b593"][R(4)]);
          if(i%6===0)e(ax+1,ay+3,2,2,"#ffb33b");
        }
      }
      r(0,-25,1,23,oat);
    },s);
  }
  function panorama(){
    strip(302,-100,530,255,"#298dd1","#dcffff");
    for(let j=0;j<15;j++){
      const x=310+R(510),y=30+R(45);
      for(let i=0;i<5;i++)e(x+i*6,y-R(6),9,5,"#ffffff9e");
    }
    for(let i=0;i<2;i++)for(let x=298;x<835;x+=14){
      const y=80+i*13+Math.sin(x/40)*7+R(8);
      e(x,y,19,17,i?"#68b9bc":"#88c9d4");r(x,y,16,68,"#80bfaf");
    }
    // Sandstone arcade, tower and palms beyond the glass.
    for(let x=340;x<820;x+=22){
      r(x,98,22,30,"#fae1b1");r(x,94,22,6,"#cd7157");
      e(x+10,113,7,8,"#79919a");r(x+3,113,15,12,"#638395");
      r(x,100,21,2,"#ffd59a");
    }
    strip(495,56,19,47,"#ffe6aa","#d5a770");r(508,57,6,46,"#b98364");
    for(let x=496;x<514;x+=5)r(x,58,2,7,"#785751");
    r(492,54,25,3,"#b65747");e(504,53,9,6,"#cc6953");r(504,41,1,8,ink);
    for(let x=310;x<820;x+=9)e(x,124+R(7),10+R(5),5+R(13),["#72b675","#258b77","#469a6e"][R(3)]);
    for(const [x,y] of [[349,58],[412,67],[554,55],[594,78],[688,49],[731,69]]){
      for(let k=y;k<135;k++)r(x+Math.sin(k/25)*2,k,4,1,k%5?"#a86c4b":"#7a5141");
      for(let d of [-1,1])for(let i=0;i<5;i++){
        const u=d*(11+i*4),v=i*9-18;
        pixelShape([[x,y+4],[x+u*.33,y-12+v*.55],[x+u*.8,y+v-9],[x+u,y+v],[x+u*.6,y+v-4]],["#19736c","#298975","#55a169","#106660","#428458"][i]);
        for(let n=0;n<4;n++)r(x+u*.55+d*n*2,y+v-6+n,1,5,"#18685a");
      }
    }
    r(302,20,530,116,"#41bdff33");
    for(let x=369;x<830;x+=64){
      gleam(x+42,28,13,104);gleam(x+60,28,3,104);
      r(x,19,7,120,"#eefcfd");r(x,19,2,120,edge);r(x+6,19,1,120,"#6caec2");
    }
    for(const y of [37,91]){
      r(369,y,450,4,"#c5e4ec");r(369,y,450,1,snow);r(369,y+3,450,1,"#70a6be");
    }
  }
  function architecture(){
    strip(-181,-121,1002,600,"#afdce9","#f8fcff");
    strip(-180,130,1000,350,"#89bdd7","#e3f2f4");
    for(let y=133;y<500;y+=32){
      r(-180,y,1000,1,"#6398af5a");r(-180,y+1,1000,1,"#ffffff88");
      for(let x=-218+(y%64)*1.25;x<825;x+=80)r(x,y,1,32,"#6296b04d");
    }
    for(let n=0;n<1800;n++)r(R(1000)-180,134+R(320),1+R(3),1,n%2?"#ffffff52":"#6096af35");
    for(let i=0;i<7;i++){
      const x=372+i*65;
      pixelShape([[x,148],[x+51,148],[x-104,332],[x-173,332]],"#fffce460");
      pixelShape([[x-48,207],[x+3,207],[x-16,229],[x-69,229]],"#6fbed53e");
    }
    panorama();
    strip(-180,-120,486,272,"#f8f0d8","#fffdf3");
    strip(-180,77,440,53,"#f7dcb6","#f4ead9");
    for(let x=-174;x<275;x+=15)r(x,77,1,50,"#c7a37646");
    for(let y=78;y<131;y+=10)r(-180,y,470,1,"#ceb58c45");
    strip(-180,1,486,31,"#d0ebf0","#fff8ee");
    r(-180,22,1000,6,snow);r(-180,28,1000,3,"#347292");
    r(-180,31,1000,2,sky);
    // Curved logo pier and glazed street entrance.
    round(224,31,78,121,18,"#ebeff1",edge);
    strip(232,42,52,108,"#fffefd","#dce8eb");
    r(284,43,12,98,"#cadfe9");r(287,45,2,94,snow);
    logo(259,73,1.12,"#80b5c5");logo(258,72,1.12);
    sign(215,152,"BLUE BOTTLE",navy,9.2,750,"Arial");
    r(300,31,70,117,ink);strip(304,36,62,106,"#6cceef","#e8fcff");
    r(304,113,62,30,"#8ab8bd");r(304,119,62,24,"#d0e4d1");
    for(let u=307;u<367;u+=7)e(u,112+R(4),6,4+R(6),"#43a583");
    gleam(343,36,10,85);gleam(357,36,4,102);
    r(333,36,4,106,edge);r(333,36,1,106,snow);
    for(let x of [327,341])boxy(x,84,3,19,"#fdfce3");
    logo(318,71,.53,snow);logo(350,71,.53,snow);
    boxy(302,142,68,6,glass,edge);
    round(297,148,77,13,4,"#217f9f",navy);r(301,150,69,1,sky);
    strip(-180,-110,1000,131,"#abd5e5","#f5f7ef");
    for(let x=-170;x<815;x+=66)r(x,-100,2,118,"#d4dedb");
    r(-180,17,1000,2,snow);
    for(let x=-155;x<217;x+=54){
      boxy(x,34,52,47,oat,tan);strip(x+3,36,46,41,"#b47846","#ffdca1",true);
      for(let n=0;n<2;n++){
        const y=51+n*21;
        r(x+2,y+3,48,3,tan);r(x+2,y+3,48,1,"#fff4d4");
        for(let j=0;j<3;j++){
          const u=x+7+j*14;
          if(j===1&&n===1){plant(u+4,y+4,.5);continue;}
          boxy(u,y-8,10,12,j===1?navy:snow,tan);r(u+1,y-7,8,2,"#d6eff9");logo(u+5,y-2,.16,j===1?sky:blue);
        }
      }
    }
    // Tappable screening panel.
    round(145,37,70,43,4,ink,navy);
    strip(149,40,62,36,"#256392","#083e71");
    for(let i=0;i<9;i++)r(152+i*7,68-R(11),4,6,"#3985aa");
    disc(180,54,10,10,snow,sky);
    pixelShape([[177,49],[177,59],[185,54]],blue);
    sign(180,72,"WATCH TOGETHER",snow,5.3,700,"Arial");
    for(let x of [-39,26,92,148,216,386,475,570,654])pendant(x,x<300?22:46+(x%3)*5,1.06);
  }
  function item(key,t,steam=true){
    if(key==="wafel"||key==="stickyBun"){
      disc(0,-1,12,4,snow,edge);
      if(key==="wafel"){
        round(-9,-10,19,11,4,"#eda551","#955527");
        for(let i=-6;i<=6;i+=4)for(let j=-8;j<=-3;j+=4)boxy(i,j,3,3,"#b66e2f","#ffcf72");
        r(-3,-10,5,2,"#ffefa7");
      }else{
        disc(0,-5,8,6,"#b35a29","#763b24");
        for(let n=0;n<13;n+=.16)r(n*.53*Math.cos(n),-6+n*.38*Math.sin(n),2,2,"#ffe3a2");
      }
      return;
    }
    const iced=key==="nola"||key==="icedMatcha";
    boxy(-6,-15,13,15,snow);
    if(iced){
      r(-5,-13,11,11,key==="nola"?"#c98b5a":"#799947");
      r(-5,-6,11,4,key==="nola"?"#f2c99c":"#c4e6a3");
      r(3,-22,2,10,navy);r(-4,-13,4,4,"#fafff7ab");r(1,-11,4,3,"#effdffaa");
    }else if(steam)for(let d of [-2,2])r(d+Math.sin(t/260),-20-(t/165+d+2)%6,1,4,"#ffffffda");
    boxy(-7,-17,15,4,iced?glass:key==="latte"?snow:navy);
    r(-5,-12,1,10,"#ffffffaa");logo(0,-6,.24);
  }
  function equipment(){
    for(let x=-146;x<126;x+=66){
      boxy(x,93,44,26,ink);round(x-2,87,48,18,4,snow,edge);
      r(x,97,44,5,"#b3d3da");
      for(const d of [5,18,31]){
        r(x+d,104,3,7,edge);r(x+d,106,8,2,ink);
        r(x+d,110,8,5,snow);r(x+d,92,4,2,blue);
      }
      r(x,116,43,2,"#87a3ac");
    }
    for(const x of [46,178]){
      round(x,91,14,28,3,"#143c51",edge);boxy(x-2,80,18,13,glass,edge);
      r(x,85,14,6,"#684338");r(x,79,14,2,ink);r(x+1,81,2,9,"#ffffffa3");
      r(x+3,96,8,4,sky);
    }
    r(371,132,451,20,"#79acca");r(371,143,451,9,"#538bad");
    for(let x=373;x<814;x+=31)r(x,133,3,19,"#aae7ef");
    boxy(370,122,451,17,tan,edge);strip(371,123,449,12,"#fff3d8",oat,true);
    r(372,136,448,2,oak);r(374,124,446,1,snow);
    for(let x of [378,432,490,549,615,696,757]){
      boxy(x,109,3,26,"#cdf9ff",edge);r(x-4,133,11,2,edge);
    }
    for(const x of [402,460,518,582,658,720]){
      for(const d of [-8,6])boxy(x+d,154,4,15,oat,tan);
      r(x-7,163,16,2,tan);disc(x,152,15,6,sea,ink);disc(x,150,15,5,sky,edge);
      r(x-10,148,17,1,glass);
    }
    plant(375,133,.72);plant(614,132,.94);
  }
  function counter(){
    r(-180,163,472,11,"#315c7955");
    round(-185,120,476,49,9,"#effbff",edge);
    strip(-180,133,459,32,snow,"#cde3ec");
    for(let x=-180;x<146;x+=5)r(x,133,1,29,"#6195b549");
    r(-180,164,456,3,sea);r(-180,162,456,2,snow);
    round(-190,116,484,17,7,oat,tan);
    strip(-180,117,468,11,"#fff2d2","#f8d6a3",true);r(-178,127,466,2,snow);
    r(-180,132,463,2,"#9d765263");
    round(153,136,111,25,7,glass,"#8ab2cb");
    logo(166,150,.4);
    // Pastry case, chrome base, glass sides and reflected light.
    boxy(12,86,76,39,"#b3eafa8c",edge);r(14,88,72,2,snow);
    for(let y of [103,120]){
      r(13,y,74,2,"#f4fdff");
      for(let i=0;i<3;i++)at(26+i*23,y-2,()=>item((i+(y===103?0:1))%2?"stickyBun":"wafel",0,false),.82);
    }
    gleam(39,90,6,31);gleam(73,90,3,31);r(83,88,2,34,snow);
    boxy(12,122,76,4,edge);r(14,123,71,1,glass);
    for(let x of [99,116,133]){
      disc(x,122,7,2,"#a8c4c8",edge);boxy(x-4,113,9,9,glass,edge);
      r(x-3,117,7,4,"#805038");
      pixelShape([[x-7,105],[x+7,105],[x+2,114],[x-2,114]],edge);
      pixelShape([[x-6,105],[x+6,105],[x+2,112],[x-1,112]],snow);
      r(x-7,104,14,2,snow);
    }
    for(let x of [165,182])at(x,123,()=>item(x===165?"latte":"nola",0,false),.9);
    boxy(225,111,6,12,ink);round(214,102,28,18,3,ink,navy);
    r(217,105,22,12,"#4299bd");logo(228,111,.24,snow);
    r(218,122,21,2,edge);
    plant(274,124,.85);
    for(const [u,v] of [[268,102],[273,106],[278,101],[275,97]]){
      e(u,v,2,2,"#cb6654");r(u-1,v-1,2,1,"#ffc989");
    }
  }
  function pods(){
    for(const [i,[x,y]] of blueZones[1].places.entries()){
      e(x,y+21,32,7,"#45778f50");
      // Tall translucent vaulted acoustic glass, brass reading light and privacy fins.
      round(x-30,209,61,92,[29,29,8,8],"#256587",ink);
      round(x-28,210,57,86,[27,27,5,5],"#94e2f4",snow);
      round(x-24,214,49,81,[24,24,5,5],"#4baad4",sea);
      round(x-21,217,43,59,[20,20,2,2],"#b5e8f2");
      gleam(x+5,220,5,45);gleam(x+10,224,2,33);
      r(x,216,1,12,navy);disc(x,228,5,3,"#fff8cc","#c98d42");
      r(x-4,229,9,2,snow);
      round(x-15,247,31,38,8,"#2568a2",ink);
      round(x-12,250,25,23,6,"#428ec6");round(x-13,270,27,11,4,"#59afdb",navy);
      for(let d of [-23,20])boxy(x+d,278,4,19,oat,tan);
      round(x-24,271,49,14,3,oat,tan);r(x-22,272,44,7,"#fff0cf");r(x-22,280,44,1,snow);
      for(const d of [-27,23]){r(x+d,235,5,58,"#aae3ff87");r(x+d,235,1,60,snow);}
      r(x-21,280,40,1,snow);
      for(const d of [-26,23]){r(x+d,233,2,54,"#e1fbff9f");r(x+d,238,1,28,snow);}
      r(x-19,289,8,1,"#9cf7ff");r(x+11,289,8,1,"#9cf7ff");
      sign(x,295,"0"+(i+1),navy,6,800,"monospace");
    }
  }
  function steps(){
    for(const [i,y] of [233,261,288].entries()){
      const x=247-i*11,w=109+22*i;
      round(x,y,w,33,4,oak,tan);
      strip(x+1,y+2,w-2,17,"#fff3cf","#f5cd93",true);r(x+1,y+19,w-2,2,snow);
      for(let u=x+5;u<x+w-5;u+=7)r(u,y+22,1,10,tan);
      r(x+2,y+31,w-4,1,tan);
    }
    for(const [x,y] of [[279,244],[266,296],[339,296]]){
      round(x-20,y-6,41,13,5,sea,navy);round(x-20,y-8,41,11,5,sky,edge);
      r(x-14,y-6,29,2,"#bdeffc");
    }
    plant(337,244,.92);
    for(const [i,k] of [ink,blue,snow].entries()){
      boxy(293+i*2,273-i*5,21,5,k,edge);r(297+i*2,275-i*5,15,2,"#ffeab9");
    }
    round(244,264,20,10,3,"#fdac4e",tan);
    boxy(318,262,19,12,glass,edge);r(322,265,11,2,blue);
  }
  function commons(){
    const x=501,y=269;
    e(x,y+24,65,20,"#27598538");
    for(const [u,v] of [...blueZones[3].places,[501,309]]){
      for(let d of [-10,7])boxy(u+d,v-1,4,15,oak,tan);
      disc(u,v-2,17,7,navy);disc(u,v-5,17,6,"#82cce6",sea);
      r(u-12,v-7,20,1,glass);
    }
    for(let d of [-31,24])boxy(x+d,266,8,32,oat,tan);
    disc(x,y+2,54,29,sea,ink);disc(x,y,54,28,sky,edge);
    disc(x,y-5,55,29,"#caf4ff",snow);
    disc(x,y-5,50,26,"#98d8e5","#61bbd9");
    disc(x,y-6,42,23,"#fcdfad",snow);disc(x,y-6,35,19,"#ffefd3",oak);
    for(const u of [-39,25]){gleam(x+u,255,10,17);gleam(x+u+13,256,2,11);}
    disc(x,264,20,10,"#1b7ca4",navy);r(x-19,252,39,12,blue);
    disc(x,252,20,8,"#7c5a40",glass);
    canopy(x,253,.85);
    for(let n=0;n<25;n++)e(x+R(31)-15,254+R(6)-3,3,2,["#53875b","#7eae51","#479a76"][R(3)]);
  }
  const front=document.createElement("canvas");
  front.width=488;front.height=102;
  function background(){
    paintPixelCanvas(front,()=>at(180,-78,counter));
    architecture();equipment();
    pods();steps();commons();
    for(const x of [-74,684,789]){canopy(x,238,1.4);plant(x,242,1.2);}
  }
  function read(t){
    const turn=Math.sin(t/1000)>.76;
    for(const d of [-1,1]){
      boxy(d<0?-11:0,-12,12,13,snow,navy);r(d<0?-9:2,-9,7,1,edge);r(d<0?-9:2,-6,6,1,edge);
      r(d<0?-11:1,0,11,2,blue);
    }
    if(turn)pixelShape([[-1,0],[0,-11],[5,-16],[5,-6]],"#f4dfb7");
  }
  const people=[
    // skin, hair, outerwear, accent, cut
    ["#ffd2a9","#192a3c",snow,navy,"part"],
    ["#c98358","#302636","#162f45",blue,"bun"],
    ["#ffcb97","#573427","#5588cd","#fcbd58","bob"],
    ["#ad704b","#2e2131","#e08a46","#ffd395","curl"],
    ["#f3bd92","#253241","#7e9d73",glass,"part"],
    ["#f6d1ae","#b76035","#e9dcb2","#a43849","bun"],
    ["#784838","#2a2029","#a686bb","#aef7ec","bob"],
    ["#da9775","#493446","#405e7d","#93c8cc","curl"]
  ];
  function portrait(index,t,look,working=false){
    const [skin,hair,shirt,trim,cut]=people[index];
    const blush=working?"#cf685d74":"#cd573957",blink=(t+index*653)%3630<121;
    if(cut==="bun"){disc(6,-12,7,6,hair,ink);r(2,-10,8,2,trim);}
    if(cut==="bob")round(-13,-11,27,25,8,hair,ink);
    disc(0,-2,12,12,hair,"#162139");
    for(const d of [-1,1]){disc(d*11,2,2,3,skin,hair);if(working)r(d*12,4,2,2,"#ffdc83");}
    round(-10,-8,21,20,[6,6,9,9],skin,hair);
    r(-7,8,15,2,"#c9654226");
    for(const d of [-1,1]){
      const u=look+d*5;
      r(u-2,-3,5,1,hair);r(u+(d<0?-3:2),-2,2,1,hair);
      r(u-2,0,5,1,ink);r(u+(d>0?2:-3),-1,2,1,hair);
      if(!blink){
        r(u-2,1,5,3,snow);r(u-1,0,3,4,"#202639");r(u,2,2,2,"#5b403b");r(u-1,1,1,1,snow);
      }
      r(u-2,5,4,1,blush);
    }
    if(index===3||index===5||index===1){
      for(let u of [-5,5]){c.strokeStyle=index===1?"#66472c":ink;c.lineWidth=1;c.beginPath();c.arc(look+u,1.5,4.5,0,2*Math.PI);c.stroke();}
      r(look-1,1,3,1,hair);
    }
    r(look-2,7,5,1,"#8d483c");r(look+2,6,1,1,"#914b40");
    if(cut==="curl"){
      for(let n=-9;n<=9;n+=3)e(n,-9+Math.abs(n/3),4,5+(n%2),hair);
    }else{
      const split=cut==="part"?3:-3;
      pixelShape([[-11,-2],[-12,-9],[-6,-13],[4,-13],[split,-9],[split-4,-6],[-6,-3],[-5,-6]],hair);
      pixelShape([[split,-10],[3,-13],[9,-9],[11,-2],[7,-4],[8,-2],[5,-4]],hair);
      r(-7,-10,5,1,"#c5d9ff44");r(-8,-9,3,1,"#b2dafc3b");
    }
    if(index===2||index===6){
      for(const d of [-1,1])round(d*12-2,-3,5,9,2,trim,ink);
      r(-7,-14,14,2,trim);
    }
  }
  function person(index,t,look,mode,club=false){
    const [skin,hair,shirt,trim]=club?[...people[index].slice(0,2),snow,"#13462f"]:people[index],working=mode==="serve",walking=mode==="walk",step=Math.sin(t/100);
    if(walking){
      for(const d of [-1,1]){
        const v=Math.round(d*3*step);
        boxy(d*5-3,-12+v,7,11,navy,ink);boxy(d*5-4,v-3,9,4,snow,ink);
      }
      round(-15,-22,30,13,4,trim,ink);
    }
    at(0,walking?-8-Math.abs(step*2):0,()=>{
      round(-11,-20,23,19,[6,6,2,2],shirt,ink);
      r(-8,-5,17,3,"#19325239");
      if(working){
        for(let d of [-1,1]){
          r(d*6-1,-19,3,10,trim);
          pixelShape([[0,-14],[d*4,-14],[d*3,-10]],edge);
        }
        boxy(-8,-13,17,14,trim,ink);
        if(club){
          r(-1,-16,3,6,"#891f36");r(-2,-9,1,6,gold);r(-1,-9,3,1,gold);
          r(1,-8,1,2,gold);r(-1,-6,3,1,gold);r(2,-5,1,2,gold);
        }else logo(0,-7,.2,snow);
      }else{
        r(-7,-16,15,3,trim);r(0,-13,1,8,trim);
      }
      for(let d of [-1,1]){
        const dy=walking?step*d*3:working?Math.sin(t/370+d)*3:Math.sin(t/122+d)*1.3;
        round(d*10-3,-15,7,11+dy,3,shirt,ink);
        disc(d*9,-5+Math.round(dy),3,3,skin,hair);
      }
      at(look,-28+Math.sin(t/630+index),()=>portrait(index,t,look,working));
      if(mode==="read")read(t);
      if(mode==="type"){
        round(-12,-12,25,14,2,"#a8cee0",ink);r(-10,-11,20,1,snow);
        r(-13,0,27,2,ink);logo(0,-5,.21,snow);r(6,-4,3,2,trim);
      }
      if(working){
        const up=Math.sin(t/560+index);
        at(index?8:-8,-6+up*3,()=>club?ralphArt.item("roast",t):item(index?"nola":"pourOver",t),.65);
      }
    });
  }
  function staff(t){
    const pos=[126+31*Math.sin(t/2400),201+20*Math.sin(t/1900+1)];
    for(let i=0;i<2;i++){
      const x=pos[i];
      at(x,119,()=>person(i,t,Math.round(Math.cos(t/(i?1900:2400)+i)),"serve"));
    }
    c.drawImage(front,-180,78);
    // The pour-over stream falls in front of the glass.
    if((pos[0]>120&&pos[0]<127)||(pos[0]>137&&pos[0]<144)){
      const u=pos[0]<128?99:116;
      at(u+7,99+Math.sin(t/480)*2,()=>{
        if(Math.sin(t/580)>.04)r(-7,0,1,8,"#c89d6d");
        round(-4,-5,10,9,3,snow,edge);r(-8,-2,5,2,edge);r(4,-3,5,2,ink);
        r(-2,-7,6,2,ink);r(-1,-4,2,6,glass);
      });
    }
    for(let i=0;i<4;i++){
      const age=(t/60+i*6)%22;
      r(162+Math.sin(t/400+i)*2,105-age,2,3,"#ffffff9b");
    }
  }
  // Dedicated guest seats leave all twelve selectable positions available to players.
  // A shared wall clock keeps arrivals and visits in step on different devices.
  const paths=[
    [[335,148],[335,187],[372,198],[582,193],[582,156]],
    [[335,148],[324,185],[232,185],[232,204],[279,218],[279,244]],
    [[335,148],[369,187],[393,208],[393,327],[501,327],[501,309]]
  ];
  function pathAt(path,fraction){
    const pos=Math.min(1,Math.max(0,fraction))*(path.length-1),n=Math.min(path.length-2,Math.floor(pos));
    const [x,y]=path[n],[nx,ny]=path[n+1];
    return [x+(nx-x)*(pos-n),y+(ny-y)*(pos-n),Math.sign(nx-x)];
  }
  function visitors(t){
    const clock=Date.now()/1000;
    for(const [i,path] of paths.entries()){
      const time=clock+21*i,phase=time%63;
      if(phase>=60)continue;
      const walking=phase<7||phase>=53;
      const [x,y,look]=pathAt(path,phase<7?phase/7:phase>=53?(60-phase)/7:1);
      const index=2+(Math.floor(time/63)*3+i)%6;
      c.save();
      c.globalAlpha=Math.min(1,phase*3,(60-phase)*3);
      shadow(x,y+1,11,3);
      at(x,y,()=>person(index,t+i*500,phase>=53?-look:look,walking?"walk":i===1?"read":"type"),.89);
      c.restore();
    }
  }
  function animate(t){
    staff(t);visitors(t);
    if(!$("watchDock").hidden)r(205,43,3,3,"#69ffca");
  }
  function blocked(x,y){
    return y<151 || (x<293&&y<176) || (x>369&&y<169) ||
      (x<211&&y>=228&&y<304) || (x>=226&&x<=376&&y>=237&&y<323) ||
      ((x-501)/66)**2+((y-269)/41)**2<=1;
  }
  function stand(player){
    // A seated avatar is inside the furniture. Start walking from its aisle.
    const seat=cafeShops.bluebottle.seats.find(s=>s.id===player.seat);
    if(!seat||!blocked(player.x,player.y))return;
    if(seat.zone==="bar")player.y=178;
    if(seat.zone==="steps")player.y=328;
    if(seat.zone==="pods")player.y=312;
    if(seat.zone==="tree")player.x=seat.x<501?428:574;
  }
  function interact(x,y){
    if(x>=143&&x<=216&&y>=35&&y<=81){cohoWatchRoom.open();return true;}
    if(x<292&&y>=83&&y<=171){showCafeOrder();return true;}
    if((x>560&&x<605&&y>115&&y<174)||(x>=248&&x<353&&y>204&&y<258)||
      (x>=483&&x<=519&&y>=284&&y<323)){
      showCafeMeetings();return true;
    }
    return false;
  }
  return {background,animate,item,read,blocked,interact,stand,person};
})();
