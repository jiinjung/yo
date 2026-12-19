// The campus destinations share the same pixel palette and drawing helpers as Main Quad.
const campusBackgrounds = new Map();

function makeCampusBackground(place) {
  if (campusBackgrounds.has(place)) return campusBackgrounds.get(place);
  const canvas = document.createElement("canvas");
  canvas.width = 1000;
  canvas.height = 600;
  const previousContext = c, previousSeed = seed;
  c = canvas.getContext("2d");
  c.imageSmoothingEnabled = false;
  c.translate(180, 120);
  seed = place === "oval" ? 918 : 1547;
  try {
    campusSky();
    if (place === "oval") campusOval();
    else campusCoupa();
    campusBackgrounds.set(place, canvas);
  } finally {
    c = previousContext;
    seed = previousSeed;
  }
  return canvas;
}

function campusSky() {
  r(-180, -120, 1000, 600, "#80cff6");
  for (let i = 0; i < 8; i++) r(-180, 7 + i * 11, 1000, 11, "hsl(196,90%," + (75 + i * 2) + "%)");
  for (let x = -160; x < 820; x += 117 + R(60)) {
    const y = 24 + R(25);
    for (let j = 0; j < 7; j++) {
      const h = 6 + R(9);
      e(x + j * 8, y - h / 2, h + 4, h / 2, white);
    }
    r(x - 14, y + 2, 74, 2, white);
  }
  for (const [y, k] of [[78, "#83b9ad"], [93, "#619b80"], [108, "#39765d"]])
    for (let x = -180; x < 830; x += 19) e(x, y + R(9), 31, 14 + R(10), k);
}

function campusGrass(y = 118) {
  r(-180, y, 1000, 500, "#98cf60");
  for (let i = 0; i < 7900; i++) {
    const x = R(1000) - 180, yy = y + R(500 - y);
    r(x, yy, 1 + R(4), 1, ["#b4df6c", "#7dbc56", "#8ec45a", "#cae977"][i % 4]);
    if (i % 14 === 0) {
      r(x, yy - 2, 1, 2, "#6aad51");
      r(x + 2, yy - 1, 1, 2, "#6aad51");
    }
  }
}

function campusTree(x, y, size = 1) {
  at(x, y, () => {
    shadow(0, 0, 28, 7);
    box(-5, -41, 11, 42, "#ac6a3d", "#633c35");
    r(-3, -39, 3, 39, "#e5a85a");
    for (let j = 0; j < 15; j++) {
      const xx = R(43) - 21, yy = -36 - R(37);
      e(xx, yy, 12 + R(8), 11 + R(5), "#286647");
      e(xx - 2, yy - 3, 10 + R(6), 8 + R(4), "#4b9551");
      e(xx - 5, yy - 6, 6 + R(5), 5, "#84bc54");
      r(xx - 5, yy - 9, 4, 1, "#b5d65c");
    }
  }, size);
}

function campusBench(x, y) {
  shadow(x, y + 2, 25, 5);
  for (const dx of [-19, 16]) {
    box(x + dx, y - 15, 4, 20, "#4d5a50");
    r(x + dx - 2, y + 3, 8, 2, "#425048");
  }
  for (const dy of [-18, -12, -3]) {
    box(x - 25, y + dy, 51, 5, "#b87547");
    r(x - 23, y + dy + 1, 47, 1, "#f0bd78");
  }
}

