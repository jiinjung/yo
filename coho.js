// CoHo's suspended chalkboards, gallery wall and study tables.
function campusCoho() {
  const ink = "#241923", amber = "#db934e", cream = "#ffedc5", brass = "#ffc265";
  r(-180,-120,1000,600,"#3e2e2b");
  for (let y=-120; y<165; y+=8) for (let x=-191+(y%16); x<820; x+=24) {
    r(x,y,23,7,["#7a4436","#874c38","#6c4038","#98573e"][R(4)]);
    r(x,y,22,1,"#e2955638");
  }
  for (let x=-180; x<820; x+=70) {
    box(x,-120,68,156,"#967458",ink);
    r(x+3,-120,3,154,"#e1b884");
    r(x+62,-120,5,154,"#674332");
  }
  for (const y of [-32,19]) {
    box(-180,y,1000,13,"#422927",ink);
    r(-180,y,1000,2,"#a16a42");
    r(-180,y+9,1000,3,"#271f23");
  }
  for (const x of [-25,64,167,466,571,652]) {
    box(x,28,9,145,"#4e2b23",ink);
    r(x+1,30,2,139,"#a76539");
    box(x-4,30,17,6,"#653821",ink);
  }
  walnutFloor();
  box(-180,158,1000,15,"#5f3627",ink);
  r(-180,160,1000,2,"#be7b45");
  for (const x of [20,620]) cafeWindow(x);

  // Salon-style portraits hung in an irregular grid on both brick walls.
  function portrait(x,y,w,h,i) {
    const bg = ["#344340","#465068","#783941","#b56b48","#326062"][i%5];
    box(x+2,y+2,w,h,"#402428",ink);
    box(x,y,w,h,i%2 ? "#d99d65" : "#52302a",ink);
    box(x+2,y+2,w-4,h-4,bg,cream);
    const cx=x+Math.floor(w/2), cy=y+Math.floor(h/2);
    e(cx,cy-2,5,6,ink);
    e(cx+(i%2?1:-1),cy,4,4,i%3?"#f7c991":"#bd825b");
    r(cx-2,cy,1,1,ink); r(cx+2,cy,1,1,ink);
    r(cx-6,cy+4,13,h-(cy-y)-7,i%2 ? "#201d2b" : "#713d37");
    r(cx-1,cy+4,3,3,cream);
  }
  for (const x of [80,478]) {
    for (let i=0; i<3; i++) portrait(x+28*i,42-i%2*3,24,29+i%2*4,i+(x===80?1:3));
  }
  portrait(82,78,35,42,4); portrait(122,78,35,30,1);
  portrait(122,112,35,25,2);
  for (const [x,y] of [[51,72],[167,60],[472,57],[583,77]]) cafePendant(x,y);
  // A screen on the wall is also a shortcut to the shared player.
  box(474,79,83,59,"#090e16",ink);
  box(476,81,79,55,"#222634","#997457");
  e(515,101,14,9,"#d83e35"); r(504,93,23,17,"#d83e35");
  pixelShape([[512,96],[512,106],[521,101]],white);
  sign(515,126,"WATCH TOGETHER",cream,6,800,"monospace");
  r(549,136,3,1,"#8affb7");
  for (const x of [85,474]) {
    box(x,144,83,35,"#502928",ink);
    box(x-3,141,89,6,"#b86a39",ink);
    r(x-2,142,87,1,"#efb866");
    for (let i=0; i<2; i++) {
      box(x+4+i*39,150,36,25,"#7e3d2b",ink);
      r(x+9+i*39,153,26,1,"#bb673b");
      r(x+19+i*39,157,6,2,brass);
    }
  }
  // Espresso counter with translucent tiles, syrup pumps, cups and a pastry case.
  box(180,46,281,111,"#211f22",ink);
  for (let y=96; y<138; y+=6) for (let x=183; x<455; x+=12)
    r(x,y,11,5,["#486461","#526969","#3d5351"][R(3)]);
  r(180,102,281,2,brass);
  for (const x of [188,201,214,227,240,407,420,433,446]) {
    const y=119-R(4);
    box(x,y,10,144-y,["#7f452e","#974136","#a5682b","#426459"][R(4)],ink);
    box(x+2,y-6,6,8,"#cc9659",ink);
    r(x+4,y-10,2,5,ink); r(x+4,y-10,7,2,ink);
    r(x+1,y+4,8,7,cream); r(x+2,y+6,6,2,"#8f402d");
    r(x+1,y+2,2,2,"#ffd887");
  }
  box(261,116,65,28,"#272634",ink);
  box(259,114,69,10,"#b9c5be",ink); r(260,115,67,2,white);
  for (let i=0;i<3;i++) {
    const x=267+i*19;
    box(x,118,14,5,"#526c68",ink);
    r(x+2,119,3,2,"#94faac"); r(x+9,119,2,2,"#fa7645");
    box(x+4,124,7,5,"#dbe3dd",ink); r(x+9,126,12,2,ink);
    box(x+2,133,10,7,white,ink); r(x+4,130,5,1,"#e8d4b5");
  }
  for(let i=0;i<6;i++) for(let j=0;j<1+i%2;j++) {
    box(262+i*11,109-j*5,10,6,"#e9e1cf",ink);
    r(263+i*11,110-j*5,8,1,white);
  }
  box(345,119,23,17,"#1c2429",ink); box(347,121,19,12,"#74a99e",ink);
  r(350,123,11,2,white); r(350,127,7,2,"#37756c"); r(355,135,4,6,ink);
  for(const [x,y] of [[380,140],[104,141],[141,141]]) {
    for(let j=0;j<4;j++){box(x,y-10-j*4,12,10,"#e5caa2",ink); r(x,y-10-j*4,12,2,white);}
  }
  e(320,183,150,8,"#25152377");
  box(182,143,277,43,"#8a442e",ink);
  for(let x=185;x<456;x+=9) {
    box(x,146,9,38,"#7d3c28","#543022");
    r(x+1,147,1,34,"#b15c32");
  }
  box(176,139,289,10,"#a95a33",ink);
  r(178,140,285,3,"#f5b467"); r(182,149,277,2,"#43221e");
  box(182,181,277,5,"#4c2e25",ink);
  for(const x of [193,368]){
    box(x,153,81,25,"#403434",ink); r(x+2,155,77,2,"#ffe398");
    for (let i=0;i<3;i++) at(x+15+i*25,173,()=>cohoItem(x===193?"sandwich":"ube",0,false),.86);
    r(x+1,155,79,21,"#88cee027");
    pixelShape([[x+7,155],[x+14,155],[x+5,176],[x+1,176]],"#ffffff44");
  }
  box(278,151,85,30,"#39232a",brass);
  sign(320,169,"CoHo",cream,18,900,"Georgia, serif");
  sign(320,177,"C O F F E E   H O U S E",brass,4.2,800,"monospace");
  const boards = [
    ["ESPRESSO","Coffee","2.50","Hot chocolate","3.25"],
    ["KITCHEN","Club sandwich","12","Salmon risotto","12.50"],
    ["SWEET & ICED","Mango lassi","6","Ube donut","3.50"]
  ];
  boards.forEach(([title,a,p,b,q],i)=>{
    const x=183+i*93, y=i===1?33:36;
    for (const xx of [x+9,x+79]) r(xx,22,2,18,ink);
    box(x+2,y+2,89,62,"#362223",ink);
    box(x,y,89,62,amber,ink); r(x+1,y+1,87,1,brass);
    box(x+3,y+3,83,56,"#223333",ink);
    for(let j=0;j<100;j++) r(x+5+R(77),y+5+R(52),2,1,"#fafada09");
    sign(x+44,y+16,title,"#ff8970",9,900,"Georgia, serif");
    r(x+9,y+20,71,1,"#edac7888");
    for (const [j,s,price] of [[0,a,p],[1,b,q]]) {
      const yy=y+31+j*11;
      sign(x+33,yy,s,cream,5.85,700,"monospace");
      sign(x+71,yy,price,"#b2e4c7",5.85,700,"monospace");
    }
    r(x+15,y+51,22,1,"#e7ad6b"); r(x+51,y+51,22,1,"#e7ad6b");
    pixelShape([[x+44,y+48],[x+47,y+51],[x+44,y+54],[x+41,y+51]],brass);
    cafeGlow(x+44, y+8,50,34,"#ffce7430");
  });
  for (const [x,y] of [[68,182],[170,188],[471,188],[569,182],[36,317],[605,317]]) cafePlanter(x,y);
  // Vintage woven rugs and paired reading lights.
  for(const [x,y] of cohoTables) {
    const carpet = y===251 ? "#88382f" : "#244747";
    for(let j=-24;j<17;j+=3) r(x-54,y+j,109,1,"#dda66c");
    box(x-50,y-28,101,48,carpet,ink);
    box(x-47,y-25,95,42,carpet,"#db9f5d");
    for (let i=-40;i<=40;i+=10) for(const dy of [-21,12]) {
      pixelShape([[x+i-3,y+dy],[x+i,y+dy-2],[x+i+3,y+dy],[x+i,y+dy+2]],"#ecac64");
    }
    walnutTable(x,y);
    box(x-12,y-16,15,9,cream,"#67422c"); r(x-5,y-15,1,7,"#b9956a");
    for(let j=0;j<3;j++) r(x-10,y-14+j*2,4,1,"#99795b");
    r(x+6,y-14,2,7,"#402833"); r(x+6,y-14,2,2,brass);
  }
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
