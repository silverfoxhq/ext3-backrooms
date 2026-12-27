// BACKROOMED — OCTOPATH TRAVELER HD-2D CRISP PIXEL-ART SPRITE BAKERY
// Zero smooth Flash-game vector curves! Every character, monster, CRT TV, pickup & prop is
// hand-plotted on a razor-sharp 1:1 hard-edged pixel grid with crisp 1px dark-ink outlines,
// 3-tone stepped pixel shading, subtle pixel dithering, and glowing HD-2D rim highlights.

function makePix(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  c.logicalW = w;
  c.logicalH = h;
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  return { c, ctx };
}

function px(ctx, x, y, w, h, col) {
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// Draw an ASCII pixel-art sprite grid with crisp 1:1 hard pixels!
function drawMap(ctx, rows, pal, ox = 0, oy = 0) {
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === "." || ch === " ") continue;
      const col = pal[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(ox + x, oy + y, 1, 1);
    }
  }
}

// Crisp stepped pixel ground shadow (Octopath HD-2D pixel shadow, not a smooth Flash oval!)
function pixShadow(ctx, cx, cy, rx, col = "rgba(10, 8, 20, 0.58)") {
  px(ctx, cx - rx + 2, cy - 1, (rx - 2) * 2, 1, col);
  px(ctx, cx - rx, cy, rx * 2, 2, col);
  px(ctx, cx - rx + 2, cy + 2, (rx - 2) * 2, 1, col);
}

// =========================================================================
// 1. HERO: OCTOPATH HD-2D PIXEL-ART HOODED YELLOW RAIN-PARKA EXPLORER (24x28)
// =========================================================================
export function buildHDPlayer(frameIdx = 0, dir = "down") {
  const { c, ctx } = makePix(24, 28);
  const bob = frameIdx === 1 ? -1 : 0;
  const stepL = frameIdx === 1 ? -1 : frameIdx === 2 ? 1 : 0;
  const stepR = -stepL;

  pixShadow(ctx, 12, 25, 6);

  const pal = {
    K: "#100e1a", // crisp 1px dark-indigo Octopath ink outline
    H: "#fff19c", // bright warm rim highlight
    Y: "#f0b934", // sunlit yellow rain parka
    O: "#c6841c", // mid ochre fold shadow
    D: "#7c4910", // deep parka crease shadow
    S: "#242c3e", // dark tactical sleeve/pant
    T: "#3f4e68", // pant highlight
    R: "#d8384a", // crimson boot trim / toggle
    W: "#f4ead4", // cream drawstrings
    F: "#141622", // hood interior shadow
    E: "#e2b896", // warm human cheek/chin
    B: "#30232e", // messy dark bangs
    C: "#64f2ff", // crisp cyan goggle lens
    L: "#ffffff", // 1px goggle glint
    P: "#32445e", // backpack steel
    Q: "#1d2838", // backpack shade
    G: "#ffe878", // flashlight beam tip
  };

  if (dir === "down") {
    const body = [
      "........KKKKKK........",
      "......KKHHYYYYKK......",
      ".....KHYYYYYYYODK.....",
      "....KHYYKKKKKKYODK....",
      "....KHYKBBFFBBKYOK....",
      "....KHYKFCLFCLKYOK....",
      "....KHYKFCCFCEKYOK....",
      "....KOYKFFEEEFFYDK....",
      ".....KYYKKKKKKYDK.....",
      "....KKHYYWYYWYYOKK....",
      "...KHYYYYWYYWYYYODK...",
      "...KHYKYYWYYWYYKYOK...",
      "..KHYKYYYYKKYYYYKYOK..",
      "..KHYKYYYYKKYYOOKYOK..",
      "..KSYKYYOOKKYYOOKYDK..",
      "..KKK.KYYOOKYOOK.KKG..",
      "......KYYYYOOODK..GG..",
      "......KYYOODDDDK......",
      "......KKKKKKKKKK......",
    ];
    drawMap(ctx, body, pal, 1, 2 + bob);
    // Animated stepped pixel boots!
    px(ctx, 8, 21 + stepL, 3, 4, "#100e1a");
    px(ctx, 9, 21 + stepL, 2, 3, "#34425a");
    px(ctx, 8, 24 + stepL, 3, 1, "#d8384a");
    px(ctx, 13, 21 + stepR, 3, 4, "#100e1a");
    px(ctx, 13, 21 + stepR, 2, 3, "#242c3e");
    px(ctx, 13, 24 + stepR, 3, 1, "#d8384a");
  } else if (dir === "up") {
    const body = [
      "........KKKKKK........",
      "......KKHHYYYYKK......",
      ".....KHYYYYYYYODK.....",
      "....KHYYYYKYYYYODK....",
      "....KHYYYYKYYYYODK....",
      "....KHYYYYKYYYYODK....",
      "....KOYOYYKYYOODDK....",
      ".....KOOYYKYYOODK.....",
      "....KKYYKKKKKKYYKK....",
      "...KHYYKPPPPQQKYYDK...",
      "...KHYKPPCCCCQQKYOK...",
      "..KHYKKPPPPPPQQKKYOK..",
      "..KHYKKPPPPQQQQKKYOK..",
      "..KSYKKPQQQQQQQKKYDK..",
      "..KKK.KYYKKKKYYK.KKK..",
      "......KYYYYOOODK......",
      "......KYYOODDDDK......",
      "......KKKKKKKKKK......",
    ];
    drawMap(ctx, body, pal, 1, 3 + bob);
    px(ctx, 8, 21 + stepL, 3, 4, "#100e1a");
    px(ctx, 9, 21 + stepL, 2, 3, "#34425a");
    px(ctx, 13, 21 + stepR, 3, 4, "#100e1a");
    px(ctx, 13, 21 + stepR, 2, 3, "#242c3e");
  } else {
    // Side view (right, mirrored for left)
    const side = [
      ".......KKKKKK.........",
      ".....KKHHYYYYKK.......",
      "....KHYYYYYYYYOK......",
      "...KHYYYYYKKKKYOK.....",
      "...KHYOYYKBFCLKYK.....",
      "...KHYOYYKFFCCKYK.....",
      "...KOOYYYKFEEFFYK.....",
      "....KOOYYKKKKKKK......",
      "...KKKHHYYYYYOK.......",
      "..KPQKHHYYYYYYOK......",
      "..KPQKHHYYKYYYYOK.....",
      "..KPQKHYYYKKYYOOK.....",
      "..KQQKYYYYKKYYOOKKGG..",
      "...KKKYYYYOOYYOOKKGG..",
      ".....KYYYYOODDDK......",
      ".....KYYOODDDDDK......",
      ".....KKKKKKKKKK.......",
    ];
    if (dir === "left") {
      ctx.save();
      ctx.translate(24, 0);
      ctx.scale(-1, 1);
      drawMap(ctx, side, pal, 1, 4 + bob);
      px(ctx, 8 + stepL, 21, 3, 4, "#100e1a");
      px(ctx, 9 + stepL, 22, 2, 2, "#34425a");
      px(ctx, 12 + stepR, 21, 3, 4, "#100e1a");
      px(ctx, 13 + stepR, 22, 2, 2, "#242c3e");
      ctx.restore();
    } else {
      drawMap(ctx, side, pal, 1, 4 + bob);
      px(ctx, 8 + stepL, 21, 3, 4, "#100e1a");
      px(ctx, 9 + stepL, 22, 2, 2, "#34425a");
      px(ctx, 12 + stepR, 21, 3, 4, "#100e1a");
      px(ctx, 13 + stepR, 22, 2, 2, "#242c3e");
    }
  }
  return c;
}