function campusOval() {
  // The distant sandstone arcade and church make this recognizably Stanford.
  for (let x = 154; x < 486; x += 24) {
    box(x, 80, 25, 39, "#edbe80", "#aa7652");
    e(x + 12, 96, 8, 10, "#805e52");
    r(x + 4, 96, 17, 20, "#805e52");
    e(x + 12, 97, 5, 7, "#496157");
    r(x + 7, 97, 11, 18, "#496157");
    r(x, 114, 25, 4, "#f5d299");
  }
  roof(156, 71, 328, 7);
  at(320, 0, () => {
    box(-24, 55, 49, 63, "#f7cc8e", "#a56649");
    r(16, 56, 8, 61, "#cc955f");
    roof(-23, 43, 47, 8);
    box(-12, 24, 25, 26, "#f7cc8e", "#a56649");
    roof(-11, 17, 23, 5);
    r(-1, 9, 2, 11, "#844937");
    r(-4, 12, 8, 2, "#844937");
    e(0, 81, 11, 11, "#b47c50");
    e(0, 81, 8, 8, "#6c7782");
    for (let j = -1; j <= 1; j++) {
      r(-7, 80 + j * 4, 15, 1, "#dfb476");
      r(j * 4, 74, 1, 15, "#dfb476");
    }
    e(0, 103, 8, 10, "#704c43");
    r(-8, 103, 17, 14, "#704c43");
    r(-1, 101, 2, 16, "#9e714d");
    r(-25, 117, 51, 3, "#d39c65");
  });
  campusGrass(120);
  path(-180, 120, 1000, 21);
  // A thick oval promenade around a softly striped lawn.
  e(320, 242, 254, 114, "#699f52");
  e(320, 239, 252, 113, "#d2a776");
  e(320, 237, 249, 111, "#f7dba3");
  e(320, 236, 237, 100, "#ecc58c");
  e(320, 233, 212, 87, "#739f4d");
  e(320, 231, 209, 84, "#a7d66a");
  for (let y = 149; y < 316; y += 11) {
    const spread = Math.floor(207 * Math.sqrt(Math.max(0, 1 - ((y - 231) / 84) ** 2)));
    r(320 - spread, y, spread * 2 + 1, 5, "#a0cf63");
  }
  for (let i = 0; i < 1150; i++) {
    const x = 110 + R(420), y = 147 + R(170);
    if (((x - 320) / 208) ** 2 + ((y - 231) / 82) ** 2 < 1)
      r(x, y, 2 + R(2), 1, i % 2 ? "#bce17a" : "#8fc15c");
  }
  path(307, 130, 26, 226);
  r(306, 140, 1, 191, "#d0a76d");
  r(334, 140, 1, 191, "#d0a76d");
  e(320, 244, 32, 13, "#be925f");
  e(320, 242, 31, 13, "#f4d79b");
  e(320, 241, 25, 9, "#e7bf83");
  // Inlaid camera marks the actual photo action point.
  box(313, 237, 15, 9, "#9b784e", "#c9a469");
  r(316, 235, 6, 2, "#9b784e");
  e(320, 241, 3, 3, "#f4d79b");
  for (const x of [170, 470]) {
    bush(x, 128, 28);
    flowers(x, 120, 16);
  }
  for (const [x, y, h] of [[78, 172, 82], [562, 172, 82], [32, 291, 96], [608, 291, 96], [-60, 389, 100], [700, 389, 100]])
    palm(x, y, h);
  for (const [x, y] of [[-90, 189], [730, 192], [-151, 325], [793, 328]]) campusTree(x, y, 1.2);
  for (const x of [152, 488]) {
    campusBench(x, 333);
    flowers(x, 347, 10);
  }
  for (const x of [45, 595]) {
    bush(x, 354, 23);
    flowers(x, 348, 18);
  }
  // Low signs sit beyond the avatar's photo spot and keep the lawn open.
  box(281, 350, 79, 22, "#35634d");
  r(283, 352, 75, 1, "#a2be73");
  label(320, 360, "THE OVAL", "#fff0c7", 9);
  label(320, 368, "PHOTO SPOT", "#c5d99a", 6);
  for (const x of [286, 350]) box(x, 372, 4, 13, "#a26d41");
  path(-180, 400, 1000, 28);
  for (let x = -155; x < 820; x += 65) {
    bush(x, 439, 19);
    flowers(x, 433, 9);
  }
}

