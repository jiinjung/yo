// Original pixel drawings shared by the shop, its display windows and the apartment.
const ikeaArt=(()=>{
  const ink="#392f3c",cream="#fff8de",blue="#0056a3",yellow="#ffdb24",birch="#e7bb81",red="#d34236";
  const b=(x,y,w,h,k)=>box(x,y,w,h,k,ink),o=(x,y,w,h,k)=>oval(x,y,w,h,k,ink);
  const textiles=[
    ["#fefdf4","#d8d8d6"],["#fcf7e4","#72956a"],["#ffefdd","#ea7544"],["#b2d8e8","#fffde0"],
    ["#ffefd4","#e45252"],["#236150","#437963"],["#203958","#d1a264"],["#97b27c","#749068"],
    ["#fdfaf1","#d5d4cb"],["#f5c436","#ffe781"],["#61856c","#84996a"],["#d99591","#fff1c8"],
    ["#d6ad76","#ecd093"],["#fff7de","#ead8b9"],["#f0e2c5","#322d37"],["#de835a","#386474"],
    ["#daae50","#fff1b2"],["#316555","#4c826b"],["#e58471","#fbe8b0"],["#fdf2d6","#577d54"]
  ];
  const cache=new Map();
  function cached(key,w,h,fn) {
    if(!cache.has(key)){
      const cv=document.createElement("canvas");cv.width=w;cv.height=h;
      paintPixelCanvas(cv,fn);cache.set(key,cv);
    }
    return cache.get(key);
  }
  function fabric(id,x,y,w,h){
    const i=ikeaCatalog.byId[id].i;
    const canvas=cached(id+"-"+w+"-"+h,w,h,()=>{
      const [a,d]=textiles[i<10?i:i-80],n=w>130?14:8;
      r(0,0,w,h,a);
      if([1,2,94].includes(i))for(let u=3;u<w;u+=9)r(u,0,i===94?2:4,h,d);
      else for(let v=0;v<h;v+=n)for(let u=0;u<w;u+=n){
        const odd=(u+v)/n%2;
        if(i===3||i===4||i===91){
          if(odd)continue;
          r(u+3,v+2,2,6,d);r(u+1,v+4,6,2,d);r(u+3,v+4,2,2,"#ffa325");
          r(u+6,v+7,3,2,i===91?"#994553":"#408361");
        }else if(i===98||i===95){
          if(odd)r(u,v,n,n,i===98?d:[d,"#e2b664","#f6ddc5","#6a928e"][(u+v*2)/n%4]);
        }else if(i===6||i===99){
          for(let j=0;j<n;j++)r(u+j,v+Math.abs(n/2-j),2,2,d);
        }else if(i===7||i===8){
          r(u,v,n,1,d);r(u,v,1,n,d);
        }else{
          for(let j=0;j<n;j+=3)r(u+j,v+((u*13+v*7+j*3)%7),2,2,d);
        }
      }
      if(i>=90){
        for(let j=0;j<2;j++){
          const k=j?d:ink,p=j?4:0;
          r(p,p,w-2*p,1,k);r(p,h-p-1,w-2*p,1,k);r(p,p,1,h-2*p,k);r(w-1-p,p,1,h-2*p,k);
        }
      }else{
        r(0,h-5,w,5,"#30234530");r(w-6,0,6,h,"#ffffff55");r(w-7,0,1,h,"#29213766");
      }
    });
    c.drawImage(canvas,x,y);
  }
  function chair(i){
    const k=["#9f3546","#e96d2e","#fffff4","#cdc9bb","#b4b5b8"][i-20];
    if(i===21||i===22){
      o(16,29,9,2,ink);r(14,21,4,8,ink);o(16,14,13,12,k);
    }else{
      for(let x of [6,23])b(x,18,3,13,birch);
      b(5,3,22,20,k);r(7,5,18,2,"#ffffff65");
    }
    if(i===20)for(let x of [3,23])b(x,2,6,15,k);
    if(i===23)for(let j=7;j<26;j+=4){r(j,4,2,14,cream);if(j<18)r(6,j,20,2,cream);}
    for(let x of [2,25])b(x,13,5,12,i===24?birch:k);
    b(6,17,20,9,k);r(7,18,18,2,"#ffffff69");r(7,23,18,2,"#43223540");
    if(i===24)r(5,29,23,2,ink);
  }
  function table(i){
    const k=[birch,"#3e3e49","#5e4741","#f4d59d","#f9f2d9"][i-25];
    for(let x of [5,24])b(x,11,3,19,k);
    if(i===26||i===28){
      if(i===28)o(16,23,13,5,k);
      o(16,12,14,6,ink);o(16,10,14,6,k);r(8,7,13,1,"#ffffff82");
    }else{
      if(i===25){b(2,22,28,4,k);b(16,10,3,12,k);}
      if(i===29){b(5,12,22,15,k);r(14,16,5,2,ink);r(6,21,20,1,birch);}
      b(2,5,28,9,k);r(4,6,24,2,"#ffffff72");r(3,11,26,2,"#29173849");
    }
  }
  function storage(i){
    const k=["#946448",birch,"#916043","#423d42","#41404a","#afcc3c","#f2d7a6","#fffdf1","#363644","#efece6"][i-30];
    const w=[18,19,22,26,19,24,30,18,16,20][i-30],x=16-w/2;
    const rows=[4,4,2,4,5,3,2,5,6,3][i-30],step=Math.floor(28/rows);
    if(i>=38)for(let j of [x+1,x+w-4])r(j,28,3,3,ink);
    for(let j=0;j<rows;j++){
      let y=29-step*(j+1);
      b(x,y,w,step+1,k);
      if(i>=37){r(13,y+2,6,1,i===38?cream:ink);continue;}
      const cols=i===36?4:i===30||i===32?2:1;
      for(let col=0;col<cols;col++){
        const u=x+2+col*(w-3)/cols;
        r(u,y+1,(w-3)/cols-1,step-2,i===34?"#badce6":i===36&&(col+j)%2?birch:"#44303b9c");
        r(u,y+step-1,(w-3)/cols-1,1,"#ffffff66");
      }
    }
  }
  function lamp(i){
    e(16,13,15,13,"#ffc62933");
    if(i===41){o(16,17,13,13,"#f67720");o(16,16,6,6,"#ffbe60");e(16,16,4,4,"#873822");r(8,8,7,2,"#ffe892");return;}
    o(16,29,8,2,i===44?ink:"#c09252");
    if(i===40){o(16,16,13,13,cream);e(13,12,7,7,"#ffffff");return;}
    if(i===44){b(9,23,15,7,"#534b48");o(16,16,6,9,"#ffca55");b(12,2,9,7,ink);r(14,15,4,7,cream);return;}
    b(14,8,4,21,i===48?"#85a591":birch);
    if(i===47){for(const [x,y] of [[9,12],[22,15],[16,6]])o(x,y,6,6,cream);return;}
    if(i===48){b(7,5,11,3,ink);o(7,9,6,5,"#779d91");r(2,11,11,2,cream);return;}
    if(i===43||i===46){o(16,21,6,8,i===43?"#d5aa82":"#fa822f");o(16,12,13,10,i===43?cream:"#ff9645");r(4,13,25,7,ink);r(5,13,23,6,"#ffdc88");return;}
    if(i===49)for(let j=0;j<19;j++)for(const d of [-1,1])r(15+d*j/2,11+j,2,1,"#97604d");
    b(5,2,22,14,i===45?birch:cream);
    for(let x=7;x<26;x+=3)r(x,3,1,12,i===45?"#915d39":"#efe1c1");
  }
  function plant(i){
    const k=i===57?"#a667ae":i===54?"#70a697":"#559153";
    if(i===58){
      for(let x of [6,16,26]){o(x,18,5,7,x===6?k:x===16?"#708650":"#5b937c");b(x-4,22,9,8,cream);}
      return;
    }
    for(let j=-2;j<=2;j++){
      const x=16+j*(i===53?4:5),y=6+Math.abs(j)*(i===53?1:4)+(i>=55?4:0);
      for(let v=y;v<=25;v++)r(x+(16-x)*(v-y)/(25-y),v,2,2,"#38513c");
      const w=[6,4,6,2,4,6,5,4,3,5][i-50],h=i===51?8:5;
      o(x,y,w,h,j%2?k:i===57?"#664478":"#347053");r(x-1,y-h+1,1,h+2,"#b6cf76");
      if(i===52||i===54||i===53)for(let t=0;t<3;t++)e(x-2+t%2*4,y+3*t,2,2,k);
    }
    b(10,22,13,9,"#3c3b43");b(9,21,15,3,"#726053");
    if(i===56)for(let x of [6,22,25])for(let y=18;y<29;y+=4)o(x,y,3,3,k);
  }
  function decor(i){
    if(i===60){
      o(16,13,10,11,"#c2e5ec");b(6,13,21,15,"#c2e5ec");r(7,12,19,3,"#c2e5ec");
      r(9,9,2,14,cream);b(3,26,27,5,ink);
    }else if(i===61){
      for(let x of [6,16,26]){o(x,21,4,x===16?10:8,"#589569");o(x-2,17,2,3,"#709e5a");}
    }else if(i===62){
      o(16,28,11,2,birch);b(13,10,7,10,birch);o(16,6,4,5,birch);
      for(let j=0;j<9;j++)for(let d of [-1,1]){r(15+d*j,10+j*d,3,3,birch);r(15+d*j/2,18+j,3,3,birch);}
    }else if(i===63){
      for(let d of [1,-1])for(let j=0;j<14;j++){
        const w=1+Math.min(8,j);r(16-w,16+j*d,2*w+1,1,"#88abab");r(17-w,16+j*d,2*w-1,1,j>9?cream:"#cfedef");
      }
    }else if(i===64){
      o(17,20,8,10,"#a96b3e");o(12,10,9,7,"#d49b61");
      for(let x of [5,16]){b(x,1,4,6,"#b47446");r(x+1,9,2,2,ink);}r(25,10,3,15,ink);
    }else if(i===65){
      for(let x=7;x<24;x+=5)b(x,Math.abs(x-12)/2+1,5,17,birch);
      b(7,14,20,13,birch);b(3,11,6,10,birch);b(11,25,12,6,birch);
    }else if(i<68){
      const k=i===66?"#fbabb1":"#f57732";
      o(16,20,i===66?11:8,10,k);b(11,i===66?8:1,11,13,k);r(9,16,2,7,cream);
    }else{
      const k=i===68?ink:"#ffd852";
      if(i===68)for(let x of [7,25]){o(x,6,5,4,k);r(x,23,3,8,k);}
      else b(2,3,28,27,k);
      o(16,17,12,12,k);o(16,17,10,10,cream);r(15,10,2,8,ink);r(15,17,7,2,ink);
    }
  }
  function plush(i){
    const k=["#986346","#649bbe","#eeb967","#9b9188","#ffc82a","#ca5538","#f2bb67","#f8973d","#a2a7bc","#ead4aa"][i-70];
    if(i===71){
      pixelShape([[4,18],[0,9],[8,15],[16,5],[19,13],[16,24],[0,28]],ink);
      o(18,19,13,8,k);e(19,22,11,4,cream);e(24,16,2,2,ink);r(24,15,1,1,cream);
      r(24,20,7,2,"#af5d61");for(let x=25;x<31;x+=2)r(x,20,1,1,cream);
      o(13,21,5,3,k);return;
    }
    if(i===74){
      for(let x=3;x<31;x+=5)o(x,23,3,5,k);o(16,13,12,11,k);o(16,19,3,3,"#f08447");
    }else{
      o(16,22,10,8,k);e(16,23,5,6,cream);
      for(let d of [-1,1]){
        o(16+d*9,26,5,4,k);
        const ears=i===79?8:i===72||i===78?7:4;
        o(16+d*9,i===79?8:ears+3,i===78?6:4,ears,k);
        if(i===76)b(14+d*5,1,4,7,"#805038");
      }
      o(16,14,11,9,k);
      if(i===75||i===77)for(let d of [-1,1])e(16+d*6,15,4,4,cream);
      if([73,76,77].includes(i))for(let j=-1;j<=1;j++)r(15+j*4,6,2,4,i===76?"#a05c31":ink);
      e(16,18,5,4,cream);e(16,16,2,1,ink);r(16,17,1,2,ink);
      if(i===78)b(14,16,5,12,k);
    }
    for(let x of [10,22]){e(x,13,2,2,ink);r(x,12,1,1,"#fff");r(x-2,16,4,1,"#f08878");}
  }
  function play(i){
    if(i===80){
      for(let j=0;j<5;j++)b(1+j*6,8,7,18,j%2?red:"#dda5dd");
    }else if(i===81){
      for(let j=0;j<3;j++)o(16,24-j*8,14,6,[red,yellow,"#8fb2e2"][j]);
    }else if(i===82){
      o(16,16,14,14,cream);o(16,16,5,5,ink);
      for(let [x,y] of [[6,9],[15,4],[26,11],[21,26],[8,24]])e(x,y,3,3,ink);
    }else if(i===83){
      b(1,6,30,21,red);r(4,9,24,16,"#84b3be");for(let j=4;j<29;j+=4){r(j,9,1,16,cream);if(j<20)r(4,j+5,24,1,cream);}
    }else if(i===84){
      for(let x=22;x>=8;x-=4)o(x,15,8,11,x%8?yellow:cream);o(6,16,6,11,"#9c6437");
    }else if(i===85){
      o(16,25,14,5,"#ef9140");o(16,18,11,7,"#659d92");o(22,10,6,7,"#659d92");
      r(27,10,5,3,"#ea572e");r(23,8,2,2,ink);o(11,17,6,4,"#89bc96");
    }else if(i===86){
      b(17,4,4,12,ink);b(14,4,10,4,birch);b(2,12,28,13,red);b(4,9,11,5,birch);r(26,14,3,4,yellow);
      for(let x of [8,24]){o(x,25,5,5,ink);e(x,25,2,2,cream);}
    }else if(i===87){
      for(let x=1;x<29;x+=10)for(let y=1;y<29;y+=10){b(x,y,10,10,birch);o(x+5,y+5,4,4,(x+y)%20===2?red:blue);}
    }else if(i===88){
      b(3,3,26,27,birch);b(5,5,12,8,ink);r(7,7,8,4,"#789094");b(3,13,26,6,"#d3e4de");
      b(5,20,11,9,ink);b(17,20,10,9,cream);r(21,9,2,7,ink);r(19,8,4,2,ink);
    }else{
      pixelShape([[1,13],[16,0],[31,13]],ink);pixelShape([[4,13],[16,3],[28,13]],cream);
      b(3,12,26,19,birch);for(let x of [5,17])for(let y of [14,23])r(x,y,10,6,cream);
    }
  }
  function draw(id,x,y,size){
    const p=ikeaCatalog.byId[id],i=p.i;
    const cv=cached(id,128,128,()=>{
      if(i<10||i>=90){
        at(64,114,()=>{shadow(0,-6,59,5);b(-56,-89,112,88,cream);fabric(id,-55,-88,110,86);
          if(i<10){b(-56,-96,112,19,cream);b(-36,-109,72,20,cream);r(-54,-80,108,4,"#4b26351f");}
        });
      }else if(i<20){
        at(64,96,()=>studioArt.drawPiece(p.mode,0,{[p.mode]:id}),.98);
      }else at(0,0,()=>(i<25?chair:i<30?table:[storage,lamp,plant,decor,plush,play][Math.floor(i/10)-3])(i),4);
    });
    c.drawImage(cv,Math.round(x-size/2),Math.round(y-size),size,size);
  }
  function showroom(){
    const item=(i,x,y,s)=>draw(ikeaCatalog.all[i].id,x,y,s);
    const tag=(x,y,i)=>{
      b(x-16,y-10,32,14,"#fffbee");r(x-15,y-9,30,3,yellow);
      sign(x,y+1,"$"+ikeaCatalog.all[i].cents/100,ink,7,900);
    };
    r(-180,-120,1000,600,"#9f9385");
    for(let y=130;y<480;y+=24)for(let x=-190+(y%48?48:0);x<820;x+=95){
      r(x,y,94,23,["#dcd3bf","#e5dbc9","#d6cdbd"][R(3)]);r(x+1,y,93,1,"#fff2d2");
      for(let j=0;j<5;j++)r(x+R(90),y+R(22),3,1,"#65413b19");
    }
    // Tall warehouse bins beyond the showroom.
    r(-180,-120,1000,250,"#253e57");
    for(let x=-180;x<820;x+=42){
      for(let y=-110;y<145;y+=40){
        b(x,y,41,37,R(2)?birch:"#d49b60");r(x+16,y+1,7,35,"#fde591");r(x+3,y+22,12,8,cream);r(x+4,y+24,8,2,ink);
        r(x,y+36,42,5,"#d55c25");
      }
      r(x-2,-120,4,267,blue);
    }
    for(let x of [-72,674]){
      for(let j=0;j<6;j++){r(x+j*7,149-j*4,28,37,"#083e78");r(x+j*7,149-j*4,26,31,blue);r(x+j*7,149-j*4,26,4,yellow);}
    }
    r(-180,0,1000,60,"#003774");r(-180,8,1000,44,blue);
    for(let x=-176;x<820;x+=7)r(x,9,2,42,"#2069ad");
    r(-180,51,1000,5,yellow);r(-180,56,1000,4,"#363744");
    for(let x of [80,204,434,560]){r(x,0,2,30,ink);b(x-15,28,32,5,cream);r(x-13,33,28,2,"#f4bd45");}
    b(248,6,144,53,blue);e(320,32,63,23,yellow);sign(320,42,"IKEA",blue,28,1000,"Arial Black, sans-serif");
    for(let j=0;j<3;j++){
      const x=16+204*j;
      r(x,161,202,14,"#62514a66");b(x,59,200,110,["#9cbaa7","#edc28d","#91b7ce"][j]);
      for(let u=0;u<12;u++)r(x+6+u*16,61,1,83,"#fffade35");
      r(x+1,127,198,22,"#e9b57c");r(x+1,127,198,3,"#805539");
      b(x,144,200,20,"#fff6da");r(x+1,145,198,3,birch);r(x+1,162,198,4,blue);
      b(x+45,60,110,17,blue);
      sign(x+100,72,["01   침실","02   거실","03   서재"][j],"#fff",9);
    }
    // Dressed bed, living room and study.
    for(let x of [81,111,141]){
      b(x,83,26,23,cream);r(x+3,86,20,17,"#80afbb");e(x+14,91,4,4,yellow);
      pixelShape([[x+3,103],[x+9,93],[x+15,99],[x+19,95],[x+23,103]],"#398366");
    }
    item(50,43,144,48);
    at(117,145,()=>studioArt.drawPiece("bed",0,{cover:ikeaCatalog.all[4].id,bed:ikeaCatalog.all[10].id}),.82);
    item(29,186,145,34);item(41,186,119,24);
    tag(119,157,4);
    for(let x of [270,326]){b(x,82,51,26,cream);r(x+2,84,47,22,x===270?"#c27b62":"#ffdc96");e(x+17,98,11,8,x===270?yellow:"#ea8451");}
    item(49,245,145,60);
    at(325,143,()=>studioArt.drawPiece("sofa",0,{sofa:ikeaCatalog.all[16].id}),.86);
    item(71,324,132,29);item(52,398,145,54);tag(321,157,16);
    item(30,467,145,66);
    at(547,144,()=>studioArt.drawPiece("desk",0,{desk:ikeaCatalog.all[13].id,d0:ikeaCatalog.all[42].id,d1:ikeaCatalog.all[55].id}),.93);
    item(48,606,145,63);tag(544,157,13);
    // Low islands leave the middle aisle free for players.
    for(let x of [117,523]){
      shadow(x,261,98,8);b(x-94,225,188,36,birch);b(x-94,221,188,18,cream);
      for(let u=x-91;u<x+92;u+=8)r(u,240,2,19,"#b07b56");
      b(x-62,239,124,20,blue);sign(x,253,x<200?"04   인형":"05   조명","#fff",10);
    }
    for(const [i,x,s] of [[70,56,56],[71,120,70],[74,177,49],[43,462,44],[41,521,57],[45,585,46]])item(i,x,232,s);
    for(let x of [232,408])for(let j=0;j<3;j++){
      const y=236+12*j;
      pixelShape([[x-11,y],[x,y-7],[x+11,y],[x+11,y+5],[x,y-2],[x-11,y+5]],"#fffcef");
    }
    b(254,267,132,24,blue);r(256,269,6,20,yellow);sign(321,283,"가구 쇼핑   →",cream,10);
  }
  function zone(x,y){
    // Open the exact article from its price ticket or display.
    if(y<=169 && x>15 && x<625){
      if(y<60)return "";
      if(x<220)return x<66?50:x<168?4:y<120?41:29;
      if(x<424)return x<269?49:x>=377?52:x>309&&x<339&&y>=107&&y<134?71:16;
      if(x<499)return 30;
      if(x>589)return 48;
      if(y>=80&&y<118)return x<530?42:x>562?55:13;
      return 13;
    }
    if(y>175 && y<=263 && x<211)return x<84?70:x<150?71:74;
    if(y>175 && y<=263 && x>429)return x<491?43:x<554?41:45;
    if(y>=267&&y<=291&&x>=254&&x<=386)return "";
    return null;
  }
  return {fabric,draw,showroom,zone};
})();