// Crisp Octopath HD-2D Pixel Swimming Explorer (stepped pixel breaststroke arms + foam!)
export function buildHDPlayerSwim(frameIdx = 0, dir = "down") {
  const { c, ctx } = makePix(26, 24);
  const bob = frameIdx === 1 ? -1 : 0;
  const reach = frameIdx === 1 ? 2 : frameIdx === 2 ? -1 : 0;

  // Pixel water ripple ring
  px(ctx, 4 - reach, 17, 18 + reach * 2, 1, "#a8f8ff");
  px(ctx, 2 - reach, 18, 22 + reach * 2, 2, "rgba(124, 242, 255, 0.55)");
  px(ctx, 5, 20, 16, 1, "#e8feff");

  // Crisp pixel swimming arms reaching outward
  px(ctx, 3 - reach, 13 + bob, 4, 3, "#100e1a");
  px(ctx, 4 - reach, 14 + bob, 3, 1, "#f0b934");
  px(ctx, 19 + reach, 13 + bob, 4, 3, "#100e1a");
  px(ctx, 19 + reach, 14 + bob, 3, 1, "#c6841c");
  // White pixel splash droplets
  px(ctx, 2 - reach, 12 + bob, 1, 1, "#ffffff");
  px(ctx, 23 + reach, 12 + bob, 1, 1, "#ffffff");

  // Crisp hooded head & parka shoulders above waterline
  px(ctx, 7, 12 + bob, 12, 5, "#100e1a");
  px(ctx, 8, 13 + bob, 10, 3, "#f0b934");
  px(ctx, 14, 13 + bob, 4, 3, "#c6841c");
  px(ctx, 8, 4 + bob, 10, 9, "#100e1a");
  px(ctx, 9, 5 + bob, 8, 7, "#f0b934");
  px(ctx, 9, 5 + bob, 4, 2, "#fff19c");
  px(ctx, 14, 6 + bob, 3, 6, "#c6841c");
  if (dir !== "up") {
    const ox = dir === "left" ? -1 : dir === "right" ? 1 : 0;
    px(ctx, 10 + ox, 7 + bob, 6, 4, "#141622");
    px(ctx, 11 + ox, 8 + bob, 2, 2, "#64f2ff");
    px(ctx, 14 + ox, 8 + bob, 2, 2, "#64f2ff");
    px(ctx, 11 + ox, 8 + bob, 1, 1, "#ffffff");
    px(ctx, 14 + ox, 8 + bob, 1, 1, "#ffffff");
  }
  return c;
}