function campusTable(x, y, striped = false) {
  shadow(x, y + 2, 30, 8);
  for (const dx of [-26, 26]) {
    box(x + dx - 5, y - 8, 11, 13, "#497367");
    box(x + dx - 6, y - 12, 13, 6, "#7caa86");
    r(x + dx - 4, y - 10, 9, 1, "#c5db9c");
    r(x + dx - 4, y - 3, 9, 4, "#a8bd80");
    r(x + dx - 3, y - 3, 7, 1, "#f3dda5");
    r(x + dx - 4, y + 4, 2, 6, "#4b5147");
    r(x + dx + 3, y + 4, 2, 6, "#4b5147");
  }
  box(x - 3, y - 12, 7, 20, "#5b6352");
  oval(x, y - 13, 22, 9, "#e9bc80", "#77513d");
  e(x, y - 15, 19, 6, "#f7d49a");
  mug(x - 9, y - 15);
  box(x + 4, y - 20, 9, 6, "#fff6cd");
  r(x + 5, y - 19, 7, 1, "#b5b17d");
  if (striped) {
    box(x - 1, y - 70, 3, 58, "#9b6c48");
    for (let j = 0; j < 16; j++) {
      const width = 4 + j * 2;
      r(x - width, y - 77 + j, width * 2 + 1, 1, "#974b40");
      r(x - Math.floor(width / 2), y - 77 + j, width + 1, 1, "#fff0c6");
    }
    r(x - 33, y - 61, 67, 4, "#cf6b50");
    for (let i = -29; i <= 29; i += 12) r(x + i, y - 61, 6, 5, "#fff0c6");
    e(x, y - 78, 3, 2, "#e5b177");
  }
}

