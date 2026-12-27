// EXT3 // BACKROOMS 99 — Living 1994 Atmosphere, Close-Call Phosphor Graze,
// VCR Channel-Switch Chyron, & Camcorder Still Snapshot (Purely Additive!)

import { ROOM_COLS, ROOM_ROWS, TILE_SIZE } from "./dungeon.js";
import { THEME_FAMILIES } from "./levels.js";

const ROOM_OX = 36;
const ROOM_OY = 40;
const ROOM_W = ROOM_COLS * TILE_SIZE;
const ROOM_H = ROOM_ROWS * TILE_SIZE;

export function createAtmosphereState() {
  return {
    footprints: [],      // { roomKey, x, y, age, life, kind, side }
    dashGhosts: [],      // { roomKey, x, y, age, life, dir }
    stepDist: 0,
    lastX: null,
    lastY: null,
    stepSide: 1,
    grazeCd: 0,
    grazeCount: 0,
    chyron: null,        // { code, name, sub, timer, maxTime }
    camFlash: 0,
    pendingPhotoSnap: false,
    lightningFlash: 0,
    lightningTimer: 6.5,
    thunderPending: 0,
  };
}

export function triggerFloorChyron(state, cfg) {
  if (!state.atmo) state.atmo = createAtmosphereState();
  state.atmo.footprints = [];
  state.atmo.dashGhosts = [];
  state.atmo.lastX = null;
  state.atmo.lastY = null;
  if (!cfg) return;
  state.atmo.chyron = {
    code: cfg.code || `LV${String(cfg.level || 0).padStart(2, "0")}`,
    name: (cfg.name || "LIMINAL SECTOR").toUpperCase(),
    sub: (cfg.subtitle || "PLAY ▶ SP • STEREO HI-FI").toUpperCase(),
    timer: 2.7,
    maxTime: 2.7,
  };
}

export function requestCamcorderSnap(state, audio, helpers) {
  if (!state.atmo) state.atmo = createAtmosphereState();
  state.atmo.pendingPhotoSnap = true;
  state.atmo.camFlash = 1.0;
  if (audio && audio.playCameraShutter) audio.playCameraShutter();
  if (helpers && helpers.triggerHaptic) helpers.triggerHaptic("pickup");
  if (helpers && helpers.spawnPopup && state.player) {
    helpers.spawnPopup(state.player.x, state.player.y - 20, "VHS STILL SAVED!", "#ffe888");
  }
}

