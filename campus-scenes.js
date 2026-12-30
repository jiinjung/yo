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
    if (place === "salon") salon.background();
    else if (place === "petshop") petArt.background();
    else if (place === "ikea") ikeaArt.showroom();
    else if (place === "studio") studioArt.background();
    else if (isBoutique(place)) boutiques[place].draw();
    else if (place === "ralph") ralphArt.background();
    else if (place === "bluebottle") blueBottle.background();
    else if (place === "coho") campusCoho();
    else if (place === "starbucks") campusStarbucks();
    else {
      campusSky();
      if (place === "oval") campusOval();
      else campusCoupa();
    }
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
  sign(320, 360, "THE OVAL", "#fff0c7", 9);
  sign(320, 368, "PHOTO SPOT", "#c5d99a", 6);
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
  sign(320, 165, "PICK UP", "#fff3c5", 8);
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
  sign(320, 84, "COUPA", "#fff2cc", 15);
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
  sign(320, 362, "COFFEE & BITES", "#fff0c7", 7);
  sign(320, 369, "SIP · MEET · STAY", "#bfce9d", 5);
  for (const x of [283, 355]) box(x, 373, 4, 11, "#a26d41");
  for (let x = -145; x < 820; x += 70) {
    if (Math.abs(x - 320) > 52) {
      bush(x, 402, 23);
      flowers(x, 396, 12);
    }
  }
  path(-180, 425, 1000, 26);
}