// =========================================================================
// 2. RUFFLES — OCTOPATH CRISP PIXEL-ART CURLY CHOCOLATE & WHITE PARTI POODLE (24x20)
// =========================================================================
export function buildHDPoodle(frameIdx = 0, mode = "right") {
  const { c, ctx } = makePix(24, 20);
  const bob = frameIdx === 1 ? -1 : 0;
  const step = frameIdx === 1 ? 1 : frameIdx === 2 ? -1 : 0;
  const flip = mode === "left" || mode === "lightLeft";

  pixShadow(ctx, 12, 17, 7);

  const pal = {
    K: "#100d18", // crisp 1px dark outline
    W: "#faf6ee", // curly bright white poodle fur
    G: "#d2cabd", // curly white shade
    B: "#8a6046", // curly chocolate-brown fur highlight
    C: "#6c4630", // curly chocolate-brown main
    D: "#462b1c", // curly chocolate-brown deep curl
    R: "#e82e3e", // iconic red star tag!
    N: "#181622", // black leather collar / nose / eye
    L: "#ffe866", // flashlight / perk glint
  };

  const dogMap = [
    "..............KKKKK...",
    ".............KBBCCCK..",
    "............KBCCDDCCK.",
    "..KK........KBCCNKWWNK",
    ".KWWK..KKKKKKBCCKWWWWK",
    ".KWWKKKWWBBCCKDDKWWWK.",
    "..KWWWWWBBCCCKNNKKKK..",
    "..KWWWWBBCCDDKRNK.....",
    "..KWWWWWGCCDDKWWK.....",
    "...KWWWWGGGGWWWK......",
    "...KWWGKKWWGKKWK......",
  ];

  ctx.save();
  if (flip) {
    ctx.translate(24, 0);
    ctx.scale(-1, 1);
  }
  drawMap(ctx, dogMap, pal, 1, 2 + bob);
  // 4 fluffy white poodle legs with crisp stepped gait!
  px(ctx, 5, 13 + (step > 0 ? -1 : 0), 2, 4, "#100d18"); px(ctx, 5, 13 + (step > 0 ? -1 : 0), 1, 3, "#faf6ee");
  px(ctx, 8, 13 + (step < 0 ? -1 : 0), 2, 4, "#100d18"); px(ctx, 8, 13 + (step < 0 ? -1 : 0), 1, 3, "#d2cabd");
  px(ctx, 13, 13 + (step < 0 ? -1 : 0), 2, 4, "#100d18"); px(ctx, 13, 13 + (step < 0 ? -1 : 0), 1, 3, "#faf6ee");
  px(ctx, 16, 13 + (step > 0 ? -1 : 0), 2, 4, "#100d18"); px(ctx, 16, 13 + (step > 0 ? -1 : 0), 1, 3, "#d2cabd");
  if (mode === "lightRight" || mode === "lightLeft") {
    px(ctx, 21, 6 + bob, 2, 2, "#ffe866");
  }
  ctx.restore();
  return c;
}

export function buildHDPoodleRunt(frameIdx = 0) {
  const { c, ctx } = makePix(18, 16);
  const bob = frameIdx === 1 ? -1 : 0;
  pixShadow(ctx, 9, 13, 5);
  const pal = {
    K: "#100d18", W: "#faf6ee", G: "#d2cabd", B: "#8a6046", C: "#6c4630", R: "#e82e3e", N: "#16141e",
  };
  const map = [
    ".........KKKK...",
    "........KBBCCK..",
    "..KKKKKKBCNKWNK.",
    ".KWWBBCCKCKWWWK.",
    ".KWWBBCCKRNKKK..",
    "..KWWGGWWWK.....",
    "..KWK..KWK......",
  ];
  drawMap(ctx, map, pal, 1, 4 + bob);
  return c;
}

// =========================================================================
// 3. SCARY SMALL MONSTERS — OCTOPATH CRISP 16-BIT ANALOG-HORROR PIXEL ART!
// =========================================================================
export function buildHDSmudge(frameIdx = 0, awake = false) {
  const { c, ctx } = makePix(24, 24);
  const w = frameIdx === 1 ? -1 : frameIdx === 2 ? 1 : 0;
  pixShadow(ctx, 12, 21, 8, "rgba(4, 2, 10, 0.78)");
  const pal = {
    K: "#08070f",
    R: awake ? "#ff2c48" : "#a83844",
    D: "#161422",
    E: awake ? "#ff4258" : "#ffe078",
    W: "#ffffff",
    T: awake ? "#f4ebe0" : "#9c8f84",
  };
  const map = [
    ".......RRRRRR.......",
    ".....RRKKKKKKRR.....",
    "....RKKDDKKDDKKR....",
    "...RKKDDKKKKDDKKR...",
    "..RKKKWWKKKKWWKKKR..",
    "..RKKKEWKKKKEWKKKR..",
    ".RKKKKDDKKKKDDKKKKR.",
    ".RKKKKKKKKKKKKKKKKR.",
    "RKKKKTKTKTKTKTKKKKKR",
    "RKKKKKTKTKTKTKKKKKKR",
    ".RKKKKKKKKKKKKKKKKR.",
    "..RKKK.KKKKKK.KKKR..",
    ".RKKK..KK..KK..KKKR.",
    "RKK....K....K....KKR",
  ];
  drawMap(ctx, map, pal, 2, 5 + w);
  return c;
}

export function buildHDSkitter(frameIdx = 0) {
  const { c, ctx } = makePix(24, 20);
  const j = frameIdx === 1 ? 1 : 0;
  pixShadow(ctx, 12, 17, 8);
  const pal = {
    K: "#0a0812", R: "#cc2e48", D: "#261c28", B: "#b8a898", E: "#ff2c48", Y: "#ffe866",
  };
  const map = [
    "..K......RRRR......K..",
    ".K..K...RKKKKR...K..K.",
    "K....K.RKBBBBKR.K....K",
    "......RKDDDDDDKR......",
    ".K...K.RKBBBBKR.K...K.",
    "K.....KRKDDDDKRK.....K",
    "..K...KRKKBBKKRK...K..",
    ".K.....RKEKKKER.....K.",
    "K......RKKYYKKR......K",
    "........KB..BK........",
    ".......KB....BK.......",
  ];
  drawMap(ctx, map, pal, 1, 4 + j);
  return c;
}

export function buildHDPhantom(frameIdx = 0) {
  const { c, ctx } = makePix(24, 30);
  const bob = frameIdx === 1 ? -1 : frameIdx === 2 ? 1 : 0;
  pixShadow(ctx, 12, 27, 6, "rgba(44, 212, 255, 0.3)");
  const pal = {
    K: "#0a0e18", C: "#52f0ff", D: "#162234", S: "#c8d8e2", R: "#ff2c4a",
  };
  const map = [
    "......CCCCCC......",
    "....CCDDDDDDCC....",
    "...CDDKSSSSKDDCC..",
    "..CDDKSSKKSSKDDC..",
    "..CDDKSRKKSRKDDC..",
    "..CDDKSSSSSSKDDC..",
    "..CDDKSSKKSSKDDC..",
    "...CDDKSSSSKDDC...",
    ".CCDDDDKKKKDDDDCC.",
    "CSDDDDDDDDDDDDDDSC",
    "S.CDDDDDDDDDDDDC.S",
    "..CDDDDDDDDDDDDC..",
    "..CDDDDDDDDDDDDC..",
    "..CDDDCCDDCCDDDC..",
    "..CDDC..CC..CDDC..",
    "..CDC........CDC..",
  ];
  drawMap(ctx, map, pal, 3, 4 + bob);
  return c;
}

