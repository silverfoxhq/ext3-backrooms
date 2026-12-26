// BACKROOMED — COMPACT BOLD ANGULAR INK & CEL-SHADED SPRITE BAKERY (#3 Hades/Darkest Dungeon × #1 Detail × #2 Gritty Rim)
// Sharp faceted polygons, heavy pure-black comic-ink shadow halves, blazing cyan/amber/crimson rim-light slashes,
// compact room-fitting proportions, and zero soft round cartoon blobs!

function makeInk(logicalW, logicalH) {
  const S = 3; // Crisp 3x supersampled razor-sharp angular ink lines!
  const c = document.createElement("canvas");
  c.width = logicalW * S;
  c.height = logicalH * S;
  c.logicalW = logicalW;
  c.logicalH = logicalH;
  const ctx = c.getContext("2d");
  ctx.scale(S, S);
  ctx.lineJoin = "miter";
  ctx.lineCap = "square";
  return { c, ctx };
}

function poly(ctx, pts, fill, stroke = null, lw = 1.2) {
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]);
    else ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

function inkShadow(ctx, cx, cy, rx, ry, col = "rgba(5, 4, 12, 0.72)") {
  // Sharp angular ground shadow (faceted octagon instead of soft blurry oval!)
  poly(ctx, [
    [cx - rx, cy],
    [cx - rx * 0.65, cy - ry],
    [cx + rx * 0.65, cy - ry],
    [cx + rx, cy],
    [cx + rx * 0.65, cy + ry],
    [cx - rx * 0.65, cy + ry],
  ], col);
}

