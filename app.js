// Palm Quad 동작입니다.
// 배경 그림, 캐릭터 이동, 채팅, 할 일을 이 파일에서 처리합니다.

const $ = (s) => document.getElementById(s),
  W = 640,
  H = 360,
  bg = document.createElement("canvas");
bg.width = 1000;
bg.height = 600;
let c = bg.getContext("2d");
c.translate(180, 120);
let seed = 75,
  R = (n) => Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
const dark = "#522f34",
  wood = "#a0573b",
  gold = "#f4b561",
  white = "#fffae4";
// 픽셀 그림을 그리는 기본 도구입니다.
function r(x, y, w, h, k) {
  c.fillStyle = k;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function e(x, y, a, b, k) {
  for (let j = -b; j <= b; j++) {
    let l = Math.round(a * Math.sqrt(1 - (j * j) / (b + 0.4) ** 2));
    r(x - l, y + j, l * 2 + 1, 1, k);
  }
}
function box(x, y, w, h, k, l = dark) {
  r(x, y, w, h, l);
  r(x + 1, y + 1, w - 2, h - 2, k);
}
function oval(x, y, a, b, k, l = dark) {
  e(x, y, a, b, l);
  e(x, y, a - 1, b - 1, k);
}
function shadow(x, y, a, b) {
  e(x, y, a, b, "#582b382d");
}
function paintPixelCanvas(canvas, paint) {
  const previous = c;
  try {
    c = canvas.getContext("2d"); c.clearRect(0,0,canvas.width,canvas.height);
    c.imageSmoothingEnabled = false;
    paint();
  } finally { c = previous; }
}
function at(x, y, f, s = 1) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(s, s);
  f();
  c.restore();
}
// Store sign positions with the cached scene. Lettering is rendered at display resolution.
const sceneSigns = new WeakMap();
function sign(x, y, text, color, size, weight = 800, family = "system-ui, sans-serif") {
  if (!sceneSigns.has(c.canvas)) sceneSigns.set(c.canvas, []);
  sceneSigns.get(c.canvas).push({ x, y, text, color, size, weight, family });
}
function label(x, y, t, k, size = 7) {
  c.fillStyle = k;
  c.textAlign = "center";
  c.font = "bold " + size + "px monospace";
  c.fillText(t, x, y);
}
// 하늘, 구름, 먼 산을 배경 캔버스에 그립니다.
r(-180, -120, 1000, 600, "#80cff6");
for (let i = 0; i < 8; i++) r(-180, 8 + i * 10, 1000, 10, "hsl(196,90%," + (75 + i * 2) + "%)");
for (let x = -170; x < 800; x += 85 + R(80)) {
  let y = 20 + R(35);
  for (let j = 0; j < 8; j++) {
    let a = 5 + R(14);
    e(x + j * 7, y - a / 2, a, Math.ceil(a / 2), white);
  }
  r(x - 20, y + 2, 85, 2, white);
}
for (let y of [68, 82, 94])
  for (let i = -180; i < 830; i += 10)
    e(i, y + R(10), 30, 12 + R(13), y == 68 ? "#80b7b1" : y == 82 ? "#589b83" : "#407963");
// 건물 지붕과 뒤쪽 회랑을 그립니다.
function roof(x, y, w, h) {
  for (let j = 0; j < h; j++) {
    let b = j * 2;
    r(x - b, y + j, w + b * 2, 1, ["#a54035", "#eb6f44", "#d35234", "#bc4333"][j % 4]);
    for (let a = x - b; a < x + w + b - 3; a += 6) r(a, y + j, 2, 1, j % 4 ? "#f78951" : "#9c3830");
  }
  r(x - h * 2, y + h, w + h * 4, 2, "#763932");
  r(x - h * 2, y + h + 2, w + h * 4, 1, "#ffcc83");
}
at(320, 0, () => {
  box(-14, 29, 29, 60, "#f7c886", "#994d3c");
  r(7, 30, 7, 55, "#c58655");
  for (let i = -10; i < 11; i += 6) {
    r(i, 37, 3, 13, "#683635");
    r(i + 1, 36, 1, 1, dark);
    r(i, 55, 2, 16, "#d99557");
  }
  for (let y of [32, 51, 72]) {
    r(-16, y, 33, 3, "#a0533e");
    r(-16, y, 33, 1, "#ffeba3");
  }
  e(0, 28, 12, 12, "#a94132");
  e(-2, 26, 9, 9, "#e76a42");
  r(-1, 10, 2, 7, wood);
  r(-1, 10, 8, 4, "#bd3534");
  roof(-12, 26, 25, 4);
});
for (let x = -190; x < 820; x += 34) {
  r(x, 80, 34, 38, "#efba75");
  for (let j = 0; j < 3; j++) r(x, 90 + j * 8, 34, 1, "#d39a64");
  for (let a = 0; a < 3; a++) {
    let k = ["#bd7451", "#ffdb90", "#663e40"][a];
    e(x + 17, 103, 15 - a * 2, 15 - a * 2, k);
    r(x + 2 + a * 2, 103, 31 - 4 * a, 15, k);
  }
  r(x + 9, 103, 16, 14, "#453645");
  r(x + 11, 106, 12, 10, "#805146");
  r(x + 16, 105, 2, 12, dark);
  for (let y of [98, 112]) {
    r(x - 4, y, 9, 4, "#b37048");
    r(x - 4, y, 9, 2, "#ffdf98");
  }
}
roof(-180, 69, 1000, 13);
// 잔디, 길, 나무, 꽃을 그립니다.
r(-180, 117, 1000, 380, "#98cf60");
for (let i = 0; i < 9500; i++) {
  let x = R(1000) - 180,
    y = 117 + R(360);
  r(x, y, R(4) + 1, 1, ["#b4df6c", "#7dbc56", "#8ec45a", "#cae977"][i % 4]);
  if (i % 6 == 0) {
    r(x, y - 2, 1, 2, "#6aad51");
    r(x + 2, y - 1, 1, 2, "#6aad51");
  }
}
function path(x, y, w, h) {
  r(x, y, w, h, "#edc486");
  for (let i = 0; i < (w * h) / 35; i++)
    r(x + R(w - 4), y + R(h), 2 + R(3), 1, i % 2 ? "#dca46e" : "#ffdf9c");
}
path(-180, 117, 1000, 19);
path(-180, 195, 1000, 36);
path(284, 128, 72, 360);
function bush(x, y, a = 15) {
  shadow(x, y, a + 3, 4);
  e(x, y - 5, a, 8, "#276049");
  for (let j = 0; j < 28; j++) {
    let u = R(a * 2 - 6) - a + 3,
      v = R(9);
    e(x + u, y - 4 - v, 3 + R(3), 3, ["#378054", "#55a14e", "#83bf4c"][(v / 3) | 0]);
    r(x + u, y - 6 - v, 2, 1, "#afd855");
  }
}
function flowers(x, y, n) {
  for (let i = 0; i < n; i++) {
    let a = x + R(34) - 17,
      b = y + R(9);
    r(a, b, 1, 4, "#468942");
    r(a - 2, b + 2, 2, 1, "#398249");
    let k = [white, "#ff7365", "#ffbd36", "#ff97aa"][i % 4];
    r(a - 2, b - 1, 5, 2, k);
    r(a - 1, b - 2, 3, 4, k);
    r(a, b - 1, 1, 1, wood);
  }
}
for (let x = -150; x < 810; x += 25) if (Math.abs(x - 320) > 43) bush(x, 126, 18);
for (let x of [26, 77, 563, 614])
  for (let y of [176, 270, 345]) {
    bush(x, y, 21);
    flowers(x, y - 6, 12);
  }
function palm(x, y, h) {
  shadow(x, y, 26, 6);
  for (let j = 0; j < h; j += 5) {
    let s = Math.round(4 * Math.sin((j / h) * 3)),
      w = j < 10 ? 14 : 10;
    box(x + s - w / 2, y - j - 6, w, 8, "#a55b36", "#713832");
    r(x + s - w / 2 + 1, y - j - 5, 4, 4, "#dd8b48");
    r(x + s - w / 2 + 1, y - j - 5, w - 2, 1, "#f6b957");
  }
  at(x, y - h, () => {
    for (let d of [-1, 1]) {
      c.save();
      c.scale(d, 1);
      for (let [a, b, z] of [
        [23, 28, 12],
        [43, 11, 13],
        [38, -6, 12],
        [23, -21, 10],
        [9, -25, 5],
      ]) {
        for (let j = a; j >= 0; j--) {
          let t = j / a,
            Y = Math.round(t * b - z * 4 * t * (1 - t)),
            L = Math.floor(Math.sin(t * 3.14) * 8) + 2 + (j % 5 ? 2 : -1);
          r(j, Y, 1, L + 2, "#185641");
          r(j, Y, 1, L, "#27834b");
          r(j, Y, 1, L * 0.6, b > 0 ? "#51ad48" : "#7fc748");
          r(j, Y, 1, 1, "#c0de54");
        }
      }
      c.restore();
    }
    for (let i = -1; i <= 1; i++) oval(i * 5, i == 0 ? 5 : 1, 4, 4, wood);
  });
}

for (let x of [48, 147, 493, 592]) palm(x, 149, x == 147 || x == 493 ? 79 : 65);
// 마당 바닥, 울타리, 책상, 침대를 그립니다.
box(102, 138, 436, 163, wood);
box(102, 138, 436, 156, gold);
for (let i = 0; i < 17; i++)
  for (let x = 104 - (i % 2) * 27; x < 536; x += 54) {
    let a = Math.max(x, 104),
      w = Math.min(536, x + 54) - a,
      y = 139 + i * 9;
    r(a, y, w, 9, "#ce8854");
    r(a, y, w - 1, 8, ["#f6bf7e", "#f4b879", "#efb074"][R(3)]);
    r(a, y, w - 1, 1, "#ffda94");
    for (let j = 0; j < 5; j++) r(a + R(w - 10), y + 2 + R(6), R(9) + 1, 1, "#e8a465");
  }
for (let i = 0; i < 3; i++) {
  box(277 - i * 3, 293 + i * 5, 86 + 6 * i, 7, wood);
  r(278 - 3 * i, 294 + i * 5, 84 + i * 6, 3, gold);
}
function fence(x, y, n) {
  box(x, y - 13, n * 20, 6, wood);
  r(x + 1, y - 12, n * 20 - 1, 2, gold);
  for (let j = 0; j <= n; j++) {
    box(x + j * 20 - 3, y - 17, 7, 18, wood);
    box(x + j * 20 - 4, y - 18, 9, 5, gold);
  }
}
for (let x of [106, 374]) {
  fence(x, 142, 8);
  fence(x, 293, 8);
  for (let a = x + 8; a < x + 155; a += 31) {
    bush(a, 309);
    flowers(a, 304, 10);
  }
}
function plant(x, y) {
  shadow(x, y, 11, 3);
  box(x - 6, y - 10, 13, 11, "#cb5940");
  box(x - 8, y - 12, 17, 5, "#ef854d");
  r(x - 4, y - 7, 3, 6, "#ffae65");
  for (let i of [-6, 6, 0]) {
    oval(x + i, y - 16 - (i ? 0 : 5), 4, 7, "#439752", "#275446");
    r(x + i - 2, y - 20 - (i ? 0 : 5), 2, 5, "#a1d954");
  }
}
for (let x of [114, 249, 391, 526]) for (let y of [158, 278]) plant(x, y);
function shelf(x, y) {
  shadow(x, y, 26, 5);
  box(x - 24, y - 28, 49, 30, wood);
  r(x - 22, y - 27, 45, 2, gold);
  for (let j of [-13, -2]) {
    r(x - 21, y + j - 10, 43, 10, dark);
    for (let i = -20; i < 20; i += 4) {
      let h = 6 + R(5);
      r(x + i, y + j - h, 3, h, ["#e5764f", "#82bc9c", "#ffd07d", "#7198bb", "#f2dda8"][R(5)]);
      r(x + i, y + j - 3, 3, 1, white);
    }
    r(x - 22, y + j, 45, 1, gold);
  }
}
shelf(181, 149);
shelf(459, 149);
let seats = [],
  walls = [];
