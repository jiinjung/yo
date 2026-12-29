// Original pixel animals. One drawing is used on the shelves, in the adoption
// portraits, and for walking, sitting and dozing companions around campus.
const petArt=(()=>{
  const ink="#382430",cream="#fff4d6",chalk="#fffbef",pink="#ff9597",sun="#ffbf4e",
    red="#e15345",rust="#ae3d30",pine="#184942",jade="#308678",oak="#915033",bark="#603334";
  const pictures=new Map();
  function make(p,step,blink){
    const canvas=document.createElement("canvas");canvas.width=48;canvas.height=44;
    paintPixelCanvas(canvas,()=>at(24,40,()=>{
      const {fur,cream:mark,shade,ear,pattern,cat,trait}=p;
      const fuzzy=ear==="tuft"||ear==="curl"||ear==="lynx";
      const short=trait==="short",legs=short?3:6,y=short?-14:-17;
      const tw=step===0?0:step===1?1:-1;
      // A lifted tail and alternating paws give the little stride its silhouette.
      if(trait==="bob")oval(11,-7,4,4,shade,ink);
      else{
        const tip=cat||ear==="sharp"||ear==="tuft"?-19:-12;
        const pts=[[8,-6],[12,-5],[15,-7],[16+tw,-11],[17+tw,tip+tw]];
        for(const [w,col] of [[cat?3:4,ink],[cat?2:3,shade]]){
          for(let j=0;j<pts.length-1;j++){
            const [a,b]=pts[j],[u,v]=pts[j+1];
            for(let t=0;t<=1;t+=.2)e(a+(u-a)*t,b+(v-b)*t,w,w,col);
          }
        }
        e(17+tw,tip+tw,cat?2:3,cat?fur:mark);
      }
      oval(2,-legs-1,short?12:10,6,fur,ink);
      if(["patch","spots","dark","calico","tabby"].includes(pattern))e(8,-legs-3,3,3,shade);
      for(let d of [-1,1]){
        oval(2+d*6+tw*d,-2-Math.max(0,d*tw),3,3,mark,ink);
        r(1+d*6+tw*d,-1-Math.max(0,d*tw),1,1,"#5a293541");
      }
      oval(0,-legs,5,4,mark,shade);
      box(-7,-legs-5,15,4,cat?red:jade,ink);oval(0,-legs-1,2,2,sun,ink);
      at(-2,y-Math.abs(tw),()=>{
        const ds=[-1,1],wide=ear==="wide",down=["drop","long","fold","tip","curl"].includes(ear);
        for(const d of ds){
          if(down){
            const v=ear==="long"?8:ear==="fold"?-4:1;
            oval(d*10,v-3,5,ear==="long"?10:6,shade,ink);
            if(ear==="long")r(d*12-1,1,2,8,"#ffffff36");
          }else{
            const tip=ear==="lynx"?-18:ear==="tall"||wide?-15:-12;
            if(ear==="round")oval(d*8,-8,5,5,fur,ink);
            else{
              const u=wide?15:11;
              pixelShape([[d*2,-6],[d*u,tip],[d*(u+1),-5],[d*9,0]],ink);
              pixelShape([[d*4,-6],[d*(u-1),tip+3],[d*u,-4],[d*8,-2]],pattern==="point"?shade:fur);
              pixelShape([[d*6,-5],[d*(u-2),tip+5],[d*(u-2),-3]],pink);
            }
          }
        }
        const puff=pattern==="puff"||ear==="curl";
        if(puff||fuzzy){
          for(let layer=0;layer<2;layer++)for(let j=0;j<12;j++){
            const a=j*Math.PI/6;
            e(Math.cos(a)*10,Math.sin(a)*8,(puff?5:4)-layer,(puff?5:4)-layer,layer?fur:ink);
          }
        }
        oval(0,0,12,10,fur,fuzzy?fur:ink);
        if(pattern==="point"||pattern==="dark")e(0,2,8,7,shade);
        if(pattern==="mask"||pattern==="patch"){
          for(let d of ds)e(d*6,-2,5,6,shade);
        }
        if(["mask","blaze","patch"].includes(pattern)){
          pixelShape([[-2,-9],[2,-9],[3,0],[8,6],[-8,6],[-3,0]],mark);
        }
        if(pattern==="calico"||pattern==="cap"){
          e(-6,-4,5,4,shade);e(6,-5,4,3,"#e89047");
        }
        if(pattern==="tabby"){
          for(const d of ds){
            r(d*4-1,-8,2,4,shade);r(d*9-1,-1,3,1,shade);r(d*9-1,2,3,1,shade);
          }
          r(-1,-9,3,6,shade);
        }
        if(pattern==="spots"){
          for(const [x,y] of [[6,-5],[0,-7],[-7,-5],[-9,2],[9,2]])e(x,y,2,2,shade);
        }
        if(pattern==="silk")for(const d of ds){
          r(d*9,-3,2,9,shade);r(d*7,-7,1,4,mark);
        }
        if(["beard","brow"].includes(pattern))for(const d of ds)r(d*5-2,-5,4,2,mark);
        if(ear==="fold"||ear==="tip")for(const d of ds)
          pixelShape([[d*4,-9],[d*12,-8],[d*10,-2]],shade);
        for(const d of ds){
          const eye=trait==="ice"||trait==="odd"&&d>0?"#58bcf6":trait==="amber"||trait==="odd"?"#ffb632":trait==="green"?"#5dc5a0":"#ae7650";
          if(blink)r(d*5-2,0,5,1,ink);
          else{
            e(d*5,0,2,3,"#211826");r(d*5-1,1,3,1,eye);r(d*5-1,-2,2,2,"#ffffff");
          }
          r(d*8-1,3,3,1,pink);
          if(cat){r(d*11-2,4,4,1,ink);r(d*12-2,6,4,1,ink);}
          e(2*d,5,pattern==="beard"?5:3,pattern==="beard"?4:2,mark);
        }
        r(-1,3,3,2,cat?"#cb6671":ink);r(0,5,1,1,ink);r(-2,6,2,1,ink);r(1,6,2,1,ink);
        if(!cat&&!blink){r(-1,6,3,3,ink);r(0,7,2,2,pink);}
      });
    }));
    return canvas;
  }
  function draw(id,x,y,t,walking=false,size=36,direction=1){
    const p=petBreeds.byId[id];if(!p)return;
    const step=walking?1+Math.floor(t/145)%2:0,blink=t%3460>3305;
    const key=id+":"+step+":"+blink;
    if(!pictures.has(key))pictures.set(key,make(p,step,blink));
    const w=Math.round(size*(p.trait==="tiny"?.86:p.trait==="big"?1.12:1)),h=Math.round(w*44/48);
    const bob=walking?step-1:Math.sin(t/510)>.73?1:0;
    at(x,y,()=>{
      if(direction>0)c.scale(-1,1);
      e(0,-1,Math.round(w*.31),Math.max(2,Math.round(w*.07)),"#542d3540");
      c.drawImage(pictures.get(key),-Math.round(w/2),-Math.round(h*40/44)-bob,w,h);
    });
  }
  function icon(canvas,id){
    paintPixelCanvas(canvas,()=>draw(id,canvas.width/2,canvas.height-3,800,false,Math.min(canvas.width,canvas.height*1.15)));
  }
  const paw=(x,y,colour)=>{
    e(x,y,6,4,colour);
    for(let d of [-1,1]){e(x+d*3,y-7,2,3,colour);e(x+d*8,y-4,2,3,colour);}
  };
  // Little labels match the bags on the two supply shelves.
  function product(sku){
    const item=petBreeds.supplies[sku],col=item.cat?"#ec7159":"#3b9989";
    const pixel=(x,y,w,h,k)=>box(x,y,w,h,k,ink);
    e(0,-1,15,2,"#78383326");
    if(item.action==="feed"){
      pixel(-13,-31,27,30,col);
      pixel(-14,-32,29,5,cream);pixel(-14,-5,29,5,cream);
      r(-11,-26,3,20,"#ffffff42");r(10,-27,3,22,"#4e1e242e");
      oval(0,-16,10,9,chalk,ink);at(0,-14,()=>paw(0,0,col),.76);
      for(let d of [-1,1])r(d*11,-26,1,20,cream);
    }else if(sku==="puree"){
      for(let d of [-1,0,1])at(d*8,d===0?-2:0,()=>{
        pixel(-4,-29,9,29,d===0?red:"#faab90");r(-3,-25,7,5,cream);
        r(-2,-16,5,8,cream);r(-1,-13,3,3,red);r(-3,-5,7,2,sun);
      });
    }else if(sku==="yam"){
      pixel(-13,-25,27,25,"#fbc264");pixel(-14,-30,29,6,jade);
      r(-11,-26,23,1,cream);pixel(-10,-22,21,18,chalk);
      for(let d of [-1,0,1])at(d*6,0,()=>{
        oval(0,-12+d,3,6,"#c46850",bark);r(-1,-16+d,2,7,sun);
      });
    }else if(sku==="wand"){
      for(let i=0;i<26;i++)r(-14+i*.67,-1-i,4,2,bark);
      for(let i=0;i<22;i++)r(-13+i*.67,-2-i,2,2,sun);
      r(4,-27,8,1,ink);r(11,-27,1,9,ink);
      oval(11,-20,3,3,sun,bark);
      oval(7,-12,4,6,red,ink);oval(15,-12,3,6,jade,ink);
      oval(11,-10,3,8,"#ef999d",ink);r(11,-14,1,9,cream);
    }else{
      oval(0,-14,14,14,"#b5d657",ink);
      for(let x=-10;x<=10;x++){
        const y=Math.round(Math.sin(x/5)*4);
        r(x,-19+y,1,2,chalk);r(x,-11+y,1,2,chalk);
      }
      r(-6,-23,5,2,"#f4ffa1");
    }
  }
  function supplyIcon(canvas,sku){
    paintPixelCanvas(canvas,()=>at(canvas.width/2,canvas.height-6,()=>product(sku),2));
  }
  function heart(x,y){
    pixelShape([[x-5,y],[x-3,y-2],[x,y],[x+3,y-2],[x+5,y],[x+5,y+2],[x,y+7],[x-5,y+2]],"#bb354e");
    r(x-3,y,3,3,"#ff7080");r(x,y+1,4,2,"#ff7080");r(x-1,y+3,3,2,"#ff7080");r(x-3,y,2,1,chalk);
  }
  function reaction(pet,t,age){
    const {breed,x,y,dir,care}=pet;
    const now=care&&age>=0&&age<4600,side=dir>0?1:-1;
    if(pet.crown)at(x,y-22-(care?.action==="play"&&now?Math.round(Math.abs(Math.sin(age/164))*5):0),()=>{
      r(-5,-3,11,5,ink);r(-4,-3,9,4,sun);
      for(const d of [-4,0,4])r(d-1,-5,3,3,sun);
      r(-1,-2,3,2,red);r(-4,0,8,1,cream);
    });
    if(!now){draw(breed,x,y,t,pet.walking,28,dir);return;}
    const eating=care.action==="feed"||care.action==="treat";
    const hit=Math.sin(age/164),pulse=Math.abs(hit);
    const hop=care.action==="play"?Math.round(pulse*5):0;
    const dx=care.action==="play"?Math.round(hit*3):0;
    const lean=eating&&age<3400?Math.round(pulse*3):0;
    draw(breed,x+dx,y-hop+lean,t,!!hop,28,dir);
    at(x,y,()=>{
      if(eating){
        at(side*10,0,()=>{
          if(care.action==="feed"){
            oval(0,-3,8,4,red,ink);oval(0,-5,8,3,cream,ink);
            for(let i=0;i<7-Math.min(7,Math.floor(age/500));i++)
              e(-5+i%4*3,-5-Math.floor(i/4)*2,1,1,i%2?oak:"#cd8b39");
            r(-5,-2,10,1,"#ffb971");
          }else if(age<3700){
            const h=-7-Math.round(pulse*4);
            if(care.sku==="puree"){
              box(-2,h,6,12,red,ink);r(-1,h+3,4,4,cream);r(0,h-2,2,2,"#ffae72");
            }else oval(0,h,4,3,sun,bark);
          }
        });
      }else if(care.action==="pet"){
        at(Math.round(hit*5),-20+Math.round(pulse*2),()=>{
          box(-4,-5,9,7,"#ffdfb1",ink);r(-5,-3,3,4,"#ffdfb1");
          for(let i=-3;i<=3;i+=2)r(i,1,1,2,oak);
          r(-3,-4,6,2,chalk);
        });
      }else if(care.sku==="ball"){
        const bx=side*(13+Math.sin(age/380)*7),by=-4-Math.abs(Math.sin(age/206))*11;
        oval(bx,by,5,5,"#afd84c",ink);r(bx-3,by-2,5,1,chalk);r(bx,by+1,3,1,chalk);
      }else if(care.sku==="wand"){
        const xx=side*(11+Math.round(hit*4));
        r(xx,-26,1,13,ink);r(Math.min(xx,side*21),-26,Math.abs(xx-side*21),2,oak);
        oval(xx-2,-12,2,4,red,ink);oval(xx+2,-11,2,5,pink,ink);
      }else{
        const bx=side*(14+Math.round(hit*4));
        box(bx-3,-13,7,7,"#ffdfb1",ink);r(bx-1,-15,3,5,"#ffdfb1");
      }
      const rise=(age/65)%16;
      if(care.action==="pet"||age>2600)heart(Math.round(6*Math.sin(age/330)),-23-rise);
      else if(care.action==="play")for(const s of [-1,1]){
        r(s*13,-24,1,5,sun);r(s*13-2,-22,5,1,sun);
      }
    });
  }
  function mat(x,y,w,h,k,edge){
    oval(x,y,w,h,k,bark);oval(x,y,w-5,h-3,k,edge);
    for(let i=-w+16;i<w-8;i+=12){
      const dy=(h-6)*Math.sqrt(1-(i/w)**2);
      for(let d of [-1,1])r(x+i,y+d*dy,5,1,edge);
    }
  }
  function bed(x,y,col){
    shadow(x,y+4,33,7);oval(x,y-4,34,13,col,ink);oval(x,y-5,28,9,cream,bark);
    oval(x,y,33,8,col,ink);e(x,y-3,27,5,cream);r(x-10,y+4,20,1,"#fff2cf6e");
  }
  function plant(x,y){
    shadow(x,y,14,4);
    for(const d of [-1,1])for(let n=0;n<3;n++){
      const xx=x+d*(2+n*6);
      r(xx,y-34+n*4,2,18,pine);
      oval(xx,y-39+n*6,6,11,n===1?"#83b746":"#51a36b",pine);
      r(xx,y-44+n*6,1,10,pine);
    }
    box(x-11,y-19,23,19,red,bark);box(x-13,y-22,27,6,"#fb9465",bark);r(x-8,y-13,4,11,"#ffad72");
  }
  function house(x,y,col){
    shadow(x,y,38,6);box(x-33,y-40,67,42,cream,bark);
    for(let a=-30;a<32;a+=8)r(x+a,y-39,1,38,"#d78a5e");
    for(let d=0;d<3;d++)pixelShape([[x-42+d*3,y-35-d],[x,y-65+d*2],[x+42-d*3,y-35-d]],[ink,col,cream][d]);
    for(let n=0;n<2;n++){
      const a=18-n*3,k=n?bark:col;
      e(x,y-17,a,a,k);r(x-a,y-17,a*2+1,17,k);
    }
    at(x,y-44,()=>paw(0,0,col),.65);
    r(x-30,y-3,60,4,oak);
  }
  function background(){
    r(-180,-120,1000,600,"#efd49e");
    for(let j=0;j<25;j++)for(let i=0;i<14;i++){
      const x=i*84-235+j%2*42,y=130+j*16;
      r(x,y,83,15,["#f9dda6","#fbd5a0","#f2c78d"][R(3)]);
      r(x,y,83,1,"#fff3c8");r(x+R(55),y+5+R(8),18,1,"#b3633519");
    }
    r(-180,-120,1000,255,"#f8edcf");
    for(let x=-180;x<820;x+=18)r(x,-120,8,250,"#ffe2c5");
    box(-183,101,1010,37,jade,pine);
    for(let x=-180;x<820;x+=8)r(x,103,1,32,pine);
    r(-180,100,1000,4,pine);r(-180,134,1000,4,bark);
    // Sunny street windows with scalloped striped shades.
    for(const x of [66,196,444,574]){
      box(x-54,18,109,98,oak,ink);box(x-51,21,103,91,"#99dbe2",cream);
      for(let a=-40;a<52;a+=20){
        e(x+a,98-R(12),10,12,"#83b662");e(x+a,101,10,10,"#3c906e");
      }
      for(let k=-1;k<=1;k++){r(x+25*k-1,20,3,92,cream);r(x-50,44+24*k,101,3,cream);}
      pixelShape([[x-46,34],[x-20,34],[x-46,62]],"#ffffff55");
      box(x-57,110,115,7,cream,bark);
      for(let k=0;k<9;k++){
        const xx=x-54+12*k,col=k%2?chalk:red;
        r(xx,16,12,22,col);e(xx+5,38,6,6,col);
      }
    }
    // Central adoption desk and hand-painted crest.
    for(let i=0;i<2;i++){
      const k=i?jade:pine;
      e(320,77,84-i*4,48-i*4,k);r(236+i*4,77,169-i*8,70,k);
    }
    r(244,84,152,2,"#95c199");
    for(let x of [253,387])paw(x,73,sun);
    sign(320,76,"Paw House",chalk,18,900,"Georgia,serif");
    sign(320,97,"P E T   S T O R E",cream,8);
    for(const x of [130,510]){
      r(x,-120,2,182,ink);oval(x,66,8,10,cream,oak);r(x-11,58,23,5,sun);r(x-7,54,15,4,oak);
    }
    for(const x of [62,578]){
      box(x-42,86,85,62,oak,bark);
      box(x-34,68,69,17,pine,bark);
      sign(x,80,"펫 용품",chalk,9);
      for(let j=0;j<2;j++){
        box(x-40,89+28*j,81,25,"#995639",ink);
        for(let k=0;k<5;k++){
          const v=x-37+k*15,h=13+R(8),y=112+28*j-h;
          if(j===0){
            const item=(x<300?["salmon","puree","wand"]:["chicken","yam","ball"])[k<2?0:k<4?1:2];
            at(v+6,112,()=>product(item),.5);continue;
          }
          box(v,y,13,h,[red,sun,jade,"#86adc7","#efa3a7"][(k+j)%5],bark);r(v+1,y+2,11,2,cream);
          e(v+6,y+8,3,3,chalk);r(v+5,y+7,3,3,bark);
        }
        r(x-41,113+j*28,82,4,"#ffbb6f");
      }
    }
    for(const x of [159,478]){
      box(x-45,79,91,25,x===159?"#f28d68":"#4f9e8e",ink);
      box(x-42,82,85,19,cream,bark);paw(x-29,94,x===159?"#d86843":jade);
      sign(x+9,96,x===159?"고양이":"강아지",ink,10);
    }
    // Cat tree, sisal posts and hanging toy.
    for(let [x,h] of [[130,43],[166,61],[199,34]]){
      box(x-5,175-h,10,h,"#ffda87",bark);
      for(let y=177-h;y<174;y+=4)r(x-4,y,8,1,"#c27945");
      box(x-18,169-h,37,8,"#d1744c",bark);r(x-17,170-h,35,3,"#ffd9a0");
    }
    box(107,169,112,10,oak,ink);r(108,170,110,3,"#f79767");r(181,115,1,22,bark);oval(181,139,4,4,red,bark);
    house(442,176,jade);house(523,176,red);
    mat(119,246,107,60,"#ec9872","#ffe9bd");mat(521,246,107,60,"#67b3a2","#ffeeb3");
    for(const x of [62,172,464,574])bed(x,221,x<300?red:pine);
    for(let x of [244,396])plant(x,183);
    // Counter, canvas badge and treat jar.
    shadow(320,183,67,10);box(259,144,123,41,"#e67347",bark);
    for(let x=262;x<380;x+=8)r(x,145,2,38,"#bd4e37");
    box(254,140,133,9,oak,ink);r(255,141,131,4,cream);box(276,151,88,27,cream,oak);
    paw(292,167,jade);sign(330,168,"입양 안내",pine,10);
    box(264,122,16,18,"#a9d6c0",ink);box(263,119,18,5,sun,bark);
    for(let i=0;i<6;i++)e(267+R(10),130+R(7),2,2,oak);
    box(352,124,24,16,pine,ink);r(355,127,18,8,"#afe6db");r(350,137,28,3,ink);
    for(let x of [246,392])for(let y of [212,256,300])at(x,y,()=>paw(0,0,"#bc804a5e"),.78);
    for(let x of [10,630])plant(x,301);
    for(let x of [83,546]){oval(x,282,7,7,red,bark);r(x-6,280,13,3,cream);r(x-3,277,3,2,chalk);}
    for(let x of [110,529]){box(x-32,302,65,12,pine,bark);sign(x,311,x<300?"CAT ROOM":"DOG RUN",cream,7);}
  }
  const residents=[["kshort",130,128],["ragdoll",199,135],["russian",62,222],["fold",172,222],
    ["american",135,275,44],["bombay",195,259,14],["corgi",442,178],["golden",523,178],
    ["bichon",464,222],["husky",574,222],["poodle",492,264,41],["shiba",565,285,28]];
  let spots=[];
  function animate(t){
    at(318,144,()=>blueBottle.person(4,t,Math.round(Math.sin(t/960)),"read"));
    r(298,141,41,5,cream);r(298,145,41,2,oak);
    spots=residents.map(([id,x,y,range],i)=>{
      const phase=t/1700+i*2.41;
      if(range){x+=Math.sin(phase)*range;y+=Math.sin(phase*2)*6;}
      draw(id,x,y,t+333*i,range&&Math.abs(Math.cos(phase))>.2,range?32:28,range?Math.cos(phase):i%2?1:-1);
      return {id,x,y};
    });
  }
  function hit(x,y){
    const spot=spots.find(s=>Math.abs(s.x-x)<19&&Math.abs(s.y-13-y)<16);
    if(spot)return spot.id;
    if(y>=66&&y<=150&&(Math.abs(x-62)<44||Math.abs(x-578)<44))return "supplies";
    if(x>251&&x<389&&y>48&&y<189)return "all";
    if((y>=58&&y<177||y>=300&&y<=316)&&(x<=220||x>=420))return x<300?"cat":"dog";
    return "";
  }
  return {background,animate,draw,hit,icon,supplyIcon,reaction};
})();