// Iconic Backrooms SMILER — razor-sharp glowing pixel eyes & needle-teeth grin floating in dark void!
export function buildHDWatcher(frameIdx = 0) {
  const { c, ctx } = makePix(24, 26);
  const bob = frameIdx === 1 ? -1 : 0;
  pixShadow(ctx, 12, 23, 7, "rgba(4, 2, 10, 0.8)");
  const pal = { K: "#06050c", D: "#141022", W: "#ffffff", C: "#9cf6ff" };
  const map = [
    ".....DDDDDDDD.....",
    "...DDKKKKKKKKDD...",
    "..DKKKKKKKKKKKKD..",
    ".DKKKWWKKKKWWKKKD.",
    ".DKKKWCWWWWCWKKKD.",
    ".DKKKWWKKKKWWKKKD.",
    ".DKKKKKKKKKKKKKKD.",
    ".DKKWKKKKKKKKWKKD.",
    ".DKKKWWKWWKWWKKKD.",
    "..DKKKWWWWWWKKKD..",
    "...DDKKWKKWKKDD...",
    ".....DDDDDDDD.....",
  ];
  drawMap(ctx, map, pal, 3, 5 + bob);
  return c;
}

export function buildHDHound(frameIdx = 0) {
  const { c, ctx } = makePix(26, 22);
  const s = frameIdx === 1 ? 1 : 0;
  pixShadow(ctx, 13, 19, 8);
  const pal = { K: "#0b080e", D: "#2c2228", R: "#7c5c62", M: "#120c14", E: "#ff2c48", W: "#fff6ec" };
  const map = [
    "..............KKKKKK..",
    ".............KMMMMMMK.",
    "...KKKKKKKKKKKMMMEEMK.",
    "..KDDDDDDDDDDKMMMMMMK.",
    ".KDDDRRDRRDRDKMMKWWWK.",
    ".KDDDDDDDDDDDKMMK.W.W.",
    ".KDDKKKKKKKKDK........",
    "..KK........KK........",
  ];
  drawMap(ctx, map, pal, 2, 5);
  px(ctx, 5, 13 + s, 2, 5, "#0b080e"); px(ctx, 6, 13 + s, 1, 4, "#2c2228");
  px(ctx, 9, 13 - s, 2, 5, "#0b080e");
  px(ctx, 15, 13 - s, 2, 5, "#0b080e"); px(ctx, 16, 13 - s, 1, 4, "#2c2228");
  px(ctx, 18, 13 + s, 2, 5, "#0b080e");
  return c;
}

export function buildHDDuller(frameIdx = 0) {
  const { c, ctx } = makePix(24, 32);
  const sw = frameIdx === 1 ? 1 : 0;
  pixShadow(ctx, 12, 29, 6);
  const pal = { K: "#090a10", L: "#8892a2", M: "#5c6474", D: "#343a48" };
  const map = [
    "......KKKK......",
    ".....KLLMMK.....",
    "....KLKMKMK.....",
    "....KLLMMDK.....",
    ".....KLKDK......",
    "......KKK.......",
    "...KKKKKKKKKK...",
    "..KLKLLMMDKMDK..",
    "..KLKLLMMDKMDK..",
    ".KLK.KMMDK..KDK.",
    ".KLK.KMMDK..KDK.",
    ".KLK.KMMDK..KDK.",
    ".KLK.KMDKK..KDK.",
    ".KK..KMKKMK..KK.",
    ".....KMKKMK.....",
    ".....KMKKMK.....",
    ".....KMKKMK.....",
    ".....KK..KK.....",
  ];
  drawMap(ctx, map, pal, 4 + sw * 0, 5);
  return c;
}

export function buildHDFaceling(frameIdx = 0) {
  const { c, ctx } = makePix(24, 32);
  const bob = frameIdx === 1 ? -1 : 0;
  pixShadow(ctx, 12, 29, 6);
  const pal = { K: "#080910", F: "#e8ceb4", S: "#b89a7e", B: "#2b364d", D: "#161c2a", R: "#d8283e", W: "#eef2f8" };
  const map = [
    ".....KKKKK......",
    "....KFFFFSK.....",
    "....KFFFFSK.....",
    "....KFFFFSK.....",
    "....KFFSSSK.....",
    ".....KKKKK......",
    "..KKKKWRWKKKK...",
    ".KBBBBWRWDDDDK..",
    ".KBBBBKRKDDDDK..",
    ".KBBBBKRKDDDDK..",
    ".KBBBKBRBDDDDK..",
    "..KK.KBBBDDDK...",
    ".....KBBBDDDK...",
    ".....KBBKKDDK...",
    ".....KBBKKDDK...",
    ".....KBBKKDDK...",
    ".....KKK..KKK...",
  ];
  drawMap(ctx, map, pal, 4, 6 + bob);
  return c;
}

export function buildHDWretch(frameIdx = 0) {
  const { c, ctx } = makePix(24, 26);
  const t = frameIdx === 1 ? -1 : 0;
  pixShadow(ctx, 12, 23, 7);
  const pal = { K: "#0a0508", R: "#7c222e", D: "#3c1018", Y: "#ffe868", W: "#e8c8bc" };
  const map = [
    ".....KKKKKK.....",
    "....KRRRRDDK....",
    "...KRYKRRYKDK...",
    "...KRRKKKKRDK...",
    "...KRRWWWWKDK...",
    ".KKKRRRRDDDDKKK.",
    "KWK.KRRRDDDDK.KW",
    "W...KRRRDDDDK..W",
    "....KRRKKDDDK...",
    "....KRR..DDDK...",
    "....KKK..KKKK...",
  ];
  drawMap(ctx, map, pal, 4, 7 + t);
  return c;
}

