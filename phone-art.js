// Portraits use the same pixel drawing tools as the campus. No player data or camera access.
const phoneArt = (() => {
  const ink = "#322333", cream = "#fff4dc";
  const cast = [
    // ears, coat, shadow, markings
    ["bear", "#db9658", "#b56a47", "#784239"],
    ["bunny", "#fff7ee", "#edcbd7", "#f494a6"],
    ["cat", "#ffb051", "#db793c", "#a34833"],
    ["puppy", "#fff2cf", "#eec599", "#9f5949"],
    ["panda", "#fffbef", "#dbd0da", "#403846"],
    ["bunny", "#f4c3e1", "#d592c2", "#ee889f"],
    ["cat", "#a9badb", "#7d89b6", "#565078"],
    ["bear", "#fcf5e9", "#decac3", "#f4a497"],
    ["puppy", "#cd8051", "#ad593f", "#603744"],
    ["cat", "#fff4de", "#e9c6a9", "#d08a48"],
    ["panda", "#ffc48b", "#dd825a", "#7f4141"],
    ["bunny", "#d5c4ff", "#af95e1", "#fb9bb3"],
  ];
  const shirts = ["#e75566", "#36947d", "#f59735", "#9072d6", "#498bd7", "#e974a3"];

  function sparkle(x, y, color = cream) {
    r(x - 2, y, 5, 1, color); r(x, y - 2, 1, 5, color);
    r(x - 1, y - 1, 3, 3, color);
  }
  function sunset(w, h, horizon) {
    const sky = ["#6564ae", "#9276c7", "#b184ce", "#d694cc", "#f7a2b8", "#ffb799", "#ffd08a"];
    sky.forEach((k, i) => r(0, i * horizon / sky.length, w, Math.ceil(horizon / sky.length) + 1, k));
    const sun = w === 100 ? 50 : 89;
    for (const [x,y] of [[9,21],[79,23],[61,10],[30,41],[85,52],[52,66],[14,59],[33,13]]) {
      if (y < horizon - 14) sparkle(x, y, "#ffecc4");
    }
    for (const [x,y] of [[-4, .5],[w - 32,.61],[10,.72],[w - 54,.83],[-16,.9]]) {
      const yy = Math.round(y * horizon);
      for (let j = 0; j < 5; j++) e(x + j * 6, yy, 7, [1,3,5,3,1][j], "#ffd1b6");
      r(x - 9, yy, 45, 2, "#ffe3bc");
    }
    e(sun, horizon - 7, 14, 14, "#ffdc8b");
    e(sun, horizon - 7, 11, 11, "#fff5b4");
    r(0, horizon, w, h - horizon, "#665598");
    for (let j = 0; j < h - horizon; j++) {
      if (j < 29) r(0, horizon + j, w, 1, ["#fd979f","#cf80aa","#b074b6","#8a6ab3"][Math.floor(j / 8)]);
      if (j % 3 === 0) r(sun - 14 + (j * 7 % 11), horizon + j, 8 + (j * 13 % 17), 1, j < 16 ? "#fff7bf" : "#ffad99");
      r(j * 31 % w, horizon + j, 2 + j * 7 % 12, 1, "#ffcbbc66");
    }
  }
  function wallpaper(canvas, mini) {
    paintPixelCanvas(canvas, () => {
      sunset(100, 192, 113);
      for (const side of [-1, 1]) {
        at(side === 1 ? 2 : 98, side === 1 ? 87 : 98, () => {
          c.scale(side, 1);
          pixelShape([[2,0],[6,0],[-3,74],[-14,75]], "#412e60");
          for (const [dx, dy, bend] of [[-17,-14,8],[6,-23,5],[24,-9,9],[30,9,8],[16,23,10],[-6,24,9]]) {
            for (let j = 0; j < 32; j++) {
              const t = j / 31, y = t * dy - bend * 4 * t * (1-t);
              const z = Math.floor(4 * Math.sin(t * Math.PI));
              r(4 + t * dx, y, 2, 2 + z * 2 + (j % 3), "#412e60");
            }
          }
          e(0, 78, 30, 16, "#412e60");
        });
      }
      if (mini) {
        const heart = ["01100110","11111111","11111111","01111110","00111100","00011000"];
        heart.forEach((row, y) => [...row].forEach((v,x) => {
          if (v === "1") r(22 + x * 7, 44 + y * 7, 7, 7, "#fff9e3");
        }));
        ["#ffe4a8","#8ee7ff","#fff"].forEach((k,i) => box(16 + i * 25,145,19,23,k,ink));
      }
    });
  }

  // Scale a finished sprite so fractional zoom cannot leave seams between pixel rows.
  const sprite = document.createElement("canvas");
  sprite.width = 72;
  sprite.height = 72;
  function portrait(profile, pose, x, y, scale) {
    paintPixelCanvas(sprite, () => {
      c.setTransform(1, 0, 0, 1, 36, 32);
      pet(profile, pose);
      c.resetTransform();
    });
    c.drawImage(sprite,Math.round(x-36*scale),Math.round(y-32*scale),Math.round(72*scale),Math.round(72*scale));
  }
  function pet(profile, pose) {
    const [kind, fur, shade, patch] = cast[profile.kind];
    const shirt = shirts[profile.shirt];
    const music = pose === "piano", gym = pose === "gym";
    for (const d of [-1, 1]) {
      oval(10*d, 31, 7, 5, fur, ink);
      if (kind === "bunny") {
        oval(12*d, -16, 6, 14, fur, ink);
        e(12*d,-18,3,9,patch);
      } else if (kind === "cat") {
        pixelShape([[d*21,0],[d*20,-21],[d*18,-22],[d*4,-12]],ink);
        pixelShape([[d*19,-3],[d*18,-19],[d*5,-9]],fur);
        pixelShape([[d*17,-5],[d*16,-15],[d*9,-10]],"#ff9ba2");
      } else if (kind === "puppy") {
        oval(20*d,-1,7,14,patch,ink);
        e(21*d,4,3,6,"#ffffff22");
      } else {
        oval(15*d,-11,8,8,kind === "panda" ? patch : fur,ink);
        e(15*d,-11,5,5,patch);
      }
      if (pose === "oval" || gym) oval(18*d,17,6,6,fur,ink);
    }
    oval(0, 20, 16, 13, shirt, ink);
    r(-10,27,21,2,cream); r(-8,30,17,1,cream);
    // Rounded, shaded face with small paws and a different expression in each activity.
    oval(0, 0, 22, 17, shade, ink);
    e(0,-1,21,15,fur);
    e(-6,-11,6,2,"#ffffff50");
    if (kind === "cat") {
      for (let j = -1; j <= 1; j++) e(j*5,-12,1,3-Math.abs(j),patch);
    }
    for (const d of [-1,1]) {
      const x = d*9;
      if (kind === "panda") e(x,1,6,6,patch);
      if (kind === "puppy" && d === 1) e(x+2,-2,7,8,patch);
      if (music || (pose === "beach" && d === 1)) {
        r(x-3,1,7,2,ink); r(x-2,0,5,1,ink);
        if (kind === "panda") r(x-2,-1,5,1,cream);
      } else {
        e(x,1,2,3,"#24182b"); r(x-1,-1,2,2,"white");
      }
      e(d*14,6,4,2,"#ff938d"); r(d*14-2,5,3,1,"#ffc4b0");
      if (kind === "cat") for (const y of [5,8]) r(d*20-2,y,6,1,ink);
    }
    if (kind !== "cat") e(0,6,6,4,cream);
    r(-2,3,5,2,ink); r(-1,5,3,1,ink);
    r(0,6,1,2,ink); r(-3,7,7,1,ink); r(-4,6,1,1,ink); r(4,6,1,1,ink);
    if (gym) {
      r(-18,-10,37,5,shirt); r(-18,-8,37,2,cream);
      for (const d of [-1,1]) {
        const x = 23*d;
        box(x-11,12,23,3,"#cbdbe5",ink);
        for (const side of [-1,1]) box(x+side*8-2,9,5,9,"#4a4562",ink);
        oval(x,14,3,3,fur,ink);
      }
    }
    if (pose === "oval") {
      for (const [x,y] of [[-3,0],[3,0],[0,-3],[0,3]]) e(x-14,y-10,2,2,cream);
      e(-14,-10,2,2,"#f6ad2f");
    }
    if (pose === "cafe") {
      box(-10,15,21,19,cream,ink);
      box(-12,14,25,4,"#915741",ink); r(-9,20,19,10,"#448160");
      e(0,25,3,3,cream);
      for (const d of [-1,1]) oval(d*11,23,5,5,fur,ink);
    }
    if (pose === "books") {
      for (const d of [-1,1]) {
        e(d*9,1,7,7,ink); e(d*9,1,6,6,fur);
        e(d*9,1,2,3,ink); r(d*9-1,-1,2,2,"white");
        pixelShape([[0,20],[d*17,16],[d*17,30],[0,34]],ink);
        pixelShape([[d,21],[d*16,17],[d*16,29],[d,33]],"#457f86");
        r(d*9-4,22,9,1,"#f8d481");
        oval(d*16,25,4,4,fur,ink);
      }
      r(-2,0,5,1,ink);
    }
  }

  function piano(profile) {
    r(0,0,120,94,"#573656");
    for (let x = 0; x < 120; x += 8) r(x,0,6,75,"#79475f");
    box(14,0,92,61,"#e1a364",ink);
    box(17,0,86,57,"#735d9f",ink);
    for (let j = 0; j < 5; j++) r(18,16+j*8,84,8,["#8965ad","#b678b2","#da87a7","#f89e9e","#ffbf99"][j]);
    for (const x of [38,80]) r(x,0,2,55,ink);
    for (const [x,y] of [[29,12],[91,25],[45,32],[56,12],[22,39]]) sparkle(x,y);
    for (const [x,y] of [[22,26],[90,19],[97,38]]) {
      e(x,y,3,2,ink); r(x+2,y-10,2,11,ink); r(x+4,y-10,4,3,ink);
    }
    portrait(profile,"piano",59,47,1.25);
    box(0,71,120,24,"#472d3f",ink); r(0,72,120,2,"#ffbc81");
    for (let x = 4; x < 113; x += 8) r(x,76,7,12,cream);
    for (const x of [10,18,34,42,50,66,74,90,98,106]) r(x,76,4,7,ink);
    for (const x of [40,78]) oval(x,73,7,5,cast[profile.kind][1],ink);
  }
  function photo(canvas, profile, pose) {
    paintPixelCanvas(canvas, () => {
      function backdrop(place, x, y, w, h) {
        const scene = place === "main" ? bg : makeCampusBackground(place);
        c.drawImage(scene, x+180,y+120,w,h,0,0,120,94);
      }
      if (pose === "piano") return piano(profile);
      if (pose === "beach") {
        sunset(120,94,51); r(0,76,120,18,"#f6bc85"); r(0,75,120,2,"#fff3bb");
        for (let j = 0; j < 12; j++) r(j*23%119,78+j*7%16,4,1,"#cc805f");
        at(5,86,()=>palm(0,0,83),.8);
        shadow(50,86,25,5);
        portrait(profile,pose,50,43,1.24);
      } else if (pose === "gym") {
        backdrop("main",520,133,128,101);
        label(60,25,"GYM",cream,10);
        shadow(60,86,27,4);
        portrait(profile,pose,60,49,1.03);
        sparkle(23,43); sparkle(99,38);
      } else if (pose === "oval") {
        backdrop("oval",170,-5,300,235);
        at(8,66,()=>palm(0,0,84),.56);
        at(113,65,()=>palm(0,0,98),.49);
        shadow(60,86,26,4);
        portrait(profile,pose,60,45,1.16);
        for (let x=2; x<120; x+=9) {
          const y = 87 - x*7%9 + (x>26 && x<94 ? 10 : 0);
          r(x,y,2,10,"#397d4b"); e(x,y,3,2,x%2 ? cream : "#ff98ae"); r(x-1,y-1,2,2,"#ffa72b");
        }
      } else if (pose === "cafe") {
        backdrop("coupa",176,71,208,163);
        portrait(profile,pose,60,47,1.39);
        r(0,90,120,4,"#9b5e46"); r(0,88,120,2,"#ffc48a");
      } else {
        backdrop("starbucks",64,42,128,100);
        r(0,0,120,94,"#41213345");
        portrait(profile,pose,60,46,1.32);
        sparkle(33,32); sparkle(96,57);
      }
    });
  }

  return { wallpaper, photo, characters: cast.length, shirts: shirts.length };
})();