function chair(x, y) {
  seats.push([x, y]);
  shadow(x, y + 2, 12, 4);
  for (let a of [-8, 5]) box(x + a, y - 5, 4, 10, wood);
  box(x - 10, y - 17, 21, 15, wood);
  box(x - 8, y - 15, 17, 8, "#bd4533");
  box(x - 11, y - 9, 23, 10, wood);
  box(x - 9, y - 9, 19, 8, "#ee7950");
  r(x - 8, y - 8, 17, 2, "#ffac69");
}
function book(x, y) {
  for (let i of [-1, 0]) {
    box(x + i * 8, y, 9, 10, "#ffe8b0", wood);
    r(x + i * 8 + 1, y, 7, 8, white);
    for (let j of [2, 4, 6]) r(x + i * 8 + 2, y + j, 5, 1, "#c69262");
  }
}
function mug(x, y) {
  box(x + 2, y - 4, 4, 4, white);
  box(x - 3, y - 6, 7, 8, white);
  r(x - 2, y - 5, 5, 2, wood);
}
function desk(x, y) {
  walls.push([x - 25, y - 19, x + 25, y + 2]);
  shadow(x, y, 27, 5);
  for (let a of [-22, 17]) box(x + a, y - 10, 6, 15, wood);
  box(x - 26, y - 22, 53, 19, wood);
  box(x - 26, y - 24, 53, 17, "#d98749");
  r(x - 25, y - 23, 51, 2, gold);
  r(x - 25, y - 9, 51, 1, "#ffcb7d");
  book(x, y - 19);
  mug(x + 16, y - 13);
  oval(x - 17, y - 15, 5, 2, "#355956");
  r(x - 18, y - 29, 3, 14, dark);
  e(x - 17, y - 24, 5, 3, "#ffed88");
  oval(x - 17, y - 28, 7, 5, "#338779");
  r(x - 24, y - 26, 15, 2, "#ffdb72");
  r(x - 20, y - 31, 5, 1, "#89d8ac");
  chair(x, y + 17);
}
for (let y of [188, 250]) for (let x of [148, 215]) desk(x, y);
for (let [a, b, k] of [
  [68, 48, "#ac4435"],
  [66, 46, "#ffda8b"],
  [63, 43, "#cb5439"],
  [57, 38, "#ea8951"],
  [55, 36, "#c24a39"],
])
  e(320, 211, a, b, k);
for (let i = 0; i < 40; i++) {
  let a = (i * Math.PI) / 20;
  e(320 + 60 * Math.cos(a), 211 + 40 * Math.sin(a), 1, 1, "#ffcb77");
}
for (let i of [-1, 1]) {
  chair(320 + 24 * i, 179);
  chair(320 + 52 * i, 214);
}
shadow(320, 215, 44, 21);
oval(320, 209, 44, 26, wood);
oval(320, 203, 44, 26, "#f3b469");
e(320, 203, 41, 24, "#d88446");
e(320, 202, 40, 23, "#ed9f55");
for (let j = -2; j <= 2; j++) {
  let a = Math.floor(Math.sqrt(1 - (j / 3) ** 2) * 39);
  r(320 - a, 202 + j * 8, a * 2, 1, "#d88b49");
}
book(299, 202);
book(340, 193);
mug(298, 198);
mug(341, 214);
plant(320, 205);
chair(296, 248);
chair(344, 248);
for (let y of [202, 267])
  for (let x of [427, 490]) {
    let k = ["#779ed3", "#e3777e", "#63b7a1", "#ab8aca"][seats.length - 10];
    seats.push([x, y - 25]);
    walls.push([x - 18, y - 42, x + 18, y + 1]);
    shadow(x, y, 21, 5);
    box(x - 19, y - 48, 39, 48, wood);
    for (let a of [-20, 15]) box(x + a, y - 51, 6, 55, wood);
    box(x - 17, y - 41, 35, 37, white);
    box(x - 12, y - 40, 25, 10, "#fffdf6", "#d39b68");
    box(x - 17, y - 29, 35, 27, k);
    r(x - 16, y - 28, 33, 5, white);
    r(x - 14, y - 23, 3, 18, "#ffffff50");
    r(x + 12, y - 23, 4, 20, "#46294d35");
    for (let a of [-7, 0, 7]) {
      r(x + a - 1, y - 15, 3, 1, white);
      r(x + a, y - 16, 1, 3, white);
    }
    box(x - 20, y - 6, 41, 8, wood);
    r(x - 19, y - 5, 39, 2, gold);
  }
for (let x of [63, 577]) {
  if (x === 63) palm(x, 269, 85);
  palm(x, 377, 71);
}
for (let x of [199, 442]) palm(x, 392, 62);
for (let x of [271, 369]) {
  box(x - 2, 266, 5, 26, dark);
  box(x - 6, 254, 13, 15, "#ffbf52");
  r(x - 4, 256, 8, 9, "#fff4ae");
  box(x - 8, 251, 17, 5, "#426455");
  box(x - 4, 248, 9, 4, "#426455");
}
// 동쪽 산책로와 야외 헬스장을 그립니다.
const gymArea = { left: 536, top: 134, right: 632, bottom: 302 },
  gymSpots = [[560, 278], [608, 278]],
  workoutDuration = { upper: 1660, lower: 2150, pullup: 2400 };
path(535, 210, 94, 19);
for (let a = 538; a < 629; a += 9) {
  r(a, 211, 7, 1, white);
  r(a, 227, 7, 1, white);
}
box(536, 191, 97, 112, "#b46043");
box(538, 193, 93, 108, "#c8a675");
box(541, 197, 87, 101, "#56988c", "#ffe6aa");
for (let y of [207, 292]) r(545, y, 79, 1, white);
r(584, 232, 1, 61, white);
for (let [x, y] of gymSpots) {
  box(x - 17, y - 19, 35, 32, "#38626a");
  r(x - 15, y - 17, 31, 2, "#6eadac");
  r(x - 15, y + 9, 31, 1, "#6eadac");
  pullupRig(x, y);
}
box(538, 141, 93, 58, "#fac582");
r(540, 147, 89, 10, "#c8824a");
roof(546, 134, 77, 7);
box(562, 147, 45, 17, "#a43638");
sign(584, 160, "GYM", white, 12);
for (let a of [544, 606]) {
  box(a, 168, 19, 22, "#447589");
  r(a + 2, 170, 15, 6, "#96d4db");
  r(a + 9, 169, 1, 20, white);
  r(a + 1, 177, 17, 1, white);
  r(a - 1, 190, 21, 2, wood);
}
box(574, 168, 22, 31, "#5b3c42");
for (let a of [576, 585]) {
  box(a, 170, 8, 27, "#58969e");
  r(a + 1, 171, 6, 7, "#b3e3d7");
  r(a + 2, 185, 3, 2, gold);
}
for (let j = 0; j < 3; j++) box(571 - j * 2, 197 + j * 3, 28 + 4 * j, 4, "#ffe3ad", wood);
walls.push([538, 141, 631, 199]);
for (let [x, y] of gymSpots)
  for (let d of [-1, 1]) walls.push([x + d * 19 - 2, y - 3, x + d * 19 + 2, y + 4]);