// =========================================================================
// 1. HERO: COMPACT HADES-STYLE ANGULAR HOODED PARKA EXPLORER (26x30)
// =========================================================================
export function buildHDPlayer(frameIdx = 0, dir = "down") {
  const { c, ctx } = makeInk(26, 30);
  const bob = frameIdx === 1 ? -0.9 : frameIdx === 2 ? 0.4 : 0;
  const stride = frameIdx === 1 ? -1.4 : frameIdx === 2 ? 1.4 : 0;

  inkShadow(ctx, 13, 27.6, 7.6, 2.2);

  // Subtle angular chromatic rim slash behind silhouette (cobalt left, vermilion right)
  poly(ctx, [[6.2, 12 + bob], [12.5, 2.5 + bob], [18.2, 12 + bob], [19.6, 24 + bob], [6.4, 24 + bob]], "rgba(48, 224, 255, 0.22)");

  // Heavy angular tactical boots with crimson cuff tape
  const drawBoot = (bx, by) => {
    poly(ctx, [[bx, by], [bx + 3.6, by], [bx + 4.1, by + 4.8], [bx - 0.5, by + 4.8]], "#181d2c", "#06070c", 1.1);
    poly(ctx, [[bx + 0.3, by + 0.2], [bx + 1.8, by + 0.2], [bx + 1.6, by + 3.8], [bx + 0.1, by + 3.8]], "#344460");
    ctx.fillStyle = "#e8384a";
    ctx.fillRect(bx - 0.2, by - 0.4, 4.0, 1.2);
  };
  drawBoot(8.2, 22.8 + stride * 0.5);
  drawBoot(14.1, 22.8 - stride * 0.5);

  // Angular steel O2/Tape backpack on up/side views
  if (dir === "up" || dir === "left" || dir === "right") {
    const px = dir === "up" ? 8.6 : dir === "left" ? 15.8 : 5.2;
    const pw = dir === "up" ? 8.8 : 4.6;
    poly(ctx, [[px, 12.2 + bob], [px + pw, 12.2 + bob], [px + pw - 0.4, 21.6 + bob], [px + 0.4, 21.6 + bob]], "#263246", "#06070c", 1.15);
    poly(ctx, [[px + pw * 0.52, 12.5 + bob], [px + pw - 0.2, 12.5 + bob], [px + pw - 0.5, 21.2 + bob], [px + pw * 0.52, 21.2 + bob]], "#0a0c14");
    ctx.fillStyle = "#48f0ff";
    ctx.fillRect(px + 1.0, 13.8 + bob, pw - 2.0, 1.8);
  }

  // Flared angular industrial ochre-gold trench/hazmat coat (Hades stark 2-tone ink split!)
  const coatPts = [
    [8.2, 12.2 + bob],
    [17.8, 12.2 + bob],
    [20.2, 23.4 + bob],
    [14.2, 22.4 + bob],
    [13.0, 23.6 + bob],
    [11.8, 22.4 + bob],
    [5.8, 23.4 + bob],
  ];
  poly(ctx, coatPts, "#e6a224", "#06070c", 1.35);

  // Pure-black comic-ink shadow half on right side of coat!
  poly(ctx, [
    [13.6, 12.6 + bob],
    [17.4, 12.6 + bob],
    [19.5, 22.9 + bob],
    [14.2, 22.0 + bob],
    [13.4, 22.7 + bob],
  ], "#0b0d16");

  // Hot electric-cyan rim highlight slash on left shoulder!
  poly(ctx, [
    [8.6, 12.8 + bob],
    [12.4, 12.8 + bob],
    [10.4, 15.2 + bob],
    [7.5, 18.6 + bob],
  ], "#6cf4ff");
  // Crisp amber fold highlight
  poly(ctx, [
    [9.4, 15.6 + bob],
    [12.8, 15.0 + bob],
    [12.4, 21.6 + bob],
    [7.4, 22.4 + bob],
  ], "#ffcf4d");

  // Angular cross-body harness strap & belt buckle
  if (dir !== "up") {
    poly(ctx, [[9.2, 12.6 + bob], [10.8, 12.6 + bob], [16.6, 21.0 + bob], [14.8, 21.2 + bob]], "#181d2b");
    ctx.fillStyle = "#ff4252";
    ctx.fillRect(10.6, 15.4 + bob, 3.2, 1.5);
  }
  // Held crank flashlight jutting cleanly at side
  if (dir === "right" || dir === "down") {
    poly(ctx, [[17.6, 17.6 + bob], [22.2, 16.8 + bob], [22.2, 19.2 + bob], [17.6, 19.4 + bob]], "#36445c", "#06070c", 0.9);
    ctx.fillStyle = "#fff4a8";
    ctx.fillRect(21.4, 17.0 + bob, 1.6, 2.0);
  } else if (dir === "left") {
    poly(ctx, [[3.8, 16.8 + bob], [8.4, 17.6 + bob], [8.4, 19.4 + bob], [3.8, 19.2 + bob]], "#36445c", "#06070c", 0.9);
    ctx.fillStyle = "#fff4a8";
    ctx.fillRect(3.0, 17.0 + bob, 1.6, 2.0);
  }

  // Sharp faceted pointed hood & helmet (Hades angular silhouette!)
  const hoodPts = [
    [13.0, 2.2 + bob],
    [18.8, 5.4 + bob],
    [17.8, 12.8 + bob],
    [8.2, 12.8 + bob],
    [7.2, 5.4 + bob],
  ];
  poly(ctx, hoodPts, "#f0b42c", "#06070c", 1.35);
  // Stark comic-ink shadow bevel on right side of hood
  poly(ctx, [[13.2, 2.8 + bob], [18.2, 5.6 + bob], [17.3, 12.3 + bob], [14.2, 12.3 + bob]], "#0b0d16");
  // Blazing top-left cyan rim slash on hood peak
  poly(ctx, [[12.8, 2.9 + bob], [7.9, 5.6 + bob], [8.4, 7.6 + bob], [12.5, 4.8 + bob]], "#76f5ff");

  // Face recess + messy dark bangs + blazing angular cyan visor slit!
  if (dir === "down") {
    poly(ctx, [[9.0, 6.8 + bob], [17.0, 6.8 + bob], [16.2, 11.8 + bob], [9.8, 11.8 + bob]], "#07080e");
    // Stylized angular hair bangs peeking at top of hood opening
    poly(ctx, [[9.4, 6.6 + bob], [12.4, 6.6 + bob], [10.6, 8.6 + bob]], "#1f1828");
    poly(ctx, [[12.0, 6.6 + bob], [15.4, 6.6 + bob], [13.8, 8.4 + bob]], "#1f1828");
    // Razor cyan visor eye-slash
    poly(ctx, [[10.0, 8.6 + bob], [15.8, 8.6 + bob], [15.2, 10.4 + bob], [10.6, 10.4 + bob]], "#44f0ff");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(10.8, 8.9 + bob, 2.6, 0.9);
  } else if (dir === "left") {
    poly(ctx, [[7.6, 7.0 + bob], [12.4, 7.0 + bob], [11.8, 11.6 + bob], [8.2, 11.6 + bob]], "#07080e");
    poly(ctx, [[8.0, 8.6 + bob], [11.6, 8.6 + bob], [11.2, 10.3 + bob], [8.2, 10.3 + bob]], "#44f0ff");
  } else if (dir === "right") {
    poly(ctx, [[13.6, 7.0 + bob], [18.4, 7.0 + bob], [17.8, 11.6 + bob], [14.2, 11.6 + bob]], "#07080e");
    poly(ctx, [[14.4, 8.6 + bob], [18.0, 8.6 + bob], [17.8, 10.3 + bob], [14.8, 10.3 + bob]], "#44f0ff");
  }

  return c;
}