// =========================================================================
// 4. TOWERING APEX BIG BADS — OCTOPATH BOSS-GRADE CRISP PIXEL ART!
//    FIRST VILLAIN: THE WIRE HOWLER (tangled black cables, ribs, howling maw!)
// =========================================================================
export function buildHDApexBacteria(frameIdx = 0) {
  const { c, ctx } = makePix(44, 56);
  const sw = frameIdx === 1 ? 1 : frameIdx === 2 ? -1 : 0;
  pixShadow(ctx, 22, 52, 14, "rgba(4, 2, 10, 0.85)");

  // Crisp 1px pixel tendrils & jagged skeletal limbs
  const drawPixLine = (x0, y0, x1, y1, col, thick = 2) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / steps);
      const y = Math.round(y0 + ((y1 - y0) * i) / steps);
      px(ctx, x, y, thick, thick, col);
    }
  };

  // Dragging black wire claw-arms with crimson highlights
  drawPixLine(17 + sw, 18, 6 + sw, 26, "#08060e", 3);
  drawPixLine(6 + sw, 26, 4 + sw, 45, "#08060e", 3);
  drawPixLine(6 + sw, 26, 5 + sw, 44, "#ff2a44", 1);
  drawPixLine(26 + sw, 18, 37 + sw, 25, "#08060e", 3);
  drawPixLine(37 + sw, 25, 39 + sw, 46, "#08060e", 3);
  drawPixLine(37 + sw, 25, 38 + sw, 45, "#ff2a44", 1);
  // Razor red pixel claws at tips
  px(ctx, 2 + sw, 46, 1, 5, "#ff2a44"); px(ctx, 5 + sw, 47, 1, 5, "#ff2a44"); px(ctx, 8 + sw, 46, 1, 4, "#ff2a44");
  px(ctx, 36 + sw, 46, 1, 4, "#ff2a44"); px(ctx, 39 + sw, 47, 1, 5, "#ff2a44"); px(ctx, 42 + sw, 46, 1, 5, "#ff2a44");
  // Dorsal whipping wire coils
  drawPixLine(17 + sw, 16, 10, 8 - sw, "#08060e", 2);
  drawPixLine(27 + sw, 16, 34, 8 + sw, "#08060e", 2);
  // Stalker legs
  drawPixLine(19, 34, 14, 43, "#08060e", 3); drawPixLine(14, 43, 15, 52, "#08060e", 3);
  drawPixLine(24, 34, 29, 43, "#08060e", 3); drawPixLine(29, 43, 28, 52, "#08060e", 3);

  // Twisted rib-cage torso with glowing red fracture ribs
  px(ctx, 16 + sw, 15, 12, 20, "#ff2a44");
  px(ctx, 17 + sw, 16, 10, 18, "#07060d");
  for (let ry = 19; ry <= 30; ry += 3) {
    px(ctx, 18 + sw, ry, 8, 1, "#ff485e");
    px(ctx, 21 + sw, ry, 2, 1, "#07060d");
  }

  // Snapped-sideways elongated howling skull-head with burning white-red pixel eyes & fangs!
  px(ctx, 17 + sw, 3, 10, 13, "#ff2a44");
  px(ctx, 18 + sw, 4, 8, 11, "#07060d");
  // Burning asymmetric eyes
  px(ctx, 19 + sw, 6, 2, 2, "#ffffff"); px(ctx, 19 + sw, 7, 1, 1, "#ff2a44");
  px(ctx, 23 + sw, 7, 2, 2, "#ffffff"); px(ctx, 24 + sw, 8, 1, 1, "#ff2a44");
  // Howling toothed jaw
  px(ctx, 19 + sw, 10, 6, 4, "#24060e");
  px(ctx, 19 + sw, 10, 1, 2, "#ffffff"); px(ctx, 21 + sw, 10, 1, 2, "#ffffff"); px(ctx, 23 + sw, 10, 1, 2, "#ffffff");
  return c;
}

export function buildHDApexVoidWarden(frameIdx = 0) {
  const { c, ctx } = makePix(44, 56);
  const bob = frameIdx === 1 ? -1 : 0;
  pixShadow(ctx, 22, 52, 14, "rgba(32, 12, 76, 0.72)");
  // Jagged cyan horns
  px(ctx, 13, 3 + bob, 2, 8, "#4cf2ff"); px(ctx, 29, 3 + bob, 2, 8, "#4cf2ff");
  // Cloak silhouette with sharp cyan pixel rim
  px(ctx, 12, 10 + bob, 20, 41, "#4cf2ff");
  px(ctx, 13, 11 + bob, 18, 39, "#0b0818");
  px(ctx, 9, 20 + bob, 4, 24, "#0b0818"); px(ctx, 31, 20 + bob, 4, 24, "#0b0818");
  // Four piercing vertical cyan CRT slit eyes + red glitch tear
  px(ctx, 18, 15 + bob, 2, 5, "#68f8ff"); px(ctx, 24, 15 + bob, 2, 5, "#68f8ff");
  px(ctx, 20, 12 + bob, 1, 3, "#ffffff"); px(ctx, 23, 12 + bob, 1, 3, "#ffffff");
  px(ctx, 15, 25 + bob, 14, 2, "#ff2e52");
  return c;
}