function pullupRig(x, y) {
  for (let d of [-1, 1]) {
    box(x + d * 19 - 2, y - 45, 5, 49, "#7d96a2", "#303c4a");
    r(x + d * 19 - 1, y - 43, 1, 44, "#d4e6dc");
    box(x + d * 19 - 6, y + 2, 13, 3, "#303c4a");
  }
  box(x - 21, y - 46, 43, 5, "#a6bec5", "#303c4a");
  for (let d of [-1, 1]) r(x + d * 12 - 3, y - 45, 7, 3, "#334a50");
}
function foodBowl(x, y, full = true) {
  shadow(x, y + 2, 10, 2);
  oval(x, y, 9, 4, "#d77c66");
  oval(x, y - 2, 8, 3, "#ffe8bc");
  e(x, y - 2, 6, 2, "#985837");
  if (full)
    for (let [a, b] of [[-4, -3], [0, -4], [3, -2], [-1, -1]])
      r(x + a, y + b, 2, 2, gold);
}
function dumbbell(x, y) {
  box(x - 15, y - 2, 31, 5, "#a9becb");
  for (let d of [-1, 1]) {
    box(x + 10 * d - 2, y - 6, 5, 13, "#313748");
    box(x + 14 * d - 1, y - 4, 3, 9, "#627394");
    r(x + 10 * d - 1, y - 5, 2, 2, "#abbccc");
  }
}
// NPC appearance follows its stable ID, so server bots and public visitors match.
// Kinds 5–6 belong to campus NPCs. The customizable player uses 7.
const characterColors = ["#ffa9c8", "#c8e779", "#77d4ed", "#f5c0db", "#c8a8e6", "#d9ac7e", "#efc28f", "#f4bc92"];
function appearanceOf(p) {
  const uid = p.uid || p.id?.slice(0, 10);
  return uid === "22222222-2" ? 5 : uid === "11111111-1" ? 6 : p.kind;
}
function characterName(p) { return ["푸린", "치코리타", "꼬부기", "뮤", "메타몽", "이브이", "오박사", "사람"][appearanceOf(p)]; }
function characterLabelHeight(p) { return (p.kind===7 ? 44+Math.ceil((p.human?.height??5)*.8) : 40) + (p.outfit?.cap ? 6 : 0); }
function pixelShape(points, color) {
  // Scan each row rather than smoothing polygon edges on the pixel canvas.
  const top = Math.min(...points.map(p => p[1])), bottom = Math.max(...points.map(p => p[1]));
  for (let y = top; y < bottom; y++) {
    const intersections = [];
    for (let i = 0; i < points.length; i++) {
      const a = points[i], b = points[(i + 1) % points.length], scan = y + 0.5;
      if ((a[1] <= scan && b[1] > scan) || (b[1] <= scan && a[1] > scan))
        intersections.push(a[0] + (scan - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
    }
    intersections.sort((a, b) => a - b);
    for (let i = 0; i + 1 < intersections.length; i += 2) {
      const left = Math.ceil(intersections[i]);
      r(left, y, Math.ceil(intersections[i + 1]) - left, 1, color);
    }
  }
}
function eeveeSprite(b, sleep, hideFeet) {
  const fur = "#d9ac7e", light = "#edc799", shade = "#bf8d64", cream = "#fff0d1", edge = dark;
  at(0, Math.round(b / 2), () => {
    oval(15,-9,8,7,fur,edge);
    pixelShape([[16,-15],[22,-22],[23,-14],[21,-10],[18,-8],[16,-10],[13,-11]],cream);
    e(13,-6,5,3,shade);
  });
  oval(0,-7,9,7,fur,edge); e(-2,-9,6,4,light);
  if (!hideFeet) for (const side of [-1,1]) oval(side*6,-1+side*b,4,2,fur,edge);
  // Short, softly tapered ears and a round face match the other chibi guests.
  pixelShape([[-10,-20],[-14,-34],[-13,-37],[-10,-35],[-4,-24]],edge);
  pixelShape([[-9,-22],[-12,-33],[-12,-34],[-10,-32],[-6,-24]],fur);
  pixelShape([[-9,-24],[-11,-32],[-8,-28],[-7,-24]],"#997257");
  pixelShape([[5,-23],[12,-36],[15,-37],[15,-33],[11,-21]],edge);
  pixelShape([[7,-24],[12,-33],[13,-34],[13,-31],[10,-23]],fur);
  pixelShape([[9,-24],[12,-31],[11,-26]],"#997257");
  oval(0,-9,10,5,cream,edge);
  for (const [x,y] of [[-7,-9],[-3,-7],[2,-7],[7,-9]]) e(x,y,4,3,cream);
  e(-3,-10,4,2,"#fff9e9");
  oval(0,-19,12,10,fur,edge); e(-2,-21,9,7,light);
  e(0,-28,3,2,light); r(-2,-30,2,2,light);
  for (const side of [-1,1]) {
    const x=side*5;
    if (sleep) { r(x-2,-19,4,1,edge); r(x-1,-18,2,1,edge); }
    else {
      oval(x,-20,3,4,"#fff9ed",edge);
      e(x,-19,2,3,"#6f5140"); r(x-1,-22,2,2,"#ffffff"); r(x,-17,2,1,"#d8aa76");
    }
    e(side*9,-15,2,1,"#e6a393");
  }
  r(0,-16,1,1,edge); r(-2,-13,2,1,edge); r(0,-12,2,1,edge); r(2,-13,1,1,edge);
}
function mewSprite(b, sleep, hideFeet) {
  const pink = "#f5c0db", light = "#ffe1ed", shade = "#dda0c4", edge = dark;
  const tail = [[7,-5],[16,-4],[23,-9],[24,-17],[20,-22],[16,-20]];
  at(0, Math.round(b/2), () => {
    for (const [radius,color] of [[2,edge],[1,pink]]) {
      for (let i=1;i<tail.length;i++) {
        const [x0,y0]=tail[i-1],[x1,y1]=tail[i],n=Math.ceil(Math.hypot(x1-x0,y1-y0));
        for(let j=0;j<=n;j++) e(x0+(x1-x0)*j/n,y0+(y1-y0)*j/n,radius,radius,color);
      }
    }
    oval(16,-20,2,3,pink,edge); e(16,-21,1,1,light);
  });
  oval(0,-8,7,8,pink,edge); e(-1,-8,5,6,light);
  if(!hideFeet) for(const side of [-1,1]) oval(side*6,-1+side*b,4,3,pink,edge);
  for(const side of [-1,1]) oval(side*8,-10,3,2,pink,edge);
  pixelShape([[-10,-22],[-11,-32],[-8,-33],[-3,-26],[4,-26],[9,-33],[12,-31],[11,-21]],edge);
  pixelShape([[-9,-24],[-9,-30],[-7,-29],[-4,-25],[5,-25],[9,-30],[10,-29],[10,-24]],pink);
  r(-8,-29,2,3,shade); r(8,-29,2,3,shade);
  oval(0,-20,11,9,pink,edge); e(-2,-23,8,5,light);
  for(const side of [-1,1]) {
    const x=side*5;
    if(sleep) {r(x-2,-20,4,1,edge);r(x-1,-19,2,1,edge);}
    else {
      oval(x,-20,3,4,"#fffafa",edge);e(x,-19,2,3,"#428eb8");
      r(x-1,-22,2,2,"#ffffff");r(x,-17,2,1,"#8fdaed");
    }
    e(side*8,-15,2,1,"#eea0bd");
  }
  r(-2,-14,1,1,edge);r(-1,-13,3,1,edge);r(2,-14,1,1,edge);
}
function dittoSprite(b, sleep) {
  const purple="#c8a8e6", light="#e7cff7", edge=dark;
  const wobble=Math.round(b/2);
  pixelShape([[-13,0],[-15,-3],[-13,-8],[-14,-13],[-11,-17],[-9,-23],[-5,-24],[-1,-21],[4,-22],[8,-20],[10,-15],[14,-12],[15,-7],[13,-3],[14,0],[9,2],[4,0],[-1,2],[-6,0],[-10,2]],edge);
  pixelShape([[-12,-1],[-13,-3],[-11,-8],[-12,-13],[-9,-16],[-7,-21],[-5,-22],[-1,-19],[4,-20],[6,-18],[8,-14],[12,-11],[13,-7],[11,-3],[12,-1],[9,0],[4,-2],[-1,0],[-6,-2],[-10,0]],purple);
  e(-5,-17,4,3,light);e(0,-15,6,4,purple);r(-10,-10,2,4,"#dfc1f3");
  for(const side of [-1,1]) {
    if(sleep)r(side*4-1,-12+wobble,3,1,"#604c76");
    else r(side*4,-13+wobble,1,2,"#604c76");
    e(side*8,-9+wobble,2,1,"#d99cce");
  }
  r(-4,-9+wobble,1,2,"#705080");r(-3,-7+wobble,6,1,"#705080");r(3,-9+wobble,1,2,"#705080");
}
function professorSprite(b, sleep, hideFeet, holdingBooks) {
  const skin = "#efc28f", coat = "#f4f1e5", edge = dark, hair = "#b6ad83";
  if (!hideFeet) for (const side of [-1,1]) {
    box(side*5-3,-11,7,11+side*b,"#c99e53",edge);
    r(side*5-2,-9,2,8,"#e3be78");
    oval(side*5,-1+side*b,5,2,"#684538",edge);
    r(side*5-3,-2+side*b,5,1,"#936747");
  }
  pixelShape([[-6,-29],[-12,-26],[-14,-19],[-11,-10],[-10,-5],[11,-5],[12,-15],[15,-19],[12,-26],[6,-29]],edge);
  pixelShape([[-6,-27],[-11,-25],[-12,-19],[-9,-12],[-9,-7],[10,-7],[10,-16],[13,-20],[10,-25],[6,-27]],coat);
  box(-5,-27,11,17,"#ae4944",edge); r(-3,-25,3,13,"#c4574d");
  r(-4,-12,9,2,"#66523c"); box(-1,-12,3,3,"#f2d680",edge);
  pixelShape([[-7,-28],[-4,-26],[-2,-18],[-6,-21],[-5,-24],[-9,-24]],"#c3c7c0");
  pixelShape([[7,-28],[4,-26],[2,-18],[6,-21],[5,-24],[9,-24]],"#c3c7c0");
  r(-8,-18,3,10,"#ffffff"); r(7,-18,2,10,"#d4d7cc");
  r(-8,-13,4,1,"#939e96"); r(5,-13,4,1,"#939e96");
  box(-3,-32,7,7,skin,edge);
  oval(-8,-36,3,3,skin,edge); oval(8,-36,3,3,skin,edge);
  box(-8,-43,17,15,skin,edge); r(-6,-40,12,11,"#f4d09a");
  pixelShape([[-8,-36],[-11,-47],[-7,-47],[-10,-51],[1,-50],[9,-47],[10,-39],[7,-36],[6,-43],[3,-41],[1,-45],[-2,-43],[-5,-45],[-5,-38]],edge);
  pixelShape([[-8,-41],[-9,-46],[-5,-46],[-7,-49],[1,-48],[8,-46],[8,-41],[6,-44],[3,-43],[1,-47],[-2,-45],[-6,-47],[-6,-41]],hair);
  r(-5,-48,8,1,"#d9d1ac");
  for (const side of [-1,1]) {
    r(side*4-2,-41,4,2,"#66523e");
    if (sleep) r(side*4-1,-36,3,1,edge);
    else { r(side*4-1,-38,3,4,"#fff9e8"); r(side*4,-38,2,4,"#443b34"); r(side*4,-38,1,1,"#fff9e8"); }
  }
  r(0,-35,2,2,"#c28b64"); r(-3,-31,6,1,edge); r(-2,-30,4,1,"#fff2d2");
  oval(-11,-15,3,3,skin,edge);
  if (holdingBooks) {
    for (const [y,color] of [[-21,"#688a69"],[-25,"#a25748"],[-29,"#466a78"]]) {
      box(7,y,14,4,color,edge); r(8,y+1,10,2,"#fff2cf"); r(8,y+3,12,1,color);
    }
    oval(13,-18,4,3,skin,edge); r(13,-22,2,4,skin);
  } else oval(11,-15,3,3,skin,edge);
}
// Five selectable characters, plus Eevee and Professor Oak for the campus NPCs.
function drawRawSprite(k, b = 0, sleep = false, hideFeet = false, holdingProps = true) {
  if (k === 3) return mewSprite(b, sleep, hideFeet);
  if (k === 4) return dittoSprite(b, sleep);
  if (k === 5) return eeveeSprite(b, sleep, hideFeet);
  if (k === 6) return professorSprite(b, sleep, hideFeet, holdingProps);
  const p = ["#ffa9c8", "#c8e779", "#77d4ed"][k],
    sh = ["#e16c99", "#82b953", "#399bbf"][k];
  if (k == 2) {
    oval(10, -7, 6, 5, p);
    e(11, -7, 3, 3, sh);
    r(10, -8, 3, 2, p);
    oval(3, -9, 9, 8, "#af6340");
    oval(2, -9, 8, 7, white);
  }
  if (!hideFeet) for (let d of [-1, 1]) oval(d * 6, -2 + d * b, 4, 2, p);
  if (k == 0) {
    for (let d of [-1, 1]) {
      for (let j = 0; j < 10; j++) {
        let x = d * (10 - j * 0.32);
        r(x - j / 2 - 1, -24 + j, j + 3, 1, dark);
        if (j > 1) r(x - j / 2, -24 + j, j + 1, 1, p);
        if (j > 3) r(x - j / 2 + 2, -24 + j, j - 2, 1, "#35263b");
      }
    }
    oval(0, -12, 12, 11, sh);
    e(0, -13, 11, 9, p);
    oval(0, -21, 5, 4, p);
    e(1, -20, 3, 2, sh);
    e(2, -21, 3, 2, p);
    r(-3, -24, 4, 1, "#ffdae3");
  } else if (k == 1) {
    oval(3, -7, 8, 6, sh);
    oval(0, -12, 9, 10, p);
    for (let i of [-6, -2, 3, 7])
      oval(i, -6 + Math.round(2 - (i * i) / 24), 2, 2, "#489650", "#305846");
    for (let j = 0; j < 15; j++) {
      let y = -22 - Math.round(j * 0.7),
        h = Math.round(Math.sin(j * 0.22) * 3);
      r(j, y - h, 1, 2 * h + 2, "#24583f");
      r(j, y - h + 1, 1, h * 2, "#5fb64a");
      r(j, y, 1, h, "#378f44");
    }
  } else {
    oval(-1, -7, 7, 6, "#ffe29a");
    r(-5, -6, 10, 1, "#bc8549");
    r(-1, -9, 1, 7, "#bc8549");
    oval(-1, -17, 10, 9, p);
    e(-3, -12, 8, 3, p);
    r(-6, -24, 5, 1, "#cbf8ff");
  }
  for (let d of [-1, 1]) {
    if (k != 1) oval(d * 10, -7, 3, 3, p);
    let x = d * 5 - (k == 2 ? 1 : 0),
      y = k == 2 ? -17 : -12;
    if (sleep) r(x - 2, y, 5, 1, dark);
    else {
      oval(x, y, k == 0 ? 3 : 2, 4, white);
      e(x, y, 2, 3, k ? "#5c2942" : "#14607b");
      r(x - 1, y - 2, 2, 2, "white");
      r(x, y + 2, 2, 1, k ? "#df7e85" : "#60dfef");
    }
    r(x - 1, y + 4, 3, 1, "#f18587");
  }
  let y = k == 2 ? -12 : -8;
  r(-1, y, 3, 1, dark);
  r(-2, y - 1, 1, 1, dark);
  r(2, y - 1, 1, 1, dark);
}
// Keep every character at Jigglypuff's 26-pixel standing height. Raster scaling
// preserves hard pixel edges; sharing this renderer also keeps icons and poses in sync.
const spriteFrames = new Map(), spriteSizes = new Map(), scaledSpriteFrames = new Map();
function spriteFrame(k, b, sleep, hideFeet, holdingProps) {
  const key = [k, b, sleep, hideFeet, holdingProps].join(":");
  if (!spriteFrames.has(key)) {
    const frame = document.createElement("canvas"), previous = c;
    frame.width = frame.height = 80;
    c = frame.getContext("2d");
    try { at(40, 60, () => drawRawSprite(k, b, sleep, hideFeet, holdingProps)); }
    finally { c = previous; }
    spriteFrames.set(key, frame);
  }
  return spriteFrames.get(key);
}
function spriteSize(k) {
  if (!spriteSizes.has(k)) {
    const data = spriteFrame(k, 0, false, false, true).getContext("2d").getImageData(0, 0, 80, 80).data;
    let left = 80, right = 0, top = 80, bottom = 0;
    for (let y = 0; y < 80; y++) for (let x = 0; x < 80; x++) if (data[(y * 80 + x) * 4 + 3]) {
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, y); bottom = Math.max(bottom, y);
    }
    const height = k === 0 ? bottom - top + 1 : spriteSize(0).height;
    const scale = height / (bottom - top + 1);
    spriteSizes.set(k, { x: left, y: top, w: right - left + 1, h: bottom - top + 1,
      height, scale, left: Math.round((left - 40) * scale), width: Math.round((right - left + 1) * scale) });
  }
  return spriteSizes.get(k);
}
function sprite(k, b = 0, sleep = false, hideFeet = false, holdingProps = true, outfit, human) {
  if(k===7)return humanArt.draw(human,outfit,b,sleep,hideFeet);
  if (outfit && k < 5 && Object.keys(outfit).length) {
    drawDressedSprite(k, Math.round(b), sleep, hideFeet, outfit);
    return;
  }
  b = Math.round(b);
  const size = spriteSize(k), key = [k, b, sleep, hideFeet, holdingProps].join(":");
  if (!scaledSpriteFrames.has(key)) {
    const frame = spriteFrame(k, b, sleep, hideFeet, holdingProps), scaled = document.createElement("canvas");
    scaled.width = size.width; scaled.height = size.height + Math.max(1, Math.round(4 * size.scale));
    const context = scaled.getContext("2d"); context.imageSmoothingEnabled = false;
    context.drawImage(frame, size.x, size.y, size.w, size.h, 0, 0, size.width, size.height);
    // Walking feet may extend below the idle silhouette; preserve the whole step.
    if (b) context.drawImage(frame, size.x, size.y + size.h, size.w, 4, 0, size.height, size.width, scaled.height - size.height);
    // A reduction can drop thin contour pixels. Restore one solid outline in the
    // same color as Jigglypuff, without changing the silhouette's size.
    const pixels = context.getImageData(0, 0, scaled.width, scaled.height), data = pixels.data;
    const opaque = (x, y) => x >= 0 && x < scaled.width && y >= 0 && y < scaled.height && data[(y * scaled.width + x) * 4 + 3];
    const color = dark.slice(1).match(/../g).map(value => parseInt(value, 16));
    for (let y = 0; y < scaled.height; y++) for (let x = 0; x < scaled.width; x++) {
      if (opaque(x, y) && (!opaque(x - 1, y) || !opaque(x + 1, y) || !opaque(x, y - 1) || !opaque(x, y + 1))) {
        const index = (y * scaled.width + x) * 4;
        data[index] = color[0]; data[index + 1] = color[1]; data[index + 2] = color[2];
      }
    }
    context.putImageData(pixels, 0, 0); scaledSpriteFrames.set(key, scaled);
  }
  c.save(); c.imageSmoothingEnabled = false;
  c.drawImage(scaledSpriteFrames.get(key), size.left, 1 - size.height);
  c.restore();
}
function characterFaceY(kind) {
  const size = spriteSize(kind), rawY = [-8, -8, -12, -14, -8, -13, -31][kind];
  return Math.round(1 - size.height + (rawY + 60 - size.y) * size.scale);
}
// 쿠니와 루나가 돌아다니는 경로와 모습입니다.
const catMeals = {
  feedLuna: { name: "루나", x: 364, y: 222 },
  feedKuni: { name: "쿠니", x: 276, y: 222 },
};
const isFeeding = (activity) => Object.hasOwn(catMeals, activity);
const catPaths = [
  [
    [0, 248, 222],
    [2, 248, 222],
    [3.4, 140, 222],
    [6, 140, 222],
    [7, 191, 222],
    [7.9, 248, 222],
    [9.6, 248, 165],
    [13, 248, 165],
    [14.3, 248, 222],
    [16, 248, 222],
  ],
  [
    [0, 388, 222],
    [4, 388, 222],
    [8, 500, 222],
    [14, 500, 222],
    [18, 388, 222],
    [20, 388, 177],
    [23, 388, 177],
    [25, 388, 222],
  ],
];
function pet(i, t) {
  const luna = i === 1,
    path = catPaths[i],
    sec = (t / 1000) % path.at(-1)[0],
    j = path.findIndex((pt) => pt[0] > sec);
  const [start, x0, y0] = path[j - 1],
    [end, x1, y1] = path[j],
    u = (sec - start) / (end - start),
    f = u * u * (3 - 2 * u);
  let rest = x0 === x1 && y0 === y1,
    d = Math.sign(x1 - x0) || (x0 > 320 ? -1 : 1),
    x = Math.round(x0 + (x1 - x0) * f),
    y = Math.round(y0 + (y1 - y0) * f);
  const feeder = [me, ...others].find((p) => sameScene(p) && p.activity === (luna ? "feedLuna" : "feedKuni")),
    feeding = !!feeder;
  const jump = feeding
    ? 0
    : luna && playmate
      ? Math.round(8 * Math.max(0, -Math.sin(t / 280)))
      : !luna && !rest && j === 5
        ? Math.round(11 * Math.sin(Math.PI * u))
        : 0;
  if (feeding) {
    x = Math.round(feeder.x + (luna ? 31 : -31));
    y = Math.round(feeder.y + 3);
    d = luna ? -1 : 1;
    rest = true;
    foodBowl(x + d * 15, y + 3);
  }
  if (luna && !feeding) {
    let a = playmate;
    if (a) {
      x = Math.round(a.x + 47 + 3 * Math.cos(t / 280));
      y = Math.round(a.y);
      d = -1;
      rest = false;
    }
  }
  catPositions[i] = [x, y];
  const step = rest ? 0 : Math.sin(t / (luna ? 110 : 58)),
    bob = rest ? Math.round(0.6 * Math.cos(t / 560)) : Math.round(Math.abs(step) * 2);
  const fur = luna ? "#9998a3" : "#bb753d",
    ink = luna ? "#373441" : "#432829",
    stripe = luna ? "#646172" : "#633524",
    light = luna ? "#fffdf3" : "#ffce86",
    eye = luna ? "#a9d496" : "#ecc657";
  shadow(x, y, 14, 3);
  at(x, y - jump, () => {
    c.scale(d, 1);
    const tail = [];
    for (let v = 0; v <= 12; v++)
      tail.push([
        -7 - Math.round(v * 0.9),
        -6 - Math.round((rest ? 3 : 10) * Math.sin(v / 9) + (Math.sin(t / 360 + v / 4) * v) / 6),
      ]);
    for (let [a, b] of tail) e(a, b, 2, 2, ink);
    tail.forEach(([a, b], n) => e(a, b, 1, 1, n % 5 < 2 || n > 10 ? stripe : fur));
    for (let side of [-1, 1]) {
      let a = side < 0 ? -9 : 4,
        b = side * Math.round(step * 2);
      box(a + b - 2, -7, 5, 8, fur, ink);
      r(a + b - 1, -2, 4, 2, light);
    }
    at(0, -bob, () => {
      oval(-3, -7, luna ? 11 : 10, luna ? 7 : 6, fur, ink);
      for (let a of [-10, -6, -2]) {
        r(a, -11, 2, 4, stripe);
        r(a + 1, -8, 1, 2, stripe);
      }
      e(4, -6, 5, 5, light);
      at(feeding ? 9 : rest ? 4 : 7, feeding ? -4 + Math.round(Math.sin(t / 140)) : rest ? -10 : -13, () => {
        for (let side of [-1, 1]) {
          c.save();
          c.scale(side, 1);
          let h = luna ? 7 : 10;
          for (let v = 0; v < h; v++) {
            let a = 9 - Math.floor(v * 0.88);
            r(a, v - h - 3, 11 - a, 1, ink);
            if (v > 0) r(a + 1, v - h - 3, 9 - a, 1, fur);
            if (v > 2) r(a + 2, v - h - 3, 7 - a, 1, "#ef9a86");
          }
          c.restore();
        }
        oval(0, 0, 10, luna ? 8 : 7, fur, ink);
        for (let a of [-3, 0, 3]) r(a - 1, -6, 2, a === 0 ? 4 : 3, stripe);
        e(0, 4, 6, 3, light);
        for (let side of [-1, 1]) {
          let a = side * 5;
          if (feeding || (rest && sec - start > 1.2 && end - sec > 0.35) || t % 4200 < 150) {
            r(a - 2, 0, 5, 1, ink);
            if (luna) r(a - 1, -1, 3, 1, ink);
          } else {
            oval(a, 0, 3, 3, eye, ink);
            e(a, 0, luna ? 2 : 1, 2, "#251e27");
            r(a - 1, -2, 2, 1, white);
          }
          r(side * 8 - 1, 2, 3, 1, stripe);
          r(side * 9 - 2, 4, 5, 1, light);
          r(side * 2 - 1, 5, 2, 1, ink);
        }
        r(-1, 3, 3, 1, "#af5d5c");
        r(0, 4, 1, 1, ink);
      });
    });
    if (rest) for (let a of [-6, 4, 10]) oval(a, -1, 3, 2, light, ink);
  });
  let tag = i ? lunaTag : kuniTag;
  let offset = 0;
  for (let who of [me, ...others]) {
    if (Math.abs(who.x - x) < 28 && y - who.y >= -5 && y - who.y < 48)
      offset = who.x >= x ? -30 : 30;
  }
  tag.style.transform =
    "translate(-50%,-100%) translate(" +
    (ox + x + offset) * scale +
    "px," +
    (oy + y - jump - 29 + 1.6 * Math.sin(t / 550 + i * 3)) * scale +
    "px)";
  tag.hidden = ox + x < 0 || ox + x > world.width;
  if (feeding || (luna && playmate && Math.sin(t / 280) < -0.35))
    label(x, y - 31 + Math.round(Math.sin(t / 340) * 2), "♥", "#d53955", 11);
  if (!feeding && luna && rest && (sec - start < 1.6 || dist(me.x, me.y, x, y) < 43)) {
    at(x + 15, y - 21 + Math.sin(t / 250) * 2, () => {
      for (let a of [-2, 2]) e(a, -1, 2, 2, "#ea4863");
      for (let a = 0; a < 4; a++) r(a - 3, a, 7 - 2 * a, 1, "#ea4863");
      r(-3, -2, 2, 1, white);
    });
  }
}
// 내 캐릭터와 다른 사람, 채팅 상태를 준비합니다.
let id =
    crypto.randomUUID?.() ||
    Array.from(crypto.getRandomValues(new Uint8Array(18)), (v) =>
      v.toString(16).padStart(2, "0"),
    ).join(""),
  names = {0:"푸린",1:"치코리타",2:"꼬부기",3:"뮤",4:"메타몽",7:"사람"},
  hairSet = false, humanDraft = palmHuman.normalize(),
  me = {
    id,
    x: 320,
    y: 276,
    seat: -1,
    location: "main",
    cafeItem: "",
    outfit: {},
    kind: 0,
    human:palmHuman.normalize(),
    name: "푸린" + (10 + Math.floor(Math.random() * 90)),
  },
  pick,
  route = [],
  goal = -1,
  keys = {},
  others = [],
  msgs = [],
  last = 0,
  active = false,
  queue = [],
  busy = false,
  timer;
try {
  const saved = JSON.parse(localStorage.palm || "{}");
  if (palmHuman.validKind(saved.kind)) me.kind = saved.kind;
  me.human = palmHuman.normalize(saved.human);
  hairSet = saved.hairSet ?? (saved.kind===7);
  if (typeof saved.name === "string") me.name = saved.name.slice(0, 16);
} catch {}
// 버튼, 캐릭터 선택, 소리, 안내 문구를 연결합니다.
function toast(t) {
  hint.textContent = t;
  hint.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (hint.hidden = true), 2800);
}
function rememberCharacter(){
  try {localStorage.palm=JSON.stringify({name:me.name,kind:me.kind,human:me.human,hairSet});} catch {}
}
function icon(el, k, outfit, human) {
  if(k===7){
    const ctx=el.getContext("2d");
    ctx.clearRect(0,0,el.width,el.height);
    humanArt.icon(ctx,human,outfit);
    return;
  }
  let old = c;
  c = el.getContext("2d");
  c.clearRect(0, 0, 36, 36);
  const size = spriteSize(k);
  const iconX = outfit?.tote ? (k === 3 ? 20 : 23) : 18 - size.left - size.width / 2;
  at(iconX, outfit?.cap ? 34 : 33, () => sprite(k, 0, false, false, true, outfit), outfit?.tote ? (k === 3 ? .7 : .8) : 1);
  c = old;
}
c = tree.getContext("2d");
r(7, 15, 3, 6, wood);
for (let j = 0; j < 17; j++) {
  let a = Math.round(j * 0.36) + 1 + (j % 5 == 0 ? 1 : 0);
  r(8 - a, j, a * 2 + 1, 1, "#234834");
  r(9 - a, j, a, 1, "#50a557");
  r(8, j, a, 1, "#30754a");
}
c = world.getContext("2d");
function profileView() {
  icon(face, me.kind, me.outfit,me.human);
  who.textContent = me.name;
}
profileView();
Object.entries(names).forEach(([id,n]) => {
  const i=Number(id);
  let b = document.createElement("button");
  b.type = "button";
  b.setAttribute("aria-label", n + " 선택");
  b.innerHTML = "<canvas width=36 height=36></canvas>" + n;
  b.dataset.kind=i;choices.append(b);
  icon(b.firstChild, i);
  b.onclick = () => {
    if (nick.value.startsWith(names[pick])) nick.value = n + nick.value.slice(names[pick].length);
    pick = i;
    highlight();
    if(i===7)humanUI.open();
  };
});
function highlight() {
  $('humanOpen').hidden=pick!==7;
  [...choices.children].forEach(b => {
    const i=Number(b.dataset.kind);
    if(i===7)icon(b.firstChild,7,{},humanDraft);
    b.classList.toggle("on", pick === i);
    b.setAttribute("aria-pressed", String(pick === i));
  });
}
profile.onclick = event => {
  if (joined && account && !event.target.closest("svg")) return showPlayerCalendar(me);
  editCharacter();
};
function editCharacter() {
  keys = {};
  editTitle.textContent = joined ? "캐릭터 선택" : "Palm Quad";
  save.textContent = joined ? "변경하기" : "입장하기";
  humanDraft=palmHuman.normalize(me.human);
  humanUI.list();
  pick = me.kind;
  nick.value = me.name;
  highlight();
  edit.showModal();
};
save.onclick = async () => {
  if(save.disabled||salon.active())return;
  const profile={kind:pick,name:nick.value.trim()||names[pick],human:palmHuman.normalize(humanDraft)};
  if(account){
    save.disabled=true;
    const ok=await saveAccountProfile(profile);
    save.disabled=false;
    if(!ok)return;
  }
  if(profile.kind===7)hairSet=true;
  Object.assign(me,profile);
  rememberCharacter();
  joined = active = true;
  document.body.classList.remove("waiting");
  profileView();
  edit.close();
  sync();
};
nick.onkeydown = (e) => {
  if (e.key == "Enter" && !e.isComposing) save.click();
};

