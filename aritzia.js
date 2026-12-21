// Stanford Shopping Center · Aritzia
const aritziaItems = {
  trench: "트렌치코트", shortCoat: "퍼 숏코트", bowDress: "리본 원피스",
  slipDress: "슬립 원피스", hoodie: "로고 후드티", tube: "튜브탑",
};
const aritziaDefaults = { trench:"camel", shortCoat:"ivory", bowDress:"pink", slipDress:"navy", hoodie:"navy", tube:"black" };
const aritziaColors = {
  ...aloColors,
  ivory: { name:"아이보리", main:"#fffaeb", light:"#ffffff", shade:"#d6bfa9", edge:"#755548" },
  camel: { name:"카멜", main:"#c18b5b", light:"#edbf85", shade:"#985b3e", edge:"#633c2b" },
};

// A custom five-pixel wordmark stays legible at the game's native scale.
const hoodiePrint = [
  "010 110 1 111 111 1 010",
  "101 101 1 010 001 1 101",
  "111 110 1 010 010 1 111",
  "101 101 1 010 100 1 101",
  "101 101 1 010 111 1 101",
];
function hoodieLogo(y,p) {
  const ink = p === aloColors.black || p === aloColors.navy ? "#fff8df" : "#282334";
  hoodiePrint.forEach((row,j) => {
    for (let x=0;x<row.length;x++) if (row[x]==="1") r(x-11,y+j,1,1,ink);
  });
}
function fabricBow(x,y,p) {
  const light = p === aritziaColors.ivory ? "#d6a78a" : p.light;
  at(x,y,()=>{
    for(const d of [-1,1]){
      box(d*3-2,-2,5,4,light,p.edge);
      r(d*2,1,1,3,p.shade);
    }
    r(-1,-1,3,2,p.edge); r(0,-1,1,1,"#fff5db");
  });
}
function coatFront(p,short,w,y,hem) {
  const {main,light,shade,edge}=p;
  const trim = p === aritziaColors.ivory ? "#b58a6b" : "#fff1d8";
  for(const d of [-1,1]) {
    at(0,y,()=>{
      c.scale(d,1);
      pixelShape([[3,0],[w,0],[w+2,hem-y],[2,hem-y]],edge);
      pixelShape([[4,1],[w-1,1],[w+1,hem-y-1],[3,hem-y-1]],main);
      r(w-2,2,1,hem-y-4,shade);
      if (short) {
        oval(5,1,4,3,trim,edge);
        r(3,0,4,1,light); r(3,hem-y-3,w-2,2,trim);
        r(5,5,2,1,edge);
      } else {
        pixelShape([[3,0],[8,0],[6,2],[8,3],[3,8]],edge);
        pixelShape([[3,0],[7,0],[5,2],[7,3],[3,6]],light);
        r(4,hem-y-4,3,1,shade);
      }
    });
  }
  if (!short) {
    const belt = y + Math.round((hem-y)*.58);
    r(-w,belt,2*w+1,2,edge); r(1-w,belt,2*w-1,1,shade);
    box(-2,belt-1,5,4,"#fcd588",edge); r(0,belt,1,2,edge);
  }
}
function dressSkirt(p, bow, w, y, h) {
  const m = bow ? 5 : 2;
  pixelShape([[-w,y],[w+1,y],[w+m+1,y+h],[-w-m,y+h]],p.edge);
  pixelShape([[1-w,y+1],[w,y+1],[w+m,y+h-1],[-w-m+1,y+h-1]],p.main);
  for (const d of [-1,1]) {
    pixelShape([[d*3,y+1],[d*(w+m-2),y+h-1],[d*4,y+h-1]],p.shade);
    r(d*2,y+2,1,h-3,p.light);
  }
  if (bow) {
    r(-w-m+2,y+h-2,(w+m)*2-3,1,p.light);
    for(let x=1-w-m;x<w+m;x+=4) r(x,y+h-1,2,1,p.shade);
  } else {
    r(w-1,y+h-4,1,4,p.edge); r(w,y+h-3,1,3,p.light);
  }
}
function aritziaProduct(item,p) {
  const {main,light,shade,edge}=p;
  if (item==="tube") {
    box(-11,-7,23,15,main,edge);
    r(-10,-6,21,2,light); r(-10,5,21,2,shade);
    for(let x=-8;x<=8;x+=4) r(x,-4,1,9,shade);
    r(-2,-6,5,1,shade); return;
  }
  if (item==="hoodie") {
    oval(0,-9,9,7,shade,edge); oval(0,-10,6,4,edge,main);
    box(-15,-6,31,17,shade,edge);
    box(-13,-8,27,22,main,edge); r(-12,10,25,3,shade);
    for (const d of [-1,1]) {
      r(d*4,-8,1,5,light); r(d*4,-4,1,1,edge);
      r(d*6,7,1,3,shade); r(d*5,6,1,2,shade);
    }
    hoodieLogo(-2,p); return;
  }
  if (item==="bowDress" || item==="slipDress") {
    const bow = item==="bowDress";
    for(const d of [-1,1]) {
      r(d*6,-14,2,6,edge); r(d*6,-13,1,4,light);
      if(bow) oval(d*8,-9,4,4,main,edge);
    }
    box(-7,-10,16,12,main,edge); r(-5,-9,12,1,light);
    r(-4,-10,8,3,shade); r(-3,-10,6,2,main);
    dressSkirt(p,bow,7,-2,bow?13:18);
    if(bow) fabricBow(0,-2,p);
    return;
  }
  const short=item==="shortCoat", y=short?-8:-12, hem=short?9:15;
  for (const d of [-1,1]) {
    box(d*11-3,y+1,7,short?17:21,main,edge);
    r(d*11-2,y+2,2,short?12:16,light);
    r(d*11-2,y+(short?13:18),5,2,short?"#ffe9c3":shade);
  }
  r(-5,y,11,hem-y-1,shade); r(-3,y+2,7,hem-y-4,short?"#ede2d6":"#52433d");
  coatFront(p,short,9,y,hem);
}

