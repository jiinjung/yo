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
const CAFE_BLOCKS = [[180, 128, 460, 183], [83, 128, 169, 180], [472, 128, 558, 180], [95, 233, 133, 256], [507, 233, 545, 256], [146, 298, 184, 321], [456, 298, 494, 321]];
const PLACES = ['main', 'gym', 'oval', 'coupa', 'starbucks'];
const CAFE_ITEMS = {
  coupa: ['americano', 'latte', 'mocha', 'arepa', 'taco'],
  starbucks: ['americano', 'latte', 'mocha', 'cookie', 'croissant', 'refresher'],
};

const BOTS = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    name: '지나가던 교수님',
    kind: 2,
    start: 0,
    lines: {
      main: ['오늘은 논문 초고를 좀 볼까.', '세미나 자료는 여기서 읽지.', '루나도 쿠니도 밥은 먹었나.', '좋은 질문은 결과보다 오래 남지.', '데이터는 다시 보는 사람이 이긴다네.', '오늘은 리뷰어 코멘트부터 보지.', '캠퍼스가 조용하니 생각이 잘 나는군.', '학생들 발표 순서를 다시 짜 볼까.', '파일명이 최종_진짜최종_이번엔진짜.pptx더군.', '줌에서 나만 말하고 있었나.', '출석보다 질문이 더 반갑네.', '그 과제는 제출 버튼까지 눌러야 제출이지.'],
      gym: ['연구만큼 몸도 챙겨야지.', '잠깐 어깨를 풀고 가겠네.', '학회 전에 체력도 논문이지.', '오래 앉았더니 목이 굳었군.', '한 세트만 하고 다시 읽겠네.', '운동복 입고 오피스아워 하면 안 되겠지.', '오늘은 논문보다 계단이 더 힘드네.'],
      oval: ['Oval은 사진 남기기 좋은 날이군.', '학생들도 가끔은 햇빛을 봐야지.', '바람 쐬면 막힌 문장이 풀리지.', '오늘은 여기까지 걸어온 보람이 있군.', '잠깐 서서 하늘을 보는 것도 연구라네.', '여기서 와이파이 잡히면 메일 확인하지.', '사진보다 그림자가 더 잘 나왔군.'],
      starbucks: ['북스토어 신간은 다 봤나?', '오늘은 커피 대신 리프레셔로 하지.', '크로아상 하나 나눠 먹겠나?'],
      coupa: ['아메리카노 하나 하지.', '오피스아워는 여기서 이어가지.', '커피가 식기 전에 질문을 받지.', '오늘은 미팅을 짧게 가져가세.', '여기 자리 괜찮으면 같이 보지.', '라떼는 학생들 거고 나는 아메리카노지.', '영수증은 연구비로 안 되지?'],
    },
    actLines: {
      study: ['이 문단은 다시 봐야겠군.', '인용이 하나 빠진 것 같네.', '초록부터 다시 읽어 보지.', '이 문장은 내가 써도 이해가 안 되는군.'],
      feedLuna: ['루나, 밥은 천천히 먹게.', '루나 밥그릇부터 채워 주지.', '고양이도 규칙적으로 먹어야지.'],
      feedKuni: ['쿠니 밥그릇이 비었군.', '쿠니도 배고팠겠구먼.', '쿠니 간식은 조금만 주지.'],
      play: ['루나랑 잠깐 놀아 주지.', '오늘은 장난감이 잘 먹히는군.', '잠깐 쉬어 가는 것도 필요하네.'],
      sleep: ['눈이 피로하군. 잠깐 눕지.', '십 분만 눈을 붙이겠네.', '생각이 안 날 때는 쉬는 게 낫지.'],
      work: ['누워서라도 리뷰를 끝내야겠어.', '메일 답장만 하고 일어나지.', '이 코멘트는 누워서 봐도 보이네.'],
      reels: ['요즘 학생들이 이걸 본다지.', '짧은 영상도 가끔은 공부가 되는군.', '하나만 보고 끄겠네.', '이게 왜 추천에 뜨는지 연구해 볼까.'],
      upper: ['어깨가 굳으면 글이 안 써지지.', '팔 힘이 있어야 오래 읽지.', '상체부터 풀어 볼까.'],
      lower: ['학회 전에 하체도 챙겨야지.', '오래 서 있으려면 다리가 중요하지.', '스쿼트 몇 개면 정신이 드는군.'],
      pullup: ['턱걸이 하나면 정신이 드는군.', '오늘은 두 개까지 해 보지.', '매달리기만 해도 허리가 풀리네.'],
      photo: ['오늘은 여기 남기세.', '이 각도라면 기록해 둘 만하군.', '학생들 보여 줄 사진이 되겠네.'],
      coffee: ['아메리카노면 오후가 버티지.', '오늘은 조금 진하게 부탁하지.', '커피 향이 나니 회의할 맛이 나는군.'],
      sit: ['잠깐 앉아서 생각을 정리하지.', '이 자리면 노트를 펼치기 좋군.', '앉아서 다음 실험을 그려 보지.'],
      meetingSerious: ['이 결과는 진지하게 봐야 하네.', '표본이 충분한지부터 따져 보지.', '오늘은 결론을 서두르지 마세.'],
      meetingCasual: ['부담 없이 이야기해 보게.', '막힌 부분만 편하게 말해 보게.', '오늘은 아이디어만 모아 보지.'],
      shout: ['다들 오늘 수고했네.', '오늘 세미나 잘 들었네.', '천천히 해도 끝까지 가면 되네.'],
      nag: ['그 실험 노트는 정리했나?', '초고는 오늘 안에 보냈나?', '참고문헌은 맞춰 두었나?', '읽씹은 실험 결과가 아니라네.'],
    },
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    name: '지나가던 대학원생',
    kind: 1,
    start: 2,
    lines: {
      main: ['마감이 내일인데 아직 서론이야...', '랩 가기 전에 과제만 보고 갈게.', '루나 밥은 내가 줄게.', '참고문헌 정리하다 하루가 갔네.', '오늘은 진짜 결과 그림만 뽑을게.', '코드가 어제는 됐는데 오늘은 왜 이러지.', '세미나 질문 받을까 봐 미리 읽어 둘게.', '커피 없으면 이 표는 못 끝내.', '제출 11시 59분까지가 오늘이야.', '팀플인데 나만 파일 올리고 있네.', '교수님 메일 왔는데 제목만 봐도 숨 막혀.', '오늘은 출석만 하고 도서관 가는 척할게.', '카톡 읽고 답장은 내일의 나에게.'],
      gym: ['논문 쓰다 허리 나가겠다.', '한 세트만 하고 다시 코딩.', '앉아만 있었더니 목이 굳었어.', '운동하고 가면 밤에 덜 졸리겠지.', '오늘은 하체만 하고 랩 갈게.', '헬스장 왔는데 노트북 생각이 나.', '운동은 출석이고 논문은 결석이야.'],
      oval: ['잠깐 바람 쐬고 다시 들어갈게.', '사진만 찍고 바로 랩.', '햇빛 보니까 눈이 좀 풀리네.', '여기서 오 분만 걷고 다시 쓸게.', '오늘 하늘 괜찮은데 바로 들어가야 해.', '산책이라고 해 놓고 결과는 안 나왔어.', '햇빛 충전하고 다시 밤샐게.'],
      starbucks: ['책 사러 왔다가 쿠키만 샀어.', '리프레셔 마시고 다시 랩으로!', '크로아상 부스러기 키보드에 다 들어갔다…'],
      coupa: ['라떼 수혈하고 다시 코딩.', '교수님 아직 안 오셨지?', '여기 와이파이 되면 초고 고칠게.', '미팅 전에 슬라이드만 다시 볼게.', '오늘은 자리 나면 여기서 쓸래.', '아아 말고 라떼. 오늘은 버텨야 해.', '자리 맡기고 화장실 다녀와도 되지?'],
    },
    actLines: {
      study: ['이번엔 진짜 끝낸다.', '서론만 고치고 잘게.', '이 문장 세 번째 고치는 중이야.', '맞춤법 검사기가 나보다 똑똑해.'],
      feedLuna: ['루나 밥 주고 다시 랩.', '루나야 먹고 나는 코딩한다.', '밥은 내가 줄 테니 조금만 기다려.'],
      feedKuni: ['쿠니야, 빨리 먹고 나는 간다.', '쿠니 밥그릇 채워 두고 갈게.', '쿠니도 배고프면 일을 안 하지.'],
      play: ['루나랑 5분만 놀고 갈게.', '잠깐만 놀고 진짜 다시 할게.', '오늘은 여기까지가 휴식이야.'],
      sleep: ['5분만 눈 붙일게.', '알람 맞춰 두고 잠깐 잘게.', '눈만 감았다가 바로 일어날게.', '5분이 삼십 분이 되는 마법.'],
      work: ['누워서라도 코드 볼게.', '메일만 확인하고 일어날게.', '누우니까 버그가 더 잘 보이네.'],
      reels: ['딱 한 개만 보고 다시 할게.', '이거 보고 바로 끌게.', '십 초만 보고 다시 쓴다.', '한 개만 본다던 사람이 여기 있네.'],
      upper: ['어깨 풀고 다시 쓴다.', '팔이 풀려야 키보드를 치지.', '오늘은 상체만 하고 갈게.'],
      lower: ['스쿼트하고 허리 살리자.', '다리 풀고 다시 앉을게.', '하체 하고 나면 덜 졸려.'],
      pullup: ['턱걸이 조지고 정신 차리자.', '하나만 하고 다시 랩.', '매달리기라도 하면 잠이 깨.'],
      photo: ['인증샷만 남기고 갈게.', '오늘 여기 온 기록은 남겨야지.', '사진 찍고 바로 결과 정리할게.'],
      coffee: ['라떼 없으면 못 버텨.', '오늘은 샷 추가해서 마실게.', '커피 받고 바로 코딩 들어간다.'],
      sit: ['여기 콘센트 있나?', '자리 나면 노트북 펼칠게.', '앉아서 메일부터 볼게.'],
      meetingSerious: ['이 코멘트는 진짜 고쳐야 해.', '오늘은 숫자부터 다시 보자.', '이 그림은 설명이 더 필요해.'],
      meetingCasual: ['우리 이번 주 어디까지 했지?', '막힌 부분만 편하게 말해 보자.', '오늘은 할 일만 나눠 보자.'],
      shout: ['샤갈!!! 📣', '오늘은 여기까지 하고 다시 한다!', '마감 전에 한 줄이라도 더!', '제출 버튼이 안 눌려!!!'],
      nag: ['일 안 하고 뭐 해요! 얼른 일해요! 📣', '그 초고 오늘 보내기로 했잖아요!', '실험 노트 아직 안 올렸어요?'],
    },
  },
];