closeBoard.onclick = () => board.close();
closeGym.onclick = () => gymMenu.close();
closePet.onclick = () => petMenu.close();
closeFriend.onclick = () => friendMenu.close();
stopAction.onclick = () => doAction("stop");
closeAct.onclick = () => act.close();
closeInfo.onclick = () => info.close();
closeRoster.onclick = () => roster.close();
help.onclick = () => info.showModal();
count.onclick = () => roster.showModal();
full.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    toast("이 브라우저에서는 전체 화면을 지원하지 않아요.");
  }
};
let ac,
  beat = 0;
sound.onclick = () => {
  if (!ac) {
    ac = new AudioContext();
    setInterval(() => {
      if (ac.state != "running") return;
      let o = ac.createOscillator(),
        g = ac.createGain(),
        t = ac.currentTime;
      o.frequency.value =
        220 * 2 ** ([0, 7, 12, 16, 14, 7, 12, 7, -3, 4, 9, 12, 11, 4, 7, 4][beat++ % 16] / 12);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.055, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
      o.connect(g).connect(ac.destination);
      o.start();
      o.stop(t + 2);
    }, 460);
  } else if (ac.state == "running") {
    ac.suspend();
    wave.setAttribute("d", "m16 10 5 5m0-5-5 5");
    return;
  }
  ac.resume();
  wave.setAttribute("d", "M16 8Q20 12 16 16 M19 5Q25 12 19 19");
};
// 걸을 수 없는 자리인지 확인합니다.
function blocked(x, y) {
  if (sceneOf(me) !== "main") return campusBlocked(x, y);
  return (
    x < 18 ||
    x > 622 ||
    y < 128 ||
    y > 333 ||
    walls.some(([l, t, r, b]) => x >= l && x <= r && y >= t && y <= b) ||
    Math.hypot((x - 320) / 45, (y - 209) / 25) < 1 ||
    (((y > 283 && y < 309) || y < 146) && Math.abs(x - 320) > 46 && Math.abs(x - 320) < 217)
  );
}
const dist = (x, y, a, b) => Math.hypot(x - a, y - b);
let joined = false,
  requested = "",
  selectedBed = -1,
  catPositions = [[248, 222], [388, 222]],
  playmate,
  selectedFriend = "",
  friendJSON = "";
