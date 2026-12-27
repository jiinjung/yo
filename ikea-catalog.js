// IKEA US, prices in cents, checked 2026-12-26 (Pacific). Non-member item prices
// before tax and delivery. Each slug identifies the exact article and size.
globalThis.ikeaCatalog=(()=>{
  const groups=["이불","기본 가구","의자·테이블","수납","조명","식물","소품","인형","놀이","러그"];
  const rows=[
    // Bedding
    ["aengslilja-duvet-cover-and-pillowcase-s-white-60318543","ÄNGSLILJA","화이트 이불커버",2999,"white, Twin"],
    ["solfibbla-duvet-cover-and-pillowcase-s-white-green-stripe-00611294","SOLFIBBLA","그린 줄무늬 이불커버",3999,"white green/stripe, Full/Queen"],
    ["slanhoestmal-duvet-cover-and-pillowcase-s-orange-white-stripe-10645095","SLÅNHÖSTMAL","오렌지 줄무늬 이불커버",3999,"orange white/stripe, Full/Queen"],
    ["mattoxbaer-duvet-cover-and-pillowcase-s-pale-blue-floral-pattern-00632220","MATTOXBÄR","하늘꽃 이불커버",4999,"pale blue/floral pattern, Full/Queen"],
    ["strandlummer-duvet-cover-and-pillowcase-s-multicolor-floral-pattern-30579805","STRANDLUMMER","들꽃 이불커버",4999,"multicolor/floral pattern, Full/Queen"],
    ["luktvicker-duvet-cover-and-pillowcase-s-dark-green-30625015","LUKTVICKER","딥그린 이불커버",4999,"dark green, Full/Queen"],
    ["doftakleja-duvet-cover-and-pillowcase-s-dark-blue-light-brown-80600606","DOFTAKLEJA","네이비 패턴 이불커버",4999,"dark blue/light brown, Full/Queen"],
    ["hedfryle-comforter-set-green-20577816","HEDFRYLE","그린 차렵이불 세트",3999,"Comforter set, green, Full/Queen"],
    ["ofelia-vass-comforter-set-white-80577955","OFELIA VASS","화이트 차렵이불 세트",9999,"Comforter set, white, Full/Queen"],
    ["daggkapor-throw-yellow-10645689","DAGGKÅPOR","노란 담요",799,"Throw, yellow, 51x67″"],
    // Room furniture
    ["vihals-bed-frame-with-2-storage-boxes-white-luroey-s89581991","VIHALS","화이트 수납 침대",18900,"Bed frame with 2 storage boxes, white/Luröy, Twin"],
    ["slattum-upholstered-bed-frame-vissle-dark-gray-10571259","SLATTUM","차콜 패브릭 침대",9900,"Upholstered bed frame, Vissle dark gray, Twin"],
    ["fagelfjaellet-bed-frame-black-oak-effect-00607193","FÅGELFJÄLLET","블랙 오크 침대",16900,"Bed frame, black oak effect, Twin"],
    ["micke-desk-white-80213074","MICKE","화이트 책상",8999,"white, 41 3/8x19 5/8″"],
    ["micke-desk-black-brown-60244745","MICKE","다크 우드 책상",10999,"black-brown, 55 7/8x19 5/8″"],
    ["brytning-desk-green-50609750","BRYTNING","그린 책상",12999,"green, 43 1/4x20 7/8x29 1/2″"],
    ["saltmyran-loveseat-oereryd-blue-50618537","SALTMYRAN","블루 소파",29900,"Öreryd blue"],
    ["uppland-loveseat-kilanda-light-beige-s99442476","UPPLAND","크림 소파",79900,"Kilanda light beige"],
    ["gullvalla-loveseat-silkeryd-gray-green-40618509","GULLVALLA","세이지 소파",39900,"Silkeryd gray-green"],
    ["kivik-loveseat-kelinge-brown-red-s99641720","KIVIK","브릭 레드 소파",79900,"Kelinge brown-red"],
    // Chairs & tables
    ["strandmon-wing-chair-tommaboda-brown-red-40613173","STRANDMON","와인 윙체어",29900,"Wing chair, Tommaboda brown-red"],
    ["dyvlinge-swivel-chair-kelinge-orange-40581921","DYVLINGE","오렌지 회전의자",19900,"Swivel chair, Kelinge orange"],
    ["saltsjoebaden-rocking-and-swivel-armchair-blekinge-white-s89602408","SALTSJÖBADEN","화이트 흔들의자",39900,"Rocking and swivel armchair, Blekinge white"],
    ["rocksjoen-armchair-klovsta-gray-white-s09514694","ROCKSJÖN","체크 암체어",15900,"Armchair, Klovsta gray/white"],
    ["poaeng-armchair-birch-veneer-gunnared-light-gray-s49642152","POÄNG","자작나무 암체어",24900,"Armchair, birch veneer/Gunnared light gray"],
    ["holmerud-side-table-oak-effect-40541421","HOLMERUD","오크 보조 테이블",5999,"Side table, oak effect, 31 1/2x12 1/4″"],
    ["gladom-tray-table-black-50411990","GLADOM","블랙 트레이 테이블",1999,"Tray table, black, 17 1/2x20 5/8″"],
    ["lack-side-table-black-brown-80104268","LACK","사각 테이블",1699,"Side table, black-brown, 21 5/8x21 5/8″"],
    ["borgeby-side-table-birch-veneer-80619880","BORGEBY","원형 테이블",8999,"Side table, birch veneer, 18 1/8″"],
    ["tonstad-nightstand-off-white-80510007","TONSTAD","크림 협탁",12999,"Nightstand, off-white, 15 3/4x15 3/4x23 1/4″"],
    // Storage
    ["kallax-shelf-unit-brown-walnut-effect-90653326","KALLAX","월넛 8칸 책장",7999,"Shelf unit, brown walnut effect, 30 1/8x57 5/8″"],
    ["ekenabben-open-shelf-unit-aspen-white-80487813","EKENABBEN","원목 프레임 선반",6900,"Open shelf unit, aspen/white, 27 1/2x13 3/8x60 5/8″"],
    ["kallax-shelf-unit-brown-walnut-effect-20653320","KALLAX","월넛 4칸 책장",4999,"Shelf unit, brown walnut effect, 30 1/8x30 1/8″"],
    ["fjaellbo-shelf-unit-black-70339291","FJÄLLBO","블랙 철제 선반",14900,"Shelf unit, black, 39 3/8x53 1/2″"],
    ["vittsjoe-shelf-unit-black-brown-glass-20213312","VITTSJÖ","유리 선반",12900,"Shelf unit, black-brown/glass, 39 3/8x68 7/8″"],
    ["baggebo-shelf-unit-bright-green-30621480","BAGGEBO","라임 선반",2499,"Shelf unit, bright green, 23 5/8x11 7/8x31 1/2″"],
    ["kallax-shelving-unit-with-2-doors-4-drawers-white-stained-oak-effect-s29619218","KALLAX","오크 수납장",16999,"Shelving unit, with 2 doors/4 drawers/white stained oak effect, 57 5/8x30 1/8″"],
    ["alex-drawer-unit-white-00473546","ALEX","화이트 서랍장",9500,"Drawer unit, white, 14 1/8x27 1/2″"],
    ["helmer-drawer-unit-on-casters-black-70625023","HELMER","블랙 철제 서랍장",6999,"Drawer unit on casters, black, 11x25 5/8″"],
    ["micke-drawer-unit-drop-file-storage-white-50213080","MICKE","이동식 서랍장",7999,"Drawer unit/drop file storage, white, 13 3/4x29 1/2″"],
    // Lights
    ["fado-table-lamp-white-70096377","FADO","달빛 조명",2999,"Table lamp, white, 10″"],
    ["varmblixt-led-table-wall-lamp-orange-glass-round-90525150","VARMBLIXT","오렌지 도넛 램프",8999,"LED table/wall lamp, orange glass/round, 12″"],
    ["arstid-table-lamp-brass-white-80321380","ÅRSTID","황동 스탠드",3999,"Table lamp, brass/white"],
    ["dejsa-table-lamp-beige-opal-glass-00404987","DEJSA","버섯 램프",8999,"Table lamp, beige/opal glass, 11″"],
    ["taernaby-table-lamp-dimmable-anthracite-00323887","TÄRNABY","랜턴 조명",3499,"Table lamp, dimmable anthracite, 10″"],
    ["varptross-table-lamp-bamboo-50601240","VARPTROSS","대나무 조명",3999,"Table lamp, bamboo, 10″"],
    ["spetsboj-table-lamp-dimmable-orange-20643326","SPETSBOJ","오렌지 미니 램프",1999,"Table lamp, dimmable/orange, 9″"],
    ["simrishamn-floor-lamp-chrome-plated-opal-glass-50437773","SIMRISHAMN","유리볼 장스탠드",19999,"Floor lamp, chrome plated/opal glass"],
    ["roedflik-floor-reading-lamp-gray-green-80563581","RÖDFLIK","세이지 독서등",5999,"Floor/reading lamp, gray-green"],
    ["lauters-floor-lamp-ash-white-00405048","LAUTERS","원목 장스탠드",7999,"Floor lamp, ash/white"],
    // Artificial plants
    ["fejka-artificial-potted-plant-indoor-outdoor-monstera-10615244","FEJKA","몬스테라",4999,"monstera, 7 ½″"],
    ["fejka-artificial-potted-plant-indoor-outdoor-bird-of-paradise-70610601","FEJKA","극락조",8999,"Bird of paradise, 9″"],
    ["fejka-artificial-potted-plant-indoor-outdoor-weeping-fig-30615276","FEJKA","벤자민 고무나무",9999,"Weeping fig, 8 ¼″"],
    ["fejka-artificial-potted-plant-indoor-outdoor-bamboo-40610607","FEJKA","대나무",8999,"bamboo, 8 ¼″"],
    ["fejka-artificial-potted-plant-indoor-outdoor-eucalyptus-80600885","FEJKA","유칼립투스",8999,"eucalyptus, 7 ½″"],
    ["fejka-artificial-potted-plant-indoor-outdoor-plantain-lily-00610751","FEJKA","비비추",599,"plantain lily, 3 ½″"],
    ["fejka-artificial-potted-plant-indoor-outdoor-hanging-ivy-80600852","FEJKA","늘어지는 아이비",1999,"hanging/Ivy, 6″"],
    ["fejka-artificial-potted-plant-indoor-outdoor-spiderwort-lilac-50600858","FEJKA","보랏빛 자주달개비",1499,"Spiderwort/lilac, 4 ¾″"],
    ["fejka-artificial-potted-plant-set-of-3-indoor-outdoor-succulent-off-white-60630063","FEJKA","다육이 세트",699,"Artificial potted plant, set of 3, indoor/outdoor Succulent/off-white"],
    ["fejka-artificial-potted-plant-indoor-outdoor-calathea-50600863","FEJKA","칼라테아",1499,"calathea, 4 ¾″"],
    // Accessories
    ["begavning-glass-dome-with-base-70343938","BEGÅVNING","유리 돔",1199,"Glass dome with base, 7″"],
    ["sjaelsligt-decoration-set-of-3-green-00343282","SJÄLSLIGT","선인장 세트",2499,"Decoration, set of 3, green"],
    ["gestalta-artists-figure-natural-40255462","GESTALTA","목각 인형",1299,"Artist's figure, natural, 13″"],
    ["tillsyn-decorative-hourglass-clear-glass-white-10497839","TILLSYN","모래시계",1199,"Decorative hourglass, clear glass/white, 6 ¼″"],
    ["rosenand-decoration-objects-cat-indoor-outdoor-brown-90645162","ROSENAND","고양이 장식",999,"Decoration, objects cat/indoor/outdoor brown, 3 ½″"],
    ["handskalad-decoration-hand-natural-90424146","HANDSKALAD","나무 손 모형",2499,"Decoration, hand, natural"],
    ["paerlhaegg-vase-light-pink-30637725","PÄRLHÄGG","핑크 꽃병",999,"Vase, light pink, 5 ½″"],
    ["kaellarhals-vase-orange-50583712","KÄLLARHALS","오렌지 꽃병",1999,"Vase, orange, 10 ¼″"],
    ["dekad-alarm-clock-black-30540479","DEKAD","블랙 알람시계",999,"Alarm clock, black, 4″"],
    ["tjinga-alarm-clock-pale-yellow-40592123","TJINGA","레몬 알람시계",499,"Alarm clock, pale yellow, 3 ¼x3 ¼″"],
    // Plush toys
    ["djungelskog-soft-toy-brown-bear-00402832","DJUNGELSKOG","커다란 곰",2999,"brown bear"],
    ["blahaj-soft-toy-shark-90373590","BLÅHAJ","상어 인형",2999,"shark, 39 ¼″"],
    ["gosig-golden-soft-toy-dog-golden-retriever-70132790","GOSIG GOLDEN","골든리트리버",2499,"dog/golden retriever, 27 ½″"],
    ["alptall-soft-toy-pallass-cat-gray-80620628","ALPTALL","마눌고양이",1299,"Pallas's cat/gray, 12 ¼″"],
    ["blavingad-soft-toy-octopus-yellow-70532043","BLÅVINGAD","노란 문어",1999,"octopus/yellow, 20″"],
    ["alptall-soft-toy-red-panda-60620610","ALPTALL","레서판다",1299,"red panda, 14 ¼″"],
    ["sandloepare-soft-toy-giraffe-calf-brown-70603059","SANDLÖPARE","아기 기린",1499,"giraffe calf/brown, 17 ¾″"],
    ["alptall-soft-toy-bengal-tiger-stripe-light-orange-10620636","ALPTALL","벵골호랑이",1999,"Bengal tiger/stripe light orange, 23 ½″"],
    ["jaettestor-soft-toy-elephant-gray-30373593","JÄTTESTOR","코끼리",2999,"elephant/gray"],
    ["dvaerghare-soft-toy-bunny-beige-60597068","DVÄRGHARE","베이지 토끼",699,"bunny/beige, 8 ¼″"],
    // Play
    ["plufsig-folding-gym-mat-red-lilac-20620886","PLUFSIG","접이식 운동 매트",3999,"Folding gym mat, red/lilac, 30 3/4x72 7/8″"],
    ["grejsimojs-floor-cushion-set-of-3-stackable-multicolor-00602015","GREJSIMOJS","알록달록 방석 세트",8999,"Floor cushion, set of 3, stackable/multicolor"],
    ["sparka-soft-toy-soccer-ball-black-white-70506765","SPARKA","말랑 축구공",699,"soccer ball/black white"],
    ["sportslig-ball-storage-goal-70504238","SPORTSLIG","미니 골대",2999,"Ball storage/goal"],
    ["dvaergmas-play-tunnel-yellow-beige-50641477","DVÄRGMÅS","놀이 터널",1999,"Play tunnel, yellow/beige"],
    ["grejsimojs-rocking-bird-90602997","GREJSIMOJS","흔들새",5999,"Rocking-bird"],
    ["faelthare-ride-on-toy-car-red-40602358","FÄLTHARE","빨간 붕붕카",6999,"Ride-on toy car, red"],
    ["grejsimojs-board-game-tic-tac-toe-multicolor-50602032","GREJSIMOJS","틱택토 보드",1999,"Board game, tic-tac-toe/multicolor"],
    ["duktig-play-kitchen-birch-60319972","DUKTIG","미니 주방",12999,"Play kitchen, birch, 28 3/8x15 3/4x42 7/8″"],
    ["flisat-doll-house-wall-shelf-50290785","FLISAT","인형의 집",4999,"Doll house/wall shelf"],
    // Rugs
    ["stoense-rug-low-pile-green-90607688","STOENSE","그린 러그",14999,"Rug, low pile, green, 5′ 7″x7′ 10″"],
    ["jaernvaeg-rug-low-pile-ornament-pattern-pink-beige-60635447","JÄRNVÄG","핑크 오너먼트 러그",22999,"Rug, low pile, ornament pattern pink/beige, 7′ 10″x10′"],
    ["lohals-rug-flatwoven-natural-50277393","LOHALS","내추럴 러그",12999,"Rug, flatwoven, natural, 5′ 3″x7′ 7″"],
    ["aerende-rug-high-pile-off-white-80635451","ÄRENDE","폭신한 크림 러그",14999,"Rug, high pile, off-white, 7′ 10″x10′"],
    ["tiphede-rug-flatwoven-natural-black-40559166","TIPHEDE","블랙 줄무늬 러그",3999,"Rug, flatwoven, natural/black, 7′ 3″x9′ 2″"],
    ["onsevig-rug-low-pile-multicolor-10525026","ONSEVIG","멀티컬러 러그",19999,"Rug, low pile, multicolor, 6′ 7″x9′ 10″"],
    ["telegraflinje-rug-flatwoven-yellow-beige-50555281","TELEGRAFLINJE","허니 러그",14999,"Rug, flatwoven, yellow-beige, 5′ 7″x7′ 10″"],
    ["morum-rug-flatwoven-in-outdoor-dark-green-40635453","MORUM","포레스트 러그",19999,"Rug flatwoven, in/outdoor, dark green, 7′ 10″x10′"],
    ["markblamme-rug-low-pile-multicolor-check-pattern-90625705","MARKBLÅMME","체커보드 러그",14999,"Rug, low pile, multicolor/check pattern, 5′ 3″x7′ 7″"],
    ["ridstig-rug-flatwoven-off-white-green-10603335","RIDSTIG","그린 패턴 러그",9999,"Rug, flatwoven, off-white/green, 6′ 7″x9′ 10″"]
  ];
  const all=rows.map(([slug,model,name,cents,variant],i)=>{
    const id="i"+slug.slice(-8);
    const mode=i<10?"cover":i<13?"bed":i<16?"desk":i<20?"sofa":i>=90?"rug":
      (i>=40&&i<47 || i>=55&&i<80 || i===87)?"small":"floor";
    return {id,model,name,cents,variant,i,mode,group:groups[Math.floor(i/10)],
      url:"https://www.ikea.com/us/en/p/"+slug+"/"};
  });
  const byId=Object.fromEntries(all.map(p=>[p.id,p]));
  return {groups,all,byId};
})();
