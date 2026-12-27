// Studio, looking into the long side of the apartment. All furniture uses a
// bottom-centre anchor, shared by the room, hit tests and scaled floor planner.
const studioArt = (() => {
  const ink="#533c40", oak="#d99c62", gold="#f1c58b", rim="#976348",
    milk="#fff9e9", ceramic="#eee8d7", seam="#b8afa5", teal="#31747a", darkTeal="#264653";
  const panel=(x,y,w,h,k,border=ink)=>box(x,y,w,h,k,border);
  function plant(x,y,n=1) {
    at(x,y,()=>{
      e(1,0,9,2,"#39263638");
      for (let i=-2;i<=2;i++) {
        const top=-25+(Math.abs(i)*4);
        pixelShape([[0,-6],[i*4-2,top+2],[i*5,top-3],[i*4+2,top+1],[2,-6]],i%2?"#357263":"#549059");
        r(i*4,top+1,1,4,"#b5cf75");
      }
      panel(-6,-10,13,10,"#b86245"); panel(-7,-11,15,4,"#e49460");
      r(-4,-7,3,5,"#df845c");r(3,-7,2,6,"#984236");
    },n);
  }
  function windowView(x) {
    at(x,42,()=>{
      r(-4,1,90,58,"#76604640");
      panel(-3,-3,88,60,milk,rim);panel(0,0,82,54,"#99d9ec",darkTeal);
      for(let i=0;i<4;i++)r(1,10+i*4,80,4,["#afe5ef","#c8edef","#dcf2e9","#e4f3de"][i]);
      e(55,14,13,2,milk);e(59,12,6,3,milk);
      for(let j=0;j<2;j++)for(let i=0;i<9;i++){
        let y=34+j*13+R(5),x=5+i*9;
        e(x,y,5+R(3),8,j?"#498971":"#84b671");
        e(x-2,y-4,4,4,j?"#76ab58":"#a9d46d");
      }
      for(const tx of [15,62]) {
        r(tx,16,2,37,"#936c4b");
        for(let d of [-1,1]) {
          pixelShape([[tx,18],[tx+d*7,12],[tx+d*13,13],[tx+d*9,14],[tx+d*6,17]],"#357464");
          pixelShape([[tx,18],[tx+d*8,17],[tx+d*12,24],[tx+d*6,20],[tx+d*2,24]],"#235c54");
        }
        r(tx,10,2,9,"#477d52");
      }
      r(0,1,80,52,"#fff9d61c");
      for(const u of [13,57]) pixelShape([[u,1],[u+10,1],[u-5,52],[Math.max(0,u-15),52]],"#fffef62b");
      panel(39,0,4,54,milk,seam);panel(0,25,82,4,milk,seam);
      panel(-5,51,92,6,milk,"#89746a");r(-3,55,88,1,"#e2cba5");
      for(let i=0;i<4;i++) { r(-3,-5+i*2,88,2,"#cdb38e");r(-3,-5+i*2,88,1,"#f3dfb8"); }
      r(77,1,1,19,milk);r(76,19,3,3,rim);
    });
  }
  function bath() {
    // Porcelain tile, shower curtain, enamel bath, wc and vanity with a mirror.
    r(12,32,184,139,"#c5d6cd");
    for(let y=36;y<164;y+=12)for(let x=14;x<188;x+=15)
      r(x,y,14,11,y<95?"#edf3e4":(x+y)%3?"#e5ddc9":"#f5ead4");
    panel(10,29,190,7,oak); panel(194,31,6,145,gold);
    panel(10,169,118,7,gold);panel(182,169,18,7,gold);
    r(11,176,117,4,"#74433745");r(182,176,19,4,"#74433745");
    r(20,151,62,7,"#4a4d5960");
    panel(19,82,60,72,"#e6e6db","#59676d");panel(22,85,54,59,"#b0c5c4","#839791");
    panel(25,89,48,51,"#e3f6f1","#8ca6ac");r(27,93,44,36,"#badee1");
    for(let i=0;i<12;i++)r(28+R(38),95+R(30),5,1,milk);
    r(21,145,55,3,milk);
    panel(32,136,28,17,teal,darkTeal);r(34,138,24,2,"#65b7a9");r(34,149,24,1,milk);
    r(65,57,3,35,"#879b9a");r(54,56,14,3,"#879b9a");e(54,59,6,3,"#697878");r(50,59,8,1,milk);
    panel(16,44,67,4,"#a7b1aa");
    for(let i=0;i<5;i++){
      r(20+i*5,44,2,5,"#937e59");r(18+i*5,48,6,78-i%2*3,i%2?"#e9dcb3":"#fff9d9");
      r(18+i*5,48,1,76,"#c0b698");
    }
    panel(91,49,27,26,milk,seam);r(104,50,1,23,seam);r(101,63,1,6,rim);r(107,63,1,6,rim);
    e(106,128,17,4,"#66544644");
    panel(89,82,32,24,milk,"#647777");r(94,86,6,2,"#789593");
    oval(105,113,16,16,milk,"#647777");e(105,111,12,10,"#bbcacc");e(105,109,9,7,"#95baba");
    panel(132,40,49,46,milk,rim);panel(134,42,45,42,"#a3caca",seam);
    for(let n of [0,8])pixelShape([[160+n,43],[165+n,43],[147+n,83],[142+n,83]],"#e5f4ed");
    panel(128,89,58,30,"#e0dcc9");panel(130,96,54,21,ceramic,seam);r(156,97,1,19,seam);
    panel(125,82,64,15,milk);oval(156,90,16,5,"#b1cbcb","#a4988f");r(154,81,4,9,"#789393");r(155,81,1,7,milk);
    panel(178,78,6,9,teal);panel(126,134,56,22,"#478a85",darkTeal);r(129,138,50,1,"#bde5c6");r(129,151,50,1,"#bde5c6");
  }
  function kitchen() {
    r(10,216,226,110,"#b8aca1");
    for(let y=217;y<320;y+=17)for(let x=12;x<232;x+=20)r(x,y,19,16,"#efdfc6");
    panel(18,218,48,87,milk);panel(20,221,44,28,"#f3f2e4",seam);panel(20,250,44,53,ceramic,seam);
    r(23,234,3,12,"#716469");r(23,254,3,23,"#716469");r(57,251,5,51,"#dbd9cc");
    panel(34,256,19,17,milk,"#cdad84");r(36,260,15,1,"#af6656");r(36,265,11,1,"#af6656");e(43,256,3,3,"#b62f42");e(50,235,4,4,teal);
    r(66,293,165,16,"#43212d45");
    panel(65,265,131,40,ceramic);
    for(let i=0;i<4;i++){panel(66+32*i,276,32,27,"#f3e7ce","#938272");r(78+32*i,280,9,2,rim);}
    panel(64,246,132,30,milk);r(66,271,127,4,"#d7c5a8");
    panel(70,247,48,25,"#bab7af");panel(71,277,46,26,"#58565d");r(75,281,38,3,"#aaa996");r(75,287,38,11,"#343843");
    for(let x of [81,105])for(let y of [254,265]){oval(x,y,9,5,"#343238","#807975");e(x,y,4,2,"#625b5e");}
    oval(81,247,8,7,ink,ink);e(81,247,6,5,milk);
    oval(81,254,10,7,"#bb3538");r(77,248,8,2,"#f96b48");r(72,255,18,2,"#762335");
    panel(129,250,47,20,"#acb9b5","#706970");panel(132,253,41,15,"#849699","#fdf3e4");
    r(148,242,4,15,"#5e686d");r(149,242,10,3,"#94b5b0");r(156,244,3,5,"#5e686d");r(137,265,15,16,"#a73e37");r(137,277,15,2,"#f0785d");
    panel(189,227,42,82,ceramic); panel(184,225,50,71,milk);r(186,291,46,4,"#dcc19c");
    panel(193,233,14,17,"#398682");oval(200,232,7,3,darkTeal);oval(209,242,5,6,milk,teal);
    for(let yy of [254,271]){oval(217,yy,6,4,teal,darkTeal);e(217,yy,4,2,darkTeal);}
    for(let yy of [251,287]){e(251,yy+13,14,5,"#54342541");for(let d of [-8,7])panel(250+d,yy,4,13,oak);oval(251,yy,13,8,oak);e(251,yy-2,11,5,gold);}
  }
  function background() {
    r(-180,-120,1000,600,"#665050");
    r(-180,-120,1000,212,"#e8ceaa");
    r(-180,0,1000,100,"#f5e7c9");r(-180,0,1000,12,"#c68c63");r(-180,13,1000,4,"#e1bf94");
    for(let x=0;x<640;x+=29)r(x,18,1,80,"#bf805414");
    r(-180,96,1000,386,"#905d4a");
    for(let y=98;y<480;y+=14)for(let x=-185-R(63);x<820;) {
      const w=64+R(43);
      r(x,y,w-1,13,["#d1986a","#dca372","#e0a877","#e8b883"][R(4)]);
      r(x,y,w-1,1,"#ffddb280");r(x+6+R(15),y+5+R(6),w/3,1,"#87443627");x+=w;
    }
    panel(4,10,632,334,"#eacba3",ink);r(10,16,620,321,"#f9ecd1");r(10,15,620,10,"#ebd0ad");
    r(10,95,620,243,"#c2a082"); r(10,95,620,8,rim);r(10,95,620,2,gold);
    r(11,103,618,233,"#d6bda3");
    for(let i=0;i<4900;i++)r(11+R(616),104+R(231),R(3)+1,1,["#ffedcc4a","#ab76512e"][i%2]);
    for(let x of [10,626])r(x,15,4,320,"#bc865d");
    r(9,332,622,5,"#bd8057");r(9,332,622,2,"#f6cb99");r(4,343,632,6,"#643c35");
    for(let x of [328,464]){
      at(x,0,()=>{c.scale(.68,1);windowView(0);});
      pixelShape([[x,103],[x+56,103],[x+7,222],[x-49,222]],"#fffbd435");
      pixelShape([[x+43,103],[x+47,103],[x-2,222],[x-6,222]],"#995e3d24");
    }
    // Empty maple shelving between the windows.
    panel(393,39,60,53,oak,rim);
    for(let y of [40,56,72]){
      r(396,y+3,51,13,"#ba7d4e");r(396,y+3,51,3,"#90573f");
      r(396,y+6,3,10,"#a16341");r(447,y+3,3,13,"#e5a868");
      r(396,y+14,54,2,"#dc995d");
    }
    for(let y of [40,56,72,88]){r(393,y,60,4,rim);r(393,y,60,2,"#ffcf87");}
    plant(609,117,1.3);
    bath();
    // Built-in maple wardrobe between the bathroom and windows.
    r(203,139,70,9,"#633d3744");panel(202,44,67,98,oak);
    for(let x of [205,236]){panel(x,49,30,89,gold,rim);panel(x+3,52,24,62,"#e7b67d","#c28b5d");panel(x+3,118,24,17,oak,rim);r(x+10,122,10,2,milk);}
    for(let x of [229,239])panel(x,85,3,12,"#fff0ab");
    r(201,43,69,4,rim);r(201,43,69,2,gold);
    kitchen();
    panel(12,181,63,26,teal,darkTeal);
    for(let i=0;i<4;i++)r(16+4*i,183,2,22,"#75ad94");
    for(let y of [181,204])panel(6,y,9,6,gold);
    r(6,186,8,18,"#885538");
    // Sunlight across the threshold.
    r(14,187,55,15,"#ffefb933");
  }
  // Use the same drawings and seat anchors in all four orientations.
  const finishes=[
    ["#ddd9d1","#fffef8","#aaa9a7"],["#585864","#767888","#373642"],["#4c3933","#70594c","#312625"],
    ["#e5e1d9","#fffef9","#b8b3ae"],["#413335","#625150","#33262b"],["#508479","#81b1a0","#375951"],
    ["#5486b8","#83b0d8","#315685"],["#eee1c8","#fff8e8","#baa288"],
    ["#91ac90","#b8cfaa","#607968"],["#b34c39","#e17a53","#843937"]
  ];
  function bed([oak,gold,rim],cover) {
    const blue="#426885", deep="#214c68";
    panel(-63,-55,126,51,oak);r(-60,-12,119,5,rim);
    for(let x of [-63,56])panel(x,-13,7,13,gold);
    panel(55,-64,9,60,oak);r(57,-62,4,26,gold);
    panel(-61,-53,120,40,milk);r(-60,-20,118,6,"#dfd3bd");
    panel(-59,-53,88,39,blue,deep);r(-58,-21,86,6,"#315978");
    r(-58,-44,86,18,"#9bc6b0");r(-58,-44,86,2,"#cce3bf");
    for(let x=-56;x<27;x+=5)r(x,-51,1,35,"#c8edf72e");
    for(let y=-41;y<-25;y+=3)r(-58,y,86,1,"#598d8536");
    panel(21,-54,10,41,"#6898ae",deep);r(22,-52,2,38,"#b6d5dc");
    if(cover)ikeaArt.fabric(cover,-58,-52,87,37);
    for(let [x,y,w,h,k] of [[34,-52,21,25,"#acc7a5"],[30,-36,24,16,"#5795a5"],[27,-46,17,16,deep]]){
      panel(x,y,w,h,k,deep);r(x+2,y+2,w-4,2,"#fffde359");r(x+2,y+h-4,w-4,2,"#1832414d");
    }
    panel(-64,-41,6,41,oak);r(-63,-39,3,25,gold);
    panel(-63,-22,6,22,gold);
  }
  function desk([oak,gold,rim]) {
    for(let dx of [-49,43])panel(dx,-32,7,32,oak);
    panel(-4,-25,8,18,"#605254");r(-19,-6,38,3,ink);for(let x of [-18,-2,14])r(x,-3,4,3,ink);
    panel(-17,-60,34,41,"#6b2138");panel(-14,-58,28,27,"#a53946");r(-13,-57,26,2,"#dc6559");
    for(let [x,y,w] of [[-4,-55,9],[-5,-54,3],[-5,-53,3],[-4,-52,8],[2,-51,3],[2,-50,3],[-4,-49,8]])r(x,y,w,1,milk);
    panel(-51,-39,102,21,oak);panel(-52,-42,104,20,gold);r(-50,-40,100,2,milk);r(-50,-25,100,2,"#fff1bc");
    // Empty desktop and open cubby. The laptop belongs to the seated player.
    r(-47,-36,48,1,"#e6b579");r(18,-36,29,1,"#e6b579");r(-12,-30,42,1,"#ffdb9f");
    panel(25,-21,26,19,oak);panel(27,-19,22,15,rim);
    r(30,-15,18,9,"#c48953");r(28,-6,20,2,gold);
  }
  function sofa([cloth,light,trim]=["#89838a","#b5aaaa","#64616b"]) {
    const edge="#34323c";
    for(let x of [-54,48])panel(x,-10,6,10,rim);
    panel(-56,-55,112,50,trim,edge);r(-53,-53,106,3,light);
    for(let i=0;i<3;i++){
      const x=-48+i*32;
      panel(x,-52,33,28,cloth,edge);r(x+2,-50,29,2,light);
      panel(x,-27,33,17,cloth,edge);r(x+1,-16,31,5,trim);r(x+2,-25,29,2,light);
    }
    r(-54,-9,108,3,trim);
    for(let d of [-1,1]){
      panel(53*d-6,-34,13,29,trim,edge);r(53*d-4,-32,9,9,cloth);r(53*d-4,-32,9,2,light);
      const x=36*d;
      panel(x-9,-43,18,20,d<0?"#963f42":"#c2843e");
      for(let n=-6;n<9;n+=6)for(let m=-39;m<-23;m+=6)e(x+n,m,2,2,d<0?"#e5a474":"#ffe094");
    }
  }
  // Side and rear views keep the floor and shadows below the furniture.
  // A clockwise turn moves the bed's pillows to the foot of the screen.
  function longBed(angle,[oak,gold,rim],cover) {
    const blue="#426885", deep="#214c68", south=angle===90;
    panel(-31,-122,62,117,oak);
    for(const x of [-31,24])panel(x,-17,7,17,gold);
    panel(-32,-128,64,23,oak);r(-30,-126,60,3,gold);
    panel(-30,-117,60,103,milk);r(-29,-21,58,6,"#d9cbb2");
    const y=south?-116:-85;
    panel(-29,y,58,70,blue,deep);r(-18,y+1,36,68,"#9bc6b0");
    r(-18,y+1,2,68,"#cce3bf");
    for(let j=4;j<68;j+=5)r(-28,y+j,56,1,"#c8edf72e");
    for(let i=-15;i<17;i+=4)r(i,y+1,1,68,"#598d8536");
    panel(-30,south?-53:-87,60,9,"#6898ae",deep);
    r(-28,south?-52:-81,56,2,"#b6d5dc");
    if(cover)ikeaArt.fabric(cover,-28,y+1,56,68);
    const py=south?-42:-115;
    for(const [x,dy,k] of [[-24,0,"#acc7a5"],[0,0,"#5795a5"],[-11,south?-3:6,deep]]) {
      panel(x,py+dy,24,20,k,deep);r(x+2,py+dy+2,20,2,"#fff8da75");r(x+2,py+dy+16,20,2,"#29244444");
    }
    panel(-32,-18,64,13,oak);r(-31,-17,62,3,gold);r(-29,-8,58,2,rim);
    for(const x of [-32,26])panel(x,-19,6,19,gold);
  }
  function sideDesk([oak,gold,rim]) {
    // Oak worktop, empty shelves and the side of the cardinal-red desk chair.
    panel(-29,-89,34,84,oak);panel(-24,-23,25,17,"#be804e",rim);
    r(-23,-21,23,3,rim);r(-24,-7,25,2,gold);
    for(const x of [-29,2])panel(x,-25,5,25,gold);
    panel(16,-49,5,24,"#63515b");r(8,-26,22,3,ink);
    for(const x of [8,25])panel(x,-24,5,4,ink);
    panel(2,-55,27,12,"#8e2d3c");r(7,-53,19,4,"#b84c53");
    panel(23,-79,9,32,"#712030");r(24,-76,4,26,"#ba3a43");r(25,-77,5,2,"#f1947f");
    panel(7,-61,17,4,"#4d3843");r(18,-57,3,7,ink);
    panel(-32,-104,42,82,gold);r(-30,-102,38,2,milk);r(-30,-26,38,3,"#ffdfa5");
    r(-26,-91,1,35,"#dfa86f");r(3,-62,1,27,"#dfa86f");r(6,-100,2,75,"#e5b478");
  }
  function backDesk([oak,gold,rim]) {
    panel(-49,-50,98,43,oak);panel(-46,-31,92,21,"#cb8b55",rim);
    for(const x of [-49,43])panel(x,-24,6,23,gold);
    panel(-52,-63,104,34,gold);r(-50,-61,100,2,milk);r(-50,-33,100,3,"#ffdfa5");
    r(-45,-51,33,1,"#e6b579");r(7,-44,37,1,"#e6b579");
    panel(-4,-21,8,17,"#5e5053");r(-19,-5,38,3,ink);
    for(const x of [-17,-2,13])r(x,-3,5,3,ink);
    panel(-19,-32,38,16,ink);panel(-17,-38,34,26,"#772134");
    panel(-14,-36,28,21,"#a23646");r(-12,-34,24,2,"#c65a60");
    r(-3,-29,6,10,"#60404a");r(-9,-21,18,4,"#4e3841");
  }
  function sideSofa([cloth,light,trim]=["#90898a","#afa4a2","#625e67"]) {
    const edge="#34323c";
    for(const x of [-26,19])panel(x,-15,7,15,rim);
    panel(-26,-114,53,108,trim,edge);
    for(let i=0;i<3;i++){
      const y=-105+i*30;
      panel(-26,y,38,31,cloth,edge);r(-25,y+1,4,29,light);r(-24,y+27,31,2,trim);
      panel(9,y,15,31,cloth,edge);r(11,y+2,3,26,light);
    }
    panel(20,-119,8,112,trim,edge);r(21,-117,2,104,cloth);
    for(const y of [-119,-23]) {
      panel(-28,y,52,16,trim,edge);r(-26,y+2,47,7,cloth);r(-25,y+2,44,2,light);
    }
    for(const y of [-101,-44]){
      panel(-5,y,19,20,y<-80?"#963f42":"#c2843e");
      for(let a=-2;a<13;a+=6)for(let b=4;b<19;b+=6)e(a,y+b,2,2,y<-80?"#e5a474":"#ffe094");
    }
  }
  function backSofa([cloth,light,trim]=["#8b858b","#b1aaaa","#625e69"]) {
    for(const x of [-53,47])panel(x,-15,6,15,rim);
    panel(-56,-54,112,47,trim);
    for(let i=0;i<3;i++){panel(-49+i*33,-54,34,23,cloth);r(-46+i*33,-52,28,2,light);}
    for(const d of [-1,1]){
      panel(d*53-6,-55,13,49,trim);r(d*53-4,-53,9,32,cloth);
      panel(37*d-8,-49,17,14,d>0?"#963f42":"#c2843e");
    }
    panel(-55,-40,110,35,trim,"#34323c");r(-53,-38,106,6,cloth);r(-53,-38,106,2,light);
    panel(-52,-31,104,23,cloth,"#494451");r(-49,-11,98,2,"#69636d");
    for(const x of [-17,17])r(x,-30,1,21,"#605d6a");
  }
  const materials={
    sofa:["383744","79bcab","a5b74c","eae3cd","28487e","bc553e","dbccb6","c8ab88","d6c0a7","efdfbb","a98470","9c473d","fcf9ed","555565","919099","9e817a","2b2a38","e9d9c6","c1ab96","737886"],
    bed:["f1f1e9","38353e","414452","e4aa66","d79958","929dae","f5ca8e","eee7db","dc9e64","3f4250","845338","aea5a0","e5c6a3","32313a","e9dfc0","e3ecef","faf3d8","f7efea","eac48e","caaa85"],
    desk:["313443","495165","2c3143","986341","edeae1","ede1c9","393646","272934","4a4651","444652","302e3a","f7f6ed","493636","faf2e0","c69f78","f8efd4","797171","d9ac69","d7a87b","a99379"]
  };
  const newFinishes=Object.fromEntries(Object.entries(materials).map(([key,colors])=>[key,colors.map(color=>{
    const shade=n=>"#"+color.match(/../g).map(v=>Math.min(255,Math.max(0,parseInt(v,16)+n)).toString(16).padStart(2,"0")).join("");
    return [shade(0),shade(32),shade(-45)];
  })]));
  function sofaDetails(j,[base,light,trim],angle){
    const side=angle%180,back=angle===180;
    if(j===3){
      for(let i=0;i<13;i++){
        for(let v=0;v<15;v++){
          const p=i*8+Math.floor(Math.sin(i+v*.33)*2);
          if(side)r(-22+v*2,-107+p,2,3,ink);
          else r(-50+p,-48+v*2,3,2,ink);
        }
      }
    }
    if(side)return;
    if([0,1,4,8,14].includes(j)){
      for(let u=-37;u<=40;u+=15)for(const v of [-43,-34]){
        e(u,v,2,2,light);r(u-1,v-1,3,2,trim);
      }
    }
    if([2,7,10,16].includes(j))for(const u of [-44,-13,18]){
      panel(u,-55,27,12,base);r(u+2,-53,23,2,light);r(u+2,-46,23,2,trim);
    }
    if([5,7,9,11,15,16].includes(j)&&!back){
      const u=[5,9,15].includes(j)?-46:14;
      panel(u,-26,33,25,trim);panel(u,-27,33,20,base);r(u+2,-25,29,2,light);
      if(j===15)r(u+10,-6,14,2,gold);
    }
    if(j===17){
      for(let u=-40;u<=40;u+=20)oval(u,-39,17,15,base,trim);
      r(-47,-40,94,14,base);
      for(const u of [-44,44])oval(u,-23,13,13,light,trim);
    }
    if(j===18||j===19){panel(-49,-13,98,11,base);r(-12,-10,24,3,trim);}
    if(!back&&![5,9,15].includes(j)){
      const accent=["#e6ac62","#f7e7ca","#427572","#c14853","#90b8c1","#ecd895"][j%6];
      panel(-46,-42,20,19,accent,trim);r(-44,-40,16,2,"#fffdde99");
      for(let u=-43;u<-28;u+=4)r(u,-34,2,6,light);
    }
  }
  function bedDetails(j,[base,light,trim],angle,cover){
    const side=angle%180,w=side?30:60,top=side?-126:-62;
    if(!cover){
      const stripe=["#b65853","#407b77","#697695","#bba053","#45809b","#874966","#638975","#b97563","#bb8e76","#644f75"][j%10];
      const y=side?(angle===90?-114:-84):-51;
      panel(-w+3,y,side?54:83,side?64:35,stripe,trim);
      for(let n=0;n<(side?54:83);n+=6)r(-w+4+n,y+1,2,side?62:33,"#fffbdf45");
      if(j%3===1)for(let n=4;n<(side?62:33);n+=6)r(-w+4,y+n,side?52:81,2,"#fffac757");
      if(j%3===2)for(let n=0;n<(side?49:79);n+=10)e(-w+n+8,y+17,3,3,light);
    }
    if([0,3,7,13,19].includes(j))for(let u=-w+3;u<w-4;u+=w-3){
      panel(u,-13,w-3,11,base,trim);r(u+w/2-7,-11,11,2,trim);r(u+1,-5,w-5,1,light);
    }
    if([0,1,2,5,9,15,17].includes(j)){
      for(let u=-w;u<=w;u+=j===5?15:10)panel(u-1,top,3,12,base,trim);
      panel(-w,top,2*w,4,light,trim);
      if(j===9||j===15)for(const u of [-w+1,w-1])e(u,top,3,2,gold);
      if(j===17)for(let i=0;i<10;i++)for(let u=-w;u<w;u+=10)r(u+i,top+i,2,2,trim);
    }
    if(j===4){
      for(const u of [-w+2,w-4])panel(u,top,4,-top-6,base);
      for(let z=0;z<w;z++)for(const d of [-1,1])r(z*d,top+Math.floor(z*14/w),3,4,base);
      panel(-w,top+14,w*2,3,light);
    }
    if(j===5){
      panel(-w,-27,w*2,5,trim);panel(-w,-13,w*2,5,base);
      for(const u of [-23,-8])panel(u,-34,4,34,light,trim);
      for(let y=-30;y<0;y+=7)r(-20,y,12,2,base);
    }
    if([7,8,11,14,16,18,19].includes(j)){
      panel(w-9,top,11,side?43:50,base,trim);
      for(let v=top+3;v<top+39;v+=j===7?12:6)r(w-8,v,8,2,j===7?trim:light);
    }
  }
  function deskDetails(j,[base,light,trim],angle){
    const glow=["#78dfd4","#b282ff","#ff7088","#acdcea"][j%4];
    const gaming=j<3||(j>=6&&j<=10)||j===14||j===19;
    if(angle%180){if(gaming)r(-29,-88,3,69,glow);return;}
    if(gaming){
      r(-48,-24,96,2,glow);
      for(const u of [-48,40]){panel(u,-21,8,20,trim);r(u+2,-19,2,16,glow);}
      if([0,1,7,9,14].includes(j)){
        const dual=j===7||j===0;
        for(const u of dual?[-33,2]:[-20]){
          const w=dual?31:40;
          panel(u+w/2-2,-47,5,10,trim);
          panel(u,-61,w,19,"#252535");r(u+2,-59,w-4,15,"#3c4465");r(u+3,-48,w-6,2,glow);
          for(let v=0;v<5;v++)r(u+4+v*4,-57+v,4,1,"#9e84de");
        }
      }
    }
    if([2,5,6,8,19].includes(j)){
      for(const u of [-50,43])panel(u,-62,7,25,base);
      panel(-51,-63,102,6,light);r(-49,-59,98,2,trim);
      if(j===2||j===8)for(const u of [-50,29])panel(u,-57,21,18,trim);
      if(j===5)for(const u of [-44,-27,17,34])panel(u,-57,16,15,trim,base);
    }
    if(j===4||j===15){panel(-51,-37,29,35,base);panel(-51,-39,29,25,light);}
    if([3,5,8,11,12,16,17,19].includes(j)){
      const u=j%2?-49:26;
      for(let y=-22;y<-4;y+=7){panel(u,y,23,8,base,trim);r(u+6,y+2,10,2,trim);}
    }
    if(j===13||j===18){panel(-49,-22,98,7,base);r(-9,-20,18,2,trim);}
  }
  function drawPiece(key,angle=0,fit={}) {
    const p=ikeaCatalog.byId[fit[key]],modern=p?.i>=150;
    const finish=modern?newFinishes[key][p.style]:fit[key]?finishes[ikeaCatalog.byId[fit[key]].i-10]:key==="sofa"?undefined:[oak,gold,rim];
    if(key==="bed") {
      if(angle===180)c.scale(-1,1);
      if(angle%180)longBed(angle,finish,fit.cover);
      else {
        bed(finish,fit.cover);
        if(finish===finishes[0])for(const x of [-55,1]){
          panel(x,-13,55,10,finish[0],finish[2]);r(x+19,-12,17,2,rim);
        }
      }
      if(modern)bedDetails(p.style,finish,angle,fit.cover);
      return;
    }
    if(angle===270)c.scale(-1,1);
    if(key==="sofa"){
      (angle===180?backSofa:angle?sideSofa:sofa)(finish);
      if(modern)sofaDetails(p.style,finish,angle);
      return;
    }
    (angle===180?backDesk:angle?sideDesk:desk)(finish);
    if(!angle&&fit.desk){
      panel(25,-21,26,19,finish[0]);r(26,-14,24,1,finish[2]);r(31,-20,14,2,ink);
      if(finish===finishes[4])panel(-49,-21,22,19,finish[0]);
    }
    if(modern)deskDetails(p.style,finish,angle);
    for(let i=0;i<2;i++){
      const id=fit["d"+i];
      if(id)ikeaArt.draw(id,angle%180?-11:(i?33:-33),angle%180?-82+i*48:angle?-44:-31,21);
    }
  }
  function defaultRug(){
    // Wool rug under the desk and sofa with a woven diamond border.
    panel(308,167,276,124,"#7f9b91","#826754");
    panel(312,171,268,116,"#c9cead","#f7e4b7");panel(318,177,256,104,"#8cae9f","#386f70");
    for(let x=320;x<574;x+=12)for(let y of [181,276]){e(x+3,y,3,2,"#fce2b1");r(x+2,y,3,1,teal);}
    for(let y=171;y<288;y+=4)for(let x of [304,584])r(x,y,4,2,"#ffeac0");
  }
  function defaultPicture(){
    panel(563,44,48,37,milk);panel(566,47,42,31,"#a4dfe4",rim);r(567,67,40,10,"#82a053");
    r(574,60,25,13,"#af3937");pixelShape([[571,61],[586,50],[602,61]],milk);r(583,64,7,9,"#693e3b");
    r(577,64,3,4,milk);r(593,64,3,4,milk);
  }
  function basicPreview(key){
    if(key==="mat")at(49,36,()=>{c.translate(-446,-229);defaultRug();},.33);
    else if(key==="painting")at(49,35,()=>{c.translate(-587,-62);defaultPicture();},1.5);
    else at(49,59,()=>drawPiece(key),.73);
  }
  function layers(layout){
    for(const [key,[x,y,a]] of Object.entries(layout.layers)){
      const id=studioPlan.sku(key);
      if(studioPlan.furnitureType(key)==="rug"){
        // Clip to visible floor, behind the kitchen, wardrobe, and bathroom walls.
        c.save();c.beginPath();c.moveTo(12,182);c.lineTo(208,182);c.lineTo(208,148);
        c.lineTo(273,148);c.lineTo(273,104);c.lineTo(628,104);c.lineTo(628,332);
        c.lineTo(12,332);c.lineTo(12,305);c.lineTo(234,305);c.lineTo(234,225);
        c.lineTo(184,225);c.lineTo(184,241);c.lineTo(66,241);c.lineTo(66,216);c.lineTo(12,216);
        c.closePath();c.clip();
        if(key==="mat")at(x,y,()=>{
          c.rotate(a*Math.PI/180);
          if(a%180)c.scale(220/276,100/124);
          c.translate(-446,-229);defaultRug();
        });
        else ikeaArt.rug(id,x,y,a,...studioPlan.layerSize(key));
        c.restore();
      }else if(key==="painting")at(x-587,y-62,defaultPicture);
      else ikeaArt.wallItem(id,x,y,...studioPlan.layerSize(key));
    }
  }
  function furniture(layout) {
    const fit=layout.fittings||{},keys=studioPlan.keys(layout);
    layers(layout);
    for(let i=0;i<6;i++){
      const id=fit["s"+i];
      if(id)ikeaArt.draw(id,410+i%2*25,57+16*Math.floor(i/2),16);
    }
    for(const key of keys) {
      const [x,y,angle]=layout[key], [w,h]=studioPlan.size(key,angle);
      if(studioPlan.items.includes(key))r(x-w/2+2,y-h+10,w,h-5,"#5236472c");
      e(x,y-1,w/2+1,5,"#492a3945");
    }
    for(const key of keys.sort((a,b)=>layout[a][1]-layout[b][1])) {
      const [x,y,angle]=layout[key];
      const type=studioPlan.furnitureType(key);
      if(studioPlan.items.includes(type))at(x,y,()=>drawPiece(type,angle,key===type?fit:{[type]:studioPlan.sku(key)}));
      else if(type==="chair"||type==="table")ikeaArt.oriented(studioPlan.sku(key),x,y,angle);
      else ikeaArt.draw(studioPlan.sku(key),x,y,...studioPlan.size(key));
    }
    ornaments(layout);
  }
  function ornaments(layout){
    const ornaments=Object.entries(layout.decor||{}).map(([key,pose])=>({key,...studioPlan.point(layout,pose)}));
    for(const {key,x,y,size} of ornaments.sort((a,b)=>a.y-b.y)){
      e(x,y-1,Math.round(size*.36),2,"#42293b35");
      ikeaArt.draw(studioPlan.sku(key),x,y,size);
    }
  }
  return {background,furniture,drawPiece,ornaments,basicPreview};
})();