// 공부, 잠, 운동, 루나 놀아주기 같은 행동을 처리합니다.
const actionsList = [
  "미친듯이 공부하기",
  "할 일 올리기",
  "Gym 가기",
  "잠자기",
  "누워서 일하기",
  "릴스 보기",
  "루나 놀아주기",
  "루나 밥 주기",
  "쿠니 밥 주기",
  "일 안 한다고 잔소리하기",
  "샤갈이라고 외치기",
];
const busyBed = (i) => others.some((p) => sameScene(p) && p.seat === i);
function showActions(bed = -1) {
  keys = {};
  log.hidden = true;
  selectedBed = bed;
  actTitle.textContent = bed >= 10 ? "침대에서 뭐 할까?" : "뭐 할까?";
  for (let b of actOptions.children)
    b.hidden = bed >= 10 ? !["sleep", "work", "reels"].includes(b.dataset.mode) : !actionAtPlace(b.dataset.mode);
  act.showModal();
}
function workout(kind, mode, t, outfit, human) {
  const lower = mode === "lower",
    phase = t / (workoutDuration[mode] || workoutDuration.upper),
    amount = (1 - Math.cos(phase * Math.PI * 2)) / 2;
  if(kind===7)return humanArt.draw(human,outfit,0,false,false,mode,amount);
  const skin = characterColors[kind];
  const body = (hideFeet = false) => sprite(kind, 0, false, hideFeet, false, outfit);
  function limb(x0, y0, x1, y1) {
    let n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let size of [2, 1])
      for (let i = 0; i <= n; i++)
        e(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, size, size, size === 2 ? dark : skin);
  }
  if (mode === "pullup") {
    const lift = Math.round(35 * amount);
    at(0, -lift, () => body(true));
    for (let d of [-1, 1]) {
      limb(d * 8, -8 - lift, d * (15 + Math.round(3 * amount)), -27 - Math.round(12 * amount));
      limb(d * (15 + Math.round(3 * amount)), -27 - Math.round(12 * amount), d * 12, -44);
      oval(d * 12, -44, 3, 2, skin);
      limb(d * 5, -3 - lift, d * 7, 5 - lift);
      oval(d * 7, 6 - lift, 4, 2, skin);
    }
  } else if (lower) {
    let hip = -12 + Math.round(9 * amount);
    for (let d of [-1, 1]) {
      let knee = d * (9 + Math.round(4 * amount)),
        ky = -7 + Math.round(amount * 3);
      limb(d * 5, hip - 3, knee, ky);
      limb(knee, ky, d * 9, -2);
      oval(d * 9, -1, 4, 2, skin);
    }
    at(0, hip, () => body(true));
    for (let d of [-1, 1]) limb(9 * d, hip - 6, 3 * d, hip - 4);
    oval(0, hip - 4, 4, 2, skin);
  } else {
    body();
    for (let d of [-1, 1]) {
      let h = -14 - Math.round(15 * amount),
        hand = d * (11 - Math.round(3 * amount)),
        elbow = d * (13 - Math.round(4 * amount));
      limb(9 * d, -8, elbow, h + 8);
      limb(elbow, h + 8, hand, h);
      oval(hand, h, 3, 2, skin);
      at(hand, h - 1, () => {
        c.scale(0.43, 0.63);
        dumbbell(0, 0);
      });
    }
  }
}
function gymPreview(t) {
  let old = c;
  for (let [button, mode] of [
    [upperBtn, "upper"],
    [lowerBtn, "lower"],
    [pullupBtn, "pullup"],
  ]) {
    c = button.querySelector("canvas").getContext("2d");
    c.clearRect(0, 0, 56, 56);
    box(5, 37, 46, 17, "#437973");
    r(7, 39, 42, 1, "#a4dfbc");
    r(7, 51, 42, 1, "#a4dfbc");
    shadow(28, 47, 16, 3);
    at(28, 47, () => {
      if (mode === "pullup") c.scale(0.6, 0.6);
      if (mode === "pullup") pullupRig(0, 0);
      workout(me.kind, mode, t, me.outfit,me.human);
    });
  }
  c = old;
}
upperBtn.onclick = () => {
  gymMenu.close();
  doAction("upper");
};
lowerBtn.onclick = () => {
  gymMenu.close();
  doAction("lower");
};
pullupBtn.onclick = () => {
  gymMenu.close();
  doAction("pullup");
};
restGym.onclick = () => {
  gymMenu.close();
  doAction("stop");
};
function doAction(mode) {
  act.close();
  petMenu.close();
  if(me.location==="studio" && ["sleep","study"].includes(mode)){studioUI.use(mode==="study"?"desk":"bed");return;}
  if (mode === "cafeSit" || (mode === "study" && currentShop()?.study)) { showCafeMeetings(-1, mode === "study"); return; }
  if (mode === "photo" || mode === "coffee") {
    startCampusAction(mode);
    return;
  }
  if (sceneOf(me) !== "main" && ["gym", "upper", "lower", "pullup", "study", "sleep", "work", "play", "feedLuna", "feedKuni"].includes(mode)) {
    travelTo(mode in workoutDuration || mode === "gym" ? "gym" : "main", false);
  }
  if (mode === "shout") {
    friendMenu.close();
    sendPublicChat("샤갈!!! 📣");
    return;
  }
  if (mode === "nag") {
    showFriends(mode);
    return;
  }
  if (mode === "todo") {
    showBoard();
    return;
  }
  if (mode === "gym") {
    keys = {};
    log.hidden = true;
    message.blur();
    restGym.hidden = me.seat < 15 && goal < 15;
    for (let [button, exercise] of [[upperBtn, "upper"], [lowerBtn, "lower"], [pullupBtn, "pullup"]])
      button.setAttribute("aria-pressed", (me.seat >= 15 ? me.activity : requested) === exercise);
    gymMenu.showModal();
    return;
  }
  if (mode in workoutDuration || mode === "study") {
    let gym = mode !== "study",
      places = gym ? [15, 16] : [2, 3, 0, 1, 4, 5, 6, 7, 8, 9];
    let seat = places.includes(me.seat) ? me.seat : places.find((i) => !busyBed(i));
    if (seat == null) {
      toast(gym ? "두 운동 매트가 모두 사용 중이에요." : "빈 공부 자리가 없어요.");
      return;
    }
    if (me.seat === seat) {
      if (me.activity !== mode) me.startedAt = performance.now();
      me.activity = mode;
      sync();
      return;
    }
    go(0, 0, seat, mode);
    return;
  }
  if (mode === "stop") {
    route = [];
    goal = -1;
    requested = "";
    leaveSeat();
    sync();
    return;
  }
  if (mode === "play") {
    if (others.some((p) => sameScene(p) && p.activity === "feedLuna")) {
      toast("루나가 밥을 먹고 있어요. 다 먹으면 놀아 주세요.");
      return;
    }
    if (busyBed(14)) {
      toast("루나가 다른 친구와 놀고 있어요.");
      return;
    }
    go(304, 274, 14, mode);
    return;
  }
  if (isFeeding(mode)) {
    const meal = catMeals[mode];
    if (others.some((p) => sameScene(p) && (p.activity === mode || (mode === "feedLuna" && p.seat === 14)))) {
      toast(meal.name + "가 다른 친구와 함께 있어요. 잠시 후에 밥을 주세요.");
      return;
    }
    go(meal.x, meal.y, -1, mode);
    return;
  }
  let i = selectedBed >= 10 ? selectedBed : me.seat >= 10 && me.seat < 14 ? me.seat : -1;
  if (mode === "reels" && i < 0) {
    route = [];
    goal = -1;
    requested = "";
    if (me.seat >= 14) leaveSeat();
    me.activity = mode;
    sync();
    return;
  }
  if (i < 0) i = [12, 10, 13, 11].find((a) => !busyBed(a));
  if (i == null || busyBed(i)) {
    toast("빈 침대가 없어요.");
    return;
  }
  if (me.seat === i) {
    me.activity = mode;
    sync();
    return;
  }
  go(...seats[i], i, mode);
}
function gadget(mode, x, y, t) {
  at(x, y, () => {
    if (mode === "gym") {
      dumbbell(0, Math.round(5 * Math.sin(t / 330)) - 5);
    } else if (isFeeding(mode)) {
      if (mode === "feedKuni") c.scale(-1, 1);
      box(-8, -15, 17, 21, "#eda354");
      r(-6, -13, 13, 4, "#fff0bf");
      label(0, 0, "♥", "#a33636", 10);
      for (let i = 0; i < 3; i++) {
        let drop = (t / 100 + i * 4) % 12;
        r(12 + i * 2, -8 + drop, 2, 2, gold);
      }
    } else if (mode === "nag" || mode === "shout") {
      box(-12, -7, 10, 13, "#e9b164");
      for (let j = 0; j < 13; j++)
        r(-3 + j, -7 - Math.floor(j / 3), 1, 13 + 2 * Math.floor(j / 3), mode === "nag" ? "#dc7650" : "#a94667");
      box(9, -12, 4, 23, white);
      box(-8, 5, 5, 9, wood);
      label(18, -6, mode === "nag" ? "!" : "!!", dark, 10);
    } else if (mode === "study") {
      book(0, -4);
      let dx = Math.round(5 * Math.sin(t / 64)),
        dy = Math.round(2 * Math.cos(t / 58));
      for (let i = 0; i < 10; i++)
        r(dx + i * 0.65, dy - i, 3, 2, i > 7 ? "#ef646a" : i < 2 ? dark : gold);
      for (let i = 0; i < 3; i++) {
        let a = (t / 50 + i * 4) % 12;
        r(-13 - i, -a, 3, 1, white);
        r(12 + i, -a - 4, 3, 1, white);
      }
    } else if (mode === "todo") {
      box(-9, -14, 19, 26, white);
      box(-5, -16, 11, 5, wood);
      for (let i of [-7, -1, 5]) {
        r(-6, i, 3, 3, "#498667");
        r(-1, i, 7, 2, wood);
      }
    } else if (mode === "work") {
      box(-10, -9, 21, 12, "#96aabe", "#343245");
      r(-9, -8, 19, 1, "#deebed");
      r(-2, -5, 4, 3, white);
      r(-1, -6, 2, 1, white);
      box(-12, 2, 25, 4, "#546883");
      r(-10, 3, 20, 1, "#dde5ec");
      for (let a of [-1, 1]) oval(a * 11, Math.round(Math.sin(t / 85) * a), 2, 2, "#ffe0b8");
      for (let i = 0; i < 3; i++)
        r(-7 + i * 4, -12 - (i === Math.floor(t / 180) % 3 ? 2 : 0), 2, 2, white);
    } else if (mode === "reels") {
      let s = Math.floor(t / 1450) % 3;
      box(-5, -11, 11, 18, "#373044");
      r(-3, -9, 7, 12, ["#51ccda", "#f57a9d", "#9972ec"][s]);
      for (let a = 0; a < 5; a++) r(-1, -7 + a, 3 - Math.abs(a - 2), 1, white);
      r(-1, 4, 3, 1, white);
      r(-3, 1, Math.floor((t % 1450) / 210) + 1, 1, "#ffdf6f");
      oval(5, 2 - Math.floor((t % 1450) / 240), 2, 2, "#ffd7b8");
      label(10, -10 - Math.floor((t % 1000) / 220), "♫", "#733264", 10);
    } else if (mode === "play") {
      for (let a = 0; a < 18; a++) r(8 + a, -6 - a, 2, 2, wood);
      let end = 35 + Math.round(4 * Math.cos(t / 280)),
        h = 13 + Math.round(4 * Math.sin(t / 280));
      for (let a = 0; a <= h; a++) r(26 + ((end - 26) * a) / h, -23 + a, 1, 1, dark);
      oval(end, h - 23, 4, 4, "#f45972");
      r(end - 2, h - 25, 2, 2, white);
    } else label(0, 0, "Zz", "#46355a", 12);
  });
}
actions.onclick = () => showActions();
function showPets(cat = "") {
  if (!joined) return;
  keys = {};
  log.hidden = true;
  message.blur();
  petTitle.textContent = cat === "luna" ? "루나와 뭐 할까?" : cat === "kuni" ? "쿠니에게 밥 줄까?" : "고양이들과 뭐 할까?";
  feedLuna.hidden = cat === "kuni";
  feedKuni.hidden = cat === "luna";
  playLuna.hidden = cat === "kuni";
  petMenu.showModal();
}
lunaTag.onclick = () => showPets("luna");
kuniTag.onclick = () => showPets("kuni");
feedLuna.onclick = () => doAction("feedLuna");
feedKuni.onclick = () => doAction("feedKuni");
playLuna.onclick = () => doAction("play");
const friendKey = (p) => p.uid || p.id;
function renderFriends() {
  const friends=others.filter(p=>me.studio_id ? sameScene(p) : !p.studio_id);
  if (!friends.some((p) => friendKey(p) === selectedFriend)) selectedFriend = "";
  const json = JSON.stringify([friends.map((p) => [friendKey(p), p.name, p.kind, p.away]), selectedFriend]);
  if (json === friendJSON) return;
  friendJSON = json;
  friendList.replaceChildren();
  if (!friends.length) friendList.textContent = "지금은 함께 있는 다른 친구가 없어요.";
  for (const p of friends) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = p.name + " · " + characterName(p) + (p.away ? " · 다른 탭에 가 있는 중이에요" : "");
    button.setAttribute("aria-pressed", friendKey(p) === selectedFriend);
    button.onclick = () => {
      selectedFriend = friendKey(p);
      renderFriends();
    };
    friendList.append(button);
  }
  const target = friends.find((p) => friendKey(p) === selectedFriend);
  friendStatus.textContent = target ? "선택한 친구: " + target.name : "친구를 선택해 주세요.";
  nagFriend.disabled = !target;
}
function showFriends(mode = "", uid = "") {
  if (!joined) return;
  keys = {};
  log.hidden = true;
  message.blur();
  selectedFriend = uid;
  friendJSON = "";
  friendTitle.textContent = mode === "nag" ? "누구에게 잔소리할까?" : "친구와 뭐 할까?";
  renderFriends();
  friendMenu.showModal();
}
function actOnFriend() {
  const target = others.find((p) => friendKey(p) === selectedFriend);
  if (!target) {
    renderFriends();
    toast("그 친구가 방을 나갔어요. 다른 친구를 골라 주세요.");
    return;
  }
  const words = "일 안 하고 뭐 해요! 얼른 일해요! 📣";
  if (sendPublicChat("@" + target.name + " " + words)) friendMenu.close();
}
nagFriend.onclick = () => actOnFriend();
for (let [i, mode] of ["study", "todo", "gym", "sleep", "work", "reels", "play", "feedLuna", "feedKuni", "nag", "shout"].entries()) {
  let btn = document.createElement("button");
  btn.className = "option";
  btn.dataset.mode = mode;
  let cv = document.createElement("canvas");
  cv.width = 40;
  cv.height = 36;
  let old = c;
  c = cv.getContext("2d");
  gadget(mode, mode === "play" ? -4 : 20, mode === "play" ? 30 : 22, 210);
  c = old;
  btn.append(cv, actionsList[i]);
  btn.onclick = () => doAction(mode);
  actOptions.append(btn);
}
edit.oncancel = (e) => {
  if(salon.active()){e.preventDefault();salon.close();return;}
  if(!$('humanStudio').hidden){e.preventDefault();humanUI.list();return;}
  if (!joined) e.preventDefault();
};