// =========================================================================
// 2. RUFFLES — CURLY CHOCOLATE-AND-WHITE PARTI POODLE WITH RED STAR TAG (26x22)
// =========================================================================
export function buildHDPoodle(frameIdx = 0, mode = "right") {
  const { c, ctx } = makeInk(26, 22);
  const bob = frameIdx === 1 ? -0.9 : 0;
  const step = frameIdx === 1 ? -1.1 : frameIdx === 2 ? 1.1 : 0;
  const flip = mode === "left";
  inkShadow(ctx, 13, 19.6, 8.2, 2.0);

  ctx.save();
  if (flip) {
    ctx.translate(26, 0);
    ctx.scale(-1, 1);
  }
  const wag = frameIdx === 1 ? -1.4 : 0.9;

  // Curly fluffy white tail puff bobbing at back
  poly(ctx, [
    [2.0, 9.2 + bob + wag], [4.2, 6.4 + bob + wag], [6.8, 7.6 + bob], [5.8, 11.4 + bob], [2.4, 11.4 + bob + wag],
  ], "#f4f1ea", "#08070f", 1.15);

  // Curly fluffy white poodle legs (long & fluffy just like Ruffles!)
  const drawLeg = (lx, ly) => {
    poly(ctx, [[lx, ly], [lx + 2.8, ly], [lx + 3.0, ly + 5.8], [lx - 0.2, ly + 5.8]], "#f2efe7", "#08070f", 1.1);
    ctx.fillStyle = "#cfc8ba";
    ctx.fillRect(lx + 1.5, ly + 0.6, 1.1, 4.6);
  };
  drawLeg(6.4, 13.6 + step * 0.45);
  drawLeg(9.4, 13.8 - step * 0.35);
  drawLeg(14.8, 13.8 + step * 0.35);
  drawLeg(17.4, 13.6 - step * 0.45);

  // Scalloped curly white body torso
  poly(ctx, [
    [5.2, 9.0 + bob], [8.0, 7.8 + bob], [12.4, 7.6 + bob], [16.8, 8.4 + bob],
    [19.2, 10.6 + bob], [18.8, 14.6 + bob], [14.8, 15.0 + bob], [9.4, 15.0 + bob],
    [5.6, 14.4 + bob], [4.6, 11.6 + bob],
  ], "#f5f2eb", "#08070f", 1.25);

  // Signature curly CHOCOLATE-BROWN saddle patch across Ruffles's back!
  poly(ctx, [
    [6.4, 8.4 + bob], [10.4, 7.9 + bob], [14.2, 8.3 + bob], [15.4, 10.8 + bob],
    [13.6, 13.4 + bob], [10.6, 12.2 + bob], [8.2, 13.8 + bob], [6.0, 11.8 + bob],
  ], "#785540", "#3a2519", 0.75);
  // Subtle curl shading inside saddle
  ctx.fillStyle = "#523728";
  ctx.fillRect(8.0, 9.6 + bob, 2.2, 1.6);
  ctx.fillRect(11.6, 9.2 + bob, 2.0, 1.8);
  ctx.fillRect(10.0, 11.0 + bob, 1.8, 1.4);

  // Black collar + shiny tiny RED STAR tag hanging at chest!
  poly(ctx, [[16.2, 9.4 + bob], [19.4, 10.2 + bob], [18.8, 11.8 + bob], [15.6, 11.0 + bob]], "#12131c", "#06060b", 0.7);
  poly(ctx, [[18.6, 11.6 + bob], [19.8, 12.6 + bob], [18.6, 14.2 + bob], [17.4, 12.6 + bob]], "#e82e3e", "#08070f", 0.7);

  // Curly fluffy CHOCOLATE-BROWN head & floppy curly ears (with cute WHITE snout/muzzle!)
  poly(ctx, [
    [16.0, 4.4 + bob], [19.6, 3.6 + bob], [22.2, 5.2 + bob], [22.0, 9.6 + bob],
    [18.8, 10.8 + bob], [15.6, 9.4 + bob], [15.2, 6.4 + bob],
  ], "#7c5842", "#08070f", 1.2);
  // Dark curly shading on crown & floppy ear
  poly(ctx, [[15.6, 5.8 + bob], [18.4, 5.4 + bob], [18.6, 10.2 + bob], [15.8, 9.6 + bob]], "#583c2b");
  // Cute fluffy WHITE muzzle/snout!
  poly(ctx, [[20.2, 6.8 + bob], [24.2, 7.2 + bob], [24.0, 9.8 + bob], [19.8, 9.8 + bob]], "#f7f4ed", "#08070f", 1.0);
  // Dark bright eye + tiny nose
  ctx.fillStyle = "#08070e";
  ctx.fillRect(19.6, 6.0 + bob, 1.6, 1.6);
  ctx.fillRect(23.2, 7.6 + bob, 1.3, 1.3);
  if (mode === "bark") {
    poly(ctx, [[24.2, 6.2 + bob], [26.0, 4.8 + bob], [24.8, 7.8 + bob]], "#ffe866");
  }
  ctx.restore();
  return c;
}

