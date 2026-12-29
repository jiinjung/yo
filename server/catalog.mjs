// US prices before tax, in integer cents. Reference links are available in each shop.
const alo = path => 'https://www.aloyoga.com/products/' + path;
const aritzia = path => 'https://www.aritzia.com/us/en/product/' + path;
const ralph='https://www.tripadvisor.co.uk/Restaurant_Review-g60763-d16742460-Reviews-Ralph_s_Coffee-New_York_City_New_York.html';
const blue = 'https://order.online/store/BlueBottleCoffee-2188478/';
const coho = 'https://www.cohostanford.com/menus/';
const coupa = 'https://nmocrmedia.s3.amazonaws.com/cms1/Coupa_Cafe/media/Locations/GreenLibrary/CoupaCafe-GreenLibrary-Menu.pdf';
const med = 'https://rde.stanford.edu/sites/default/files/Menu-Summer2024.pptx.pdf';
const palo = 'https://www.ubereats.com/delivery/brand-city/palo-alto-ca/starbucks';
const product = (name, cents, model, source) => ({name,cents,model,source});
export const catalog = {
  alo: {
    leggings: product('레깅스',13400,'High-Waist Airlift Legging',alo('w5561r-high-waist-airlift-legging-black')),
    top: product('브라탑',7800,'Airlift Intrigue Bra',alo('w9679r-airlift-intrigue-bra-black')),
    cap: product('모자',6800,'Performance Off-Duty Cap',alo('a0543u-performance-off-duty-cap-black-black')),
    pants: product('바지',13800,'Accolade Sweatpant',alo('w5942rg-accolade-sweatpant-black')),
    skirt: product('테니스치마',7800,'Airbrush Good Form Tennis Skirt',alo('w6355r-airbrush-high-waist-good-form-tennis-skirt-black')),
    tote: product('토트백',3000,'타이다이 쇼퍼 · Poshmark 새 상품 등록가','https://poshmark.com/listing/NWT-Alo-TieDye-Shopper-Tote-Bag-6ac6e03aebb1a5ba5cdaabbe'),
  },
  aritzia: {
    trench: product('트렌치코트',26500,'The Splendor Trench Coat',aritzia('the-splendor-trench-coat/127634.html?color=18891')),
    shortCoat: product('퍼 숏코트',22500,'Chamonix Coat',aritzia('chamonix-coat/129113004.html')),
    bowDress: product('리본 원피스',12800,'Juliet Dress',aritzia('juliet-dress/134427.html?color=6887')),
    slipDress: product('슬립 원피스',11800,'Only Slip Satin Midi Dress',aritzia('only-slip-satin-midi-dress/75717.html?color=1952')),
    hoodie: product('로고 후드티',8500,'Cozy Sweatfleece Perfect Hoodie',aritzia('cozy-sweatfleece-perfect-hoodie/136020007.html')),
    tube: product('튜브탑',4000,'Original Contour Appeal Tube Top',aritzia('original-contour-tube-top/128948.html')),
  },
  ralph:{
    roast:product('랄프스 로스트',500,'House Roast · 게임 가격',ralph),
    icedAmericano:product('아이스 아메리카노',600,'Iced Americano',ralph),
    latte:product('라떼',750,'Latte · 게임 가격',ralph),
    chai:product('차이 라떼',750,'Chai Latte',ralph)
  },
  bluebottle: {
    nola: product('아이스 놀라',750,'Iced NOLA',blue),
    latte: product('라떼',800,'Caffè Latte',blue),
    pourOver: product('핸드 드립',650,'Pour Over',blue),
    icedMatcha: product('아이스 말차',650,'Iced Matcha',blue),
    wafel: product('리에주 와플',650,'Wafel',blue),
    stickyBun: product('스티키 번',750,'Sticky Bun',blue),
  },
  coho: {
    sandwich: product('샌드위치',1200,'Club House Sandwich',coho),
    cocoa: product('핫초코',325,'Hot Chocolate · M',coho),
    risotto: product('연어리조토',1250,'Salmon Asparagus Risotto',coho),
    coffee: product('커피',250,'Coffee · M',coho),
    lassi: product('망고라시',600,'Mango Lassi',coho),
    ube: product('우베도넛',350,'Ube Donut',coho),
  },
  coupa: {
    americano: product('아메리카노',400,'Guayoyo · M',coupa),
    latte: product('라떼',475,'Latte · M',coupa),
    mocha: product('모카',575,'Deluxious Dark Mocha · M',coupa),
    arepa: product('아레빠',1075,'La Luna Arepa',coupa),
    taco: product('타코',1095,'Chicken Tacos',coupa),
  },
  starbucks: {
    americano: product('아메리카노',475,'Caffè Americano · 팔로알토 배달가',palo),
    latte: product('라떼',525,'Caffè Latte · Med Café Grande',med),
    mocha: product('모카',595,'Caffè Mocha · Med Café Grande',med),
    cookie: product('쿠키',455,'Chocolate Chip Cookie · 팔로알토 배달가',palo),
    croissant: product('크로아상',575,'Butter Croissant · 팔로알토 배달가',palo),
    refresher: product('리프레셔',525,'Strawberry Açaí · Med Café Grande',med),
  },
};
export const shopNames = {ralph:"Ralph’s Coffee",alo:'Alo',aritzia:'Aritzia',bluebottle:'Blue Bottle',coho:'CoHo',coupa:'Coupa',starbucks:'Starbucks'};
export const colorNames = {black:'검정',navy:'남색',pink:'핑크',yellow:'노랑',ivory:'아이보리',camel:'카멜',taupe:'타이다이'};