export function buildHDApexMimic(frameIdx = 0) {
  const { c, ctx } = makePix(42, 52);
  const j = frameIdx === 1 ? 1 : 0;
  pixShadow(ctx, 21, 48, 13);
  px(ctx, 11 + j, 5, 20, 43, "#ff2e4e");
  px(ctx, 12 + j, 6, 18, 41, "#1c1220");
  px(ctx, 7, 22, 5, 20, "#1c1220"); px(ctx, 30, 22, 5, 20, "#1c1220");
  // Dilated wild eyes + massive toothed grin
  px(ctx, 15 + j, 9, 3, 3, "#ffffff"); px(ctx, 16 + j, 10, 1, 1, "#08040a");
  px(ctx, 24 + j, 8, 2, 2, "#ffffff"); px(ctx, 24 + j, 9, 1, 1, "#08040a");
  px(ctx, 14 + j, 14, 14, 9, "#060308");
  for (let tx = 15; tx <= 26; tx += 2) {
    px(ctx, tx + j, 14, 1, 3, "#f8f0e2");
    px(ctx, tx + j, 20, 1, 3, "#f8f0e2");
  }
  return c;
}

export function buildHDApexPartyhost(frameIdx = 0) {
  const { c, ctx } = makePix(42, 54);
  const bob = frameIdx === 1 ? -1 : 0;
  pixShadow(ctx, 21, 50, 12);
  px(ctx, 12, 20 + bob, 18, 30, "#09070d");
  px(ctx, 13, 21 + bob, 16, 28, "#a68e32");
  px(ctx, 22, 21 + bob, 7, 28, "#6c591c");
  // Tall smooth mustard head + bloody "=)" smiley
  px(ctx, 13, 5 + bob, 16, 16, "#09070d");
  px(ctx, 14, 6 + bob, 14, 14, "#d4b848");
  px(ctx, 17, 9 + bob, 2, 4, "#b81224"); px(ctx, 23, 9 + bob, 2, 4, "#b81224");
  px(ctx, 16, 15 + bob, 10, 2, "#b81224"); px(ctx, 15, 14 + bob, 1, 1, "#b81224"); px(ctx, 26, 14 + bob, 1, 1, "#b81224");
  // Floating red pixel balloon
  px(ctx, 35, 13 + bob, 1, 18, "#f0e6d2");
  px(ctx, 32, 5 + bob, 7, 8, "#09070d");
  px(ctx, 33, 6 + bob, 5, 6, "#e8263c");
  px(ctx, 34, 7 + bob, 1, 2, "#ffffff");
  return c;
}

// =========================================================================
// 5. HARDWARE PROPS & PICKUPS — CRISP 1994 PIXEL CRT TVs & SMPTE COLOR BARS!
// =========================================================================
export function buildHDExitTV(frameIdx = 0, litLevel = 0) {
  const { c, ctx } = makePix(42, 42);
  pixShadow(ctx, 21, 38, 16);
  // Crisp rabbit-ear V antennas
  for (let i = 0; i < 8; i++) {
    px(ctx, 18 - i, 9 - i, 1, 1, "#b8cce0");
    px(ctx, 23 + i, 9 - i, 1, 1, "#b8cce0");
  }
  // Chunky pixel CRT casing
  px(ctx, 3, 9, 36, 26, "#08090f");
  px(ctx, 4, 10, 34, 24, "#2c3444");
  px(ctx, 4, 10, 34, 2, "#4c5a72");
  px(ctx, 30, 11, 7, 22, "#151a24");
  px(ctx, 32, 13, 3, 2, litLevel >= 1 ? "#ff3850" : "#662028");
  px(ctx, 32, 18, 3, 3, "#62728a"); px(ctx, 32, 23, 3, 3, "#62728a");
  // Gray-white pixel snow static glass
  px(ctx, 6, 12, 23, 20, "#0b0e14");
  for (let sy = 13; sy < 31; sy += 2) {
    for (let sx = 7; sx < 28; sx += 2) {
      const h = ((sx * 37 + sy * 73 + frameIdx * 131) >>> 0) % 10;
      px(ctx, sx, sy, 2, 2, h > 6 ? (litLevel >= 2 ? "#f0f6fa" : "#c8d0d8") : h > 3 ? "#7a8592" : "#323a44");
    }
  }
  // VCR deck underneath
  px(ctx, 6, 35, 30, 5, "#08090f");
  px(ctx, 7, 36, 28, 3, "#1c222e");
  px(ctx, 11, 37, 14, 1, "#08090f");
  return c;
}

// LORE TERMINAL: Crisp 1994 Pixel CRT TV displaying GLITCHING SMPTE COLOR BARS!
export function buildHDTerminal(frameIdx = 0) {
  const { c, ctx } = makePix(32, 32);
  pixShadow(ctx, 16, 29, 12);
  // Crisp pixel rabbit-ear antennas
  for (let i = 0; i < 6; i++) {
    px(ctx, 14 - i, 6 - i, 1, 1, "#b8cce0");
    px(ctx, 18 + i, 6 - i, 1, 1, "#b8cce0");
  }
  // Chunky pixel CRT TV cabinet
  px(ctx, 2, 6, 28, 20, "#08090f");
  px(ctx, 3, 7, 26, 18, "#343e52");
  px(ctx, 3, 7, 26, 2, "#566580");
  // Right bezel dials & power LED
  px(ctx, 23, 8, 5, 16, "#1a202c");
  px(ctx, 25, 9, 2, 2, frameIdx === 1 ? "#4dff88" : "#ff4054");
  px(ctx, 24, 13, 3, 3, "#708098");
  px(ctx, 24, 17, 3, 3, "#586880");
  // Recessed glass with crisp 1px SMPTE RAINBOW COLOR BARS + animated glitch tear!
  px(ctx, 4, 8, 18, 16, "#090b12");
  const smpte = ["#eef4f8", "#ffe238", "#3cf0ff", "#48e868", "#ff48c8", "#ff3448", "#345cff"];
  for (let i = 0; i < 7; i++) {
    const col = smpte[(i + (frameIdx === 2 ? 1 : 0)) % 7];
    px(ctx, 5 + i * 2, 9, 2 + (i === 6 ? 2 : 0), 11, col);
  }
  px(ctx, 5, 20, 4, 3, "#2438aa"); px(ctx, 9, 20, 4, 3, "#e842c0"); px(ctx, 13, 20, 4, 3, "#3ef0ff"); px(ctx, 17, 20, 4, 3, "#eef4f8");
  const gy = frameIdx === 1 ? 13 : frameIdx === 2 ? 17 : 11;
  px(ctx, 5 + (frameIdx - 1), gy, 14, 1, "#ffffff");
  px(ctx, 6 - (frameIdx - 1), gy + 1, 13, 1, "#ff3468");
  // Stand base
  px(ctx, 6, 26, 20, 4, "#08090f");
  px(ctx, 7, 27, 18, 2, "#242c3c");
  return c;
}

