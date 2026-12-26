// EXT3 // BACKROOMS 99 — CRISP 32-BIT INDIE PIXEL ART SPRITE BAKERY (Option #1: Eastward / HLD × Riso Chromatic Rim)
// Pure integer pixel-grid sprites with deep dark outlines, moody 3-tone pixel shading, taller grounded silhouettes,
// and subtle cobalt-cyan / vermilion-orange chromatic rim accents inspired by 1994 CRT phosphors & risograph grain.

function makePx(logicalW, logicalH, pxScale = 2) {
  const c = document.createElement("canvas");
  c.width = logicalW * pxScale;
  c.height = logicalH * pxScale;
  c.logicalW = logicalW;
  c.logicalH = logicalH;
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  return { c, ctx, s: pxScale };
}

function pxShadow(ctx, s, x, y, w, h, color = "rgba(6, 8, 16, 0.62)") {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x * s), Math.round(y * s), Math.round(w * s), Math.round(h * s));
  ctx.fillRect(Math.round((x + 1) * s), Math.round((y - 1) * s), Math.round((w - 2) * s), Math.round((h + 2) * s));
}

// Draws an ASCII pixel-art bitmap onto a makePx canvas at exact integer pixel coordinates!
// Optionally adds a 1-pixel riso/CRT chromatic rim-split (cobalt left, vermilion right) on silhouette edges!
function blitPx(ctx, s, ox, oy, rows, pal, cell = 1, chromaRim = true) {
  const h = rows.length;
  const w = rows[0] ? rows[0].length : 0;
  const solid = (r, c) => r >= 0 && r < h && c >= 0 && c < w && rows[r][c] !== "." && rows[r][c] !== " ";

  if (chromaRim) {
    // Subtle 1px risograph chromatic prism bleed (cobalt left/top, warm vermilion right)
    for (let r = 0; r < h; r++) {
      for (let c = 0; c < w; c++) {
        if (!solid(r, c)) continue;
        if (!solid(r, c - 1)) {
          ctx.fillStyle = "rgba(56, 224, 255, 0.34)";
          ctx.fillRect(Math.round((ox + (c - 0.5) * cell) * s), Math.round((oy + r * cell) * s), Math.max(1, Math.round(cell * s * 0.6)), Math.round(cell * s));
        }
        if (!solid(r, c + 1)) {
          ctx.fillStyle = "rgba(255, 86, 48, 0.28)";
          ctx.fillRect(Math.round((ox + (c + 0.9) * cell) * s), Math.round((oy + r * cell) * s), Math.max(1, Math.round(cell * s * 0.6)), Math.round(cell * s));
        }
      }
    }
  }

  for (let r = 0; r < h; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === "." || ch === " ") continue;
      const col = pal[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(Math.round((ox + c * cell) * s), Math.round((oy + r * cell) * s), Math.round(cell * s), Math.round(cell * s));
    }
  }
}