function campusCoupa() {
  campusGrass(118);
  path(-180, 177, 1000, 22);
  path(282, 185, 76, 315);
  // Herringbone-colored patio, with flower beds outside the busy center.
  box(56, 190, 528, 159, "#c59468", "#a87c59");
  for (let y = 192; y < 347; y += 10)
    for (let x = 58 - ((y / 10 | 0) % 2) * 17; x < 582; x += 34) {
      const left = Math.max(58, x), width = Math.min(x + 33, 582) - left;
      if (width > 0) {
        r(left, y, width, 9, ["#e6bc87", "#ecc692", "#dfb07b"][R(3)]);
        r(left, y, width, 1, "#f9d8a2");
      }
    }
  // Library wings behind the cafe's red awning.
  for (const x of [83, 472]) {
    box(x, 76, 86, 99, "#e8c28e", "#9b7556");
    roof(x + 7, 64, 72, 8);
    for (const xx of [x + 13, x + 48]) {
      box(xx, 96, 23, 41, "#52736e", "#af825b");
      r(xx + 2, 98, 19, 2, "#b5d4b2");
      r(xx + 10, 98, 2, 36, "#e7c58e");
      r(xx + 2, 115, 19, 2, "#e7c58e");
    }
    r(x, 145, 86, 3, "#c99764");
    r(x, 148, 86, 1, "#ffe0aa");
  }
  shadow(320, 181, 150, 9);
  box(181, 79, 278, 102, "#e9bd7d", "#935e47");
  box(191, 98, 258, 64, "#493d37", "#a16646");
  r(193, 100, 254, 39, "#625345");
  r(193, 101, 254, 2, "#806c50");
  // Shelves with cups, coffee bags and warm hanging lights.
  for (let x = 202; x <= 250; x += 12) {
    box(x, 112, 7, 11, x % 24 ? "#bd7349" : "#e3bb79");
    r(x + 1, 116, 5, 4, "#fff0bf");
  }
  r(199, 125, 64, 3, "#c68c56");
  for (const x of [219, 320, 419]) {
    r(x, 101, 1, 9, "#b49d77");
    e(x, 112, 6, 4, "#f6c367");
    r(x - 7, 114, 15, 2, "#ffebad");
  }
  // Espresso machine and grinder remain visible above the pickup counter.
  box(284, 116, 49, 27, "#a3b9b5", "#374d4a");
  r(286, 118, 45, 4, "#e2e8ce");
  box(290, 126, 36, 12, "#445952", "#647a6c");
  for (const x of [296, 314]) {
    r(x, 126, 2, 6, "#d5ddc9");
    mug(x + 1, 140);
  }
  r(286, 140, 45, 3, "#d9d6b5");
  for (const x of [292, 301, 310, 319]) {
    box(x, 111, 7, 6, "#fff6d6");
    r(x + 1, 111, 5, 1, "#b6d1c2");
  }
  box(341, 125, 15, 18, "#637f76");
  box(343, 112, 11, 14, "#9e6d4b", "#404d45");
  r(345, 114, 3, 8, "#c29969");
  r(340, 141, 17, 3, "#d1d2b1");
  box(374, 122, 62, 22, "#a5c3ad", "#644a3d");
  r(376, 124, 58, 2, "#dcecd4");
  r(378, 128, 54, 12, "#768f77");
  for (const x of [385, 402, 419]) {
    oval(x, 135, 6, 3, "#dfa052");
    r(x - 3, 132, 2, 3, "#f7d582");
    r(x + 1, 132, 1, 3, "#b8773f");
  }
  box(184, 145, 272, 34, "#b57e4d", "#76503b");
  for (let x = 190; x < 454; x += 14) {
    r(x, 147, 1, 30, "#d69d61");
    r(x + 11, 147, 1, 30, "#95653f");
  }
  box(179, 142, 282, 7, "#edc58c", "#785241");
  r(181, 143, 278, 2, "#ffe1a4");
  box(286, 154, 68, 17, "#3c6656", "#684b3b");
  label(320, 165, "PICK UP", "#fff3c5", 8);
  // Broad striped awning and signature red wordmark.
  roof(194, 65, 252, 9);
  box(179, 78, 282, 23, "#a34b3d", "#713d35");
  for (let x = 182; x < 459; x += 24) r(x, 80, 12, 19, "#ffe5b8");
  for (let x = 182; x < 459; x += 12) {
    r(x, 99, 12, 4, ((x - 182) / 12) % 2 ? "#a34b3d" : "#ffe5b8");
    e(x + 5, 102, 5, 2, ((x - 182) / 12) % 2 ? "#a34b3d" : "#ffe5b8");
  }
  box(272, 68, 96, 25, "#8f3d36", "#63372f");
  r(274, 70, 92, 1, "#dc9671");
  label(320, 84, "COUPA", "#fff2cc", 15);
  for (const x of [183, 454]) {
    box(x, 99, 5, 82, "#bb8856", "#78513e");
    r(x + 1, 101, 1, 78, "#f1c583");
  }
  for (const x of [173, 467]) plant(x, 186);
  for (const [x, y] of [[114, 251], [526, 251]]) campusTable(x, y, true);
  for (const [x, y] of [[165, 316], [475, 316]]) campusTable(x, y);
  // Two short queue guide marks frame the coffee interaction point.
  e(320, 216, 23, 8, "#b88e60");
  e(320, 214, 22, 8, "#f8dca0");
  at(320, 214, () => {
    box(-5, -5, 11, 9, "#a77a4f", "#d1ab72");
    box(5, -3, 4, 5, "#f8dca0", "#a77a4f");
    r(-6, 4, 14, 1, "#a77a4f");
  });
  for (const x of [284, 355]) {
    e(x, 232, 5, 2, "#9c805b");
    box(x - 1, 218, 3, 14, "#776950");
    e(x, 217, 3, 3, "#d7bc82");
  }
  for (const [x, y] of [[31, 175], [609, 175], [-58, 319], [704, 322]]) campusTree(x, y);
  for (const x of [32, 608]) {
    bush(x, 352, 22);
    flowers(x, 346, 18);
  }
  // A small pavement sign makes the available action readable in the scene.
  box(279, 353, 83, 20, "#3c6656", "#74513e");
  label(320, 362, "COFFEE & BITES", "#fff0c7", 7);
  label(320, 369, "SIP · MEET · STAY", "#bfce9d", 5);
  for (const x of [283, 355]) box(x, 373, 4, 11, "#a26d41");
  for (let x = -145; x < 820; x += 70) {
    if (Math.abs(x - 320) > 52) {
      bush(x, 402, 23);
      flowers(x, 396, 12);
    }
  }
  path(-180, 425, 1000, 26);
}

