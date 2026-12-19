// 캠퍼스를 돌아다니는 교수님과 대학원생. 로컬 방의 손님으로 위치를 계속 알립니다.
const STUDY_SEATS = [[148, 205], [215, 205], [148, 267], [215, 267], [296, 179], [344, 179], [268, 214], [372, 214], [296, 248], [344, 248]];
const BED_SEATS = [[427, 177], [490, 177], [427, 242], [490, 242]];
const GYM_SPOTS = [[560, 278], [608, 278]];
const CAFE_SEATS = [[114, 251], [526, 251], [165, 316], [475, 316]].flatMap(([x, y], table) =>
  [-26, 26].map((dx, side) => ({ id: 20 + table * 2 + side, x: x + dx, y })),
);
const WALLS = [
  ...[[148, 188], [215, 188], [148, 250], [215, 250]].map(([x, y]) => [x - 25, y - 19, x + 25, y + 2]),
  ...[202, 267].flatMap((y) => [427, 490].map((x) => [x - 18, y - 42, x + 18, y + 1])),
];
const COUPA_BLOCKS = [[180, 128, 460, 183], [83, 128, 169, 180], [472, 128, 558, 180], [95, 233, 133, 256], [507, 233, 545, 256], [146, 298, 184, 321], [456, 298, 494, 321]];
const PLACES = ['main', 'gym', 'oval', 'coupa'];
const CAFE_ITEMS = ['americano', 'latte', 'mocha', 'arepa', 'taco'];

const BOTS = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    name: '지나가던 교수님',
    kind: 2,
    start: 0,
    lines: {
      main: ['오늘은 논문 초고를 좀 볼까.', '세미나 자료는 여기서 읽지.', '루나도 쿠니도 밥은 먹었나.'],
      gym: ['연구만큼 몸도 챙겨야지.', '잠깐 어깨를 풀고 가겠네.'],
      oval: ['Oval은 사진 남기기 좋은 날이군.', '학생들도 가끔은 햇빛을 봐야지.'],
      coupa: ['아메리카노 하나 하지.', '오피스아워는 여기서 이어가지.'],
    },
    actLines: {
      study: '이 문단은 다시 봐야겠군.',
      feedLuna: '루나, 밥은 천천히 먹게.',
      feedKuni: '쿠니 밥그릇이 비었군.',
      play: '루나랑 잠깐 놀아 주지.',
      sleep: '눈이 피로하군. 잠깐 눕지.',
      work: '누워서라도 리뷰를 끝내야겠어.',
      reels: '요즘 학생들이 이걸 본다지.',
      upper: '어깨가 굳으면 글이 안 써지지.',
      lower: '학회 전에 하체도 챙겨야지.',
      pullup: '턱걸이 하나면 정신이 드는군.',
      photo: '오늘은 여기 남기세.',
      coffee: '아메리카노면 오후가 버티지.',
      sit: '잠깐 앉아서 생각을 정리하지.',
      meetingSerious: '이 결과는 진지하게 봐야 하네.',
      meetingCasual: '부담 없이 이야기해 보게.',
      shout: '다들 오늘 수고했네.',
      nag: '그 실험 노트는 정리했나?',
    },
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    name: '지나가던 대학원생',
    kind: 1,
    start: 2,
    lines: {
      main: ['마감이 내일인데 아직 서론이야...', '랩 가기 전에 과제만 보고 갈게.', '루나 밥은 내가 줄게.'],
      gym: ['논문 쓰다 허리 나가겠다.', '한 세트만 하고 다시 코딩.'],
      oval: ['잠깐 바람 쐬고 다시 들어갈게.', '사진만 찍고 바로 랩.'],
      coupa: ['라떼 수혈하고 다시 코딩.', '교수님 아직 안 오셨지?'],
    },
    actLines: {
      study: '이번엔 진짜 끝낸다.',
      feedLuna: '루나 밥 주고 다시 랩.',
      feedKuni: '쿠니야, 빨리 먹고 나는 간다.',
      play: '루나랑 5분만 놀고 갈게.',
      sleep: '5분만 눈 붙일게.',
      work: '누워서라도 코드 볼게.',
      reels: '딱 한 개만 보고 다시 할게.',
      upper: '어깨 풀고 다시 쓴다.',
      lower: '스쿼트하고 허리 살리자.',
      pullup: '턱걸이 조지고 정신 차리자.',
      photo: '인증샷만 남기고 갈게.',
      coffee: '라떼 없으면 못 버텨.',
      sit: '여기 콘센트 있나?',
      meetingSerious: '이 코멘트는 진짜 고쳐야 해.',
      meetingCasual: '우리 이번 주 어디까지 했지?',
      shout: '샤갈!!! 📣',
      nag: '일 안 하고 뭐 해요! 얼른 일해요! 📣',
    },
  },
];