function drawAritziaLayers(look,width,skin) {
  const w = Math.max(7,width);
  if (look.tube) {
    const p = aritziaColors[look.tube];
    box(-w,-10,w*2+1,6,p.main,p.edge);
    r(1-w,-9,2*w-1,1,p.light);
    for(let x=2-w;x<w;x+=3) r(x,-8,1,3,p.shade);
  }
  if (look.bowDress || look.slipDress) {
    const bow=!!look.bowDress, p=aritziaColors[look.bowDress || look.slipDress];
    box(-w,-10,2*w+1,6,p.main,p.edge);
    for (const d of [-1,1]) {
      r(d*(w-2),-12,1,4,p.edge);
      if(bow) oval(d*w,-9,3,3,p.main,p.edge);
      r(d*(w-2),-9,1,2,p.light);
    }
    dressSkirt(p,bow,w-1,-7,bow ? 7 : 9);
    if (bow) fabricBow(0,-7,p);
    else { r(-w+1,-8,2*w-1,1,p.light); r(0,-10,1,2,"#f4c467"); }
  }
  if (look.hoodie) {
    const p=aritziaColors[look.hoodie];
    for (const d of [-1,1]) {
      oval(d*10,-10,3,4,p.shade,p.edge);
      oval(d*11,-5,4,4,p.main,p.edge);
      r(d*10,-12,2,2,p.light);
    }
    box(-13,-11,27,10,p.main,p.edge);
    r(-12,-3,25,1,p.shade);
    hoodieLogo(-9,p);
  }
  if (look.trench || look.shortCoat) {
    const short=!!look.shortCoat, p=aritziaColors[look.shortCoat || look.trench];
    for(const d of [-1,1]) {
      oval(d*(w+1),-7,4,5,p.main,p.edge);
      r(d*(w+2),-10,1,6,p.light);
      r(d*(w+2)-1,-5,4,2,short?"#ffe8c8":p.shade);
      oval(d*(w+2),-3,2,1,skin);
    }
    if (!look.tube && !look.top && !look.bowDress && !look.slipDress)
      r(-3,-10,7,short?7:10,p===aritziaColors.ivory?"#735648":"#f9e9d8");
    coatFront(p,short,w,-11,short?-2:1);
  }
}

