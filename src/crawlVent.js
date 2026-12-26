// BACKROOMED — OVER-THE-SHOULDER FIRST-PERSON 3D CRAWL-VENT ENGINE & WALL-HAZARD PUZZLES
// Seamlessly switches perspective when crawling through marked metal air-duct doorways between rooms:
// 1-point 3D ribbed duct, Bold Angular Ink over-the-shoulder hooded hero + Biscuit foreground,
// protruding wall pipes, dangling sparking wires, interactive fuse-latch gates, and bonus coins!

function poly(ctx, pts, fill, stroke = null, lw = 1.4) {
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]);
    else ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function makeVentRng(seed) {
  let s = (seed >>> 0) || 1337;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createCrawlVent(fromRoom, toRoom, dir, floorNum = 0) {
  const seed = ((fromRoom.gx + 11) * 73856093) ^ ((toRoom.gy + 19) * 19349663) ^ ((floorNum + 3) * 83492791);
  const rng = makeVentRng(seed);
  const length = 14.5 + Math.min(4.5, floorNum * 0.35);

  const items = [];
  let z = 3.2;
  let lastSide = rng() < 0.5 ? -1 : 1;
  let hasPuzzle = false;

  while (z < length - 2.4) {
    // Mid-duct interactive Fuse-Latch Micro-Puzzle!
    if (!hasPuzzle && z > length * 0.48) {
      hasPuzzle = true;
      const openSide = rng() < 0.5 ? -0.64 : 0.64; // narrow crawl gap if you don't zap the switch
      const fuseX = -openSide * 0.72;              // glowing cyan fuse switch on the locked side!
      items.push({
        kind: "fuse_gate",
        z,
        openSide,
        fuseX,
        opened: false,
        openAnim: 0,
        lightCharge: 0,
        hit: false,
      });
      z += 2.7;
      continue;
    }

    // Alternate protruding pipes & dangling exposed wires sticking out of walls!
    const roll = rng();
    const side = rng() < 0.72 ? -lastSide : lastSide;
    lastSide = side;

    if (roll < 0.56) {
      // Heavy copper/iron steam pipe protruding out of Left or Right wall!
      items.push({
        kind: side < 0 ? "pipe_left" : "pipe_right",
        z,
        side,
        reach: 0.22 + rng() * 0.14, // protrudes past center slightly, leaving clear weave space on opposite side!
        hit: false,
      });
      // Tuck a shiny bonus coin on the daring open side!
      if (rng() < 0.65) {
        items.push({
          kind: "coin",
          z: z + 0.15,
          x: -side * 0.58,
          collected: false,
        });
      }
    } else {
      // Dangling sparking ceiling conduit / jagged metal vent strut sticking down from top-side!
      const hx = side * (0.28 + rng() * 0.28);
      items.push({
        kind: "wire_top",
        z,
        x: hx,
        halfW: 0.34,
        hit: false,
      });
      if (rng() < 0.55) {
        items.push({
          kind: "coin",
          z: z + 0.2,
          x: -side * 0.54,
          collected: false,
        });
      }
    }

    z += 2.05 + rng() * 0.75;
  }

  return {
    active: true,
    done: false,
    fromRoom,
    toRoom,
    dir,
    floorNum,
    length,
    dist: 0,
    speed: 2.85,
    px: 0,        // horizontal position in duct [-0.82 .. +0.82]
    pvx: 0,
    rollTimer: 0, // brief side-scoot dash i-frames
    rollDir: 0,
    rollCd: 0,
    invuln: 0.45,
    hits: 0,
    coins: 0,
    puzzlesSolved: 0,
    crawlPhase: 0,
    stepCd: 0.24,
    flashMsg: "",
    flashColor: "#ffe866",
    flashTimer: 0,
    sparks: [],
    scurryZ: length * 0.62, // eerie shadow scurry past far grate!
    scurryX: -1.4,
    pulseFlash: 0,
    items,
  };
}

export function triggerCrawlVentPulse(cv, audio, helpers) {
  if (!cv || !cv.active || cv.done) return false;
  cv.pulseFlash = 0.26;
  if (audio) audio.playPulse();

  let hitSwitch = false;
  for (const it of cv.items) {
    if (it.kind === "fuse_gate" && !it.opened) {
      const dz = it.z - cv.dist;
      if (dz > 0.2 && dz < 4.6) {
        it.opened = true;
        cv.puzzlesSolved++;
        cv.coins += 5;
        cv.flashMsg = "FUSE LATCH POPPED! +5¢";
        cv.flashColor = "#58f5ff";
        cv.flashTimer = 1.2;
        hitSwitch = true;
        if (audio) audio.playPickup(false);
        if (helpers && helpers.triggerHaptic) helpers.triggerHaptic("pickup");
        // Spawn bright cyan sparks in 3D space
        for (let k = 0; k < 10; k++) {
          cv.sparks.push({
            x: it.fuseX,
            y: -0.1,
            vx: (Math.random() - 0.5) * 1.4,
            vy: (Math.random() - 0.5) * 1.4,
            life: 0.45,
            col: k % 2 ? "#58f5ff" : "#ffe866",
          });
        }
      }
    }
  }
  return hitSwitch;
}

export function triggerCrawlVentDash(cv, moveX, audio, helpers) {
  if (!cv || !cv.active || cv.done || cv.rollCd > 0) return false;
  cv.rollDir = moveX !== 0 ? Math.sign(moveX) : (cv.px >= 0 ? -1 : 1);
  cv.rollTimer = 0.26;
  cv.rollCd = 0.62;
  cv.invuln = Math.max(cv.invuln, 0.32);
  if (audio) audio.playDash();
  if (helpers && helpers.triggerHaptic) helpers.triggerHaptic("dash");
  return true;
}

export function updateCrawlVent(dt, cv, input, state, audio, helpers) {
  if (!cv || !cv.active || cv.done) return;

  cv.invuln = Math.max(0, cv.invuln - dt);
  cv.rollCd = Math.max(0, cv.rollCd - dt);
  cv.pulseFlash = Math.max(0, cv.pulseFlash - dt);
  cv.flashTimer = Math.max(0, cv.flashTimer - dt);

  // Smooth over-the-shoulder weaving left/right (plus optional roll-scoot!)
  if (cv.rollTimer > 0) {
    cv.rollTimer -= dt;
    cv.px += cv.rollDir * 3.1 * dt;
  } else {
    const targetVx = input.ix * 2.15;
    cv.pvx += (targetVx - cv.pvx) * Math.min(1, dt * 14);
    cv.px += cv.pvx * dt;
  }
  cv.px = Math.max(-0.80, Math.min(0.80, cv.px));

  // Forward crawl pace: auto-crawls smoothly so mobile players can focus on weaving;
  // pushing UP speeds up, pulling DOWN slows down carefully to line up with hazards!
  const speedMul = input.iy < -0.25 ? 1.38 : input.iy > 0.35 ? 0.58 : 1.0;
  const curSpeed = cv.speed * speedMul;
  cv.dist += curSpeed * dt;
  cv.crawlPhase += dt * curSpeed * 3.2;

  // Tactile echoing metallic crawl footsteps inside the air duct!
  cv.stepCd -= dt * speedMul;
  if (cv.stepCd <= 0) {
    cv.stepCd = 0.30;
    if (audio && audio.playMetalStep) audio.playMetalStep(false);
  }

  // Eerie distant shadow scurry across far grate!
  if (cv.dist > cv.length * 0.22 && cv.scurryX < 1.8) {
    cv.scurryX += dt * 2.1;
  }

  // Update 3D spark bursts
  for (let i = cv.sparks.length - 1; i >= 0; i--) {
    const sp = cv.sparks[i];
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    sp.life -= dt;
    if (sp.life <= 0) cv.sparks.splice(i, 1);
  }

  // Check collisions, fuse flashlight-triggers & bonus coin pickups!
  for (const it of cv.items) {
    const dz = it.z - cv.dist;

    if (it.kind === "fuse_gate") {
      if (it.opened) {
        it.openAnim = Math.min(1, it.openAnim + dt * 4.5);
      } else if (input.lightHeld && dz > 0.3 && dz < 4.5 && Math.abs(cv.px - it.fuseX) < 0.48) {
        // Shining the crank flashlight right onto the fuse switch also pops it!
        it.lightCharge += dt;
        if (it.lightCharge >= 0.22) {
          triggerCrawlVentPulse(cv, audio, helpers);
        }
      }
      // Hit check right as we pass through gate plane
      if (!it.opened && !it.hit && dz < 0.24 && dz > -0.24) {
        const throughGap = Math.abs(cv.px - it.openSide) < 0.36;
        if (!throughGap && cv.invuln <= 0) {
          it.hit = true;
          it.opened = true; // bash through after taking a scrape so player NEVER gets stuck!
          cv.hits++;
          cv.invuln = 1.1;
          cv.flashMsg = "CLANG! SCRAPED LOUVER!";
          cv.flashColor = "#ff4a64";
          cv.flashTimer = 1.0;
          if (state) { state.shake = 7; state.flash = 0.55; }
          if (audio) audio.playMetalLand(240, false);
          if (helpers && helpers.onVentScrape) helpers.onVentScrape();
        }
      }
      continue;
    }

    if (it.kind === "coin") {
      if (!it.collected && Math.abs(dz) < 0.42 && Math.abs(cv.px - it.x) < 0.44) {
        it.collected = true;
        cv.coins += 2;
        if (audio) audio.playPickup(false);
        if (helpers && helpers.triggerHaptic) helpers.triggerHaptic("pickup");
      }
      continue;
    }

    if (!it.hit && dz < 0.22 && dz > -0.22 && cv.invuln <= 0) {
      let collided = false;
      if (it.kind === "pipe_left") {
        // Left pipe blocks [-1.0 .. +reach]
        collided = cv.px < it.reach;
      } else if (it.kind === "pipe_right") {
        // Right pipe blocks [-reach .. +1.0]
        collided = cv.px > -it.reach;
      } else if (it.kind === "wire_top") {
        collided = Math.abs(cv.px - it.x) < it.halfW;
      }
      if (collided) {
        it.hit = true;
        cv.hits++;
        cv.invuln = 1.1;
        cv.flashMsg = it.kind === "wire_top" ? "ZAP! LIVE WIRE!" : "CLANG! WALL PIPE!";
        cv.flashColor = "#ff4a64";
        cv.flashTimer = 1.0;
        if (state) { state.shake = 8; state.flash = 0.6; }
        if (audio) audio.playMetalLand(240, false);
        for (let k = 0; k < 8; k++) {
          cv.sparks.push({ x: cv.px, y: 0.1, vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 1.6, life: 0.35, col: "#ffaa38" });
        }
        if (helpers && helpers.onVentScrape) helpers.onVentScrape();
      }
    }
  }

  // Reached the exit grate!
  if (cv.dist >= cv.length) {
    cv.done = true;
    cv.active = false;
  }
}

export function renderCrawlVent(ctx, W, H, cv, state, time) {
  if (!cv) return;
  ctx.save();

  // Base obsidian shadow void
  ctx.fillStyle = "#06050c";
  ctx.fillRect(0, 0, W, H);

  // Subtle camera roll & breathing sway as you crawl over-the-shoulder!
  const bobY = Math.sin(cv.crawlPhase) * 2.8;
  const leanX = cv.px * 26;
  const vpX = W * 0.5 - leanX * 0.58;
  const vpY = H * 0.44 + bobY;
  const halfW0 = W * 0.56;
  const halfH0 = H * 0.54;

  // Perspective projector: z in [0.05 .. 7.5] -> screen box rect
  const proj = (z) => {
    const k = 1 / (0.18 + Math.max(0.02, z) * 0.55);
    const rx = halfW0 * k;
    const ry = halfH0 * k;
    return {
      x0: vpX - rx,
      x1: vpX + rx,
      y0: vpY - ry,
      y1: vpY + ry,
      w: rx * 2,
      h: ry * 2,
      k,
    };
  };

  // 1. 3D RIBBED VENTILATION SHAFT WALLS (back-to-front segments!)
  const maxViewZ = 7.2;
  const segStep = 0.9;
  const firstRib = Math.floor(cv.dist / segStep) * segStep;

  // Far illuminated destination room doorway glow at back of shaft
  const exitDz = Math.max(0.15, cv.length - cv.dist);
  const farR = proj(Math.min(maxViewZ, exitDz));
  const destPal = (cv.toRoom && cv.toRoom.palette) || { floorA: "#d8b44c", doorGlow: "#ffe28a" };
  ctx.fillStyle = "#0e0c18";
  ctx.fillRect(farR.x0, farR.y0, farR.w, farR.h);

  // Draw alternating ribbed cel-shaded metal panels from far -> near
  for (let i = 8; i >= 0; i--) {
    const zNear = (firstRib + i * segStep) - cv.dist;
    const zFar = zNear + segStep;
    if (zFar <= 0.08 || zNear > maxViewZ) continue;
    const a = proj(Math.max(0.06, zNear));
    const b = proj(Math.min(maxViewZ + 0.5, zFar));
    const ribIdx = Math.round((firstRib + i * segStep) / segStep);
    const shade = Math.max(0.15, 1 - Math.max(0, zNear) / (maxViewZ + 0.8));
    const alt = ribIdx % 2 === 0;

    // Ceiling face
    poly(ctx, [[a.x0, a.y0], [a.x1, a.y0], [b.x1, b.y0], [b.x0, b.y0]], alt ? "#151828" : "#101320", "#06070d", 1.1);
    // Floor metal grate face
    poly(ctx, [[a.x0, a.y1], [a.x1, a.y1], [b.x1, b.y1], [b.x0, b.y1]], alt ? "#1b2030" : "#141826", "#06070d", 1.1);
    // Left steel wall (subtle cyan rim tint!)
    poly(ctx, [[a.x0, a.y0], [b.x0, b.y0], [b.x0, b.y1], [a.x0, a.y1]], alt ? "#22293e" : "#181d2e", "#06070d", 1.2);
    // Right steel wall (stark darker ink shadow half!)
    poly(ctx, [[a.x1, a.y0], [b.x1, b.y0], [b.x1, b.y1], [a.x1, a.y1]], alt ? "#131624" : "#0d101b", "#06070d", 1.2);

    // Overhead recessed fluorescent vent light strip every 2nd rib!
    if (alt && shade > 0.25) {
      const lx0 = a.x0 + a.w * 0.32, lx1 = a.x0 + a.w * 0.68;
      const rx0 = b.x0 + b.w * 0.32, rx1 = b.x0 + b.w * 0.68;
      const flk = Math.sin(time * 18 + ribIdx * 3) > 0.94 ? 0.35 : 1.0;
      poly(ctx, [[lx0, a.y0 + 1], [lx1, a.y0 + 1], [rx1, b.y0 + 1], [rx0, b.y0 + 1]], `rgba(196, 244, 255, ${(0.55 * shade * flk).toFixed(2)})`);
      // Floor grate reflection
      poly(ctx, [[lx0, a.y1 - 1], [lx1, a.y1 - 1], [rx1, b.y1 - 1], [rx0, b.y1 - 1]], `rgba(92, 210, 255, ${(0.14 * shade * flk).toFixed(2)})`);
    }
  }

  // Far exit vent louvers glowing warmly with the destination room's color!
  if (exitDz < maxViewZ + 1.5) {
    const er = proj(Math.max(0.12, exitDz));
    const g = ctx.createRadialGradient(vpX, vpY, 2, vpX, vpY, Math.max(14, er.w * 1.1));
    g.addColorStop(0, "rgba(255, 232, 152, 0.92)");
    g.addColorStop(0.5, "rgba(116, 234, 255, 0.38)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(er.x0 - er.w, er.y0 - er.h, er.w * 3, er.h * 3);

    ctx.fillStyle = destPal.doorGlow || "#ffe28a";
    ctx.fillRect(er.x0 + 2, er.y0 + 2, Math.max(4, er.w - 4), Math.max(4, er.h - 4));
    // Horizontal dark metal exit vent slats
    ctx.fillStyle = "#0a0914";
    for (let s = 1; s <= 4; s++) {
      const sy = er.y0 + (er.h * s) / 5;
      ctx.fillRect(er.x0 + 1, sy, Math.max(4, er.w - 2), Math.max(1.2, er.h * 0.06));
    }
    // Creepy brief Bacteria silhouette darting past the glowing exit grate!
    if (cv.scurryX > -1.0 && cv.scurryX < 1.2) {
      const sx = vpX + cv.scurryX * er.w * 0.6;
      poly(ctx, [[sx, er.y0 + er.h * 0.15], [sx + er.w * 0.14, er.y0 + er.h * 0.5], [sx + er.w * 0.06, er.y1], [sx - er.w * 0.08, er.y1]], "#05040a", "#ff3248", 1);
    }
  }

  // 2. SORT & RENDER 3D PROTRUDING WALL OBSTACLES, FUSE GATES & BONUS COINS (far -> near!)
  const visible = cv.items
    .map((it) => ({ it, dz: it.z - cv.dist }))
    .filter((o) => o.dz > 0.06 && o.dz < maxViewZ)
    .sort((a, b) => b.dz - a.dz);

  for (const { it, dz } of visible) {
    const r = proj(dz);
    const nearWarn = dz < 2.1;

    if (it.kind === "pipe_left" || it.kind === "pipe_right") {
      // BOLD ANGULAR INK COPPER/IRON PIPE STICKING OUT OF THE WALL!
      const isL = it.kind === "pipe_left";
      const pipeH = Math.max(6, r.h * 0.34);
      const py = r.y0 + r.h * 0.44;
      const tipX = vpX + (isL ? it.reach : -it.reach) * (r.w * 0.5);
      const wallX = isL ? r.x0 : r.x1;
      const px0 = Math.min(wallX, tipX);
      const pw = Math.abs(tipX - wallX);

      // Stark black ink silhouette + cel-shaded rusted copper bevel + amber rim!
      ctx.fillStyle = "#07060d";
      ctx.fillRect(px0 - 2, py - 2, pw + 4, pipeH + 4);
      ctx.fillStyle = nearWarn ? "#d95428" : "#9c4828";
      ctx.fillRect(px0, py, pw, pipeH);
      ctx.fillStyle = "#140c16";
      ctx.fillRect(px0, py + pipeH * 0.56, pw, pipeH * 0.44);
      ctx.fillStyle = nearWarn ? "#ffe266" : "#ffaa54";
      ctx.fillRect(px0, py, pw, Math.max(1.5, pipeH * 0.18));
      // Bolted flange cap at protruding tip
      const capW = Math.max(3, r.w * 0.055);
      ctx.fillStyle = "#07060d";
      ctx.fillRect(tipX - capW * 0.5, py - 3, capW, pipeH + 6);
      ctx.fillStyle = "#ff4252";
      ctx.fillRect(tipX - capW * 0.3, py - 1, capW * 0.6, pipeH + 2);
      // Hissing steam puff jetting off tip!
      const puff = 0.5 + 0.5 * Math.sin(time * 14 + it.z);
      ctx.fillStyle = `rgba(235, 248, 255, ${(0.28 * puff).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(tipX + (isL ? 5 : -5), py + pipeH * 0.4, Math.max(2, pipeH * 0.32), 0, Math.PI * 2);
      ctx.fill();
    } else if (it.kind === "wire_top") {
      // DANGLING SPARKING LIVE CONDUIT FROM CEILING!
      const cx = vpX + it.x * (r.w * 0.5);
      const wireW = Math.max(5, r.w * it.halfW * 0.9);
      const dropH = r.h * 0.62;
      const sway = Math.sin(time * 9 + it.z) * (r.w * 0.03);
      // Jagged angular ink cable bundle
      ctx.strokeStyle = "#06070d"; ctx.lineWidth = Math.max(3, r.w * 0.045);
      ctx.beginPath(); ctx.moveTo(cx, r.y0); ctx.lineTo(cx + sway, r.y0 + dropH); ctx.stroke();
      ctx.strokeStyle = "#48f0ff"; ctx.lineWidth = Math.max(1.2, r.w * 0.016);
      ctx.beginPath(); ctx.moveTo(cx, r.y0); ctx.lineTo(cx + sway, r.y0 + dropH); ctx.stroke();
      // Crackling electric arc chevron hazard box
      const ex = cx + sway;
      const ey = r.y0 + dropH;
      poly(ctx, [[ex - wireW * 0.42, ey - 3], [ex + wireW * 0.42, ey - 3], [ex + wireW * 0.25, ey + 6], [ex - wireW * 0.25, ey + 6]], "#090b14", "#4cf2ff", 1.3);
      if (Math.floor(time * 16 + it.z) % 2 === 0) {
        ctx.strokeStyle = "#fff488"; ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(ex - wireW * 0.4, ey);
        ctx.lineTo(ex - 2, ey + 5);
        ctx.lineTo(ex + 3, ey - 2);
        ctx.lineTo(ex + wireW * 0.4, ey + 4);
        ctx.stroke();
      }
    } else if (it.kind === "fuse_gate") {
      // INTERACTIVE FUSE-LATCH BULKHEAD MICRO-PUZZLE!
      const lift = it.openAnim * r.h * 0.85;
      const gapX = vpX + it.openSide * (r.w * 0.5);
      const gapW = r.w * 0.32;
      // Draw steel louvered bulkhead panels on non-gap area
      ctx.save();
      ctx.fillStyle = "#181d2c";
      ctx.strokeStyle = "#06070d";
      ctx.lineWidth = 1.6;
      const gy0 = r.y0 - lift;
      if (it.openSide < 0) {
        // Open gap on left, locked shutter on center+right
        const bx = gapX + gapW * 0.5;
        const bw = Math.max(2, r.x1 - bx);
        ctx.fillRect(bx, gy0, bw, r.h);
        ctx.strokeRect(bx, gy0, bw, r.h);
      } else {
        // Open gap on right, locked shutter on left+center
        const bw = Math.max(2, (gapX - gapW * 0.5) - r.x0);
        ctx.fillRect(r.x0, gy0, bw, r.h);
        ctx.strokeRect(r.x0, gy0, bw, r.h);
      }
      // Glowing Cyan FUSE SWITCH target (zap with SPACE/PULSE or shine Flashlight!)
      if (!it.opened) {
        const fx = vpX + it.fuseX * (r.w * 0.5);
        const fy = r.y0 + r.h * 0.48;
        const sz = Math.max(4, r.w * 0.085);
        const pulse = 0.7 + 0.3 * Math.sin(time * 10);
        const fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, sz * 2.4);
        fg.addColorStop(0, `rgba(76, 244, 255, ${(0.85 * pulse).toFixed(2)})`);
        fg.addColorStop(1, "rgba(76, 244, 255, 0)");
        ctx.fillStyle = fg;
        ctx.fillRect(fx - sz * 2.4, fy - sz * 2.4, sz * 4.8, sz * 4.8);
        poly(ctx, [[fx, fy - sz], [fx + sz, fy], [fx, fy + sz], [fx - sz, fy]], "#58f5ff", "#07080f", 1.3);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(fx - sz * 0.25, fy - sz * 0.25, sz * 0.5, sz * 0.5);
        if (dz < 4.5 && r.w > 48) {
          ctx.font = "bold 6.5px monospace";
          ctx.textAlign = "center";
          ctx.fillStyle = "#9cfaff";
          ctx.fillText("PULSE / LIGHT!", fx, fy - sz - 3);
        }
      }
      ctx.restore();
    } else if (it.kind === "coin" && !it.collected) {
      const cx = vpX + it.x * (r.w * 0.5);
      const cy = r.y0 + r.h * 0.72 + Math.sin(time * 8 + it.z) * 2;
      const rad = Math.max(2.5, r.w * 0.042);
      poly(ctx, [[cx, cy - rad], [cx + rad * 0.8, cy], [cx, cy + rad], [cx - rad * 0.8, cy]], "#ffe24c", "#07060d", 1.2);
    }
  }

  // 3. OVER-THE-SHOULDER FLASHLIGHT CONE & PULSE WAVE!
  const heroX = W * 0.5 + cv.px * (W * 0.30);
  const heroY = H - 22 + bobY * 0.8;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const flCone = ctx.createRadialGradient(heroX + 10, heroY - 34, 4, vpX + cv.px * 22, vpY + 6, W * 0.44);
  flCone.addColorStop(0, "rgba(255, 234, 152, 0.34)");
  flCone.addColorStop(0.55, "rgba(116, 224, 255, 0.12)");
  flCone.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = flCone;
  ctx.beginPath();
  ctx.moveTo(heroX + 8, heroY - 32);
  ctx.lineTo(vpX - W * 0.26 + cv.px * 45, vpY - H * 0.24);
  ctx.lineTo(vpX + W * 0.26 + cv.px * 45, vpY + H * 0.22);
  ctx.closePath();
  ctx.fill();

  if (cv.pulseFlash > 0) {
    const pR = (0.28 - cv.pulseFlash) * W * 1.4;
    ctx.strokeStyle = `rgba(92, 246, 255, ${(cv.pulseFlash * 3.2).toFixed(2)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(heroX, heroY - 28, Math.max(6, pR), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // 3D Sparks
  for (const sp of cv.sparks) {
    ctx.fillStyle = sp.col;
    ctx.fillRect(vpX + sp.x * W * 0.26, vpY + sp.y * H * 0.26, 2.5, 2.5);
  }

  // 4. BOLD ANGULAR INK OVER-THE-SHOULDER HERO + BISCUIT FOREGROUND!
  ctx.save();
  const rollTilt = cv.rollTimer > 0 ? cv.rollDir * 0.28 : cv.pvx * 0.06;
  ctx.translate(heroX, heroY);
  ctx.rotate(rollTilt);
  if (cv.invuln > 0 && Math.floor(time * 20) % 2 === 0 && cv.rollTimer <= 0) {
    ctx.globalAlpha = 0.55;
  }
  // Broad hooded yellow-ochre parka shoulders (over-the-shoulder back view!)
  poly(ctx, [[-34, 16], [-26, -24], [26, -24], [34, 16]], "#e6a224", "#06070d", 2.0);
  // Heavy comic-ink right shadow half
  poly(ctx, [[4, -23], [25, -23], [32, 15], [6, 15]], "#0c0d16");
  // Blazing cyan left shoulder rim slash
  poly(ctx, [[-25, -23], [-10, -23], [-16, -8], [-29, 4]], "#68f2ff");
  // Angular backpack & strap
  poly(ctx, [[-14, -18], [12, -18], [10, 12], [-12, 12]], "#253046", "#06070d", 1.6);
  poly(ctx, [[0, -17], [11, -17], [9, 11], [0, 11]], "#0c101b");
  ctx.fillStyle = "#48f0ff";
  ctx.fillRect(-8, -12, 14, 3);
  // Pointed angular hood (leaning slightly into turns!)
  const headLean = cv.pvx * 2.5;
  poly(ctx, [[headLean, -52], [18 + headLean, -38], [15 + headLean, -20], [-15 + headLean, -20], [-18 + headLean, -38]], "#f0b42c", "#06070d", 2.0);
  poly(ctx, [[2 + headLean, -50], [17 + headLean, -37], [14 + headLean, -21], [2 + headLean, -21]], "#0c0d16");
  poly(ctx, [[headLean, -50], [-17 + headLean, -37], [-14 + headLean, -28], [-2 + headLean, -42]], "#76f5ff");
  // Right hand holding glowing crank flashlight aimed forward into duct
  poly(ctx, [[22, -26], [32, -34], [36, -28], [26, -18]], "#34445c", "#06070d", 1.4);
  ctx.fillStyle = "#fff4a8";
  ctx.fillRect(30, -35, 5, 4);

  // If Biscuit is rescued, Biscuit's alert little head & red bandana peek right over your left shoulder!
  if (state && state.dog && state.dog.rescued) {
    const db = Math.sin(cv.crawlPhase * 1.4) * 1.6;
    poly(ctx, [[-34, -18 + db], [-30, -32 + db], [-25, -24 + db], [-19, -24 + db], [-15, -31 + db], [-13, -16 + db], [-24, -10 + db]], "#efe6d4", "#06070d", 1.5);
    poly(ctx, [[-32, -14 + db], [-16, -14 + db], [-24, -6 + db]], "#f03848", "#06070d", 1.2);
  }
  ctx.restore();

  // 5. SLEEK TOP VENT PROGRESS BAR + MICRO-PROMPT
  const prog = Math.max(0, Math.min(1, cv.dist / cv.length));
  const barW = Math.min(180, W - 44);
  const barX = Math.round((W - barW) * 0.5);
  const barY = 12;
  ctx.fillStyle = "rgba(8, 7, 16, 0.82)";
  ctx.fillRect(barX - 4, barY - 3, barW + 8, 17);
  ctx.strokeStyle = "#f2e5c6";
  ctx.lineWidth = 1.2;
  ctx.strokeRect(barX - 4, barY - 3, barW + 8, 17);
  ctx.fillStyle = "#191c2b";
  ctx.fillRect(barX, barY + 5, barW, 5);
  ctx.fillStyle = "#48f0ff";
  ctx.fillRect(barX, barY + 5, Math.round(barW * prog), 5);
  ctx.fillStyle = "#f5be32";
  ctx.fillRect(barX + Math.round(barW * prog) - 2, barY + 3, 4, 9);

  ctx.font = "bold 6.5px monospace";
  ctx.textAlign = "left";
  ctx.fillStyle = "#f2e5c6";
  ctx.fillText(`VENT CRAWL → ${cv.toRoom ? cv.toRoom.id : "NEXT"}`, barX, barY + 3);
  ctx.textAlign = "right";
  ctx.fillStyle = "#ffe266";
  ctx.fillText(`+${cv.coins}¢`, barX + barW, barY + 3);

  // Micro-hint at very bottom (fades out cleanly once moving!)
  if (cv.dist < 4.5 && !cv.flashTimer) {
    ctx.font = "bold 6.5px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(242, 229, 198, 0.85)";
    ctx.fillText("◄ ► WEAVE WALLS • [SPACE] ZAP FUSE • [SHIFT] ROLL", W * 0.5, H - 5);
  }
  if (cv.flashTimer > 0 && cv.flashMsg) {
    ctx.font = "bold 8px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#07060d";
    ctx.fillText(cv.flashMsg, W * 0.5 + 1, H * 0.3 + 1);
    ctx.fillStyle = cv.flashColor;
    ctx.fillText(cv.flashMsg, W * 0.5, H * 0.3);
  }

  ctx.restore();
}