function blocked(location, x, y) {
  if (x < 18 || x > 622 || y < 128 || y > 333) return true;
  if (location === 'coupa') return COUPA_BLOCKS.some(([left, top, right, bottom]) => x >= left && x <= right && y >= top && y <= bottom);
  if (location !== 'main') return false;
  return WALLS.some(([left, top, right, bottom]) => x >= left && x <= right && y >= top && y <= bottom)
    || Math.hypot((x - 320) / 45, (y - 209) / 25) < 1
    || (((y > 283 && y < 309) || y < 146) && Math.abs(x - 320) > 46 && Math.abs(x - 320) < 217);
}

function sceneOf(place) {
  return place === 'oval' || place === 'coupa' ? place : 'main';
}

export function startCampusBots({ db, publish, intervalMs = 450, actionMs = 8000, talkMs = 12000, speed = 16 }) {
  const now = () => Date.now();
  const bots = BOTS.map((spec, index) => ({
    spec,
    place: PLACES[(spec.start + index) % PLACES.length],
    location: sceneOf(PLACES[(spec.start + index) % PLACES.length]),
    x: 240 + index * 80,
    y: 300,
    seat: -1,
    activity: '',
    cafeItem: '',
    target: null,
    until: 0,
    nextTalk: now() + 1500 + index * 2500,
    nextPlaceAt: now() + actionMs * 2,
    pendingAction: null,
  }));

  function occupied(seat, selfId) {
    if (seat < 0) return false;
    const row = db.prepare("SELECT id FROM guests WHERE seat = ? AND id <> ? AND t >= ?").get(seat, 'pub:' + selfId, now() - 18000);
    return !!row;
  }

  function freeSeat(candidates, selfId) {
    return candidates.find((seat) => !occupied(seat, selfId));
  }

  function say(bot, text) {
    bot.pendingMsg = text.slice(0, 100);
    bot.nextTalk = now() + talkMs + Math.floor(Math.random() * 4000);
  }

  function chooseAction(bot) {
    const place = bot.place;
    const roll = Math.random();
    if (place === 'main') {
      const options = ['study', 'feedLuna', 'feedKuni', 'play', 'sleep', 'work', 'reels', 'nag', 'shout'];
      return options[Math.floor(roll * options.length)];
    }
    if (place === 'gym') return ['upper', 'lower', 'pullup'][Math.floor(roll * 3)];
    if (place === 'oval') return roll < 0.7 ? 'photo' : 'reels';
    return ['coffee', 'sit', 'meetingSerious', 'meetingCasual', 'reels'][Math.floor(roll * 5)];
  }

  function beginAction(bot, action) {
    bot.activity = '';
    bot.seat = -1;
    bot.cafeItem = '';
    if (action === 'study') {
      const seat = freeSeat(STUDY_SEATS.map((_, i) => i), bot.spec.id);
      if (seat == null) return false;
      bot.pendingAction = { action, seat, x: STUDY_SEATS[seat][0], y: STUDY_SEATS[seat][1] };
    } else if (action === 'sleep' || action === 'work' || (action === 'reels' && bot.place === 'main' && Math.random() < 0.5)) {
      const seat = freeSeat([10, 11, 12, 13], bot.spec.id);
      if (seat == null) return action === 'reels' ? beginStand(bot, 'reels') : false;
      bot.pendingAction = { action: action === 'reels' ? 'reels' : action, seat, x: BED_SEATS[seat - 10][0], y: BED_SEATS[seat - 10][1] };
    } else if (action === 'play') {
      if (occupied(14, bot.spec.id)) return false;
      bot.pendingAction = { action, seat: 14, x: 304, y: 274 };
    } else if (action === 'feedLuna' || action === 'feedKuni') {
      bot.pendingAction = { action, seat: -1, x: action === 'feedLuna' ? 364 : 276, y: 222 };
    } else if (action === 'upper' || action === 'lower' || action === 'pullup') {
      const seat = freeSeat([15, 16], bot.spec.id);
      if (seat == null) return false;
      bot.pendingAction = { action, seat, x: GYM_SPOTS[seat - 15][0], y: GYM_SPOTS[seat - 15][1] };
    } else if (action === 'photo') {
      bot.pendingAction = { action, seat: -1, x: 320, y: 244 };
    } else if (action === 'coffee') {
      bot.cafeItem = CAFE_ITEMS[Math.floor(Math.random() * CAFE_ITEMS.length)];
      bot.pendingAction = { action, seat: -1, x: 320, y: 216, cafeItem: bot.cafeItem };
    } else if (action === 'sit' || action === 'meetingSerious' || action === 'meetingCasual') {
      const seat = freeSeat(CAFE_SEATS.map((item) => item.id), bot.spec.id);
      if (seat == null) return false;
      const spot = CAFE_SEATS.find((item) => item.id === seat);
      bot.pendingAction = { action, seat, x: spot.x, y: spot.y };
    } else if (action === 'reels') {
      return beginStand(bot, 'reels');
    } else if (action === 'nag' || action === 'shout') {
      const guest = db.prepare("SELECT name FROM guests WHERE id LIKE 'pub:%' AND id NOT IN (?, ?) AND location = ? AND t >= ? ORDER BY t DESC").get(
        'pub:' + BOTS[0].id, 'pub:' + BOTS[1].id, bot.location, now() - 18000,
      );
      const line = bot.spec.actLines[action];
      say(bot, action === 'nag' && guest ? '@' + guest.name + ' ' + line : line);
      bot.until = now() + 2500;
      return true;
    }
    if (!bot.pendingAction) return false;
    bot.target = { x: bot.pendingAction.x, y: bot.pendingAction.y };
    return true;
  }

  function beginStand(bot, action) {
    bot.pendingAction = { action, seat: -1, x: bot.x, y: bot.y };
    bot.target = null;
    finishAction(bot);
    return true;
  }

  function finishAction(bot) {
    const pending = bot.pendingAction;
    if (!pending) return;
    bot.seat = pending.seat;
    bot.activity = pending.action;
    if (pending.cafeItem) bot.cafeItem = pending.cafeItem;
    bot.x = pending.x;
    bot.y = pending.y;
    bot.until = now() + actionMs;
    bot.pendingAction = null;
    bot.target = null;
    say(bot, bot.spec.actLines[pending.action] || bot.spec.lines[bot.place][0]);
  }

  function walk(bot) {
    if (!bot.target) return true;
    const dx = bot.target.x - bot.x, dy = bot.target.y - bot.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= speed) {
      bot.x = bot.target.x;
      bot.y = bot.target.y;
      bot.target = null;
      return true;
    }
    const nx = bot.x + (dx / dist) * speed, ny = bot.y + (dy / dist) * speed;
    const before = bot.x + ',' + bot.y;
    if (!blocked(bot.location, nx, ny)) {
      bot.x = nx;
      bot.y = ny;
    } else if (!blocked(bot.location, nx, bot.y)) bot.x = nx;
    else if (!blocked(bot.location, bot.x, ny)) bot.y = ny;
    else if (dist < 72) {
      bot.x = bot.target.x;
      bot.y = bot.target.y;
      bot.target = null;
      bot.stuck = 0;
      return true;
    } else {
      bot.x += Math.sign(320 - bot.x) * Math.min(speed, Math.abs(320 - bot.x) || speed);
      bot.y += Math.sign(300 - bot.y) * Math.min(speed, 8);
    }
    bot.stuck = before === bot.x + ',' + bot.y ? (bot.stuck || 0) + 1 : 0;
    if (bot.stuck > 6) {
      bot.x = bot.target.x;
      bot.y = bot.target.y;
      bot.target = null;
      bot.stuck = 0;
      return true;
    }
    return false;
  }

  function goNextPlace(bot) {
    const index = PLACES.indexOf(bot.place);
    bot.place = PLACES[(index + 1) % PLACES.length];
    const nextLocation = sceneOf(bot.place);
    bot.seat = -1;
    bot.activity = '';
    bot.cafeItem = '';
    bot.pendingAction = null;
    bot.until = 0;
    if (nextLocation !== bot.location) {
      bot.location = nextLocation;
      bot.x = bot.place === 'coupa' ? 300 : 250;
      bot.y = 300;
    }
    bot.target = bot.place === 'gym' ? { x: 560, y: 250 } : { x: 280 + Math.random() * 80, y: 280 + Math.random() * 30 };
    bot.nextPlaceAt = now() + actionMs * 3;
    say(bot, bot.spec.lines[bot.place][Math.floor(Math.random() * bot.spec.lines[bot.place].length)]);
  }

  async function tick() {
    const t = now();
    for (const bot of bots) {
      if (bot.until && t < bot.until) {
        if (t >= bot.nextTalk) say(bot, bot.spec.lines[bot.place][Math.floor(Math.random() * bot.spec.lines[bot.place].length)]);
      } else if (bot.pendingAction) {
        if (walk(bot)) finishAction(bot);
      } else if (bot.until && t >= bot.until) {
        bot.until = 0;
        bot.seat = -1;
        bot.activity = '';
        bot.cafeItem = bot.location === 'coupa' ? bot.cafeItem : '';
        if (t >= bot.nextPlaceAt) goNextPlace(bot);
        else if (!beginAction(bot, chooseAction(bot))) bot.target = { x: 200 + Math.random() * 200, y: 250 + Math.random() * 50 };
      } else if (bot.target) {
        walk(bot);
      } else if (t >= bot.nextPlaceAt) goNextPlace(bot);
      else if (!beginAction(bot, chooseAction(bot))) bot.target = { x: 220 + Math.random() * 160, y: 270 + Math.random() * 40 };
      if (t >= bot.nextTalk && !bot.pendingMsg) say(bot, bot.spec.lines[bot.place][Math.floor(Math.random() * bot.spec.lines[bot.place].length)]);
      const msg = bot.pendingMsg || null;
      bot.pendingMsg = '';
      await publish({
        id: bot.spec.id,
        name: bot.spec.name,
        kind: bot.spec.kind,
        x: Math.round(bot.x),
        y: Math.round(Math.min(355, Math.max(100, bot.y))),
        seat: bot.seat,
        location: bot.location,
        activity: bot.activity,
        cafeItem: bot.location === 'coupa' ? bot.cafeItem : '',
        msg,
      });
    }
  }

  let busy = false;
  const timer = setInterval(() => {
    if (busy) return;
    busy = true;
    tick().catch((error) => console.error('Campus bot tick failed:', error.message)).finally(() => { busy = false; });
  }, intervalMs);
  timer.unref?.();
  tick().catch((error) => console.error('Campus bot tick failed:', error.message));
  return async () => {
    clearInterval(timer);
    for (const spec of BOTS) await publish({ id: spec.id, name: spec.name, kind: spec.kind, x: 0, y: 150, seat: -1, leave: true });
  };
}
