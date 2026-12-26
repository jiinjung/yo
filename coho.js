// The café is painted in world pixels. Only the people and steam move each frame.
const cohoInk = "#291f28", cohoCream = "#fff0c5";
function cohoLeafPot(x,y,hanging=false) {
  at(x,y,()=>{
    if (hanging) {
      r(-1,-116,2,84,"#332426");
      for (const s of [-1,1]) for (let i=0;i<28;i++) r(s*i/3,-37+i,1,2,"#523826");
    } else e(0,2,14,4,"#331e294d");
    box(-9,-13,19,15,"#b26942",cohoInk);
    r(-7,-12,4,12,"#eca15b"); r(5,-10,3,11,"#934537");
    box(-11,-15,23,5,"#e39558",cohoInk);
    for (let i=-3;i<=3;i++) {
      const xx=i*4, hh=18+R(9)-Math.abs(i)*2;
      for(let j=0;j<hh;j++) r(xx*j/hh,-13-j,2,2,"#234233");
      oval(xx,-11-hh,5,7,"#286148","#1e3830");
      e(xx-1,-13-hh,3,4,"#659550"); r(xx-2,-16-hh,2,3,"#accb64");
    }
    if(hanging) for(const d of [-1,1]) {
      for(let j=0;j<(d===1?6:4);j++){
        const xx=d*(11+j%2*3);
        r(xx,-14+j*5,1,6,"#315840");
        e(xx,-12+j*5,4,3,j%2?"#4c803b":"#285c3d");r(xx-2,-14+j*5,3,2,"#a2c153");
      }
    }
  });
}

function cohoWindows(){
  // A strip of sandstone arches and a tile-roofed tower beyond the glass.
  const frame="#202631";
  r(350,15,470,140,"#9ad9ec");
  for(let i=0;i<8;i++) r(350,46+i*10,470,10,"rgba(255,249,203,"+i*.09+")");
  for(const x of [365,448,560,662,734]) {
    for(let i=0;i<10;i++) e(x+i*5,68+R(4),7,3+R(5),"#fffbe5");
  }
  for(let x=356;x<830;x+=17) e(x,105,19,20+R(9),"#88b19a");
  for(let x=444;x<825;x+=19) {
    r(x,97,19,33,"#ebc994"); r(x,99,19,3,"#b68765");
    e(x+9,113,7,8,"#886757");r(x+2,113,15,16,"#886757");
    e(x+10,113,5,6,"#584e48");r(x+5,113,11,16,"#584e48");
    r(x,106,2,22,"#ffe5ae");
  }
  for(let y=89;y<100;y++) r(444+(100-y),y,380,1,y%3?"#bd6044":"#ed945f");
  box(508,60,20,52,"#fae1ad","#bd845d");
  r(524,60,4,52,"#dba26d");r(508,78,20,2,"#cf905f");
  for(let x=511;x<=524;x+=5){r(x,65,3,10,"#815f50");r(x+1,64,1,2,"#795749");}
  pixelShape([[505,61],[518,48],[531,61]],"#a44639");
  r(506,61,24,2,"#dd754b");r(517,44,2,5,"#725749");
  r(350,128,480,20,"#acd567");
  for(let x=356;x<820;x+=22) bush(x,134,14);
  for (const [x,h] of [[462,79],[563,97],[690,103]]) at(x,139,()=>palm(0,0,h),.76);
  for(const x of [402,611,771]){
    r(x-4,40,9,103,"#60453d"); r(x-3,46,3,86,"#a67a4e");
    for(const s of [-1,1]) pixelShape([[x,111],[x+s*40,56],[x+s*28,82],[x,119]],"#634c3f");
    for(let i=0;i<86;i++){
      const dx=R(108)-54, yy=35+R(44)-Math.abs(dx)*.18;
      e(x+dx,yy,8+R(11),8+R(5),["#417454","#5d914f","#85ae59","#afcb63"][R(4)]);
      e(x+dx-2,yy-6,5,3,"#c9d972");
    }
  }
  r(350,29,470,117,"#fffad316");
  for(let x=357;x<820;x+=90){
    pixelShape([[x+56,32],[x+76,32],[x+27,144],[x+7,144]],"#ffffff31");
    pixelShape([[x+79,32],[x+83,32],[x+36,144],[x+32,144]],"#ffffff36");
    box(x,30,6,121,frame,"#101e2a");r(x+1,32,1,117,"#6e6861");
  }
  box(356,86,464,4,"#323238",frame);
  box(356,140,464,15,"#6a372a",cohoInk);r(356,141,464,3,"#ecaa62");
  for(let x=371;x<820;x+=11) {
    const h=5+R(6);
    r(x-1,135-h,3,h+4,"#392e32");r(x-2,139-h,5,h,"#402e2e");
    r(x,140-h,2,h-2,x%2 ? "#ac6637" : "#886345");
  }
  cafeGlow(496,103,105,74,"#fffbb73d");
}