export function buildHDPoodleRunt(frameIdx = 0) {
  const { c, ctx } = makeInk(20, 18);
  const bob = frameIdx === 1 ? -0.7 : 0;
  inkShadow(ctx, 10, 15.6, 5.8, 1.5);
  // Tiny curly chocolate-and-white Ruffles pup!
  poly(ctx, [[4.0, 8.2 + bob], [13.2, 8.0 + bob], [14.0, 12.6 + bob], [4.6, 12.6 + bob]], "#f5f2eb", "#08070f", 1.1);
  poly(ctx, [[5.4, 8.4 + bob], [10.6, 8.4 + bob], [10.0, 11.4 + bob], [5.8, 11.4 + bob]], "#785540");
  poly(ctx, [[5.6, 12.4], [7.6, 12.4], [7.6, 15.2], [5.6, 15.2]], "#f2efe7", "#08070f", 0.9);
  poly(ctx, [[11.2, 12.4], [13.2, 12.4], [13.2, 15.2], [11.2, 15.2]], "#f2efe7", "#08070f", 0.9);
  poly(ctx, [[11.4, 4.6 + bob], [16.2, 4.6 + bob], [16.4, 9.2 + bob], [11.4, 9.2 + bob]], "#7c5842", "#08070f", 1.1);
  poly(ctx, [[14.8, 6.4 + bob], [17.8, 6.8 + bob], [17.4, 9.0 + bob], [14.6, 9.0 + bob]], "#f7f4ed", "#08070f", 0.9);
  ctx.fillStyle = "#e82e3e"; ctx.fillRect(13.2, 9.4 + bob, 2.0, 2.0);
  ctx.fillStyle = "#08070f"; ctx.fillRect(14.4, 5.8 + bob, 1.2, 1.2);
  return c;
}

// =========================================================================
// 3. SMALL MONSTERS — SHARP DARKEST-DUNGEON × HADES ANGULAR INK CREATURES!
// =========================================================================
export function buildHDSmudge(frameIdx = 0, awake = false) {
  const { c, ctx } = makeInk(24, 24);
  const bob = frameIdx === 1 ? -1.0 : 0;
  inkShadow(ctx, 12, 21.4, 7.6, 2.0);
  const rim = awake ? "#ff3855" : "#ffaa36";
  poly(ctx, [
    [12, 3.0 + bob], [17.8, 6.2 + bob], [20.6, 14.2 + bob], [18.2, 20.6 + bob],
    [14.5, 17.4 + bob], [12, 21.0 + bob], [9.5, 17.4 + bob], [5.8, 20.6 + bob],
    [3.4, 14.2 + bob], [6.2, 6.2 + bob],
  ], "#090a12", rim, 1.25);
  // Angular inner facet
  poly(ctx, [[12, 4.4 + bob], [15.4, 7.6 + bob], [14.2, 15.8 + bob], [12, 13.2 + bob]], "#1b2032");
  // Razor angular eyes
  poly(ctx, [[7.6, 10.0 + bob], [10.8, 11.4 + bob], [8.2, 12.2 + bob]], awake ? "#fff0f4" : "#ffe078");
  poly(ctx, [[16.4, 10.0 + bob], [13.2, 11.4 + bob], [15.8, 12.2 + bob]], awake ? "#fff0f4" : "#ffe078");
  return c;
}

export function buildHDSkitter(frameIdx = 0) {
  const { c, ctx } = makeInk(24, 20);
  const s = frameIdx === 1 ? 1.2 : -0.8;
  inkShadow(ctx, 12, 17.2, 8.2, 1.8);
  // Jagged insectoid legs
  ctx.strokeStyle = "#080910";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(7, 10); ctx.lineTo(2.4, 6.5 + s); ctx.lineTo(1.8, 16.5);
  ctx.moveTo(17, 10); ctx.lineTo(21.6, 6.5 - s); ctx.lineTo(22.2, 16.5);
  ctx.moveTo(8, 12); ctx.lineTo(4.2, 11.5 - s); ctx.lineTo(4.0, 17.2);
  ctx.moveTo(16, 12); ctx.lineTo(19.8, 11.5 + s); ctx.lineTo(20.0, 17.2);
  ctx.stroke();
  poly(ctx, [[12, 4.2], [17.8, 8.4], [16.2, 14.4], [7.8, 14.4], [6.2, 8.4]], "#161a28", "#ff4258", 1.15);
  poly(ctx, [[12, 5.0], [16.8, 8.6], [12.6, 13.6]], "#08090f");
  ctx.fillStyle = "#ffe066";
  ctx.fillRect(9.2, 9.2, 1.8, 1.8);
  ctx.fillRect(13.0, 9.2, 1.8, 1.8);
  return c;
}

export function buildHDPhantom(frameIdx = 0) {
  const { c, ctx } = makeInk(24, 30);
  const bob = frameIdx === 1 ? -1.4 : frameIdx === 2 ? 0.8 : 0;
  inkShadow(ctx, 12, 27.6, 6.5, 1.8, "rgba(44, 212, 255, 0.3)");
  poly(ctx, [
    [12, 2.4 + bob], [18.4, 7.2 + bob], [19.8, 19.6 + bob], [16.8, 26.2 + bob],
    [14.2, 21.8 + bob], [12, 26.8 + bob], [9.8, 21.8 + bob], [7.2, 26.2 + bob],
    [4.2, 19.6 + bob], [5.6, 7.2 + bob],
  ], "#162438", "#58f0ff", 1.2);
  poly(ctx, [[12.4, 3.6 + bob], [17.6, 7.8 + bob], [18.2, 20.0 + bob], [12.6, 21.2 + bob]], "#090d16");
  poly(ctx, [[8.4, 9.2 + bob], [11.2, 10.4 + bob], [8.8, 11.4 + bob]], "#ff4260");
  poly(ctx, [[15.6, 9.2 + bob], [12.8, 10.4 + bob], [15.2, 11.4 + bob]], "#ff4260");
  return c;
}