// =========================================================================
// 1. HERO: CRISP 32-BIT PIXEL HAZMAT EXPLORER (4 DIRECTIONS × 3 FRAMES)
// =========================================================================
export function buildHDPlayer(frameIdx = 0, dir = "down") {
  const { c, ctx, s } = makePx(36, 40, 2);
  const bob = frameIdx === 1 ? -1 : 0;
  pxShadow(ctx, s, 10, 35, 16, 3);

  const pal = {
    o: "#090b12",
    y: "#d99b26", // weathered industrial ochre-yellow
    Y: "#ffe066", // bright top highlight
    d: "#8f5714", // deep fabric fold shadow
    k: "#1a202e", // dark tactical slate
    K: "#3b4b64", // boot / pack steel highlight
    c: "#3ce8ff", // blazing CRT cyan visor
    g: "#d6fcff", // visor specular glint
    r: "#e83b4a", // crimson cuff / tape detail
    b: "#4c3626", // pack strap / glove leather
    l: "#fff3b0", // flashlight beam lens
  };

  let rows;
  if (dir === "up") {
    const legA = frameIdx === 1 ? "...okko..oko.." : frameIdx === 2 ? "..oko..okko..." : "...okko.okko..";
    const legB = frameIdx === 1 ? "...orro..oro.." : frameIdx === 2 ? "..oro..orro..." : "...orro.orro..";
    rows = [
      "....oooooo....",
      "...oYYYYYYo...",
      "..oYyyyyyyYo..",
      "..oyyyyyyyyo..",
      "..oyydyyydyo..",
      "...ooddddoo...",
      "..ooykKKkyoo..",
      ".oboykcckyobo.",
      ".oboykKKkyobo.",
      ".oboykKKkyobo.",
      "..ooykkkkYoo..",
      "..ooyddddyoo..",
      "..ookkkkkkoo..",
      legA,
      legB,
      "...oKKo.oKKo..",
      "..ooooo.ooooo.",
    ];
  } else if (dir === "left") {
    const legA = frameIdx === 1 ? "...okko.oko..." : frameIdx === 2 ? "..oko..okko..." : "....okkokko...";
    const legB = frameIdx === 1 ? "...orro.oro..." : frameIdx === 2 ? "..oro..orro..." : "....orrorro...";
    rows = [
      "....oooooo....",
      "...oYYYYYYo...",
      "..oYyyyyyyYo..",
      "..okkkkyyyyo..",
      "..ogcckyyyyo..",
      "..okkkkyddyo..",
      "...oYYYYYYo...",
      "..ooyyyykkKo..",
      ".looyyyykkco..",
      "..ooyyddkkKo..",
      "...oyyyyykko..",
      "...ooddddoo...",
      "...okkkkkko...",
      legA,
      legB,
      "...oKKo.oKKo..",
      "...oooo.oooo..",
    ];
  } else if (dir === "right") {
    const legA = frameIdx === 1 ? "...oko.okko..." : frameIdx === 2 ? "...okko..oko.." : "...okkokko....";
    const legB = frameIdx === 1 ? "...oro.orro..." : frameIdx === 2 ? "...orro..oro.." : "...orrorro....";
    rows = [
      "....oooooo....",
      "...oYYYYYYo...",
      "..oYyyyyyyYo..",
      "..oyyyykkkko..",
      "..oyyyykccgo..",
      "..oyddykKKko..",
      "...oYYYYYYo...",
      "..oKkkyyyyoo..",
      "..ockkyyyyool.",
      "..oKkkyddyyoo.",
      "..okkyyyyyo...",
      "...ooddddoo...",
      "...okkkkkko...",
      legA,
      legB,
      "..oKKo.oKKo...",
      "..oooo.oooo...",
    ];
  } else {
    // Facing down (iconic front view with glowing cyan visor + harness + flashlight!)
    const legA = frameIdx === 1 ? "...okko..oko.." : frameIdx === 2 ? "..oko..okko..." : "...okko.okko..";
    const legB = frameIdx === 1 ? "...orro..oro.." : frameIdx === 2 ? "..oro..orro..." : "...orro.orro..";
    rows = [
      "....oooooo....",
      "...oYYYYYYo...",
      "..oYyyyyyyYo..",
      "..oyokkkkoYo..",
      "..oykgccgkYo..",
      "..oyokkkkoYo..",
      "...oYYYYYYo...",
      "..ooyyddyyoo..",
      ".oboyyKKyyobo.",
      ".oboyyrryyobl.",
      ".oboyyyyyyobo.",
      "..ooyyddyyoo..",
      "..ookkkkkkoo..",
      legA,
      legB,
      "...oKKo.oKKo..",
      "..ooooo.ooooo.",
    ];
  }

  blitPx(ctx, s, 4, 3 + bob, rows, pal, 2, true);
  return c;
}

