// EXT3 // BACKROOMS 99 — HIGH-FIDELITY 3x ILLUSTRATED SPRITE BAKERY
// Crisp ink-outlined, multi-tone cel-shaded 1994 CRT characters, terrifying creatures,
// towering chiaroscuro villains, adorable Biscuit, and detailed Trinitron hardware props!

function makeHD(w, h) {
  const S = 3; // 3x native supersampling for razor-sharp HD-CRT fidelity!
  const c = document.createElement("canvas");
  c.width = w * S;
  c.height = h * S;
  c.logicalW = w;
  c.logicalH = h;
  const ctx = c.getContext("2d");
  ctx.scale(S, S);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  return { c, ctx };
}

function groundShadow(ctx, cx, cy, rx, ry, color = "rgba(8, 10, 22, 0.55)") {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// =========================================================================
// 1. HERO: HIGH-FIDELITY ASYNC HAZMAT EXPLORER (4 DIRECTIONS × 3 FRAMES)
// =========================================================================
export function buildHDPlayer(frameIdx = 0, dir = "down") {
  const { c, ctx } = makeHD(36, 40);
  const bob = frameIdx === 1 ? -0.9 : frameIdx === 2 ? 0.5 : 0;
  const step = frameIdx === 1 ? -1.4 : frameIdx === 2 ? 1.4 : 0;

  groundShadow(ctx, 18, 36.2, 9.5, 3.2, "rgba(10, 14, 34, 0.52)");

  // Subtle chromatic rim halo (signature EXT3 CRT identity!)
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = "#5ceeff";
  ctx.beginPath();
  ctx.ellipse(19.2, 22 + bob, 9.5, 13.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Heavy treaded dark rubber hazmat boots with crimson cuff tape
  const drawBoot = (bx, by) => {
    ctx.fillStyle = "#1b1c26";
    ctx.strokeStyle = "#09080d";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(bx, by, 5.4, 5.8, 1.5);
    ctx.fill();
    ctx.stroke();
    // Tread highlight & red tape cuff
    ctx.fillStyle = "#3b3e52";
    ctx.fillRect(bx + 0.8, by + 1.8, 3.2, 1.1);
    ctx.fillStyle = "#d9364a";
    ctx.fillRect(bx + 0.3, by - 0.3, 4.8, 1.4);
  };
  drawBoot(11.6, 30.8 + step * 0.45);
  drawBoot(19.0, 30.8 - step * 0.45);

  // Dual steel O2 air-tank backpack (visible behind/side)
  if (dir === "up" || dir === "left" || dir === "right") {
    const tx = dir === "up" ? 13 : dir === "left" ? 21.2 : 9.2;
    const tw = dir === "up" ? 10 : 5.6;
    const tankG = ctx.createLinearGradient(tx, 17, tx + tw, 17);
    tankG.addColorStop(0, "#4e627a");
    tankG.addColorStop(0.45, "#92aec9");
    tankG.addColorStop(1, "#232e3d");
    ctx.fillStyle = tankG;
    ctx.strokeStyle = "#0d0f16";
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.roundRect(tx, 16.5 + bob, tw, 11.2, 2.2);
    ctx.fill();
    ctx.stroke();
    // Glowing cyan pressure gauge + blinking status LED
    ctx.fillStyle = "#52f4ff";
    ctx.fillRect(tx + 1.2, 18.5 + bob, tw - 2.4, 2.2);
    ctx.fillStyle = frameIdx === 1 ? "#74ff9e" : "#ffe848";
    ctx.beginPath();
    ctx.arc(tx + tw * 0.5, 23.2 + bob, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sculpted 3-Tone Golden-Amber Hazmat Suit Torso & Baggy Legs
  const suitG = ctx.createLinearGradient(10, 17 + bob, 26, 31 + bob);
  suitG.addColorStop(0, "#fff28a");
  suitG.addColorStop(0.42, "#f5be28");
  suitG.addColorStop(0.82, "#d18a16");
  suitG.addColorStop(1, "#8f540e");
  ctx.fillStyle = suitG;
  ctx.strokeStyle = "#16100a";
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.roundRect(10.8, 17.5 + bob, 14.4, 14.2, [5, 5, 3, 3]);
  ctx.fill();
  ctx.stroke();

  // Suit fabric crease shading & shoulder highlights
  ctx.fillStyle = "rgba(255, 250, 210, 0.55)";
  ctx.beginPath();
  ctx.ellipse(15.2, 20.5 + bob, 3.6, 1.8, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // Dark Utility Harness, Waist Belt, Brass Buckle & Async Chest Patch
  ctx.fillStyle = "#222430";
  ctx.fillRect(11.3, 26.8 + bob, 13.4, 2.2);
  ctx.fillRect(13.6, 18.2 + bob, 1.8, 9.0);
  ctx.fillRect(20.6, 18.2 + bob, 1.8, 9.0);
  ctx.fillStyle = "#ffe268";
  ctx.fillRect(16.6, 26.8 + bob, 2.8, 2.2); // brass belt buckle
  if (dir !== "up") {
    ctx.fillStyle = "#d9364a";
    ctx.fillRect(15.7, 21.2 + bob, 4.6, 2.5);
    ctx.fillStyle = "#fff5d6";
    ctx.fillRect(16.4, 22.0 + bob, 3.2, 0.9);
  }

  // Articulated Arms & Insulated Dark Gloves (+ Crank Flashlight in hand!)
  const lArmY = 20.2 + bob - step * 0.4;
  const rArmY = 20.2 + bob + step * 0.4;
  const drawArm = (ax, ay, holdLight) => {
    ctx.fillStyle = "#ebb224";
    ctx.strokeStyle = "#16100a";
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.roundRect(ax, ay, 4.1, 7.6, 1.8);
    ctx.fill();
    ctx.stroke();
    // Insulated glove
    ctx.fillStyle = "#242634";
    ctx.beginPath();
    ctx.arc(ax + 2.0, ay + 7.2, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (holdLight) {
      ctx.fillStyle = "#525a6e";
      ctx.fillRect(ax + 1.2, ay + 6.4, 4.4, 2.1);
      ctx.fillStyle = "#fff4a8";
      ctx.fillRect(ax + 4.8, ay + 6.2, 1.5, 2.5);
    }
  };
  drawArm(7.2, lArmY, dir === "left");
  drawArm(24.7, rArmY, dir !== "left");

  // Sculpted Hazmat Hood & Helmet
  const headG = ctx.createRadialGradient(15.5, 9.2 + bob, 1.5, 18, 12 + bob, 9.5);
  headG.addColorStop(0, "#fff49e");
  headG.addColorStop(0.55, "#f5be28");
  headG.addColorStop(1, "#aa6610");
  ctx.fillStyle = headG;
  ctx.strokeStyle = "#16100a";
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.roundRect(10.0, 5.2 + bob, 16.0, 13.4, [7.5, 7.5, 4.5, 4.5]);
  ctx.fill();
  ctx.stroke();

  // Hood collar gasket seam
  ctx.strokeStyle = "#2b2833";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(11.6, 18.2 + bob);
  ctx.lineTo(24.4, 18.2 + bob);
  ctx.stroke();

  // Reflective Dark Glass Visor + Glowing HUD Eyes + Specular Glint!
  if (dir !== "up") {
    const vx = dir === "left" ? 10.8 : dir === "right" ? 15.2 : 12.2;
    const vw = dir === "down" ? 11.6 : 10.0;
    const visG = ctx.createLinearGradient(vx, 8.2 + bob, vx + vw, 15.8 + bob);
    visG.addColorStop(0, "#102136");
    visG.addColorStop(0.5, "#070c16");
    visG.addColorStop(1, "#182b3e");
    ctx.fillStyle = visG;
    ctx.strokeStyle = "#2a3040";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(vx, 8.0 + bob, vw, 7.6, 2.6);
    ctx.fill();
    ctx.stroke();

    // Diagonal curved glass specular sheen
    ctx.fillStyle = "rgba(130, 244, 255, 0.34)";
    ctx.beginPath();
    ctx.moveTo(vx + 1.2, 9.2 + bob);
    ctx.lineTo(vx + 5.2, 8.6 + bob);
    ctx.lineTo(vx + 2.4, 14.4 + bob);
    ctx.lineTo(vx + 0.9, 13.6 + bob);
    ctx.closePath();
    ctx.fill();

    // Expressive glowing amber-cyan visor eyes
    ctx.fillStyle = "#ffe866";
    if (dir === "down") {
      ctx.fillRect(vx + 2.7, 10.9 + bob, 2.0, 2.2);
      ctx.fillRect(vx + 6.9, 10.9 + bob, 2.0, 2.2);
    } else if (dir === "left") {
      ctx.fillRect(vx + 2.2, 10.9 + bob, 2.2, 2.2);
    } else {
      ctx.fillRect(vx + 5.6, 10.9 + bob, 2.2, 2.2);
    }

    // Compact respirator filter canister at chin
    ctx.fillStyle = "#2a2e3d";
    ctx.strokeStyle = "#0b0b10";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.roundRect(vx + vw * 0.5 - 2.3, 15.2 + bob, 4.6, 2.6, 1);
    ctx.fill();
    ctx.stroke();
  }

  return c;
}

// =========================================================================
// 2. CREATURES: HIGH-FIDELITY BACKROOMS ENTITIES
// =========================================================================

// SMUDGE: Dripping Tar & Static Stalker with glowing jagged Cheshire grin
export function buildHDSmudge(frameIdx = 0, awake = false) {
  const { c, ctx } = makeHD(32, 34);
  const pulse = frameIdx === 1 ? 1.1 : frameIdx === 2 ? -0.8 : 0;
  groundShadow(ctx, 16, 29.5, 10, 3.2, "rgba(0,0,0,0.65)");

  // Eerie crimson-cyan static aura when awake
  if (awake) {
    const aG = ctx.createRadialGradient(16, 17, 4, 16, 17, 15);
    aG.addColorStop(0, "rgba(255, 38, 72, 0.42)");
    aG.addColorStop(1, "rgba(255, 38, 72, 0)");
    ctx.fillStyle = aG;
    ctx.fillRect(0, 0, 32, 34);
  }

  // Sculpted hunched tar silhouette with ragged dripping tendrils
  const bodyG = ctx.createRadialGradient(13, 13, 2, 16, 18, 13);
  bodyG.addColorStop(0, "#382a3e");
  bodyG.addColorStop(0.55, "#15101a");
  bodyG.addColorStop(1, "#07050a");
  ctx.fillStyle = bodyG;
  ctx.strokeStyle = awake ? "#ff3e64" : "#5e5470";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(6, 24 + pulse * 0.4);
  ctx.quadraticCurveTo(5, 8, 16, 6.5 - pulse * 0.5);
  ctx.quadraticCurveTo(27, 8, 26, 24 - pulse * 0.4);
  ctx.lineTo(23, 29);
  ctx.lineTo(20, 25);
  ctx.lineTo(16, 29.5);
  ctx.lineTo(12, 25);
  ctx.lineTo(9, 29);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing piercing eyes + jagged white Cheshire teeth
  if (awake) {
    ctx.fillStyle = "#ff3258";
    ctx.beginPath();
    ctx.moveTo(9.5, 13); ctx.lineTo(14.5, 15.2); ctx.lineTo(10.2, 16.5); ctx.closePath();
    ctx.moveTo(22.5, 13); ctx.lineTo(17.5, 15.2); ctx.lineTo(21.8, 16.5); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fff8dc";
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(10.5 + i * 2.3, 19.2);
      ctx.lineTo(11.6 + i * 2.3, 22.4 + (i % 2));
      ctx.lineTo(12.7 + i * 2.3, 19.2);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    // Sleeping curled eyes
    ctx.strokeStyle = "#8a98b8";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(12.2, 17, 2.2, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(19.8, 17, 2.2, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  return c;
}

// SKITTER: Articulated Coaxial Cable Spider with sparking brass joints & red LED thorax
export function buildHDSkitter(frameIdx = 0) {
  const { c, ctx } = makeHD(32, 28);
  const legJit = frameIdx === 1 ? 2.2 : frameIdx === 2 ? -2.2 : 0;
  groundShadow(ctx, 16, 23.5, 11, 3, "rgba(0,0,0,0.55)");

  // 6 articulated coaxial cable legs with copper tips!
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const lift = ((i + frameIdx) % 2 === 0 ? -2.2 : 1.4);
      const kx = 16 + side * (8.5 + i * 1.6);
      const ky = 10 + i * 2.5 + lift;
      const fx = 16 + side * (12.5 + (i === 1 ? 1.8 : 0));
      const fy = 22.5 + (i - 1) * 1.5 + legJit * (i % 2 === 0 ? 0.35 : -0.35);
      ctx.strokeStyle = "#0e0c14";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(16 + side * 4, 15);
      ctx.lineTo(kx, ky);
      ctx.lineTo(fx, fy);
      ctx.stroke();
      ctx.strokeStyle = "#526078";
      ctx.lineWidth = 0.9;
      ctx.stroke();
      // Copper spark foot tip
      ctx.fillStyle = "#ff9642";
      ctx.beginPath();
      ctx.arc(fx, fy, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Armored dark cable-junction thorax + glowing crimson sensor cluster
  const thG = ctx.createRadialGradient(14.5, 13, 1, 16, 15.5, 7);
  thG.addColorStop(0, "#4c5268");
  thG.addColorStop(0.6, "#1e202c");
  thG.addColorStop(1, "#0b0b12");
  ctx.fillStyle = thG;
  ctx.strokeStyle = "#09080f";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.ellipse(16, 15.5, 6.2, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 3 glowing red LED eyes
  ctx.fillStyle = "#ff2e52";
  ctx.beginPath();
  ctx.arc(16, 14.5, 2.0, 0, Math.PI * 2);
  ctx.arc(12.8, 16.0, 1.2, 0, Math.PI * 2);
  ctx.arc(19.2, 16.0, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.fillRect(15.4, 13.7, 1.0, 1.0);
  return c;
}

// PHANTOM: Floating Static-Masked 1994 Broadcast Wraith with glowing cyan rib scanlines
export function buildHDPhantom(frameIdx = 0) {
  const { c, ctx } = makeHD(32, 38);
  const sway = frameIdx === 1 ? 1.4 : frameIdx === 2 ? -1.4 : 0;
  groundShadow(ctx, 16, 34, 8, 2.4, "rgba(72, 232, 255, 0.25)");

  // Trailing ethereal cyan/violet tattered cloak
  const g = ctx.createLinearGradient(16, 8, 16, 34);
  g.addColorStop(0, "#242c44");
  g.addColorStop(0.55, "#151a2e");
  g.addColorStop(1, "rgba(72, 232, 255, 0.12)");
  ctx.fillStyle = g;
  ctx.strokeStyle = "#62f4ff";
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(8, 28 + sway * 0.5);
  ctx.quadraticCurveTo(7, 14, 16, 12);
  ctx.quadraticCurveTo(25, 14, 24, 28 - sway * 0.5);
  ctx.lineTo(20.5, 33.5);
  ctx.lineTo(16 + sway * 0.6, 29);
  ctx.lineTo(11.5, 33.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing cyan horizontal VHS scanline ribs
  ctx.fillStyle = "rgba(114, 244, 255, 0.68)";
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(12 - i * 0.4, 17 + i * 2.8, 8 + i * 0.8, 1.1);
  }

  // Crisp glowing CRT-static mask head
  ctx.fillStyle = "#e8f6ff";
  ctx.strokeStyle = "#121524";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(10.5, 4.5, 11, 10, 3);
  ctx.fill();
  ctx.stroke();
  // Hollow black eyes + static glitch bar
  ctx.fillStyle = "#0b0912";
  ctx.beginPath();
  ctx.ellipse(13.8, 9.2, 1.5, 2.2, 0, 0, Math.PI * 2);
  ctx.ellipse(18.2, 9.2, 1.5, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ff4478";
  ctx.fillRect(11.2, 7.2 + frameIdx * 1.4, 9.6, 1.0);
  return c;
}

// WATCHER / SMILER: Chrome Broadcast Surveillance Eye Orb with rabbit ears & crimson iris
export function buildHDWatcher(frameIdx = 0) {
  const { c, ctx } = makeHD(32, 34);
  const pulse = frameIdx === 1 ? 1.2 : 0;
  groundShadow(ctx, 16, 30, 8, 2.4, "rgba(255, 48, 92, 0.3)");

  // Sparking V-antennas
  ctx.strokeStyle = "#d4dce8";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(13, 9); ctx.lineTo(7, 2.5);
  ctx.moveTo(19, 9); ctx.lineTo(25, 2.5);
  ctx.stroke();
  ctx.fillStyle = frameIdx === 1 ? "#7cf6ff" : "#ff4468";
  ctx.beginPath();
  ctx.arc(7, 2.5, 1.6, 0, Math.PI * 2);
  ctx.arc(25, 2.5, 1.6, 0, Math.PI * 2);
  ctx.fill();

  // Metallic dark casing sphere
  const orbG = ctx.createRadialGradient(13, 13, 2, 16, 17, 10);
  orbG.addColorStop(0, "#5c667e");
  orbG.addColorStop(0.55, "#222634");
  orbG.addColorStop(1, "#0b0c12");
  ctx.fillStyle = orbG;
  ctx.strokeStyle = "#ffe866";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(16, 17, 9.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glowing sclera + hypnotic crimson shutter iris + glare
  ctx.fillStyle = "#16060c";
  ctx.beginPath();
  ctx.arc(16, 17, 6.2, 0, Math.PI * 2);
  ctx.fill();
  const irisG = ctx.createRadialGradient(16, 17, 1, 16, 17, 5.2);
  irisG.addColorStop(0, "#ffe866");
  irisG.addColorStop(0.45, "#ff2a58");
  irisG.addColorStop(1, "#6b0a22");
  ctx.fillStyle = irisG;
  ctx.beginPath();
  ctx.arc(16, 17, 4.6 + pulse * 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#080205";
  ctx.beginPath();
  ctx.ellipse(16, 17, 1.3, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(13.8, 14.8, 1.2, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

// HOUND: Sleek Quadruped Static Hound with hunched spine & glowing amber fangs
export function buildHDHound(frameIdx = 0) {
  const { c, ctx } = makeHD(34, 30);
  const stride = frameIdx === 1 ? 2.2 : frameIdx === 2 ? -2.2 : 0;
  groundShadow(ctx, 17, 26, 11.5, 3.2, "rgba(0,0,0,0.6)");

  // Muscular dark wolf-like static torso & legs
  ctx.fillStyle = "#1c1722";
  ctx.strokeStyle = "#ff5c42";
  ctx.lineWidth = 1.2;
  // Legs
  ctx.fillRect(8 + stride * 0.5, 18, 3.2, 7.5);
  ctx.fillRect(22 - stride * 0.5, 18, 3.2, 7.5);
  ctx.beginPath();
  ctx.ellipse(17, 16, 10, 5.5, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Snarling horned static head
  ctx.beginPath();
  ctx.moveTo(22, 11); ctx.lineTo(29, 13); ctx.lineTo(26, 18.5); ctx.lineTo(19, 17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Spiky dorsal static hairs
  ctx.fillStyle = "#ff4a38";
  ctx.beginPath();
  ctx.moveTo(12, 11); ctx.lineTo(14, 7); ctx.lineTo(16, 11);
  ctx.lineTo(18, 7.5); ctx.lineTo(20, 11);
  ctx.fill();
  // Glowing eyes & sharp white fangs
  ctx.fillStyle = "#ffe848";
  ctx.fillRect(24, 12.6, 2.2, 1.6);
  ctx.fillStyle = "#fff";
  ctx.fillRect(25, 16.2, 1.2, 2.0);
  ctx.fillRect(27.2, 16.0, 1.2, 1.8);
  return c;
}

// =========================================================================
// 3. TOWERING VILLAINS / BIG BADS (HIGH-FIDELITY CHIAROSCURO HORROR!)
// =========================================================================

// THE BACTERIA (Iconic Towering Twisted-Wire Horror Entity!)
export function buildHDApexBacteria(frameIdx = 0) {
  const { c, ctx } = makeHD(46, 56);
  const twitch = frameIdx === 1 ? 1.8 : frameIdx === 2 ? -1.8 : 0;
  groundShadow(ctx, 23, 52, 15, 4.2, "rgba(0,0,0,0.75)");

  // Menacing crimson-violet glitch aura behind silhouette
  const aura = ctx.createRadialGradient(23, 24, 4, 23, 24, 22);
  aura.addColorStop(0, "rgba(255, 32, 68, 0.38)");
  aura.addColorStop(0.6, "rgba(92, 240, 255, 0.14)");
  aura.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 46, 56);

  const wireLimb = (pts, width = 3.2) => {
    // Chromatic RGB shadow rim + razor-black twisted cable core!
    ctx.strokeStyle = "rgba(255, 42, 82, 0.65)";
    ctx.lineWidth = width + 1.4;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x - 0.9, y) : ctx.lineTo(x - 0.9, y)));
    ctx.stroke();

    ctx.strokeStyle = "rgba(72, 240, 255, 0.45)";
    ctx.lineWidth = width + 0.8;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x + 0.9, y) : ctx.lineTo(x + 0.9, y)));
    ctx.stroke();

    ctx.strokeStyle = "#0b090e";
    ctx.lineWidth = width;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
  };

  // Spindly asymmetrical stilt legs
  wireLimb([[20, 31], [15 + twitch * 0.4, 42], [13, 52]], 3.2);
  wireLimb([[26, 31], [31 - twitch * 0.4, 42], [33, 52]], 3.2);

  // Towering knotted ribcage & reaching clawed wire arms!
  wireLimb([[19, 22], [10, 19 + twitch], [4, 28 + twitch], [3, 34]], 2.8);
  wireLimb([[27, 22], [36, 17 - twitch], [42, 26 - twitch], [43, 33]], 2.8);
  // Secondary upper horror tendrils
  wireLimb([[21, 18], [13, 10 - twitch * 0.6], [8, 4]], 2.0);
  wireLimb([[25, 18], [33, 10 + twitch * 0.6], [38, 4]], 2.0);

  // Knotted central spine + glowing VHS static marrow core
  wireLimb([[23, 12], [22 + twitch * 0.3, 22], [23, 32]], 4.6);
  ctx.fillStyle = frameIdx === 1 ? "#ff4c6a" : "#ffe866";
  ctx.fillRect(21.4, 19.5, 3.2, 1.4);
  ctx.fillRect(20.6, 23.0, 4.8, 1.4);
  ctx.fillRect(21.6, 26.5, 2.8, 1.4);

  // Iconic hollow twisted-wire skull loop head with eerie pinhole eyes
  ctx.strokeStyle = "#ff3b5c";
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.ellipse(23 + twitch * 0.4, 10, 6.2, 7.2, twitch * 0.08, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#09070d";
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.fillStyle = "#12040a";
  ctx.fill();
  ctx.fillStyle = "#fff6dc";
  ctx.beginPath();
  ctx.arc(20.8 + twitch * 0.4, 9.5, 1.3, 0, Math.PI * 2);
  ctx.arc(25.2 + twitch * 0.4, 9.2, 1.5, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

// VOIDWARDEN // CH-00 BROADCASTER EXECUTIONER AVATAR!
export function buildHDApexVoidWarden(frameIdx = 0) {
  const { c, ctx } = makeHD(46, 56);
  const floatY = frameIdx === 1 ? -1.8 : frameIdx === 2 ? 1.2 : 0;
  groundShadow(ctx, 23, 52, 14, 4, "rgba(255, 32, 72, 0.38)");

  // Broad ominous crimson-rimmed suit cloak
  ctx.fillStyle = "#0c0710";
  ctx.strokeStyle = "#ff3860";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(10, 49 + floatY * 0.4);
  ctx.quadraticCurveTo(9, 25, 17, 23 + floatY);
  ctx.lineTo(29, 23 + floatY);
  ctx.quadraticCurveTo(37, 25, 36, 49 - floatY * 0.4);
  ctx.lineTo(29, 44);
  ctx.lineTo(23, 50);
  ctx.lineTo(17, 44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing golden necktie & VHS tape halo
  ctx.fillStyle = "#e5b63c";
  ctx.beginPath();
  ctx.moveTo(21.5, 25 + floatY); ctx.lineTo(24.5, 25 + floatY);
  ctx.lineTo(25.5, 38 + floatY); ctx.lineTo(23, 42 + floatY); ctx.lineTo(20.5, 38 + floatY);
  ctx.closePath();
  ctx.fill();

  // Sparking rabbit-ear antennas
  ctx.strokeStyle = "#ede2c4";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(19, 9 + floatY); ctx.lineTo(11, 2 + floatY);
  ctx.moveTo(27, 9 + floatY); ctx.lineTo(35, 2 + floatY);
  ctx.stroke();

  // Cracked Sony CRT Head with blazing crimson oscilloscope grin!
  ctx.fillStyle = "#19141d";
  ctx.strokeStyle = "#ff4468";
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.roundRect(11, 8 + floatY, 24, 17, 2.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#26050e";
  ctx.fillRect(13.2, 10.2 + floatY, 19.6, 12.6);
  ctx.fillStyle = "#ff2e58";
  ctx.fillRect(15.5, 13 + floatY, 4.5, 2.5);
  ctx.fillRect(26.0, 13 + floatY, 4.5, 2.5);
  ctx.strokeStyle = "#ffe866";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(15.5, 19.2 + floatY);
  ctx.lineTo(19, 17.5 + floatY);
  ctx.lineTo(23, 20.5 + floatY);
  ctx.lineTo(27, 17.5 + floatY);
  ctx.lineTo(30.5, 19.2 + floatY);
  ctx.stroke();
  return c;
}

// =========================================================================
// 4. BISCUIT (HIGH-FIDELITY ADORABLE MINIATURE BLACK & WHITE POODLE!)
// =========================================================================
export function buildHDPoodle(frameIdx = 0, mode = "right") {
  const { c, ctx } = makeHD(30, 28);
  const flip = mode === "left" || mode === "lightLeft";
  const hasLight = mode === "lightRight" || mode === "lightLeft";
  const hop = frameIdx === 1 ? -1.4 : 0;

  ctx.save();
  if (flip) {
    ctx.translate(30, 0);
    ctx.scale(-1, 1);
  }
  groundShadow(ctx, 15, 24.5, 8.5, 2.6, "rgba(0,0,0,0.45)");

  // Fluffy snow-white curly fleece body + tuxedo charcoal ears & saddle patch!
  ctx.fillStyle = "#fbf6ec";
  ctx.strokeStyle = "#1d1a24";
  ctx.lineWidth = 1.2;
  // Legs
  ctx.fillRect(10, 18.5 + hop * 0.5, 2.8, 5.2);
  ctx.fillRect(17.5, 18.5 - hop * 0.5, 2.8, 5.2);
  // Puff tail
  ctx.beginPath();
  ctx.arc(7.5, 14.5 + hop, 3.0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Body puffs
  ctx.beginPath();
  ctx.ellipse(14.5, 17 + hop, 6.2, 4.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Cute dark charcoal saddle patch
  ctx.fillStyle = "#262530";
  ctx.beginPath();
  ctx.ellipse(13.5, 15.8 + hop, 3.4, 2.5, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Fluffy rounded head + floppy black poodle ear
  ctx.fillStyle = "#fffaf0";
  ctx.beginPath();
  ctx.arc(19.5, 11.2 + hop, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#24222c";
  ctx.beginPath();
  ctx.ellipse(16.6, 12.2 + hop, 2.2, 3.6, 0.25, 0, Math.PI * 2);
  ctx.fill();

  // Shiny expressive eye + boopable nose + yellow bow!
  ctx.fillStyle = "#14111a";
  ctx.beginPath();
  ctx.arc(21.4, 10.6 + hop, 1.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(21.0, 9.8 + hop, 0.7, 0.7);
  ctx.fillStyle = "#1a1418";
  ctx.beginPath();
  ctx.arc(24.4, 12.0 + hop, 1.2, 0, Math.PI * 2);
  ctx.fill();
  // Cute yellow ribbon bow on head
  ctx.fillStyle = "#ffe248";
  ctx.fillRect(18.2, 5.6 + hop, 3.8, 2.0);
  // Red collar + mini golden lantern when assisting!
  ctx.fillStyle = "#d9364a";
  ctx.fillRect(16.8, 15.2 + hop, 5.5, 1.8);
  if (hasLight) {
    ctx.fillStyle = "#fff498";
    ctx.beginPath();
    ctx.arc(22.8, 16.4 + hop, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  return c;
}

// =========================================================================
// 5. DETAILED 1994 HARDWARE PROPS: EXIT CRT TV & PHYSICAL VHS CASSETTE!
// =========================================================================
export function buildHDExitTV(frameIdx = 0, litLevel = 0) {
  const { c, ctx } = makeHD(44, 48);
  groundShadow(ctx, 22, 44.5, 17, 4.2, "rgba(0,0,0,0.65)");

  // Twin chrome rabbit-ear antennas
  ctx.strokeStyle = "#b8c6d8";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(19, 10); ctx.lineTo(10, 2);
  ctx.moveTo(25, 10); ctx.lineTo(34, 2);
  ctx.stroke();

  // Heavy molded 1994 Sony Trinitron cabinet + VCR deck underneath
  const cabG = ctx.createLinearGradient(5, 9, 39, 43);
  cabG.addColorStop(0, "#3a3944");
  cabG.addColorStop(0.5, "#222129");
  cabG.addColorStop(1, "#121116");
  ctx.fillStyle = cabG;
  ctx.strokeStyle = litLevel >= 3 ? "#ffe848" : "#6c6a7a";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(5.5, 9.5, 33, 27, 2.5);
  ctx.fill();
  ctx.stroke();

  // Attached bottom VCR Deck with cassette slot & 3 tape LED pips!
  ctx.fillStyle = "#18171d";
  ctx.beginPath();
  ctx.roundRect(7, 36, 30, 8, 1.2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#08070a";
  ctx.fillRect(10, 38.2, 14, 3.2); // VHS slot
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < litLevel ? "#68ff9e" : "#3a3538";
    ctx.fillRect(26.5 + i * 3, 38.8, 2, 2);
  }

  // Curved Trinitron Phosphor Screen Tube
  const scrG = ctx.createRadialGradient(20, 21, 2, 20, 22, 14);
  if (litLevel >= 3) {
    scrG.addColorStop(0, "#ffffff");
    scrG.addColorStop(0.45, "#68f6ff");
    scrG.addColorStop(1, "#2a56c8");
  } else if (litLevel > 0) {
    scrG.addColorStop(0, "#68e8ff");
    scrG.addColorStop(0.6, "#163878");
    scrG.addColorStop(1, "#08142e");
  } else {
    scrG.addColorStop(0, "#243244");
    scrG.addColorStop(1, "#0b1018");
  }
  ctx.fillStyle = scrG;
  ctx.strokeStyle = "#09080c";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(8.5, 12.5, 22, 19, 2.5);
  ctx.fill();
  ctx.stroke();

  // Animated scanline glint + right-side tuner knobs & speaker grille
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fillRect(9.5, 14 + frameIdx * 4.5, 20, 1.5);
  ctx.fillStyle = "#484856";
  ctx.beginPath();
  ctx.arc(34.5, 16, 1.8, 0, Math.PI * 2);
  ctx.arc(34.5, 21, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#0e0d12";
  for (let gy = 25; gy <= 31; gy += 2) ctx.fillRect(32.5, gy, 4, 1);

  return c;
}

export function buildHDTape(frameIdx = 0) {
  const { c, ctx } = makeHD(24, 18);
  const glow = frameIdx === 1 ? "#7cf6ff" : "#ffe848";
  // Physical 1994 VHS Cassette pickup with twin white spools & cream paper sticker!
  ctx.fillStyle = "#1d1b22";
  ctx.strokeStyle = glow;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.roundRect(2, 2.5, 20, 13, 1.5);
  ctx.fill();
  ctx.stroke();
  // Spool window
  ctx.fillStyle = "#0a090d";
  ctx.fillRect(5, 4.2, 14, 4.2);
  ctx.fillStyle = "#f4ebd0";
  ctx.beginPath();
  ctx.arc(8.2, 6.3, 1.7, 0, Math.PI * 2);
  ctx.arc(15.8, 6.3, 1.7, 0, Math.PI * 2);
  ctx.fill();
  // Cream adhesive sticker with red TDK top bar
  ctx.fillStyle = "#efe3c2";
  ctx.fillRect(4.5, 9.6, 15, 4.4);
  ctx.fillStyle = "#cf3147";
  ctx.fillRect(4.5, 9.6, 15, 1.5);
  return c;
}

// =========================================================================
// 6. REMAINING HIGH-FIDELITY ENTITIES, BIG BADS & PICKUPS (3x SUPERSAMPLED!)
// =========================================================================

// DULLER: Tall Featureless Porcelain-Slate Mannequin with eerie violet chromatic shadow
export function buildHDDuller(frameIdx = 0) {
  const { c, ctx } = makeHD(32, 40);
  const sway = frameIdx === 1 ? 1.5 : frameIdx === 2 ? -1.5 : 0;
  groundShadow(ctx, 16, 36, 8.5, 2.8, "rgba(116, 62, 224, 0.36)");

  // Long unnerving limbs
  ctx.strokeStyle = "#161224";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(12, 16); ctx.lineTo(7 + sway, 29);
  ctx.moveTo(20, 16); ctx.lineTo(25 - sway, 29);
  ctx.moveTo(13.5, 26); ctx.lineTo(12.2, 36);
  ctx.moveTo(18.5, 26); ctx.lineTo(19.8, 36);
  ctx.stroke();
  ctx.strokeStyle = "#8a8ea2";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Sculpted matte slate torso
  const tG = ctx.createLinearGradient(11, 13, 21, 28);
  tG.addColorStop(0, "#a8adc2");
  tG.addColorStop(0.55, "#676b7e");
  tG.addColorStop(1, "#393b4a");
  ctx.fillStyle = tG;
  ctx.strokeStyle = "#b874ff";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.roundRect(11.5, 13.5, 9, 14, 3);
  ctx.fill();
  ctx.stroke();

  // Smooth featureless porcelain head with subtle sunken shadow
  const hG = ctx.createRadialGradient(14.5, 7.2, 1, 16, 9, 6);
  hG.addColorStop(0, "#d6dae8");
  hG.addColorStop(0.65, "#8b90a4");
  hG.addColorStop(1, "#454858");
  ctx.fillStyle = hG;
  ctx.strokeStyle = "#1a1728";
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.ellipse(16, 8.8, 4.6, 5.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(22, 18, 36, 0.28)";
  ctx.fillRect(13.5, 7.8, 5, 1.6);
  return c;
}

// FACELING: Tailored 1994 Trenchcoat Humanoid with uncannily smooth blank face
export function buildHDFaceling(frameIdx = 0) {
  const { c, ctx } = makeHD(34, 38);
  const step = frameIdx === 1 ? 1.5 : frameIdx === 2 ? -1.5 : 0;
  groundShadow(ctx, 17, 34, 9.5, 2.8, "rgba(0,0,0,0.52)");

  // Dark slacks & dress shoes
  ctx.fillStyle = "#22202a";
  ctx.fillRect(12.2, 26 + step * 0.4, 3.6, 8);
  ctx.fillRect(18.2, 26 - step * 0.4, 3.6, 8);

  // Shaded beige-taupe 1994 detective trenchcoat with lapels & magenta rim
  const cG = ctx.createLinearGradient(10, 14, 24, 28);
  cG.addColorStop(0, "#c8baa4");
  cG.addColorStop(0.55, "#8e7f6d");
  cG.addColorStop(1, "#54483d");
  ctx.fillStyle = cG;
  ctx.strokeStyle = "#1a141c";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.roundRect(10.5, 14.5, 13, 13.5, [4, 4, 2, 2]);
  ctx.fill();
  ctx.stroke();
  // Collar & dark necktie
  ctx.fillStyle = "#f2ebe0";
  ctx.beginPath();
  ctx.moveTo(14.5, 14.8); ctx.lineTo(19.5, 14.8); ctx.lineTo(17, 20); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#c82e68";
  ctx.fillRect(16.2, 15.8, 1.6, 8.5);
  // Subtle magenta anomaly outline
  ctx.strokeStyle = "rgba(255, 76, 184, 0.72)";
  ctx.lineWidth = 0.9;
  ctx.strokeRect(10.2, 14.2, 13.6, 14.1);

  // Completely blank sculpted oval head (uncanny valley!)
  const hG = ctx.createRadialGradient(15.5, 8, 1, 17, 9.5, 6);
  hG.addColorStop(0, "#f2dec8");
  hG.addColorStop(0.7, "#ccb398");
  hG.addColorStop(1, "#8c725a");
  ctx.fillStyle = hG;
  ctx.strokeStyle = "#1b141a";
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.ellipse(17, 9.2, 4.8, 5.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  return c;
}

// WRETCH: Gaunt Crimson-Ash Horror Crawler with razor claws & blazing amber eyes
export function buildHDWretch(frameIdx = 0) {
  const { c, ctx } = makeHD(36, 36);
  const jit = frameIdx === 1 ? 1.5 : frameIdx === 2 ? -1.5 : 0;
  groundShadow(ctx, 18, 31.5, 11, 3.2, "rgba(255, 32, 68, 0.34)");

  // Hunched gaunt ribcage silhouette
  const bG = ctx.createRadialGradient(16, 15, 2, 18, 19, 12);
  bG.addColorStop(0, "#8f4650");
  bG.addColorStop(0.55, "#4d1e26");
  bG.addColorStop(1, "#1e090e");
  ctx.fillStyle = bG;
  ctx.strokeStyle = "#ff2e52";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(18, 19, 7.8, 8.6, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Reaching clawed limbs
  ctx.strokeStyle = "#2b0d14";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(11, 16); ctx.lineTo(5, 23 + jit);
  ctx.moveTo(25, 16); ctx.lineTo(31, 23 - jit);
  ctx.moveTo(14, 26); ctx.lineTo(11.5, 32);
  ctx.moveTo(22, 26); ctx.lineTo(24.5, 32);
  ctx.stroke();

  // Snarling gaunt head with blazing eyes & dark shriek jaw
  ctx.fillStyle = "#7a3b42";
  ctx.strokeStyle = "#16060a";
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.ellipse(18, 11 + jit * 0.3, 5.2, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ffe866";
  ctx.fillRect(15.2, 9.6, 2.0, 2.0);
  ctx.fillRect(19.0, 9.6, 2.0, 2.0);
  ctx.fillStyle = "#120307";
  ctx.beginPath();
  ctx.ellipse(18, 13.8, 2.6, 1.5, 0, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

// BIG BAD #2: THE MIMIC (Towering Cracked-Porcelain Uncanny Stalker!)
export function buildHDApexMimic(frameIdx = 0) {
  const { c, ctx } = makeHD(48, 58);
  const tw = frameIdx === 1 ? 2.0 : frameIdx === 2 ? -2.0 : 0;
  groundShadow(ctx, 24, 53, 15, 4.2, "rgba(255, 164, 36, 0.36)");

  // Long jointed stalking limbs
  ctx.strokeStyle = "#181518";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(19, 39); ctx.lineTo(16 + tw * 0.4, 53);
  ctx.moveTo(29, 39); ctx.lineTo(32 - tw * 0.4, 53);
  ctx.moveTo(15, 22); ctx.lineTo(6 + tw, 34); ctx.lineTo(9 - tw * 0.5, 46);
  ctx.moveTo(33, 22); ctx.lineTo(42 - tw, 34); ctx.lineTo(39 + tw * 0.5, 46);
  ctx.stroke();

  // Elongated tattered olive-charcoal coat with amber/violet rim light
  const coatG = ctx.createLinearGradient(14, 18, 34, 42);
  coatG.addColorStop(0, "#5b5548");
  coatG.addColorStop(0.55, "#2f2c26");
  coatG.addColorStop(1, "#161412");
  ctx.fillStyle = coatG;
  ctx.strokeStyle = "#ffaa28";
  ctx.lineWidth = 1.45;
  ctx.beginPath();
  ctx.roundRect(15, 19, 18, 23, 3);
  ctx.fill();
  ctx.stroke();

  // Tilted fractured pale porcelain mimic-mask with glowing amber radio-slit mouth!
  ctx.save();
  ctx.translate(24 + tw * 0.4, 12.5);
  ctx.rotate(tw * 0.06);
  const mG = ctx.createRadialGradient(-2, -2, 1, 0, 0, 9);
  mG.addColorStop(0, "#f5eee0");
  mG.addColorStop(0.7, "#c9beac");
  mG.addColorStop(1, "#7b7064");
  ctx.fillStyle = mG;
  ctx.strokeStyle = "#c45cff";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 7.2, 8.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Diagonal fracture crack
  ctx.strokeStyle = "#1a131c";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-3.2, -7.8); ctx.lineTo(0.8, -1.2); ctx.lineTo(-1.5, 6.8);
  ctx.stroke();
  // Misaligned hollow staring eyes + voice-box radio grin
  ctx.fillStyle = "#09060e";
  ctx.fillRect(-4.2, -3.0, 2.8, 2.4);
  ctx.fillRect(1.5, -1.6, 3.0, 2.8);
  ctx.fillStyle = "#fff4a8";
  ctx.fillRect(-3.3, -2.2, 1.1, 1.1);
  ctx.fillRect(2.4, -0.7, 1.1, 1.1);
  ctx.fillStyle = "#16070f";
  ctx.fillRect(-4.0, 2.6, 8.0, 2.8);
  ctx.fillStyle = "#ffaa24";
  ctx.fillRect(-2.8, 3.6, 5.6, 1.0);
  ctx.restore();
  return c;
}

// BIG BAD #3: THE PARTYGOER KING (=) with shaded crimson balloon!
export function buildHDApexPartyhost(frameIdx = 0) {
  const { c, ctx } = makeHD(48, 58);
  const sw = frameIdx === 1 ? 1.8 : frameIdx === 2 ? -1.8 : 0;
  groundShadow(ctx, 24, 53, 14, 4, "rgba(255, 56, 184, 0.36)");

  // Limbs
  ctx.strokeStyle = "#6c591e";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(16, 22); ctx.lineTo(9 + sw, 41);
  ctx.moveTo(32, 22); ctx.lineTo(39 - sw, 38);
  ctx.moveTo(20, 42); ctx.lineTo(18.5, 53);
  ctx.moveTo(28, 42); ctx.lineTo(29.5, 53);
  ctx.stroke();

  // Tall leathery mustard Partygoer torso + head
  const pG = ctx.createLinearGradient(14, 12, 34, 44);
  pG.addColorStop(0, "#d8bd52");
  pG.addColorStop(0.55, "#9e852e");
  pG.addColorStop(1, "#5c4a16");
  ctx.fillStyle = pG;
  ctx.strokeStyle = "#ff38b8";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(15.5, 17, 17, 26, 4);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(24, 14, 7.8, 7.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Iconic blood-red "=)" smiley face!
  ctx.fillStyle = "#b81024";
  ctx.fillRect(20.2, 10.2, 2.2, 3.6);
  ctx.fillRect(25.6, 10.2, 2.2, 3.6);
  ctx.strokeStyle = "#b81024";
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(24, 15, 4.4, 0.16 * Math.PI, 0.84 * Math.PI);
  ctx.stroke();

  // Glossy floating crimson balloon on string
  const by = 9 + sw * 0.7;
  ctx.strokeStyle = "rgba(255, 245, 228, 0.8)";
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(39 - sw, 38); ctx.lineTo(41, by + 6);
  ctx.stroke();
  const balG = ctx.createRadialGradient(39.2, by - 2, 1, 41, by, 6);
  balG.addColorStop(0, "#ff7888");
  balG.addColorStop(0.5, "#e01e36");
  balG.addColorStop(1, "#700a18");
  ctx.fillStyle = balG;
  ctx.strokeStyle = "#22060c";
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.ellipse(41, by, 4.8, 5.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  return c;
}

// SHIVERING POODLE RUNT (LV03 Rescue!)
export function buildHDPoodleRunt(frameIdx = 0) {
  const { c, ctx } = makeHD(28, 26);
  const sh = frameIdx === 1 ? -0.9 : frameIdx === 2 ? 0.9 : 0;
  groundShadow(ctx, 14, 21.5, 8.5, 2.5, "rgba(0,0,0,0.45)");
  ctx.fillStyle = "#201e2a";
  ctx.strokeStyle = "#0e0c14";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(13 + sh, 16.5, 6.8, 4.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#faf6ee";
  ctx.beginPath();
  ctx.ellipse(12.2 + sh, 15.2, 4.2, 2.8, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(18.2 + sh, 12.2, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#1c1a26";
  ctx.beginPath();
  ctx.ellipse(15.2 + sh, 13.0, 1.8, 3.0, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#100e18";
  ctx.beginPath();
  ctx.arc(19.6 + sh, 11.8, 1.2, 0, Math.PI * 2);
  ctx.arc(22.0 + sh, 13.2, 1.0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(19.2 + sh, 11.0, 0.6, 0.6);
  return c;
}

// HIGH-FIDELITY PICKUPS: Almond Water, Dynamo Battery, Heart-Up Medkit, Dog Treat Bone, Terminal!
export function buildHDAlmondWater(frameIdx = 0) {
  const { c, ctx } = makeHD(22, 26);
  groundShadow(ctx, 11, 22.8, 6.5, 2.0, "rgba(56, 232, 255, 0.42)");
  const g = ctx.createLinearGradient(5, 8, 17, 22);
  g.addColorStop(0, "#b8fbff");
  g.addColorStop(0.5, "#36d8f8");
  g.addColorStop(1, "#126eb8");
  ctx.fillStyle = g;
  ctx.strokeStyle = "#0b1a2e";
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.roundRect(5.5, 8.5, 11, 13.5, 2.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#d8fbff";
  ctx.fillRect(8, 5.5, 6, 3.2);
  ctx.strokeRect(8, 5.5, 6, 3.2);
  ctx.fillStyle = "#ff4238";
  ctx.fillRect(7.6, 2.8, 6.8, 2.8);
  // Cream ALMOND label + glass specular highlight
  ctx.fillStyle = "#fff0b8";
  ctx.fillRect(6.2, 12.2, 9.6, 5.2);
  ctx.fillStyle = "#c8381c";
  ctx.fillRect(7.8, 14.2, 6.4, 1.4);
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.fillRect(7.0, 9.6, 1.4, 10.5);
  return c;
}

export function buildHDBattery(frameIdx = 0) {
  const { c, ctx } = makeHD(22, 24);
  groundShadow(ctx, 11, 21, 6.5, 2, "rgba(255, 226, 56, 0.42)");
  ctx.fillStyle = "#e6eef8";
  ctx.fillRect(8.5, 3.5, 5, 2.6);
  const bG = ctx.createLinearGradient(6, 6, 16, 20);
  bG.addColorStop(0, "#ffd448");
  bG.addColorStop(0.45, "#e08418");
  bG.addColorStop(0.46, "#2c2a3a");
  bG.addColorStop(1, "#12101a");
  ctx.fillStyle = bG;
  ctx.strokeStyle = frameIdx === 1 ? "#fff48a" : "#0e0c14";
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.roundRect(6, 6, 10, 14.5, 1.8);
  ctx.fill();
  ctx.stroke();
  // Crisp neon lightning bolt
  ctx.fillStyle = "#62ff96";
  ctx.beginPath();
  ctx.moveTo(12, 8.2); ctx.lineTo(8.8, 13.4); ctx.lineTo(11.2, 13.4);
  ctx.lineTo(10.0, 18.0); ctx.lineTo(13.4, 12.2); ctx.lineTo(11.0, 12.2);
  ctx.closePath();
  ctx.fill();
  return c;
}

export function buildHDHeartUp(frameIdx = 0) {
  const { c, ctx } = makeHD(26, 26);
  groundShadow(ctx, 13, 22, 8, 2.4, "rgba(255, 56, 92, 0.44)");
  ctx.fillStyle = "#f8f4ec";
  ctx.strokeStyle = frameIdx === 1 ? "#ffe866" : "#ff2e4e";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(4.5, 6, 17, 14, 2.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ff2448";
  ctx.fillRect(11.1, 8.5, 3.8, 9.0);
  ctx.fillRect(8.5, 11.1, 9.0, 3.8);
  ctx.fillStyle = "#ffe866";
  ctx.fillRect(12.2, 12.2, 1.6, 1.6);
  return c;
}

export function buildHDDogTreat(frameIdx = 0) {
  const { c, ctx } = makeHD(22, 18);
  groundShadow(ctx, 11, 14.5, 6.8, 2.2, "rgba(0,0,0,0.4)");
  ctx.fillStyle = "#f5c462";
  ctx.strokeStyle = "#522c10";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(5.5, 7, 2.5, 0, Math.PI * 2);
  ctx.arc(5.5, 11, 2.5, 0, Math.PI * 2);
  ctx.arc(16.5, 7, 2.5, 0, Math.PI * 2);
  ctx.arc(16.5, 11, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(5.5, 7.2, 11, 3.6);
  ctx.fillStyle = "#fff4be";
  ctx.fillRect(7.5, 7.8, 7, 1.3);
  return c;
}

export function buildHDTerminal(frameIdx = 0) {
  const { c, ctx } = makeHD(32, 32);
  groundShadow(ctx, 16, 28.5, 11, 3, "rgba(0,0,0,0.52)");
  // Retro 1994 beige/slate CRT workstation monitor + keyboard pedestal
  ctx.fillStyle = "#7a7672";
  ctx.strokeStyle = "#16141c";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(7, 21, 18, 7, 1.5);
  ctx.fill();
  ctx.stroke();
  const mG = ctx.createLinearGradient(4, 4, 28, 22);
  mG.addColorStop(0, "#4c4a58");
  mG.addColorStop(1, "#22202a");
  ctx.fillStyle = mG;
  ctx.beginPath();
  ctx.roundRect(4.5, 4.5, 23, 17, 2.2);
  ctx.fill();
  ctx.stroke();
  // Glowing cyan phosphor screen with scrolling telemetry lines
  ctx.fillStyle = "#0a2234";
  ctx.fillRect(7, 7, 18, 12);
  ctx.fillStyle = "#5ef4ff";
  ctx.fillRect(8.5, 8.8, 11, 1.5);
  ctx.fillStyle = "#ffe866";
  ctx.fillRect(8.5, 11.6, 14, 1.3);
  ctx.fillStyle = frameIdx === 1 ? "#74ff9e" : "#5ef4ff";
  ctx.fillRect(8.5, 14.4, 8, 1.3);
  return c;
}