export function capturePendingCamcorderSnap(glCanvas, state) {
  if (!state || !state.atmo || !state.atmo.pendingPhotoSnap || !glCanvas) return;
  state.atmo.pendingPhotoSnap = false;
  try {
    const out = document.createElement("canvas");
    out.width = glCanvas.width || 640;
    out.height = glCanvas.height || 480;
    const ctx = out.getContext("2d");
    ctx.drawImage(glCanvas, 0, 0, out.width, out.height);

    // Authentic 1994 Camcorder Date-Stamp Watermark in corner of saved still!
    const cfg = state.dungeon && state.dungeon.levelConfig;
    const code = cfg ? cfg.code : "LV00";
    const name = cfg ? cfg.name.toUpperCase() : "THE LOBBY";
    const pad = Math.max(12, Math.round(out.width * 0.025));
    const fs = Math.max(13, Math.round(out.width * 0.024));
    ctx.save();
    ctx.font = `bold ${fs}px "Courier New", monospace`;
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
    const label1 = `EXT3 // ${code} ${name}`;
    const label2 = "REC ● NOV 14 1994  SP";
    const w = Math.max(ctx.measureText(label1).width, ctx.measureText(label2).width) + 16;
    ctx.fillRect(out.width - pad - w, out.height - pad - fs * 2.5 - 6, w + 6, fs * 2.5 + 12);
    ctx.fillStyle = "#ffe488";
    ctx.fillText(label1, out.width - pad - 4, out.height - pad - fs - 6);
    ctx.fillStyle = "#ff5a78";
    ctx.fillText(label2, out.width - pad - 4, out.height - pad);
    ctx.restore();

    const a = document.createElement("a");
    a.href = out.toDataURL("image/png");
    a.download = `ext3-${code.toLowerCase()}-1994.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } catch {
    // Ignore headless/restricted download blocks safely
  }
}

export function updateAtmosphere(dt, state, audio, helpers) {
  if (!state.atmo) state.atmo = createAtmosphereState();
  const atmo = state.atmo;

  atmo.camFlash = Math.max(0, (atmo.camFlash || 0) - dt * 4.6);
  atmo.grazeCd = Math.max(0, (atmo.grazeCd || 0) - dt);
  if (atmo.chyron) {
    atmo.chyron.timer -= dt;
    if (atmo.chyron.timer <= 0) atmo.chyron = null;
  }

  // Decay footprints & dash afterimages
  for (let i = atmo.footprints.length - 1; i >= 0; i--) {
    atmo.footprints[i].age += dt;
    if (atmo.footprints[i].age >= atmo.footprints[i].life) atmo.footprints.splice(i, 1);
  }
  for (let i = atmo.dashGhosts.length - 1; i >= 0; i--) {
    atmo.dashGhosts[i].age += dt;
    if (atmo.dashGhosts[i].age >= atmo.dashGhosts[i].life) atmo.dashGhosts.splice(i, 1);
  }

  if (state.mode !== "playing" || state.paused || state.dialogPaused || !state.player || !state.currentRoom) return;

  const pl = state.player;
  const room = state.currentRoom;
  const roomKey = `${room.gx},${room.gy}`;
  const cfg = state.dungeon && state.dungeon.levelConfig;
  const floorNum = cfg ? cfg.num : 0;
  const theme = cfg ? cfg.theme : THEME_FAMILIES.LOBBY;
  const isRainFloor = floorNum === 1 || theme === THEME_FAMILIES.OFFICE;

  // Distant Thunderstorms on Rain Floors (LV01 Rainy Concrete Depot & LV04 Abandoned Office!)
  atmo.lightningFlash = Math.max(0, (atmo.lightningFlash || 0) - dt * 2.4);
  if (atmo.thunderPending > 0) {
    atmo.thunderPending -= dt;
    if (atmo.thunderPending <= 0) {
      atmo.thunderPending = 0;
      if (audio && audio.playDistantThunder) audio.playDistantThunder();
    }
  }
  if (isRainFloor && !room.specialRoom) {
    atmo.lightningTimer = (atmo.lightningTimer ?? 6.5) - dt;
    if (atmo.lightningTimer <= 0) {
      atmo.lightningTimer = 8.5 + Math.random() * 7.5;
      atmo.lightningFlash = 1.0;
      atmo.thunderPending = 0.45 + Math.random() * 0.45;
    }
  }

  // 1) Footprints as player moves (subtle wet rings in Poolrooms & Rain floors, damp steps in Lobby/Hotel, dust scuffs elsewhere)
  if (atmo.lastX !== null && room.mode !== "sidescroll") {
    const moved = Math.hypot(pl.x - atmo.lastX, pl.y - atmo.lastY);
    if (moved < 45) {
      atmo.stepDist += moved;
      if (atmo.stepDist >= 15) {
        atmo.stepDist = 0;
        atmo.stepSide = -atmo.stepSide;
        const kind =
          isRainFloor || theme === THEME_FAMILIES.POOLROOMS || theme === THEME_FAMILIES.COURTYARD || theme === THEME_FAMILIES.MOONLIT
            ? "water"
            : theme === THEME_FAMILIES.PIPES || theme === THEME_FAMILIES.SUBWAY || theme === THEME_FAMILIES.ABYSS
            ? "dust"
            : "carpet";
        atmo.footprints.push({
          roomKey,
          x: pl.x + atmo.stepSide * 2.5,
          y: pl.y + 7,
          age: 0,
          life: kind === "water" ? 1.5 : 2.1,
          kind,
        });
        if (atmo.footprints.length > 26) atmo.footprints.shift();
      }
    }
  }
  atmo.lastX = pl.x;
  atmo.lastY = pl.y;

  // 2) Crisp VHS Chromatic Afterimages during Phase Dash!
  if (pl.dashTimer > 0) {
    atmo.dashGhosts.push({
      roomKey,
      x: pl.x,
      y: pl.y,
      age: 0,
      life: 0.28,
      dir: pl.dir,
    });
    if (atmo.dashGhosts.length > 10) atmo.dashGhosts.shift();

    // 3) CLOSE-CALL PHOSPHOR GRAZE! Skimming past a monster or The Bacteria while dashing rewards skill!
    if (atmo.grazeCd <= 0) {
      let grazed = null;
      for (const e of room.enemies || []) {
        if (e.hp <= 0) continue;
        if (Math.hypot(e.x - pl.x, e.y - pl.y) < 35) {
          grazed = e;
          break;
        }
      }
      if (!grazed) {
        const apexes = (state.dungeon && (state.dungeon.apexes || (state.dungeon.apex ? [state.dungeon.apex] : []))) || [];
        for (const a of apexes) {
          if (a.roomKey === roomKey && Math.hypot(a.x - pl.x, a.y - pl.y) < 42) {
            grazed = a;
            break;
          }
        }
      }
      if (grazed) {
        atmo.grazeCd = 1.65;
        atmo.grazeCount = (atmo.grazeCount || 0) + 1;
        state.tokens = (state.tokens || 0) + 2;
        if (state.runStats) state.runStats.score = (state.runStats.score || 0) + 180;
        pl.sanity = Math.min(100, pl.sanity + 6);
        if (state.vcr) state.vcr.charge = Math.min(1.0, (state.vcr.charge || 0) + 0.22);
        state.hitstop = Math.max(state.hitstop || 0, 0.026);
        state.tearBoost = Math.max(state.tearBoost || 0, 0.36);
        if (audio && audio.playGrazeSpark) audio.playGrazeSpark();
        if (helpers && helpers.triggerHaptic) helpers.triggerHaptic("pickup");
        if (helpers && helpers.spawnParticles) {
          helpers.spawnParticles(pl.x, pl.y, ["#7cf6ff", "#ffe866", "#ff68c8", "#ffffff"], 14, 78);
        }
        if (helpers && helpers.spawnPopup) {
          helpers.spawnPopup(pl.x, pl.y - 18, "CLOSE CALL! +22% REW +2¢", "#7cf6ff");
        }
      }
    }
  }
}

export function drawRoomFootprints(ctx, room, state) {
  if (!room || !state || !state.atmo) return;
  const roomKey = `${room.gx},${room.gy}`;
  const fps = state.atmo.footprints;
  if (!fps || !fps.length) return;

  ctx.save();
  for (const f of fps) {
    if (f.roomKey !== roomKey) continue;
    const t = f.age / f.life;
    const a = Math.max(0, 1 - t);
    const x = ROOM_OX + f.x;
    const y = ROOM_OY + f.y;
    if (f.kind === "water") {
      ctx.strokeStyle = `rgba(170, 248, 255, ${(a * 0.42).toFixed(2)})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(x, y, 2.5 + t * 5.5, 1.5 + t * 3.0, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (f.kind === "dust") {
      ctx.fillStyle = `rgba(220, 210, 188, ${(a * 0.24).toFixed(2)})`;
      ctx.fillRect(Math.round(x - 2), Math.round(y - 1), 4, 2);
    } else {
      ctx.fillStyle = `rgba(42, 34, 18, ${(a * 0.26).toFixed(2)})`;
      ctx.fillRect(Math.round(x - 2), Math.round(y - 1), 3, 2);
    }
  }
  ctx.restore();
}

export function drawRoomAtmosphereOverlay(ctx, room, state, time) {
  if (!room || !state) return;
  const cfg = state.dungeon && state.dungeon.levelConfig;
  const theme = cfg ? cfg.theme : THEME_FAMILIES.LOBBY;
  const pl = state.player;
  const roomKey = `${room.gx},${room.gy}`;

  ctx.save();

  // 1) Crisp VHS Chromatic Phase-Dash Afterimages
  const ghosts = state.atmo && state.atmo.dashGhosts;
  if (ghosts && ghosts.length) {
    for (const g of ghosts) {
      if (g.roomKey !== roomKey) continue;
      const a = Math.max(0, 1 - g.age / g.life);
      const gx = Math.round(ROOM_OX + g.x);
      const gy = Math.round(ROOM_OY + g.y);
      ctx.globalAlpha = a * 0.48;
      ctx.fillStyle = "#5ceeff";
      ctx.fillRect(gx - 6, gy - 11, 10, 14);
      ctx.fillStyle = "#ff5c92";
      ctx.fillRect(gx - 3, gy - 10, 10, 14);
    }
    ctx.globalAlpha = 1;
  }

  // 2) Living Room-Matched Ambient Floating Motes + Full-Room Rain & Distant Thunderstorms (LV01 & LV04)!
  const floorNum = cfg ? cfg.num : 0;
  const isRainFloor = !room.specialRoom && (floorNum === 1 || theme === THEME_FAMILIES.OFFICE);

  if (isRainFloor) {
    // Authentic INDOOR rainy concrete station/depot atmosphere:
    // Rain pours diagonally OUTSIDE dark top-wall windows, while inside water DRIPS from ceiling leaks into floor puddles!
    ctx.save();
    ctx.beginPath();
    ctx.rect(ROOM_OX, ROOM_OY - 22, ROOM_W, ROOM_H + 22);
    ctx.clip();

    const lf = (state.atmo && state.atmo.lightningFlash) || 0;
    const mistG = ctx.createLinearGradient(0, ROOM_OY, 0, ROOM_OY + ROOM_H);
    mistG.addColorStop(0, "rgba(86, 138, 192, 0.13)");
    mistG.addColorStop(0.5, "rgba(32, 62, 102, 0.04)");
    mistG.addColorStop(1, "rgba(22, 42, 76, 0.11)");
    ctx.fillStyle = mistG;
    ctx.fillRect(ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);

    // 1) Rain streaming outside 3 dark industrial upper-wall windows (keeps indoor realism!)
    const winXs = [ROOM_OX + 42, ROOM_OX + 142, ROOM_OX + 242];
    for (let wi = 0; wi < winXs.length; wi++) {
      const wx = winXs[wi];
      const wy = ROOM_OY - 18;
      const ww = 34;
      const wh = 16;
      ctx.fillStyle = lf > 0.15 ? "rgba(176, 224, 255, 0.72)" : "rgba(12, 24, 42, 0.85)";
      ctx.fillRect(wx, wy, ww, wh);
      ctx.strokeStyle = "#3a4a5e";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(wx, wy, ww, wh);
      // Rain streaks pouring across the exterior glass pane
      ctx.save();
      ctx.beginPath(); ctx.rect(wx + 1, wy + 1, ww - 2, wh - 2); ctx.clip();
      ctx.strokeStyle = lf > 0.15 ? "rgba(240, 252, 255, 0.9)" : "rgba(156, 212, 252, 0.62)";
      ctx.lineWidth = 0.8;
      for (let s = 0; s < 7; s++) {
        const rx = wx + ((s * 6.3 - time * 18) % ww + ww) % ww;
        const ry = wy + ((s * 4.7 + time * 48) % wh);
        ctx.beginPath();
        ctx.moveTo(rx, ry - 4);
        ctx.lineTo(rx - 2.2, ry + 3);
        ctx.stroke();
      }
      ctx.restore();
      // Subtle moonlit rain-window reflection cast onto indoor concrete floor just below!
      ctx.fillStyle = lf > 0.15 ? "rgba(182, 232, 255, 0.24)" : "rgba(110, 172, 224, 0.08)";
      ctx.fillRect(wx - 2, ROOM_OY + 2, ww + 4, 22);
    }

    // 2) Indoor ceiling-leak water DRIPS falling straight down into rippling concrete floor puddles!
    const roomSeed = ((room.gx + 7) * 53 + (room.gy + 11) * 97) & 255;
    for (let p = 0; p < 10; p++) {
      const lx = ROOM_OX + 28 + (((roomSeed + p * 67) * 19) % (ROOM_W - 56));
      const ly = ROOM_OY + 28 + (((roomSeed + p * 43) * 29) % (ROOM_H - 56));
      // Subtle dark damp concrete puddle ring under each ceiling leak
      ctx.fillStyle = "rgba(18, 38, 62, 0.26)";
      ctx.beginPath();
      ctx.ellipse(lx, ly, 9 + (p % 3) * 3, 4.2 + (p % 2) * 1.4, 0, 0, Math.PI * 2);
      ctx.fill();

      const period = 1.35 + (p % 4) * 0.38;
      const ph = (time + p * 0.57) % period;
      const fallDur = 0.42;
      if (ph < fallDur) {
        // Vertical falling ceiling droplet!
        const tFall = ph / fallDur;
        const dropY = (ly - 58) + tFall * 58;
        ctx.strokeStyle = `rgba(190, 238, 255, ${(0.35 + tFall * 0.5).toFixed(2)})`;
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(lx, Math.max(ROOM_OY, dropY - 5));
        ctx.lineTo(lx, dropY);
        ctx.stroke();
      } else {
        // Expanding splash ripple ring where the ceiling drip just hit the puddle!
        const tRip = Math.min(1, (ph - fallDur) / 0.55);
        if (tRip < 1) {
          const rad = 1.4 + tRip * 8.0;
          const a = (1 - tRip) * (lf > 0.2 ? 0.68 : 0.48);
          ctx.strokeStyle = `rgba(186, 238, 255, ${a.toFixed(2)})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.ellipse(lx, ly, rad, rad * 0.48, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    // 3) Distant Thunderstorm Lightning Sheet-Flash glowing in from the rainy windows!
    if (lf > 0.02) {
      const doublePeak = lf > 0.65 ? (lf - 0.65) * 2.4 : lf > 0.35 ? (lf - 0.35) * 1.3 : lf * 0.6;
      const flashA = Math.min(0.42, Math.max(0, doublePeak * 0.40));
      const lg = ctx.createLinearGradient(ROOM_OX, ROOM_OY, ROOM_OX, ROOM_OY + ROOM_H);
      lg.addColorStop(0, `rgba(205, 238, 255, ${flashA.toFixed(2)})`);
      lg.addColorStop(0.55, `rgba(148, 204, 255, ${(flashA * 0.45).toFixed(2)})`);
      lg.addColorStop(1, `rgba(96, 152, 240, ${(flashA * 0.14).toFixed(2)})`);
      ctx.fillStyle = lg;
      ctx.fillRect(ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);
    }
    ctx.restore();
  }

  const seed = ((room.gx + 11) * 73 + (room.gy + 7) * 131 + ((cfg && cfg.level) || 0) * 19) & 1023;
  const isWater = theme === THEME_FAMILIES.POOLROOMS || theme === THEME_FAMILIES.COURTYARD || theme === THEME_FAMILIES.MOONLIT;
  const isEmber = theme === THEME_FAMILIES.PIPES || theme === THEME_FAMILIES.BOILER;
  const isAsh = theme === THEME_FAMILIES.CRIMSON || theme === THEME_FAMILIES.ABYSS || theme === THEME_FAMILIES.FINAL;

  for (let i = 0; i < 16; i++) {
    const h = (seed + i * 97) % 997;
    const speedY = isEmber ? -11 : isWater ? -5 : isAsh ? 7 : 3.5;
    const mx = ((h * 37.3 + Math.sin(time * (0.6 + (i % 4) * 0.25) + i) * 16 + time * (isEmber ? 6 : 2.5)) % (ROOM_W - 16) + (ROOM_W - 16)) % (ROOM_W - 16) + 8;
    const my = ((h * 53.7 + time * speedY * (0.7 + (i % 3) * 0.25)) % (ROOM_H - 16) + (ROOM_H - 16)) % (ROOM_H - 16) + 8;

    const nearLight = pl && (pl.battery > 10 || pl.cranking) && Math.hypot(mx - pl.x, my - pl.y) < 76;
    const twinkle = 0.45 + 0.55 * Math.sin(time * 3.8 + i * 1.7);
    const alpha = nearLight ? Math.min(0.92, 0.36 + twinkle * 0.52) : 0.14 + twinkle * 0.16;

    if (isWater) {
      ctx.fillStyle = nearLight ? `rgba(180, 252, 255, ${alpha.toFixed(2)})` : `rgba(128, 224, 240, ${alpha.toFixed(2)})`;
    } else if (isEmber) {
      ctx.fillStyle = `rgba(255, ${150 + (i % 3) * 35}, 62, ${Math.min(0.85, alpha * 1.35).toFixed(2)})`;
    } else if (isAsh) {
      ctx.fillStyle = i % 3 === 0 ? `rgba(255, 78, 112, ${alpha.toFixed(2)})` : `rgba(230, 226, 238, ${alpha.toFixed(2)})`;
    } else {
      ctx.fillStyle = nearLight ? `rgba(255, 246, 188, ${alpha.toFixed(2)})` : `rgba(245, 230, 172, ${alpha.toFixed(2)})`;
    }
    const sz = nearLight && i % 3 === 0 ? 2 : 1;
    ctx.fillRect(Math.round(ROOM_OX + mx), Math.round(ROOM_OY + my), sz, sz);
  }

  // 3) Subtle Breathing Danger Vignette on 1 Heart OR active Bacteria stalk in room!
  const lowHp = pl && pl.hp <= 1;
  const bacteriaInRoom = state.vcr && state.vcr.dangerProximity === 2;
  if ((lowHp || bacteriaInRoom) && state.mode === "playing") {
    const pulse = 0.5 + 0.5 * Math.sin(time * (lowHp ? 7.5 : 4.2));
    const edgeA = (lowHp ? 0.16 : 0.08) + pulse * (lowHp ? 0.16 : 0.09);
    ctx.strokeStyle = `rgba(235, 38, 68, ${edgeA.toFixed(2)})`;
    ctx.lineWidth = lowHp ? 5 : 3;
    ctx.strokeRect(ROOM_OX + 1, ROOM_OY + 1, ROOM_W - 2, ROOM_H - 2);
  }

  ctx.restore();
}

export function drawFloorChyronOSD(ctx, state, time, viewX, viewY, viewW, viewH) {
  if (!state || !state.atmo) return;
  const atmo = state.atmo;

  // Polaroid / Camcorder Snap White Flash
  if (atmo.camFlash > 0.02) {
    ctx.save();
    ctx.fillStyle = `rgba(255, 252, 240, ${(atmo.camFlash * 0.72).toFixed(2)})`;
    ctx.fillRect(viewX, viewY, viewW, viewH);
    ctx.restore();
  }

  // 1994 Sony VCR Channel-Switch Floor Title Chyron (non-blocking, auto-dissolves in 2.7s!)
  const ch = atmo.chyron;
  if (!ch || state.mode !== "playing" || state.paused || state.dialogPaused) return;

  const t = ch.timer / ch.maxTime;
  const slideIn = Math.min(1, (1 - t) / 0.14);
  const fadeOut = Math.min(1, t / 0.24);
  const alpha = Math.min(slideIn, fadeOut);
  if (alpha <= 0.02) return;

  ctx.save();
  ctx.globalAlpha = alpha * 0.94;
  const bx = viewX + Math.round(6 - (1 - slideIn) * 28);
  const bh = 23;
  const by = viewY + viewH - bh - 5;
  const bw = Math.min(viewW - 92, 168);

  // Chamfered 1994 Broadcast Chyron bar
  ctx.fillStyle = "rgba(12, 11, 16, 0.86)";
  ctx.fillRect(bx, by, bw, bh);
  // Left 3-color VHS ink spine bar
  ctx.fillStyle = "#cf3147";
  ctx.fillRect(bx, by, 3, 8);
  ctx.fillStyle = "#e5b63c";
  ctx.fillRect(bx, by + 8, 3, 8);
  ctx.fillStyle = "#3fb2aa";
  ctx.fillRect(bx, by + 16, 3, 8);

  ctx.strokeStyle = "#ede2c4";
  ctx.lineWidth = 1;
  ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);

  ctx.textAlign = "left";
  ctx.font = "bold 7.2px monospace";
  ctx.fillStyle = "#ffe888";
  ctx.fillText(`▶ ${ch.code} // ${ch.name}`.slice(0, 27), bx + 7, by + 10);
  ctx.font = "bold 5.4px monospace";
  ctx.fillStyle = "#a8ece6";
  ctx.fillText(ch.sub.slice(0, 32), bx + 7, by + 19);
  ctx.restore();
}