function cohoFloor(){
  const tile=["#ac8571","#b58e77","#b98e74","#af8871","#bd977d"];
  r(-180,153,1000,330,"#896650");
  for(let y=154;y<480;y+=31) for(let x=-200-(y%2)*33;x<820;x+=67){
    r(x,y,66,30,tile[R(tile.length)]);
    r(x,y,66,1,"#ffdaa752");r(x,y,1,30,"#ffdaa741");
    for(let j=0;j<18;j++)r(x+R(61),y+1+R(28),R(5)+1,1,j%2?"#fff1bd26":"#70463520");
  }
  r(-180,154,1000,30,"#391c2440"); r(-180,184,1000,8,"#391c2418");
  for(let i=0;i<6;i++) {
    const x=365+i*91;
    pixelShape([[x,155],[x+82,155],[x-88,347],[x-191,347]],"#ffe59937");
    pixelShape([[x,155],[x+82,155],[x+22,220],[x-67,220]],"#ffeaa32e");
  }
  cafeGlow(535,186,310,205,"#ffefbe52");
  r(-180,352,1000,128,"#33232a");r(-180,349,1000,3,"#6e4130");
  for(let x=-180;x<815;x+=9) r(x,354,7,126,"#57362c");
}

function cohoKitchen(){
  const ink=cohoInk;
  r(-180,36,540,119,"#ac8466");
  for(let y=39;y<145;y+=7)for(let x=-190+(y%2)*8;x<358;x+=16) {
    r(x,y,15,6,["#ffdfaf","#f3d5a8","#f7dbb4","#f1cca1"][R(4)]);
    r(x,y,15,1,"#fff8d763");
  }
  r(-180,41,540,14,"#85412d40");
  // Steel under-counter fridge and polished copper espresso machines.
  for(let x=-175;x<42;x+=34){
    box(x,69,33,91,"#879792",ink);r(x+2,72,12,85,"#ced3bf");
    r(x+3,74,3,81,"#f2edcf");box(x+23,101,5,18,"#f6e0b9",ink);
  }
  for(const x of [50,229]) {
    box(x,61,65,29,"#263534",ink);
    r(x+3,64,59,1,"#c39768");r(x+3,86,59,1,"#c39768");
    sign(x+32,72,x===50?"ESPRESSO":"HOUSE SPECIALS","#ffce87",6,800,"Georgia, serif");
    sign(x+32,81,x===50?"COFFEE    2.50":"UBE DONUT  3.50",cohoCream,5,700,"monospace");
    box(x-3,114,72,20,"#434751",ink);
    box(x-5,101,76,17,"#9fa9a6",ink);r(x-3,103,72,3,"#fff2d0");
    for(let k=0;k<3;k++) {
      const xx=x+4+k*21;
      box(xx,107,15,8,"#49454a",ink);r(xx+2,109,3,2,"#b9de89");r(xx+9,109,3,2,"#fa8c43");
      r(xx+3,117,7,5,"#141f26");r(xx+10,120,11,2,ink);
      box(xx+2,126,10,7,"#ffefd0",ink);
    }
    for(let k=0;k<6;k++) for(let j=0;j<=k%2;j++) {
      box(x+k*11,96-j*5,10,6,"#fff1cc","#624937");r(x+1+k*11,97-j*5,7,1,white);
    }
  }
  box(118,49,106,42,"#4c2b26",ink);
  box(121,52,100,36,"#732e28","#e2a15f");
  sign(171,76,"CoHo","#fff3ca",20,900,"Georgia, serif");
  sign(171,84,"S T A N F O R D   •   C O F F E E","#ffda91",4,800,"monospace");
  for(const x of [119,303]){
    const w=x===119?105:49;
    box(x,114,w,6,"#82442b",ink);
    for(let i=3;i<w-6;i+=10) {
      const h=10+R(6), col=["#8c3830","#3d674d","#c57c2f","#59362a"][R(4)];
      box(x+i,114-h,8,h,col,ink);box(x+i+2,109-h,4,6,col,ink);
      r(x+i+1,107-h,7,2,ink);r(x+i+2,105-h,2,3,ink);
      r(x+i+1,106,6,5,cohoCream);r(x+i+1,108,5,1,"#a45d31");
    }
  }
  // A playable screen hangs beside the menu.
  box(305,56,54,37,"#120f1b",ink);box(307,58,50,33,"#232834","#655253");
  e(332,70,9,6,"#db3929");r(325,65,15,11,"#db3929");
  pixelShape([[330,66],[330,74],[337,70]],white);
  sign(332,86,"WATCH PARTY",white,5.5,800,"monospace");
  box(359,26,9,135,"#442e2b",ink);r(360,28,2,128,"#97583d");
}