export function buildHDTape(frameIdx = 0) {
  const { c, ctx } = makePix(20, 16);
  const bob = frameIdx === 1 ? -1 : 0;
  pixShadow(ctx, 10, 14, 7);
  px(ctx, 2, 3 + bob, 16, 10, "#08090f");
  px(ctx, 3, 4 + bob, 14, 8, "#1e2636");
  px(ctx, 3, 4 + bob, 14, 2, "#f04632");
  px(ctx, 4, 7 + bob, 12, 4, "#f4efe2");
  px(ctx, 6, 8 + bob, 3, 2, "#3ce8ff");
  px(ctx, 11, 8 + bob, 3, 2, "#3ce8ff");
  return c;
}

export function buildHDAlmondWater(frameIdx = 0) {
  const { c, ctx } = makePix(16, 20);
  const bob = frameIdx === 1 ? -1 : 0;
  pixShadow(ctx, 8, 18, 5);
  px(ctx, 6, 2 + bob, 4, 3, "#08090f"); px(ctx, 7, 3 + bob, 2, 2, "#f2c242");
  px(ctx, 4, 5 + bob, 8, 12, "#08090f");
  px(ctx, 5, 6 + bob, 6, 10, "#3adbf0");
  px(ctx, 8, 6 + bob, 3, 10, "#146680");
  px(ctx, 5, 9 + bob, 6, 4, "#f2c242");
  px(ctx, 6, 7 + bob, 1, 8, "#ffffff");
  return c;
}

export function buildHDBattery(frameIdx = 0) {
  const { c, ctx } = makePix(16, 18);
  const bob = frameIdx === 1 ? -1 : 0;
  pixShadow(ctx, 8, 16, 5);
  px(ctx, 6, 2 + bob, 4, 2, "#08090f");
  px(ctx, 4, 4 + bob, 8, 11, "#08090f");
  px(ctx, 5, 5 + bob, 6, 9, "#f2be32");
  px(ctx, 8, 5 + bob, 3, 9, "#181e2c");
  px(ctx, 6, 7 + bob, 4, 5, "#5aff94");
  return c;
}

export function buildHDHeartUp(frameIdx = 0) {
  const { c, ctx } = makePix(16, 16);
  const bob = frameIdx === 1 ? -1 : 0;
  pixShadow(ctx, 8, 14, 5);
  const pal = { K: "#08090f", R: "#f03652", H: "#ff88a0", D: "#9c162c" };
  const map = [
    "..KKK..KKK..",
    ".KHHKKKRRDK.",
    "KHHHRRRRDRDK",
    "KRRRRRRRRDDK",
    ".KRRRRRRDDK.",
    "..KRRRRDDK..",
    "...KRRDDK...",
    "....KDDK....",
    ".....KK.....",
  ];
  drawMap(ctx, map, pal, 2, 3 + bob);
  return c;
}

export function buildHDDogTreat(frameIdx = 0) {
  const { c, ctx } = makePix(18, 14);
  const bob = frameIdx === 1 ? -1 : 0;
  pixShadow(ctx, 9, 12, 6);
  const pal = { K: "#08090f", L: "#f5c878", D: "#b88240" };
  const map = [
    ".KK..........KK.",
    "KLLK.KKKKKK.KLLK",
    "KLLKKLLLLLLKKLDK",
    "KDDDDDDDDDDDDDDK",
    ".KK..KKKKKK..KK.",
  ];
  drawMap(ctx, map, pal, 1, 4 + bob);
  return c;
}