export function buildHDWatcher(frameIdx = 0) {
  const { c, ctx } = makeInk(24, 26);
  const bob = frameIdx === 1 ? -1.4 : 0;
  inkShadow(ctx, 12, 23.2, 6.0, 1.6);
  // Dangling severed cables
  ctx.strokeStyle = "#0a0c14"; ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(9, 17 + bob); ctx.lineTo(7.5, 22 + bob);
  ctx.moveTo(15, 17 + bob); ctx.lineTo(16.5, 21.5 + bob);
  ctx.stroke();
  // Faceted diamond eye casing
  poly(ctx, [[12, 3.2 + bob], [20.6, 10.6 + bob], [12, 18.0 + bob], [3.4, 10.6 + bob]], "#eef4fa", "#080910", 1.35);
  const px = frameIdx === 1 ? 1.2 : -0.8;
  poly(ctx, [[12 + px, 6.6 + bob], [16.0 + px, 10.6 + bob], [12 + px, 14.6 + bob], [8.0 + px, 10.6 + bob]], "#36e6ff", "#070910", 1.0);
  poly(ctx, [[12 + px, 8.4 + bob], [13.6 + px, 10.6 + bob], [12 + px, 12.8 + bob], [10.4 + px, 10.6 + bob]], "#070910");
  ctx.fillStyle = "#ff3b58";
  ctx.fillRect(11.4 + px, 9.8 + bob, 1.4, 1.4);
  return c;
}

export function buildHDHound(frameIdx = 0) {
  const { c, ctx } = makeInk(26, 22);
  const st = frameIdx === 1 ? 1.2 : -0.8;
  inkShadow(ctx, 13, 19.4, 8.8, 1.9);
  poly(ctx, [
    [3.0, 9.2], [15.0, 8.2], [19.4, 4.8], [23.8, 7.6], [20.4, 11.6],
    [19.6, 18.4 + st], [17.4, 18.4 + st], [16.8, 13.8], [10.0, 13.8],
    [9.2, 18.4 - st], [6.8, 18.4 - st], [5.8, 12.4],
  ], "#1c1820", "#ff3b52", 1.15);
  poly(ctx, [[16.2, 8.6], [22.4, 7.8], [19.6, 11.2], [16.2, 12.8]], "#08070c");
  poly(ctx, [[18.8, 6.8], [21.0, 7.6], [19.2, 8.4]], "#fff0e0");
  return c;
}

export function buildHDDuller(frameIdx = 0) {
  const { c, ctx } = makeInk(24, 32);
  const bob = frameIdx === 1 ? -0.8 : 0;
  inkShadow(ctx, 12, 29.4, 6.8, 1.8);
  poly(ctx, [
    [12, 2.2 + bob], [16.4, 5.2 + bob], [15.4, 10.8 + bob], [19.6, 14.4 + bob],
    [18.2, 24.4 + bob], [15.2, 29.0], [13.2, 29.0], [12.4, 21.8 + bob],
    [11.6, 21.8 + bob], [10.8, 29.0], [8.8, 29.0], [5.8, 24.4 + bob],
    [4.4, 14.4 + bob], [8.6, 10.8 + bob], [7.6, 5.2 + bob],
  ], "#545d72", "#07080e", 1.25);
  poly(ctx, [[12.4, 2.8 + bob], [16.0, 5.4 + bob], [19.0, 14.6 + bob], [17.4, 24.0 + bob], [12.4, 21.2 + bob]], "#141722");
  ctx.fillStyle = "#8cf8ff";
  ctx.fillRect(9.4, 6.6 + bob, 1.8, 1.5);
  ctx.fillRect(13.0, 6.6 + bob, 1.8, 1.5);
  return c;
}

export function buildHDFaceling(frameIdx = 0) {
  const { c, ctx } = makeInk(24, 32);
  const bob = frameIdx === 1 ? -0.8 : 0;
  inkShadow(ctx, 12, 29.4, 6.6, 1.8);
  // Sharp angular 1994 suit & uncanny blank mannequin head
  poly(ctx, [
    [7.2, 11.4 + bob], [16.8, 11.4 + bob], [18.8, 22.8 + bob], [15.4, 29.0],
    [13.0, 29.0], [12.0, 22.0 + bob], [11.0, 29.0], [8.6, 29.0], [5.2, 22.8 + bob],
  ], "#283248", "#07080e", 1.25);
  poly(ctx, [[12.4, 11.8 + bob], [16.4, 11.8 + bob], [18.2, 22.4 + bob], [12.4, 21.8 + bob]], "#0b0e18");
  poly(ctx, [[10.8, 11.6 + bob], [13.2, 11.6 + bob], [12.6, 17.8 + bob], [11.4, 17.8 + bob]], "#e8384a");
  // Uncanny blank faceted head (zero features!)
  poly(ctx, [[12, 2.6 + bob], [15.8, 5.6 + bob], [14.8, 11.2 + bob], [9.2, 11.2 + bob], [8.2, 5.6 + bob]], "#e0c8ae", "#07080e", 1.2);
  poly(ctx, [[12.4, 3.2 + bob], [15.4, 5.8 + bob], [14.4, 10.8 + bob], [12.4, 10.8 + bob]], "#a88d72");
  return c;
}