function cohoCeiling(){
  const ink="#161722";
  r(-180,-120,1000,154,"#242735");
  for(let x=-180;x<820;x+=65) {r(x,-120,3,153,ink);r(x+3,-120,1,153,"#494653");}
  // Insulated ducts, straps, joints and a canopy over the kitchen.
  for(const [y,h] of [[-27,24],[5,17]]){
    box(-180,y,1000,h,"#414450",ink);
    r(-180,y+2,1000,3,"#676870");r(-180,y+h-5,1000,4,"#282a37");
    for(let x=-177;x<820;x+=39) {
      box(x,y,5,h,"#272934",ink);r(x+1,y+1,1,h-4,"#a79b87");
      for(let i=1;i<9;i++) r(x+i*4,y+3,1,h-8,"#a59e961c");
    }
  }
  box(-180,28,1000,9,"#30303b",ink);
  box(-180,29,547,15,"#5f362d",ink);
  r(-180,31,546,3,"#9d5e3b");r(-180,42,545,6,"#db9252");r(-180,46,545,2,"#ffd98a");
  for(let x=-170;x<360;x+=27) r(x,43,2,4,"#805033");
  for(const [x,y] of [[-35,65],[37,78],[118,53],[225,53],[300,67],[474,61],[579,67],[713,55]]){
    r(x-1,-35,2,y+28,ink); box(x-3,y-11,7,7,"#d29b5e",ink);
    e(x,y+1,4,5,"#ffec9d");
    pixelShape([[x-6,y-7],[x+6,y-7],[x+13,y+1],[x-13,y+1]],ink);
    r(x-11,y-1,23,2,"#845039");r(x-9,y+1,19,2,"#ffdc83");
    e(x,y+4,3,2,white);cafeGlow(x,y+6,31,41,"#ffaf3e66");
  }
  for(const [x,y] of [[390,68],[433,54],[617,69],[678,57]]) cohoLeafPot(x,y,true);
}