// =========================================================================
// 2. BISCUIT THE COMPANION DOG (SCRUFFY CRISP 32-BIT PIXEL HOUND!)
// =========================================================================
export function buildHDPoodle(frameIdx = 0, mode = "right") {
  const { c, ctx, s } = makePx(34, 30, 2);
  const bob = frameIdx === 1 ? -1 : 0;
  pxShadow(ctx, s, 7, 25, 20, 3);

  const pal = {
    o: "#090b12",
    W: "#ebe3d3",
    w: "#b8ad99",
    s: "#807566",
    b: "#8c512b",
    r: "#e84338", // bright red bandana!
    k: "#161a24",
    p: "#ff9cb0",
  };

  let rows;
  if (mode === "bark") {
    rows = [
      ".........ooo..",
      ".oo.....oWWwo.",
      "..oo...oWkkWwo",
      "...oooooWWWWWoo",
      "..oWWWWWrWWWWko",
      ".oWbbWWrrWWppko",
      ".oWWWWWWWWWooo.",
      "..oWWwWWwWWo...",
      "..oWwo..oWwo...",
      "..ooo....ooo...",
    ];
  } else if (mode === "left") {
    const paws = frameIdx === 1 ? "..oWo....oWo..." : "..oWwo..oWwo...";
    rows = [
      "..ooo.........",
      ".owWWo.....oo.",
      "owWkkWo...oo..",
      "ooWWWWWooooo..",
      "okWWWWrWWWWo..",
      ".ooWWWWrrbbWo.",
      "..oWWWWWWWWWo.",
      "...oWWwWWwWWo.",
      paws,
      "..ooo....ooo..",
    ];
  } else {
    const paws = frameIdx === 1 ? "..oWo....oWo..." : "..oWwo..oWwo...";
    rows = [
      ".........ooo..",
      ".oo.....oWWwo.",
      "..oo...oWkkWwo",
      "...oooooWWWWWoo",
      "..oWWWWWrWWWWko",
      ".oWbbWWrrWWWWoo",
      ".oWWWWWWWWWWo..",
      "..oWWwWWwWWo...",
      paws,
      "..ooo....ooo...",
    ];
  }

  blitPx(ctx, s, 2, 6 + bob, rows, pal, 2, true);
  return c;
}

export function buildHDPoodleRunt(frameIdx = 0) {
  const { c, ctx, s } = makePx(22, 20, 2);
  const bob = frameIdx === 1 ? -1 : 0;
  pxShadow(ctx, s, 4, 16, 14, 2);
  const rows = [
    "......oo..",
    "o....oWwo.",
    ".ooooWkWoo",
    "oWWbWrWWko",
    "oWWWWWWoo.",
    ".oWo.oWo..",
    ".oo...oo..",
  ];
  blitPx(ctx, s, 1, 4 + bob, rows, { o: "#090b12", W: "#efe7d8", w: "#bfb4a0", b: "#8c512b", r: "#42e8ff", k: "#141822" }, 2, true);
  return c;
}

// =========================================================================
// 3. SMALL MONSTERS — SHARP 32-BIT PIXEL BACKROOMS HORROR CREATURES!
// =========================================================================
export function buildHDSmudge(frameIdx = 0, awake = false) {
  const { c, ctx, s } = makePx(30, 30, 2);
  const bob = frameIdx === 1 ? -1 : 0;
  pxShadow(ctx, s, 6, 25, 18, 3);
  const pal = {
    o: "#05060a",
    d: "#141722",
    m: "#283044",
    e: awake ? "#ff3b52" : "#ffaa38",
    g: awake ? "#fff0f4" : "#ffe89e",
    c: "#38d9f0",
  };
  const rows = awake
    ? [
        "....oooo....",
        "..ooddddoo..",
        ".oddmddmddo.",
        ".odgddddgdo.",
        ".odeeddeedo.",
        "ooddddddddoo",
        "oddmddddmddo",
        "oddddddddddo",
        ".odddoodddo.",
        ".oddo..oddo.",
        "o.oo....oo.o",
      ]
    : [
        "............",
        "....oooo....",
        "..ooddddoo..",
        ".oddmddmddo.",
        ".oddeddeddo.",
        ".oddddddddo.",
        "..oddddddo..",
        ".ooddddddoo.",
        "..oooooooo..",
      ];
  blitPx(ctx, s, 3, 5 + bob, rows, pal, 2, true);
  return c;
}

export function buildHDSkitter(frameIdx = 0) {
  const { c, ctx, s } = makePx(30, 26, 2);
  const shift = frameIdx === 1 ? 1 : 0;
  pxShadow(ctx, s, 5, 21, 20, 3);
  const pal = { o: "#06070c", d: "#1d2230", m: "#3c4860", r: "#ff4055", g: "#ffd266" };
  const leg1 = shift ? "o..oddddo..o" : ".o.oddddo.o.";
  const leg2 = shift ? ".o.o.oo.o.o." : "o..o.oo.o..o";
  const rows = [
    "...oooooo...",
    "..odmmmmmo..",
    ".oddddddddo.",
    "o.odrgrgdo.o",
    "o.oddddddo.o",
    leg1,
    leg2,
    "o..........o",
  ];
  blitPx(ctx, s, 3, 6, rows, pal, 2, true);
  return c;
}