function blocked(location, x, y) {
  if (x < 18 || x > 622 || y < 128 || y > 333) return true;
  if (CAFE_ITEMS[location]) return CAFE_BLOCKS.some(([left, top, right, bottom]) => x >= left && x <= right && y >= top && y <= bottom);
  if (location !== 'main') return false;
  return WALLS.some(([left, top, right, bottom]) => x >= left && x <= right && y >= top && y <= bottom)
    || Math.hypot((x - 320) / 45, (y - 209) / 25) < 1
    || (((y > 283 && y < 309) || y < 146) && Math.abs(x - 320) > 46 && Math.abs(x - 320) < 217);
}

function sceneOf(place) {
  return place === 'gym' ? 'main' : place;
}

function pickLine(lines) {
  return lines[Math.floor(Math.random() * lines.length)];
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
      bot.cafeItem = pickLine(CAFE_ITEMS[bot.place]);
      bot.pendingAction = { action, seat: -1, x: 320, y: 216, cafeItem: bot.cafeItem };
    } else if (action === 'sit' || action === 'meetingSerious' || action === 'meetingCasual') {
      const offset = bot.place === 'starbucks' ? 10 : 0;
      const seat = freeSeat(CAFE_SEATS.map((item) => item.id + offset), bot.spec.id);
      if (seat == null) return false;
      const spot = CAFE_SEATS.find((item) => item.id + offset === seat);
      bot.pendingAction = { action, seat, x: spot.x, y: spot.y };
    } else if (action === 'reels') {
      return beginStand(bot, 'reels');
    } else if (action === 'nag' || action === 'shout') {
      const guest = db.prepare("SELECT name FROM guests WHERE id LIKE 'pub:%' AND id NOT IN (?, ?) AND location = ? AND t >= ? ORDER BY t DESC").get(
        'pub:' + BOTS[0].id, 'pub:' + BOTS[1].id, bot.location, now() - 18000,
      );
      const line = pickLine(bot.spec.actLines[action]);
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
    say(bot, pickLine(bot.spec.actLines[pending.action] || bot.spec.lines[bot.place]));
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
      bot.x = CAFE_ITEMS[bot.place] ? 300 : 250;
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
        bot.cafeItem = CAFE_ITEMS[bot.location] ? bot.cafeItem : '';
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
        cafeItem: CAFE_ITEMS[bot.location] ? bot.cafeItem : '',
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