function cohoCounter(){
  const ink=cohoInk;
  e(155,172,199,12,"#43243366");
  box(-6,137,351,37,"#6a4131",ink);
  for(let x=0;x<339;x+=5){
    r(x,143,5,25,"#c08c5d"); r(x,143,4,25,"#e1b785");r(x,145,1,22,"#ffe0a9");
  }
  for(const x of [1,101,228,333]) {
    box(x,142,6,30,"#885133","#593329");r(x+1,144,1,24,"#e7a253");
  }
  box(-10,132,359,12,"#7d3f2a",ink);
  r(-9,133,357,4,"#bd7141");r(-9,137,357,2,"#ffbc6e");
  box(121,146,93,21,"#383535","#76432f");box(123,148,89,17,"#28413a","#e4a459");
  sign(167,160,"O R D E R   H E R E",cohoCream,6.2,800,"monospace");
  // Glass pastry case.
  box(17,103,79,34,"#443538",ink);
  for(let j=0;j<2;j++){
    r(19,105+j*15,75,13,"#664138");r(19,105+j*15,75,1,"#ffe595");
    for(let i=0;i<4;i++) at(29+i*18,117+j*15,()=>cohoItem(j?"ube":"sandwich",0,false),.66);
  }
  r(19,105,75,28,"#97ffff1a");
  for(const dx of [20,62]) pixelShape([[dx+16,105],[dx+24,105],[dx+8,133],[dx,133]],"#fffde036");
  box(303,111,27,19,"#272832",ink);box(305,113,23,14,"#82b6a4",ink);
  r(308,115,11,2,white);r(308,119,16,1,"#e1fbc8");r(314,129,5,5,ink);
  for(const x of [102,281,293,331]) for(let j=0;j<(x%3)+2;j++){
    box(x,126-j*4,11,9,"#faf0c8",ink);r(x+1,127-j*4,9,2,"#d0b085");
  }
}

function cohoSofa(){
  const wine="#833337", ink=cohoInk;
  // A continuous upholstered banquette, with three individual usable cushions.
  e(488,184,110,11,"#552d3366");
  box(393,146,191,40,"#612731",ink);
  box(397,133,183,33,wine,ink);
  box(400,130,177,24,"#a9433c",ink);
  r(402,131,172,3,"#ec8660");
  for(let i=0;i<15;i++){
    const x=401+i*12;
    box(x,135,12,24,"#a44641","#752832");
    r(x+1,136,10,2,"#ca6051"); r(x+1,138,2,18,"#bb5243");
    r(x+5,147,2,2,"#763137");r(x+5,149,2,1,"#ee8762");
  }
  for(const [x] of cohoZones[2].places){
    box(x-29,158,59,19,"#a8413c",ink);
    r(x-28,159,57,11,"#c95847");r(x-28,168,57,2,"#f18360");
    r(x-28,175,57,1,"#733032");
  }
  for (const x of [390,573]){
    box(x,151,15,33,wine,ink);box(x-1,148,17,9,"#ca5b4e",ink);
    r(x+1,149,12,2,"#ed8664");
    box(x+2,182,10,7,"#55352b",ink);
  }
  for (const [x,f] of [[408,1],[568,-1]]) at(x,151,()=>{
    c.scale(f,1);
    pixelShape([[-10,-9],[3,-12],[9,5],[-6,9]],"#602e29");
    pixelShape([[-9,-8],[2,-11],[8,4],[-5,8]],"#eea643");
    for(let j=-1;j<2;j++) r(-6+j*3,-6-j,2,10,"#ffdb82");
  });
  e(488,202,41,5,"#67343944");
  for(const x of [464,510]) box(x,195,5,11,"#59312a",ink);
  oval(488,195,37,9,"#703a29",ink);oval(488,191,37,9,"#d9904d",ink);
  e(488,190,33,7,"#f1ae60");r(484,189,17,2,"#c78042");
  at(472,191,()=>cohoItem("coffee",0,false),.7);
  box(492,185,15,9,"#4b6b60",ink);r(493,191,13,1,white);r(495,187,8,1,"#ffd79c");
  cohoLeafPot(366,183);cohoLeafPot(607,190);
}