// =========================================================================
// 6. OCTOPATH CRISP PIXEL-ART LEVEL-THEMED FURNITURE SPRITES (28x30)
// =========================================================================
export function buildHDFurniture(frameIdx = 0, style = "desk") {
  const { c, ctx } = makePix(28, 30);
  const w = frameIdx === 1 ? -1 : 0;
  pixShadow(ctx, 14, 26, 10);

  if (style === "train_bench" || style === "bench") {
    // Crisp 16-bit slatted wooden TRAIN-STATION / BUS-STOP BENCH with cast-iron legs!
    px(ctx, 3, 15, 3, 12, "#0a0c12"); px(ctx, 22, 15, 3, 12, "#0a0c12");
    for (const py of [7, 11, 15]) {
      px(ctx, 3, py + w, 22, 3, "#0a0c12");
      px(ctx, 4, py + 1 + w, 20, 1, "#c4844c");
      px(ctx, 4, py + 2 + w, 20, 1, "#7c4a24");
    }
    px(ctx, 2, 18 + w, 24, 5, "#0a0c12");
    px(ctx, 3, 19 + w, 22, 2, "#d49458");
    px(ctx, 3, 21 + w, 22, 1, "#7c4a24");
    px(ctx, 2, 14 + w, 2, 10, "#2c3444"); px(ctx, 24, 14 + w, 2, 10, "#2c3444");
    return c;
  }

  if (style === "pool_tube") {
    // Crisp 16-bit floating inflatable pool ring!
    px(ctx, 4, 11 + w, 20, 11, "#0a0812");
    px(ctx, 5, 12 + w, 18, 9, "#f04c98");
    px(ctx, 7, 12 + w, 14, 2, "#ff9ed0");
    px(ctx, 6, 14 + w, 3, 5, "#ffffff");
    px(ctx, 19, 14 + w, 3, 5, "#ffffff");
    px(ctx, 10, 14 + w, 8, 5, "#0a0812");
    px(ctx, 11, 15 + w, 6, 3, "#3c94a4");
    return c;
  }

  if (style === "pool_lounger") {
    px(ctx, 3, 9 + w, 10, 10, "#0a0e14"); px(ctx, 4, 10 + w, 8, 8, "#eaf6fa"); px(ctx, 5, 11 + w, 6, 6, "#4cd6d0");
    px(ctx, 5, 17 + w, 20, 7, "#0a0e14"); px(ctx, 6, 18 + w, 18, 5, "#d8ecf2"); px(ctx, 7, 19 + w, 16, 3, "#4cd6d0");
    px(ctx, 13, 17 + w, 5, 7, "#ffe058"); px(ctx, 15, 17 + w, 2, 7, "#ff689c");
    px(ctx, 5, 24, 2, 3, "#b8ccd4"); px(ctx, 21, 24, 2, 3, "#b8ccd4");
    return c;
  }

  if (style === "boulder") {
    px(ctx, 5, 10, 18, 16, "#0c0806");
    px(ctx, 6, 11, 16, 14, "#a67448");
    px(ctx, 7, 11, 11, 4, "#d9a973");
    px(ctx, 16, 14, 6, 11, "#5c3a20");
    px(ctx, 11, 14, 2, 6, "#3a2214");
    return c;
  }

  if (style === "printer") {
    px(ctx, 4, 11 + w, 20, 15, "#08090f");
    px(ctx, 5, 12 + w, 18, 13, "#cfc6b0");
    px(ctx, 5, 12 + w, 18, 4, "#9e9682");
    px(ctx, 19, 13 + w, 3, 2, "#3ef582");
    px(ctx, 8, 6 + w, 12, 6, "#08090f"); px(ctx, 9, 7 + w, 10, 5, "#fcfaf2");
    px(ctx, 10, 9 + w, 8, 1, "#7a8294");
    return c;
  }

  if (style === "cabinet") {
    px(ctx, 6, 4 + w, 16, 23, "#08090f");
    px(ctx, 7, 5 + w, 14, 21, "#788696");
    px(ctx, 16, 5 + w, 5, 21, "#444e5c");
    for (const dy of [6, 13, 20]) {
      px(ctx, 8, dy + w, 12, 5, "#5c6878");
      px(ctx, 12, dy + 2 + w, 4, 1, "#e8d290");
    }
    return c;
  }

  if (style === "armchair") {
    px(ctx, 5, 5 + w, 18, 20, "#08060e");
    px(ctx, 6, 6 + w, 16, 10, "#b82e4c");
    px(ctx, 6, 16 + w, 16, 7, "#edb444");
    px(ctx, 3, 13 + w, 4, 11, "#6e162c"); px(ctx, 21, 13 + w, 4, 11, "#6e162c");
    px(ctx, 5, 25, 2, 2, "#3a1e10"); px(ctx, 21, 25, 2, 2, "#3a1e10");
    return c;
  }

  if (style === "arcade") {
    px(ctx, 5, 3 + w, 18, 24, "#080612");
    px(ctx, 6, 4 + w, 16, 22, "#241446");
    px(ctx, 7, 5 + w, 14, 3, "#ffe848");
    px(ctx, 7, 9 + w, 14, 8, "#3ef2ff");
    px(ctx, 7, 18 + w, 14, 3, "#ff44be");
    return c;
  }

  if (style === "block") {
    px(ctx, 4, 7 + w, 20, 19, "#080810");
    px(ctx, 5, 8 + w, 18, 17, "#d92b3a");
    px(ctx, 5, 8 + w, 18, 5, "#ffe23b");
    px(ctx, 11, 15 + w, 6, 7, "#ffffff");
    px(ctx, 13, 17 + w, 2, 2, "#d92b3a");
    return c;
  }

  if (style === "crate") {
    px(ctx, 4, 7 + w, 20, 19, "#0a0705");
    px(ctx, 5, 8 + w, 18, 17, "#b8824c");
    px(ctx, 17, 8 + w, 6, 17, "#6c4422");
    px(ctx, 6, 9 + w, 16, 15, "#8c5c30");
    px(ctx, 7, 10 + w, 14, 13, "#b8824c");
    for (let i = 0; i < 12; i++) px(ctx, 8 + i, 11 + i + w, 2, 1, "#4a2c14");
    return c;
  }

  // Default: Crisp 16-bit Wooden Office Desk with CRT monitor!
  px(ctx, 3, 12 + w, 22, 8, "#08070d");
  px(ctx, 4, 13 + w, 20, 6, "#c69254");
  px(ctx, 4, 13 + w, 20, 2, "#e8bd82");
  px(ctx, 15, 20 + w, 9, 7, "#08070d"); px(ctx, 16, 20 + w, 7, 6, "#7a522c");
  px(ctx, 18, 22 + w, 3, 1, "#ffe099"); px(ctx, 18, 24 + w, 3, 1, "#ffe099");
  px(ctx, 4, 20 + w, 3, 7, "#3a3e4c");
  // Retro beige monitor on desk
  px(ctx, 6, 4 + w, 11, 9, "#08070d"); px(ctx, 7, 5 + w, 9, 7, "#e0d8c0");
  px(ctx, 8, 6 + w, 7, 5, "#182c3c"); px(ctx, 9, 7 + w, 4, 1, "#52f4ff");
  return c;
}