export function buildHDPhantom(frameIdx = 0) {
  const { c, ctx, s } = makePx(32, 38, 2);
  const bob = frameIdx === 1 ? -2 : frameIdx === 2 ? 1 : 0;
  pxShadow(ctx, s, 8, 34, 16, 3, "rgba(38, 198, 255, 0.25)");
  const pal = { o: "#070912", d: "#1c2a3e", m: "#3a5c7e", c: "#6cf2ff", w: "#e2fcff", r: "#ff4866" };
  const tail = frameIdx === 1 ? "..om.om.om.." : "..o.om.mo.o.";
  const rows = [
    "....oooo....",
    "...odmmmo...",
    "..odmwwwmo..",
    "..omrwwrmo..",
    "..odmcccmo..",
    "...oddddo...",
    "..oomccmoo..",
    ".oddmccmdmo.",
    ".oddmddmdmo.",
    "..odmddmdo..",
    "..odmddmdo..",
    "..omdmmmdo..",
    tail,
    "...o....o...",
  ];
  blitPx(ctx, s, 4, 4 + bob, rows, pal, 2, true);
  return c;
}

export function buildHDWatcher(frameIdx = 0) {
  const { c, ctx, s } = makePx(30, 32, 2);
  const bob = frameIdx === 1 ? -2 : 0;
  pxShadow(ctx, s, 8, 28, 14, 2);
  const pal = { o: "#070910", d: "#1b2230", w: "#e8eef5", c: "#34e2ff", r: "#ff3b52", k: "#090d14" };
  const pupil = frameIdx === 1 ? "..owwckwwo.." : "..owkccwwo..";
  const rows = [
    "...oooooo...",
    "..odwwwwdo..",
    ".owwccccwwo.",
    pupil,
    ".owwccccwwo.",
    "..odwwwwdo..",
    "...oooooo...",
    "....o..o....",
    "...o....o...",
    "...o...o....",
  ];
  blitPx(ctx, s, 3, 5 + bob, rows, pal, 2, true);
  return c;
}

export function buildHDHound(frameIdx = 0) {
  const { c, ctx, s } = makePx(34, 28, 2);
  const shift = frameIdx === 1 ? 1 : 0;
  pxShadow(ctx, s, 5, 24, 24, 3);
  const pal = { o: "#06070a", d: "#1d1a1e", m: "#3a3238", r: "#ff4252", w: "#e8dec8" };
  const legs = shift ? "..od.o..od.o.." : ".od..o.od..o..";
  const rows = [
    ".........oo...",
    "........odmo..",
    "..ooooooodrwo.",
    ".odmmmmmmdddo.",
    "ooddddddddwo..",
    "o.odddddddo...",
    "..odmddmdmo...",
    legs,
    "..oo....oo....",
  ];
  blitPx(ctx, s, 3, 6, rows, pal, 2, true);
  return c;
}

export function buildHDDuller(frameIdx = 0) {
  const { c, ctx, s } = makePx(32, 42, 2);
  const bob = frameIdx === 1 ? -1 : 0;
  pxShadow(ctx, s, 8, 38, 16, 3);
  const pal = { o: "#06070b", d: "#323742", m: "#5d6678", h: "#8b96ab", k: "#0c0e14", e: "#d6f6ff" };
  const legs = frameIdx === 1 ? "...od.o.od..." : "...od...od...";
  const rows = [
    "....oooo....",
    "...omhhmo...",
    "..omkmmkmo..",
    "..omemmemo..",
    "...omddmo...",
    "....oddo....",
    "..oomddmoo..",
    ".od.mddm.do.",
    ".o..mddm..o.",
    ".o..mddm..o.",
    "....oddo....",
    "...od..do...",
    legs,
    "...od..do...",
    "...oo..oo...",
  ];
  blitPx(ctx, s, 4, 5 + bob, rows, pal, 2, true);
  return c;
}

export function buildHDFaceling(frameIdx = 0) {
  const { c, ctx, s } = makePx(32, 42, 2);
  const bob = frameIdx === 1 ? -1 : 0;
  pxShadow(ctx, s, 8, 38, 16, 3);
  const pal = { o: "#07080e", f: "#d9c2a8", s: "#a88d72", c: "#263042", C: "#465875", w: "#edf2f7", r: "#c93648" };
  const legs = frameIdx === 1 ? "...oc.o.oc..." : "...oc...oc...";
  const rows = [
    "....oooo....",
    "...offffo...",
    "..offfffs...",
    "..offfffs...",
    "...osssso...",
    "...oowwoo...",
    "..oocwrcoo..",
    ".oc.cwrc.co.",
    ".oc.cCCc.co.",
    ".of.cccc.fo.",
    "....cccc....",
    "...oc..co...",
    legs,
    "...oc..co...",
    "...oo..oo...",
  ];
  blitPx(ctx, s, 4, 5 + bob, rows, pal, 2, true);
  return c;
}