function cohoLamp(x,y,green=false){
  at(x,y,()=>{
    const ink=cohoInk;
    e(0,1,9,3,"#4a2724a8");
    box(-7,-2,15,4,"#bb7840",ink);r(-4,-2,9,1,"#ffdc79");
    box(-2,-22,5,21,"#ba743a",ink);r(-1,-21,1,19,"#ffe891");
    e(0,-24,10,6,ink);e(0,-24,9,5,green?"#2b6a59":"#bd4030");
    r(-10,-25,21,6,ink);r(-9,-25,19,5,green?"#327963":"#b64630");
    r(-6,-27,6,2,green?"#69a577":"#ef8050"); r(-8,-20,17,2,"#ffd667");
    r(-5,-18,11,1,white);r(6,-19,1,6,"#a86532");r(5,-13,3,2,"#ffb936");
    cafeGlow(0,-11,23,21,"#ffc24e50");
  });
}
function cohoStudyBar(){
  const ink=cohoInk;
  e(187,314,167,10,"#5230364a");
  for (const x of [42,166,316]) {
    box(x,280,11,35,"#47302d",ink);r(x+1,282,3,30,"#a96232");r(x+1,310,9,2,"#cd8a52");
  }
  box(39,304,290,5,"#ae7542",ink);
  box(25,259,320,34,"#6c3726",ink);
  for(let k=0;k<4;k++) {
    const y=260+6*k;
    r(26,y,318,5,["#c48047","#dc9350","#d38645","#bb6e3c"][k]);
    for(let j=0;j<19;j++) r(28+R(293),y+R(4),4+R(19),1,j%3?"#ffc97773":"#7f392851");
  }
  r(26,260,318,2,"#ffcf80");r(26,283,318,2,"#ffbd6b");r(26,286,318,2,"#87432b");
  for(const [x,y] of cohoZones[1].places) {
    // Recessed outlets and the cable slots in front of every stool.
    box(x-7,262,15,4,"#523b39",ink);r(x-4,263,2,2,"#fff5c3");r(x+2,263,2,2,"#fff5c3");
    for(const i of [-10,7]) box(x+i,y-1,4,19,"#323439",ink);
    box(x-10,y+10,21,4,"#af7242",ink);
    oval(x,y+1,16,9,"#5a322e",ink);oval(x,y-2,16,8,"#a33e38",ink);
    e(x,y-4,14,5,"#ce5c48");r(x-10,y-7,19,1,"#f79266");
  }
  for(const x of [35,156,276,334]) cohoLamp(x,273,true);
  for(const [x,y] of [[103,276],[222,275]]) {
    box(x-8,y-5,16,11,"#e1b77d","#673727");r(x-6,y-4,13,7,"#fff3cd");r(x,y-4,1,7,"#b78459");
    for(let j=-3;j<3;j+=2)r(x-5,y+j,4,1,"#b19e80");
    r(x+9,y-4,2,9,"#334752");r(x+9,y-4,2,2,"#efa247");
  }
  // Small open laptop and keyboard, between the reading stations.
  box(77,257,20,13,"#90a394",ink);box(79,259,16,9,"#355968",ink);
  for(let i=0;i<3;i++)r(81,261+i*2,6+i*2,1,i%2?"#f7ce87":"#9cdfc5");
  box(75,269,24,5,"#bfc8b8",ink);r(79,270,16,1,"#696d69");
}

function cohoGroupTable(){
  const ink=cohoInk;
  // One shared four-person table. Two seats on each side of a single slab.
  for (let y=211;y<=324;y+=3) r(396,y,185,1,"#f6d89f");
  box(402,208,173,119,"#783734","#663834");
  box(405,211,167,113,"#9f4937","#eda25e");
  box(411,217,155,101,"#235050","#5d302e");
  box(415,221,147,93,"#30605a","#dc9d5a");
  for(let x=412;x<570;x+=11) for(const y of [214,321]){
    pixelShape([[x-4,y],[x,y-3],[x+4,y],[x,y+3]],"#edb664");r(x-1,y-1,2,2,"#9c4838");
  }
  for(const [x,y] of cohoZones[0].places){
    e(x,y+7,19,5,"#1c25345e");
    for(const d of [-11,8])box(x+d,y,4,11,"#7c452a",ink);
    box(x-16,y-25,33,31,"#5d3227",ink);r(x-14,y-24,29,3,"#e1a460");
    box(x-14,y-21,29,17,"#953634",ink); r(x-13,y-20,27,2,"#de6744");
    for(const j of [-7,0,7]) r(x+j,y-14,2,2,"#622a30");
    box(x-16,y-7,33,12,"#b64135",ink);r(x-14,y-6,29,3,"#f37d55");
  }
  e(488,302,46,8,"#23172670");
  for(const x of [455,514])box(x,276,8,33,"#764127",ink);
  box(448,222,81,78,"#6c3524",ink);
  for(let j=0;j<8;j++){
    const y=223+j*9;
    r(449,y,79,8,j%2?"#cf803d":"#bd6b36");
    r(449,y,79,1,"#efab58");
    for(let k=0;k<7;k++)r(452+R(56),y+1+R(6),R(16)+2,1,k%2?"#8d45296e":"#fbb85b85");
  }
  r(450,294,77,2,"#f3ac53");
  for(const x of [455,510])for(const y of [230,277]){
    box(x,y,12,14,"#a84d2d","#9f4c30"); r(x+2,y+2,8,10,"#e5aa67");
    r(x+4,y+3,4,8,"#ffebbc");r(x+4,y+9,4,1,"#c1a579");
  }
  cohoLamp(488,254);
  box(478,270,21,14,"#335556",ink);r(479,280,19,2,cohoCream);
  box(481,266,17,12,"#974741",ink);r(484,269,11,2,"#ffc68b");r(482,275,15,2,cohoCream);
}