// Starbucks at the bookstore. The artwork is cached once in world coordinates.
function cafeGlow(x, y, w, h, color) {
  c.save();
  c.translate(x, y);
  c.scale(w, h);
  const light = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  light.addColorStop(0, color);
  light.addColorStop(1, "transparent");
  c.fillStyle = light;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

function walnutFloor() {
  const planks = ["#76432e", "#814c34", "#78452f", "#713d2b", "#75412f"];
  r(-180, 170, 1000, 310, "#502a20");
  for (let y = 170; y < 480; y += 12) {
    for (let x = -180 - R(84); x < 820; x += 86) {
      r(x, y, 85, 11, planks[R(planks.length)]);
      r(x, y, 85, 1, "#e8ab6f42");
      r(x + 1, y + 1, 1, 9, "#ffda981e");
      for (let i = 0; i < 5; i++)
        r(x + 2 + R(61), y + 2 + R(8), 3 + R(17), 1, i % 2 ? "#351b142b" : "#f7a76020");
    }
  }
  r(-180, 170, 1000, 13, "#22100e47");
  for (const side of [0, 640]) {
    // Warm panes reflected across the boards, angled towards the room.
    at(side, 0, () => {
      if (side) c.scale(-1, 1);
      for (let i = 0; i < 3; i++) {
        const x = 12 + 22 * i;
        pixelShape([[x,179],[x+18,179],[x+95,285],[x+74,285]], "#ffc6711a");
        pixelShape([[x+77,290],[x+99,290],[x+134,338],[x+109,338]], "#ffc67110");
      }
    });
  }
  cafeGlow(320, 235, 235, 128, "#ffbc653b");
  // Woven runner in front of the pick-up counter.
  box(244, 186, 153, 44, "#214439", "#371f1b");
  for (let x = 246; x < 396; x += 3) r(x, 230, 1, 2, "#c89b5f");
  box(247, 189, 147, 38, "#2c5140", "#c3965a");
  for (const x of [251, 389]) for (let y = 195; y < 226; y += 8)
    pixelShape([[x,y-3],[x+3,y],[x,y+3],[x-3,y]], "#c3965a");
  for (const x of [268, 290, 350, 372]) {
    r(x - 5, 207, 11, 1, "#b78d54");
    r(x - 1, 206, 3, 3, "#d3ac70");
  }
  oval(320, 207, 16, 11, "#183a30", "#cda463");
  r(315,204,10,7,"#ebce91");
  box(324,205,4,5,"#183a30","#ebce91");
  r(313,212,14,1,"#ebce91");
  // The front edge of the room is below the walkable area.
  r(-180, 353, 1000, 127, "#392220");
  for (let x = -180; x < 820; x += 24) box(x, 355, 24, 125, "#543023", "#32191a");
  box(-180, 349, 1000, 9, "#693b25", "#291715");
  r(-180, 350, 1000, 2, "#bb7b4f");
}

function cafeWindow(x) {
  // A recessed arch looks out over campus at dusk.
  const edge = "#251918";
  at(x, 0, () => {
    oval(0, 82, 37, 37, "#9a6038", edge);
    box(-37, 82, 75, 67, "#9a6038", edge);
    e(0, 82, 34, 34, edge);
    r(-34, 82, 69, 64, edge);
    c.save();
    c.beginPath();
    c.arc(0, 82, 31, Math.PI, 2 * Math.PI);
    c.lineTo(31, 143);
    c.lineTo(-31, 143);
    c.closePath();
    c.clip();
    const sky = ["#495171", "#626185", "#8d7390", "#b9898c", "#e1a07f", "#ffbd7a", "#ffcf8e"];
    sky.forEach((k, i) => r(-32, 50 + i * 10, 64, 10, k));
    for (let i = 0; i < 17; i++) r(R(60)-30, 63+R(44), 2+R(10), 1, "#ffd7ae61");
    for (let i = -32; i < 35; i += 7) e(i, 119, 9, 5+R(10), "#514055");
    const roofY = 114 + R(10);
    r(-32, roofY, 64, 30, "#322d40");
    r(-32, roofY, 64, 2, "#6d4142");
    for (let i = -29; i < 32; i += 7) {
      if (R(3)) r(i, roofY + 5, 3, 5, "#ffc66e");
      if (R(3)) r(i, roofY + 13, 3, 5, "#dc8d4c");
    }
    const tree = R(2) ? 18 : -20;
    r(tree, 96, 2, 48, "#28212f");
    for (let i = 0; i < 21; i++) e(tree+R(21)-10, 94+R(19), 4, 5, "#30313e");
    pixelShape([[-30,50],[18,50],[-31,122]], "#fff2c513");
    c.restore();
    for (const dx of [-11, 10]) r(dx, 52, 3, 92, edge);
    for (const y of [80, 113]) r(-32, y, 65, 3, edge);
    box(-39, 145, 79, 6, "#73422a", edge);
    r(-37, 146, 75, 1, "#df9d64");
  });
}

function cafeBookcase(x) {
  at(x, 0, () => {
    const shadow = "#271716", wood = "#704029", edge = "#bd7e46";
    const books = ["#c97045", "#8c4140", "#d4a667", "#3e7860", "#5c9293", "#b49171"];
    box(-43, 62, 87, 116, wood, shadow);
    box(-40, 65, 81, 84, shadow, edge);
    for (const y of [84, 104, 124, 144]) {
      r(-38, y-17, 77, 16, "#3c231d");
      for (const side of [-36, 4]) {
        if (y === 104 && side === 4 || y === 144 && side < 0) {
          for (const dx of [0, 11, 22]) {
            box(side+dx, y-13, 9, 14, dx ? "#265547" : "#b57640", shadow);
            r(side+dx+1, y-11, 7, 1, "#dfbc80");
            r(side+dx+3, y-7, 3, 4, "#ffdfa4");
          }
        } else {
          for (let dx = 0; dx < 30; dx += 5) {
            const h = 8 + R(8);
            r(side+dx, y-h, 4, h, books[R(books.length)]);
            r(side+dx, y-h, 1, h, "#ffce8b46");
            r(side+dx, y-3, 4, 1, "#f6cc88");
          }
        }
      }
      r(-39, y, 79, 4, wood); r(-39, y, 79, 1, edge);
    }
    r(-2, 66, 5, 82, wood);
    r(-2, 66, 1, 82, edge);
    for (const dx of [-38, 1]) {
      box(dx, 151, 38, 22, "#4b271d", shadow);
      box(dx+3, 154, 32, 16, wood, "#965833");
      r(dx+17, 157, 5, 2, "#e8b96a");
    }
    box(-45, 58, 91, 7, wood, shadow); r(-44, 59, 89, 1, edge);
    box(-44, 174, 89, 5, "#4b2820", shadow);
  });
}

function cafePendant(x, y) {
  at(x, y, () => {
    cafeGlow(0, 12, 48, 54, "#ffac424d");
    r(-1, -160, 2, 150, "#241719");
    box(-4, -13, 9, 7, "#bc7a34", "#241719");
    e(0, 2, 6, 5, "#ffcb6d");
    e(0, 2, 4, 4, "#fff4b2");
    pixelShape([[-6,-9],[6,-9],[15,1],[-15,1]], "#1d211e");
    pixelShape([[-5,-8],[5,-8],[12,0],[-12,0]], "#225144");
    pixelShape([[-4,-8],[-1,-8],[-4,0],[-10,0]], "#477660");
    r(-14, 0, 29, 2, "#d1964d");
    r(-11, 2, 23, 1, "#ffda76");
    cafeGlow(0, 5, 25, 22, "#ffc04455");
  });
}

function cafePlanter(x, y) {
  at(x, y, () => {
    e(0, 1, 15, 4, "#25141577");
    box(-9, -17, 19, 18, "#a25932", "#301b19");
    box(-11, -19, 23, 5, "#bb7642", "#371d1a");
    r(-7,-14,3,12,"#ce8c50"); r(4,-14,4,14,"#693322");
    for (const [dx,dy] of [[-13,-32],[13,-33],[1,-49],[-8,-43],[9,-41],[-6,-29],[6,-30]]) {
      pixelShape([[0,-16],[dx-2,dy],[dx+2,dy]], "#273e2e");
      oval(dx, dy, 6, 9, "#21503a", "#192e25");
      e(dx-1, dy-2, 4, 6, "#427049");
      r(dx-3,dy-6,2,6,"#87a35d"); r(dx,dy-1,1,8,"#678346");
    }
  });
}

function walnutTable(x, y) {
  // The chair centers and tabletop footprint match the café's existing hit areas.
  at(x, y, () => {
    const ink = "#281715", trim = "#cd8951";
    cafeGlow(0, -6, 68, 41, "#ffb45133");
    e(1, 7, 39, 8, "#240e0d59");
    for (const side of [-1, 1]) {
      const center = side * 26;
      for (const dx of [-7, 5]) box(center + dx, -2, 4, 13, "#75452a", ink);
      box(center - 9, -20, 19, 22, "#623323", ink);
      box(center - 7, -18, 15, 14, "#225846", ink);
      r(center - 6, -17, 13, 2, "#4e8770");
      r(center - 1, -12, 3, 2, "#153b30");
      box(center - 9, -5, 19, 10, "#386a50", ink);
      r(center - 8, -4, 17, 2, "#77a27b");
      r(center - 7, 2, 15, 2, "#214034");
      box(side * 14 - 2, -5, 5, 16, "#4c251b", ink);
      r(side * 14 - 1, 0, 1, 8, "#9b5935");
      r(side * 14 - 1, 8, 3, 2, trim);
    }
    box(-19, -26, 39, 27, "#51281c", ink);
    box(-19, -26, 39, 22, "#87482a", ink);
    for (let i = 0; i < 4; i++) {
      const yy = -25 + i * 5;
      r(-18, yy, 37, 4, i % 2 ? "#96532f" : "#a65d35");
      r(-17 + R(16), yy+2, 11+R(9), 1, "#774026");
    }
    r(-18, -25, 37, 1, "#edb06a"); r(-18, -6, 37, 1, trim);
    r(-18, -4, 37, 1, "#67351f");
    // A little brass reading lamp leaves both sides clear for drinks.
    e(0,-21,5,2,"#41261c");
    r(-3,-23,7,2,"#d19243"); r(-1,-30,3,7,"#643a1d");
    r(-1,-30,1,7,"#ffd16d");
    pixelShape([[-4,-36],[5,-36],[8,-28],[-7,-28]], ink);
    pixelShape([[-3,-35],[4,-35],[7,-29],[-6,-29]], "#ffd57a");
    r(-3,-34,3,5,"#fff3ac"); r(-6,-29,13,1,"#ffe296");
    cafeGlow(0, -26, 21, 20, "#ffbb414d");
  });
}

function campusStarbucks() {
  const ink = "#241718", green = "#00754a", pine = "#153d32";
  const cream = "#fff6dc", brass = "#e9bc73";
  r(-180, -120, 1000, 600, "#311c19");
  // Panelled walls, overhead beams and deep skirting.
  for (let x = -184; x < 820; x += 12) {
    r(x, -120, 11, 290, ["#552d22", "#62372a", "#5c3125"][R(3)]);
    r(x, -120, 1, 290, "#895038");
  }
  for (let y = -112; y < 38; y += 18) {
    box(-180, y, 1000, 18, "#40221c", ink);
    r(-180, y + 1, 1000, 2, "#603324");
  }
  for (let x = -135; x < 820; x += 91) {
    const shift = (x - 320) * .46;
    pixelShape([[x-9,38],[x+9,38],[x+shift+13,-120],[x+shift-13,-120]], "#241416");
  }
  box(-180, 30, 1000, 13, "#49261d", ink);
  r(-180, 31, 1000, 2, "#945936");
  r(-180, 41, 1000, 1, "#b07441");
  r(-180, 159, 1000, 12, "#2c1817");
  r(-180, 160, 1000, 2, "#965531");
  walnutFloor();
  for (const x of [-133,-46,41,599,686,773]) cafeWindow(x);
  for (const x of [126, 514]) {
    e(x, 179, 49, 5, "#190f0f66");
    cafeBookcase(x);
    cafePendant(x, 49);
  }
  for (const x of [-2, 642]) {
    for (const y of [199, 289, 364]) cafePlanter(x, y);
  }
  // Espresso bar with a recessed back wall and a softly lit pastry case.
  e(320, 181, 150, 9, "#190f0f55");
  box(179, 43, 282, 139, "#49261d", ink);
  box(185, 48, 270, 101, "#211a18", "#8b4a2e");
  for (let x = 187; x < 453; x += 6) {
    r(x, 50, 5, 95, "#46281e"); r(x, 50, 1, 95, "#613a27");
  }
  for (const x of [183, 451]) {
    box(x, 44, 6, 136, "#71412b", ink);
    r(x + 1, 46, 1, 133, "#b26c3c");
  }
  r(189, 93, 262, 4, "#271916");
  r(192, 96, 256, 1, "#ffc565");
  cafeGlow(320, 99, 154, 57, "#ffbd533d");
  for (const x of [202, 229, 256]) {
    box(x, 102, 25, 23, brass, "#311f1d");
    r(x + 2, 104, 21, 19, ink);
    r(x + 8, 106, 9, 2, brass);
    for (let i = 0; i < 4; i++) {
      r(x + 4, 111 + 3*i, 8 + R(5), 1, cream);
      r(x + 18, 111 + 3*i, 3, 1, "#b1d9b4");
    }
  }
  for (let x = 204; x < 273; x += 11) {
    box(x, 132, 8, 12, x % 2 ? brass : green, ink);
    r(x + 1, 134, 6, 2, "#e6dfc2"); r(x + 3, 138, 2, 3, cream);
  }
  // Leave space between the machine and the pastry case for the barista.
  at(-19,0,()=>{
    box(292, 116, 48, 29, "#98b7ad", ink);
    r(294, 118, 44, 3, cream);
    box(296, 124, 40, 18, "#28493f", "#638778");
    for (const x of [302, 321]) {
      r(x + 2, 125, 3, 8, brass); mug(x + 3, 141);
      r(x + 5, 129, 7, 2, "#292424");
    }
    for (const x of [298,308,318,328]) mug(x,114);
    box(345, 125, 13, 20, "#567a68", ink);
    box(346, 113, 11, 13, "#ad683b", ink);
    r(348, 114, 2, 9, brass);
  });
  // Bakery case, glass highlights and pendant lamps.
  box(373, 119, 65, 26, "#8fbbad", ink);
  r(375, 121, 61, 21, "#645243");
  for (const [i, item] of ["cookie", "croissant", "cookie"].entries())
    at(385 + 20 * i, 138, () => bakeryItem(item), .76);
  r(375, 139, 61, 2, cream);
  pixelShape([[380,121],[392,121],[382,142],[375,142]], "#fffde744");
  r(375, 122, 61, 2, "#fffde788");
  for (const x of [198, 256, 388, 442]) {
    r(x, 95, 1, 16, ink);
    e(x, 113, 10, 9, "#ffda772b");
    e(x, 111, 5, 4, "#ffe8a4");
    r(x-5, 108, 11, 3, brass);
    r(x-2, 106, 5, 2, "#d88c39");
    r(x-2, 112, 5, 2, cream);
  }
  box(179, 145, 282, 38, "#482119", ink);
  for (let x = 182; x < 457; x += 6) {
    r(x, 151, 5, 27, "#6d3822"); r(x, 151, 1, 27, "#985632");
  }
  box(177, 143, 286, 7, "#985430", "#331916");
  r(179, 144, 282, 2, "#d39557"); r(182, 179, 276, 1, "#bb8145");
  box(282, 154, 77, 19, pine, brass);
  sign(320, 167, "PICK UP", cream, 10);
  for (const x of [174, 466]) cafePlanter(x, 188);
  for (const x of [211,429]) cafePendant(x, 75);
  cafeGlow(320, 72, 115, 38, "#ffcb753b");
  box(234, 54, 173, 36, "#2b170d", "#190f0d");
  box(236, 56, 169, 32, pine, "#d5a456");
  sign(335, 78, "STARBUCKS", cream, 17, 900);
  oval(256, 72, 19, 19, cream, ink);
  e(256, 72, 16, 16, green);
  at(256, 72, () => {
    r(-7,-3,14,8,cream); r(-5,5,10,2,cream);
    r(6,-2,5,6,cream); r(7,0,2,2,green);
    r(-8,8,17,1,cream);
    for (const x of [-4,0,4]) {
      r(x,-10,1,3,cream); r(x-1,-7,1,2,cream);
    }
  });
  for (const [i, table] of starbucksZones.entries()) {
    if (table.large) starbucksStudyTable(table);
    else walnutTable(table.cx,table.places[0][1]);
    const y = table.large ? 294 : 248;
    box(table.cx-6,y-8,13,10,"#133f35","#d6a15d");
    sign(table.cx,y,String(i+1),cream,7,800);

  }
}

// The same miniature goes on the menu, into the player's hand and onto the table.
function bakeryItem(item) {
  if (item === "cookie") {
    oval(0, -4, 10, 7, "#a9552a", "#623828");
    e(0, -6, 9, 6, "#de8c38");
    e(-1, -7, 8, 5, "#ffc267");
    r(-5, -11, 6, 1, "#ffe7a1");
    for (const [xx, yy] of [[-6,-7], [-2,-10], [3,-8], [-3,-5], [5,-5], [0,-3]]) {
      r(xx, yy, 3, 2, "#693325"); r(xx, yy, 2, 1, "#965035");
    }
  } else {
    // Tapered horns and nested folded pastry layers.
    for (const side of [-1, 1]) {
      oval(side * 9, -2, 3, 3, "#b76126", "#753720");
      oval(side * 7, -5, 4, 4, "#d87622", "#843a20");
      e(side * 7, -6, 3, 2, "#ffb642");
      oval(side * 4, -7, 4, 5, "#ee9128", "#97461b");
      e(side * 4, -8, 3, 3, "#ffc251");
      r(side * 6 - 1, -10, 2, 2, "#fff0a2");
      r(side * 9 - 1, -5, 2, 2, "#ffda78");
    }
    oval(0, -8, 4, 6, "#dc7d1c", "#924420");
    e(0, -9, 3, 4, "#ffc448");
    r(-2, -12, 5, 2, "#fff2a6");
    r(-1, -7, 3, 1, "#ffe68a");
  }
}
function starbucksCup(item, t, steam) {
  const iced = item === "refresher", mocha = item === "mocha", latte = item === "latte";
  const line = "#294038";
  const fill = iced ? "#ef5475" : latte ? "#efc289" : mocha ? "#9c6041" : "#fff9ea";
  box(-5, -9, 11, 11, fill, line);
  box(-6, -14, 13, 9, fill, line);
  r(-4, -8, 9, 4, fill);
  r(-4, -12, 2, 9, "#ffffff8c");
  if (iced) {
    r(2, -22, 2, 10, "#005a3d");
    r(3, -22, 1, 9, "#29b077");
    box(-7, -15, 15, 3, "#ffefe6", line);
    for (const [x, y] of [[-4,-12], [0,-11], [3,-9], [-3,-4], [2,-2]]) {
      r(x, y, 3, 2, "#ffb6b9"); r(x, y, 1, 1, white);
    }
    r(3, -12, 2, 2, "#a42153");
    r(-4, -7, 3, 2, "#ad1742");
  } else {
    if (mocha) {
      oval(0, -15, 5, 3, "#ffefd7", "#633d31");
      e(-1, -18, 3, 2, "#fffbec");
      r(-3, -16, 2, 1, "#93442f"); r(1, -18, 2, 1, "#93442f");
    } else {
      box(-6, -17, 13, 4, latte ? "#fffdf2" : "#3c5148", line);
      r(-4, -16, 7, 1, latte ? "#c3d6bd" : "#94a89d");
    }
    box(-7, -14, 15, 3, "#f6f5e5", line);
    if (steam) for (let i = 0; i < 2; i++) {
      r(-3 + i * 5 + Math.sin(t / 220 + i), -19 - (t / 120 + i * 5) % 10, 1, 3, "#fff8e7bd");
    }
  }
  oval(0, -6, 4, 4, "#00754a", "#fff9e7");
  r(-2, -7, 5, 1, white);
  r(-1, -6, 3, 2, white);
  r(0, -9, 1, 2, white);
}

function drawCafeItem(item, x, y, t, steam = true) {
  at(x, y, () => {
    if(sceneOf(me)==="ralph")ralphArt.item(item,t,steam);
    else if(sceneOf(me)==="bluebottle")blueBottle.item(item,t,steam);
    else if (sceneOf(me) === "coho") cohoItem(item, t, steam);
    else if (item === "cookie" || item === "croissant") bakeryItem(item);
    else if (sceneOf(me) === "starbucks") starbucksCup(item, t, steam);
    else if (item === "arepa") {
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
  const shop = cafeShops[p.location];
  const chair = shop.zones && shop.seats.find(s=>s.id===p.seat);
  const inward = chair?.zone === "sofa" ? (chair.x > 488 ? -1 : 1) : p.seat % 2 === 0 ? 1 : -1;
  const kind = appearanceOf(p), color = kind===7?humanArt.skin(p.human):characterColors[kind];
  const bob = casual ? Math.round(Math.sin(t / 175)) : serious && Math.sin(t / 700) > 0.7 ? 1 : 0;
  at(x, y, () => {
    // The lifted body and forward feet distinguish sitting from standing beside a chair.
    const bodyY = chair && p.activity === "sit" ? -1 : -5;
    at(0, bodyY + bob, () => sprite(kind, 0, false, true, false, p.outfit,p.human));
    for (const side of [-1, 1]) {
      const footY = chair ? bodyY - 1 + bob : 1 + (casual && side === -inward ? bob : 0);
      oval(side * 5, footY, 4, 2, kind===7?"#fff9ea":color);
    }
    if(p.location==="ralph"&&p.activity==="novel")ralphArt.book(t);
    else if (p.activity==="study"&&p.location==="bluebottle"&&chair.zone==="steps"){
      blueBottle.read(t);
    } else if (p.activity === "study") {
      for (const side of [-1,1]) oval(side*9, -7+Math.round(Math.sin(t/95)*side), 3, 2, color);
      box(-10,-12,21,12,"#90aeb6","#302735");
      r(-9,-11,19,2,"#cfe0dd");
      box(-12,-2,25,4,"#dbdfe1","#302735");
      e(0,-6,2,2,white); r(1,-9,2,1,"#7bedd6");
    } else if (serious) {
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
      if(kind!==7)oval(kind === 2 ? -1 : 0, characterFaceY(kind) - outfitLift(kind, p.outfit) - 5 + bob, 3, 2, "#82404c", dark);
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

// A single walnut slab shared by two pairs of chairs. Use the same coordinates
// for the painted seats, tap targets and walking destinations.
function starbucksStudyTable({cx, places}) {
  const ink="#25191b", trim="#e4aa5c";
  cafeGlow(cx,264,105,80,"#ffb75b29");
  e(cx,308,67,9,"#220e1245");
  for (const [x,y] of places) at(x,y,()=>{
    e(0,7,19,5,"#230e134d");
    for(const dx of [-12,8]) box(dx,-1,5,13,"#694029",ink);
    box(-15,-24,31,28,"#643725",ink);
    r(-13,-23,27,2,"#bb7241");
    box(-13,-20,27,15,"#215340",ink);
    r(-12,-19,25,2,"#41775c");
    for(const dx of [-6,5]) {
      r(dx,-13,2,2,"#0e382d");
      r(dx,-11,2,1,"#4c8663");
    }
    box(-15,-6,31,11,"#226044",ink);
    r(-13,-5,27,2,"#6f9b70");r(-13,2,27,2,"#194735");
  });
  at(cx,0,()=>{
    for(const dx of [-32,26]) {
      box(dx,285,7,25,"#522a1b",ink);r(dx+1,299,2,9,"#965431");
      r(dx+1,305,5,2,trim);
    }
    box(-38,222,77,78,"#53271d",ink);
    box(-38,222,77,72,"#64321e",ink);
    for(let i=0;i<7;i++) {
      const y=223+i*10;
      r(-37,y,75,9,i%2?"#9b5732":"#a96137");r(-36,y,73,1,"#c78047");
      for(let j=0;j<6;j++) r(-35+R(53),y+2+R(6),5+R(14),1,j%2?"#602f235c":"#ffc57043");
    }
    r(-37,223,75,2,"#e6a764");r(-37,291,75,2,trim);r(-37,295,75,1,"#86452a");
    for(const dx of [-32,18]) for(const y of [230,278]) {
      box(dx,y,15,11,"#a86739","#804125");
      r(dx+2,y+2,11,7,"#ecbf76"); r(dx+3,y+3,9,5,"#7b422b");
      r(dx+4,y+4,7,3,"#a15932");
    }
    // A pleated brass lamp, a notebook and the brass power strip along the spine.
    e(0,246,10,4,"#683923");
    box(-7,242,15,5,"#c58640",ink);r(-6,243,13,1,trim);
    box(-2,229,5,15,"#a6622e",ink);r(-1,231,1,11,"#ffe48c");
    pixelShape([[-7,218],[8,218],[13,233],[-12,233]],ink);
    pixelShape([[-6,219],[7,219],[11,231],[-10,231]],"#f2b75c");
    for(const dx of [-5,0,5]) r(dx,220,2,11,"#ffe49a");
    r(-9,232,19,2,"#fff4c3");
    cafeGlow(0,234,40,39,"#ffb03a59");
    box(-9,253,19,5,"#4d3026",ink);
    for(const dx of [-6,3]) r(dx,254,4,2,"#dbb077");
    box(-11,266,22,14,"#164939",ink);r(-9,276,18,2,"#fcdfac");
    box(-8,263,17,11,"#fff0ca","#693b26");
    for(let j=0;j<3;j++) r(-5,265+3*j,10,1,"#c4a88c");
    r(1,263,2,10,"#48333a");r(1,263,2,2,"#efcf73");
  });
}

// A separate close-up keeps the eyes crisp without enlarging the shop sprite.
function drawBaristaPortrait() {
  const ink="#201926", hair="#191822", mid="#302d40", light="#4b455c";
  const skin="#ffdcbb", warm="#ed9f7c", blush="#ffb192", shadow="#be705e";
  const shape=pixelShape;
  // Shirt, apron straps and the open collar.
  shape([[1,64],[6,58],[24,51],[41,51],[57,58],[63,64]],ink);
  shape([[3,64],[7,59],[24,52],[41,52],[56,59],[61,64]],"#fff9e6");
  shape([[23,43],[41,43],[41,54],[32,64],[23,54]],ink);
  shape([[24,45],[40,45],[40,54],[32,63],[24,54]],warm);
  shape([[24,49],[40,49],[40,54],[32,59],[24,54]],shadow);
  for(const d of [1,-1]) at(32,0,()=>{
    c.scale(d,1);
    shape([[0,64],[9,51],[17,55],[12,64]],"#aaa9b1");
    shape([[1,64],[9,52],[16,55],[11,62],[8,60]],"#fff9e6");
    shape([[15,55],[19,57],[17,64],[12,64]],"#006241");
  });
  // Hair silhouette, ears, angular jaw and a small silver stud.
  oval(32,24,24,21,hair,ink);
  for(const d of [-1,1]) {
    oval(32+20*d,36,4,6,warm,ink);
    r(31+21*d,34,2,4,shadow);
  }
  box(51,40,4,4,"#d1dae1",ink);r(52,41,1,1,"#fff");
  shape([[11,20],[53,20],[51,39],[48,45],[37,54],[34,55],[30,55],[27,54],[16,45],[13,39]],ink);
  shape([[12,20],[52,20],[50,39],[47,44],[36,53],[33,54],[30,54],[28,53],[17,44],[14,39]],warm);
  shape([[15,26],[36,12],[49,24],[49,37],[46,43],[36,51],[33,52],[30,52],[27,51],[18,43],[15,38]],skin);
  // Mirrored, swept brows and almond-shaped eyes. Both catchlights face the window.
  for(const d of [1,-1]) at(32,0,()=>{
    c.scale(d,1);
    shape([[3,26],[12,23],[17,25],[11,25],[4,28]],"#372331");
    shape([[4,30],[9,27],[15,28],[10,28]],"#d88769");
    shape([[3,34],[7,30],[15,30],[14,35],[11,38],[5,37]],"#fffcf1");
    oval(9,33,4,4,"#844532",ink);
    e(9,32,3,3,"#261c2b");
    r(8,36,3,1,"#dc9050");r(11,35,1,1,"#ffc571");
    shape([[3,34],[5,30],[9,29],[15,29],[18,28],[15,32],[14,34],[13,31],[7,31]],ink);
    r(d===1?7:10,31,2,2,"#fff");r(d===1?11:7,34,1,1,"#ffe0a4");
    r(7,37,5,1,"#9c6052");r(12,36,2,1,"#7a4741");
    r(10,39,5,2,blush);r(8,39,2,1,"#ffc3a1");
  });
  r(31,39,1,2,warm);r(32,41,2,1,shadow);r(32,39,1,1,"#fff7da");
  r(27,45,10,1,"#763838");r(26,44,2,1,"#763838");r(36,44,2,1,"#763838");
  r(37,43,1,1,shadow);r(30,47,5,1,"#f19b80");
  // Layered curtain fringe parted above his right eye.
  shape([[10,36],[6,23],[9,16],[5,18],[12,10],[22,4],[30,4],[36,6],[43,2],
    [42,5],[52,9],[57,19],[55,18],[57,26],[52,36],[50,29],[48,26],[49,30],
    [44,25],[41,20],[42,24],[37,19],[36,14],[34,21],[28,26],[30,21],
    [24,24],[18,25],[15,30],[16,25],[13,29],[13,36]],hair);
  shape([[9,24],[12,14],[20,8],[29,6],[34,8],[23,10],[16,17],[16,14]],mid);
  shape([[13,25],[19,16],[26,12],[34,10],[27,15],[24,20],[26,15],[20,21]],mid);
  shape([[29,22],[32,15],[36,12],[34,18]],mid);
  shape([[37,9],[42,6],[50,10],[54,18],[49,14],[51,19],[45,13]],mid);
  shape([[38,12],[45,15],[49,24],[44,19],[45,21]],mid);
  r(16,13,4,1,light);r(19,11,4,2,light);r(24,10,3,1,light);
  r(22,16,3,1,light);r(44,10,4,1,light);r(47,11,3,2,light);
  r(36,10,1,3,"#74504c");
}

// The barista stays behind the counter and never consumes a player seat.
function starbucksBaristaFace(t,look,smile) {
  const edge="#211922", hair="#17161f", mid="#2b2936", shine="#494453";
  const skin="#ffd6b0", shade="#de8b68";
  // A tapered jaw, warm shadow under the fringe, and a small silver ear stud.
  oval(0,-3,16,15,hair,edge);
  for(const d of [-1,1]) {
    oval(d*13,3,3,4,skin,edge);
    r(d*14-1,2,2,3,"#e88f70");
  }
  pixelShape([[-14,-7],[13,-7],[13,5],[10,10],[4,14],[-4,14],[-11,10],[-14,5]],edge);
  pixelShape([[-13,-6],[12,-6],[12,5],[9,9],[4,13],[-3,13],[-10,9],[-13,5]],shade);
  pixelShape([[-12,-7],[11,-7],[11,5],[9,8],[4,12],[-3,12],[-10,8],[-12,4]],skin);
  r(13,6,2,2,"#d5dfdf");r(13,6,1,1,white);
  // Eyes follow the cup, then look up at the customer.
  const eyesClosed=t%3950<112;
  at(look,0,()=>{
    for(const d of [-1,1]) {
      const x=6*d;
      r(x-3,-4,6,2,"#36232a");r(x+3*d,-5,2,1,"#36232a");
      if (eyesClosed) {
        r(x-2,1,5,1,edge);r(x-3,2,1,1,edge);r(x+3,2,1,1,edge);
      } else {
        r(x-3,0,7,5,"#fffaf2");
        r(x-2,0,5,6,"#452837");r(x-2,0,5,4,edge);
        r(x-1,4,3,1,"#b86b40");
        r(x-3,-1,7,2,edge);r(x+4*d,-2,1,2,edge);
        r(x-1,0,2,2,"#ffffff");
      }
      r(x-2+d*2,6,4,1,"#f29476");
    }
    r(0,4,1,2,"#d98963");
    r(-2,9,5,1,"#853733");r(3,8,1,1,"#853733");
    if(smile>.25){r(-3,8,1,1,"#853733");r(-1,10,3,1,"#df7256");}
  });
  // Swept curtain bangs cut around the eyebrows, shaded in three tones.
  pixelShape([[-15,4],[-18,-5],[-16,-11],[-18,-10],[-14,-15],[-8,-18],[-2,-17],
    [0,-16],[6,-19],[5,-17],[12,-16],[17,-10],[16,-6],[18,-7],[15,3],[12,1],
    [10,-6],[10,-2],[5,-6],[2,-11],[1,-7],[-4,-3],[-3,-7],[-9,-3],[-11,1],[-11,-5],[-13,3]],hair);
  pixelShape([[-16,-6],[-13,-14],[-7,-16],[-1,-14],[-7,-12],[-13,-8],[-13,-11]],mid);
  pixelShape([[-9,-6],[-6,-11],[1,-14],[-2,-10]],mid);
  pixelShape([[2,-15],[8,-16],[14,-12],[15,-6],[12,-10],[11,-8],[6,-13]],mid);
  r(-12,-13,4,1,shine);r(-9,-14,4,1,shine);r(7,-14,3,1,shine);r(10,-13,2,1,shine);
  r(1,-13,1,3,"#76534b");
}

const baristaFrame = document.createElement("canvas");
baristaFrame.width = 64;
baristaFrame.height = 56;
function animateStarbucks(t) {
  const edge="#211922", shirt="#fff8e8", cuff="#dbd9ca", green="#00754a", skin="#ffd6b0";
  if (starbucksPickup) {
    if (starbucksPickup.called == null && (requested !== "coffee" || !route.length)) {
      starbucksPickup.called = t;
      $("baristaCall").textContent = starbucksPickup.text;
    }
    if (starbucksPickup.called != null && t-starbucksPickup.called > 4600) {
      starbucksPickup = null;
      $("baristaCall").textContent = "";
    }
  }
  const pickup = starbucksPickup, elapsed = pickup?.called == null ? -1 : t-pickup.called;
  const phase=pickup ? (elapsed<0 ? 2800 : elapsed<1250 ? 12100 : 1200) : t%14200;
  const smooth=(a,b)=>{
    const v=Math.max(0,Math.min(1,(phase-a)/(b-a)));
    return v*v*(3-2*v);
  };
  // Greet, step to the espresso machine, pour milk, return with the cup.
  const wave=smooth(300,750)-smooth(2450,2850);
  const left=smooth(3100,5000)-smooth(9000,11000);
  const pour=smooth(5500,6600)-smooth(8150,8750);
  const serve=smooth(11000,11500)-smooth(13200,14000);
  const walk=4*left*(1-left);
  const progress=pickup ? Math.max(0,Math.min(1,(t-pickup.start)/350)) : 0;
  const x = pickup ? pickup.startX + (334-pickup.startX)*progress : 344-49*left;
  baristaX = Math.round(x);
  const bob = Math.round(walk*Math.abs(Math.sin(t/80)));
  paintPixelCanvas(baristaFrame, () => at(32,56,()=>{
    // Rolled white sleeves, button-down collar, green apron and gold name pin.
    pixelShape([[-20,0],[-18,-14],[-7,-19],[6,-19],[17,-15],[21,0]],edge);
    pixelShape([[-19,0],[-17,-13],[-7,-18],[6,-18],[16,-14],[20,0]],shirt);
    box(-5,-24,11,12,"#e39b79",edge);
    for(const d of [-1,1]) {
      pixelShape([[0,-14],[d*7,-20],[d*10,-15],[d*5,-8]],"#afaaa0");
      pixelShape([[0,-14],[d*7,-19],[d*9,-15],[d*5,-10]],shirt);
      r(10*d-1,-16,3,14,green);
    }
    box(-12,-11,25,12,green,"#123a31");
    r(-10,-10,21,1,"#36946b");r(-9,-8,6,3,"#f1bf69");r(-8,-7,4,1,"#80573a");
    e(5,-5,4,4,shirt);e(5,-5,3,3,green);r(4,-6,3,3,shirt);
    // Keep the face on the same sampling rows so its one-pixel features stay crisp.
    at(0,-32,()=>starbucksBaristaFace(t,left>.6?1:0,Math.max(wave,serve)));
    // His right hand waves, then grips the handle of the milk pitcher.
    const hx=-17+Math.round(wave*(-5+4*Math.sin(t/117))+pour*10);
    const hy=-5-Math.round(wave*19+pour*9);
    const arm=(ax,ay,bx,by)=>{
      const steps=Math.max(Math.abs(ax-bx),Math.abs(ay-by),1);
      for(let i=0;i<=steps;i++) e(ax+(bx-ax)*i/steps,ay+(by-ay)*i/steps,3,3,edge);
      for(let i=0;i<=steps;i++) e(ax+(bx-ax)*i/steps,ay+(by-ay)*i/steps,2,2,skin);
    };
    box(-20,-8,8,7,cuff,edge);arm(-17,-5,hx,hy);
    oval(hx,hy,4,4,skin,edge);
    if (wave>.25) for (const j of [-2,0,2]) r(hx+j,hy-5,1,3,skin);
    const carrying=phase>=5050 && phase<13900;
    const cupX=Math.round(12-25*serve), cupY=-1-Math.round(3*left+3*serve);
    arm(16,-4,carrying?cupX+5:15,carrying?cupY-4:-5);
    if (carrying && !pickup) {
      box(cupX-5,cupY-10,11,11,shirt,edge);
      oval(cupX,cupY-10,6,2,"#905232",edge);
      e(cupX,cupY-5,3,3,green);r(cupX-1,cupY-6,3,2,shirt);
      if (phase>7400) e(cupX,cupY-10,3,1,"#ffeab3");
      if (phase>8500) for (let i=0;i<2;i++) {
        const rise=(t/109+6*i)%13;
        r(cupX-3+i*5+Math.sin(rise/3),cupY-13-rise,1,3,"#fff6ddbb");
      }
    }
    if (phase>=5200 && phase<8830) {
      const lip=hx+12, top=hy-8;
      box(hx+1,top,10,13,"#92a3a8",edge);
      r(hx+3,top+1,3,10,shirt);r(hx+8,top+2,1,10,"#536d73");
      r(hx+10,top+1,4,2,"#c9d5ce");
      if(pour>.55) for(let j=0;j<cupY-11-top;j++)
        r(lip+(cupX-lip)*j/(cupY-11-top),top+2+j,1,2,shirt);
    }
  }));
  // Downsample the whole sprite on the pixel grid, anchored at the countertop.
  c.drawImage(baristaFrame,baristaX-24,143-42+bob,48,42);
  if (!pickup) {
    // A small speech icon marks the moving, clickable character.
    const xx=baristaX+15, yy=96+Math.round(Math.sin(t/380));
    box(xx,yy,14,9,"#fffbe7",edge);
    r(xx+2,yy+8,3,2,edge);r(xx+3,yy+7,2,2,white);
    for(const dx of [3,6,9]) r(xx+dx,yy+4,2,1,green);
  } else if (elapsed>=0 && elapsed<1250) {
    // Send the exact item from the paid receipt into the customer's hands.
    const f=Math.max(0,(elapsed-750)/500);
    const fromX=baristaX-11, fromY=142, sip=Math.sin(t/720)>.65?5:0;
    drawCafeItem(pickup.item,fromX+(me.x+14-fromX)*f,fromY+(me.y-10-sip-fromY)*f-16*Math.sin(Math.PI*f),t);
  }
}