// All five cafe orders use the same small footprint so they fit in a hand or on a table.
function drawCafeItem(item, x, y, t, steam = true) {
  at(x, y, () => {
    if (item === "arepa") {
      oval(0, -4, 9, 5, "#d79736", "#845033");
      e(0, -6, 8, 4, "#ffe38a");
      r(-7, -3, 15, 3, "#7b422c");
      r(-6, -3, 4, 2, "#69a749");
      r(0, -3, 5, 2, "#69a749");
      r(-3, -2, 5, 1, "#fff0b9");
      e(0, -1, 8, 2, "#efbd55");
      for (const [xx, yy] of [[-5, -7], [0, -8], [4, -6], [-2, -5]]) r(xx, yy, 2, 1, "#c88b37");
      r(-5, -9, 5, 1, "#fff1b2");
    } else if (item === "taco") {
      oval(0, -4, 9, 6, "#e6a84a", "#875330");
      e(0, -6, 8, 4, "#ffd777");
      r(-7, -6, 15, 3, "#754530");
      for (const xx of [-6, -2, 2, 6]) {
        r(xx, -8 + (xx % 3), 3, 3, "#66a347");
        r(xx + 1, -6, 2, 2, "#e67143");
      }
      e(0, -1, 8, 3, "#efb849");
      r(-6, -3, 13, 2, "#ffdd83");
      r(-5, -2, 2, 1, "#c58a38");
      r(3, 0, 2, 1, "#c58a38");
      r(-1, -5, 5, 1, "#fff0be");
    } else {
      const latte = item === "latte", mocha = item === "mocha";
      box(5, -10, 5, 7, latte ? "#e7c996" : mocha ? "#b57449" : "#fff0ce", "#765244");
      r(6, -8, 2, 3, "#ba986d");
      box(-5, -12, 11, 14, latte ? "#eacda4" : mocha ? "#a66a45" : "#fff0ce", "#765244");
      r(-4, -8, 2, 7, latte ? "#fff2cf" : mocha ? "#d89b6a" : "#fff9df");
      if (!latte && !mocha) {
        r(-4, -5, 9, 4, "#a64b3e");
        r(-1, -4, 3, 2, "#f5d696");
      }
      oval(0, -12, 6, 3, mocha ? "#693d2c" : latte ? "#c7935e" : "#493225", "#765244");
      r(-4, -14, 9, 1, "#fff1cc");
      if (latte) {
        e(-1, -12, 3, 1, "#fff3d7");
        r(0, -11, 2, 1, "#fff3d7");
      } else if (mocha) {
        e(0, -14, 4, 2, "#fff1d2");
        e(1, -16, 2, 1, "#fff8e1");
        r(-2, -15, 2, 1, "#8d4c33");
        r(2, -14, 2, 1, "#8d4c33");
        box(4, -19, 3, 8, "#623a2b", "#4b3029");
        r(5, -17, 1, 3, "#ad7752");
      } else r(-3, -12, 3, 1, "#986749");
      if (steam) for (let i = 0; i < 2; i++) {
        const rise = (t / 100 + i * 6) % 12;
        const sway = Math.round(Math.sin(t / 220 + i));
        r(-2 + i * 5 + sway, -18 - rise, 1, 3, "#fff5d5b0");
      }
    }
  });
}