export function buildHDWretch(frameIdx = 0) {
  const { c, ctx } = makeInk(24, 26);
  const bob = frameIdx === 1 ? -1.0 : 0;
  inkShadow(ctx, 12, 23.4, 7.6, 1.9);
  poly(ctx, [
    [12, 3.2 + bob], [18.0, 7.6 + bob], [21.2, 16.4 + bob], [17.4, 23.0],
    [14.6, 23.0], [12, 17.2 + bob], [9.4, 23.0], [6.6, 23.0], [2.8, 16.4 + bob], [6.0, 7.6 + bob],
  ], "#7c2832", "#07050a", 1.25);
  poly(ctx, [[12.4, 4.0 + bob], [17.4, 8.0 + bob], [20.4, 16.2 + bob], [12.4, 16.6 + bob]], "#1f090e");
  poly(ctx, [[8.2, 8.8 + bob], [11.0, 10.2 + bob], [8.6, 11.0 + bob]], "#ffe866");
  poly(ctx, [[15.8, 8.8 + bob], [13.0, 10.2 + bob], [15.4, 11.0 + bob]], "#ffe866");
  return c;
}

// =========================================================================
// 4. TOWERING APEX BIG BADS — HADES × DARKEST DUNGEON INK NIGHTMARES!
// =========================================================================
export function buildHDApexBacteria(frameIdx = 0) {
  const { c, ctx } = makeInk(42, 54);
  const sway = frameIdx === 1 ? 1.4 : frameIdx === 2 ? -1.4 : 0;
  inkShadow(ctx, 21, 50.5, 14.5, 3.4, "rgba(4, 2, 8, 0.85)");
  // Jagged spindly Bacteria Titan with blazing crimson rim-stroke!
  poly(ctx, [
    [21 + sway, 3.5], [27 + sway, 9.5], [24.5 + sway, 16.5],
    [37.5 + sway, 22.0], [34.0 + sway, 39.0], [28.0 + sway, 24.5],
    [26.5, 33.0], [31.0, 50.0], [27.0, 50.0], [21.0, 36.0],
    [15.0, 50.0], [11.0, 50.0], [15.5, 33.0], [14.0 + sway, 24.5],
    [8.0 + sway, 39.0], [4.5 + sway, 22.0], [17.5 + sway, 16.5], [15 + sway, 9.5],
  ], "#07060d", "#ff2e4c", 1.5);
  // Electric cyan internal wire-fracture ribs
  ctx.strokeStyle = "#42e8ff"; ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(21 + sway, 12); ctx.lineTo(21, 34);
  ctx.moveTo(16 + sway, 20); ctx.lineTo(26 + sway, 20);
  ctx.stroke();
  // Blazing razor eye slashes
  poly(ctx, [[17.0 + sway, 9.5], [20.4 + sway, 11.4], [17.6 + sway, 12.2]], "#fff0f4");
  poly(ctx, [[25.0 + sway, 9.5], [21.6 + sway, 11.4], [24.4 + sway, 12.2]], "#fff0f4");
  return c;
}

export function buildHDApexVoidWarden(frameIdx = 0) {
  const { c, ctx } = makeInk(44, 56);
  const bob = frameIdx === 1 ? -1.6 : 0;
  inkShadow(ctx, 22, 52, 16, 3.5, "rgba(42, 18, 92, 0.72)");
  // Angular jagged Void Crown
  poly(ctx, [[12, 11 + bob], [14, 3 + bob], [18, 9 + bob], [22, 2 + bob], [26, 9 + bob], [30, 3 + bob], [32, 11 + bob]], "#ffd24c", "#07060d", 1.2);
  // Towering cloaked monolith
  poly(ctx, [
    [22, 9 + bob], [32, 15 + bob], [38, 34 + bob], [34, 51], [27, 44],
    [22, 52], [17, 44], [10, 51], [6, 34 + bob], [12, 15 + bob],
  ], "#1c1434", "#4cf2ff", 1.45);
  poly(ctx, [[22.4, 10 + bob], [31.5, 15.5 + bob], [36.8, 34 + bob], [33.0, 49.5], [22.4, 43.0]], "#080610");
  // Blazing cyclops CRT-lens sigil
  poly(ctx, [[22, 14.5 + bob], [28.5, 19.5 + bob], [22, 24.5 + bob], [15.5, 19.5 + bob]], "#4cf2ff", "#07060d", 1.1);
  poly(ctx, [[22, 17.0 + bob], [24.6, 19.5 + bob], [22, 22.0 + bob], [19.4, 19.5 + bob]], "#ffffff");
  return c;
}