function campusCoho() {
  r(-180,-120,1000,600,"#34232a");
  cohoWindows(); cohoFloor(); cohoKitchen(); cohoCeiling();
  cohoCounter(); cohoSofa(); cohoStudyBar(); cohoGroupTable();
  for(const [x,y] of [[-21,254],[8,183],[5,315],[619,292],[650,235],[375,366],[44,358],[602,362],[728,333]]) {
    at(x,y,()=>cohoLeafPot(0,0),1.5);
  }
}


// Keep the counter stationary while each barista walks between two workstations.
// The two phases overlap so one can be pouring while the other is on the move.
function animateCoho(t) {
  function steam(x,y) {
    for(let j=0;j<2;j++) {
      const rise=(t/96+j*8)%16;
      const dx=x+j*5-3+Math.sin(t/350+rise*.53)*2;
      r(dx,y-rise,2,3,rise>10?"#fff4d960":"#fff9e4be");
    }
  }
  function barista(a,b,phase,second) {
    const ink="#251f2b", skin=second?"#c78057":"#f4b687", hair=second?"#352a36":"#532b24";
    const back=phase>=.5, u=(phase% .5)*2, travel=Math.min(1,u/.57);
    const ease=travel*travel*(3-2*travel), moving=travel<1, dir=back?-1:1;
    const x=back?b+(a-b)*ease:a+(b-a)*ease;
    const bounce=moving?Math.sin(t/65)*1.4:Math.sin(t/420);
    const headY=Math.round(bounce), pour=moving?0:Math.sin((u-.57)/.43*Math.PI);
    // Apron straps, a name pin and sleeves.
    at(x,132,()=>{
      box(-13,-17,27,18,second?"#e6d5b4":"#fef1dd",ink);
      box(-9,-15,19,16,second?"#874036":"#295249",ink);
      r(-7,-14,3,11,"#b57d48");r(5,-14,3,11,"#b57d48");
      r(-4,-7,7,3,"#fff2c5"); r(-2,-6,3,1,"#87533c");
      // Different hair silhouettes and blinking while looking at the work surface.
      at(dir,-26+headY,()=>{
        if(!second) {
          oval(-10,-10,7,7,hair,ink);r(-14,-13,6,2,"#934c2e");
          r(-14,-8,8,3,"#ec9146");oval(1,0,14,14,hair,ink);
        } else oval(0,0,14,13,hair,ink);
        for(const s of [-1,1]) oval(s*11,2,3,4,skin,ink);
        oval(0,1,12,12,skin,ink);r(-7,9,15,2,second?"#aa593f":"#d7815b");
        if(second){
          for(const j of [-10,-6,-1,5,9]) e(j,-6+j%3,4,4,hair);
          oval(0,-10,13,7,"#29534e",ink);box(-15,-9,31,5,"#2e685c",ink);
          r(-8,-14,4,3,"#d0ac68");r(-10,-7,21,1,"#498c6e");
        } else {
          e(-6,-6,6,5,hair);e(5,-8,7,5,hair);
          r(-11,-9,2,11,hair);r(9,-7,3,9,hair);
          r(-6,-11,5,2,"#a55832");
        }
        const blink=(phase*3)%1<.04;
        for(const s of [-1,1]) {
          const xx=s*5+dir-1;
          r(xx,blink?4:1,3,blink?1:5,ink);
          if (!blink) r(xx,1,1,1,white);
          r(s*8-2,6,4,2,second?"#bd644d":"#ef8b6b");
        }
        r(-1,7,4,1,ink);r(-2,6,1,1,ink);
        if(second) {
          for(const d of [-1,1]) {
            r(d*5-4,-1,9,1,ink); r(d*5-4,5,9,1,ink);
            for(const i of [-4,4]) r(d*5+i,0,1,5,ink);
          }
          r(-1,1,3,1,ink);
        }
      });
      c.scale(dir,1);
      const lift=Math.round(pour*7);
      // A milk pitcher rises, pours and returns to the counter.
      oval(-12,-6-lift,4,4,skin,ink);
      box(-14,-11-lift,9,11,"#9fb2b4",ink);
      r(-12,-10-lift,2,8,"#fbf5e3");
      r(-6,-10-lift,4+lift,2,"#dfdfc6");
      if (lift>2) for (let j=0;j<lift+4;j++) r(-3+lift+(9-lift)*j/(lift+3),-9-lift+j,1,2,white);
      oval(12,-4,4,4,skin,ink);
      box(4,-6,9,8,second?"#ffc34e":"#ffebcb",ink);
      r(5,-5,7,2,"#905034");r(6,-5,3,1,white);
      if(!moving) steam(7,-8);
    });
  }
  barista(130,181,(t%10100)/10100,false);
  barista(225,262,((t+3020)%8750)/8750,true);
  steam(84,106); steam(264,101); steam(472,180);
}

