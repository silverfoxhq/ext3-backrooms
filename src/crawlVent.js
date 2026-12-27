// BACKROOMED — 100X PERSPECTIVE-TEXTURED 3D OVER-THE-SHOULDER CRAWLSPACE ENGINE
// Real-time software-3D perspective-mapped galvanized steel HVAC duct (PS1 Silent Hill × Alien: Isolation)
// with per-pixel dynamic flashlight lighting, wet floor specular sheen, spinning exhaust-fan light shafts,
// live electric-arc wall bounce, 3D extruded cast-iron steam pipes, pneumatic fuse shutters,
// gloved first-person flashlight hand, and curly chocolate-and-white Ruffles over your left shoulder!

const TEX_SZ = 256;
const TUN_W = 192;
const TUN_H = 144;

// Offscreen 3D software-renderer buffer (192×144 crisp PS1-native -> scales cleanly onto 384×288 CRT!)
let tunCanvas = null;
let tunCtx = null;
let tunImg = null;
let texBuf = null;
let texLoaded = false;

function buildFallbackMetalTex() {
  const buf = new Uint8ClampedArray(TEX_SZ * TEX_SZ * 4);
  for (let y = 0; y < TEX_SZ; y++) {
    for (let x = 0; x < TEX_SZ; x++) {
      const idx = (y * TEX_SZ + x) * 4;
      const panelEdge = (x % 128 < 4 || y % 128 < 4 || x % 128 > 124 || y % 128 > 124);
      const rib = ((x % 128 > 14 && x % 128 < 20) || (x % 128 > 108 && x % 128 < 114)) && (y % 128 > 14 && y % 128 < 114);
      const grain = Math.sin(x * 0.45 + Math.sin(y * 0.17) * 2.3) * 8 + ((x * 37 ^ y * 17) & 15) - 7;
      let v = (panelEdge ? 44 : rib ? 106 : 82) + grain;
      const rust = (y % 128 < 18 && ((x * 13 + y * 7) % 19) < 4) ? 26 : 0;
      buf[idx] = Math.max(12, Math.min(220, v + rust));
      buf[idx + 1] = Math.max(14, Math.min(220, v + 5 + rust * 0.3));
      buf[idx + 2] = Math.max(18, Math.min(230, v + 14 - rust * 0.4));
      buf[idx + 3] = 255;
    }
  }
  return buf;
}

function ensureVentResources() {
  if (!texBuf) {
    texBuf = buildFallbackMetalTex();
    if (typeof Image !== "undefined") {
      const im = new Image();
      im.decoding = "async";
      im.onload = () => {
        try {
          const c = document.createElement("canvas");
          c.width = TEX_SZ;
          c.height = TEX_SZ;
          const cx = c.getContext("2d");
          cx.drawImage(im, 0, 0, TEX_SZ, TEX_SZ);
          texBuf = cx.getImageData(0, 0, TEX_SZ, TEX_SZ).data;
          texLoaded = true;
        } catch {}
      };
      im.src = "./assets/real/vent_steel.jpg";
    }
  }
  if (!tunCanvas && typeof document !== "undefined") {
    tunCanvas = document.createElement("canvas");
    tunCanvas.width = TUN_W;
    tunCanvas.height = TUN_H;
    tunCtx = tunCanvas.getContext("2d", { alpha: false });
    tunImg = tunCtx.createImageData(TUN_W, TUN_H);
  }
}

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

