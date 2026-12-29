// Shared by the renderer and the game server. Colours, silhouettes, patterns and nicknames.
globalThis.petBreeds=(()=>{
  const dogs=[
    ["poodle","토이 푸들","모카","be783d","ffe1a1","864426","curl","puff"],
    ["golden","골든 리트리버","골디","f0b55e","ffdfa0","b27535","drop","blaze"],
    ["labrador","래브라도 리트리버","라떼","ffe0a0","fff3d9","bf8649","drop","plain"],
    ["corgi","웰시 코기","식빵","e79146","fff4db","a6542c","tall","blaze","short"],
    ["bichon","비숑 프리제","솜이","fffdf5","fff5e9","dacfd0","curl","puff"],
    ["shiba","시바견","밤이","d97c3d","fff2db","853d29","sharp","brow"],
    ["jindo","진돗개","백구","f7edda","fffbf4","c3aa92","sharp","plain"],
    ["husky","시베리안 허스키","눈꽃","748397","fffdf2","42475d","sharp","mask","ice"],
    ["beagle","비글","후추","cb7541","fff4e3","45343a","long","patch"],
    ["dachshund","닥스훈트","소시지","533234","e59554","2f212b","long","brow","short"],
    ["pom","포메라니안","귤이","efa55f","fff1da","bd662c","tuft","puff"],
    ["maltese","말티즈","두유","fffdf7","fff8e6","e9d8c6","drop","silk"],
    ["samoyed","사모예드","설기","fffdf9","f2f4ff","d2dae6","tuft","plain"],
    ["border","보더 콜리","루키","353542","fffaf1","252232","tip","blaze"],
    ["yorkie","요크셔테리어","테리","b98051","ffe3a2","514651","tall","silk"],
    ["chihuahua","치와와","치치","c58d5b","fff0da","80452b","wide","blaze","tiny"],
    ["shihtzu","시추","호두","ffefdc","fffdf7","ae7345","drop","patch"],
    ["pug","퍼그","콩이","e6bd91","604044","473339","tip","dark"],
    ["frenchie","프렌치 불도그","브루","5c5256","f6e6d2","312935","wide","mask"],
    ["dalmatian","달마시안","점박이","fffbf5","fff4e2","312b37","drop","spots"],
    ["shepherd","저먼 셰퍼드","렉스","b77c46","efb878","41333a","tall","dark"],
    ["cocker","코커 스패니얼","카라멜","d78b4e","ffcf89","904320","long","silk"],
    ["schnauzer","미니어처 슈나우저","수염","787884","e5e4df","454657","tip","beard"],
    ["cavalier","캐벌리어 킹 찰스","체리","fffbef","fff9ec","9a4b2d","long","patch"],
    ["sheltie","셔틀랜드 쉽독","보리","be723c","fff6e7","664130","tuft","blaze"]
  ];
  const cats=[
    ["kshort","코리안 쇼트헤어","치즈","f8b653","fff1d0","c26a30","sharp","tabby"],
    ["russian","러시안 블루","블루","899aae","c3ced8","546479","tall","plain","green"],
    ["ragdoll","랙돌","구름","faf2e8","fff9ee","988074","tuft","mask","ice"],
    ["persian","페르시안","진주","fff7f0","fffdfa","dcbfba","tuft","puff","ice"],
    ["siamese","샴","시나몬","edd2ac","654846","4b3039","tall","point","ice"],
    ["british","브리티시 쇼트헤어","얼그레이","838899","bac0cf","565a6a","round","plain","amber"],
    ["american","아메리칸 쇼트헤어","미미","c1c4c7","fff5e3","5c5862","sharp","tabby","green"],
    ["bengal","벵갈","호피","d6964e","ffde89","6c392b","round","spots","green"],
    ["maine","메인쿤","단풍","ae8669","fce8cd","654132","lynx","tabby","big"],
    ["forest","노르웨이 숲","솔이","88837c","fff9ea","494448","lynx","blaze","green"],
    ["fold","스코티시 폴드","쿠키","dfc099","fff4dc","a16f4d","fold","tabby"],
    ["munchkin","먼치킨","젤리","ffedc8","fffdf8","df9957","sharp","patch","short"],
    ["sphynx","스핑크스","피치","e8afa2","ffd8c4","bb776b","wide","plain","green"],
    ["turkish","터키시 앙고라","달이","fffdf8","f8f4f2","e4d6cd","tall","silk","odd"],
    ["bombay","봄베이","까망","373344","554f60","241f30","round","plain","amber"],
    ["abyssinian","아비시니안","루비","c17542","ffc789","82412e","wide","tabby","amber"],
    ["birman","버만","밀크티","f5e4ce","fff6e4","856059","tuft","point","ice"],
    ["siberian","시베리안","코코아","b89b8b","fff5e5","6b4c44","tuft","tabby","big"],
    ["snowshoe","스노우슈","양말","c3a498","fffdf0","654347","sharp","mask","ice"],
    ["devon","데본 렉스","요다","c7b3a2","fff4df","746054","wide","spots","tiny"],
    ["chartreux","샤르트뢰","애쉬","647389","9baaba","414b5e","sharp","plain","amber"],
    ["van","터키시 반","만두","fffaf4","fffdf7","d87440","round","cap","odd"],
    ["ocicat","오시캣","초코칩","dbac80","ffead8","814830","sharp","spots"],
    ["himalayan","히말라얀","버터","fff4df","f5dec4","8c6255","round","point","ice"],
    ["bobtail","재패니즈 밥테일","삼색이","fffaf2","fff4e8","3c3743","sharp","calico","bob"]
  ];
  const all=[cats,dogs].flatMap((rows,k)=>rows.map(([id,name,nick,fur,cream,shade,ear,pattern,trait])=>
    ({id,name,nick,fur:"#"+fur,cream:"#"+cream,shade:"#"+shade,ear,pattern,trait,cat:k===0})));
  const supplies={
    salmon:{name:"연어 사료",cat:true,action:"feed",units:5,cents:1500},
    chicken:{name:"치킨 사료",cat:false,action:"feed",units:5,cents:1500},
    puree:{name:"참치 퓨레",cat:true,action:"treat",units:3,cents:600},
    yam:{name:"고구마 말랭이",cat:false,action:"treat",units:3,cents:600},
    wand:{name:"깃털 낚싯대",cat:true,action:"play",units:1,cents:1200},
    ball:{name:"테니스공",cat:false,action:"play",units:1,cents:1200}
  };
  const forPet=(breed,action)=>Object.keys(supplies).find(key=>supplies[key].cat===byId[breed].cat&&supplies[key].action===action);
  const byId=Object.fromEntries(all.map(p=>[p.id,p]));
  return {all,byId,price:25000,supplies,forPet};
})();
