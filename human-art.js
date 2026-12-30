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
  function backHair(h,step){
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
      const tip=h.style===3?-2+h.length:h.style===4?4:Math.min(26,4+round(h.length*2.4));
      region([[d*13,-13],[d*20,-11],[d*19,1],[d*18,tip],[d*16,tip-3],[d*15,-6]],k,low);
      brush([[d*17,-9],[d*18,-4],[d*17,Math.max(0,tip-5)]],mid);
    }
    if(h.fringe===0){
      for(const d of sides)region([[0,-17],[d*14,-17],[d*19,-10],[d*18,-2],[d*11,-9],[d*5,-11]],k,low);
    }else if(h.fringe===1){
      region([[-18,-11],[-9,-18],[10,-17],[14,-12],[8,-9],[-1,-5],[2,-10],[-7,-6],[-13,-5],[-17,0]],k,low);
      region([[6,-17],[15,-14],[19,-6],[17,-1],[11,-7]],k,low);
    }else if(h.fringe===2){
      region([[-17,-13],[16,-14],[17,-5],[11,-5],[10,-8],[9,-5],[1,-5],[0,-8],[-1,-5],[-12,-5],[-12,-8],[-14,-4],[-17,-3]],k,low);
    }else if(h.fringe===3){
      for(const d of sides){
        region([[0,-18],[d*15,-15],[d*16,-1],[d*12,-5],[d*9,-4],[d*5,-7],[d*4,-5],[0,-8]],k,low);
      }
    }else for(let j=-14;j<=14;j+=7){e(j,-10,5,5,low);e(j-1,-11,5,5,k);r(j-3,-13,4,2,mid);}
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
