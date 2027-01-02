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
    key+="/"+w+"x"+h;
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
  function diningChair(i){
    const j=i-100,k=["#433e43","#f3ebde","#deb47f","#fffdf3","#dcb375","#4d8764","#8b9aab","#55525a","#35323f","#a4d742"][j];
    const legs=j===6?"#575163":k;
    for(const x of [6,23]){b(x,14,3,16,legs);b(x-1,21,4,10,legs);}
    if([5,6,7,9].includes(j)){
      o(16,12,11,10,k);b(5,10,23,9,k);r(6,9,21,5,k);r(8,6,3,7,"#fffcce55");
      if(j===6){r(9,7,14,9,"#bacfd3");r(10,8,2,6,cream);r(26,21,2,8,ink);r(8,29,18,2,ink);}
      if(j===9){b(6,4,21,12,"#bde451");r(8,5,17,2,"#eaf985");}
    }else{
      for(const x of [6,23])b(x,4,3,16,k);
      const top=j===8?1:3;
      if(j===0||j===8)for(let x=10;x<23;x+=3)r(x,5,j===8?2:1,13,k);
      if(j===0||j===2)o(16,5,11,4,k);
      if(j===1)for(let y of [9,14])b(7,y,18,3,k);
      if(j===3)for(let y=0;y<12;y++){r(y+9,y+6,3,1,"#ad927a");r(20-y,y+6,3,1,"#ad927a");}
      if(j===4){
        b(6,5,20,11,k);
        for(let u=7;u<25;u++)for(let v=6;v<15;v++)if((u+v)%3===0)r(u,v,1,1,"#a37348");
      }
      b(5,top,22,j===2?6:4,k);r(7,top+1,17,1,"#fffddb66");
    }
    b(4,17,24,7,k);r(6,18,20,2,"#fff7ce66");r(5,22,22,1,"#3f263542");
    if(j===4)for(let x=6;x<26;x+=3)r(x,19,1,3,"#975631");
    if(j===9)for(const x of [3,25])b(x,13,4,10,k);
  }
  function swivel(i){
    const j=i-110,k=["#fffdf3","#d1b594","#524d59","#d77e50","#548776","#d64a43"][j],frame=j===0||j===3?"#ede7e0":ink;
    b(14,19,4,10,frame);b(6,26,20,3,frame);
    for(const x of [5,14,24])b(x,28,4,3,ink);
    const y=[6,4,1,6,1,1][j];
    if(j===3){
      b(13,10,5,10,frame);b(6,4,20,10,k);
      for(let x=8;x<25;x+=4)r(x,5,2,8,"#f9dabb");
      for(let v of [6,10])r(7,v,18,2,"#f9dabb99");
    }else{
      b(7,y,18,20-y,k);r(8,y+1,16,2,"#fffbed77");
      if([1,2,5].includes(j))for(let v=y+4;v<17;v+=2)r(9,v,14,1,"#33304455");
      if(j===2||j>=4){b(10,0,12,6,k);b(10,13,12,4,j===4?"#294e51":k);}
      if(j===4){for(const x of [5,22])b(x,4,5,11,k);r(11,7,10,2,"#d7d89b");}
    }
    b(5,17,22,6,k);r(6,18,20,1,"#fffaf288");
    if(j>1&&j!==3)for(const x of [3,26]){b(x,13,3,9,frame);r(x-1,13,5,2,k);}
  }
  function stool(i){
    const j=i-116,k=j===2?birch:cream;
    if(j===3){
      o(16,28,9,3,"#888591");b(14,12,4,17,"#cbc8c6");r(9,21,8,2,ink);
    }else{
      for(const x of [8,21])b(x,12,3,19,k);b(8,22,16,3,j===2?ink:k);
    }
    if(j<2){
      for(const x of [7,22])b(x,2,3,13,k);b(6,1,20,j?7:3,k);
      if(!j)for(let y=0;y<9;y++){r(10+y,4+y,3,1,"#ac957a");r(19-y,4+y,3,1,"#ac957a");}
      b(5,12,22,5,k);
    }else{o(16,13,10,4,k);o(16,11,10,4,k);r(10,9,10,1,"#fff");}
  }
  function diningTable(i){
    const j=i-120,k=["#55443d","#aa6e46","#4f4650","#c1e3e4","#524d58","#c8e5de","#dda666","#e1b879","#cce4e9","#fff8ed",
      "#a67450","#c18a54","#383847","#fffefa","#fdf7de","#4b4348","#efd099","#e8af71","#edc58a","#424450"][j];
    const rim=[3,10,11].includes(j)?ink:j===5?birch:j===8?"#dfad46":j===17?cream:k;
    const cy=j<10?18:12,round=[1,3,5,8,13,14,19].includes(j);
    if(j===13||j===19){
      o(16,28,9,3,rim);b(14,11,5,17,rim);
    }else if(j===11){
      for(let v=0;v<16;v++)for(let d of [-1,1])r(14+d*(v-8),v+14,4,1,ink);
    }else{
      const off=round?6:4;
      for(const x of [off,29-off])b(x,cy+1,3,29-cy,rim);
      if([0,3,6,8,9,15].includes(j))b(4,25,24,3,rim);
      if(j===6||j===18){
        b(12,cy+3,8,27-cy,k);
        for(let y=cy+6;y<29;y+=4)r(14,y,4,1,ink);
      }
      if(j===4)b(4,22,24,6,k);
    }
    if(round){
      o(16,cy+2,15,5,rim);o(16,cy,15,5,k);r(7,cy-3,16,1,"#fff6d596");
    }else{
      b(1,cy-5,30,12,rim);b(1,cy-6,30,11,k);r(3,cy-5,25,1,"#fffbd77c");
    }
    if([3,5,8].includes(j))for(let v=0;v<7;v++){r(11-v,v+cy-3,3,1,cream);r(19-v,v+cy-3,1,1,cream);}
    if([10,14,15,18].includes(j))r(16,cy-4,1,8,"#956c54");
    if([1,7,11,16,17].includes(j))for(let v=-2;v<=3;v+=3)r(4,cy+v,22,1,"#79514049");
    if(j===4){b(7,8,20,5,k);for(const x of [9,21])r(x,13,2,3,ink);}
  }
  function accents(i){
    const j=i-140,metal="#a5b9c5",gold="#dcaa4a";
    if(j<2){
      for(const [x,y] of (j?[[6,9],[16,2],[26,13]]:[[9,5],[23,5]])){
        const k=j?ink:metal;
        o(x,28,5,2,k);b(x-1,y+7,3,21-y,k);b(x-4,y+6,9,4,k);
        b(x-2,y,5,8,cream);r(x,y+1,1,5,"#ffe287");
      }
      if(!j)b(10,18,13,3,metal);
    }else if(j<5){
      if(j===4){
        for(const x of [5,25])b(x,6,3,21,gold);
        b(4,5,25,3,gold);b(3,25,27,4,gold);
        for(let t=0;t<17;t++)r(7+t,24-t,2,1,gold);
      }else{
        const k=j===2?"#f398b4":cream;
        for(let x=6;x<=26;x+=5)o(x,18,5,8,k);
        o(16,24,11,5,k);
      }
      b(10,16,13,8,cream);o(16,13,3,5,"#ff9b3d");e(16,14,1,3,yellow);
    }else if(j===8){
      for(let n=0;n<5;n++){
        const k=["#766180","#f9bdc7","#b4e3da","#faf2cd","#695973"][n];
        e(16,17,14-2*n,14-2*n,k);r(2+2*n,17,29-4*n,13,k);
      }
    }else{
      for(const [x,y,w,k] of (j===7?[[6,13,5,"#7ca2bf"],[16,4,5,"#d99645"],[26,9,5,"#85a199"]]:
        [[16,4,10,j===5?cream:j===6?"#79704a":"#ffcf25"]])){
        if(j===5){b(7,5,19,25,k);for(let u=9;u<26;u+=3)r(u,7,1,21,"#c9bca7");}
        else{o(x,21,w,9,k);b(x-w/2,y,w,13,k);if(j===9)o(x,10,8,6,k);}
        o(x,y,Math.ceil(w/2)+1,2,ink);r(x-w+2,17,2,7,"#ffffff86");
      }
    }
  }
  // These are game cuts of one print. Only the selected, paid SKU is rendered.
  const palettes=[
    ["#46614b","#889556","#dce595"],["#fae6ba","#d66b5f","#53759e"],["#ef9fb4","#d64468","#fff0d2"],
    ["#d5b48b","#946d55","#ffebbb"],["#639676","#232934","#f6ba37"],["#ffdb99","#b87148","#ffefc7"],
    ["#95bf72","#247259","#ffdc92"],["#64ac80","#59636b","#f9e5a2"],["#54856a","#9caf56","#ffedb5"],
    ["#efd7ad","#ce8056","#fff0c9"],["#a5a9aa","#636475","#ebe7d7"],["#444652","#565c69","#797c81"],
    ["#236151","#39835a","#98bd57"],["#262b3b","#777681","#bab4ab"],["#e1c6a0","#92847c","#fff1d4"],
    ["#fff3db","#677f9b","#a56146"],["#c86b57","#ffd76c","#33746a"],["#d5b58c","#303135","#fff1cf"],
    ["#d4a169","#282334","#ffe3a9"],["#963546","#f8daba","#ea795a"]
  ];
  function printRug(j,w,h){
    const [a,d,f]=palettes[j],x=w/2,y=h/2;
    r(0,0,w,h,a);
    if(j===4||j===18){
      const cat=j===18;
      e(x,y+4,cat?23:17,17,d);
      if(cat){
        for(const s of [-1,1]){
          pixelShape([[x+s*22,y],[x+s*20,y-22],[x+s*7,y-9]],d);
          e(x+s*9,y+1,3,3,f);r(x+s*9,y-1,1,5,d);
          for(const v of [7,11])r(x+(s<0?-32:17),y+v,15,1,f);
        }
        r(x-2,y+6,5,2,"#e38c76");
      }else{
        e(x-9,y-7,10,12,d);e(x-12,y-5,6,8,cream);e(x-11,y-9,2,2,ink);
        e(x+9,y-9,12,6,f);r(x-4,y-14,16,7,f);r(x+17,y-10,5,6,red);
        e(x+1,y+5,8,7,"#355376");r(x-11,y+16,8,2,f);
      }
    }else if(j===7){
      for(const u of [w/3,2*w/3]){r(u-6,0,12,h,d);for(let v=1;v<h;v+=9)r(u,v,1,5,f);}
      r(0,y-6,w,12,d);for(let u=0;u<w;u+=9)r(u,y,5,1,f);
      b(x-5,y+1,10,5,red);r(x-2,y+2,4,3,cream);
    }else for(let v=0;v<h+12;v+=16)for(let u=-8;u<w+16;u+=16){
      const alt=(u+8+v)%32===0,k=alt?d:f;
      if(j===0||j===11||j===12){
        for(let z=0;z<16;z++)r(u+z,v+(z*7+(u+8)*3/16)%16,1,3,k+"80");
      }else if(j===1||j===14||j===19){
        pixelShape([[u,v-8],[u+8,v],[u,v+8],[u-8,v]],k);e(u,v,3,3,a);
        if(j===19)r(u-1,v-1,3,3,f);
      }else if(j===2){
        e(u-3,v-2,3,3,k);e(u+3,v-2,3,3,k);
        for(let z=0;z<6;z++)r(u-5+z,v+z,11-2*z,1,k);
      }else if(j===3||j===10)e(u,v,alt?4:2,alt?4:2,k);
      else if(j===5){
        e(u,v+2,4,3,k);for(const z of [-5,-2,2,5])e(u+z,v-6+Math.abs(z)/2,1,2,k);
      }else if(j===6){
        if(alt){r(u-4,v,9,6,f);r(u,v+2,2,4,d);pixelShape([[u-6,v],[u,v-5],[u+6,v]],"#b64f43");}
        else{r(u,v,2,5,"#974d35");e(u,v-2,4,4,d);}
      }else if(j===8){
        e(u,v,3,3,k);r(u-1,v-1,3,3,"#d78a4e");r(u,v+3,1,6,d);r(u+1,v+6,4,2,d);
      }else if(j===9||j===13){
        for(let z=0;z<16;z++)r(u+z,v+Math.abs(8-z)*(j===9?.5:1),1,4,k);
      }else if(j===15||j===16){
        r(u,v,16,15,k);r(u,v,4,15,a);if(j===16)e(u+10,v+7,5,5,alt?"#6fa1aa":"#8d3749");
      }else{r(u,v,2,16,d);r(u+4,v,1,16,f);r(u,v+6,16,1,d);}
    }
    for(let v=1;v<h;v+=3)r(0,v,w,1,"#fff6cf20");
  }
  function rug(id,x,y,a,w,h){
    const p=ikeaCatalog.byId[id];
    const cv=cached("cut"+id,w,h,()=>{
      const half=p.shape==="half";
      if(p.shape!=="rect"){
        c.beginPath();c.ellipse(w/2,half?h-1:h/2,w/2-1,half?h-2:h/2-1,0,0,Math.PI*2);c.clip();
      }
      if(p.i<150)fabric(id,0,0,w,h);else printRug(p.style,w,h);
      for(const inset of [1,4]){
        c.strokeStyle=inset===1?"#50343bb3":"#fff4cebb";c.lineWidth=inset===1?2:1;
        c.beginPath();
        if(p.shape==="rect")c.rect(inset,inset,w-2*inset,h-2*inset);
        else c.ellipse(w/2,half?h-inset:h/2,w/2-inset,half?h-2*inset:h/2-inset,0,half?Math.PI:0,2*Math.PI);
        c.closePath();c.stroke();
      }
    });
    at(x,y,()=>{c.rotate(a*Math.PI/180);c.drawImage(cv,-w/2,-h/2);});
  }
  function mirror(j,w,h){
    const trim=["#fecb68","#312e39","#2f2b36","#85a47a","#dc9b49",birch,"#eee6dd","#875443","#e5ab53","#3a3240","#282834","#f7d05b","#bd7841","#fff6eb","#bcc1c1","#3a3642","#dfedef",cream,"#a8a8a4","#c48267"][j];
    const wave=j===3||j===11,round=[0,2,4,19].includes(j),glass="#b2d4d7";
    for(let v=0;v<h;v++){
      const t=(v+.5)/h,span=round?Math.sqrt(1-(t*2-1)**2):1;
      const pad=wave?3+2*Math.sin(t*19):Math.round((1-span)*w/2);
      const width=w-2*pad;
      r(pad,v,width,1,ink);
      if(v===0||v===h-1)continue;
      r(pad+1,v,width-2,1,j===4||j===12?v%3===0?"#a26e43":trim:trim);
      if(v<3||v>=h-3||width<8)continue;
      for(let u=Math.ceil(pad+3);u<w-pad-3;u++){
        const s=(v+u*1.4)%29;
        r(u,v,1,1,s<5?"#e9fbf8":s<7?"#faffef":s<9?"#cee6e5":t>.73?"#94b4bf":glass);
      }
    }
    if(j===6){r(w/2-1,1,2,h-2,cream);r(1,h/2-1,w-2,2,cream);}
    if(j===19)b(1,h-5,w-2,4,birch);
  }
  function picture(j,w,h){
    const frame=[birch,ink,"#e5bb84",cream][j%4];
    const sky=["#354768","#efddc0","#fae8bf","#293561","#eeb05c","#ffe5c1","#99c7b7","#e8bec2","#66b1cb","#718d8d","#badee1","#bfdfe5","#213d57","#f6d993","#efddc9","#4a4064","#849dbc","#abd4d2","#96b790","#f9d892"][j];
    b(0,0,w,h,frame);r(2,2,w-4,h-4,cream);
    c.save();c.beginPath();c.rect(3,3,w-6,h-6);c.clip();
    r(3,3,w-6,h-6,sky);
    const x=w/2,y=h/2;
    if(j===0||j===15){
      e(w-10,8,4,4,"#ffdf9a");
      for(let u=2;u<w;u+=5){
        const t=8+(u*3)%11;
        r(u,t,6,h,"#25263d");r(u+2,t-3,1,4,ink);
        for(let v=t+2;v<h;v+=4)r(u+2,v,2,2,v%3?"#ffd174":"#d86e66");
      }
    }else if(j===1||j===5||j===12||j===14){
      for(let m=-1;m<=1;m++){
        const u=x+m*7,v=y+(m===0?-4:2);
        r(u,v,2,h,"#507a52");e(u+3,v+8,3,2,"#82a962");
        if(j===1){e(u,v,4,7,"#386852");for(let n=-3;n<=3;n+=3)r(u-3,v+n,7,1,"#bcbe67");}
        else{
          for(const [a,b] of [[0,-3],[3,0],[-3,0],[0,3]])e(u+a,v+b,3,3,j===14?"#f16b29":m===0?"#dd4c58":"#eb9a74");
          e(u,v,2,2,"#ffcf42");
        }
      }
    }else if(j===4){
      e(10,10,7,7,"#c94e3b");r(15,12,13,15,"#32595d");e(13,20,6,6,"#ffdb83");r(7,18,9,3,ink);
    }else if(j===13||j>=17){
      r(0,h-8,w,5,"#976143");
      for(const d of (j===18?[0]:[-1,1])){
        const u=x+d*6,k=j===18?"#d36531":d<0?"#6379ae":"#ee8654";
        if(j===17){e(u,y+3,6,6,d>0?red:yellow);e(u+1,y-3,3,1,"#578551");continue;}
        e(u,y+4,5,6,k);e(u,y-2,5,5,k);
        if(j===13){e(u,y+5,4,3,"#416373");r(u-d*6,y-2,3,2,red);}
        else for(const s of [-1,1])pixelShape([[u+s*5,y-3],[u+s*5,y-10],[u,y-5]],k);
        e(u,y+1,3,2,cream);r(u-2,y-3,1,2,ink);r(u+2,y-3,1,2,ink);r(u,y,1,1,ink);
      }
    }else{
      e(x+3,10,j===3?6:4,j===3?6:4,j===3?cream:"#ffe8ae");
      const sea=[3,8,10,11].includes(j);
      for(let u=0;u<w;u++){
        const v=Math.round(y+Math.sin(u*.24+j)*3);
        r(u,v,1,h,j===2?"#daae74":j===16?"#eaeaec":"#466674");
        r(u,sea?y+4:y+6+Math.cos(u*.32)*3,1,h,sea?"#368ea6":j===2?"#b57948":"#386150");
        if(sea)r(u,y+6+Math.sin(u/4)*2,1,2,cream);
        if(j===9||j===10||j===7)if(u%6===0)pixelShape([[u-4,v+6],[u,v-6],[u+4,v+6]],"#28594b");
      }
      if(j===6){
        for(const u of [x-6,x+5])r(u,y,2,8,cream);
        pixelShape([[x-9,y],[x,y-7],[x+9,y]],"#ad5840");r(x-7,y+7,15,2,cream);
      }
    }
    if([2,6,7,15,19].includes(j)){
      const n=j===2||j===19?3:2;
      for(let a=1;a<n;a++)r(w*a/n-1,2,2,h-4,frame);
    }
    c.restore();
  }
  function wallItem(id,x,y,w,h){
    const p=ikeaCatalog.byId[id],cv=cached("wall"+id,w,h,()=>(
      p.mode==="mirror"?mirror:picture)(p.style,w,h));
    c.drawImage(cv,x-w/2,y-h/2);
  }
  // Use side and back elevations so legs stay on the floor when turned.
  function oriented(id,x,y,angle){
    const [w,h]=studioPlan.size(id,angle),p=ikeaCatalog.byId[id],i=p.i;
    if(!angle){draw(id,x,y,w,h);return;}
    const cv=cached(id+"turn"+angle,w,h,()=>{
      const side=angle%180!==0;
      if(angle===270){c.translate(w,0);c.scale(-1,1);}
      if(p.kind==="table"){
        const k=i<100?[birch,"#3e3e49","#5e4741","#f4d59d","#f9f2d9"][i-25]:
          ["#55443d","#aa6e46","#4f4650","#c1e3e4","#524d58","#c8e5de","#dda666","#e1b879","#cce4e9","#fff8ed",
           "#a67450","#c18a54","#383847","#fffefa","#fdf7de","#4b4348","#efd099","#e8af71","#edc58a","#424450"][i-120];
        const circ=[26,28,121,123,125,128,133,134,139].includes(i);
        const mid=side?h/2-7:i>=120&&i<130?h-21:h-29,dy=side?h/2-10:10;
        for(const u of [7,w-12])b(u,mid,5,h-mid-2,k);
        if(circ){o(w/2,mid+3,w/2-3,dy,ink);o(w/2,mid,w/2-3,dy,k);}
        else{b(2,mid-dy,w-4,dy*2+4,k);r(3,mid+dy,w-6,3,"#29173870");}
        if(side)r(9,mid-dy/2,2,dy,"#fffbda99");
        else r(12,mid+4,w-24,2,"#fffbda99");
        if(i===129||i===25||i===29)b(w/2-7,mid+dy,14,3,birch);
      }else{
        const k=i<100?["#9f3546","#e96d2e","#fffff4","#cdc9bb","#b4b5b8"][i-20]:
          ["#433e43","#f3ebde","#deb47f","#fffdf3","#dcb375","#4d8764","#8b9aab","#55525a","#35323f","#a4d742",
          "#fffdf3","#d1b594","#524d59","#d77e50","#548776","#d64a43",cream,cream,birch,cream][i-100];
        const mid=w/2,t=h-(i>=100?15:17);
        if(i>=110&&i<116){
          b(mid-2,t,5,h-t-4,ink);r(mid-11,h-6,23,3,ink);
          for(const d of [-10,8])r(mid+d,h-3,4,3,ink);
        }else for(const d of [-11,8])b(mid+d,t,4,h-t-2,k);
        b(mid-14,t-4,28,8,k);r(mid-13,t-3,26,2,"#fff5cb80");
        if(i>=116){r(mid-10,t+8,20,2,ink);r(mid+(side?6:-6),t-3,3,7,"#67423477");}
        else if(side){
          b(mid+7,3,8,t,k);r(mid+9,5,2,t-5,"#fff4cc60");
          if(i>=110)b(mid-12,t-9,21,4,k);
        }else{
          b(mid-13,3,27,t,k);r(mid-11,5,23,2,"#ffefcd78");
          for(let u=mid-9;u<mid+12;u+=5)r(u,9,2,t-10,"#28213750");
          b(mid-14,t-2,29,5,k);
        }
      }
    });
    c.drawImage(cv,x-w/2,y-h);
  }
  function draw(id,x,y,size,height=size){
    if(id==="sproutLamp"){
      const cv=cached(id,32,32,()=>{
        e(16,15,16,15,"#e3ff7a77");b(8,25,16,6,"#a95747");b(14,8,4,18,"#549960");
        for(const side of [-1,1]){
          const pts=[[16,17],[16+side*12,12],[16+side*14,3],[16+side*5,5],[16,11]];
          pixelShape(pts,ink);pixelShape(pts.map(([x,y])=>[16+(x-16)*.88,10+(y-10)*.8]),side===1?"#a5d955":"#def985");
        }
        b(9,15,14,11,"#ffdf74");r(12,17,3,3,cream);r(11,27,10,1,cream);
      });
      c.drawImage(cv,Math.round(x-size/2),Math.round(y-height),size,height);return;
    }
    if(id==="starLamp"){
      const cv=cached(id,32,32,()=>{
        e(16,13,15,13,"#ffc73b55");b(8,26,16,5,"#30776c");b(14,14,4,13,"#e9a843");
        const points=[[16,1],[20,8],[29,9],[23,16],[25,24],[16,20],[7,24],[9,16],[3,9],[12,8]];
        pixelShape(points,ink);
        pixelShape(points.map(([x,y])=>[16+(x-16)*.82,13+(y-13)*.82]),"#ffd75b");
        r(11,11,3,3,"#fffde8");r(17,6,1,2,cream);r(11,27,10,1,cream);
      });
      c.drawImage(cv,Math.round(x-size/2),Math.round(y-height),size,height);return;
    }
    if(id==="bouquet"){
      const cv=cached(id,32,32,()=>{
        const leaf="#236849";
        for(let i of [-1,1]){
          e(16+i*10,12,4,7,leaf);e(16+i*6,7,3,6,"#579449");
          pixelShape([[16,30],[16+i*13,12],[16+i*3,17]],"#ad7d55");
        }
        pixelShape([[5,13],[27,13],[19,29],[13,29]],"#ffe8b8");
        for(let [x,y,colour] of [[16,6,"#e94262"],[9,10,"#ff888d"],[23,10,"#d32a4d"],[12,14,"#ef3853"],[19,14,"#ffacaa"]]){
          oval(x,y,5,5,colour,"#8c2443");r(x-3,y-2,4,2,"#ffd0aa");r(x,y,3,2,"#ae2341");r(x-1,y+2,2,1,"#fff0ce");
        }
        for(let s of [-1,1])oval(16+s*4,22,4,3,"#429669","#103d34");
        box(14,20,5,5,"#f6bf57","#714021");r(13,25,2,5,leaf);r(19,25,2,6,leaf);
      });
      c.drawImage(cv,Math.round(x-size/2),Math.round(y-height),size,height);return;
    }
    const p=ikeaCatalog.byId[id],i=p.i;
    const cv=cached(id,128,128,()=>{
      if(studioPlan.layerType(id)){
        const [w,h]=studioPlan.layerSize(id);
        at(64,64,()=>{
          if(p.mode==="rug")rug(id,0,0,0,w,h);
          else wallItem(id,0,0,w,h);
        },116/Math.max(w,h));
      }else if(i>=150){
        at(64,96,()=>studioArt.drawPiece(p.mode,0,{[p.mode]:id}),.98);
      }else if(i>=100){
        const paint=i<110?diningChair:i<116?swivel:i<120?stool:i<140?diningTable:accents;
        at(0,0,()=>paint(i),4);
      }else if(i<10||i>=90){
        at(64,114,()=>{shadow(0,-6,59,5);b(-56,-89,112,88,cream);fabric(id,-55,-88,110,86);
          if(i<10){b(-56,-96,112,19,cream);b(-36,-109,72,20,cream);r(-54,-80,108,4,"#4b26351f");}
        });
      }else if(i<20){
        at(64,96,()=>studioArt.drawPiece(p.mode,0,{[p.mode]:id}),.98);
      }else at(0,0,()=>(i<25?chair:i<30?table:[storage,lamp,plant,decor,plush,play][Math.floor(i/10)-3])(i),4);
    });
    c.drawImage(cv,Math.round(x-size/2),Math.round(y-height),size,height);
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
  return {fabric,draw,showroom,zone,oriented,wallItem,rug};
})();
