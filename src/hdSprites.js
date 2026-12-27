// BACKROOMED — ORGANIC GRAPHIC-NOVEL INK & CEL-SHADED SPRITE BAKERY
// High-craft 3x supersampled sprites: organic hooded parka explorer (zero robot boxiness!),
// genuinely eerie Backrooms monsters & Wire-Stalker Howler villain, authentic 1994 CRT TVs
// with glitching SMPTE color bars, curly chocolate-and-white Ruffles, and unmistakable 3D furniture!

function makeInk(logicalW, logicalH) {
  const S = 3;
  const c = document.createElement("canvas");
  c.width = logicalW * S;
  c.height = logicalH * S;
  c.logicalW = logicalW;
  c.logicalH = logicalH;
  const ctx = c.getContext("2d");
  ctx.scale(S, S);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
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

function inkShadow(ctx, cx, cy, rx, ry, col = "rgba(5, 4, 12, 0.65)") {
  ctx.save();
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// =========================================================================
// 1. HERO: ORGANIC HUMAN EXPLORER IN DRAPED YELLOW RAIN PARKA / HAZMAT SUIT (26x30)
//    Soft curved hood, draped coat hem, fabric creases, human proportions — NOT a robot!
// =========================================================================
export function buildHDPlayer(frameIdx = 0, dir = "down") {
  const { c, ctx } = makeInk(26, 30);
  const bob = frameIdx === 1 ? -0.8 : frameIdx === 2 ? 0.35 : 0;
  const stride = frameIdx === 1 ? -1.4 : frameIdx === 2 ? 1.4 : 0;

  inkShadow(ctx, 13, 27.6, 6.8, 2.1);

  // Organic dark cargo pants + laced rain boots
  const drawBoot = (bx, by) => {
    ctx.fillStyle = "#1b2030";
    ctx.strokeStyle = "#080910";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(bx, by, 3.6, 4.9, 1.3);
    ctx.fill();
    ctx.stroke();
    // Sole & warm clay cuff
    ctx.fillStyle = "#36445e";
    ctx.fillRect(bx + 0.5, by + 0.5, 1.4, 3.2);
    ctx.fillStyle = "#c83846";
    ctx.fillRect(bx + 0.3, by + 3.6, 3.0, 1.0);
  };
  drawBoot(8.4, 22.6 + stride * 0.55);
  drawBoot(14.0, 22.6 - stride * 0.55);

  // Canvas daypack on back (soft rounded straps)
  if (dir === "up" || dir === "left" || dir === "right") {
    const px = dir === "up" ? 8.8 : dir === "left" ? 15.2 : 5.8;
    const pw = dir === "up" ? 8.4 : 5.0;
    ctx.fillStyle = "#2b394e";
    ctx.strokeStyle = "#080910";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(px, 12.2 + bob, pw, 8.6, 2.2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#182130";
    ctx.fillRect(px + pw * 0.52, 13.0 + bob, pw * 0.4, 7.0);
    ctx.fillStyle = "#d99e32";
    ctx.fillRect(px + 1.1, 14.0 + bob, pw - 2.2, 1.5);
  }

  // Soft organic draped yellow rain parka / hazmat jacket (curved shoulders & flowing hem!)
  ctx.beginPath();
  ctx.moveTo(8.0, 13.2 + bob);
  ctx.quadraticCurveTo(13.0, 11.4 + bob, 18.0, 13.2 + bob);
  ctx.quadraticCurveTo(19.6, 17.8 + bob, 19.2, 23.0 + bob);
  ctx.quadraticCurveTo(13.0, 24.4 + bob, 6.8, 23.0 + bob);
  ctx.quadraticCurveTo(6.4, 17.8 + bob, 8.0, 13.2 + bob);
  ctx.closePath();
  const coatG = ctx.createLinearGradient(7, 12 + bob, 19, 23 + bob);
  coatG.addColorStop(0, "#f6c644");
  coatG.addColorStop(0.55, "#e09f24");
  coatG.addColorStop(1, "#8d5814");
  ctx.fillStyle = coatG;
  ctx.fill();
  ctx.strokeStyle = "#080910";
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Organic drapery shadow & center zipper storm-flap
  ctx.fillStyle = "rgba(18, 12, 16, 0.36)";
  ctx.beginPath();
  ctx.moveTo(14.0, 12.8 + bob);
  ctx.quadraticCurveTo(18.5, 14.0 + bob, 18.7, 22.6 + bob);
  ctx.quadraticCurveTo(16.0, 23.4 + bob, 13.8, 23.2 + bob);
  ctx.closePath();
  ctx.fill();

  if (dir !== "up") {
    // Center rain-coat storm flap & pocket details
    ctx.strokeStyle = "#2b1c10";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(13.0, 12.8 + bob);
    ctx.lineTo(13.0, 23.2 + bob);
    ctx.stroke();
    // Pockets
    ctx.fillStyle = "rgba(45, 28, 14, 0.35)";
    ctx.fillRect(8.4, 18.6 + bob, 3.2, 2.2);
    ctx.fillRect(14.4, 18.6 + bob, 3.2, 2.2);
    // Warm cream hood drawstrings!
    ctx.strokeStyle = "#fff1c2";
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(11.4, 12.5 + bob); ctx.lineTo(10.8, 16.0 + bob);
    ctx.moveTo(14.6, 12.5 + bob); ctx.lineTo(15.2, 15.8 + bob);
    ctx.stroke();
  }

  // Organic sleeves + gloved hands swinging naturally
  const armSwing = stride * 0.7;
  ctx.fillStyle = "#e5a62a";
  ctx.strokeStyle = "#080910";
  ctx.lineWidth = 1.05;
  // Left sleeve
  ctx.beginPath();
  ctx.roundRect(5.2, 13.8 + bob - armSwing * 0.35, 3.4, 6.8, 1.6);
  ctx.fill(); ctx.stroke();
  // Right sleeve
  ctx.beginPath();
  ctx.roundRect(17.4, 13.8 + bob + armSwing * 0.35, 3.4, 6.8, 1.6);
  ctx.fill(); ctx.stroke();
  // Dark rubber gloves
  ctx.fillStyle = "#252b3b";
  ctx.beginPath(); ctx.arc(6.9, 20.6 + bob - armSwing * 0.35, 1.65, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(19.1, 20.6 + bob + armSwing * 0.35, 1.65, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Held hand-crank flashlight
  if (dir === "right" || dir === "down") {
    ctx.fillStyle = "#3a465c";
    ctx.strokeStyle = "#080910";
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.roundRect(18.6, 18.8 + bob + armSwing * 0.3, 4.4, 2.2, 0.8);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff6b0";
    ctx.fillRect(22.2, 19.1 + bob + armSwing * 0.3, 1.2, 1.6);
  } else if (dir === "left") {
    ctx.fillStyle = "#3a465c";
    ctx.strokeStyle = "#080910";
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.roundRect(3.0, 18.8 + bob - armSwing * 0.3, 4.4, 2.2, 0.8);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff6b0";
    ctx.fillRect(2.6, 19.1 + bob - armSwing * 0.3, 1.2, 1.6);
  }

  // Soft curved rain-parka HOOD (rounded organic dome + tucked collar — unmistakably human!)
  ctx.beginPath();
  ctx.moveTo(7.4, 12.6 + bob);
  ctx.bezierCurveTo(6.6, 6.6 + bob, 9.2, 2.6 + bob, 13.0, 2.6 + bob);
  ctx.bezierCurveTo(16.8, 2.6 + bob, 19.4, 6.6 + bob, 18.6, 12.6 + bob);
  ctx.quadraticCurveTo(13.0, 13.8 + bob, 7.4, 12.6 + bob);
  ctx.closePath();
  const hoodG = ctx.createRadialGradient(10.6, 5.4 + bob, 1.2, 13.0, 8.2 + bob, 7.6);
  hoodG.addColorStop(0, "#ffe066");
  hoodG.addColorStop(0.55, "#e8a828");
  hoodG.addColorStop(1, "#9a6016");
  ctx.fillStyle = hoodG;
  ctx.fill();
  ctx.strokeStyle = "#080910";
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Hood brim inner shadow + human face & soft round respirator goggles (NOT robot rectangle!)
  if (dir === "down") {
    ctx.fillStyle = "#16141e";
    ctx.beginPath();
    ctx.ellipse(13.0, 8.7 + bob, 4.3, 3.7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Warm skin cheek/chin peeking under curved goggles & hood shadow
    ctx.fillStyle = "#e0b694";
    ctx.beginPath();
    ctx.ellipse(13.0, 10.2 + bob, 3.0, 1.9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Messy dark hair bangs inside hood
    ctx.fillStyle = "#291f28";
    ctx.beginPath();
    ctx.arc(11.3, 6.5 + bob, 2.0, 0, Math.PI * 2);
    ctx.arc(14.1, 6.4 + bob, 2.1, 0, Math.PI * 2);
    ctx.fill();
    // Twin round retro survival goggles with soft cyan reflection!
    ctx.fillStyle = "#1b2434";
    ctx.beginPath();
    ctx.arc(11.2, 8.7 + bob, 1.85, 0, Math.PI * 2);
    ctx.arc(14.8, 8.7 + bob, 1.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#66ecff";
    ctx.beginPath();
    ctx.arc(11.2, 8.7 + bob, 1.25, 0, Math.PI * 2);
    ctx.arc(14.8, 8.7 + bob, 1.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(10.6, 8.0 + bob, 0.8, 0.7);
    ctx.fillRect(14.2, 8.0 + bob, 0.8, 0.7);
  } else if (dir === "left") {
    ctx.fillStyle = "#16141e";
    ctx.beginPath(); ctx.ellipse(9.6, 8.7 + bob, 2.4, 3.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e0b694";
    ctx.beginPath(); ctx.ellipse(9.2, 10.2 + bob, 1.8, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#66ecff";
    ctx.beginPath(); ctx.arc(9.0, 8.5 + bob, 1.35, 0, Math.PI * 2); ctx.fill();
  } else if (dir === "right") {
    ctx.fillStyle = "#16141e";
    ctx.beginPath(); ctx.ellipse(16.4, 8.7 + bob, 2.4, 3.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e0b694";
    ctx.beginPath(); ctx.ellipse(16.8, 10.2 + bob, 1.8, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#66ecff";
    ctx.beginPath(); ctx.arc(17.0, 8.5 + bob, 1.35, 0, Math.PI * 2); ctx.fill();
  } else {
    // Back of hood seam curve
    ctx.strokeStyle = "rgba(85, 48, 10, 0.55)";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(13.0, 3.2 + bob);
    ctx.quadraticCurveTo(13.5, 7.6 + bob, 13.0, 12.2 + bob);
    ctx.stroke();
  }

  return c;
}

// Swimming version of the hooded parka explorer (arms sweeping breaststroke + splashing ripples!)
export function buildHDPlayerSwim(frameIdx = 0, dir = "down") {
  const { c, ctx } = makeInk(28, 26);
  const stroke = frameIdx === 1 ? 1.0 : frameIdx === 2 ? -0.8 : 0.1;
  const bob = Math.sin(frameIdx * 2.1) * 0.9;

  // Translucent water foam ring around chest
  ctx.strokeStyle = "rgba(186, 250, 255, 0.85)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(14, 17.5 + bob * 0.4, 11.2 + stroke * 1.4, 4.4, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Sweeping swimming arms reaching & pulling water!
  const armSpread = 6.8 + stroke * 2.4;
  const armY = 14.8 + bob - stroke * 1.6;
  ctx.fillStyle = "#e5a62a";
  ctx.strokeStyle = "#080910";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(14 - armSpread, armY, 3.6, 1.9, -0.35 + stroke * 0.3, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(14 + armSpread, armY, 3.6, 1.9, 0.35 - stroke * 0.3, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  // Splashing white foam beads at hands
  ctx.fillStyle = "#e8fdff";
  ctx.beginPath();
  ctx.arc(14 - armSpread - 2.2, armY + 0.8, 1.5, 0, Math.PI * 2);
  ctx.arc(14 + armSpread + 2.2, armY + 0.8, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Upper yellow parka shoulders bobbing above waterline
  ctx.fillStyle = "#e8a828";
  ctx.strokeStyle = "#080910";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(14, 15.2 + bob, 6.2, 3.6, 0, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Rounded hooded head bobbing above water
  ctx.beginPath();
  ctx.moveTo(8.4, 13.8 + bob);
  ctx.bezierCurveTo(7.6, 8.2 + bob, 10.2, 4.2 + bob, 14.0, 4.2 + bob);
  ctx.bezierCurveTo(17.8, 4.2 + bob, 20.4, 8.2 + bob, 19.6, 13.8 + bob);
  ctx.closePath();
  ctx.fillStyle = "#f2b832";
  ctx.fill(); ctx.stroke();

  if (dir !== "up") {
    const ox = dir === "left" ? -2.2 : dir === "right" ? 2.2 : 0;
    ctx.fillStyle = "#16141e";
    ctx.beginPath(); ctx.ellipse(14 + ox, 10.0 + bob, 3.8, 3.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#66ecff";
    ctx.beginPath();
    ctx.arc(12.4 + ox, 9.8 + bob, 1.25, 0, Math.PI * 2);
    ctx.arc(15.6 + ox, 9.8 + bob, 1.25, 0, Math.PI * 2);
    ctx.fill();
  }

  // Water shimmer arc across collarbone
  ctx.strokeStyle = "rgba(216, 254, 255, 0.9)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(6, 16.5 + bob * 0.4);
  ctx.quadraticCurveTo(14, 18.8 + bob * 0.4, 22, 16.5 + bob * 0.4);
  ctx.stroke();

  return c;
}

// =========================================================================
// 2. RUFFLES — CURLY CHOCOLATE-AND-WHITE PARTI POODLE WITH RED STAR TAG (26x22)
// =========================================================================
export function buildHDPoodle(frameIdx = 0, mode = "right") {
  const { c, ctx } = makeInk(26, 22);
  const bob = frameIdx === 1 ? -0.9 : 0;
  const step = frameIdx === 1 ? -1.1 : frameIdx === 2 ? 1.1 : 0;
  const flip = mode === "left" || mode === "lightLeft";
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

  // Curly fluffy white poodle legs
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
  poly(ctx, [[15.6, 5.8 + bob], [18.4, 5.4 + bob], [18.6, 10.2 + bob], [15.8, 9.6 + bob]], "#583c2b");
  poly(ctx, [[20.2, 6.8 + bob], [24.2, 7.2 + bob], [24.0, 9.8 + bob], [19.8, 9.8 + bob]], "#f7f4ed", "#08070f", 1.0);
  ctx.fillStyle = "#08070e";
  ctx.fillRect(19.6, 6.0 + bob, 1.6, 1.6);
  ctx.fillRect(23.2, 7.6 + bob, 1.3, 1.3);
  if (mode === "lightRight" || mode === "lightLeft") {
    ctx.fillStyle = "#ffe866";
    ctx.beginPath(); ctx.arc(24.5, 8.8 + bob, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  return c;
}

export function buildHDPoodleRunt(frameIdx = 0) {
  const { c, ctx } = makeInk(20, 18);
  const bob = frameIdx === 1 ? -0.7 : 0;
  inkShadow(ctx, 10, 15.6, 5.8, 1.5);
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
// 3. SCARY SMALL MONSTERS — UNCANNY ANALOG-HORROR BACKROOMS ENTITIES!
// =========================================================================
export function buildHDSmudge(frameIdx = 0, awake = false) {
  const { c, ctx } = makeInk(26, 26);
  const writhe = frameIdx === 1 ? 1.2 : frameIdx === 2 ? -1.0 : 0;
  inkShadow(ctx, 13, 23.0, 9.2, 2.5, "rgba(2, 1, 6, 0.88)");

  // Oozing pitch-black tar tendrils reaching outward
  ctx.strokeStyle = "#06050b";
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(8, 16); ctx.quadraticCurveTo(3, 18 + writhe, 2, 22);
  ctx.moveTo(18, 16); ctx.quadraticCurveTo(23, 18 - writhe, 24, 22);
  ctx.moveTo(10, 12); ctx.quadraticCurveTo(4, 9 - writhe, 3, 14);
  ctx.moveTo(16, 12); ctx.quadraticCurveTo(22, 9 + writhe, 23, 14);
  ctx.stroke();

  // Dripping void-tar body with eerie red/amber rim
  ctx.fillStyle = "#07060d";
  ctx.strokeStyle = awake ? "#ff2644" : "#b84438";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(13, 3.2 + writhe * 0.4);
  ctx.bezierCurveTo(20, 4.5, 22, 14, 19.5, 21.5);
  ctx.quadraticCurveTo(16, 18.5, 13, 22.5);
  ctx.quadraticCurveTo(10, 18.5, 6.5, 21.5);
  ctx.bezierCurveTo(4, 14, 6, 4.5, 13, 3.2 + writhe * 0.4);
  ctx.fill(); ctx.stroke();

  // Wide bloodshot hollow eyes + unhinged jagged pale teeth grin!
  const eyeCol = awake ? "#ff3850" : "#ffd088";
  ctx.fillStyle = "#020105";
  ctx.beginPath(); ctx.ellipse(9.5, 10.5, 2.3, 2.7, -0.1, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(16.5, 10.5, 2.3, 2.7, 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = eyeCol;
  ctx.beginPath(); ctx.arc(9.6, 10.6, 1.0, 0, Math.PI * 2); ctx.arc(16.4, 10.6, 1.0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(9.2, 10.1, 0.7, 0.7); ctx.fillRect(16.0, 10.1, 0.7, 0.7);

  // Cracked toothy maw
  ctx.strokeStyle = awake ? "#f4e8dc" : "#9c8e82";
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(7.5, 15.2);
  ctx.lineTo(9.2, 17.0); ctx.lineTo(11.0, 15.4); ctx.lineTo(13.0, 17.6);
  ctx.lineTo(15.0, 15.4); ctx.lineTo(16.8, 17.0); ctx.lineTo(18.5, 15.2);
  ctx.stroke();
  return c;
}

export function buildHDSkitter(frameIdx = 0) {
  const { c, ctx } = makeInk(26, 22);
  const s = frameIdx === 1 ? 1.6 : frameIdx === 2 ? -1.4 : 0;
  inkShadow(ctx, 13, 19.2, 9.6, 2.0, "rgba(4, 2, 8, 0.82)");

  // 8 razor-jointed arachnid/centipede needle legs
  ctx.strokeStyle = "#0a0810";
  ctx.lineWidth = 1.45;
  for (let i = 0; i < 4; i++) {
    const oy = 7 + i * 2.4;
    const j = (i % 2 === 0 ? s : -s);
    ctx.beginPath();
    ctx.moveTo(9, oy); ctx.lineTo(4.2, oy - 3.2 + j); ctx.lineTo(1.8, oy + 4.8 + j * 0.5);
    ctx.moveTo(17, oy); ctx.lineTo(21.8, oy - 3.2 - j); ctx.lineTo(24.2, oy + 4.8 - j * 0.5);
    ctx.stroke();
  }
  // Pale rib-carapace segmented abdomen + chitinous dark head
  ctx.fillStyle = "#1b141c";
  ctx.strokeStyle = "#cc2e48";
  ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.ellipse(13, 11.2, 5.2, 6.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Ribbed bone stripes across back
  ctx.strokeStyle = "#b8a898";
  ctx.lineWidth = 0.9;
  for (let ry = 7.5; ry <= 14; ry += 2.2) {
    ctx.beginPath(); ctx.moveTo(9.4, ry); ctx.quadraticCurveTo(13, ry + 1.2, 16.6, ry); ctx.stroke();
  }
  // Clicking mandibles + 4 glowing red spider eyes!
  ctx.strokeStyle = "#e8d8c4";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(10.5, 16.2); ctx.lineTo(9.2, 19.4);
  ctx.moveTo(15.5, 16.2); ctx.lineTo(16.8, 19.4);
  ctx.stroke();
  ctx.fillStyle = "#ff2c48";
  ctx.fillRect(10.2, 13.8, 1.3, 1.3); ctx.fillRect(14.5, 13.8, 1.3, 1.3);
  ctx.fillStyle = "#ffe866";
  ctx.fillRect(11.8, 14.8, 1.0, 1.0); ctx.fillRect(13.2, 14.8, 1.0, 1.0);
  return c;
}

export function buildHDPhantom(frameIdx = 0) {
  const { c, ctx } = makeInk(26, 32);
  const bob = frameIdx === 1 ? -1.5 : frameIdx === 2 ? 0.9 : 0;
  inkShadow(ctx, 13, 29.0, 6.8, 1.8, "rgba(32, 180, 220, 0.28)");

  // Stretched tattered funeral-shroud wraith with reaching bony claws
  ctx.fillStyle = "#0e1522";
  ctx.strokeStyle = "#48dce8";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(13, 2.0 + bob);
  ctx.bezierCurveTo(18.5, 4.0 + bob, 20.5, 12.0 + bob, 21.2, 23.0 + bob);
  ctx.lineTo(17.4, 27.8 + bob); ctx.lineTo(15.2, 23.0 + bob);
  ctx.lineTo(13.0, 28.6 + bob); ctx.lineTo(10.8, 23.0 + bob);
  ctx.lineTo(8.6, 27.8 + bob); ctx.lineTo(4.8, 23.0 + bob);
  ctx.bezierCurveTo(5.5, 12.0 + bob, 7.5, 4.0 + bob, 13, 2.0 + bob);
  ctx.fill(); ctx.stroke();

  // Reaching skeletal claw hands
  ctx.strokeStyle = "#a8d8e6";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(6.5, 14 + bob); ctx.lineTo(2.4, 17 + bob); ctx.lineTo(1.2, 19.5 + bob);
  ctx.moveTo(19.5, 14 + bob); ctx.lineTo(23.6, 17 + bob); ctx.lineTo(24.8, 19.5 + bob);
  ctx.stroke();

  // Hollow screaming skull-mask face with weeping dark streaks
  ctx.fillStyle = "#c8d6de";
  ctx.beginPath(); ctx.ellipse(13, 8.6 + bob, 3.6, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#05060a";
  ctx.beginPath(); ctx.ellipse(11.5, 7.8 + bob, 1.1, 1.7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(14.5, 7.8 + bob, 1.1, 1.7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(13.0, 11.4 + bob, 1.4, 2.1, 0, 0, Math.PI * 2); ctx.fill();
  // Pinpoint glowing red pupils
  ctx.fillStyle = "#ff2b4a";
  ctx.fillRect(11.1, 7.5 + bob, 0.8, 0.8);
  ctx.fillRect(14.1, 7.5 + bob, 0.8, 0.8);
  return c;
}

// Iconic Backrooms SMILER (Entity 3): floating pitch-black dread cloud with glowing teeth & pinpoint eyes!
export function buildHDWatcher(frameIdx = 0) {
  const { c, ctx } = makeInk(26, 28);
  const bob = frameIdx === 1 ? -1.4 : frameIdx === 2 ? 0.8 : 0;
  inkShadow(ctx, 13, 25.0, 7.5, 1.9, "rgba(2, 2, 6, 0.85)");

  // Eerie pitch-dark smoke aura
  const g = ctx.createRadialGradient(13, 12 + bob, 3, 13, 12 + bob, 11.5);
  g.addColorStop(0, "rgba(4, 3, 9, 0.98)");
  g.addColorStop(0.75, "rgba(10, 6, 18, 0.82)");
  g.addColorStop(1, "rgba(10, 6, 18, 0)");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(13, 12 + bob, 11.5, 0, Math.PI * 2); ctx.fill();

  // Piercing glowing white eyes staring straight into your soul!
  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "#9cf4ff";
  ctx.shadowBlur = 4;
  ctx.beginPath();
  ctx.ellipse(9.0, 9.2 + bob, 1.8, 2.3, 0, 0, Math.PI * 2);
  ctx.ellipse(17.0, 9.2 + bob, 1.8, 2.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  // Tiny dark pupils
  ctx.fillStyle = "#080812";
  ctx.fillRect(8.7, 9.0 + bob, 0.8, 0.8);
  ctx.fillRect(16.7, 9.0 + bob, 0.8, 0.8);

  // Iconic razor-sharp glowing SMILER grin (curved row of needle teeth!)
  ctx.strokeStyle = "#f2fbff";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(13, 11.2 + bob, 6.2, 0.14 * Math.PI, 0.86 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  for (let i = -3; i <= 3; i++) {
    const a = Math.PI * 0.5 + i * 0.27;
    const tx = 13 + Math.cos(a) * 5.8;
    const ty = 11.2 + bob + Math.sin(a) * 5.8;
    ctx.beginPath();
    ctx.moveTo(tx - 0.9, ty - 0.6);
    ctx.lineTo(tx, ty + 2.4);
    ctx.lineTo(tx + 0.9, ty - 0.6);
    ctx.closePath();
    ctx.fill();
  }
  return c;
}

export function buildHDHound(frameIdx = 0) {
  const { c, ctx } = makeInk(28, 24);
  const st = frameIdx === 1 ? 1.5 : -1.0;
  inkShadow(ctx, 14, 21.0, 9.6, 2.1, "rgba(4, 2, 8, 0.82)");

  // Gaunt crouched Backrooms Hound with exposed ribs, matted dark mane, and dripping fangs!
  ctx.fillStyle = "#2b2126";
  ctx.strokeStyle = "#08060a";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(3.5, 11.5);
  ctx.quadraticCurveTo(10, 6.8, 17.5, 8.2);
  ctx.lineTo(23.8, 6.8);
  ctx.lineTo(25.2, 10.6);
  ctx.lineTo(19.6, 13.0);
  ctx.lineTo(19.2, 19.6 + st); ctx.lineTo(16.8, 19.6 + st); ctx.lineTo(16.0, 14.2);
  ctx.lineTo(9.8, 14.5);
  ctx.lineTo(8.8, 19.6 - st); ctx.lineTo(6.4, 19.6 - st); ctx.lineTo(5.6, 13.8);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Exposed gaunt rib ridges
  ctx.strokeStyle = "#6e545a";
  ctx.lineWidth = 0.9;
  for (let rx = 8; rx <= 14; rx += 2.4) {
    ctx.beginPath(); ctx.moveTo(rx, 9.2); ctx.lineTo(rx - 0.8, 13.4); ctx.stroke();
  }
  // Matted black hair hanging over feral face + glowing predatory red eye + white fangs!
  poly(ctx, [[15.5, 5.2], [20.5, 4.8], [21.8, 9.6], [16.0, 10.2]], "#0d090e");
  ctx.fillStyle = "#ff2b44";
  ctx.fillRect(19.4, 7.6, 2.0, 1.5);
  ctx.fillStyle = "#fff4ea";
  ctx.beginPath();
  ctx.moveTo(21.4, 10.2); ctx.lineTo(22.2, 12.6); ctx.lineTo(23.0, 10.2);
  ctx.moveTo(23.2, 10.0); ctx.lineTo(24.0, 12.2); ctx.lineTo(24.8, 10.0);
  ctx.fill();
  return c;
}

export function buildHDDuller(frameIdx = 0) {
  const { c, ctx } = makeInk(26, 34);
  const bob = frameIdx === 1 ? -0.9 : 0;
  const sway = frameIdx === 1 ? 1.0 : -0.8;
  inkShadow(ctx, 13, 31.0, 7.0, 1.9);

  // Unnaturally lanky pale-gray Duller with elongated dangling arms reaching past its knees!
  ctx.fillStyle = "#5c626e";
  ctx.strokeStyle = "#08090f";
  ctx.lineWidth = 1.25;
  // Elongated gaunt torso & legs
  poly(ctx, [
    [9.6, 11.2 + bob], [16.4, 11.2 + bob], [15.4, 21.8 + bob],
    [15.8, 30.8], [13.6, 30.8], [13.0, 22.8 + bob],
    [12.4, 22.8 + bob], [11.8, 30.8], [9.6, 30.8], [10.6, 21.8 + bob],
  ], "#5a606c", "#08090f", 1.2);
  // Creepy knee-length dangling twig arms
  ctx.strokeStyle = "#08090f"; ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(9.4, 12.2 + bob); ctx.quadraticCurveTo(5.6, 20, 6.2 + sway, 28.6);
  ctx.moveTo(16.6, 12.2 + bob); ctx.quadraticCurveTo(20.4, 20, 19.8 - sway, 28.6);
  ctx.stroke();
  ctx.strokeStyle = "#7e8694"; ctx.lineWidth = 1.3;
  ctx.stroke();

  // Tilted sunken-socket pale head
  ctx.save();
  ctx.translate(13, 6.8 + bob);
  ctx.rotate(sway * 0.08);
  ctx.fillStyle = "#7a8290";
  ctx.strokeStyle = "#08090f";
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(0, 0, 3.6, 4.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Hollow pitch-black eye hollows + gaping vertical jaw
  ctx.fillStyle = "#07080e";
  ctx.beginPath(); ctx.ellipse(-1.4, -0.6, 1.0, 1.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(1.4, -0.6, 1.0, 1.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 2.4, 1.1, 1.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  return c;
}

export function buildHDFaceling(frameIdx = 0) {
  const { c, ctx } = makeInk(24, 34);
  const bob = frameIdx === 1 ? -0.7 : 0;
  const tilt = frameIdx === 1 ? 0.12 : -0.10;
  inkShadow(ctx, 12, 31.0, 6.6, 1.8);

  // Tall uncanny 1994 rumpled office suit + crimson tie
  poly(ctx, [
    [7.2, 12.0 + bob], [16.8, 12.0 + bob], [18.4, 23.6 + bob], [15.4, 30.8],
    [13.0, 30.8], [12.0, 22.8 + bob], [11.0, 30.8], [8.6, 30.8], [5.6, 23.6 + bob],
  ], "#262f42", "#07080e", 1.25);
  poly(ctx, [[12.2, 12.2 + bob], [16.4, 12.2 + bob], [17.8, 23.2 + bob], [12.2, 22.4 + bob]], "#0d111a");
  poly(ctx, [[11.0, 12.2 + bob], [13.0, 12.2 + bob], [12.6, 18.8 + bob], [11.4, 18.8 + bob]], "#c82438");

  // Unsettlingly cocked smooth waxen BLANK head (eerie stretched skin shadow, ZERO eyes/mouth!)
  ctx.save();
  ctx.translate(12, 7.0 + bob);
  ctx.rotate(tilt);
  const fg = ctx.createRadialGradient(-1, -1.5, 0.5, 0, 0, 5.2);
  fg.addColorStop(0, "#ebd4bc");
  fg.addColorStop(0.7, "#c9aa8d");
  fg.addColorStop(1, "#82664e");
  ctx.fillStyle = fg;
  ctx.strokeStyle = "#07080e";
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(0, 0, 3.8, 5.0, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Faint creepy depressed skin dimples where eyes should be
  ctx.fillStyle = "rgba(80, 54, 38, 0.28)";
  ctx.beginPath(); ctx.ellipse(-1.3, -0.4, 1.0, 0.7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(1.3, -0.4, 1.0, 0.7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  return c;
}

export function buildHDWretch(frameIdx = 0) {
  const { c, ctx } = makeInk(26, 28);
  const twitch = frameIdx === 1 ? -1.2 : frameIdx === 2 ? 0.9 : 0;
  inkShadow(ctx, 13, 25.2, 8.0, 2.0);

  // Hunched emaciated crimson-scarred Insanity Wretch with long clawing fingers!
  ctx.fillStyle = "#5c1b24";
  ctx.strokeStyle = "#080408";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(13, 4.0 + twitch * 0.4);
  ctx.bezierCurveTo(19, 6, 22, 13, 19.5, 22);
  ctx.lineTo(15.2, 25.0); ctx.lineTo(13, 19.0); ctx.lineTo(10.8, 25.0); ctx.lineTo(6.5, 22);
  ctx.bezierCurveTo(4, 13, 7, 6, 13, 4.0 + twitch * 0.4);
  ctx.fill(); ctx.stroke();

  // Sharp slashing claws
  ctx.strokeStyle = "#d8b4a8";
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(6.2, 15); ctx.lineTo(2.0, 18.2 + twitch); ctx.lineTo(3.2, 21.0);
  ctx.moveTo(19.8, 15); ctx.lineTo(24.0, 18.2 - twitch); ctx.lineTo(22.8, 21.0);
  ctx.stroke();

  // Frantic pale glowing wide eyes + stitched crimson scar across jaw
  ctx.fillStyle = "#16060b";
  ctx.beginPath(); ctx.ellipse(13, 10.5, 4.4, 4.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffe87a";
  ctx.beginPath(); ctx.arc(10.8, 9.6, 1.35, 0, Math.PI * 2); ctx.arc(15.2, 9.6, 1.35, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#080306";
  ctx.fillRect(10.5, 9.3, 0.7, 0.7); ctx.fillRect(14.9, 9.3, 0.7, 0.7);
  ctx.strokeStyle = "#e8c4b8";
  ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.moveTo(9.5, 13.0); ctx.lineTo(16.5, 13.0); ctx.stroke();
  return c;
}

// =========================================================================
// 4. TERRIFYING TOWERING APEX BIG BADS — FIRST VILLAIN: THE WIRE HOWLER!
//    Twisted mass of coiled black utility wires, jagged rib-cage, snapping head & screeching jaw!
// =========================================================================
export function buildHDApexBacteria(frameIdx = 0) {
  const { c, ctx } = makeInk(48, 60);
  const sway = frameIdx === 1 ? 1.8 : frameIdx === 2 ? -1.8 : 0;
  const twitch = frameIdx === 1 ? -1.2 : frameIdx === 2 ? 1.0 : 0;

  inkShadow(ctx, 24, 56.2, 16.5, 3.8, "rgba(2, 1, 6, 0.92)");

  // Eerie crackling crimson-static dread aura behind silhouette
  const aura = ctx.createRadialGradient(24 + sway * 0.5, 24, 3, 24, 28, 24);
  aura.addColorStop(0, "rgba(255, 30, 56, 0.34)");
  aura.addColorStop(0.6, "rgba(18, 4, 14, 0.26)");
  aura.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 48, 60);

  // Coiled writhing tendrils & wire-cable limbs snapping out from shoulders & spine!
  ctx.strokeStyle = "#06050b";
  ctx.lineWidth = 2.6;
  const drawLimb = (x0, y0, cx1, cy1, x1, y1, w = 2.4) => {
    ctx.strokeStyle = "#050409"; ctx.lineWidth = w + 1.4;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx1, cy1, x1, y1); ctx.stroke();
    ctx.strokeStyle = "#1d1a26"; ctx.lineWidth = w * 0.65;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx1, cy1, x1, y1); ctx.stroke();
  };

  // Multi-jointed horrifyingly long hanging claw arms (dragging almost to the floor!)
  drawLimb(19 + sway, 19, 6 + sway, 24 + twitch, 5 + sway * 1.2, 46, 2.8);
  drawLimb(29 + sway, 19, 42 + sway, 23 - twitch, 43 + sway * 1.2, 47, 2.8);
  // Extra coiled dorsal wire-tentacles whipping off shoulders
  drawLimb(20 + sway, 17, 10 + twitch, 9, 6, 18 - twitch, 1.5);
  drawLimb(28 + sway, 17, 38 - twitch, 8, 42, 17 + twitch, 1.5);
  // Digitigrade stalker legs
  drawLimb(21, 35, 14, 43, 15, 55.5, 3.0);
  drawLimb(27, 35, 34, 43, 33, 55.5, 3.0);

  // Spidery splayed razor wire claws at the end of both long arms
  ctx.strokeStyle = "#ff364c";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(5 + sway * 1.2, 46); ctx.lineTo(2 + sway, 52);
  ctx.moveTo(5 + sway * 1.2, 46); ctx.lineTo(6 + sway, 53);
  ctx.moveTo(5 + sway * 1.2, 46); ctx.lineTo(9 + sway, 51);
  ctx.moveTo(43 + sway * 1.2, 47); ctx.lineTo(46 + sway, 53);
  ctx.moveTo(43 + sway * 1.2, 47); ctx.lineTo(42 + sway, 54);
  ctx.moveTo(43 + sway * 1.2, 47); ctx.lineTo(39 + sway, 52);
  ctx.stroke();

  // Twisted black cable rib-cage torso with glowing red CRT static heart!
  poly(ctx, [
    [24 + sway, 14], [31 + sway, 19], [28, 36], [24, 39], [20, 36], [17 + sway, 19],
  ], "#06050b", "#ff2644", 1.35);

  // Exposed white-red skeletal wire ribs
  ctx.strokeStyle = "rgba(255, 76, 98, 0.72)";
  ctx.lineWidth = 1.0;
  for (let ry = 20; ry <= 32; ry += 3.5) {
    ctx.beginPath();
    ctx.moveTo(19 + sway * 0.5, ry);
    ctx.quadraticCurveTo(24 + sway * 0.3, ry + 2.2, 29 + sway * 0.5, ry);
    ctx.stroke();
  }

  // Snapped-sideways elongated skull-wire head with gaping howling jaw & piercing analog eyes!
  ctx.save();
  ctx.translate(24 + sway, 10.5 + twitch * 0.4);
  ctx.rotate(sway * 0.08);
  ctx.fillStyle = "#06050b";
  ctx.strokeStyle = "#ff2c48";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(0, -7.5);
  ctx.bezierCurveTo(6.5, -6.5, 7.2, 1.5, 4.2, 6.2);
  ctx.lineTo(0, 8.2);
  ctx.lineTo(-4.2, 6.2);
  ctx.bezierCurveTo(-7.2, 1.5, -6.5, -6.5, 0, -7.5);
  ctx.fill(); ctx.stroke();

  // Unhinged screaming static-filled jaw + jagged needle teeth
  ctx.fillStyle = "#22050c";
  ctx.beginPath(); ctx.ellipse(0, 3.2, 3.0, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f8e8ec";
  ctx.beginPath();
  ctx.moveTo(-2.4, 0.8); ctx.lineTo(-1.6, 3.0); ctx.lineTo(-0.8, 0.8);
  ctx.moveTo(-0.4, 0.8); ctx.lineTo(0.4, 3.2); ctx.lineTo(1.2, 0.8);
  ctx.moveTo(1.4, 0.8); ctx.lineTo(2.2, 3.0); ctx.lineTo(2.8, 0.8);
  ctx.fill();

  // Asymmetric burning white-hot pinpoint eyes!
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(-2.5, -2.2, 1.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(2.7, -1.4, 1.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ff2442";
  ctx.fillRect(-3.0, -2.6, 0.8, 0.8);
  ctx.fillRect(2.3, -1.8, 0.8, 0.8);
  ctx.restore();

  return c;
}

export function buildHDApexVoidWarden(frameIdx = 0) {
  const { c, ctx } = makeInk(46, 58);
  const bob = frameIdx === 1 ? -1.8 : 0;
  inkShadow(ctx, 23, 54, 16, 3.6, "rgba(32, 10, 78, 0.82)");

  // Jagged antler-crown horns piercing dark cloak
  ctx.strokeStyle = "#4cf2ff";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(16, 12 + bob); ctx.lineTo(10, 2 + bob); ctx.lineTo(14, 7 + bob);
  ctx.moveTo(30, 12 + bob); ctx.lineTo(36, 2 + bob); ctx.lineTo(32, 7 + bob);
  ctx.stroke();

  // Towering torn void-shroud monolith with reaching shadow claws
  poly(ctx, [
    [23, 8 + bob], [33, 15 + bob], [40, 35 + bob], [35, 53], [28, 45],
    [23, 54], [18, 45], [11, 53], [6, 35 + bob], [13, 15 + bob],
  ], "#090714", "#4cf2ff", 1.4);

  // Six vertical glowing CRT slit-eyes stacked in the hood!
  ctx.fillStyle = "#68f8ff";
  ctx.fillRect(19.5, 16 + bob, 1.8, 5.2);
  ctx.fillRect(24.7, 16 + bob, 1.8, 5.2);
  ctx.fillRect(21.8, 12 + bob, 1.5, 3.6);
  ctx.fillRect(23.7, 12 + bob, 1.5, 3.6);
  ctx.fillStyle = "#ff2b52";
  ctx.fillRect(16, 26 + bob, 14, 1.6);
  return c;
}

export function buildHDApexMimic(frameIdx = 0) {
  const { c, ctx } = makeInk(44, 54);
  const j = frameIdx === 1 ? 1.5 : -0.8;
  inkShadow(ctx, 22, 50.5, 14.5, 3.4, "rgba(4, 2, 8, 0.88)");

  // Contorted skin-stealer silhouette with cracked neck & unhinged massive jaw
  poly(ctx, [
    [22 + j, 4], [32 + j, 10], [30 + j, 22], [38, 34], [32, 50],
    [26, 50], [22, 36], [18, 50], [12, 50], [6, 34], [14 + j, 22], [12 + j, 10],
  ], "#1c121e", "#ff2c4e", 1.45);
  // Gaping rib-wide jaw full of misaligned pale teeth
  poly(ctx, [[13.5 + j, 13.5], [30.5 + j, 13.5], [28 + j, 23.5], [16 + j, 23.5]], "#050206");
  ctx.fillStyle = "#f4ece0";
  for (let tx = 15; tx <= 27; tx += 2.6) {
    ctx.beginPath();
    ctx.moveTo(tx + j, 14); ctx.lineTo(tx + 1.2 + j, 18.5); ctx.lineTo(tx + 2.3 + j, 14);
    ctx.moveTo(tx + j, 23); ctx.lineTo(tx + 1.2 + j, 19.2); ctx.lineTo(tx + 2.3 + j, 23);
    ctx.fill();
  }
  // Wild asymmetric dilated white eyes
  ctx.fillStyle = "#fff8ee";
  ctx.beginPath(); ctx.arc(17.5 + j, 10.2, 2.2, 0, Math.PI * 2); ctx.arc(26.8 + j, 9.4, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#08040a";
  ctx.fillRect(17.1 + j, 9.8, 0.9, 0.9); ctx.fillRect(26.4 + j, 9.0, 0.8, 0.8);
  return c;
}

export function buildHDApexPartyhost(frameIdx = 0) {
  const { c, ctx } = makeInk(44, 56);
  const bob = frameIdx === 1 ? -1.4 : 0;
  inkShadow(ctx, 22, 52.5, 13.5, 3.0);

  // Tall leathery mustard Partygoer mascot with bloody hand-painted "=)" and hovering crimson balloon!
  poly(ctx, [[13, 21 + bob], [31, 21 + bob], [36, 37 + bob], [31, 52], [25, 52], [22, 38], [19, 52], [13, 52], [8, 37 + bob]], "#8f7a2c", "#08060c", 1.4);
  poly(ctx, [[22.4, 21.4 + bob], [30.6, 21.4 + bob], [35.2, 37 + bob], [22.4, 37.4]], "#4f4216");
  // Tall eerie smooth mustard head
  ctx.fillStyle = "#c4a83e";
  ctx.strokeStyle = "#08060c";
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(22, 12.5 + bob, 8.8, 9.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Dripping crimson hand-painted "=)" smiley!
  ctx.fillStyle = "#b81224";
  ctx.fillRect(17.4, 8.6 + bob, 2.2, 4.4);
  ctx.fillRect(24.4, 8.6 + bob, 2.2, 4.4);
  ctx.strokeStyle = "#b81224"; ctx.lineWidth = 2.1;
  ctx.beginPath(); ctx.arc(22, 13.4 + bob, 5.2, 0.14 * Math.PI, 0.86 * Math.PI); ctx.stroke();
  // Hovering red balloon
  ctx.strokeStyle = "#ede2d0"; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(35, 36 + bob); ctx.lineTo(39, 13 + bob); ctx.stroke();
  ctx.fillStyle = "#e02238";
  ctx.beginPath(); ctx.ellipse(39, 8.5 + bob, 4.2, 5.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  return c;
}

// =========================================================================
// 5. HARDWARE PROPS & PICKUPS — REAL 1994 CRT TVs WITH GLITCH COLOR BARS!
// =========================================================================
export function buildHDExitTV(frameIdx = 0, litLevel = 0) {
  const { c, ctx } = makeInk(44, 44);
  inkShadow(ctx, 22, 39.5, 18, 3.6);
  // Rabbit-ear antennas
  ctx.strokeStyle = "#9db4ce"; ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(19, 10); ctx.lineTo(10, 2);
  ctx.moveTo(25, 10); ctx.lineTo(35, 2);
  ctx.stroke();
  // Chunky 1994 Trinitron CRT casing
  ctx.fillStyle = "#242b38";
  ctx.strokeStyle = "#06070c";
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(4, 10, 36, 25, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#101520";
  ctx.fillRect(31, 11, 8, 23);
  // Channel dials & speaker slats on right bezel
  ctx.fillStyle = "#5a687c";
  ctx.beginPath(); ctx.arc(35, 20.5, 2.0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(35, 25.5, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#06070c";
  for (let sy = 29; sy <= 32.5; sy += 1.5) ctx.fillRect(32.2, sy, 5.6, 0.8);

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
  // VCR base slot + red REC indicator
  poly(ctx, [[7, 35], [37, 35], [37, 40], [7, 40]], "#141822", "#06070c", 1.2);
  ctx.fillStyle = litLevel >= 1 ? "#ff3b52" : "#662028";
  ctx.fillRect(33.5, 14.5, 3, 2.5);
  return c;
}

// LORE TERMINAL REDESIGN: Real chunky 1994 CRT TV with GLITCHING SMPTE COLOR BARS!
export function buildHDTerminal(frameIdx = 0) {
  const { c, ctx } = makeInk(34, 34);
  inkShadow(ctx, 17, 30.8, 13.5, 2.8);

  // Rabbit-ear V antennas on top!
  ctx.strokeStyle = "#b0c4d8";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(15, 7.5); ctx.lineTo(8.5, 1.5);
  ctx.moveTo(19, 7.5); ctx.lineTo(26, 2.0);
  ctx.stroke();
  ctx.fillStyle = "#d8e4f0";
  ctx.beginPath(); ctx.arc(8.5, 1.5, 1.1, 0, Math.PI * 2); ctx.arc(26, 2.0, 1.1, 0, Math.PI * 2); ctx.fill();

  // Heavy retro charcoal-gray 1994 CRT TV cabinet with beveled screen frame
  ctx.fillStyle = "#31394a";
  ctx.strokeStyle = "#06070c";
  ctx.lineWidth = 1.45;
  ctx.beginPath(); ctx.roundRect(3, 7, 28, 20, 2.8); ctx.fill(); ctx.stroke();

  // Right control panel (channel dial + volume knob + speaker louvers + power LED)
  ctx.fillStyle = "#1c222e";
  ctx.fillRect(24.2, 8.2, 5.6, 17.6);
  ctx.fillStyle = frameIdx === 1 ? "#4dff88" : "#ff4458";
  ctx.fillRect(26.0, 9.8, 2.2, 1.6);
  ctx.fillStyle = "#6c7a90";
  ctx.beginPath(); ctx.arc(27.0, 14.2, 1.65, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(27.0, 18.2, 1.45, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#0a0d14";
  for (let sy = 21.2; sy <= 24.4; sy += 1.4) ctx.fillRect(25.0, sy, 4.0, 0.7);

  // Curved recessed CRT glass screen displaying GLITCHING SMPTE COLOR BARS!
  ctx.fillStyle = "#0b0d14";
  ctx.beginPath(); ctx.roundRect(5.2, 9.0, 18.0, 15.8, 2.0); ctx.fill();

  const smpte = ["#e8eef2", "#ffe238", "#3cf0ff", "#48e868", "#ff48c8", "#ff3448", "#345cff"];
  const barW = 16.4 / smpte.length;
  const glitchRow = frameIdx === 1 ? 14 : frameIdx === 2 ? 19 : 11;
  const glitchOff = frameIdx === 1 ? 1.8 : frameIdx === 2 ? -1.6 : 0.8;
  for (let i = 0; i < smpte.length; i++) {
    ctx.fillStyle = smpte[(i + (frameIdx === 2 ? 1 : 0)) % smpte.length];
    ctx.fillRect(6.0 + i * barW, 9.8, barW + 0.3, 11.4);
  }
  // Bottom sub-bars (blue/magenta/cyan/white)
  const sub = ["#2438aa", "#161822", "#e842c0", "#161822", "#3ef0ff", "#161822", "#e8eef2"];
  for (let i = 0; i < sub.length; i++) {
    ctx.fillStyle = sub[i];
    ctx.fillRect(6.0 + i * barW, 21.2, barW + 0.3, 2.6);
  }
  // Animated horizontal chromatic glitch-tear band across color bars!
  ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
  ctx.fillRect(6.0 + glitchOff, glitchRow, 15.6, 1.3);
  ctx.fillStyle = "rgba(255, 48, 120, 0.65)";
  ctx.fillRect(6.0 - glitchOff, glitchRow + 1.3, 14.5, 0.9);
  // Subtle curved glass highlight
  ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
  ctx.fillRect(6.4, 10.2, 4.5, 1.4);

  // Rolling metal AV cart / TV stand base!
  ctx.fillStyle = "#1d2330";
  ctx.strokeStyle = "#06070c";
  ctx.lineWidth = 1.1;
  ctx.fillRect(6.5, 27.0, 21.0, 3.6);
  ctx.strokeRect(6.5, 27.0, 21.0, 3.6);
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

// =========================================================================
// 6. 3D-SHADED RECOGNIZABLE LEVEL-THEMED FURNITURE SPRITES (32x34)
//    Zero unrecognizable abstract shapes — every floor gets fitting 3D props!
// =========================================================================
export function buildHDFurniture(frameIdx = 0, style = "desk") {
  const { c, ctx } = makeInk(32, 34);
  const wob = frameIdx === 1 ? -0.4 : frameIdx === 2 ? 0.4 : 0;
  inkShadow(ctx, 16, 29.8, 11.8, 3.0, "rgba(6, 5, 14, 0.56)");

  if (style === "train_bench" || style === "bench") {
    // Unmistakable slatted wooden TRAIN-STATION / BUS-STOP BENCH with cast-iron scrolled armrests!
    // Cast-iron legs & curved armrests
    ctx.fillStyle = "#1c222c";
    ctx.strokeStyle = "#06070c";
    ctx.lineWidth = 1.1;
    ctx.fillRect(4.5, 17, 2.6, 12.5); ctx.strokeRect(4.5, 17, 2.6, 12.5);
    ctx.fillRect(24.9, 17, 2.6, 12.5); ctx.strokeRect(24.9, 17, 2.6, 12.5);
    // Slatted oak backrest (3 warm 3D-shaded planks with rain sheen)
    const planks = [8.0, 11.8, 15.6];
    for (const py of planks) {
      const g = ctx.createLinearGradient(0, py, 0, py + 3.0);
      g.addColorStop(0, "#b87a46");
      g.addColorStop(0.55, "#8a542a");
      g.addColorStop(1, "#543118");
      ctx.fillStyle = g;
      ctx.fillRect(4.5, py + wob, 23.0, 3.0);
      ctx.strokeRect(4.5, py + wob, 23.0, 3.0);
      // Rain highlight specular line
      ctx.fillStyle = "rgba(210, 238, 255, 0.35)";
      ctx.fillRect(5.5, py + 0.5 + wob, 20.5, 0.7);
    }
    // Deep angled wooden seat slats
    const sg = ctx.createLinearGradient(0, 19.5, 0, 24.5);
    sg.addColorStop(0, "#c88850");
    sg.addColorStop(1, "#6d4020");
    ctx.fillStyle = sg;
    ctx.fillRect(3.5, 19.6 + wob, 25.0, 4.8);
    ctx.strokeRect(3.5, 19.6 + wob, 25.0, 4.8);
    // Dark cast-iron end brackets
    ctx.fillStyle = "#28303e";
    ctx.fillRect(3.2, 15.2 + wob, 2.4, 9.6); ctx.strokeRect(3.2, 15.2 + wob, 2.4, 9.6);
    ctx.fillRect(26.4, 15.2 + wob, 2.4, 9.6); ctx.strokeRect(26.4, 15.2 + wob, 2.4, 9.6);
    return c;
  }

  if (style === "pool_tube") {
    // Glossy inflatable POOL INNER TUBE (pink/coral/aqua stripes — for Poolrooms & Waterpark!)
    const bob = frameIdx === 1 ? -1.0 : frameIdx === 2 ? 0.6 : 0;
    ctx.save();
    ctx.translate(16, 18 + bob);
    // Water ring ripple
    ctx.strokeStyle = "rgba(182, 250, 255, 0.58)";
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.ellipse(0, 5.5, 13.5, 6.2, 0, 0, Math.PI * 2); ctx.stroke();
    // 3D inflated donut outer torus
    const tg = ctx.createRadialGradient(-3, -3, 2, 0, 0, 12.5);
    tg.addColorStop(0, "#ff92c8");
    tg.addColorStop(0.65, "#f04894");
    tg.addColorStop(1, "#8e1c52");
    ctx.fillStyle = tg;
    ctx.strokeStyle = "#08070f";
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.ellipse(0, 0, 12.2, 7.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Crisp white swimwear stripes
    ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
    ctx.beginPath(); ctx.ellipse(-7.5, -0.4, 2.2, 4.8, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(7.5, -0.4, 2.2, 4.8, 0.35, 0, Math.PI * 2); ctx.fill();
    // Center pool-water hole
    ctx.fillStyle = "#3a8c98";
    ctx.beginPath(); ctx.ellipse(0, 0.5, 5.0, 2.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Glossy plastic specular arc
    ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, -1, 8.8, Math.PI * 1.15, Math.PI * 1.58); ctx.stroke();
    ctx.restore();
    return c;
  }

  if (style === "pool_lounger") {
    // White-and-aqua slatted POOLSIDE DECK LOUNGER with folded yellow beach towel!
    ctx.fillStyle = "#e8f2f5";
    ctx.strokeStyle = "#080c12";
    ctx.lineWidth = 1.15;
    // Reclined backrest + long slatted bed
    poly(ctx, [[4, 9 + wob], [13, 9 + wob], [15, 19 + wob], [5, 19 + wob]], "#f0f7fa", "#080c12", 1.15);
    poly(ctx, [[6, 18 + wob], [28, 18 + wob], [26, 25 + wob], [4, 25 + wob]], "#d4e6ec", "#080c12", 1.15);
    // Aqua canvas strips
    ctx.fillStyle = "#4cd6d0";
    ctx.fillRect(6.2, 11.2 + wob, 6.4, 6.2);
    ctx.fillRect(8.0, 19.2 + wob, 16.5, 4.2);
    // Folded warm striped towel draped across middle
    ctx.fillStyle = "#ffe058";
    ctx.fillRect(14.5, 18.2 + wob, 6.0, 6.4);
    ctx.fillStyle = "#ff689c";
    ctx.fillRect(16.0, 18.2 + wob, 2.2, 6.4);
    // White legs
    ctx.strokeStyle = "#b8ccd4"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(6, 25); ctx.lineTo(5, 29.5); ctx.moveTo(25, 25); ctx.lineTo(26, 29.5); ctx.stroke();
    return c;
  }

  if (style === "boulder") {
    // Cracked sun-baked desert rock boulder (for LV04 Tremors!)
    const bg = ctx.createLinearGradient(5, 8, 27, 29);
    bg.addColorStop(0, "#d4a672");
    bg.addColorStop(0.5, "#9c6c44");
    bg.addColorStop(1, "#4c3220");
    poly(ctx, [[6, 26], [4, 17], [9, 10], [18, 8], [26, 13], [28, 22], [23, 28], [11, 29]], bg, "#0b0806", 1.35);
    ctx.strokeStyle = "#3a2214"; ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.moveTo(11, 13); ctx.lineTo(15, 19); ctx.lineTo(13, 25); ctx.stroke();
    return c;
  }

  if (style === "printer") {
    // Unmistakable 90s beige OFFICE LASER PRINTER / COPIER with printed page sticking out!
    ctx.fillStyle = "#cfc6b0";
    ctx.strokeStyle = "#08090f";
    ctx.lineWidth = 1.25;
    ctx.beginPath(); ctx.roundRect(4, 11 + wob, 24, 17, 1.8); ctx.fill(); ctx.stroke();
    // Dark scanner lid & green ready button
    ctx.fillStyle = "#9e9682";
    ctx.fillRect(5, 12 + wob, 22, 4.5);
    ctx.fillStyle = "#3ef582";
    ctx.fillRect(22.5, 13.2 + wob, 2.8, 1.8);
    // Paper feed drawer & printed sheet emerging!
    ctx.fillStyle = "#484e5a";
    ctx.fillRect(7, 19 + wob, 18, 2.5);
    ctx.fillStyle = "#fcfaf2";
    ctx.fillRect(9.5, 6.2 + wob, 13, 6.2);
    ctx.strokeRect(9.5, 6.2 + wob, 13, 6.2);
    ctx.fillStyle = "#7a8294";
    ctx.fillRect(11.5, 8.0 + wob, 9, 1.0);
    ctx.fillRect(11.5, 10.0 + wob, 7, 1.0);
    return c;
  }

  if (style === "cabinet") {
    // Tall gray 3-drawer metal OFFICE FILING CABINET with brass handles!
    const cg = ctx.createLinearGradient(6, 5, 26, 29);
    cg.addColorStop(0, "#8d9aa8");
    cg.addColorStop(0.65, "#606c7a");
    cg.addColorStop(1, "#323a46");
    ctx.fillStyle = cg;
    ctx.strokeStyle = "#08090f";
    ctx.lineWidth = 1.25;
    ctx.fillRect(7, 4 + wob, 18, 25);
    ctx.strokeRect(7, 4 + wob, 18, 25);
    for (let dy = 6; dy <= 20; dy += 7.5) {
      ctx.strokeRect(9, dy + wob, 14, 6.2);
      ctx.fillStyle = "#e8d290";
      ctx.fillRect(13.5, dy + 2.2 + wob, 5, 1.6);
    }
    return c;
  }

  if (style === "armchair") {
    // 1920s tufted burgundy hotel armchair with gold cushion & rolled armrests
    ctx.fillStyle = "#8a1e38";
    ctx.strokeStyle = "#08060e";
    ctx.lineWidth = 1.25;
    ctx.beginPath(); ctx.roundRect(6, 5 + wob, 20, 14, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#b82e4c";
    ctx.beginPath(); ctx.roundRect(8, 7 + wob, 16, 9, 2); ctx.fill();
    ctx.fillStyle = "#edb444";
    ctx.beginPath(); ctx.roundRect(7, 16 + wob, 18, 8, 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#6e162c";
    ctx.beginPath(); ctx.roundRect(3, 13 + wob, 5.5, 12, 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(23.5, 13 + wob, 5.5, 12, 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#3a1e10";
    ctx.fillRect(5.5, 25, 3, 4.5); ctx.fillRect(23.5, 25, 3, 4.5);
    return c;
  }

  if (style === "arcade") {
    // Glowing 90s upright arcade cabinet
    ctx.fillStyle = "#1b1038";
    ctx.strokeStyle = "#ff44be";
    ctx.lineWidth = 1.3;
    ctx.fillRect(6, 3 + wob, 20, 26); ctx.strokeRect(6, 3 + wob, 20, 26);
    ctx.fillStyle = "#ffe848"; ctx.fillRect(8, 5 + wob, 16, 3);
    ctx.fillStyle = "#3ef2ff"; ctx.fillRect(8, 9.5 + wob, 16, 8.5);
    ctx.fillStyle = "#3a1e6e"; ctx.fillRect(7, 18 + wob, 18, 4);
    ctx.fillStyle = "#ff2b4a"; ctx.fillRect(10, 17 + wob, 2.2, 3);
    ctx.fillStyle = "#ffe842"; ctx.fillRect(16, 19 + wob, 2, 2); ctx.fillRect(19.5, 19 + wob, 2, 2);
    return c;
  }

  if (style === "block") {
    ctx.fillStyle = "#d92b3a";
    ctx.strokeStyle = "#080810";
    ctx.lineWidth = 1.25;
    ctx.fillRect(5, 7 + wob, 22, 21); ctx.strokeRect(5, 7 + wob, 22, 21);
    ctx.fillStyle = "#ffe23b"; ctx.fillRect(5, 7 + wob, 22, 5.5);
    ctx.strokeStyle = "#187eff"; ctx.lineWidth = 1.6; ctx.strokeRect(6, 8 + wob, 20, 19);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 12px monospace"; ctx.textAlign = "center";
    ctx.fillText("A", 16, 23 + wob);
    return c;
  }

  if (style === "crate") {
    // 3D-shaded stenciled wooden shipping crate with diagonal cross-brace & nails
    const cg = ctx.createLinearGradient(4, 7, 28, 28);
    cg.addColorStop(0, "#c89056");
    cg.addColorStop(0.6, "#966438");
    cg.addColorStop(1, "#54341a");
    ctx.fillStyle = cg;
    ctx.strokeStyle = "#0a0705";
    ctx.lineWidth = 1.3;
    ctx.fillRect(4.5, 8 + wob, 23, 20); ctx.strokeRect(4.5, 8 + wob, 23, 20);
    ctx.strokeStyle = "#3a2210"; ctx.lineWidth = 2.0;
    ctx.strokeRect(6.5, 10 + wob, 19, 16);
    ctx.beginPath(); ctx.moveTo(6.5, 10 + wob); ctx.lineTo(25.5, 26 + wob); ctx.stroke();
    ctx.fillStyle = "#ffe478";
    ctx.fillRect(9, 14 + wob, 6, 1.5);
    return c;
  }

  // Default: 3D-shaded Wooden Office Desk with drawers & beige 90s PC monitor!
  const dg = ctx.createLinearGradient(3, 11, 29, 27);
  dg.addColorStop(0, "#dab074");
  dg.addColorStop(0.55, "#a67542");
  dg.addColorStop(1, "#5e3d1e");
  ctx.fillStyle = dg;
  ctx.strokeStyle = "#08070d";
  ctx.lineWidth = 1.25;
  ctx.fillRect(3.5, 12 + wob, 25, 8); ctx.strokeRect(3.5, 12 + wob, 25, 8);
  ctx.fillStyle = "#7a522c";
  ctx.fillRect(17.5, 20 + wob, 10, 8.5); ctx.strokeRect(17.5, 20 + wob, 10, 8.5);
  ctx.fillStyle = "#ffe099";
  ctx.fillRect(21, 22 + wob, 3.2, 1.1); ctx.fillRect(21, 25 + wob, 3.2, 1.1);
  ctx.fillStyle = "#3a3e4c";
  ctx.fillRect(4.5, 20 + wob, 3.2, 8.5); ctx.strokeRect(4.5, 20 + wob, 3.2, 8.5);
  // Retro beige monitor on desk
  ctx.fillStyle = "#e0d8c0";
  ctx.fillRect(7, 4.5 + wob, 12, 8.5); ctx.strokeRect(7, 4.5 + wob, 12, 8.5);
  ctx.fillStyle = "#182c3c";
  ctx.fillRect(8.5, 6 + wob, 9, 5.5);
  ctx.fillStyle = "#52f4ff";
  ctx.fillRect(9.5, 7 + wob, 5, 1.4); ctx.fillRect(9.5, 9.5 + wob, 6.8, 1.0);
  return c;
}