// The shop window and the fitting-room shortcut use the same hit areas as the art.
const windowStyles = [
  [88,"trench","camel"], [134,"shortCoat","ivory"], [180,"slipDress","black"],
  [226,"bowDress","pink"], [272,"hoodie","navy"], [318,"tube","ivory"],
];
function aritziaDisplayAt(x,y) {
  if (y>92 && y<205) {
    for (const [cx,item,color] of windowStyles) if (Math.abs(x-cx)<=23) return [item,color];
  }
  if ((x>=363 && x<=510 && y>=53 && y<=215) ||
      (x>=380 && x<=425 && y>215 && y<=273) ||
      (x>=72 && x<=348 && y>43 && y<=92)) return [];
  return null;
}
function aritziaBlocked(x,y) {
  return y<216 || (Math.abs(x-403)<=21 && y>=240 && y<=274) ||
    (y>251 && y<294 && (Math.abs(x-123)<65 || Math.abs(x-538)<65)) ||
    (y<244 && Math.abs(x-555)<41);
}
function drawAritziaMirror() {
  r(0,0,118,52,"#263047");
  for(let x=0;x<118;x+=5) r(x,0,2,52,"#313b4f");
  oval(59,32,31,32,"#c39b66","#111929"); e(59,33,29,31,"#fae6c7"); e(59,35,27,30,"#d6b097");
  pixelShape([[34,27],[48,8],[68,7],[34,41]],"#ebcfaf");
  pixelShape([[59,41],[85,15],[86,19],[63,42]],"#f2d9b9");
  for(const x of [16,102]) {
    r(x,0,1,13,"#bd9253"); box(x-2,12,5,4,"#d7b67d","#201b21");
    oval(x,18,4,4,"#fff2c5","#ae8751");
    for(const y of [28,33]) r(x-1,y,3,1,"#fce5bc");
  }
  r(0,41,118,11,"#908078"); r(0,41,118,1,"#ffdb98");
  e(59,47,34,5,"#342c2a"); e(59,45,34,5,"#c7a16b"); e(59,44,33,5,"#fff1df");
  shadow(59,44,16,2);
}
function aritziaMannequin(x,item,color) {
  const linen="#f5dfc5", edge="#725440";
  at(x,193,()=>{
    shadow(0,2,18,3);
    box(-12,-1,25,4,"#695340","#3a302a"); r(-10,-1,20,1,"#c29a65");
    r(-1,-29,3,28,"#6d5847");
    for (const d of [-1,1]) {
      box(d*5-3,-39,7,35,linen,edge); r(d*5-2,-38,2,33,"#fff5d8");
      box(d*12-2,-53,5,27,linen,edge); oval(d*12,-27,2,3,linen,edge);
      r(d*5-3,-5,7,2,"#d6b080");
    }
    box(-9,-54,19,26,linen,edge); box(-4,-61,9,9,linen,edge);
    box(-4,-62,9,4,"#b78a54",edge); oval(0,-64,2,3,"#fbd383",edge);
    if (item==="tube" || item==="shortCoat" || item==="hoodie") {
      at(0,-23,()=>aloProduct(item==="shortCoat"?"skirt":"pants",item==="tube"?aritziaColors.black:aloStone));
    }
    if (item==="tube") at(0,-45,()=>aritziaProduct(item,aritziaColors[color]));
    else at(0,item==="shortCoat"?-45:-42,()=>aritziaProduct(item,aritziaColors[color]));
  });
}
function aritziaVines(x,y,width,depth) {
  for(let i=0;i<=width;i+=3) {
    const yy = y+Math.round(Math.sin(i/width*3.14*3)*depth);
    const n=R(5) + (i%18===0 ? 6:0);
    for(let j=n;j>=0;j--) {
      const fill = j===0?"#99a568":j===1?"#728444":j%2?"#455d33":"#31452e";
      e(x+i+R(3)-1,yy+2*j,3,2,fill);
      if(!R(4)) r(x+i-1,yy+j*2-1,2,1,"#afaa5d");
    }
  }
}
function aritziaPlanter(x,y,w) {
  at(x,y,()=>{
    e(0,1,w+8,6,"#412e3244");
    box(-w,-23,w*2+1,25,"#c8c3b9","#594e48"); r(1-w,-21,2*w-2,3,"#a29d96");
    r(w-10,-21,10,22,"#948f8b"); r(-w+2,-17,3,18,"#eee4d1");
    box(-w-2,-26,w*2+5,6,"#fff4df","#796659");
    e(0,-24,w-2,4,"#503d32");
    for (let i=0;i<w*2;i+=3) {
      const xx=i-w+1, h=7+R(13), d=R(2)?1:-1;
      pixelShape([[xx,-22],[xx-5*d,-22-h],[xx-2*d,-23-h],[xx+4*d,-28],[xx+3*d,-22]],"#263e31");
      e(xx,-25-R(6),5,4,["#597746","#354f39","#637c49"][R(3)]);
      r(xx-2,-30-R(4),3,1,"#91ac66");
    }
    for(let i=6; i<w*2; i+=10){
      const xx=i-w,yy=-29-R(10), hot=R(4)===1;
      for(const [dx,dy] of [[-3,0],[0,-3],[3,0],[0,2]]) e(xx+dx,yy+dy,2,2,hot?"#db644e":"#72649c");
      r(xx-3,yy-2,2,1,hot?"#ffba89":"#c4a7ed"); e(xx,yy,1,1,"#ffda88");
    }
  });
}
function campusAritzia() {
  const ink="#151925", wall="#2e3646", brass="#d7ad68", cream="#ffedc5";
  const serif='Georgia, "Times New Roman", serif';
  r(-180,-120,1000,600,"#d5bfaa");
  // Paving stones and the long striped shadows of the timber canopy.
  for(let j=0;j<13;j++) {
    const y=192+j*24;
    for(let x=-240+j%2*36;x<840;x+=72) {
      r(x,y,72,24,"#a78c7f"); r(x+1,y+1,71,23,["#d0bbac","#d9c4b2","#d3bfaf"][R(3)]);
      r(x+1,y+1,71,1,"#f5dbc1");
      for(let i=0;i<5;i++)r(x+R(68),y+3+R(20),1+R(4),1,"#866a5c22");
    }
  }
  for(let x=-180;x<990;x+=75) pixelShape([[x,198],[x+12,198],[x-148,480],[x-160,480]],"#56454a1c");
  r(-180,194,1000,23,"#342f3940");
  r(-180,-120,1000,326,wall);
  for(let x=-170;x<835;x+=58) {
    r(x,30,1,174,"#242e3c"); r(x+1,30,1,174,"#364152");
  }
  r(-180,200,1000,6,ink);
  r(-180,-120,1000,148,"#d8bf99");
  for(let y=-112;y<34;y+=31){
    r(-180,y,1000,10,"#57362c"); r(-180,y,1000,4,"#ab7350"); r(-180,y,1000,1,"#ffdb9e");
  }
  for(let x=-250;x<900;x+=72) {
    const dx=Math.round((320-x)*.15);
    pixelShape([[x,-120],[x+14,-120],[x+dx+13,37],[x+dx,37]],"#4b2d23");
    pixelShape([[x,-120],[x+6,-120],[x+dx+6,34],[x+dx,34]],"#935c3c");
  }
  r(-180,33,1000,7,"#171e2d"); r(-180,36,1000,2,"#946a49");
  // Gold serif letters over the window, with a narrow cast shadow.
  sign(237,82,"ARITZIA","#101521",33,500,serif);
  sign(236,80,"ARITZIA","#ffda86",33,500,serif);
  for(const x of [-93,205,716]) {
    box(x-145,91,291,114,"#9c7661",ink);
    box(x-141,94,283,106,"#d1a379","#0d1721");
    r(x-139,96,279,5,"#765545");
    for(let i=0;i<6;i++) {
      const xx=x-117+i*46;
      r(xx-21,101,1,87,"#be9068");
      pixelShape([[xx-4,100],[xx+3,100],[xx+26,190],[xx-26,190]],"#fff5b547");
      box(xx-4,98,9,4,"#fce19f","#a1704e");
    }
    r(x-140,186,281,11,"#ffe3b1"); r(x-140,197,281,2,"#ae8355");
    for(const [cx,item,color] of windowStyles) aritziaMannequin(x-205+cx,item,color);
    aritziaVines(x-135,105,270,5);
    pixelShape([[x-116,95],[x-86,95],[x-140,171],[x-140,130]],"#fff9dc36");
    pixelShape([[x+90,95],[x+107,95],[x+35,198],[x+18,198]],"#fff9dc28");
    for(const dx of [-140,-70,70,140]) r(x+dx,96,1,102,"#fff7e933");
    r(x-145,201,291,5,ink);
  }
  // Deep arch, warm-lit ceiling and clothing rails seen through the open doorway.
  const arch=(cx,y,w,k)=>{
    e(cx,y,w,w,k); r(cx-w,y,w*2+1,205-y,k);
  };
  arch(449,130,82,"#202635"); arch(456,132,74,"#171c2b");
  arch(459,135,64,"#86684e"); arch(462,135,59,"#f0c78e");
  for(let i=0;i<4;i++) {
    r(412-i*2,108+i*7,102+i*3,4,"#94603d"); r(412-i*2,109+i*7,102+i*3,1,"#e6b376");
  }
  // Glass fanlight and the brass pendants inside the arch.
  for (const dx of [-34,0,34]) {
    const x = 462 + dx, top = dx ? 87 : 76;
    r(x-1,top,2,134-top,ink);
    r(x+2,top,1,134-top,"#ffe2a7");
  }
  for (const x of [445,479]) {
    r(x,80,1,26,"#5e412a");
    oval(x,108,4,4,"#fff8c5","#704c35");
  }
  r(403,136,119,62,"#945f48");
  box(431,140,65,55,"#ffdaa1","#593c34");
  r(432,144,63,2,brass); r(451,148,26,44,"#785349");
  for(const x of [421,502]) {
    box(x-14,141,29,51,"#cf9565","#5d392b");
    r(x-12,148,25,2,ink);
    for (let j=0;j<5;j++) {
      const xx=x-11+j*5;
      r(xx,150,1,4,ink);
      box(xx-1,153,6,32+R(6),["#eadbc1",wall,"#f6c1ba","#f7efe0",ink][j],"#735541");
    }
  }
  r(402,194,120,10,"#ecc698");
  for (const x of [455,462,469]) {
    r(x,148,4,44,"#563934");
    r(x,148,1,44,"#9b6c53");
  }
  for (const x of [448,478]) {
    box(x,157,3,17,brass,"#93693c");
    r(x,160,1,10,cream);
  }
  r(447,192,33,2,"#50382a");
  r(439,197,48,2,"#b58255");
  for (const x of [399,441,484,519]) r(x,132,4,73,ink);
  r(398,131,125,5,ink); r(402,137,119,1,cream);
  r(443,141,1,51,brass); r(483,141,1,51,brass);
  r(395,204,132,5,"#746050"); r(390,209,142,4,"#e9d0ac");
  for(const x of [45,357,548]) {
    r(x-2,84,5,22,ink); box(x-4,89,9,13,brass,ink); r(x-2,91,5,9,cream);
    c.save(); c.globalCompositeOperation="screen"; cafeGlow(x,95,26,41,"#ffca72af"); c.restore();
  }
  aritziaPlanter(551,237,34);
  aritziaPlanter(123,287,54); aritziaPlanter(538,287,54);
  // A brass-edged pavement sign, clickable from the central walkway.
  e(403,269,25,4,"#35203144");
  for (const x of [385,418]) box(x,243,4,27,brass,ink);
  box(382,230,43,34,brass,ink); box(384,232,39,30,wall,"#fff5ce");
  sign(403,245,"FITTING",cream,7,700,serif);
  sign(403,254,"ROOM",cream,7,700,serif);
  for(const x of [73,572]) aritziaPlanter(x,370,67);
  for(const x of [201,440]) aritziaPlanter(x,409,53);
}