function cohoItem(item, t, steam) {
  const brown = "#522b28", milk = "#fff0cc";
  if (item === "sandwich") {
    for(const dy of [0,-5]) {
      box(-10,-6+dy,21,7,"#bb5c36",brown);
      r(-9,-5+dy,19,3,"#ffe299"); r(-8,-6+dy,17,2,"#76a83b");
      r(-7,-8+dy,15,2,"#f06440");
    }
    pixelShape([[-10,-11],[-3,-17],[10,-11]],milk);
    r(-4,-18,1,7,brown); r(-4,-18,4,2,"#d3413a");
  } else if (item === "ube") {
    oval(0,-6,10,7,"#cf7635",brown); e(0,-8,9,5,"#b480dd");
    e(0,-8,4,2,"#724364"); e(0,-7,3,1,brown);
    for(const [x,y] of [[-6,-10],[1,-12],[6,-8],[2,-5],[-5,-6]]) r(x,y,2,1,milk);
  } else if (item === "risotto") {
    oval(0,-4,12,5,"#79a5b3",brown); oval(0,-6,12,5,milk,brown);
    e(0,-6,9,4,"#f0c278"); box(-7,-12,13,7,"#f58d63",brown);
    for(const x of [-4,0,4]) r(x,-11,1,4,"#ffd9ac");
    for(const x of [6,9]) r(x,-13,2,8,"#599848");
  } else if (item === "lassi") {
    box(-6,-16,13,17,"#ffad2c",brown); r(-4,-13,2,11,"#ffe390");
    oval(0,-16,7,3,"#ffe893",brown); r(2,-22,2,8,"#c6402e"); r(3,-22,5,2,"#c6402e");
    e(-5,-18,3,2,"#5d923b"); r(-4,-9,9,4,milk);
  } else {
    box(4,-10,7,8,milk,brown); r(6,-8,3,4,brown);
    box(-7,-12,14,13,item==="cocoa"?"#bb4138":"#457974",brown);
    oval(0,-12,7,3,brown,milk); r(-4,-7,2,4,milk); r(-1,-6,3,2,milk);
    if(item==="cocoa") for(const x of [-4,0,3]) e(x,-14+x%3,2,2,white);
    if(steam) for(let i=0;i<2;i++) r(-3+6*i+Math.sin(t/190),-18-(t/135+i*4)%7,1,3,"#ffedccd0");
  }
}
