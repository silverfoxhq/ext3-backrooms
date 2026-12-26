// BACKROOMED — MANUAL OVER-THE-SHOULDER 3D VENT CRAWL (Moody Survival-Horror Brushed-Steel Duct)
// 100% manual control (W/S crawl forward/back, A/D weave left/right, SPACE zap fuse switch, SHIFT side-scoot).
// Distinct gritty PS1 × Realism volumetric-flashlight duct aesthetic with sculpted cylindrical steam pipes,
// dangling sparking conduits, interactive fuse-latch bulkheads, hidden vent stashes, and curly-coated Ruffles!

function poly(ctx, pts, fill, stroke = null, lw = 1.2) {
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

export function createCrawlVent(fromRoom, toRoom, dir, floorNum = 0, reason = "SHORTCUT TO TAPE SECTOR") {
  const seed = ((fromRoom.gx + 11) * 73856093) ^ ((toRoom.gy + 19) * 19349663) ^ ((floorNum + 3) * 83492791);
  const rng = makeVentRng(seed);
  const length = 12.5 + Math.min(4.0, floorNum * 0.3);

  const items = [];
  let z = 3.0;
  let lastSide = rng() < 0.5 ? -1 : 1;
  let hasPuzzle = false;

  while (z < length - 2.2) {
    if (!hasPuzzle && z > length * 0.46) {
      hasPuzzle = true;
      const openSide = rng() < 0.5 ? -0.62 : 0.62;
      const fuseX = -openSide * 0.68;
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
      z += 2.6;
      continue;
    }

    const roll = rng();
    const side = rng() < 0.72 ? -lastSide : lastSide;
    lastSide = side;

    if (roll < 0.58) {
      items.push({
        kind: side < 0 ? "pipe_left" : "pipe_right",
        z,
        side,
        reach: 0.16 + rng() * 0.16,
        hit: false,
      });
      if (rng() < 0.65) {
        items.push({ kind: "coin", z: z + 0.18, x: -side * 0.58, collected: false });
      }
    } else {
      const hx = side * (0.26 + rng() * 0.28);
      items.push({ kind: "wire_top", z, x: hx, halfW: 0.30, hit: false });
      if (rng() < 0.6) {
        items.push({ kind: "coin", z: z + 0.22, x: -side * 0.54, collected: false });
      }
    }
    z += 2.25 + rng() * 0.7;
  }

  return {
    active: true,
    done: false,
    backedOut: false,
    fromRoom,
    toRoom,
    dir,
    floorNum,
    reason,
    length,
    dist: 0.35, // start slightly inside duct so player can back out if desired!
    vz: 0,
    maxSpeed: 3.6,
    px: 0,
    pvx: 0,
    rollTimer: 0,
    rollDir: 0,
    rollCd: 0,
    invuln: 0.4,
    hits: 0,
    coins: 0,
    puzzlesSolved: 0,
    crawlPhase: 0,
    stepDistAcc: 0,
    flashMsg: "",
    flashColor: "#ffe866",
    flashTimer: 0,
    sparks: [],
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
      if (dz > 0.1 && dz < 4.8) {
        it.opened = true;
        cv.puzzlesSolved++;
        cv.coins += 6;
        cv.flashMsg = "BREAKER TRIPPED — SHUTTER OPEN! +6¢";
        cv.flashColor = "#7cf6ff";
        cv.flashTimer = 1.25;
        hitSwitch = true;
        if (audio) audio.playPickup(false);
        if (helpers && helpers.triggerHaptic) helpers.triggerHaptic("pickup");
        for (let k = 0; k < 12; k++) {
          cv.sparks.push({
            x: it.fuseX,
            y: -0.05,
            vx: (Math.random() - 0.5) * 1.5,
            vy: (Math.random() - 0.5) * 1.5,
            life: 0.45,
            col: k % 2 ? "#7cf6ff" : "#ffd866",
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
  cv.rollTimer = 0.24;
  cv.rollCd = 0.55;
  cv.invuln = Math.max(cv.invuln, 0.30);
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

  // 100% MANUAL HORIZONTAL WEAVING + MANUAL FORWARD / BACKWARD CRAWL CONTROL!
  if (cv.rollTimer > 0) {
    cv.rollTimer -= dt;
    cv.px += cv.rollDir * 3.0 * dt;
  } else {
    const targetVx = input.ix * 2.2;
    cv.pvx += (targetVx - cv.pvx) * Math.min(1, dt * 13);
    cv.px += cv.pvx * dt;
  }
  cv.px = Math.max(-0.80, Math.min(0.80, cv.px));

  // Manual forward/backward velocity: iy < 0 (W/Up) crawls forward, iy > 0 (S/Down) backs up, neutral = stops!
  const targetVz = -input.iy * cv.maxSpeed;
  cv.vz += (targetVz - cv.vz) * Math.min(1, dt * 11);
  const deltaZ = cv.vz * dt;
  cv.dist += deltaZ;

  // Rhythmic crawl bob & echoing sheet-metal footsteps ONLY when physically crawling!
  const moveMag = Math.abs(cv.vz) + Math.abs(cv.pvx) * 0.4;
  if (moveMag > 0.2) {
    cv.crawlPhase += dt * (2.5 + moveMag * 2.4);
    cv.stepDistAcc += Math.abs(deltaZ) + Math.abs(cv.pvx) * dt * 0.35;
    if (cv.stepDistAcc >= 0.95) {
      cv.stepDistAcc = 0;
      if (audio && audio.playMetalStep) audio.playMetalStep(false);
    }
  }

  // Backing all the way out returns you safely to the starting room!
  if (cv.dist < -0.25) {
    cv.backedOut = true;
    cv.done = true;
    cv.active = false;
    return;
  }

  if (cv.dist > cv.length * 0.24 && cv.scurryX < 1.8) {
    cv.scurryX += dt * 1.9;
  }

  for (let i = cv.sparks.length - 1; i >= 0; i--) {
    const sp = cv.sparks[i];
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    sp.life -= dt;
    if (sp.life <= 0) cv.sparks.splice(i, 1);
  }

  // Collisions, flashlight fuse trigger, and bonus coins!
  for (const it of cv.items) {
    const dz = it.z - cv.dist;

    if (it.kind === "fuse_gate") {
      if (it.opened) {
        it.openAnim = Math.min(1, it.openAnim + dt * 4.2);
      } else if (input.lightHeld && dz > 0.25 && dz < 4.6 && Math.abs(cv.px - it.fuseX) < 0.5) {
        it.lightCharge += dt;
        if (it.lightCharge >= 0.22) {
          triggerCrawlVentPulse(cv, audio, helpers);
        }
      }
      if (!it.opened && !it.hit && dz < 0.24 && dz > -0.24) {
        const throughGap = Math.abs(cv.px - it.openSide) < 0.36;
        if (!throughGap) {
          // Physically blocks forward crawl gently until you weave to gap or zap breaker!
          if (cv.vz > 0) cv.dist = it.z - 0.25;
          if (cv.invuln <= 0) {
            cv.invuln = 0.9;
            cv.flashMsg = "SEALED LOUVER — ZAP FUSE [SPACE] OR WEAVE!";
            cv.flashColor = "#ffe266";
            cv.flashTimer = 1.1;
            if (audio) audio.playMetalLand(140, false);
          }
        }
      }
      continue;
    }

    if (it.kind === "coin") {
      if (!it.collected && Math.abs(dz) < 0.45 && Math.abs(cv.px - it.x) < 0.45) {
        it.collected = true;
        cv.coins += 2;
        if (audio) audio.playPickup(false);
        if (helpers && helpers.triggerHaptic) helpers.triggerHaptic("pickup");
      }
      continue;
    }

    if (!it.hit && dz < 0.22 && dz > -0.22 && cv.invuln <= 0) {
      let collided = false;
      if (it.kind === "pipe_left") collided = cv.px < it.reach;
      else if (it.kind === "pipe_right") collided = cv.px > -it.reach;
      else if (it.kind === "wire_top") collided = Math.abs(cv.px - it.x) < it.halfW;
      if (collided) {
        it.hit = true;
        cv.hits++;
        cv.invuln = 1.1;
        cv.vz = -1.2; // physical knockback bump!
        cv.flashMsg = it.kind === "wire_top" ? "ZAP! EXPOSED WIRE" : "CLANG! STEAM PIPE";
        cv.flashColor = "#ff5268";
        cv.flashTimer = 1.0;
        if (state) { state.shake = 7; state.flash = 0.45; }
        if (audio) audio.playMetalLand(220, false);
        for (let k = 0; k < 8; k++) {
          cv.sparks.push({ x: cv.px, y: 0.1, vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 1.6, life: 0.35, col: "#ffaa38" });
        }
        if (helpers && helpers.onVentScrape) helpers.onVentScrape();
      }
    }
  }

  if (cv.dist >= cv.length) {
    cv.done = true;
    cv.active = false;
  }
}

export function renderCrawlVent(ctx, W, H, cv, state, time) {
  if (!cv) return;
  ctx.save();

  // Pitch-dark atmospheric survival-horror duct void
  ctx.fillStyle = "#040508";
  ctx.fillRect(0, 0, W, H);

  const bobY = Math.sin(cv.crawlPhase) * 2.4;
  const leanX = cv.px * 26;
  const vpX = W * 0.5 - leanX * 0.56;
  const vpY = H * 0.45 + bobY;
  const halfW0 = W * 0.56;
  const halfH0 = H * 0.54;

  const proj = (z) => {
    const k = 1 / (0.18 + Math.max(0.02, z) * 0.54);
    const rx = halfW0 * k;
    const ry = halfH0 * k;
    return { x0: vpX - rx, x1: vpX + rx, y0: vpY - ry, y1: vpY + ry, w: rx * 2, h: ry * 2, k };
  };

  // 1. REALISTIC MOODY BRUSHED-STEEL CORRUGATED VENT SHAFT WITH DEPTH FOG!
  const maxViewZ = 7.4;
  const segStep = 0.85;
  const firstRib = Math.floor(cv.dist / segStep) * segStep;
  const exitDz = Math.max(0.15, cv.length - cv.dist);

  for (let i = 8; i >= 0; i--) {
    const zNear = (firstRib + i * segStep) - cv.dist;
    const zFar = zNear + segStep;
    if (zFar <= 0.06 || zNear > maxViewZ) continue;
    const a = proj(Math.max(0.05, zNear));
    const b = proj(Math.min(maxViewZ + 0.5, zFar));
    const ribIdx = Math.round((firstRib + i * segStep) / segStep);
    // Atmospheric survival-horror distance falloff (deep dark shadows far ahead!)
    const lit = Math.pow(Math.max(0.04, 1 - Math.max(0, zNear) / (maxViewZ + 0.4)), 1.55);
    const alt = (ribIdx & 1) === 0;

    // Brushed cold steel gradient colors attenuated smoothly by distance fog!
    const cCeil = `rgb(${Math.round((alt ? 26 : 20) * lit)}, ${Math.round((alt ? 31 : 24) * lit)}, ${Math.round((alt ? 40 : 32) * lit)})`;
    const cFloor = `rgb(${Math.round((alt ? 36 : 28) * lit)}, ${Math.round((alt ? 40 : 32) * lit)}, ${Math.round((alt ? 48 : 40) * lit)})`;
    const cLeft = `rgb(${Math.round((alt ? 48 : 38) * lit)}, ${Math.round((alt ? 55 : 44) * lit)}, ${Math.round((alt ? 66 : 54) * lit)})`;
    const cRight = `rgb(${Math.round((alt ? 28 : 22) * lit)}, ${Math.round((alt ? 32 : 26) * lit)}, ${Math.round((alt ? 42 : 34) * lit)})`;
    const seamCol = `rgba(4, 6, 10, ${(0.85 * Math.min(1, lit * 2)).toFixed(2)})`;

    poly(ctx, [[a.x0, a.y0], [a.x1, a.y0], [b.x1, b.y0], [b.x0, b.y0]], cCeil, seamCol, 1.1);
    poly(ctx, [[a.x0, a.y1], [a.x1, a.y1], [b.x1, b.y1], [b.x0, b.y1]], cFloor, seamCol, 1.1);
    poly(ctx, [[a.x0, a.y0], [b.x0, b.y0], [b.x0, b.y1], [a.x0, a.y1]], cLeft, seamCol, 1.2);
    poly(ctx, [[a.x1, a.y0], [b.x1, b.y0], [b.x1, b.y1], [a.x1, a.y1]], cRight, seamCol, 1.2);

    // Subtle metallic rivet seams & steel specular highlight line on floor edges!
    if (lit > 0.16) {
      ctx.strokeStyle = `rgba(170, 200, 224, ${(0.16 * lit).toFixed(2)})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(a.x0 + 2, a.y1 - 1); ctx.lineTo(b.x0 + 1, b.y1 - 1);
      ctx.moveTo(a.x1 - 2, a.y1 - 1); ctx.lineTo(b.x1 - 1, b.y1 - 1);
      ctx.stroke();

      // Occasional dim flickering maintenance louver slat on ceiling
      if (ribIdx % 3 === 0) {
        const flk = Math.sin(time * 16 + ribIdx * 5) > 0.92 ? 0.25 : 1.0;
        const lx0 = a.x0 + a.w * 0.36, lx1 = a.x0 + a.w * 0.64;
        const rx0 = b.x0 + b.w * 0.36, rx1 = b.x0 + b.w * 0.64;
        poly(ctx, [[lx0, a.y0 + 1], [lx1, a.y0 + 1], [rx1, b.y0 + 1], [rx0, b.y0 + 1]], `rgba(210, 232, 245, ${(0.36 * lit * flk).toFixed(2)})`);
      }
    }
  }

  // Far exit vent louvers glowing warmly with destination room light!
  if (exitDz < maxViewZ + 2.0) {
    const er = proj(Math.max(0.12, exitDz));
    const destPal = (cv.toRoom && cv.toRoom.palette) || { doorGlow: "#f2d68a" };
    const g = ctx.createRadialGradient(vpX, vpY, 2, vpX, vpY, Math.max(18, er.w * 1.2));
    g.addColorStop(0, "rgba(255, 234, 174, 0.85)");
    g.addColorStop(0.5, "rgba(130, 198, 228, 0.28)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(er.x0 - er.w, er.y0 - er.h, er.w * 3, er.h * 3);

    ctx.fillStyle = destPal.doorGlow || "#f2d68a";
    ctx.fillRect(er.x0 + 2, er.y0 + 2, Math.max(4, er.w - 4), Math.max(4, er.h - 4));
    ctx.fillStyle = "#08090e";
    for (let s = 1; s <= 4; s++) {
      const sy = er.y0 + (er.h * s) / 5;
      ctx.fillRect(er.x0 + 1, sy, Math.max(4, er.w - 2), Math.max(1.2, er.h * 0.065));
    }
    if (cv.scurryX > -1.0 && cv.scurryX < 1.2) {
      const sx = vpX + cv.scurryX * er.w * 0.55;
      poly(ctx, [[sx, er.y0 + er.h * 0.15], [sx + er.w * 0.12, er.y0 + er.h * 0.5], [sx + er.w * 0.05, er.y1], [sx - er.w * 0.06, er.y1]], "#050408");
    }
  }

  // 2. SCULPTED REALISTIC INDUSTRIAL WALL PIPES, SPARKING CONDUITS & FUSE SHUTTERS (far -> near!)
  const visible = cv.items
    .map((it) => ({ it, dz: it.z - cv.dist }))
    .filter((o) => o.dz > 0.05 && o.dz < maxViewZ)
    .sort((a, b) => b.dz - a.dz);

  for (const { it, dz } of visible) {
    const r = proj(dz);
    const lit = Math.pow(Math.max(0.08, 1 - dz / (maxViewZ + 0.5)), 1.35);

    if (it.kind === "pipe_left" || it.kind === "pipe_right") {
      // REALISTIC SCULPTED CYLINDRICAL CAST-IRON / OXIDIZED COPPER STEAM PIPE WITH BOLTED COLLAR!
      const isL = it.kind === "pipe_left";
      const pipeH = Math.max(6, r.h * 0.27);
      const py = r.y0 + r.h * 0.47;
      const tipX = vpX + (isL ? it.reach : -it.reach) * (r.w * 0.5);
      const wallX = isL ? r.x0 : r.x1;
      const px0 = Math.min(wallX, tipX);
      const pw = Math.abs(tipX - wallX);

      // Soft dark cast shadow underneath pipe onto floor/wall
      ctx.fillStyle = `rgba(3, 4, 8, ${(0.62 * lit).toFixed(2)})`;
      ctx.fillRect(px0, py + pipeH * 0.85, pw + 3, pipeH * 0.55);

      // Cylindrical metallic pipe body gradient (realistic curved shading!)
      const pg = ctx.createLinearGradient(0, py, 0, py + pipeH);
      pg.addColorStop(0, `rgb(${Math.round(52 * lit)}, ${Math.round(38 * lit)}, ${Math.round(32 * lit)})`);
      pg.addColorStop(0.24, `rgb(${Math.round(168 * lit)}, ${Math.round(118 * lit)}, ${Math.round(86 * lit)})`);
      pg.addColorStop(0.45, `rgb(${Math.round(108 * lit)}, ${Math.round(68 * lit)}, ${Math.round(48 * lit)})`);
      pg.addColorStop(0.82, `rgb(${Math.round(34 * lit)}, ${Math.round(22 * lit)}, ${Math.round(20 * lit)})`);
      pg.addColorStop(1, `rgb(${Math.round(16 * lit)}, ${Math.round(12 * lit)}, ${Math.round(14 * lit)})`);
      ctx.fillStyle = pg;
      ctx.fillRect(px0, py, pw, pipeH);
      ctx.strokeStyle = "rgba(6, 7, 10, 0.9)";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(px0, py, pw, pipeH);

      // Heavy bolted iron end-flange & tiny crimson valve wheel at tip
      const capW = Math.max(3, r.w * 0.048);
      const cg = ctx.createLinearGradient(0, py - 3, 0, py + pipeH + 3);
      cg.addColorStop(0, `rgb(${Math.round(110 * lit)}, ${Math.round(120 * lit)}, ${Math.round(132 * lit)})`);
      cg.addColorStop(0.5, `rgb(${Math.round(54 * lit)}, ${Math.round(60 * lit)}, ${Math.round(70 * lit)})`);
      cg.addColorStop(1, `rgb(${Math.round(18 * lit)}, ${Math.round(20 * lit)}, ${Math.round(26 * lit)})`);
      ctx.fillStyle = cg;
      ctx.fillRect(tipX - capW * 0.5, py - 2.5, capW, pipeH + 5);
      // Warning pressure steam hiss puff!
      const puff = 0.4 + 0.6 * Math.sin(time * 12 + it.z);
      ctx.fillStyle = `rgba(218, 232, 242, ${(0.22 * lit * puff).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(tipX + (isL ? 4 : -4), py + pipeH * 0.35, Math.max(2, pipeH * 0.34), 0, Math.PI * 2);
      ctx.fill();
    } else if (it.kind === "wire_top") {
      // REALISTIC DANGLING CONDUIT BUNDLE + SPUTTERING BLUE-WHITE ELECTRIC ARC!
      const cx = vpX + it.x * (r.w * 0.5);
      const wireW = Math.max(5, r.w * it.halfW * 0.85);
      const dropH = r.h * 0.58;
      const sway = Math.sin(time * 7.5 + it.z) * (r.w * 0.025);
      ctx.strokeStyle = "#0b0d12"; ctx.lineWidth = Math.max(2.6, r.w * 0.036);
      ctx.beginPath(); ctx.moveTo(cx, r.y0); ctx.quadraticCurveTo(cx + sway * 0.5, r.y0 + dropH * 0.5, cx + sway, r.y0 + dropH); ctx.stroke();
      ctx.strokeStyle = `rgba(110, 140, 165, ${(0.65 * lit).toFixed(2)})`; ctx.lineWidth = 1.0;
      ctx.beginPath(); ctx.moveTo(cx - 1, r.y0); ctx.lineTo(cx + sway - 1, r.y0 + dropH); ctx.stroke();

      const ex = cx + sway, ey = r.y0 + dropH;
      // Glowing sputter arc!
      if (Math.floor(time * 15 + it.z * 3) % 2 === 0) {
        const ag = ctx.createRadialGradient(ex, ey, 1, ex, ey, wireW * 0.7);
        ag.addColorStop(0, `rgba(148, 242, 255, ${(0.65 * lit).toFixed(2)})`);
        ag.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = ag;
        ctx.fillRect(ex - wireW, ey - wireW, wireW * 2, wireW * 2);
        ctx.strokeStyle = "#e8fdff"; ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(ex - wireW * 0.35, ey); ctx.lineTo(ex - 1, ey + 4); ctx.lineTo(ex + 2, ey - 2); ctx.lineTo(ex + wireW * 0.35, ey + 3);
        ctx.stroke();
      }
    } else if (it.kind === "fuse_gate") {
      // INDUSTRIAL STEEL BULKHEAD SHUTTER + GLOWING BREAKER BOX!
      const lift = it.openAnim * r.h * 0.86;
      const gapX = vpX + it.openSide * (r.w * 0.5);
      const gapW = r.w * 0.32;
      const gy0 = r.y0 - lift;
      const sg = ctx.createLinearGradient(0, gy0, 0, gy0 + r.h);
      sg.addColorStop(0, `rgb(${Math.round(54 * lit)}, ${Math.round(62 * lit)}, ${Math.round(74 * lit)})`);
      sg.addColorStop(1, `rgb(${Math.round(20 * lit)}, ${Math.round(24 * lit)}, ${Math.round(32 * lit)})`);
      ctx.fillStyle = sg;
      ctx.strokeStyle = "#06070c";
      ctx.lineWidth = 1.4;
      if (it.openSide < 0) {
        const bx = gapX + gapW * 0.5;
        const bw = Math.max(2, r.x1 - bx);
        ctx.fillRect(bx, gy0, bw, r.h); ctx.strokeRect(bx, gy0, bw, r.h);
      } else {
        const bw = Math.max(2, (gapX - gapW * 0.5) - r.x0);
        ctx.fillRect(r.x0, gy0, bw, r.h); ctx.strokeRect(r.x0, gy0, bw, r.h);
      }
      if (!it.opened) {
        const fx = vpX + it.fuseX * (r.w * 0.5);
        const fy = r.y0 + r.h * 0.48;
        const sz = Math.max(4, r.w * 0.075);
        const pulse = 0.72 + 0.28 * Math.sin(time * 9);
        const fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, sz * 2.4);
        fg.addColorStop(0, `rgba(92, 244, 255, ${(0.82 * pulse).toFixed(2)})`);
        fg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = fg;
        ctx.fillRect(fx - sz * 2.4, fy - sz * 2.4, sz * 4.8, sz * 4.8);
        poly(ctx, [[fx, fy - sz], [fx + sz, fy], [fx, fy + sz], [fx - sz, fy]], "#76f6ff", "#07080f", 1.2);
        if (dz < 4.5 && r.w > 48) {
          ctx.font = "bold 6px monospace";
          ctx.textAlign = "center";
          ctx.fillStyle = "#b8fbff";
          ctx.fillText("[SPACE] BREAKER", fx, fy - sz - 3);
        }
      }
    } else if (it.kind === "coin" && !it.collected) {
      const cx = vpX + it.x * (r.w * 0.5);
      const cy = r.y0 + r.h * 0.74 + Math.sin(time * 6 + it.z) * 1.5;
      const rad = Math.max(2.2, r.w * 0.036);
      poly(ctx, [[cx, cy - rad], [cx + rad * 0.8, cy], [cx, cy + rad], [cx - rad * 0.8, cy]], "#f2cf58", "#07060d", 1.1);
    }
  }

  // 3. VOLUMETRIC SURVIVAL-HORROR FLASHLIGHT CONE CUTTING THROUGH DUST!
  const heroX = W * 0.5 + cv.px * (W * 0.28);
  const heroY = H - 20 + bobY * 0.7;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const flCone = ctx.createRadialGradient(heroX + 16, heroY - 30, 3, vpX + cv.px * 26, vpY + 4, W * 0.42);
  flCone.addColorStop(0, "rgba(255, 232, 168, 0.36)");
  flCone.addColorStop(0.5, "rgba(180, 210, 224, 0.12)");
  flCone.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = flCone;
  ctx.beginPath();
  ctx.moveTo(heroX + 16, heroY - 30);
  ctx.lineTo(vpX - W * 0.28 + cv.px * 44, vpY - H * 0.22);
  ctx.lineTo(vpX + W * 0.28 + cv.px * 44, vpY + H * 0.24);
  ctx.closePath();
  ctx.fill();

  // Floating dust motes illuminated inside flashlight beam
  for (let d = 0; d < 12; d++) {
    const dx = vpX + Math.sin(time * 0.8 + d * 2.1) * (W * 0.24);
    const dy = vpY + Math.cos(time * 0.6 + d * 1.7) * (H * 0.18);
    ctx.fillStyle = "rgba(255, 240, 198, 0.38)";
    ctx.fillRect(dx, dy, 1.4, 1.4);
  }
  ctx.restore();

  // 4. MOODY REALISTIC RIM-LIT OVER-THE-SHOULDER HERO + CURLY-COATED RUFFLES FOREGROUND!
  ctx.save();
  const rollTilt = cv.rollTimer > 0 ? cv.rollDir * 0.25 : cv.pvx * 0.05;
  ctx.translate(heroX, heroY);
  ctx.rotate(rollTilt);
  if (cv.invuln > 0 && Math.floor(time * 18) % 2 === 0 && cv.rollTimer <= 0) ctx.globalAlpha = 0.55;

  // Sculpted weathered amber-ochre hooded parka shoulders with deep ink shadow & warm flashlight rim!
  const coatG = ctx.createLinearGradient(-32, -26, 30, 14);
  coatG.addColorStop(0, "#d49a2a");
  coatG.addColorStop(0.45, "#7d5418");
  coatG.addColorStop(0.75, "#18151d");
  coatG.addColorStop(1, "#09080f");
  poly(ctx, [[-34, 18], [-25, -23], [25, -23], [34, 18]], coatG, "#05060a", 1.8);
  // Subtle fabric shoulder seam & cool rim glint
  poly(ctx, [[-24, -22], [-12, -22], [-18, -6], [-29, 8]], "rgba(116, 224, 245, 0.35)");
  // Tactical backpack
  poly(ctx, [[-13, -17], [11, -17], [9, 12], [-11, 12]], "#1d2432", "#06070c", 1.5);
  ctx.fillStyle = "#52e8ff"; ctx.fillRect(-7, -11, 12, 2.5);
  // Sculpted hood (leaning into turns)
  const hl = cv.pvx * 2.2;
  const hoodG = ctx.createLinearGradient(-16 + hl, -50, 16 + hl, -20);
  hoodG.addColorStop(0, "#e8b43c");
  hoodG.addColorStop(0.55, "#875818");
  hoodG.addColorStop(1, "#121119");
  poly(ctx, [[hl, -50], [17 + hl, -36], [14 + hl, -19], [-14 + hl, -19], [-17 + hl, -36]], hoodG, "#05060a", 1.8);
  // Gloved hand & heavy taped flashlight aimed into the dark shaft
  poly(ctx, [[22, -24], [32, -32], [35, -27], [25, -18]], "#2d3848", "#05060a", 1.3);
  ctx.fillStyle = "#fff4bd"; ctx.fillRect(30, -33, 4.5, 3.5);

  // RUFFLES (Curly chocolate-brown head & floppy ears, white curly shoulder puff, red star tag!) peeking beside you!
  if (state && state.dog && state.dog.rescued) {
    const db = Math.sin(cv.crawlPhase * 1.2) * 1.4;
    // Curly white fluffy chest & shoulder
    poly(ctx, [[-36, -6 + db], [-15, -6 + db], [-13, 10 + db], [-36, 10 + db]], "#f4f1ea", "#07070c", 1.4);
    // Curly chocolate-brown floppy ears + round curly crown!
    ctx.fillStyle = "#5a3d2c";
    ctx.beginPath(); ctx.arc(-34, -18 + db, 6, 0, Math.PI * 2); ctx.arc(-16, -18 + db, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#7c5842";
    ctx.beginPath(); ctx.arc(-25, -23 + db, 9.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#07070c"; ctx.lineWidth = 1.4; ctx.stroke();
    // Black collar & tiny red star tag
    ctx.fillStyle = "#12131c"; ctx.fillRect(-32, -13 + db, 14, 3);
    ctx.fillStyle = "#e82e3e"; ctx.fillRect(-27, -10 + db, 4, 4);
  }
  ctx.restore();

  // Heavy dark claustrophobic vignette around edges of the steel vent!
  const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, H * 0.25, W * 0.5, H * 0.5, W * 0.68);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(2, 3, 7, 0.72)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // 5. SLEEK MINIMALIST VENT PROGRESS & MANUAL CONTROL HINT
  const prog = Math.max(0, Math.min(1, cv.dist / cv.length));
  const barW = Math.min(196, W - 40);
  const barX = Math.round((W - barW) * 0.5);
  const barY = 10;
  ctx.fillStyle = "rgba(6, 7, 12, 0.84)";
  ctx.fillRect(barX - 4, barY - 3, barW + 8, 17);
  ctx.strokeStyle = "rgba(235, 224, 198, 0.65)";
  ctx.lineWidth = 1;
  ctx.strokeRect(barX - 4, barY - 3, barW + 8, 17);
  ctx.fillStyle = "#141822";
  ctx.fillRect(barX, barY + 6, barW, 4);
  ctx.fillStyle = "#62f0ff";
  ctx.fillRect(barX, barY + 6, Math.round(barW * prog), 4);

  ctx.font = "bold 6px monospace";
  ctx.textAlign = "left";
  ctx.fillStyle = "#eee4cc";
  ctx.fillText(`VENT • ${cv.reason || "BYPASS"}`.slice(0, 26), barX, barY + 3.5);
  ctx.textAlign = "right";
  ctx.fillStyle = "#f2cf58";
  ctx.fillText(`+${cv.coins}¢`, barX + barW, barY + 3.5);

  if (cv.dist < 1.8 && !cv.flashTimer) {
    ctx.font = "bold 6.2px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(235, 224, 198, 0.88)";
    ctx.fillText("HOLD [W/▲] CRAWL • [A/D] WEAVE • [S/▼] BACK OUT", W * 0.5, H - 5);
  }
  if (cv.flashTimer > 0 && cv.flashMsg) {
    ctx.font = "bold 7.5px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#05060a";
    ctx.fillText(cv.flashMsg, W * 0.5 + 1, H * 0.28 + 1);
    ctx.fillStyle = cv.flashColor;
    ctx.fillText(cv.flashMsg, W * 0.5, H * 0.28);
  }

  ctx.restore();
}