// 클릭하거나 키를 누르면 길을 찾아 이동합니다.
function go(x, y, forced = -1, mode = "") {
  if (!joined) return;
  if (!mode && forced < 0) {
    if (me.location === "starbucks" && Math.abs(x-baristaX) <= 30 && y >= 91 && y <= 147) {
      talkAtStarbucks(); return;
    }
    if(companions.interact(x,y))return;
    // At the shared spawn point two avatars can occupy the exact same pixel.
    const target = [...others,me].filter(p =>
      sameScene(p) && Math.abs(x - p.x) <= ([3,5,6].includes(appearanceOf(p)) ? 24 : 18) &&
      y >= p.y - (p.activity === "pullup" ? 95 : Math.max(50, characterLabelHeight(p))) && y <= p.y + 8
    ).sort((a,b) => dist(x,y,a.x,a.y-13) - dist(x,y,b.x,b.y-13))[0];
    if (target) { showPlayerCalendar(target); return; }
    if(me.location==='salon'&&salon.hit(x,y)){salon.open(x);return;}
    if(companions.displayHit(x,y))return;
    if(me.location==="ikea"){
      const zone=ikeaArt.zone(x,y);
      if(zone!==null){ikeaUI.open(zone);return;}
    }
    if(me.location==="studio" && studioUI.interact(x,y))return;
  }
  if (!mode && forced < 0 && isCafe(sceneOf(me))) {
    if(me.location==="ralph"&&ralphCafe.interact(x,y))return;
    if(me.location==="bluebottle"&&blueBottle.interact(x,y))return;
    if (me.location === "coho" && x >= 305 && x <= 359 && y >= 56 && y <= 92) { cohoWatchRoom.open(); return; }
    const seat = cafeSeatAt(x, y);
    if (seat >= 20) { showCafeMeetings(seat); return; }
  }
  if (sceneOf(me) === "main" && !mode && forced < 0 && x >= gymArea.left && x <= gymArea.right && y >= gymArea.top && y <= gymArea.bottom) {
    doAction("gym");
    return;
  }
  if (!mode && forced < 0 && sceneOf(me) !== "main") {
    if (isBoutique(me.location)) {
      const display = boutiques[me.location].displayAt(x, y);
      if (display) { showFitting(...display); return; }
    } else if (campusHit(x, y)) { showPlaceMenu(); return; }
  }
  if (!mode && forced < 0 && sceneOf(me) === "main") {
    const cat = catPositions.findIndex(([a, b]) => dist(x, y, a, b - 10) < 15);
    if (cat >= 0) {
      showPets(cat ? "luna" : "kuni");
      return;
    }
  }
  requested = mode;
  log.hidden = true;
  message.blur();
  keys = {};
  route = [];
  goal = -1;
  let best = 15;
  if (forced >= 0) goal = forced;
  else if (sceneOf(me) === "main")
    seats.forEach(([a, b], i) => {
      let d = dist(x, y, a, b - 5);
      if (
        (i >= 10 && Math.abs(x - a) < 20 && Math.abs(y - b) < 25) ||
        (i < 4 && Math.abs(x - a) < 25 && y > b - 42 && y < b)
      )
        d = 0;
      if (d < best) {
        goal = i;
        best = d;
      }
    });
  if (goal >= 0) {
    if (others.some((p) => sameScene(p) && p.seat === goal)) {
      toast("이미 사용 중인 자리예요");
      goal = -1;
      return;
    }
    if (goal >= 10 && forced < 0) {
      let bed = goal;
      goal = -1;
      showActions(bed);
      return;
    }
    if (isCafe(sceneOf(me)) && currentShop().seats.some((seat) => seat.id === goal)) {
      const seat = currentShop().seats.find((seat) => seat.id === goal);
      [x, y] = [seat.x, seat.y];
    } else if (me.location==='salon'&&palmHuman.isSalonSeat(goal)) {
      x=palmHuman.salonSeats[goal-80];y=233;
    } else if (goal >= 15 && goal <= 16) {
      [x, y] = gymSpots[goal - 15];
    } else if (goal !== 14) [x, y] = seats[goal];
  } else if (y < 110 && !(me.location==="studio"&&mode)) {
    requested = "";
    return;
  }
  leaveSeat();
  let q = [[Math.round(me.x / 4) * 4, Math.round(me.y / 4) * 4, null]],
    seen = new Set(),
    near = q[0],
    min = Infinity;
  for (let i = 0; i < q.length; i++) {
    let item = q[i],
      [a, b] = item,
      d = dist(a, b, x, y);
    if (d < min) {
      near = item;
      min = d;
    }
    if (d < 3) break;
    for (let u of [0, -4, 4])
      for (let v of [0, -4, 4]) {
        let X = a + u,
          Y = b + v,
          key = Y * 1000 + X;
        if (!seen.has(key) && !blocked(X, Y)) {
          seen.add(key);
          q.push([X, Y, item]);
        }
      }
  }
  while (near) {
    route.unshift(near);
    near = near[2];
  }
  if (forced >= 15 && forced <= 16 && sceneOf(me) === "main" && me.x < 535) {
    let start = route[0] || [me.x, me.y],
      nodes = [start],
      visited = new Set(),
      end;
    for (let i = 0; i < nodes.length; i++) {
      let [a, b] = nodes[i];
      if (Math.hypot(a - 532, b - 220) < 3) {
        end = nodes[i];
        break;
      }
      for (let [u, v] of [
        [0, -4],
        [4, 0],
        [0, 4],
        [-4, 0],
      ]) {
        let X = a + u,
          Y = b + v,
          K = Y * 1000 + X;
        if (
          !(X > 398 && X < 520 && Y > 270 && me.x < 390) &&
          X <= 536 &&
          !visited.has(K) &&
          !blocked(X, Y)
        ) {
          visited.add(K);
          nodes.push([X, Y, nodes[i]]);
        }
      }
    }
    if (end) {
      route = [];
      while (end) {
        route.unshift(end);
        end = end[2];
      }
      for (let a = 536; a < x; a += 4) route.push([a, 220]);
      route.push([x, 220], [x, 226]);
    }
  }
  if (goal >= 0 || ((me.location==="studio"||me.location==="ralph") && mode) || isFeeding(mode) || mode === "photo" || mode === "coffee") route.push([x, y]);
  if(me.location==='salon'&&palmHuman.isSalonSeat(goal))route.push([x,202]);
}
function leaveSeat() {
  if(me.location==="salon"&&palmHuman.isSalonSeat(me.seat))salon.stand();
  if(me.location==="ralph")ralphArt.stand(me);
  if(me.location==="bluebottle")blueBottle.stand(me);
  if(me.location==="studio")studioUI.unstick();
  pendingCafeItem = "";
  me.activity = "";
  if (me.seat >= 10 && me.seat < 14) me.y += 29;
  me.seat = -1;
}
let scale, ox, oy;
const textLayer = $("worldText"), lettering = textLayer.getContext("2d");
let lastTextFrame = "";
// Use CSS pixels for readable bubbles, independent of the pixel-art camera zoom.
function drawWorldText(background, labels, now) {
  const bubbles = [];
  for (const [x, y, p] of labels) {
    if (x + ox < -12 || x + ox > world.width + 12) continue;
    const chat = Boolean(p.said && p.until > now && !p.away);
    const focus = typeof focusFor === "function" && focusFor(p);
    const text = chat ? p.said : p.name + (p.away ? " · 다른 탭에 가 있는 중이에요" : "")
      + (focus ? " · 🍅 " + clockText(timeLeft(focus)) + " · " + (focus.body.length>14?focus.body.slice(0,13)+"…":focus.body) : "");
    bubbles.push({ x, y, chat, text });
  }
  if (me.location === "starbucks" && starbucksPickup?.called != null) {
    bubbles.push({x:baristaX, y:95, chat:true, text:starbucksPickup.text});
  }
  const key = JSON.stringify([sceneOf(me), ox, oy, bubbles]);
  if (lastTextFrame === key) return;
  lastTextFrame = key;
  const ctx = lettering, sy = innerHeight / world.height;
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  for (const { x, y, text, color, size, weight, family } of sceneSigns.get(background) || []) {
    ctx.font = weight + " " + Math.round(size * sy) + "px " + family;
    ctx.fillStyle = color;
    ctx.fillText(text, Math.round((ox + x) * scale), Math.round((oy + y) * sy));
  }
  // People often line up on the same small fitting-room rug. Keep name tags off their hats.
  const occupied = (isBoutique(me.location) || currentShop()?.zones) ? labels.map(([x,y,p]) => {
    const center = Math.round((ox+x)*scale), feet = Math.round((oy+y+characterLabelHeight(p))*sy);
    return { left: center - 14*scale, right: center + 14*scale,
      top: feet - (p.outfit?.cap ? 34 : 30)*sy, bottom: feet + 2*sy };
  }).sort((a,b) => b.top - a.top) : [];
  const font = innerWidth < 600 ? 14 : 16, lineHeight = font + 5;
  ctx.textBaseline = "middle";
  for (const bubble of bubbles) {
    const { x, y, text, chat } = bubble;
    const pin = Math.round((ox + x) * scale);
    ctx.font = "700 " + font + 'px system-ui, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
    const lines = [""];
    const limit = Math.min(280, innerWidth * 0.73);
    if (ctx.measureText(text).width <= limit) lines[0] = text;
    else for (const char of text) {
      if (ctx.measureText(lines.at(-1) + char).width > limit) lines.push("");
      lines[lines.length - 1] += char;
    }
    const width = Math.ceil(Math.max(...lines.map(line => ctx.measureText(line).width))) + 20;
    const height = lines.length * lineHeight + 8;
    const left = Math.max(3, Math.min(innerWidth - width - 3, Math.round(pin - width / 2)));
    let top = Math.round((oy + y + 8) * sy) - height - 4;
    for (const rect of occupied) {
      if (left < rect.right && left + width > rect.left && top < rect.bottom && top + height > rect.top)
        top = rect.top - height - 5;
    }
    top = Math.max(3, top);
    occupied.push({ left, top, right: left + width, bottom: top + height });
    occupied.sort((a, b) => b.top - a.top);
    const tip = Math.min(left + width - 10, Math.max(left + 10, pin));
    ctx.fillStyle = "#36242c";
    ctx.fillRect(left + 3, top, width - 6, height);
    ctx.fillRect(left, top + 3, width, height - 6);
    ctx.fillRect(tip - 5, top + height, 10, 3);
    ctx.fillRect(tip - 2, top + height + 3, 4, 3);
    if (chat) {
      ctx.fillStyle = "#fffbee";
      ctx.fillRect(left + 4, top + 2, width - 8, height - 4);
      ctx.fillRect(left + 2, top + 4, width - 4, height - 8);
      ctx.fillRect(tip - 3, top + height - 2, 6, 3);
    }
    ctx.fillStyle = chat ? "#2e2026" : "#fffdf6";
    lines.forEach((line, i) => ctx.fillText(line, Math.round(left + width / 2), top + 5 + (i + 0.5) * lineHeight));
  }
}
function isBoutique(place) { return place === "alo" || place === "aritzia"; }
function resize() {
  let ratio = innerWidth / innerHeight;
  world.width =
    ratio < 1 ? Math.round(((isBoutique(me.location)||me.location==="salon"||me.location==="petshop"||me.location==="studio"||me.location==="ikea") ? 530 : 410) * ratio) : Math.min(940, Math.max(570, Math.round(360 * ratio)));
  world.height = Math.round(world.width / ratio);
  world.style.width = innerWidth + "px";
  world.style.height = innerHeight + "px";
  scale = innerWidth / world.width;
  const density = window.devicePixelRatio || 1;
  textLayer.width = Math.round(innerWidth * density);
  textLayer.height = Math.round(innerHeight * density);
  lettering.setTransform(textLayer.width / innerWidth, 0, 0, textLayer.height / innerHeight, 0, 0);
  lastTextFrame = "";
  c.imageSmoothingEnabled = false;
}
onresize = resize;
resize();
world.onpointerdown = (ev) => go(ev.clientX / scale - ox, ev.clientY / scale - oy);
onkeydown = (ev) => {
  if (document.querySelector("dialog[open]") || ev.isComposing) return;
  if (ev.key === "Escape") {
    message.blur();
    log.hidden = true;
    return;
  }
  if (document.activeElement === message || ev.target.closest?.("#watchDock, #watchSetup, #planner, #weekPin")) return;
  if (ev.key === "Enter") {
    ev.preventDefault();
    message.focus();
    return;
  }
  if (/^(Arrow(Up|Down|Left|Right)|Key[WASD])$/.test(ev.code)) {
    ev.preventDefault();
    keys[ev.code] = 1;
    leaveSeat();
    goal = -1;
    requested = "";
    route = [];
  }
};
onkeyup = (ev) => delete keys[ev.code];
onblur = () => (keys = {});
function move(dt) {
  let dx = (keys.ArrowRight || keys.KeyD || 0) - (keys.ArrowLeft || keys.KeyA || 0),
    dy = (keys.ArrowDown || keys.KeyS || 0) - (keys.ArrowUp || keys.KeyW || 0),
    speed = dt * 0.098;
  me.walk = false;
  if (dx || dy) {
    let f = speed / Math.hypot(dx, dy);
    if (!blocked(me.x + dx * f, me.y)) me.x += dx * f;
    if (!blocked(me.x, me.y + dy * f)) me.y += dy * f;
    me.walk = true;
  }
  while (route.length && speed > 0) {
    let [x, y] = route[0],
      d = dist(x, y, me.x, me.y);
    me.walk = true;
    if (d <= speed) {
      me.x = x;
      me.y = y;
      route.shift();
      speed -= d;
    } else {
      me.x += ((x - me.x) * speed) / d;
      me.y += ((y - me.y) * speed) / d;
      break;
    }
    if (!route.length && (goal >= 0 || requested)) {
      if (goal >= 0) me.seat = goal;
      me.activity = requested;
      me.startedAt = performance.now();
      goal = -1;
      requested = "";
      if (isFeeding(me.activity)) toast(catMeals[me.activity].name + "가 맛있게 먹고 있어요!");
      onCampusArrival(me.activity);
      sync();
    }
  }
}
// 매 프레임 이동하고, 배경 위에 사람과 이름표를 그립니다.
function frame(t) {
  let dt = Math.min(60, t - last);
  last = t;
  move(dt);
  if (typeof refreshCampusVisitors === "function") refreshCampusVisitors();
  updatePlaceLabel();
  if (gymMenu.open) gymPreview(t);
  // Frame the full shop sign on portrait screens while the player is near the window.
  let cameraX = me.location === "aritzia" && world.width < 360
    ? Math.max(me.x-48, Math.min(264, me.x+48)) : me.x;
  if (me.location === "studio" && world.width < 360)
    cameraX = Math.max(me.x-42,Math.min(434,me.x+42));
  if (me.location === "starbucks" && world.width < 280 && isCafeSeat(me)) {
    cameraX = starbucksZones.find(z=>z.ids.includes(me.seat)).cx;
  }
  ox = Math.round(
    world.width / 2 -
      (world.width >= 640 ? 320 : Math.max(world.width / 2, Math.min(640 - world.width / 2, cameraX))),
  );
  oy = Math.round(world.height / 2 - 180);
  c.save();
  c.translate(ox, oy);
  const background = sceneOf(me) === "main" ? bg : makeCampusBackground(sceneOf(me));
  c.drawImage(background, -180, -120);
  if(me.location==="salon")salon.animate(t);
  else if(me.location==="petshop")petArt.animate(t);
  else if (me.location === "studio") studioUI.draw();
  else if(me.location==="ralph")ralphArt.animate(t);
  else if (me.location === "bluebottle") blueBottle.animate(t);
  else if (me.location === "coho") animateCoho(t);
  else if (me.location === "starbucks") animateStarbucks(t);
  if ((goal >= 15 && goal <= 16) || (isCafe(sceneOf(me)) && goal >= 20)) {
    for (let i = 0; i < route.length; i += 3) {
      let [x, y] = route[i];
      e(x, y, 2, 2, "#873e32");
      e(x, y, 1, 1, (Math.floor(t / 160) + i) % 4 ? "#fff4a3" : "#ff9933");
    }
  }
  playmate = [me, ...others].find((p) => sameScene(p) && p.seat === 14);
  if (sceneOf(me) === "main") {
    pet(0, t);
    pet(1, t);
  } else {
    lunaTag.hidden = kuniTag.hidden = true;
  }
  if(joined)companions.draw(t);
  let labels = [];
  if (joined)
    for (let p of [...others.filter(sameScene), me].sort((a, b) => a.y - b.y)) {
      if (p !== me) {
        p.walk = dist(p.x, p.y, p.tx, p.ty) > 2;
        let f = Math.min(1, dt / 135);
        p.x += (p.tx - p.x) * f;
        p.y += (p.ty - p.y) * f;
      }
      let bed = p.seat >= 10 && p.seat < 14,
        sleeping = bed && p.activity !== "work" && p.activity !== "reels",
        x = Math.round(p.x),
        y = Math.round(p.y) - (p.seat >= 0 && p.seat < 14 ? 4 : 0),
        b = p.walk ? Math.round(Math.sin(t / 60) * 1.6) : 0;
      if(p.location==='salon'&&salon.seated(p,t)){
        labels.push([palmHuman.salonSeats[p.seat-80],141,p]);continue;
      }
      shadow(x, y, 13, 3);
      if (p.location==="studio" && studioUI.seated(p,x,y,t)) {labels.push([x,y-characterLabelHeight(p),p]);continue;}
      if (isCafeSeat(p)) {
        drawCafeSeatedGuest(p, x, y, t);
        labels.push([x, y - characterLabelHeight(p), p]);
        continue;
      }
      if (p.seat >= 15 && p.seat <= 16) {
        let elapsed = Math.max(0, t - (p.startedAt || 0));
        at(x, y, () => workout(appearanceOf(p), p.activity, elapsed, p.outfit,p.human));
        if (p === me) {
          let reps = Math.floor(elapsed / (workoutDuration[p.activity] || workoutDuration.upper));
          box(x - 13, y + 4, 27, 10, "#214640");
          label(x, y + 12, "×" + reps, white, 8);
        }
        const bodyHeight = characterLabelHeight(p);
        labels.push([x, y - Math.max(p.activity === "pullup" ? 80 : 46,
          bodyHeight + (p.activity === "pullup" ? 35 : p.activity === "lower" ? 12 : 0)), p]);
        continue;
      }
      at(x, y - Math.abs(b), () => sprite(appearanceOf(p), b, sleeping, false, !p.activity, p.outfit,p.human));
      if(p.location==="ralph"&&ralphArt.pair(p,x,y,t)){
        labels.push([x,y-characterLabelHeight(p),p]);continue;
      }
      if (bed) {
        r(x - 13, y - 6, 27, 16, "#fff4cf");
        r(x - 13, y + 6, 27, 3, "#f2cf92");
        if (sleeping) label(x + 15, y - 21, "Zz", dark, 9);
      }
      if (p.activity === "study" && p.seat >= 0 && p.seat < 10) {
        gadget("study", x, y, t);
        for (let i = 0; i < 3; i++) {
          let h = (t / 45 + i * 6) % 18;
          box(x + 13 + i * 2, y - h - 9, 5, 6, white, wood);
        }
      } else if (isFeeding(p.activity))
        gadget(p.activity, x + (p.activity === "feedKuni" ? -13 : 13), y - 1, t);
      else if (p.seat === 14) gadget("play", x, y + 4, t);
      else if (p.activity === "reels" || p.activity === "work")
        gadget(p.activity, x + (p.activity === "reels" ? 7 : 0), y + (bed ? 5 : 0), t);
      else if (p.activity === "photo") drawCampusGadget(p.activity, x, y, t);
      else if (isCafe(sceneOf(p)) && (p.cafeItem || p.activity === "coffee")) {
        if (p !== me || !starbucksPickup || (starbucksPickup.called != null && t-starbucksPickup.called>=1250))
          drawCampusGadget("coffee", x, y, t, p.cafeItem || "americano");
      }
      else if (!bed && p.seat >= 0) book(x, y - 5);
      labels.push([x, y - characterLabelHeight(p), p]);
    }
  c.restore();
  drawWorldText(background, labels, t);
  requestAnimationFrame(frame);
}
// 다른 사람, 채팅, 할 일을 서버와 맞춥니다.
// 로컬에서는 별도 로컬 방을 사용합니다. 공개 방에는 영향을 주지 않습니다.
function isLocalRoomHost(hostname) {
  if (["localhost", "127.0.0.1", "[::1]", "::1"].includes(hostname) || hostname.endsWith(".local")) return true;
  const parts = hostname.split(".").map(Number);
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return false;
  const [a, b] = parts;
  return a === 10 || a === 127 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31) || (a === 169 && b === 254);
}
const localHost = isLocalRoomHost(location.hostname);
const ENDPOINT = localHost
  ? location.port === "5500" ? "https://" + location.hostname + ":5501/sync" : "/sync"
  : "/sync";