export function buildHDWretch(frameIdx = 0) {
  const { c, ctx, s } = makePx(32, 34, 2);
  const bob = frameIdx === 1 ? -1 : 0;
  pxShadow(ctx, s, 6, 30, 20, 3);
  const pal = { o: "#070508", d: "#3d181e", m: "#7a2c35", h: "#c4565e", e: "#ffe266" };
  const rows = [
    "...oooooo...",
    "..odmmmmho..",
    ".odmemmmdmo.",
    ".odmddddmdo.",
    "..oomddmoo..",
    ".od.mhhm.do.",
    "od..mddm..do",
    "o...oddo...o",
    "...od..do...",
    "..od....do..",
    "..oo....oo..",
  ];
  blitPx(ctx, s, 4, 6 + bob, rows, pal, 2, true);
  return c;
}

// =========================================================================
// 4. TOWERING APEX BIG BADS — TERRIFYING 32-BIT PIXEL SILHOUETTES!
// =========================================================================
export function buildHDApexBacteria(frameIdx = 0) {
  const { c, ctx, s } = makePx(52, 68, 2);
  const sway = frameIdx === 1 ? 1 : frameIdx === 2 ? -1 : 0;
  pxShadow(ctx, s, 10, 62, 32, 5, "rgba(4, 3, 8, 0.8)");
  const pal = { o: "#030306", d: "#141620", w: "#2d3548", r: "#ff2a48", g: "#ffe6ee", c: "#3ce8ff" };
  const rows = [
    ".......oooo.......",
    "......oddddo......",
    "....oodwddwdoo....",
    "...oddrgddgrddo...",
    "...oddddddddddo...",
    "....ooddddddoo....",
    "......oddddo......",
    "...ooooddddoooo...",
    "..od.ooddddoo.do..",
    ".od..o.dddd.o..do.",
    "od..o..dddd..o..do",
    "o..o...dwwd...o..o",
    "o..o...dddd...o..o",
    "...o...dddd...o...",
    ".......dddd.......",
    "......oddddo......",
    ".....odd..ddo.....",
    ".....od....do.....",
    "....od......do....",
    "....od......do....",
    "...od........do...",
    "...oo........oo...",
  ];
  blitPx(ctx, s, 8 + sway, 10, rows, pal, 2, true);
  return c;
}

export function buildHDApexVoidWarden(frameIdx = 0) {
  const { c, ctx, s } = makePx(56, 70, 2);
  const bob = frameIdx === 1 ? -2 : 0;
  pxShadow(ctx, s, 10, 64, 36, 5, "rgba(48, 22, 92, 0.65)");
  const pal = { o: "#05040c", d: "#1b1432", m: "#3a2868", c: "#4cf2ff", g: "#ffffff", r: "#ff3b6b", y: "#ffd24c" };
  const rows = [
    "....y....y....y....",
    "....oy..oyo..yo....",
    "....ooyyyyyyyoo....",
    ".....odddddddo.....",
    "....odmcccccddo....",
    "....odccgggccdo....",
    "....odmcccccddo....",
    ".....oodddddoo.....",
    "...ooodmmmmmmdooo..",
    "..odmmdmrrrmdmmdo..",
    ".odmmdmdddddmdmdmo.",
    ".odmdmmdddddmmddmo.",
    "..odmmdmdddmmdmdo..",
    "..odmmdmdddmmdmdo..",
    "...odmmdddddmdmo...",
    "...odmdmdddmmdmo...",
    "....odmdd.ddmdo....",
    "....odm...dmdo.....",
    "....oo.....ooo.....",
  ];
  blitPx(ctx, s, 9, 10 + bob, rows, pal, 2, true);
  return c;
}