export function createCrawlVent(fromRoom, toRoom, dir, floorNum = 0, reason = "SHORTCUT TO TAPE SECTOR", dropTargetRoom = null) {
  ensureVentResources();
  // Truly randomized per-entry seed so vents never feel copy-pasted!
  const randSalt = Math.floor(Math.random() * 0x7fffffff);
  const seed = ((fromRoom.gx + 11) * 73856093) ^ ((toRoom.gy + 19) * 19349663) ^ ((floorNum + 3) * 83492791) ^ randSalt;
  const rng = makeVentRng(seed);
  const length = 11.4 + rng() * 3.8 + Math.min(3.0, floorNum * 0.25);

  const items = [];
  let z = 2.9 + rng() * 0.6;
  let lastSide = rng() < 0.5 ? -1 : 1;
  let hasPuzzle = rng() < 0.35; // Some vents have a pneumatic shutter puzzle, others are pure hazard/critter runs!

  while (z < length - 2.3) {
    if (!hasPuzzle && z > length * 0.46) {
      hasPuzzle = true;
      const openSide = rng() < 0.5 ? -0.60 : 0.60;
      const fuseX = -openSide * 0.64;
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

    const roll = rng();
    const side = rng() < 0.72 ? -lastSide : lastSide;
    lastSide = side;

    if (roll < 0.54) {
      items.push({
        kind: side < 0 ? "pipe_left" : "pipe_right",
        z,
        side,
        reach: 0.14 + rng() * 0.18,
        hit: false,
      });
      if (rng() < 0.65) {
        items.push({ kind: "coin", z: z + 0.22, x: -side * 0.56, collected: false });
      }
    } else {
      const hx = side * (0.25 + rng() * 0.28);
      items.push({ kind: "wire_top", z, x: hx, halfW: 0.29, hit: false });
      if (rng() < 0.60) {
        items.push({ kind: "coin", z: z + 0.24, x: -side * 0.52, collected: false });
      }
    }
    z += 2.25 + rng() * 0.85;
  }

  // Randomly generated vent critters: crawling spiders, scurrying rats, and skittering bugs!
  const critters = [];
  const critterCount = 2 + Math.floor(rng() * 3);
  for (let i = 0; i < critterCount; i++) {
    const kind = rng() < 0.48 ? "spider" : rng() < 0.80 ? "rat" : "bug";
    const startDir = rng() < 0.5 ? 1 : -1;
    critters.push({
      kind,
      z: 2.6 + (i + 0.35 + rng() * 0.5) * ((length - 3.6) / critterCount),
      x: -startDir * (0.85 + rng() * 0.2),
      vx: startDir * (kind === "rat" ? 1.45 : kind === "bug" ? 1.15 : 0.78),
      surface: kind === "spider" ? (rng() < 0.5 ? "ceil" : "wall") : "floor",
      triggered: false,
      phase: rng() * 6.28,
    });
  }

  // LV02 Pipe Dreams signature moment: halfway through the vent the duct buckles & drops you down a chute into another room!
  const hasDropSlide = floorNum === 2;

  return {
    active: true,
    done: false,
    backedOut: false,
    fromRoom,
    toRoom,
    dropTargetRoom: dropTargetRoom || toRoom,
    dir,
    floorNum,
    reason: hasDropSlide ? "UNSTABLE PIPE DUCT" : reason,
    length,
    dist: 0.45,
    vz: 0,
    maxSpeed: 3.7,
    px: 0,
    pvx: 0,
    entryGrace: 1.15, // ~1.15s grace delay so entering heading Down doesn't accidentally kick you back out!
    hasMovedForward: false,
    rollTimer: 0,
    rollDir: 0,
    rollCd: 0,
    invuln: 0.5,
    shockFlash: 0,
    hits: 0,
    coins: 0,
    puzzlesSolved: 0,
    crawlPhase: 0,
    stepDistAcc: 0,
    flashMsg: "▲ PUSH UP TO CRAWL",
    flashColor: "#ffe866",
    flashTimer: 1.35,
    sparks: [],
    scurryX: -1.4,
    pulseFlash: 0,
    hasDropSlide,
    dropSlideActive: false,
    dropSlideTimer: 0,
    dropSlideDone: false,
    critters,
    items,
  };
}

export function triggerCrawlVentPulse(cv, audio, helpers) {
  if (!cv || !cv.active || cv.done) return false;
  cv.pulseFlash = 0.28;
  if (audio) audio.playPulse();

  let hitSwitch = false;
  for (const it of cv.items) {
    if (it.kind === "fuse_gate" && !it.opened) {
      const dz = it.z - cv.dist;
      if (dz > 0.1 && dz < 4.9) {
        it.opened = true;
        cv.puzzlesSolved++;
        cv.coins += 6;
        cv.flashMsg = "BREAKER TRIPPED — SHUTTER OPEN! +6¢";
        cv.flashColor = "#7cf6ff";
        cv.flashTimer = 1.25;
        hitSwitch = true;
        if (audio) audio.playPickup(false);
        if (helpers && helpers.triggerHaptic) helpers.triggerHaptic("pickup");
        for (let k = 0; k < 14; k++) {
          cv.sparks.push({
            x: it.fuseX,
            y: -0.05,
            vx: (Math.random() - 0.5) * 1.8,
            vy: (Math.random() - 0.5) * 1.6,
            life: 0.5,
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
  cv.shockFlash = Math.max(0, (cv.shockFlash || 0) - dt);
  cv.flashTimer = Math.max(0, cv.flashTimer - dt);
  cv.entryGrace = Math.max(0, (cv.entryGrace || 0) - dt);

  // LV02 MID-VENT DROP-SLIDE CHUTE: floor gives way halfway & slides you rapidly into another room!
  if (cv.dropSlideActive) {
    cv.dropSlideTimer += dt;
    cv.dist += dt * 7.8;
    cv.crawlPhase += dt * 16;
    cv.px = Math.max(-0.72, Math.min(0.72, cv.px + input.ix * 1.9 * dt));
    if (Math.random() < dt * 22) {
      cv.sparks.push({ x: (Math.random() - 0.5) * 1.4, y: 0.35, vx: (Math.random() - 0.5) * 1.5, vy: -1.2 - Math.random(), life: 0.35, col: "#ffaa48" });
    }
    if (cv.dropSlideTimer >= 1.55) {
      cv.dropSlideActive = false;
      cv.dropSlideDone = true;
      cv.toRoom = cv.dropTargetRoom || cv.toRoom;
      cv.done = true;
      cv.active = false;
      if (audio && audio.playMetalLand) audio.playMetalLand(240, false);
    }
    return;
  }

  // 100% MANUAL HORIZONTAL WEAVING + MANUAL FORWARD / BACKWARD CRAWL CONTROL
  if (cv.rollTimer > 0) {
    cv.rollTimer -= dt;
    cv.px += cv.rollDir * 3.0 * dt;
  } else {
    const targetVx = input.ix * 2.25;
    cv.pvx += (targetVx - cv.pvx) * Math.min(1, dt * 13);
    cv.px += cv.pvx * dt;
  }
  cv.px = Math.max(-0.78, Math.min(0.78, cv.px));

  // Entry direction comfort fix: if you entered heading South (iy > 0), honor the 1.15s grace delay so
  // you NEVER get awkwardly pushed back out before moving the thumbstick Up!
  let effIy = input.iy;
  if (effIy < -0.15) cv.hasMovedForward = true;
  if (cv.entryGrace > 0 && effIy > 0 && !cv.hasMovedForward) {
    effIy = 0;
  }

  // Manual forward/backward velocity: iy < 0 (W/Up) crawls forward, iy > 0 (S/Down) backs out, neutral = stops!
  const targetVz = -effIy * cv.maxSpeed;
  cv.vz += (targetVz - cv.vz) * Math.min(1, dt * 11);
  const deltaZ = cv.vz * dt;
  cv.dist += deltaZ;

  // Trigger LV02 mid-vent floor buckle & chute drop halfway through!
  if (cv.hasDropSlide && !cv.dropSlideActive && cv.dist >= cv.length * 0.48) {
    cv.dropSlideActive = true;
    cv.dropSlideTimer = 0;
    cv.flashMsg = "THE DUCT GAVE WAY!! SLIDING DOWN!!";
    cv.flashColor = "#ffaa48";
    cv.flashTimer = 1.6;
    if (state) { state.shake = 9; state.flash = 0.45; }
    if (audio && audio.playVentClang) audio.playVentClang();
    if (audio && audio.playMetalLand) audio.playMetalLand(260, false);
    if (helpers && helpers.triggerHaptic) helpers.triggerHaptic("damage");
    return;
  }

  // Rhythmic crawl bob & DEEP ECHOING METALLIC DUCT CLANG ONLY when physically crawling!
  const moveMag = Math.abs(cv.vz) + Math.abs(cv.pvx) * 0.4;
  if (moveMag > 0.18) {
    cv.crawlPhase += dt * (2.6 + moveMag * 2.3);
    cv.stepDistAcc += Math.abs(deltaZ) + Math.abs(cv.pvx) * dt * 0.35;
    if (cv.stepDistAcc >= 0.92) {
      cv.stepDistAcc = 0;
      if (audio && audio.playVentClang) audio.playVentClang();
      else if (audio && audio.playMetalStep) audio.playMetalStep(false);
    }
  }

  // Backing all the way out returns safely to the starting room (only after grace period!)
  if (cv.dist < -0.28 && cv.entryGrace <= 0) {
    cv.backedOut = true;
    cv.done = true;
    cv.active = false;
    return;
  } else if (cv.dist < 0.05 && cv.entryGrace > 0) {
    cv.dist = 0.05;
  }

  // Update randomly generated creepy vent critters (spiders, rats, bugs) darting across when approached!
  for (const cr of cv.critters || []) {
    const dz = cr.z - cv.dist;
    if (!cr.triggered && dz < 4.2 && dz > 0.3) cr.triggered = true;
    if (cr.triggered) {
      cr.x += cr.vx * dt;
      cr.phase += dt * 18;
    }
  }

  if (cv.dist > cv.length * 0.24 && cv.scurryX < 1.8) {
    cv.scurryX += dt * 1.9;
  }

  for (let i = cv.sparks.length - 1; i >= 0; i--) {
    const sp = cv.sparks[i];
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    sp.vy += 1.4 * dt;
    sp.life -= dt;
    if (sp.life <= 0) cv.sparks.splice(i, 1);
  }

  for (const it of cv.items) {
    const dz = it.z - cv.dist;

    if (it.kind === "fuse_gate") {
      if (it.opened) {
        it.openAnim = Math.min(1, it.openAnim + dt * 4.2);
      } else if (input.lightHeld && dz > 0.25 && dz < 4.6 && Math.abs(cv.px - it.fuseX) < 0.52) {
        it.lightCharge += dt;
        if (it.lightCharge >= 0.22) {
          triggerCrawlVentPulse(cv, audio, helpers);
        }
      }
      if (!it.opened && !it.hit && dz < 0.24 && dz > -0.24) {
        const throughGap = Math.abs(cv.px - it.openSide) < 0.36;
        if (!throughGap) {
          if (cv.vz > 0) cv.dist = it.z - 0.25;
          if (cv.invuln <= 0) {
            cv.invuln = 0.9;
            cv.flashMsg = "SEALED SHUTTER — ZAP FUSE [SPACE] OR WEAVE!";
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
        cv.vz = -1.2;
        const isShock = it.kind === "wire_top";
        cv.flashMsg = isShock ? "BZZT!! ELECTRIC SHOCK!" : "CLANG! STEAM PIPE";
        cv.flashColor = isShock ? "#6cf6ff" : "#ff5268";
        cv.flashTimer = 1.05;
        if (isShock) cv.shockFlash = 0.55;
        if (state) { state.shake = isShock ? 9 : 7; state.flash = 0.48; }
        if (isShock && audio && audio.playElectricShock) audio.playElectricShock();
        else if (audio) audio.playMetalLand(220, false);
        for (let k = 0; k < (isShock ? 16 : 10); k++) {
          cv.sparks.push({ x: cv.px, y: isShock ? -0.1 : 0.1, vx: (Math.random() - 0.5) * 2.6, vy: (Math.random() - 0.5) * 2.2, life: 0.45, col: isShock ? (k % 2 ? "#7cf6ff" : "#ffffff") : "#ffaa38" });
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

// ===== REAL-TIME PER-PIXEL 3D PERSPECTIVE-TEXTURED GALVANIZED STEEL DUCT RENDERER =====
function renderPerspectiveSteelDuct(cv, time, vpNormX, vpNormY, exitDz, sparkNearZ, sparkNearX, sparkOn) {
  ensureVentResources();
  if (!tunCtx || !tunImg || !texBuf) return;

  const data = tunImg.data;
  const tex = texBuf;
  const maxZ = 8.4;
  const halfH = 0.78;
  const camX = cv.px * 0.54;
  const camY = 0.04 + Math.sin(cv.crawlPhase) * 0.035;
  const pulseLift = cv.pulseFlash > 0 ? cv.pulseFlash * 1.2 : 0;

  // Flashlight spot center slightly right of center (aimed from right-hand dynamo flashlight!)
  const flCx = vpNormX + 0.05 + cv.pvx * 0.03;
  const flCy = vpNormY + 0.04 + Math.cos(cv.crawlPhase * 2) * 0.015;
  const fanAngle = time * 2.6;

  let ptr = 0;
  for (let py = 0; py < TUN_H; py++) {
    const ny = (py / TUN_H - vpNormY) * 2.0; // ~ -1..1
    for (let px = 0; px < TUN_W; px++) {
      const nx = (px / TUN_W - vpNormX) * 2.0; // ~ -1..1

      // Intersect ray (nx, ny, 1.0) with rectangular 3D HVAC tunnel:
      // Left wall: x = -1, Right wall: x = +1, Ceiling: y = -halfH, Floor: y = +halfH
      const tx = nx > 0.0001 ? (1.0 - camX) / nx : nx < -0.0001 ? (-1.0 - camX) / nx : 999.0;
      const ty = ny > 0.0001 ? (halfH - camY) / ny : ny < -0.0001 ? (-halfH - camY) / ny : 999.0;

      let z, u, v, plane; // plane: 0=left, 1=right, 2=ceil, 3=floor
      if (tx < ty) {
        z = tx;
        plane = nx < 0 ? 0 : 1;
        const hitY = camY + ny * z;
        u = (hitY + halfH) / (halfH * 2);
        v = (cv.dist + z) * 0.56;
      } else {
        z = ty;
        plane = ny < 0 ? 2 : 3;
        const hitX = camX + nx * z;
        u = (hitX + 1.0) * 0.5;
        v = (cv.dist + z) * 0.56;
      }

      // Far tunnel core past exit or beyond max fog distance
      if (z > maxZ || z > exitDz) {
        if (z >= exitDz && exitDz < maxZ + 1.5) {
          // Warm destination room glowing through far louver vent slats!
          const slat = ((py * 0.55) % 4) < 1.25;
          const eg = Math.max(0.15, 1.0 - exitDz / (maxZ + 1.5));
          if (slat) {
            data[ptr] = 10; data[ptr + 1] = 12; data[ptr + 2] = 18; data[ptr + 3] = 255;
          } else {
            data[ptr] = Math.min(255, (235 * eg) | 0);
            data[ptr + 1] = Math.min(255, (206 * eg) | 0);
            data[ptr + 2] = Math.min(255, (148 * eg) | 0);
            data[ptr + 3] = 255;
          }
        } else {
          data[ptr] = 4; data[ptr + 1] = 5; data[ptr + 2] = 9; data[ptr + 3] = 255;
        }
        ptr += 4;
        continue;
      }

      // Sample seamless 256×256 photorealistic riveted galvanized steel texture!
      const tu = (((u * TEX_SZ) | 0) & 255);
      const tv = (((v * TEX_SZ) | 0) & 255);
      const ti = (tv * TEX_SZ + tu) * 4;
      let tr = tex[ti];
      let tg = tex[ti + 1];
      let tb = tex[ti + 2];

      // Realistic corner Ambient Occlusion where walls meet floor & ceiling!
      const edgeDist = Math.min(u, 1.0 - u);
      const cornerAO = edgeDist < 0.14 ? (0.42 + (edgeDist / 0.14) * 0.58) : 1.0;

      // Structural dark metal rib flange every ~1.8 units along Z
      const zWorld = cv.dist + z;
      const ribFrac = zWorld - Math.floor(zWorld / 1.75) * 1.75;
      const onRib = ribFrac < 0.085;
      const ribShade = onRib ? 0.52 : 1.0;

      // Dynamic Flashlight Cone (warm halogen hotspot + wide soft spill + depth falloff!)
      const fx = (px / TUN_W) - flCx;
      const fy = (py / TUN_H) - flCy;
      const fDist2 = fx * fx + fy * fy * 1.15;
      const spotCore = Math.max(0, 1.0 - fDist2 * 10.5);
      const spotWide = Math.max(0, 1.0 - fDist2 * 2.8);
      const depthAtten = 1.0 / (1.0 + z * z * 0.16);
      const fog = Math.max(0, 1.0 - z / maxZ);

      // Subtle overhead exhaust fan shadow blades slicing light across the duct every ~3.5 units!
      const fanBand = Math.sin(zWorld * 1.85);
      let ceilLight = 0;
      if (fanBand > 0.65) {
        const blade = Math.sin(fanAngle + u * 6.283 + z * 0.8);
        const slotOpen = blade > -0.15 ? 1.0 : 0.22;
        ceilLight = (plane === 2 ? 0.58 : plane === 3 ? 0.34 : 0.22) * slotOpen * (fanBand - 0.65) * 2.5 * fog;
      }

      // Wet floor specular sheen catching the flashlight beam!
      let spec = 0;
      if (plane === 3 && spotWide > 0.05) {
        const wetNoise = ((tu * 7 ^ tv * 13) & 31) > 14 ? 1.0 : 0.45;
        spec = spotCore * spotCore * 0.65 * depthAtten * wetNoise;
      }

      // Warm destination exit spill light reflecting backwards along nearby steel panels!
      const distToExit = exitDz - z;
      const exitSpill = distToExit < 2.8 ? Math.pow(Math.max(0, 1.0 - distToExit / 2.8), 2.0) * 0.68 : 0;

      // Live cyan electric-arc bounce light on metal walls near sparking cables!
      let sparkBounce = 0;
      if (sparkOn && sparkNearZ > 0 && Math.abs(z - sparkNearZ) < 1.35) {
        const dzS = Math.abs(z - sparkNearZ);
        sparkBounce = (1.0 - dzS / 1.35) * 0.72 * fog;
      }

      // Combine realistic per-pixel lighting (warm halogen flashlight + cold steel ambient + ceiling fan + bounce!)
      const baseAmb = (plane === 0 ? 0.16 : plane === 1 ? 0.13 : plane === 2 ? 0.10 : 0.14) * fog;
      const flAmt = (spotCore * 1.18 + spotWide * 0.55) * depthAtten + pulseLift * fog * 0.7;

      const litR = (baseAmb * 0.78 + flAmt * 1.15 + ceilLight * 0.75 + exitSpill * 1.25 + sparkBounce * 0.35 + spec * 1.2) * cornerAO * ribShade;
      const litG = (baseAmb * 0.90 + flAmt * 1.02 + ceilLight * 0.95 + exitSpill * 1.05 + sparkBounce * 0.95 + spec * 1.1) * cornerAO * ribShade;
      const litB = (baseAmb * 1.18 + flAmt * 0.80 + ceilLight * 1.15 + exitSpill * 0.68 + sparkBounce * 1.35 + spec * 0.95) * cornerAO * ribShade;

      // Apply subtle PS1 ordered dithering in shadows for authentic retro grit!
      const dither = (((px & 1) * 2 + (py & 1)) - 1.5) * 2.2;
      let r = tr * litR + dither;
      let g = tg * litG + dither;
      let b = tb * litB + dither;

      data[ptr] = r < 4 ? 4 : r > 255 ? 255 : r | 0;
      data[ptr + 1] = g < 5 ? 5 : g > 255 ? 255 : g | 0;
      data[ptr + 2] = b < 8 ? 8 : b > 255 ? 255 : b | 0;
      data[ptr + 3] = 255;
      ptr += 4;
    }
  }

  tunCtx.putImageData(tunImg, 0, 0);
}

// ===== HIGH-CRAFT CURLED RUFFLES OVER-THE-SHOULDER COMPANION (EXACT PHOTO LIKENESS!) =====
function drawRufflesVentCompanion(ctx, x, y, bob, lookX, time) {
  ctx.save();
  ctx.translate(x, y + bob);
  // Subtle alert ear perk & head turn toward upcoming obstacles
  ctx.rotate(lookX * 0.08);

  // Fluffy curly white chest & lower body (clustered wool puffs!)
  const chestPuffs = [
    [-16, 12, 10], [-4, 14, 11], [8, 12, 10],
    [-12, 2, 9], [0, 3, 10], [10, 4, 8],
  ];
  ctx.fillStyle = "#08070d";
  for (const [px, py, pr] of chestPuffs) {
    ctx.beginPath(); ctx.arc(px, py, pr + 1.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#ede9df";
  for (const [px, py, pr] of chestPuffs) {
    ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
  }
  // Soft shadow on underside curls
  ctx.fillStyle = "rgba(110, 102, 96, 0.32)";
  ctx.beginPath(); ctx.arc(-10, 14, 7, 0, Math.PI * 2); ctx.arc(6, 15, 7, 0, Math.PI * 2); ctx.fill();

  // Chocolate-brown curly back/shoulder saddle patch peeking on right side
  ctx.fillStyle = "#6e4b36";
  ctx.beginPath(); ctx.arc(-15, 6, 7.5, 0, Math.PI * 2); ctx.arc(-19, 13, 6.5, 0, Math.PI * 2); ctx.fill();

  // Black leather collar + iconic RED STAR ID TAG!
  ctx.fillStyle = "#11121a";
  ctx.fillRect(-11, -3, 21, 4.2);
  ctx.strokeStyle = "#2c3144"; ctx.lineWidth = 0.8; ctx.strokeRect(-11, -3, 21, 4.2);
  // 5-point Red Star Tag hanging from silver ring!
  ctx.fillStyle = "#cfd8e4";
  ctx.beginPath(); ctx.arc(0, 1.5, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e62838";
  ctx.strokeStyle = "#14080c";
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? 4.8 : 2.1;
    const sx = Math.cos(a) * r;
    const sy = 5.6 + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Long floppy curly CHOCOLATE-BROWN ears!
  const earPuffs = [
    [-16, -15, 6.5], [-19, -8, 6.2], [-16, -2, 5.4],
    [15, -14, 6.5], [18, -7, 6.2], [15, -1, 5.4],
  ];
  ctx.fillStyle = "#08070d";
  for (const [ex, ey, er] of earPuffs) { ctx.beginPath(); ctx.arc(ex, ey, er + 1.6, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = "#5c3c28";
  for (const [ex, ey, er] of earPuffs) { ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill(); }

  // Curly CHOCOLATE-BROWN poodle crown (layered wool curls!)
  const headPuffs = [
    [-8, -24, 7.2], [0, -26, 8.2], [8, -24, 7.2],
    [-10, -17, 6.5], [0, -17, 8.5], [10, -17, 6.5],
  ];
  ctx.fillStyle = "#08070d";
  for (const [hx, hy, hr] of headPuffs) { ctx.beginPath(); ctx.arc(hx, hy, hr + 1.6, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = "#7a533c";
  for (const [hx, hy, hr] of headPuffs) { ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.fill(); }
  // Warm flashlight rim highlight on top chocolate curls!
  ctx.fillStyle = "#a87958";
  ctx.beginPath(); ctx.arc(-4, -27, 4.2, 0, Math.PI * 2); ctx.arc(4, -27, 4.5, 0, Math.PI * 2); ctx.fill();

  // Curly WHITE snout/muzzle + dark shiny nose + expressive eyes peering down the dark vent!
  ctx.fillStyle = "#f5f2eb";
  ctx.strokeStyle = "#08070d"; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(2 + lookX * 2.5, -12, 7.5, 5.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Shiny black nose
  ctx.fillStyle = "#121016";
  ctx.beginPath(); ctx.ellipse(4 + lookX * 3.5, -13.5, 2.8, 2.0, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(3.2 + lookX * 3.5, -14.5, 1.2, 0.9);
  // Warm dark eyes catching the flashlight glow
  const blink = Math.sin(time * 0.9) > 0.98;
  ctx.fillStyle = "#0c0910";
  if (!blink) {
    ctx.beginPath();
    ctx.arc(-4.5 + lookX * 2, -17.5, 2.1, 0, Math.PI * 2);
    ctx.arc(5.8 + lookX * 2, -17.5, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffe8b4";
    ctx.fillRect(-5.2 + lookX * 2, -18.5, 1.1, 1.1);
    ctx.fillRect(5.1 + lookX * 2, -18.5, 1.1, 1.1);
  }
  ctx.restore();
}

export function renderCrawlVent(ctx, W, H, cv, state, time) {
  if (!cv) return;
  ctx.save();

  const bobY = Math.sin(cv.crawlPhase) * (cv.dropSlideActive ? 4.2 : 2.6);
  const bobX = Math.cos(cv.crawlPhase * 0.5) * 1.4;
  const leanX = cv.px * 26;
  const slideTiltY = cv.dropSlideActive ? Math.min(H * 0.24, (cv.dropSlideTimer || 0) * H * 0.28) : 0;
  const vpX = W * 0.5 - leanX * 0.52 + bobX;
  const vpY = H * 0.45 + bobY + slideTiltY;
  const vpNormX = vpX / W;
  const vpNormY = vpY / H;
  const halfW0 = W * 0.50;
  const halfH0 = H * 0.50;
  const maxViewZ = 8.4;
  const exitDz = Math.max(0.15, cv.length - cv.dist);

  // Find closest live wire for real dynamic per-pixel cyan bounce lighting on the steel duct walls!
  let sparkNearZ = -1;
  let sparkNearX = 0;
  const sparkOn = Math.floor(time * 16) % 3 !== 0;
  for (const it of cv.items) {
    if (it.kind === "wire_top" || (it.kind === "fuse_gate" && !it.opened)) {
      const dz = it.z - cv.dist;
      if (dz > 0.1 && dz < 6.5 && (sparkNearZ < 0 || dz < sparkNearZ)) {
        sparkNearZ = dz;
        sparkNearX = it.x || it.fuseX || 0;
      }
    }
  }

  // 1. REAL-TIME PER-PIXEL PERSPECTIVE-MAPPED GALVANIZED STEEL DUCT!
  renderPerspectiveSteelDuct(cv, time, vpNormX, vpNormY, exitDz, sparkNearZ, sparkNearX, sparkOn);
  if (tunCanvas) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tunCanvas, 0, 0, W, H);
    ctx.imageSmoothingEnabled = true;
  }

  // Exact matching 3D perspective projection for obstacles so they anchor cleanly onto the textured walls!
  const proj = (z) => {
    const k = 1 / Math.max(0.12, z);
    const camX = cv.px * 0.54;
    const camY = 0.04 + Math.sin(cv.crawlPhase) * 0.035;
    const x0 = vpX + (-1.0 - camX) * halfW0 * k;
    const x1 = vpX + (1.0 - camX) * halfW0 * k;
    const y0 = vpY + (-0.78 - camY) * halfH0 * k;
    const y1 = vpY + (0.78 - camY) * halfH0 * k;
    return { x0, x1, y0, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) * 0.5, k };
  };

  // Far exit vent destination glow halo + occasional scurrying shadow silhouette!
  if (exitDz < maxViewZ + 1.2) {
    const er = proj(Math.max(0.18, exitDz));
    const g = ctx.createRadialGradient(er.cx, (er.y0 + er.y1) * 0.5, 2, er.cx, (er.y0 + er.y1) * 0.5, Math.max(24, er.w * 1.15));
    g.addColorStop(0, "rgba(255, 234, 178, 0.52)");
    g.addColorStop(0.5, "rgba(130, 198, 228, 0.16)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(er.x0 - er.w, er.y0 - er.h, er.w * 3, er.h * 3);

    if (cv.scurryX > -1.0 && cv.scurryX < 1.2) {
      const sx = er.cx + cv.scurryX * er.w * 0.45;
      poly(ctx, [[sx, er.y0 + er.h * 0.15], [sx + er.w * 0.12, er.y0 + er.h * 0.5], [sx + er.w * 0.05, er.y1], [sx - er.w * 0.06, er.y1]], "#050408");
    }
  }

  // 2. 3D EXTRUDED INDUSTRIAL OBSTACLES (BOLTED PIPES, LIVE CONDUITS, PNEUMATIC SHUTTERS, COINS)
  const visible = cv.items
    .map((it) => ({ it, dz: it.z - cv.dist }))
    .filter((o) => o.dz > 0.18 && o.dz < maxViewZ)
    .sort((a, b) => b.dz - a.dz);

  for (const { it, dz } of visible) {
    const r = proj(dz);
    const rBack = proj(dz + 0.28); // real 3D extruded thickness!
    const lit = Math.pow(Math.max(0.08, 1 - dz / (maxViewZ + 0.4)), 1.35);

    if (it.kind === "pipe_left" || it.kind === "pipe_right") {
      const isL = it.kind === "pipe_left";
      const pipeH = Math.max(7, r.h * 0.26);
      const py = r.y0 + r.h * 0.44;
      const tipX = r.cx + (isL ? it.reach : -it.reach) * (r.w * 0.5);
      const wallX = isL ? r.x0 : r.x1;
      const px0 = Math.min(wallX, tipX);
      const pw = Math.abs(tipX - wallX);

      // Grounded dark contact shadow cast onto the wet steel floor underneath pipe!
      const shY = r.y1 - r.h * 0.06;
      ctx.fillStyle = `rgba(2, 3, 6, ${(0.68 * lit).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(px0 + pw * 0.5, shY, pw * 0.52, Math.max(2.5, pipeH * 0.22), 0, 0, Math.PI * 2);
      ctx.fill();

      // Heavy bolted wall flange bracket anchoring pipe into the steel wall!
      const flW = Math.max(3, r.w * 0.055);
      ctx.fillStyle = `rgb(${Math.round(44 * lit)}, ${Math.round(50 * lit)}, ${Math.round(58 * lit)})`;
      ctx.fillRect(isL ? wallX - 1 : wallX - flW + 1, py - pipeH * 0.22, flW, pipeH * 1.44);
      ctx.strokeStyle = "rgba(5, 6, 10, 0.9)";
      ctx.lineWidth = 1.1;
      ctx.strokeRect(isL ? wallX - 1 : wallX - flW + 1, py - pipeH * 0.22, flW, pipeH * 1.44);

      // 3D cylindrical oxidized copper/cast-iron pipe with realistic specular highlight & dark underside!
      const pg = ctx.createLinearGradient(0, py, 0, py + pipeH);
      pg.addColorStop(0.00, `rgb(${Math.round(42 * lit)}, ${Math.round(30 * lit)}, ${Math.round(24 * lit)})`);
      pg.addColorStop(0.20, `rgb(${Math.round(198 * lit)}, ${Math.round(142 * lit)}, ${Math.round(104 * lit)})`);
      pg.addColorStop(0.38, `rgb(${Math.round(134 * lit)}, ${Math.round(84 * lit)}, ${Math.round(56 * lit)})`);
      pg.addColorStop(0.72, `rgb(${Math.round(46 * lit)}, ${Math.round(28 * lit)}, ${Math.round(22 * lit)})`);
      pg.addColorStop(1.00, `rgb(${Math.round(14 * lit)}, ${Math.round(10 * lit)}, ${Math.round(12 * lit)})`);
      ctx.fillStyle = pg;
      ctx.fillRect(px0, py, pw, pipeH);
      ctx.strokeStyle = "rgba(4, 5, 9, 0.92)";
      ctx.lineWidth = 1.25;
      ctx.strokeRect(px0, py, pw, pipeH);

      // Bolted end-cap collar + red spoked pressure valve wheel!
      const capW = Math.max(3.5, r.w * 0.045);
      ctx.fillStyle = `rgb(${Math.round(86 * lit)}, ${Math.round(96 * lit)}, ${Math.round(108 * lit)})`;
      ctx.fillRect(tipX - capW * 0.5, py - 2.5, capW, pipeH + 5);
      ctx.strokeRect(tipX - capW * 0.5, py - 2.5, capW, pipeH + 5);

      const wheelR = Math.max(3, pipeH * 0.34);
      ctx.strokeStyle = `rgb(${Math.round(188 * lit)}, ${Math.round(48 * lit)}, ${Math.round(52 * lit)})`;
      ctx.lineWidth = Math.max(1.4, pipeH * 0.11);
      ctx.beginPath();
      ctx.ellipse(tipX + (isL ? capW * 0.55 : -capW * 0.55), py + pipeH * 0.5, wheelR * 0.55, wheelR, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Multi-layered billowing pressure steam plume jetting into the duct!
      for (let s = 0; s < 3; s++) {
        const ph = (time * 2.2 + s * 0.33 + it.z) % 1;
        const sx = tipX + (isL ? 1 : -1) * (4 + ph * pipeH * 1.15);
        const sy = py + pipeH * 0.4 - ph * pipeH * 0.5;
        const sr = Math.max(2, pipeH * (0.22 + ph * 0.42));
        ctx.fillStyle = `rgba(218, 232, 242, ${(0.28 * (1 - ph) * lit).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
      }
    } else if (it.kind === "wire_top") {
      const cx = r.cx + it.x * (r.w * 0.5);
      const wireW = Math.max(6, r.w * it.halfW * 0.85);
      const dropH = r.h * 0.56;
      const sway = Math.sin(time * 6.5 + it.z) * (r.w * 0.028);

      // Ceiling bolted junction box
      const jbW = Math.max(6, r.w * 0.09);
      const jbH = Math.max(3, r.h * 0.06);
      ctx.fillStyle = `rgb(${Math.round(48 * lit)}, ${Math.round(54 * lit)}, ${Math.round(64 * lit)})`;
      ctx.fillRect(cx - jbW * 0.5, r.y0, jbW, jbH);
      ctx.strokeStyle = "#06070c"; ctx.lineWidth = 1; ctx.strokeRect(cx - jbW * 0.5, r.y0, jbW, jbH);

      // Thick braided dangling conduit
      ctx.strokeStyle = "#080a0f";
      ctx.lineWidth = Math.max(3, r.w * 0.038);
      ctx.beginPath();
      ctx.moveTo(cx, r.y0 + jbH);
      ctx.quadraticCurveTo(cx + sway * 0.5, r.y0 + dropH * 0.5, cx + sway, r.y0 + dropH);
      ctx.stroke();
      ctx.strokeStyle = `rgba(128, 158, 182, ${(0.68 * lit).toFixed(2)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(cx - 1, r.y0 + jbH);
      ctx.lineTo(cx + sway - 1, r.y0 + dropH);
      ctx.stroke();

      // Sputtering multi-bolt cyan-white electrical arc!
      const ex = cx + sway;
      const ey = r.y0 + dropH;
      if (sparkOn) {
        const ag = ctx.createRadialGradient(ex, ey, 1, ex, ey, wireW * 0.9);
        ag.addColorStop(0, `rgba(176, 248, 255, ${(0.78 * lit).toFixed(2)})`);
        ag.addColorStop(0.45, `rgba(68, 198, 255, ${(0.32 * lit).toFixed(2)})`);
        ag.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = ag;
        ctx.fillRect(ex - wireW, ey - wireW, wireW * 2, wireW * 2);

        ctx.strokeStyle = "#f0feff";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(ex - wireW * 0.36, ey);
        ctx.lineTo(ex - wireW * 0.10, ey + 4.5);
        ctx.lineTo(ex + wireW * 0.12, ey - 2.5);
        ctx.lineTo(ex + wireW * 0.36, ey + 3.5);
        ctx.stroke();
      }
    } else if (it.kind === "fuse_gate") {
      // Heavy corrugated steel pneumatic blast shutter with diagonal hazard stripes!
      const lift = it.openAnim * r.h * 0.88;
      const gapX = r.cx + it.openSide * (r.w * 0.5);
      const gapW = r.w * 0.34;
      const gy0 = r.y0 - lift;
      const bx = it.openSide < 0 ? gapX + gapW * 0.5 : r.x0;
      const bw = it.openSide < 0 ? Math.max(2, r.x1 - bx) : Math.max(2, (gapX - gapW * 0.5) - r.x0);

      // Shutter metallic gradient + horizontal corrugation ribs
      const sg = ctx.createLinearGradient(0, gy0, 0, gy0 + r.h);
      sg.addColorStop(0, `rgb(${Math.round(62 * lit)}, ${Math.round(70 * lit)}, ${Math.round(82 * lit)})`);
      sg.addColorStop(0.5, `rgb(${Math.round(40 * lit)}, ${Math.round(46 * lit)}, ${Math.round(56 * lit)})`);
      sg.addColorStop(1, `rgb(${Math.round(22 * lit)}, ${Math.round(26 * lit)}, ${Math.round(34 * lit)})`);
      ctx.fillStyle = sg;
      ctx.fillRect(bx, gy0, bw, r.h);
      ctx.strokeStyle = "#06070c";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(bx, gy0, bw, r.h);

      // Corrugated horizontal steel ribs
      ctx.strokeStyle = `rgba(12, 16, 22, ${(0.55 * lit).toFixed(2)})`;
      ctx.lineWidth = 1;
      for (let k = 1; k < 6; k++) {
        const ry = gy0 + (r.h * k) / 6;
        ctx.beginPath(); ctx.moveTo(bx + 1, ry); ctx.lineTo(bx + bw - 1, ry); ctx.stroke();
      }

      // Industrial yellow-black diagonal hazard chevrons along bottom shutter lip!
      const stripeH = Math.max(3.5, r.h * 0.088);
      const sy0 = gy0 + r.h - stripeH - 1;
      ctx.save();
      ctx.beginPath();
      ctx.rect(bx + 1, sy0, Math.max(1, bw - 2), stripeH);
      ctx.clip();
      ctx.fillStyle = `rgb(${Math.round(228 * lit)}, ${Math.round(178 * lit)}, ${Math.round(40 * lit)})`;
      ctx.fillRect(bx + 1, sy0, Math.max(1, bw - 2), stripeH);
      ctx.fillStyle = "rgba(8, 10, 14, 0.88)";
      const step = Math.max(6, stripeH * 1.4);
      for (let sx = bx - stripeH; sx < bx + bw + stripeH; sx += step) {
        poly(ctx, [[sx, sy0 + stripeH], [sx + step * 0.48, sy0 + stripeH], [sx + step * 0.48 + stripeH * 0.7, sy0], [sx + stripeH * 0.7, sy0]], "rgba(8, 10, 14, 0.88)");
      }
      ctx.restore();

      if (!it.opened) {
        const fx = r.cx + it.fuseX * (r.w * 0.5);
        const fy = r.y0 + r.h * 0.48;
        const sz = Math.max(5.5, r.w * 0.075);
        const pulse = 0.72 + 0.28 * Math.sin(time * 9);
        const fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, sz * 2.8);
        fg.addColorStop(0, `rgba(92, 244, 255, ${(0.72 * pulse).toFixed(2)})`);
        fg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = fg;
        ctx.fillRect(fx - sz * 2.8, fy - sz * 2.8, sz * 5.6, sz * 5.6);
        // Bolted industrial breaker housing + inset glowing cyan switch lever + red/green status LEDs!
        ctx.fillStyle = `rgb(${Math.round(34 * lit)}, ${Math.round(40 * lit)}, ${Math.round(50 * lit)})`;
        ctx.fillRect(fx - sz * 1.05, fy - sz * 1.25, sz * 2.1, sz * 2.5);
        ctx.strokeStyle = "#06070c"; ctx.lineWidth = 1.3;
        ctx.strokeRect(fx - sz * 1.05, fy - sz * 1.25, sz * 2.1, sz * 2.5);
        ctx.fillStyle = "#0a0e16";
        ctx.fillRect(fx - sz * 0.65, fy - sz * 0.72, sz * 1.3, sz * 1.45);
        ctx.fillStyle = "#7cf6ff";
        ctx.fillRect(fx - sz * 0.42, fy - sz * 0.45, sz * 0.84, sz * 0.52);
        ctx.fillStyle = "#ff3852";
        ctx.fillRect(fx + sz * 0.45, fy - sz * 1.02, Math.max(2, sz * 0.28), Math.max(2, sz * 0.28));
        if (dz < 4.8 && r.w > 46) {
          ctx.font = "bold 6.2px monospace";
          ctx.textAlign = "center";
          ctx.fillStyle = "#c8fcff";
          ctx.fillText("[SPACE] BREAKER", fx, fy - sz * 1.45 - 3);
        }
      }
    } else if (it.kind === "coin" && !it.collected) {
      const cx = r.cx + it.x * (r.w * 0.5);
      const cy = r.y1 - r.h * 0.16 + Math.sin(time * 6 + it.z) * 1.4;
      const rad = Math.max(2.5, r.w * 0.040);
      // Wet floor brass reflection underneath token
      ctx.fillStyle = `rgba(255, 212, 84, ${(0.32 * lit).toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(cx, r.y1 - r.h * 0.04, rad * 1.3, rad * 0.45, 0, 0, Math.PI * 2); ctx.fill();
      poly(ctx, [[cx, cy - rad], [cx + rad * 0.85, cy], [cx, cy + rad], [cx - rad * 0.85, cy]], "#f4d058", "#07060d", 1.2);
    }
  }

  // 2b. CREEPY RANDOMLY GENERATED VENT CRITTERS (SPIDERS, RATS & BUGS DARTING ACROSS THE DUCT!)
  for (const cr of cv.critters || []) {
    const dz = cr.z - cv.dist;
    if (dz <= 0.25 || dz >= maxViewZ || Math.abs(cr.x) > 1.25) continue;
    const r = proj(dz);
    const lit = Math.pow(Math.max(0.15, 1 - dz / maxViewZ), 1.2);
    const cx = r.cx + cr.x * (r.w * 0.5);
    const cy = cr.surface === "ceil" ? r.y0 + r.h * 0.10 : cr.surface === "wall" ? r.y0 + r.h * 0.44 : r.y1 - r.h * 0.08;
    const sc = Math.max(0.55, Math.min(2.2, r.w * 0.011));
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sc * (cr.vx < 0 ? -1 : 1), sc);
    if (cr.kind === "spider") {
      // 8 twitching arachnid legs + glossy dark abdomen & tiny red eyes!
      ctx.strokeStyle = "#08070d";
      ctx.lineWidth = 1.2;
      for (let leg = -2; leg <= 2; leg++) {
        if (leg === 0) continue;
        const wiggle = Math.sin(cr.phase + leg * 1.7) * 2.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(leg * 3.2, -3.5 + wiggle);
        ctx.lineTo(leg * 5.0, 2.5 + wiggle * 0.5);
        ctx.stroke();
      }
      ctx.fillStyle = `rgb(${Math.round(28 * lit)}, ${Math.round(24 * lit)}, ${Math.round(32 * lit)})`;
      ctx.beginPath(); ctx.ellipse(-2.5, 0, 3.6, 2.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(2.0, 0, 2.0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ff3850";
      ctx.fillRect(2.6, -1.0, 1.0, 1.0); ctx.fillRect(2.6, 0.3, 1.0, 1.0);
    } else if (cr.kind === "rat") {
      // Scurrying vent rat with long whipping tail & glowing tiny eye!
      ctx.strokeStyle = "#6c5658"; ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-5, 0); ctx.quadraticCurveTo(-10, Math.sin(cr.phase) * 3, -14, -1);
      ctx.stroke();
      ctx.fillStyle = `rgb(${Math.round(92 * lit)}, ${Math.round(86 * lit)}, ${Math.round(82 * lit)})`;
      ctx.beginPath(); ctx.ellipse(0, 0, 5.5, 3.0, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(5.2, 0.4, 2.8, 2.0, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffe866"; ctx.fillRect(5.8, -0.6, 1.1, 1.1);
    } else {
      // Skittering dark vent beetle/roach
      ctx.fillStyle = `rgb(${Math.round(78 * lit)}, ${Math.round(48 * lit)}, ${Math.round(34 * lit)})`;
      ctx.beginPath(); ctx.ellipse(0, 0, 3.4, 1.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#08070c"; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(3, 0); ctx.lineTo(6.5, -2); ctx.moveTo(3, 0); ctx.lineTo(6.5, 2); ctx.stroke();
    }
    ctx.restore();
  }

  // Live electric-shock fullscreen cyan-white lightning bolt overlay when zapped by live conduit!
  if ((cv.shockFlash || 0) > 0.02) {
    ctx.save();
    ctx.fillStyle = `rgba(128, 244, 255, ${(cv.shockFlash * 0.48).toFixed(2)})`;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.8;
    for (let b = 0; b < 3; b++) {
      ctx.beginPath();
      let bx = (b + 0.5) * (W / 3);
      ctx.moveTo(bx, 0);
      for (let seg = 1; seg <= 6; seg++) {
        bx += (Math.sin(time * 80 + b * 17 + seg * 9) * 26);
        ctx.lineTo(bx, (H * seg) / 6);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Motion speed-lines during LV02 Chute Drop-Slide!
  if (cv.dropSlideActive) {
    ctx.save();
    ctx.strokeStyle = "rgba(255, 224, 168, 0.45)";
    ctx.lineWidth = 1.4;
    for (let k = 0; k < 14; k++) {
      const ang = (k / 14) * Math.PI * 2 + time * 1.4;
      ctx.beginPath();
      ctx.moveTo(vpX + Math.cos(ang) * 24, vpY + Math.sin(ang) * 18);
      ctx.lineTo(vpX + Math.cos(ang) * (W * 0.65), vpY + Math.sin(ang) * (H * 0.65));
      ctx.stroke();
    }
    ctx.restore();
  }

  // Live flying sparks from breaker trips or pipe scrapes
  for (const sp of cv.sparks) {
    const sx = W * 0.5 + sp.x * (W * 0.36);
    const sy = H * 0.5 + sp.y * (H * 0.36);
    ctx.fillStyle = sp.col;
    ctx.fillRect(sx, sy, 2.2, 2.2);
  }

  // 3. SOFT FEATHERED VOLUMETRIC DUST-FILLED FLASHLIGHT BEAM ANCHORED AT THE FLASHLIGHT LENS!
  const handBobY = Math.sin(cv.crawlPhase) * 4.2;
  const handBobX = Math.cos(cv.crawlPhase * 0.5) * 3.0;
  const flHandX = W - 44 + cv.px * 18 + handBobX;
  const flHandY = H - 16 + handBobY;
  const flAngle = -0.34 + cv.pvx * 0.08 + (cv.rollTimer > 0 ? cv.rollDir * 0.16 : 0);
  const cosA = Math.cos(flAngle), sinA = Math.sin(flAngle);
  // Exact rotated world position of the flashlight's glowing glass lens (-26, -33)
  const lensX = flHandX + (-26 * cosA - -33 * sinA);
  const lensY = flHandY + (-26 * sinA + -33 * cosA);

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  // Soft layered radial haze from lens -> target center (zero hard polygon triangle edges!)
  for (let b = 0; b < 5; b++) {
    const t = b / 4;
    const bx = lensX + (vpX + cv.px * 18 - lensX) * t;
    const by = lensY + (vpY + 4 - lensY) * t;
    const br = 12 + t * (W * 0.24);
    const ba = (0.14 - t * 0.09);
    const bg = ctx.createRadialGradient(bx, by, 1, bx, by, br);
    bg.addColorStop(0, `rgba(255, 240, 194, ${ba.toFixed(3)})`);
    bg.addColorStop(0.55, `rgba(186, 218, 236, ${(ba * 0.35).toFixed(3)})`);
    bg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
  }

  // Drifting illuminated dust motes hanging in the stale HVAC air
  for (let d = 0; d < 18; d++) {
    const dx = vpX + Math.sin(time * 0.7 + d * 2.13) * (W * 0.30);
    const dy = vpY + Math.cos(time * 0.55 + d * 1.71) * (H * 0.24);
    const a = 0.20 + 0.26 * Math.sin(time * 3.2 + d);
    ctx.fillStyle = `rgba(255, 242, 206, ${a.toFixed(2)})`;
    ctx.fillRect(dx, dy, 1.4, 1.4);
  }
  ctx.restore();

  // 4. CINEMATIC FIRST-PERSON / OVER-THE-SHOULDER FOREGROUND (CENTER VIEW 100% OPEN & CLEAN!)
  ctx.save();
  if (cv.invuln > 0 && Math.floor(time * 18) % 2 === 0 && cv.rollTimer <= 0) ctx.globalAlpha = 0.62;

  // 4a. Lower-Left: Yellow Rain-Parka Shoulder + Crawling Gloved Left Hand + Brave Curly RUFFLES!
  const shX = 34 + cv.px * 14 - handBobX * 0.5;
  const shY = H + 8 + handBobY * 0.65;
  // Weathered ochre-yellow parka shoulder fold tucked cleanly into bottom-left corner
  const coatG = ctx.createLinearGradient(shX - 42, shY - 46, shX + 36, shY + 10);
  coatG.addColorStop(0, "#dca432");
  coatG.addColorStop(0.5, "#875a1a");
  coatG.addColorStop(1, "#18131a");
  poly(ctx, [[shX - 46, shY + 10], [shX - 36, shY - 42], [shX + 18, shY - 30], [shX + 38, shY + 10]], coatG, "#06070b", 2.0);
  // Dark tactical strap across parka shoulder
  poly(ctx, [[shX - 18, shY - 38], [shX - 8, shY - 35], [shX + 4, shY + 10], [shX - 10, shY + 10]], "#181d28", "#05060a", 1.2);

  // Reaching left gloved hand along cold steel duct floor when crawling!
  const reach = Math.max(0, Math.sin(cv.crawlPhase + Math.PI)) * 12;
  if (reach > 1.5) {
    poly(ctx, [[shX + 32, H + 4 - reach], [shX + 46, H - 14 - reach], [shX + 60, H - 10 - reach], [shX + 54, H + 6 - reach]], "#232a36", "#05060a", 1.4);
  }

  // RUFFLES peeking bravely beside your left parka shoulder!
  if (state && state.dog && state.dog.rescued) {
    drawRufflesVentCompanion(ctx, shX + 36, H - 18, Math.sin(cv.crawlPhase * 1.15) * 2.2, cv.pvx * 0.4, time);
  }

  // 4b. Lower-Right: First-Person Gloved Right Hand Gripping Ribbed Heavy-Metal Dynamo Flashlight!
  ctx.save();
  ctx.translate(flHandX, flHandY);
  ctx.rotate(-0.34 + cv.pvx * 0.08 + (cv.rollTimer > 0 ? cv.rollDir * 0.16 : 0));
  // Dark parka sleeve cuff entering from lower right
  poly(ctx, [[8, 22], [18, -6], [42, 4], [34, 30]], "#9e6b20", "#06070c", 1.8);
  // Ribbed gunmetal flashlight barrel
  const flBody = ctx.createLinearGradient(-28, -28, -8, -10);
  flBody.addColorStop(0, "#76869a");
  flBody.addColorStop(0.45, "#2b3342");
  flBody.addColorStop(1, "#0e121a");
  poly(ctx, [[-26, -34], [-10, -24], [14, -4], [0, 8], [-22, -16]], flBody, "#05060b", 1.6);
  // Flared flashlight bezel head + warm glowing glass reflector lens!
  poly(ctx, [[-32, -38], [-12, -26], [-18, -18], [-36, -30]], "#485668", "#05060b", 1.5);
  ctx.fillStyle = "#fff4c6";
  ctx.beginPath(); ctx.ellipse(-26, -33, 8.5, 4.5, 0.56, 0, Math.PI * 2); ctx.fill();
  // Gloved fingers wrapped around the flashlight grip
  poly(ctx, [[-6, -12], [12, -6], [16, 10], [-2, 12], [-10, 0]], "#1c222e", "#05060a", 1.5);
  ctx.strokeStyle = "#3e4a60"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(-4, -4); ctx.lineTo(10, 0); ctx.moveTo(-2, 3); ctx.lineTo(11, 6); ctx.stroke();
  ctx.restore();
  ctx.restore();

  // Deep claustrophobic edge vignette
  const vig = ctx.createRadialGradient(W * 0.5, H * 0.46, H * 0.24, W * 0.5, H * 0.5, W * 0.68);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(2, 3, 7, 0.72)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // 5. SLEEK DIEGETIC TOP VENT TELEMETRY BAR
  const prog = Math.max(0, Math.min(1, cv.dist / cv.length));
  const barW = Math.min(204, W - 36);
  const barX = Math.round((W - barW) * 0.5);
  const barY = 9;
  ctx.fillStyle = "rgba(6, 7, 12, 0.86)";
  ctx.fillRect(barX - 5, barY - 3, barW + 10, 17);
  ctx.strokeStyle = "rgba(235, 224, 198, 0.68)";
  ctx.lineWidth = 1;
  ctx.strokeRect(barX - 5, barY - 3, barW + 10, 17);
  ctx.fillStyle = "#141822";
  ctx.fillRect(barX, barY + 6, barW, 4);
  ctx.fillStyle = "#62f0ff";
  ctx.fillRect(barX, barY + 6, Math.round(barW * prog), 4);

  ctx.font = "bold 6px monospace";
  ctx.textAlign = "left";
  ctx.fillStyle = "#eee4cc";
  ctx.fillText(`VENT • ${cv.reason || "BYPASS"}`.slice(0, 27), barX, barY + 3.5);
  ctx.textAlign = "right";
  ctx.fillStyle = "#f2cf58";
  ctx.fillText(`+${cv.coins}¢`, barX + barW, barY + 3.5);

  if (cv.dist < 1.8 && !cv.flashTimer) {
    ctx.font = "bold 6.2px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(244, 234, 210, 0.90)";
    ctx.fillText("HOLD [W/▲] CRAWL • [A/D] WEAVE • [S/▼] BACK OUT", W * 0.5, H - 5);
  }
  if (cv.flashTimer > 0 && cv.flashMsg) {
    ctx.font = "bold 7.5px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#05060a";
    ctx.fillText(cv.flashMsg, W * 0.5 + 1, H * 0.26 + 1);
    ctx.fillStyle = cv.flashColor;
    ctx.fillText(cv.flashMsg, W * 0.5, H * 0.26);
  }

  ctx.restore();
}