export function buildHDApexMimic(frameIdx = 0) {
  const { c, ctx } = makeInk(42, 52);
  const j = frameIdx === 1 ? 1.2 : -0.6;
  inkShadow(ctx, 21, 48.5, 14, 3.2);
  poly(ctx, [
    [21 + j, 4], [31 + j, 10], [29 + j, 22], [36, 32], [31, 48],
    [25, 48], [21, 35], [17, 48], [11, 48], [6, 32], [13 + j, 22], [11 + j, 10],
  ], "#221828", "#ff3b58", 1.45);
  // Unhinged jagged white tooth grin
  poly(ctx, [[14 + j, 15], [28 + j, 15], [26 + j, 22], [16 + j, 22]], "#060408");
  poly(ctx, [[15 + j, 15.5], [17.5 + j, 19], [20 + j, 15.5], [22.5 + j, 19], [25 + j, 15.5], [27 + j, 19]], "#f5efe0");
  poly(ctx, [[15.5 + j, 10], [19.2 + j, 12], [16.0 + j, 12.6]], "#48f0ff");
  poly(ctx, [[26.5 + j, 10], [22.8 + j, 12], [26.0 + j, 12.6]], "#48f0ff");
  return c;
}

export function buildHDApexPartyhost(frameIdx = 0) {
  const { c, ctx } = makeInk(42, 54);
  const bob = frameIdx === 1 ? -1.4 : 0;
  inkShadow(ctx, 21, 50.5, 13.5, 3.0);
  // Sharp angular suit + eerie hexagonal smiley mask
  poly(ctx, [[12, 22 + bob], [30, 22 + bob], [35, 36 + bob], [30, 50], [24, 50], [21, 37], [18, 50], [12, 50], [7, 36 + bob]], "#2b2048", "#07060d", 1.4);
  poly(ctx, [[21.4, 22.4 + bob], [29.6, 22.4 + bob], [34.2, 36 + bob], [21.4, 36.4]], "#0c0818");
  poly(ctx, [[18, 22.5 + bob], [24, 22.5 + bob], [21, 27.5 + bob]], "#ff4268");
  poly(ctx, [[21, 4 + bob], [30, 9.5 + bob], [28, 21 + bob], [14, 21 + bob], [12, 9.5 + bob]], "#f2c43c", "#07060d", 1.4);
  poly(ctx, [[21.4, 4.6 + bob], [29.4, 9.8 + bob], [27.4, 20.6 + bob], [21.4, 20.6 + bob]], "#b58214");
  ctx.fillStyle = "#08060e";
  ctx.fillRect(16.2, 10.6 + bob, 2.4, 2.4);
  ctx.fillRect(23.4, 10.6 + bob, 2.4, 2.4);
  ctx.strokeStyle = "#08060e"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(15.6, 15.8 + bob); ctx.lineTo(21, 18.4 + bob); ctx.lineTo(26.4, 15.8 + bob); ctx.stroke();
  return c;
}

// =========================================================================
// 5. HARDWARE PROPS & PICKUPS — SHARP ANGULAR INK + GRAY STATIC CRT!
// =========================================================================
export function buildHDExitTV(frameIdx = 0, litLevel = 0) {
  const { c, ctx } = makeInk(44, 44);
  inkShadow(ctx, 22, 39.5, 18, 3.6);
  // Sharp angular rabbit-ear antennas
  ctx.strokeStyle = "#9db4ce"; ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(19, 10); ctx.lineTo(10, 2);
  ctx.moveTo(25, 10); ctx.lineTo(35, 2);
  ctx.stroke();
  // Heavy angular 1994 CRT casing
  poly(ctx, [[4, 10], [40, 10], [40, 35], [4, 35]], "#222936", "#06070c", 1.5);
  poly(ctx, [[31, 11], [39, 11], [39, 34], [31, 34]], "#0c1018");
  // Authentic gray-white static snow glass screen!
  ctx.fillStyle = "#161a20";
  ctx.fillRect(7, 13, 23, 18);
  for (let sy = 14; sy < 30; sy += 2) {
    for (let sx = 8; sx < 29; sx += 2) {
      const h = ((sx * 37 + sy * 73 + frameIdx * 131) >>> 0) % 10;
      ctx.fillStyle = h > 6 ? (litLevel >= 2 ? "#edf4f8" : "#c6cdd4") : h > 3 ? "#7a8590" : "#343b42";
      ctx.fillRect(sx, sy, 2, 1.8);
    }
  }
  // VCR base slot + tiny red REC indicator
  poly(ctx, [[7, 35], [37, 35], [37, 40], [7, 40]], "#141822", "#06070c", 1.2);
  ctx.fillStyle = litLevel >= 1 ? "#ff3b52" : "#662028";
  ctx.fillRect(33.5, 14.5, 3, 2.5);
  return c;
}