function drawCafeSeatedGuest(p, x, y, t) {
  const serious = p.activity === "meetingSerious", casual = p.activity === "meetingCasual";
  const inward = p.seat % 2 === 0 ? 1 : -1;
  const kind = appearanceOf(p), color = characterColors[kind];
  const bob = casual ? Math.round(Math.sin(t / 175)) : serious && Math.sin(t / 700) > 0.7 ? 1 : 0;
  at(x, y, () => {
    // The lifted body and forward feet distinguish sitting from standing beside a chair.
    at(0, -5 + bob, () => sprite(kind, 0, false, true, false));
    for (const side of [-1, 1]) oval(side * 5, 1 + (casual && side === -inward ? bob : 0), 4, 2, color);
    if (serious) {
      box(-7, -12, 16, 9, "#fff3cb", "#80664d");
      r(0, -11, 1, 7, "#d0b787");
      for (const yy of [-9, -6]) {
        r(-5, yy, 4, 1, "#a7b39c");
        r(2, yy, 4, 1, "#a7b39c");
      }
      const pen = Math.round(Math.sin(t / 145));
      oval(-9, -7, 3, 2, color);
      oval(8, -8 + pen, 3, 2, color);
      r(5, -14 + pen, 2, 7, "#415f61");
      r(5, -8 + pen, 2, 1, "#d9aa6b");
    } else if (casual) {
      const handY = -23 - Math.round(Math.sin(t / 200) * 3);
      r(-inward * 13 - 1, handY + 2, 3, 10, color);
      oval(-inward * 14, handY, 3, 3, color);
      // Laughing mouth and light motion marks accompany an enthusiastic raised hand.
      oval(kind === 2 ? -1 : 0, ({ 2: -12, 3: -16, 4: -31 }[kind] ?? -8) - 5 + bob, 3, 2, "#82404c", dark);
      r(-inward * 20, handY - 5, 2, 4, "#ffec9e");
      r(-inward * 24, handY, 3, 1, "#ffec9e");
    }
    if (p.cafeItem) {
      const sip = !serious && !casual && Math.sin(t / 720) > 0.65 ? 4 : 0;
      drawCafeItem(p.cafeItem, inward * 18, -8 - sip, t);
      if (!serious) oval(inward * 12, -8 - sip, 3, 2, color);
    }
  });
}

function drawCampusGadget(activity, x, y, t, cafeItem = "americano") {
  at(x, y, () => {
    if (activity === "photo") {
      // Held at face height; a repeating flash is visible to nearby friends.
      r(-8, -29, 1, 10, "#865c41");
      r(8, -29, 1, 10, "#865c41");
      box(-11, -29, 23, 14, "#455c5a", "#323d3a");
      box(-6, -33, 9, 5, "#455c5a", "#323d3a");
      r(-9, -27, 4, 3, "#dbe8d1");
      oval(2, -22, 6, 6, "#8dbdc3", "#283f43");
      e(2, -22, 3, 3, "#3d6d7a");
      r(0, -25, 2, 2, "#dff8dc");
      oval(-12, -21, 2, 3, "#ffdbb5");
      oval(12, -21, 2, 3, "#ffdbb5");
      if (t % 2600 < 210) {
        r(-10, -38, 2, 7, "#fff9cc");
        r(-15, -34, 12, 2, "#fff9cc");
        r(-13, -37, 2, 2, "#fff9cc");
        r(-7, -31, 2, 2, "#fff9cc");
        r(-10, -35, 3, 3, "#ffffff");
      }
    } else if (activity === "coffee") {
      const sip = Math.sin(t / 720) > 0.65 ? 5 : 0;
      drawCafeItem(cafeItem, 14, -10 - sip, t);
      oval(8, -11 - sip, 2, 3, "#ffdbb5");
    }
  });
}