export function buildHDApexMimic(frameIdx = 0) {
  const { c, ctx, s } = makePx(52, 66, 2);
  const j = frameIdx === 1 ? 1 : 0;
  pxShadow(ctx, s, 10, 60, 32, 5);
  const pal = { o: "#050408", d: "#231a28", m: "#4a3854", w: "#f2ece0", r: "#ff3850", c: "#48f0ff" };
  const rows = [
    "......oooooo......",
    "....oodmmmmmoo....",
    "...odmwkmmkwmdo...",
    "...odmrmmmrmmdo...",
    "...odmmddddmmdo...",
    "...odmwwwwwwmdo...",
    "...odmwrrrrwmdo...",
    "...odmwwwwwwmdo...",
    "....ooddddddoo....",
    "..oooddddddddooo..",
    ".od..odmmmmmd..do.",
    "od...oddddddd...do",
    "o....oddddddd....o",
    "......oddddo......",
    ".....od....do.....",
    "....od......do....",
    "....od......do....",
    "...oo........oo...",
  ];
  blitPx(ctx, s, 8 + j, 10, rows, pal, 2, true);
  return c;
}

export function buildHDApexPartyhost(frameIdx = 0) {
  const { c, ctx, s } = makePx(52, 68, 2);
  const bob = frameIdx === 1 ? -1 : 0;
  pxShadow(ctx, s, 10, 62, 32, 5);
  const pal = { o: "#08060e", y: "#f5c842", d: "#b58118", r: "#ff4068", c: "#4ceeff", b: "#322452", w: "#fff8e8" };
  const rows = [
    ".....oooooooo.....",
    "...ooyyyyyyyyoo...",
    "..oyyyyyyyyyyyyo..",
    "..oyyoyyyyyyoyyo..",
    "..oyyyyyyyyyyyyo..",
    "..oyyoyyyyyyoyyo..",
    "..oyyyoooooooyyo..",
    "...ooddddddddoo...",
    "......oorroo......",
    "...ooobbbbbbooo...",
    "..ob..bbrrbb..bo..",
    ".ob...bbccbb...bo.",
    ".ob...bbbbbb...bo.",
    "......bbbbbb......",
    ".....ob....bo.....",
    ".....ob....bo.....",
    "....ob......bo....",
    "....oo......oo....",
  ];
  blitPx(ctx, s, 8, 10 + bob, rows, pal, 2, true);
  return c;
}

// =========================================================================
// 5. HARDWARE PROPS & PICKUPS (CRISP 32-BIT PIXEL ART!)
// =========================================================================
export function buildHDExitTV(frameIdx = 0, litLevel = 0) {
  const { c, ctx, s } = makePx(48, 48, 2);
  pxShadow(ctx, s, 6, 42, 36, 4);
  const pal = {
    o: "#07090f",
    d: "#1d2430",
    m: "#354256",
    h: "#5b6e8a",
    k: "#0c1018",
    c: litLevel >= 3 ? "#8cfaff" : litLevel >= 1 ? "#3cd8f5" : "#1f6880",
    g: litLevel >= 3 ? "#ffffff" : "#b8fbff",
    r: litLevel >= 1 ? "#ff4055" : "#662028",
    y: "#ffd85c",
  };
  const scan = frameIdx === 1 ? "..okcgggggggggcko.ko.." : "..okccgggggccccko.ko..";
  const rows = [
    "......h........h......",
    ".......h......h.......",
    "........h....h........",
    "..oooooooooooooooooo..",
    ".ohhhhhhhhhhhhhhhhhho.",
    ".omddddddddddddddddmo.",
    ".odkkkkkkkkkkkkkkkddo.",
    ".odkcccccccccccckdmdo.",
    scan,
    ".odkcccccccccccckdrdo.",
    ".odkcccgggggcccckdmdo.",
    ".odkcccccccccccckdkdo.",
    ".odkcccccccccccckdkdo.",
    ".odkkkkkkkkkkkkkkkddo.",
    ".omddddddddddddddddmo.",
    "..oooooooooooooooooo..",
    "...odkkkkkkkkkkkkdo...",
    "...odkccckkkkkkrkdo...",
    "...oooooooooooooooo...",
  ];
  blitPx(ctx, s, 2, 6, rows, pal, 2, true);
  return c;
}