export function buildHDTape(frameIdx = 0) {
  const { c, ctx } = makeInk(22, 18);
  const bob = frameIdx === 1 ? -0.9 : 0;
  inkShadow(ctx, 11, 15.6, 7.6, 1.7);
  poly(ctx, [[2.5, 3.5 + bob], [19.5, 3.5 + bob], [19.5, 13.5 + bob], [2.5, 13.5 + bob]], "#181e2c", "#06070c", 1.25);
  ctx.fillStyle = "#f04632";
  ctx.fillRect(3.2, 4.2 + bob, 15.6, 2.6);
  ctx.fillStyle = "#f2eee2";
  ctx.fillRect(4.5, 7.6 + bob, 13.0, 4.4);
  ctx.fillStyle = "#3ce8ff";
  ctx.fillRect(6.2, 8.6 + bob, 3.0, 2.4);
  ctx.fillRect(12.8, 8.6 + bob, 3.0, 2.4);
  return c;
}

export function buildHDAlmondWater(frameIdx = 0) {
  const { c, ctx } = makeInk(18, 22);
  const bob = frameIdx === 1 ? -0.9 : 0;
  inkShadow(ctx, 9, 19.6, 5.4, 1.5);
  poly(ctx, [[7, 2.5 + bob], [11, 2.5 + bob], [11, 5.5 + bob], [13.8, 8.2 + bob], [13.8, 18.2 + bob], [4.2, 18.2 + bob], [4.2, 8.2 + bob], [7, 5.5 + bob]], "#3adbf0", "#06070c", 1.25);
  poly(ctx, [[9.5, 6.0 + bob], [13.2, 8.6 + bob], [13.2, 17.6 + bob], [9.5, 17.6 + bob]], "#146680");
  ctx.fillStyle = "#f2c242";
  ctx.fillRect(4.8, 10.2 + bob, 8.4, 4.2);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(5.6, 8.4 + bob, 1.6, 8.2);
  return c;
}

export function buildHDBattery(frameIdx = 0) {
  const { c, ctx } = makeInk(18, 20);
  const bob = frameIdx === 1 ? -0.9 : 0;
  inkShadow(ctx, 9, 17.8, 5.4, 1.5);
  poly(ctx, [[7.2, 2.6 + bob], [10.8, 2.6 + bob], [10.8, 4.6 + bob], [13.5, 4.6 + bob], [13.5, 16.4 + bob], [4.5, 16.4 + bob], [4.5, 4.6 + bob], [7.2, 4.6 + bob]], "#f2be32", "#06070c", 1.25);
  poly(ctx, [[9.4, 5.0 + bob], [13.0, 5.0 + bob], [13.0, 16.0 + bob], [9.4, 16.0 + bob]], "#121622");
  ctx.fillStyle = "#5aff94";
  ctx.fillRect(6.2, 8.2 + bob, 5.6, 5.2);
  return c;
}

export function buildHDHeartUp(frameIdx = 0) {
  const { c, ctx } = makeInk(18, 18);
  const bob = frameIdx === 1 ? -0.9 : 0;
  inkShadow(ctx, 9, 15.8, 5.4, 1.4);
  poly(ctx, [[9, 14.8 + bob], [3.0, 8.6 + bob], [5.2, 4.2 + bob], [9, 6.8 + bob], [12.8, 4.2 + bob], [15.0, 8.6 + bob]], "#f03652", "#06070c", 1.2);
  poly(ctx, [[9.2, 7.0 + bob], [12.6, 4.8 + bob], [14.4, 8.5 + bob], [9.2, 14.0 + bob]], "#98162c");
  return c;
}

export function buildHDDogTreat(frameIdx = 0) {
  const { c, ctx } = makeInk(20, 16);
  const bob = frameIdx === 1 ? -0.8 : 0;
  inkShadow(ctx, 10, 13.6, 6.5, 1.4);
  poly(ctx, [[3.2, 5.0 + bob], [6.5, 6.2 + bob], [13.5, 6.2 + bob], [16.8, 5.0 + bob], [17.8, 8.2 + bob], [16.8, 11.2 + bob], [13.5, 9.8 + bob], [6.5, 9.8 + bob], [3.2, 11.2 + bob], [2.2, 8.2 + bob]], "#e8b464", "#06070c", 1.15);
  return c;
}

export function buildHDTerminal(frameIdx = 0) {
  const { c, ctx } = makeInk(30, 34);
  inkShadow(ctx, 15, 30.6, 11.5, 2.4);
  poly(ctx, [[4, 4], [26, 4], [26, 23], [4, 23]], "#2a3548", "#06070c", 1.4);
  poly(ctx, [[19, 5], [25, 5], [25, 22], [19, 22]], "#0d121c");
  ctx.fillStyle = "#0b161b";
  ctx.fillRect(6.5, 6.8, 17, 13);
  ctx.fillStyle = frameIdx === 1 ? "#68ffba" : "#44f0ff";
  ctx.fillRect(8.2, 9.2, 11.5, 2.0);
  ctx.fillRect(8.2, 13.2, 8.0, 2.0);
  // Angled keyboard deck
  poly(ctx, [[2.5, 23], [27.5, 23], [29, 29], [1, 29]], "#3a4860", "#06070c", 1.3);
  ctx.fillStyle = "#0d121c";
  ctx.fillRect(5, 25, 20, 2.4);
  return c;
}
