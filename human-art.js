// A two-pixel construction grid keeps the portrait, mirror and animated sprite in sync.
const humanArt=(()=>{
  const ink='#2b1d28',snow='#fff9ea',frames=new Map();
  const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
  const tone=(k,t=.27)=>mix(k,'#301329',t), shine=(k,t=.33)=>mix(k,'#fff2ca',t);
  const sides=[-1,1],round=Math.round;
  // All limb joints share their end points. Draw the contour before the fill.
  function line(x,y,u,v,radius,k){
    const n=Math.max(Math.abs(u-x),Math.abs(v-y),1);
    for(let i=0;i<=n;i++)e(round(x+(u-x)*i/n),round(y+(v-y)*i/n),radius,radius,k);
  }
  function brush(points,k,radius=0){
    for(let i=1;i<points.length;i++)line(...points[i-1],...points[i],radius,k);
  }
  function region(points,fill,edge=ink){
    pixelShape(points,fill);
    if(edge)brush([...points,points[0]],edge);
  }
  function ring(x,y,rx,ry,k){
    e(x,y,rx,ry,ink);e(x,y,rx-2,ry-2,k);
  }
  function dims(h){
    const leg=14+Math.round(.9*h.height),body=15+Math.round(h.height*.5);
    const shoulder=10+round(h.muscle*.6-h.slim*.3);
    const waist=12-round(h.slim*.5), hip=waist+1;
    return {leg,body,shoulder,waist,hip,headY:-leg-body-16};
  }
  // Coordinates are relative to the face. The rear layer sits behind the shoulders.
  function cutBack(h,step){
    const {back:b}=palmHuman.cuts[h.style],k=h.hair,deep=tone(k,.42),lit=shine(k,.26);
    const sway=round(step*.7),length=4*h.length,tail=9+round(length*.9);
    const roll=(x,y,w,v)=>{ring(x,y,w,v,k);e(x,y+1,w-2,v-3,deep);e(x,y-2,w-3,v-4,k);r(x-3,y-v+3,5,2,lit);};
    function lock(d,x0,y0,n,width,mode){
      const point=i=>[round(d*(x0+Math.sin(i*.16)*2+i*.09)+sway*i/n),y0+i];
      for(const pass of [0,1]){
        for(let i=0;i<=n;i++){
          const [x,y]=point(i);
          const w=width+round(Math.sin(i*(mode==='bubble'?.63:.85))*(mode==='plain'?.8:1.7));
          e(x,y,Math.max(1,w-pass*2),3,pass?k:ink);
        }
      }
      for(let i=0;i<n-2;i+=mode==='bubble'?10:6){
        const [x,y]=point(i);
        if(mode==='bubble')box(x-4,y+1,9,3,'#fcc661');
        else if(mode==='braid'){
          brush([[x-4,y],[x,y+3],[x+4,y-1]],deep,1);
          brush([[x-3,y+2],[x-1,y+4]],lit);
        }else e(x-d*2,y,1,2,lit);
      }
      const [x,y]=point(n);
      if(mode!=='plain'){e(x,y+3,3,4,k);box(x-3,y-1,7,3,'#ef858e');}
    }
    if(['bun','fadebun','half'].includes(b))roll(b==='half'?9:0,-21,b==='fadebun'?7:10,9);
    if(b==='chignon')roll(-17,10,10,9);
    if(b==='high'||b==='side'||b==='low'){
      const d=b==='low'?-1:1, y=b==='high'?-18:b==='side'?-8:6;
      roll(d*17,y,9,8);lock(d,23,y+2,Math.min(45-y,tail+7),7,'plain');
    }
    if(b==='space'||b==='buns')for(const d of sides)roll(d*(b==='space'?19:16),b==='space'?-18:-14,b==='space'?9:11,10);
    if(['braid','braids','bubble','lowtwins','rows'].includes(b)){
      for(const d of sides){
        if(b==='braid'&&d<0)continue;
        const y=b==='bubble'?-6:6;
        lock(d,20,y,Math.min(38,tail),b==='rows'?4:6,b==='bubble'?'bubble':b==='lowtwins'?'plain':'braid');
        if(b==='rows')lock(d,14,8,Math.min(35,tail-2),4,'braid');
      }
    }
    if(['layer','wolf','wave','blunt','hime','coil','sleek','bob','half','asym','flip','space','mullet','curtain'].includes(b)){
      const end=Math.min(43,5+length),w=b==='mullet'?17:b==='bob'?22:21;
      const wide=b==='flip'||b==='wolf',delta=b==='asym'?9:0;
      for(const d of sides){
        const drop=end+(d<0?-delta:Math.min(delta,45-end));
        const x=w+(wide?4:0),tip=d*x+sway;
        region([[0,-12],[d*14,-16],[d*w,-4],[d*w+sway,drop-5],[tip,drop],[d*(x-4),drop-(wide?3:0)],
          [d*(x-7),drop+(wide?3:0)],[0,drop]],deep);
        brush([[d*17,-9],[d*(w-3),1],[d*(w-4)+sway,drop-5],[tip-d*3,drop-2]],k,2);
        if(wide)for(let i=4;i<drop;i+=7)region([[d*16,i-7],[d*25+sway,i+3],[d*18,i+2],[d*16,i+6]],k,deep);
        if(b==='wave'||b==='coil')for(let i=-5;i<drop;i+=8)roll(d*(20+round(Math.sin(i*.45)*2))+sway,i,6,7);
        if(b==='layer')for(let n=0;n<3;n++){
          const end=drop-n*6;
          brush([[d*(18+n),1],[d*(20+n),end-4],[d*(16+n),end]],k,2);
          brush([[d*(19+n),end-7],[d*(16+n),end-2]],lit);
        }
        if(b==='bob')e(d*16,drop-4,6,5,k);
        if(b==='hime')box(d*17-3,-4,7,23,k,deep);
      }
    }
    if(b==='puff'||b==='coil'||b==='mop'){
      for(let i=0;i<18;i++){
        const angle=i*Math.PI/9,x=round(20*Math.cos(angle)),y=round(17*Math.sin(angle))-4;
        if(y>7&&Math.abs(x)<13)continue;
        const w=b==='mop'?5:b==='coil'?7:9+round(h.length*.33);
        roll(x,y,w,w);
      }
    }
    const close=['buzz','fade','fadebun','taper','pixie','back','crop'].includes(b);
    const radius=b==='buzz'?18:close?20:b==='round'?23:22;
    ring(0,-4,radius,b==='buzz'?16:close?18:20,k);
    if(['fade','fadebun','taper','buzz'].includes(b))for(const d of sides){
      for(let j=0;j<9;j++)r(d*18-1,-9+j,3,1,mix(k,h.skin,.12+j*.06));
    }
  }
  function temple(h){
    const b=palmHuman.cuts[h.style].back;
    if(['fade','buzz','taper','fadebun','crop','pixie','back'].includes(b))return -4+round(h.length*.7);
    if(['round','mop','bun','chignon','high','low','buns','side','rows','mullet'].includes(b))return 1+h.length;
    if(b==='hime')return 17;
    if(b==='asym')return 5;
    return Math.min(29,3+round(h.length*2.8));
  }
  function finishHair(h){
    const {front:f,back:b}=palmHuman.cuts[h.style];
    const k=h.hair,low=tone(k,.44),mid=shine(k,.18),lit=shine(k,.42);
    const tuft=(points,fill=k)=>{brush(points,ink,1);pixelShape(points,fill);};
    if(b==='pixie'){
      for(const d of sides)region([[d*14,-12],[d*22,-8],[d*18,-5],[d*23,-1],[d*16,-2]],k,low);
      region([[-17,-9],[-20,-17],[-12,-15],[-11,-24],[0,-22],[3,-26],[9,-19]],k,low);
    }
    if(f==='split'||f==='fan'||f==='part'||f==='comma'||f==='sweep'){
      const part=f==='part'?9:f==='sweep'?12:f==='comma'?5:0;
      for(const d of sides){
        const tx=d*(f==='fan'?23:19);
        tuft([[part,-18],[part+d*4,-23],[d*14,-20],[tx,-12],[d*16,-8],[d*10,-11],[part,-16]]);
        brush([[part,-17],[part+d*4,-19],[d*12,-16],[d*16,-13]],mid,1);
      }
      if(f==='comma')brush([[6,-17],[1,-14],[-3,-10],[-2,-7],[2,-6]],k,2);
      if(f==='sweep'||f==='part')brush([[part,-17],[0,-12],[-10,-9],[-18,-11]],low);
    }
    if(['spike','twist','feather','crew','ivy'].includes(f)){
      const size=f==='spike'?8:f==='crew'?3:5;
      for(let i=0;i<7;i++){
        const x=i*5-15, y=-18+round(Math.abs(x)*.29),dx=f==='ivy'?7:i%2?4:-2;
        const tip=y-size-(i%3);
        tuft([[x-5,y],[x+dx,tip],[x+5,y],[x+3,y+4],[x-3,y+4]]);
        r(x-2,y,4,1,i%2?mid:low);
      }
      if(f==='feather'||f==='twist')for(const d of sides)
        for(let j=0;j<3;j++)region([[d*14,j*5-14],[d*23,j*5-6],[d*16,j*5-8]],k,low);
    }
    if(f==='cloud'||f==='twist'){
      for(let i=-3;i<=3;i++){
        const x=i*5,y=-19+round(i*i*.65),sz=f==='cloud'?7:5;
        ring(x,y,sz,sz,k);brush([[x-2,y],[x-2,y-2],[x+1,y-3],[x+2,y-2]],mid);
      }
    }
    if(f==='slick'&&b==='back'){
      tuft([[-19,-10],[-20,-18],[-13,-23],[0,-25],[13,-23],[20,-18],[19,-10],[1,-15]]);
      for(const d of sides){
        for(let j=3;j<16;j+=5)brush([[d*j,-11],[d*(j+2),-16],[d*j,-21]],mid,1);
        brush([[d*18,-10],[d*21,-3],[d*20,4]],low,1);
      }
    }else if(f==='slick'||f==='quiff'||f==='hawk'){
      const peak=f==='hawk'?-31:f==='quiff'?-28:-24;
      if(f==='hawk')tuft([[-10,-14],[-9,-23],[-4,-20],[1,peak],[4,-25],[9,-26],[10,-13]]);
      else tuft([[-19,-10],[-17,-21],[-9,peak],[8,peak-1],[12,-25],[19,-25],[15,-20],[18,-11],[4,-15],[-9,-14]]);
      for(let x=-9;x<=9;x+=5)brush([[x,-13],[x-1,-17],[x+3,peak+4]],mid,1);
      if(f==='quiff'){
        e(-9,-20,10,7,low);e(-9,-21,8,5,k);
        brush([[-14,-21],[-9,-24],[-4,-23],[1,-25],[8,-25]],lit,1);
      }
    }
    if(h.fringe===palmHuman.cuts[h.style].fringe&&(f==='micro'||f==='flat'||f==='airy')){
      for(let j=-13;j<=12;j+=5){
        const y=f==='micro'?-9:f==='flat'?-6:-7+(j%2);
        brush([[j,-13],[j+2,y]],k,f==='airy'?0:2);
        r(j,-14,3,1,mid);
      }
      if(f==='micro')r(-12,-9,25,1,low);
    }
    if(f==='rows')for(let j=-15;j<=15;j+=5){
      for(let n=0;n<5;n++){
        const x=j+round((j/12)*(n-3)),y=-19+n*3;
        e(x,y,2,2,low);r(x-1,y-1,2,2,mid);
      }
    }
    if(f==='buzz'){
      for(let y=-18;y<=-9;y+=2)for(let x=-12;x<=12;x+=3)
        if(x*x+(y+5)**2<234)r(x+y%3,y,1,1,low);
    }
    if(f==='band')brush([[-18,-5],[-16,-14],[-9,-19],[8,-19],[16,-15],[18,-6]],h.style<40?'#a33244':'#efe7d2',2);
    if(f==='ribbon')for(const d of (b==='high'?[1]:sides)){
      for(const j of sides)region([[d*18,-13],[d*18+j*6,-17],[d*18+j*5,-9]],'#eb5f7b');
      e(18*d,-13,2,2,'#ffcb92');
    }
    if(f==='flower'||f==='star'){
      for(const [x,y] of [[19,-8],[13,-9],[16,-12],[16,-5]])e(x,y,3,3,f==='flower'?'#ffe1ca':'#fff39b');
      e(16,-8,2,2,'#e09245');
    }
    // Perm treatments change the contour, highlights and ends on any base cut.
    if(h.perm)for(const d of sides){
      const end=Math.max(1,Math.min(36,temple(h)+4));
      if(h.perm===1){
        const x=d*18;
        brush([[x,-9],[d*20,end-3],[d*18,end],[d*14,end+1]],low,3);
        brush([[x,-9],[d*20,end-3],[d*18,end],[d*14,end+1]],k,2);
        brush([[d*20,end-3],[d*18,end]],mid);
        brush([[d*3,-14],[d*9,-11],[d*14,-13]],mid,1);
      }else{
        const tight=h.perm===3;
        if(!tight){
          const strand=[];
          for(let y=-13;y<=end;y++)strand.push([d*(18+round(2.6*Math.sin((y+12)*.34))),y]);
          brush(strand,low,4);brush(strand,k,3);
          brush(strand.map(([x,y])=>[x+d,y]),mid);
        }else for(let y=-12,i=0;y<end;y+=5,i++){
          const x=d*(i%2?18:21);
          e(x,y,5,4,low);e(x,y-1,4,3,k);
          brush([[x-2,y-2],[x+1,y-3],[x+2,y-2]],mid);
        }
        for(let i=0;i<(tight?5:3);i++){
          const x=d*i*(tight?4:6),y=-18+round(Math.abs(x)*.33);
          if(tight){e(x,y,5,5,low);e(x,y-1,4,4,k);}
          brush([[x-3,y+1],[x-2,y-1],[x+1,y-2],[x+2,y-1]],mid,1);
        }
      }
    }
  }
  function backHair(h,step){
    if(h.style>=6)return cutBack(h,step);
    const k=h.hair,deep=tone(k,.44),light=shine(k,.22);
    const len=round(h.length*4.2),end=-2+len,sway=round(step*.65);
    if(h.style===4||h.style===5){
      for(const d of sides){
        const buns=h.style===5;
        if(buns){
          ring(17*d,-15,9,9,k);e(17*d,-13,6,5,deep);
          e(16*d,-17,5,4,k);r(16*d-3,-20,5,2,light);
          box(13*d-4,-13,8,4,'#efb65c',ink);
        }else{
          const tail=12+round(len*.91);
          region([[d*13,-13],[d*21,-12],[d*26,-4],[d*25,9],[d*26+sway,tail-3],
            [d*28+sway,tail],[d*21+sway,tail-1],[d*16+sway,tail-6],[d*17,1]],k);
          brush([[d*22,-8],[d*24,-2],[d*23,6],[d*24+sway,tail-5]],light,1);
          e(d*19,-7,4,4,ink);e(d*19,-7,3,3,'#f88d91');
        }
      }
    }
    if(h.style===2){
      for(const layer of [0,1])for(const d of sides){
        for(let i=-10;i<end+6;i+=6){
          const x=d*(15+round(1.6*Math.sin(i*.4)))+sway;
          e(x,i,8-layer*2,8-layer*2,layer?k:ink);
          if(layer){e(x-1,i+2,5,5,deep);e(x,i,5,4,k);r(x-3,i-3,4,1,light);}
        }
      }
    }
    const bottom=h.style===4?5:h.style===5?round(len*.56):h.style===3?3+h.length:end;
    const W=h.style===3?17:20;
    if(bottom>0){
      region([[-W,-3],[W,-3],[W+sway,bottom-4],[W-4+sway,bottom+2],[7,bottom+4],[-13,bottom+3],[-W-1+sway,bottom-1]],deep);
      for(const d of sides){
        brush([[d*(W-2),0],[d*(W-2)+sway,bottom-4],[d*(W-6)+sway,bottom]],k,1);
        if(h.style===1)for(let i=5;i<=bottom;i+=9){e(d*17+sway,i,5,6,k);r(d*17+sway-2,i-3,4,2,light);}
      }
    }
    ring(0,-4,h.style===3?20:22,19,k);
  }
  // The fringe follows its own hairline, independent of the back silhouette.
  // Tufts may drop between the eyes, but keep the lashes and pupils unobstructed.
  function bangs(h){
    const k=h.hair,deep=tone(k,.41),gloss=shine(k,.23),light=shine(k,.42);
    const n=h.fringe;
    const edge=points=>{
      const contour=points.map(([x,y])=>[x,Math.abs(x)>3&&Math.abs(x)<14?Math.min(y,h.eye>7?-6:-5):y]);
      pixelShape([[-16,-14],[16,-14],...contour.slice().reverse()],k);
      brush(contour,deep);
    };
    const lock=(points,w=1)=>{
      brush(points,deep,w);
      brush(points.map(([x,y])=>[x,y-1]),k,w);
    };
    const mirror=(fn)=>{for(const d of sides)fn(points=>points.map(([x,y])=>[d*x,y]),d);};
    const swoop=[[-17,-3],[-14,-4],[-8,-6],[-4,-9],[-5,-6],[1,-8],[7,-13],[11,-8],[15,-6],[17,-1]];
    const open=[[-17,-2],[-14,-8],[-9,-11],[-3,-12],[4,-12],[11,-10],[14,-8],[17,-2]];
    const curtain=[[-18,1],[-16,-2],[-10,-5],[-6,-9],[-7,-7],[-3,-9],[0,-13],[4,-8],[9,-6],[8,-8],[13,-5],[17,0]];
    const part=[[-17,-3],[-12,-6],[-8,-9],[-7,-7],[-4,-10],[1,-12],[4,-9],[6,-7],[10,-9],[17,-3]];
    if(n===0||n===10||n===13||n===15||n===18){
      edge(open);
      mirror((flip,d)=>{
        brush(flip([[6,-15],[10,-14],[14,-11],[16,-8]]),gloss);
        if(n===10){
          lock(flip([[12,-12],[15,-8],[14,-3],[16,1],[15,6]]),0);
          lock(flip([[9,-13],[11,-11],[13,-10]]),0);
          r(d*15,0,1,2,light);
        }
      });
      if(n===10)lock([[-4,-14],[-5,-11],[-4,-10],[-1,-9]],0);
      if(n===13){
        edge([[-17,-5],[-10,-9],[-3,-10],[6,-13],[11,-10],[17,-3]]);
        for(let i=0;i<3;i++)brush([[7,-17+i],[1,-14+i],[-7,-12+i],[-13,-10+i]],i===1?gloss:k);
        brush([[8,-17],[7,-13]],deep);
        r(8,-14,1,2,shine(h.skin));
      }
      if(n===15){
        lock([[-12,-14],[-8,-14],[-3,-11],[-1,-7],[-2,-4],[-4,-4]],2);
        brush([[-10,-15],[-6,-14],[-3,-11]],gloss,1);
        brush([[-2,-8],[-3,-6],[-5,-5]],k);
        lock([[4,-14],[7,-10],[13,-8]],1);
      }
      if(n===18)for(const [x,y,l] of [[-12,-5,-2],[-7,-8,2],[-2,-2,1],[3,-7,-2],[9,-6,3],[14,-4,1]]){
        lock([[x,-14],[x-l,-10],[x+l,y]],0);r(x-l,-11,1,2,light);
      }
    }else if(n===1||n===16||n===19){
      const flip=pts=>n===16?pts.map(([x,y])=>[-x,y]).reverse():pts;
      edge(flip(swoop));
      lock(flip([[-14,-6],[-9,-7],[-3,-9],[4,-14]]),1);
      brush(flip([[-12,-10],[-7,-11],[-3,-13]]),gloss,1);
      if(n===16){
        lock([[-9,-13],[-4,-9],[2,-6],[9,-6],[14,-4]],1);
        brush([[-10,-13],[-3,-10],[3,-8]],gloss);
      }
      if(n===19)for(let i=0;i<2;i++){
        const y=-11+i*4;
        brush([[10,y],[16,y-2]],deep,2);brush([[10,y],[16,y-2]],i?'#f18c9b':'#ffda75',1);
        r(11,y-1,2,1,snow);
      }
    }else if(n===2||n===7||n===8||n===9){
      if(n===2)edge([[-17,-1],[-15,-5],[-10,-6],[-9,-9],[-9,-6],[0,-6],[1,-9],[2,-6],[13,-6],[16,-4],[17,-1]]);
      if(n===7)edge([[-18,2],[-15,0],[-13,-6],[-9,-7],[-7,-10],[-7,-7],[-3,-6],[-1,-4],[1,-7],[3,-9],[3,-6],[10,-6],[11,-9],[13,-6],[17,1]]);
      if(n===8)edge([[-17,-4],[-13,-9],[-10,-10],[-7,-10],[-6,-12],[-5,-10],[6,-10],[7,-12],[8,-10],[13,-10],[17,-4]]);
      if(n===9)edge([[-17,-4],[-12,-7],[-13,-10],[-8,-8],[-5,-11],[-4,-8],[-1,-6],[1,-10],[5,-7],[8,-8],[9,-11],[13,-8],[17,-5]]);
      for(let i=-12;i<13;i+=5){
        const end=n===8?-12:-9;
        brush([[i,-14],[i-1,-12],[i-1,end]],i%2?gloss:deep);
      }
      if(n===7)mirror((flip)=>lock(flip([[13,-10],[16,-4],[16,4],[14,6]]),1));
    }else if(n===3||n===6){
      edge([[-17,0],[-15,-4],[-10,-9],[-5,-11],[0,-11],[7,-11],[12,-9],[17,-2]]);
      mirror((flip,d)=>{
        if(n===3){
          lock(flip([[10,-13],[10,-10],[12,-6]]),1);
          lock(flip([[6,-13],[5,-10],[6,-7]]),0);
          lock(flip([[1,-13],[1,-10],[d===1?2:0,d===1?-6:-4]]),0);
        }else{
          for(const i of [0,4,9])lock(flip([[i,-14],[i+2,-10],[i+6,-7],[i+8,-7]]),1);
          brush(flip([[4,-13],[7,-10],[10,-9]]),gloss);
        }
      });
    }else if(n===4||n===17){
      edge(part);
      if(n===4){
        for(let x=-12;x<=12;x+=6){
          const y=x%4?-10:-9;
          e(x,y,4,4,deep);e(x-1,y-1,4,4,k);
          brush([[x-3,y-1],[x-2,y-3],[x+1,y-3]],gloss);
          r(x,y,2,1,deep);
        }
      }else{
        lock([[-16,-9],[-10,-12],[-5,-12],[2,-6],[6,-6],[12,-11],[16,-11]],2);
        brush([[-15,-10],[-10,-13],[-6,-13],[-2,-10],[3,-8],[7,-9]],gloss);
        lock([[8,-10],[12,-9],[16,-4]],1);
      }
    }else{
      edge(n===14?part:curtain);
      mirror((flip,d)=>{
        if(n===5){
          lock(flip([[2,-14],[5,-10],[10,-7],[15,-6],[18,-7]]),1);
          brush(flip([[4,-15],[8,-11],[15,-9]]),gloss,1);
          lock(flip([[14,-8],[16,-3],[17,4],[15,9]]),1);
        }else if(n===11){
          lock(flip([[13,-11],[10,-13],[7,-13],[4,-11],[1,-5],[0,-4]]),2);
          brush(flip([[11,-13],[8,-14],[6,-13],[3,-10]]),gloss);
        }else if(n===12){
          lock(flip([[3,-14],[6,-10],[11,-7],[14,-3],[15,2]]),2);
          lock(flip([[3,-12],[d===1?1:3,-7],[2,-5]]),1);
          brush(flip([[6,-14],[11,-10],[14,-8]]),gloss,1);
        }else{
          lock(flip([[7,-14],[4,-11],[d===1?4:3,-8],[d===1?7:2,-6]]),1);
          brush(flip([[9,-14],[7,-11]]),gloss,1);
        }
      });
    }
  }
  function face(h,sleep,cap){
    const k=h.hair,mid=shine(k,.16),lit=shine(k,.34),low=tone(k,.43);
    const skin=h.skin,shade=mix(skin,'#861e33',.24),glow=shine(skin,.14),iris=h.iris;
    for(const d of sides){
      ring(d*17,4,4,5,skin);e(d*18,5,1,2,shade);
    }
    // Soft chin, temples and a narrow shadow just under the fringe.
    const contour=[[-17,-8],[-12,-14],[11,-14],[17,-8],[17,5],[15,10],[10,14],[5,16],[-5,16],[-11,14],[-16,9],[-17,6]];
    region(contour,shade);brush([...contour,contour[0]],ink,1);
    pixelShape([[-16,-8],[14,-10],[16,4],[14,9],[10,12],[5,14],[-5,14],[-11,12],[-15,8],[-16,5]],skin);
    if(h.blush)for(const d of sides){
      e(d*11,7,4,2,mix(skin,'#e34060',h.blush*.067));
      if(h.blush>5)r(d*11-2,6,3,1,shine(skin));
    }
    if(h.freckles)for(const d of sides)for(const [x,y] of [[5,6],[9,7],[12,6],[7,8],[3,5]])r(d*x,y,1,1,tone(skin,.5));
    const rx=2+round(.24*h.eye),ry=2+round(h.eye*.33);
    for(const d of sides){
      const x=d*8,y=2,outer=x+d*rx,inner=x-d*rx;
      if(sleep||h.shape===3){
        const dir=sleep?1:-1;
        brush([[inner,y],[x-d,y+dir*2],[x+d,y+dir*2],[outer,y]],ink,1);
      }else{
        const shift=h.shape===1?-2:h.shape===2?2:0;
        const height=h.shape===0?ry:Math.max(2,ry-1);
        const u=y-height;
        e(x,y,rx+1,height+1,ink);e(x,y+1,rx,height,snow);
        e(x,y,rx-1,height,tone(iris,.42));
        e(x,y+1,rx-1,Math.max(1,height-1),iris);
        e(x,y-1,Math.max(1,rx-2),Math.max(1,height-2),ink);
        r(x-1,y+height-1,3,1,shine(iris,.4));
        brush([[inner,u+1],[x-d,u],[outer,u+shift],[outer+d,u+shift-1]],ink,1);
        r(x-1,y-height+1,rx>=3?2:1,2,'#ffffff');
        if(h.eye>=5)r(x+1,y+1,1,1,snow);
      }
      const by=-ry-3;
      const up=[0,-2,2,0][h.brows];
      brush([[x-d*3,by],[x+d,by-1],[x+d*3,by+up]],mix(k,ink,.48),h.brows===3?1:0);
    }
    if(h.nose===1){r(-1,5,3,1,shade);r(0,4,1,1,glow);}
    if(h.nose===2){brush([[0,2],[-1,5],[1,6]],tone(skin,.34));r(0,4,1,1,shine(skin));}
    if(h.nose===3){e(0,5,2,1,shade);r(-1,4,2,1,glow);r(-2,6,1,1,tone(skin,.4));r(2,6,1,1,tone(skin,.4));}
    const lip=mix('#8e263d',ink,.5);
    if(sleep)r(-2,10,5,1,lip);
    else if(h.mouth===0)brush([[-3,9],[-2,10],[2,10],[3,9]],lip);
    else if(h.mouth===1){e(0,10,4,2,lip);r(-3,9,7,1,snow);r(-1,11,3,1,'#ff99a0');}
    else if(h.mouth===2){r(-2,10,5,1,lip);r(-1,11,3,1,shade);}
    else if(h.mouth===3){e(0,10,2,2,lip);r(-1,11,2,1,'#f38c8a');}
    else if(h.mouth===4)brush([[-4,9],[-2,11],[0,9],[2,11],[4,9]],lip);
    else{e(0,10,4,1,'#c25462');r(-2,9,5,1,'#eb7b82');r(-3,10,7,1,lip);}
    // Side locks stay behind the eyes for every fringe.
    for(const d of sides){
      const tip=h.style>=6?temple(h):h.style===3?-2+h.length:h.style===4?4:Math.min(26,4+round(h.length*2.4));
      region([[d*13,-13],[d*20,-11],[d*19,1],[d*18,tip],[d*16,tip-3],[d*15,-6]],k,low);
      brush([[d*17,-9],[d*18,-4],[d*17,Math.max(0,tip-5)]],mid);
    }
    e(0,-16,13,4,k);
    if(h.style===3){
      // A swept crown, with a shorter outline above each ear.
      const tuft=[[-19,-11],[-20,-16],[-14,-16],[-11,-22],[-8,-20],[-1,-25],[0,-22],[10,-24],[8,-21],[16,-19],[19,-11]];
      brush(tuft,ink,1);
      pixelShape([...tuft,[12,-12],[2,-13],[-12,-12]],k);
      brush([[-8,-18],[-4,-20],[2,-20]],mid);
    }
    brush([[-16,-11],[-12,-15],[-7,-17],[-3,-17]],mid,1);
    r(-14,-14,4,2,lit);r(-8,-16,3,2,lit);r(10,-13,4,1,mid);
    if(h.style>=6||h.perm)finishHair(h);
    bangs(h);
    if(h.glasses){
      const frame=h.glasses===3?'#a35b22':'#251e2a';
      for(const d of sides){
        const cx=d*8;
        if(h.glasses===2){
          brush([[cx-7,-5],[cx+7,-5],[cx+7,6],[cx+5,8],[cx-5,8],[cx-7,6],[cx-7,-5]],frame);
          r(cx-7,-6,15,2,frame);
        }else{
          const circle=[[cx-7,-1],[cx-4,-5],[cx+4,-5],[cx+7,-1],[cx+7,4],[cx+4,8],[cx-4,8],[cx-7,4],[cx-7,-1]];
          brush(circle,frame);
        }
        r(cx-4,-4,3,1,snow);r(d>0?15:-18,0,4,2,frame);
      }
      r(-2,0,5,2,frame);
    }
    if(cap)at(0,-6,()=>aloCap(aloColors[cap]),2);
  }
  function paint(h,look,step,sleep,sitting,mode,phase){
    const {leg,body,waist,hip,shoulder}=dims(h);
    const a=round(phase*10)/10, squat=mode==='lower',pull=mode==='pullup',lift=mode==='upper';
    const skin=h.skin,shade=tone(skin,.25),arm=3+round(h.muscle/4);
    const dress=look.slipDress||look.bowDress,coat=look.trench||look.shortCoat;
    const cloth=coat||look.hoodie||dress||look.tube||look.top;
    const top=cloth?aritziaColors[cloth].main:h.shirt;
    const trouser=look.pants||look.leggings||look.skirt;
    const bottom=trouser?aloColors[trouser].main:'#435477';
    const hem=look.trench?12:look.bowDress||look.skirt?7:look.slipDress?11:0;
    const foot=sitting?leg-6:pull?-10-round(a*38):0;
    const belt=foot-leg+(squat?round(leg*.68*a):0);
    const neck=belt-body,faceY=neck-16;
    const coatLong=!!(coat||look.hoodie),bare=!!(dress||look.tube||look.top)&&!coatLong;
    at(0,faceY,()=>backHair(h,step));
    for(const d of sides){
      const kneeX=d*(5+(squat?round(a*7):0)),kneeY=round((belt+foot)*.5);
      const shoeX=d*(6+(squat?4:0));
      const shoeY=foot+(step?d*step*2:0);
      const thick=Math.max(3,round(hip/2)+(look.pants?1:look.leggings?-1:0));
      if(!sitting){
        const legPoints=[[d*5,belt-1],[kneeX,kneeY],[shoeX,shoeY-5]];
        const pants=look.skirt||dress?skin:bottom;
        brush(legPoints,ink,thick+1);brush(legPoints,pants,thick-1);
        brush(legPoints.map(([x,y])=>[x-d*(thick-2),y]),tone(pants));
        if(!dress&&!look.skirt)r(kneeX+d*(thick-2),kneeY-1,1,4,shine(bottom,.24));
        const sx=shoeX-5+(d<0?-1:0);
        box(sx,shoeY-6,12,7,snow,ink);r(sx+1,shoeY-2,10,1,'#c8bdaf');r(sx+3,shoeY-5,5,2,top);
      }else{
        ring(d*6,-4,6,4,bottom);r(d*6-4,-4,8,2,shine(bottom,.2));
      }
    }
    for(const d of sides){
      if(mode==='stylist'&&d<0)continue;
      const shoulderX=d*(shoulder-1),y=neck+5;
      let ex=d*(shoulder+3),ey=neck+12,hx=d*(waist+5),hy=belt+1+d*step;
      if(pull){hx=d*24;hy=-88;ex=d*(23+round(a*13));ey=round((y+hy)*.5+14*a);}
      if(lift){hx=d*(23+round(5*a));hy=belt-round(36*a);ex=d*(27-round(2*a));ey=belt+1-round(21*a);}
      if(squat||sitting){hx=d*5;hy=neck+13;ex=d*(shoulder+5);ey=neck+14;}
      const joints=[[shoulderX,y],[ex,ey],[hx,hy]];
      brush(joints,ink,arm+1);brush(joints,coatLong?top:skin,arm-1);
      if(!bare){
        line(shoulderX,y,round((shoulderX+ex)/2),round((y+ey)/2),arm+1,ink);
        line(shoulderX,y,round((shoulderX+ex)/2),round((y+ey)/2),arm,top);
        if(coatLong)line(ex,ey,hx,hy,arm-1,top);
      }
      if(h.muscle>5&&!coatLong)e(ex-d,ey,arm-2,arm-1,shade);
      if(lift)at(hx,hy-3,()=>dumbbell(0,0),.9);
      ring(hx,hy,4,4,skin);r(hx-2,hy-2,3,1,shine(skin));
      if(d<0&&look.tote&&!mode&&!sitting)at(hx-9,hy+10,()=>aloTote(true),1.6);
    }
    const w=waist+(coatLong?1:0),s=shoulder;
    const edge=look.hoodie||coat?belt+3:belt;
    const col=look.tube?neck+7:neck;
    box(-4,neck-7,9,14,shade,ink);
    if(look.tube||look.top||dress)region([[-s,neck+3],[-4,neck-1],[4,neck-1],[s,neck+3],[w,belt],[-w,belt]],skin);
    const low=look.tube||look.top?edge-3:edge;
    region([[-s,col+4],[-4,col],[4,col],[s,col+4],[w,low],[-w,low]],top);
    brush([[s-2,col+5],[w-2,low-2],[-w+2,low-2]],tone(top,.24),1);
    brush([[-s+2,col+5],[-w+2,low-4]],shine(top,.32));
    if(!look.tube){
      region([[-6,neck+1],[0,neck+6],[6,neck+1]],shade,low===belt?ink:top);
    }
    if(hem){
      const fill=coat||dress?top:bottom,spread=w+(look.slipDress?2:6);
      region([[-w,belt-2],[w,belt-2],[spread,belt+hem],[-spread,belt+hem]],fill);
      for(const d of sides)brush([[d*(w-4),belt],[d*(spread-5),belt+hem-1]],tone(fill),1);
      if(look.skirt)for(let j=-5;j<6;j+=5)r(j,belt+1,1,5,tone(fill));
      r(-spread+2,belt+hem-2,spread*2-3,1,shine(fill));
    }
    if(coat){
      for(const d of sides){
        region([[d*9,neck+1],[d*3,neck+3],[0,neck+12],[d*9,neck+7]],shine(top,.35),tone(top));
        if(look.shortCoat)e(d*6,neck+5,5,3,'#fff1d8');
      }
      r(0,neck+10,1,body-8+hem,tone(top));
      for(let y=neck+11;y<belt+hem;y+=5)r(2,y,2,2,snow);
    }else if(look.hoodie){
      for(const d of sides)r(d*4,neck+4,1,5,snow);
      at(0,neck+9,()=>hoodieLogo(0,aritziaColors[look.hoodie]),.72);
    }else if(look.bowDress)at(0,belt-2,()=>fabricBow(0,0,aritziaColors[look.bowDress]));
    else if(!cloth){
      // Tiny stitched campus initial and ribbed hem.
      const logo=round(-s*.46);
      for(const [j,row] of ['111','100','111','001','111'].entries())
        for(let i=0;i<3;i++)if(row[i]==='1')r(logo+i,neck+7+j,1,1,snow);
      r(-w+2,belt-3,w*2-3,1,shine(top,.3));
    }else if(look.top||look.tube)r(w-5,belt-7,3,1,snow);
    at(0,faceY,()=>face(h,sleep,look.cap));
    if(squat)for(const d of sides)ring(d*4,neck+11,4,4,skin);
  }
  function frame(data,outfit={},step=0,sleep=false,sitting=false,mode='',phase=0){
    const h=palmHuman.normalize(data),look=outfit||{};
    const key=JSON.stringify([h,look,round(step),sleep,sitting,mode,round(phase*10)]);
    if(frames.has(key))return frames.get(key);
    const cv=document.createElement('canvas');cv.width=100;cv.height=mode==='pullup'?152:100;
    paintPixelCanvas(cv,()=>at(50,cv.height-6,()=>paint(h,look,round(step),sleep,sitting,mode,phase)));
    if(frames.size>=128)frames.delete(frames.keys().next().value);
    frames.set(key,cv);
    return cv;
  }
  function draw(data,outfit,step=0,sleep=false,seated=false,mode='',phase=0){
    const cv=frame(data,outfit,step,sleep,seated,mode,phase);
    c.save();c.imageSmoothingEnabled=false;c.drawImage(cv,-25,3-cv.height/2,50,cv.height/2);c.restore();
  }
  function icon(ctx,data,outfit){
    const cv=frame(data,outfit);
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(cv,1,0,98,98,0,0,36,36);
  }
  return {frame,draw,icon,dims,skin:h=>h?.skin||palmHuman.defaults.skin};
})();