let presenceSequence = Date.now() * 1000;
let seenChat = 0,
  started = false,
  failures = 0,
  lastSent = 0,
  syncQueued = false;
async function sync() {
  if (!joined || !active) return;
  // A trip made while a previous request is in flight must still be published.
  if (busy) {
    syncQueued = true;
    return;
  }
  busy = true;
  let s = me.seat,
    sentLocation = sceneOf(me),
    sentOwner=me.account_id, sentStudio = me.studio_id, sentAction=me.activity,
    sentAway = document.hidden,
    ralphCommand = sentLocation==="ralph"&&!sentAway ? ralphCafe.pending() : undefined,
    screenCommand = hasSharedScreen(sentLocation) ? cohoWatchRoom.pending() : undefined,
    requestStart = performance.now(),
    msg = queue[0];
  try {
    let res = await fetch(ENDPOINT, {
      method: "POST",
      credentials: "include",
      keepalive: true,
      body: JSON.stringify({ ...me, human:me.kind===7 ? me.human:undefined, roomFormat:4, petCare:true, claimGifts:companions.claim(), ralph:ralphCommand, screen: screenCommand, seq: ++presenceSequence, away: sentAway, x: Math.round(me.x), y: Math.round(me.y), msg }),
      signal: AbortSignal.timeout(6000),
    });
    if (res.status===401 && sentStudio && sentStudio===me.studio_id) {
      travelTo("main",false);refreshStudy();toast("Studio는 로그인 후 이용해 주세요.");return;
    }
    if (!res.ok) throw new Error("Sync failed: " + res.status);
    let { g, c, t, screen, studio, ralph, homePets, petActions } = await res.json();
    if((sentStudio||null)!==(me.studio_id||null))return;
    if(sentStudio)studioUI.receive(studio,g.find(p=>p.self),sentAction);
    companions.receive(g.find(p=>p.self),studio,homePets,t,sentOwner,petActions);
    if (hasSharedScreen(sentLocation) && sentLocation === me.location) {
      cohoWatchRoom.receive(screen, t, requestStart, screenCommand);
    }
    campusSyncReady = typeof g.find((p) => p.self)?.location === "string";
    failures = 0;
    direct.hidden = true;
    if (msg) queue.shift();
    if (s >= 0 && me.seat === s && sceneOf(me) === sentLocation && g.find((p) => p.self)?.seat !== s) {
      leaveSeat();
      toast(
        s >= 20
          ? "다른 친구가 먼저 앉았어요. 다른 빈자리를 골라 주세요."
          : s >= 15
          ? "다른 친구가 먼저 운동을 시작했어요."
          : s === 14
            ? "루나가 이미 놀고 있어요."
            : "다른 사람이 먼저 앉았어요",
      );
    }
    if(sentLocation==='salon'&&me.location==='salon'&&me.seat===s&&sentAction==='salonWait')salon.confirm(s);
    others = g
      .filter((p) => !p.self)
      .map((p) => {
        let prev = others.find((o) => o.uid === p.uid);
        const movedScene = prev && (sceneOf(prev) !== sceneOf(p) || prev.studio_id !== p.studio_id);
        return {
          ...prev,
          ...p,
          treatment:p.treatment?salon.playback(p.treatment,t,prev?.treatment):null,
          startedAt:prev?.activity===p.activity&&prev?.seat===p.seat?prev.startedAt:performance.now(),
          ...(movedScene?{said:"",until:0}:{}),
          visitor: false,
          seat: p.seat ?? -1,
          x: movedScene ? p.x : prev?.x ?? p.x,
          y: movedScene ? p.y : prev?.y ?? p.y,
          tx: p.x,
          ty: p.y,
        };
      });
    if(sentLocation==="ralph"&&me.location==="ralph"&&ralph)ralphCafe.receive(ralph,ralphCommand);
    if (typeof refreshCampusVisitors === "function") refreshCampusVisitors();
    else online.textContent = g.length + "명 접속";
    people.replaceChildren(
      ...[me, ...others].map((p) => {
        const a = document.createElement("button");
        a.type = "button";
        a.className = "person";
        a.onclick = () => {
          roster.close();
          showPlayerCalendar(p);
        };
        a.textContent = p.name + " · " + (p.studio_id?studioUI.name(p):campusPlaces[locationOf(p)].name) + " · " + characterName(p) + " · " + activityLabel(p);
        return a;
      }),
    );
    if (friendMenu.open) renderFriends();
    if (document.hidden !== sentAway) syncQueued = true;
    if (campusMap.open) renderCampusMap();
    if (cafeMeetingMenu.open) renderCafeSeats();
    document.dispatchEvent(new CustomEvent("palm-room",{detail:{players:g,messages:c,time:t,seenChat}}));
    if (c.at(-1)?.id !== seenChat || !started) {
      log.replaceChildren();
      if (!c.length) log.textContent = "아직 대화가 없어요.";
      for (let m of c) {
        let line = document.createElement("div"),
          b = document.createElement("b");
        b.style.color = "#a13632";
        b.textContent = m.name + "  ";
        line.append(b, m.msg);
        log.append(line);
        if (m.id > seenChat && t - m.t < 6000) {
          let p = [me, ...others].find((o) => (o === me ? id.slice(0, 10) : o.uid) === m.uid);
          if (p && (p.studio_id||null)===(me.studio_id||null)) {
            p.said = m.msg;
            p.until = performance.now() + 6000;
          }
        }
      }
      seenChat = c.at(-1)?.id || 0;
      log.scrollTop = log.scrollHeight;
      started = true;
    }
  } catch {
    online.textContent = "재연결 중";
    if (++failures >= 2) direct.hidden = localHost;
    if (campusMap.open) renderCampusMap();
  } finally {
    busy = false;
    if (syncQueued) {
      syncQueued = false;
      queueMicrotask(sync);
    }
  }
}
historyBtn.onclick = () => {
  log.hidden = !log.hidden;
  log.scrollTop = log.scrollHeight;
};
message.onfocus = () => {
  keys = {};
  log.hidden = false;
  log.scrollTop = log.scrollHeight;
};
function sendPublicChat(text) {
  if (!joined) return false;
  const m = text.trim().slice(0, 100);
  if (!m) return false;
  if (failures) {
    toast("연결을 확인한 뒤 다시 보내 주세요.");
    return false;
  }
  if (Date.now() - lastSent < 1000 || queue.length) {
    toast("잠시 후에 보내 주세요.");
    return false;
  }
  lastSent = Date.now();
  queue.push(m);
  me.said = m;
  me.until = performance.now() + 6000;
  log.hidden = true;
  sync();
  return true;
}
document.querySelector("#chatbox form").onsubmit = (ev) => {
  ev.preventDefault();
  if (!sendPublicChat(message.value)) return;
  message.value = "";
  message.blur();
  log.hidden = true;
};
onpagehide = () => {
  if (!joined) return;
  active = false;
  navigator.sendBeacon(ENDPOINT, JSON.stringify({ ...me, human:me.kind===7?me.human:undefined, seq: ++presenceSequence, x: 0, y: 150, leave: true }));
};
onpageshow = () => {
  active = joined;
  sync();
};
// Keep peers' locations current in background tabs too. A wall-clock window
// can miss throttled timers repeatedly, leaving a friend's old scene cached.
setInterval(sync, 650);
document.addEventListener("visibilitychange", () => {
  if (joined && active && document.hidden) {
    leaveSeat();
    navigator.sendBeacon(ENDPOINT, JSON.stringify({ ...me, human:me.kind===7?me.human:undefined, seq: ++presenceSequence, away: true, x: Math.round(me.x), y: Math.round(me.y) }));
  }
  sync();
});