export function buildHDTape(frameIdx = 0) {
  const { c, ctx, s } = makePx(26, 22, 2);
  const bob = frameIdx === 1 ? -1 : 0;
  pxShadow(ctx, s, 4, 18, 18, 2);
  const pal = { o: "#07080e", d: "#1d2230", m: "#3a465e", w: "#f2efe4", r: "#ff4d36", c: "#48f0ff", y: "#ffe054" };
  const rows = [
    ".oooooooooo.",
    "ommmmmmmmmmo",
    "odrrrrrrrrdo",
    "odwwwwwwwwdo",
    "odwccwwccwdo",
    "oddddddddddo",
    ".oooooooooo.",
  ];
  blitPx(ctx, s, 1, 3 + bob, rows, pal, 2, true);
  return c;
}

export function buildHDAlmondWater(frameIdx = 0) {
  const { c, ctx, s } = makePx(20, 26, 2);
  const bob = frameIdx === 1 ? -1 : 0;
  pxShadow(ctx, s, 4, 22, 12, 2);
  const pal = { o: "#07090f", c: "#4cf0ff", d: "#1d7a94", w: "#e8fcff", y: "#f2c24c", m: "#8c9eb5" };
  const rows = [
    "...ooo...",
    "..omwmo..",
    "...omo...",
    "..ocwco..",
    ".ocwwwco.",
    ".oyyyyyo.",
    ".oywwwyo.",
    ".occccdo.",
    ".odddddo.",
    "..ooooo..",
  ];
  blitPx(ctx, s, 1, 3 + bob, rows, pal, 2, true);
  return c;
}

export function buildHDBattery(frameIdx = 0) {
  const { c, ctx, s } = makePx(20, 24, 2);
  const bob = frameIdx === 1 ? -1 : 0;
  pxShadow(ctx, s, 4, 20, 12, 2);
  const pal = { o: "#07080e", y: "#ffd84c", d: "#b87a14", k: "#1d2430", g: "#62ff9a", w: "#fffbe0" };
  const rows = [
    "...ooo...",
    "..owwwo..",
    ".oyyyyyo.",
    ".oykkkyo.",
    ".okggkko.",
    ".okggkko.",
    ".odddddo.",
    "..ooooo..",
  ];
  blitPx(ctx, s, 1, 4 + bob, rows, pal, 2, true);
  return c;
}

export function buildHDHeartUp(frameIdx = 0) {
  const { c, ctx, s } = makePx(22, 22, 2);
  const bob = frameIdx === 1 ? -1 : 0;
  pxShadow(ctx, s, 5, 18, 12, 2);
  const pal = { o: "#09060c", r: "#ff3b58", d: "#a81834", w: "#ffd6de" };
  const rows = [
    ".ooo.ooo.",
    "orwrorrro",
    "orrrrrrdo",
    "orrrrrddo",
    ".orrrddo.",
    "..orrdo..",
    "...ooo...",
  ];
  blitPx(ctx, s, 2, 4 + bob, rows, pal, 2, true);
  return c;
}

export function buildHDDogTreat(frameIdx = 0) {
  const { c, ctx, s } = makePx(24, 18, 2);
  const bob = frameIdx === 1 ? -1 : 0;
  pxShadow(ctx, s, 4, 14, 16, 2);
  const pal = { o: "#09070a", b: "#e6b468", d: "#9c6628", w: "#fff0cc" };
  const rows = [
    ".oo....oo.",
    "owboooobwo",
    ".obbbbbbo.",
    "odboooobdo",
    ".oo....oo.",
  ];
  blitPx(ctx, s, 2, 4 + bob, rows, pal, 2, true);
  return c;
}

export function buildHDTerminal(frameIdx = 0) {
  const { c, ctx, s } = makePx(34, 38, 2);
  pxShadow(ctx, s, 4, 33, 26, 3);
  const pal = { o: "#07090f", d: "#232c3b", m: "#43536b", h: "#788ea8", k: "#0b1418", g: "#48ffa8", c: "#6cf2ff", y: "#ffcf48" };
  const scr = frameIdx === 1 ? ".odkggccggkdo." : ".odkgggyggkdo.";
  const rows = [
    ".oooooooooooo.",
    "ohhhhhhhhhhhho",
    "omddddddddddmo",
    "odkkkkkkkkkkdo",
    "odkggggggggkdo",
    scr,
    "odkggggggggkdo",
    "odkkkkkkkkkkdo",
    "omddddddddddmo",
    ".oooooooooooo.",
    "odmmmmmmdmmmmo",
    "odkhhhkhhkhhdo",
    ".oooooooooooo.",
  ];
  blitPx(ctx, s, 3, 6, rows, pal, 2, true);
  return c;
}
