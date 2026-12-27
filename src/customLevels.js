// BACKROOMED — 11 BESPOKE REFERENCE-INSPIRED CUSTOM LEVELS (LV04–LV14)
// Each floor after LV03 is handcrafted directly from its reference image/video
// with signature flooring, iconic architectural props, lighting & a distinct playable mechanic!
//
// LV04: DO NOT GO ALONE       (01_IMG_2723 — Japanese indoor waterpark, hiragana pillar, pink polka-dot rings)
// LV05: OVERGROWN ATRIUM      (02_IMG_2724 — White brutalist gallery with lush indoor grass & ceiling skylights)
// LV06: CLOUD TERRACE         (03_IMG_2725 — High-altitude striped-carpet sky balcony above blue fog & skyscraper)
// LV07: DEAD MALL // 2AM      (04_IMG_2728 — Midnight blue glass-dome mall, glossy checker tile, escalators, disco orbs)
// LV08: MIST WAVE POOL        (05_IMG_2730 — Foggy chlorine wave pool, ceiling grid lights, giant inflatable inner tubes)
// LV09: PASTEL STACKS         (06_vid_37a8 — Stacked pink & mint Victorian houses overflowing with cotton-candy foam)
// LV10: COSMIC ARCADE '99     (07_vid_66bf — AM 2:17 OCT 14 1999 Saturn cosmic carpet, twin cabinets, creeping folding chair)
// LV11: BALL-PIT LABYRINTH    (08_vid_8d63 — Jigsaw carpet, upside-down lime chairs, ball-pit lurkers & play-tubes)
// LV12: PASTEL LAZY RIVER     (09_vid_d16e — Pink/mint glossy checkers, winding blue lazy-river current, wall aquariums)
// LV13: CASCADE CONCOURSE     (10_vid_dbc9 — Vaporwave pink marble, triple cyan waterfall chutes, rainbow surf stairs)
// LV14: YELLOW RAPIDS         (11_vid_edfa — Flooded lime-yellow tunnel raft rapids, red/green signals, blackout arches)

const TILE_SIZE = 24;
const ROOM_COLS = 13;
const ROOM_ROWS = 9;
const ROOM_OX = 36;
const ROOM_OY = 40;
const ROOM_W = ROOM_COLS * TILE_SIZE; // 312
const ROOM_H = ROOM_ROWS * TILE_SIZE; // 216

export const CUSTOM_FLOOR_MIN = 4;
export const CUSTOM_FLOOR_MAX = 15;

export function isCustomRefFloor(floorNum) {
  return floorNum >= CUSTOM_FLOOR_MIN && floorNum <= CUSTOM_FLOOR_MAX;
}

// ===== 1. POPULATE BESPOKE ROOM MECHANICS FOR LV04–LV14 =====
export function populateCustomLevelRooms(dungeon, levelConfig, rng = Math.random) {
  const fl = levelConfig.num;
  if (!isCustomRefFloor(fl)) return;

  let roomIdx = 0;
  let bombsPlaced = 0;
  if (fl === 4) {
    dungeon.tremorsBombsNeeded = 3;
    dungeon.tremorsBombsCollected = 0;
    dungeon.tremorsNestBlown = false;
  }
  for (const room of dungeon.rooms.values()) {
    if (room.specialRoom || room.mode !== "topdown") continue;
    roomIdx++;
    const cx = ROOM_W / 2;
    const cy = ROOM_H / 2;

    // LV04: PERFECTION VALLEY (TREMORS PARODY!) — Floor-is-Lava Sand Vibrations, Graboids, Scared Ruffles & 3 Dynamite Nest Puzzle!
    if (fl === 4) {
      const safeRocks = [
        { x: 64, y: 66, rx: 28, ry: 20, label: "ROOF" },
        { x: 244, y: 68, rx: 26, ry: 19, label: "ROCK" },
        { x: 156, y: 156, rx: 32, ry: 20, label: "BOULDER" },
      ];
      if (room.role === "start" || room.role === "exit") {
        safeRocks.push({ x: cx, y: cy - 8, rx: 34, ry: 22, label: "SLAB" });
      }
      const hasGraboid = room.role !== "start" && room.role !== "exit";
      const hasBomb = bombsPlaced < 3 && room.role !== "exit" && (room.role === "tape" || roomIdx >= 2);
      let bomb = null;
      if (hasBomb) {
        bombsPlaced++;
        const rk = safeRocks[bombsPlaced % safeRocks.length];
        bomb = { x: rk.x, y: rk.y, collected: false, idx: bombsPlaced };
      }
      room.customFeat = {
        kind: "tremors_gulch",
        safeRocks,
        vibration: 0,
        ripples: [],
        graboid: hasGraboid
          ? {
              x: roomIdx % 2 === 0 ? 52 : ROOM_W - 52,
              y: ROOM_H - 46,
              vx: 0,
              vy: 0,
              hunting: false,
              eruptTimer: 0,
              eruptCd: 0,
              rumbleCd: 0,
            }
          : null,
        bomb,
        nest: room.role === "exit"
          ? { x: cx, y: cy + 8, planted: false, fuseTimer: 0, blown: false }
          : null,
      };
    }

    // LV05: DO NOT GO ALONE — Japanese Indoor Waterpark (lazy-river floating pool tubes that bounce faster when touched!)
    else if (fl === 5) {
      const rings = [
        { x: 96 + (roomIdx % 2) * 18, y: 124, r: 22, vx: 22, vy: 8, boostVx: 0, boostVy: 0, phase: roomIdx * 1.1 },
        { x: 216 - (roomIdx % 2) * 16, y: 92, r: 22, vx: -18, vy: 12, boostVx: 0, boostVy: 0, phase: roomIdx * 2.3 },
        { x: 156, y: 152, r: 19, vx: 16, vy: -10, boostVx: 0, boostVy: 0, phase: roomIdx * 3.1 },
      ];
      room.customFeat = {
        kind: "waterpark_buddy",
        rings,
        pillar: { x: 228, y: 54 }, // Cream/blue cylindrical pillar with red Japanese warning
        aloneTimer: 0,
        ringWaveCd: 0,
      };
    }

    // LV06: OVERGROWN ATRIUM — Indoor Grass Stealth & Skylight Sanctuaries
    else if (fl === 6) {
      const grassPatches = [
        { x: 56, y: 56, w: 86, h: 52 },
        { x: 174, y: 116, w: 88, h: 54 },
      ];
      if (roomIdx % 2 === 0) {
        grassPatches.push({ x: 174, y: 54, w: 72, h: 44 });
      }
      const skylights = [
        { x: cx, y: cy - 10, r: 30, phase: roomIdx * 0.9 },
        { x: 90, y: 152, r: 24, phase: roomIdx * 1.7 },
      ];
      room.customFeat = {
        kind: "overgrown_atrium",
        grassPatches,
        skylights,
        stealthActive: false,
      };
    }

    // LV07: CLOUD TERRACE — High-Altitude Crosswind & Unguarded Fog Abyss
    else if (fl === 7) {
      const pillars = [
        { x: 108, y: 84, r: 16 },
        { x: 204, y: 132, r: 16 },
      ];
      room.customFeat = {
        kind: "cloud_terrace",
        pillars,
        gustCycle: (roomIdx * 2.1) % 8.5,
        gustDir: roomIdx % 2 === 0 ? -1 : 1, // pushes left or right toward abyss edge
        gustStrength: 0,
        gustTelegraph: 0,
      };
    }

    // LV08: DEAD MALL // 2AM — Escalator Lanes & Hanging Disco Prism Orbs
    else if (fl === 8) {
      const dir = roomIdx % 2 === 0 ? 1 : -1;
      const escalators = [
        { x: 56, y: 74, w: 200, h: 24, vx: dir * 64, vy: 0 },
        { x: 56, y: 134, w: 200, h: 24, vx: -dir * 64, vy: 0 },
      ];
      const discoOrbs = [
        { x: cx, y: cy, r: 14, flashTimer: 0, cd: 0 },
      ];
      room.customFeat = {
        kind: "dead_mall",
        escalators,
        discoOrbs,
      };
    }

    // LV09: MIST WAVE POOL — Rolling Tidal Wave Surges & Giant Inflatable Tube Bumpers
    else if (fl === 9) {
      const tubes = [
        { x: 96, y: 92, vx: 0, vy: 0, r: 16, color: "#ffd838", inner: "#8c6e18" },
        { x: 214, y: 126, vx: 0, vy: 0, r: 16, color: "#2ea848", inner: "#164e24" },
        { x: 156, y: 154, vx: 0, vy: 0, r: 14, color: "#e84858", inner: "#6c1824" },
      ];
      room.customFeat = {
        kind: "mist_wavepool",
        tubes,
        waveTimer: 3.5 + (roomIdx % 3) * 1.1,
        waveActive: false,
        waveX: -40,
        waveDir: roomIdx % 2 === 0 ? 1 : -1,
      };
    }

    // LV10: PASTEL STACKS — Rising Bubblegum Cotton-Foam Banks & Mint Porch Loot
    else if (fl === 10) {
      const foams = [
        { x: 88, y: 88, r: 30, cleared: 0, hasLoot: roomIdx % 2 === 0, looted: false },
        { x: 222, y: 132, r: 32, cleared: 0, hasLoot: roomIdx % 2 === 1, looted: false },
        { x: 156, y: 112, r: 26, cleared: 0, hasLoot: false, looted: false },
      ];
      room.customFeat = {
        kind: "pastel_stacks",
        foams,
        tidePhase: roomIdx * 1.4,
      };
    }

    // LV11: COSMIC ARCADE '99 — 2:17 AM Twin Arcade Cabinets, Laser Overclock & Creeping Metal Chair
    else if (fl === 11) {
      const cabinets = [
        { x: 40, y: 74, side: "L", lit: true, cd: 0, col: "#ff5ce8" },
        { x: 40, y: 142, side: "L", lit: false, cd: 0, col: "#5ceeff" },
        { x: ROOM_W - 40, y: 74, side: "R", lit: false, cd: 0, col: "#ffe848" },
        { x: ROOM_W - 40, y: 142, side: "R", lit: true, cd: 0, col: "#68ff9e" },
      ];
      room.customFeat = {
        kind: "cosmic_arcade",
        cabinets,
        laserTimer: 0,
        laserY: cy,
        creepyChair: { x: cx + 22, y: cy - 6, creepCd: 0, movedCount: 0 },
      };
    }

    // LV12: BALL-PIT LABYRINTH — Deep Ball-Pit Basins, Hidden Lurker Ripples & Yellow Play-Tube Shortcuts
    else if (fl === 12) {
      const pits = [
        { x: 64, y: 66, w: 76, h: 86, lurkerPhase: roomIdx * 1.3 },
        { x: 176, y: 66, w: 76, h: 86, lurkerPhase: roomIdx * 2.7 + 1.1 },
      ];
      const playTube = {
        ax: 50, ay: 174,
        bx: ROOM_W - 50, by: 46,
        cd: 0,
      };
      room.customFeat = {
        kind: "ballpit_labyrinth",
        pits,
        playTube,
        lurkerSnapCd: 0,
      };
    }

    // LV13: PASTEL LAZY RIVER — Winding Directional River Channels & Glowing Wall Aquariums
    else if (fl === 13) {
      const dir = roomIdx % 2 === 0 ? 1 : -1;
      const riverBands = [
        { x: 32, y: 68, w: ROOM_W - 64, h: 28, vx: dir * 68, vy: 0 },
        { x: 32, y: 128, w: ROOM_W - 64, h: 28, vx: -dir * 68, vy: 0 },
      ];
      const aquarium = { x: ROOM_W - 22, y: cy, zappedCd: 0, glowTimer: 0 };
      room.customFeat = {
        kind: "pastel_river",
        riverBands,
        aquarium,
      };
    }

    // LV14: CASCADE CONCOURSE — Vaporwave Pink Marble, Triple Overhead Cyan Waterfall Chutes & Rainbow Surf Stairs
    else if (fl === 14) {
      const chutes = [
        { x: 86, y: 108, r: 24, phase: 0.0, active: false, splashTimer: 0 },
        { x: 156, y: 108, r: 24, phase: 2.2, active: false, splashTimer: 0 },
        { x: 226, y: 108, r: 24, phase: 4.4, active: false, splashTimer: 0 },
      ];
      const rainbowDeck = { x: 40, y: 156, w: ROOM_W - 80, h: 32 }; // Dry high-ground rainbow stairs
      room.customFeat = {
        kind: "cascade_concourse",
        chutes,
        rainbowDeck,
      };
    }

    // LV15: YELLOW RAPIDS — Flooded Lime-Yellow Raft Rapids, Red/Green Tunnel Signals & Blackout Arches
    else if (fl === 15) {
      const dir = roomIdx % 2 === 0 ? 1 : -1;
      const signals = [
        { x: 98, y: 58, green: true },
        { x: 214, y: 58, green: false },
      ];
      room.customFeat = {
        kind: "yellow_rapids",
        flowVx: dir * 56,
        signalTimer: 0,
        signals,
        darkTunnelTimer: 2.8 + (roomIdx % 2) * 1.5,
        inDarkTunnel: false,
        boostTimer: 0,
      };
    }
  }
  // Guarantee at least 3 Dynamite Bundles exist on LV04 Perfection Valley!
  if (fl === 4 && bombsPlaced < 3) {
    for (const room of dungeon.rooms.values()) {
      if (bombsPlaced >= 3) break;
      if (room.customFeat && room.customFeat.kind === "tremors_gulch" && !room.customFeat.bomb && room.role !== "exit") {
        bombsPlaced++;
        const rk = room.customFeat.safeRocks[0] || { x: 80, y: 80 };
        room.customFeat.bomb = { x: rk.x, y: rk.y, collected: false, idx: bombsPlaced };
      }
    }
  }
}

// Helper for LV05 enemy stealth check
export function isPlayerStealthedInGrass(state) {
  const f = state && state.currentRoom && state.currentRoom.customFeat;
  return Boolean(f && f.kind === "overgrown_atrium" && f.stealthActive);
}

// ===== 2. UPDATE ALL 11 CUSTOM LEVEL MECHANICS EVERY FRAME =====
export function updateCustomLevelMechanics(dt, state, audio, helpers) {
  if (!state || state.mode !== "playing" || state.paused || state.dialogPaused) return;
  if (state.crawlVent && state.crawlVent.active) return;
  const room = state.currentRoom;
  const pl = state.player;
  if (!room || !pl || !room.customFeat || room.mode !== "topdown") return;

  const f = room.customFeat;
  const time = state.time || 0;
  const moveEnt = helpers.moveWithCollision;

  // --- LV04: PERFECTION VALLEY (TREMORS PARODY!) — Floor-is-Lava Vibrations, Graboids, Scared Ruffles & TNT Nest Puzzle! ---
  if (f.kind === "tremors_gulch") {
    const onRock = f.safeRocks.some((rk) => {
      const dx = (pl.x - rk.x) / rk.rx;
      const dy = (pl.y - rk.y) / rk.ry;
      return dx * dx + dy * dy <= 1.05;
    });
    pl.onSafeRock = onRock;

    // Walking on bare desert sand creates seismic ripples that wake up the burrowing Graboid!
    const dogOnSand = state.dog && state.dog.rescued && !state.dog.carried && !onRock;
    if (!onRock && (pl.moving || dogOnSand)) {
      f.vibration = Math.min(1.0, (f.vibration || 0) + dt * (pl.dashTimer ? 0.15 : 0.65));
      if (Math.random() < dt * 5.5) {
        f.ripples.push({ x: pl.x, y: pl.y + 4, r: 3, maxR: 34, age: 0, life: 0.65 });
      }
    } else {
      f.vibration = Math.max(0, (f.vibration || 0) - dt * 0.42);
    }
    for (let i = f.ripples.length - 1; i >= 0; i--) {
      f.ripples[i].age += dt;
      if (f.ripples[i].age >= f.ripples[i].life) f.ripples.splice(i, 1);
    }

    // Collect Burt's Dynamite / Pipe-Bomb Bundles!
    if (f.bomb && !f.bomb.collected && Math.hypot(pl.x - f.bomb.x, pl.y - f.bomb.y) < 26) {
      f.bomb.collected = true;
      state.dungeon.tremorsBombsCollected = (state.dungeon.tremorsBombsCollected || 0) + 1;
      const got = state.dungeon.tremorsBombsCollected;
      const need = state.dungeon.tremorsBombsNeeded || 3;
      if (audio && audio.playPickup) audio.playPickup(false);
      if (helpers.spawnParticles) helpers.spawnParticles(f.bomb.x, f.bomb.y, ["#ff4448", "#ffe866", "#ffffff"], 18, 72);
      if (helpers.spawnPopup) {
        helpers.spawnPopup(
          f.bomb.x,
          f.bomb.y - 16,
          got >= need ? "ALL 3 TNT FOUND! BLOW THE EXIT NEST!" : `BURT'S DYNAMITE (${got}/${need})!`,
          "#ffaa48"
        );
      }
    }

    // Detonate planted Dynamite on Graboid Nest sealing the Exit TV!
    if (f.nest && f.nest.planted && !f.nest.blown) {
      f.nest.fuseTimer -= dt;
      if (Math.random() < dt * 16 && helpers.spawnParticles) {
        helpers.spawnParticles(f.nest.x, f.nest.y - 8, ["#ffe866", "#ff6838", "#ffffff"], 2, 48);
      }
      if (f.nest.fuseTimer <= 0) {
        f.nest.blown = true;
        state.dungeon.tremorsNestBlown = true;
        state.shake = Math.max(state.shake || 0, 12);
        state.flash = 0.72;
        if (audio && audio.playBombExplosion) audio.playBombExplosion();
        if (helpers.spawnParticles) helpers.spawnParticles(f.nest.x, f.nest.y, ["#ff6838", "#ffe866", "#d4a672", "#ffffff"], 38, 125);
        if (helpers.spawnPopup) helpers.spawnPopup(f.nest.x, f.nest.y - 22, "KA-BOOM!! EXIT TV UNLOCKED!", "#ffe866");
      }
    }

    // Subterranean Graboid AI + Scared Ruffles reaction!
    const gb = f.graboid;
    if (gb) {
      gb.eruptCd = Math.max(0, (gb.eruptCd || 0) - dt);
      gb.rumbleCd = Math.max(0, (gb.rumbleCd || 0) - dt);
      gb.eruptTimer = Math.max(0, (gb.eruptTimer || 0) - dt);
      gb.hunting = f.vibration > 0.22 || gb.eruptTimer > 0;

      // Whenever a Graboid is active in the room, Ruffles gets visibly scared & wants to be picked up!
      if (state.dog && state.dog.rescued) {
        state.dog.scared = true;
        if (!state.dog.carried && Math.random() < dt * 0.45) {
          state.dog.bubbleText = "*whimper* HOLD ME!";
          state.dog.bubbleTimer = 1.6;
        }
      }

      if (gb.hunting) {
        if (gb.rumbleCd <= 0) {
          gb.rumbleCd = 1.65;
          if (audio && audio.playTremorsRumble) audio.playTremorsRumble();
        }
        const tx = onRock ? pl.x + Math.cos(time * 2.2) * 52 : pl.x;
        const ty = onRock ? pl.y + Math.sin(time * 2.2) * 42 : pl.y;
        const dx = tx - gb.x;
        const dy = ty - gb.y;
        const dist = Math.hypot(dx, dy) || 1;
        const spd = onRock ? 34 : 74;
        gb.vx = (dx / dist) * spd;
        gb.vy = (dy / dist) * spd;
        gb.x = Math.max(24, Math.min(ROOM_W - 24, gb.x + gb.vx * dt));
        gb.y = Math.max(30, Math.min(ROOM_H - 24, gb.y + gb.vy * dt));
        if (Math.random() < dt * 10) {
          f.ripples.push({ x: gb.x, y: gb.y, r: 4, maxR: 22, age: 0, life: 0.45 });
        }
        // Erupt if close to player standing on bare sand!
        if (!onRock && !pl.dashTimer && Math.hypot(pl.x - gb.x, pl.y - gb.y) < 22 && gb.eruptCd <= 0) {
          gb.eruptTimer = 1.05;
          gb.eruptCd = 2.6;
          state.shake = Math.max(state.shake || 0, 8);
          if (audio && audio.playTremorsRumble) audio.playTremorsRumble();
          if (helpers.spawnParticles) helpers.spawnParticles(gb.x, gb.y, ["#cfa068", "#7c3824", "#ffaa48"], 22, 92);
          if (helpers.damagePlayer) helpers.damagePlayer(1, "chomped by a burrowing Graboid! Stay on boulders!");
          else if (helpers.spawnPopup) helpers.spawnPopup(gb.x, gb.y - 20, "GRABOID ERUPTION!!", "#ff5268");
        }
      } else {
        // Slowly patrol desert perimeter waiting for footsteps
        gb.x += Math.cos(time * 0.75) * 24 * dt;
        gb.y += Math.sin(time * 0.65) * 20 * dt;
        gb.x = Math.max(28, Math.min(ROOM_W - 28, gb.x));
        gb.y = Math.max(34, Math.min(ROOM_H - 28, gb.y));
      }
    } else if (state.dog && state.dog.rescued) {
      state.dog.scared = false;
    }
  }

  // --- LV05: DO NOT GO ALONE (Lazy-River Floating Pink Pool Tubes that Glide Faster When Bumped!) ---
  else if (f.kind === "waterpark_buddy") {
    f.ringWaveCd = Math.max(0, (f.ringWaveCd || 0) - dt);
    let inRing = false;
    for (const rg of f.rings) {
      // Smooth circular lazy-river current drift!
      const cx = ROOM_W * 0.5;
      const cy = ROOM_H * 0.5;
      const rx = rg.x - cx;
      const ry = rg.y - cy;
      const rd = Math.hypot(rx, ry) || 1;
      // Tangential lazy-river orbital flow
      const flowX = (-ry / rd) * 26 + Math.cos(time * 0.7 + rg.phase) * 8;
      const flowY = (rx / rd) * 18 + Math.sin(time * 0.7 + rg.phase) * 6;
      rg.boostVx = (rg.boostVx || 0) * Math.pow(0.24, dt);
      rg.boostVy = (rg.boostVy || 0) * Math.pow(0.24, dt);
      rg.x += (flowX + rg.boostVx) * dt;
      rg.y += (flowY + rg.boostVy) * dt;
      // Bounce cleanly off tiled pool walls!
      if (rg.x < 40) { rg.x = 40; rg.boostVx = Math.abs(rg.boostVx) * 0.7 + 20; }
      if (rg.x > ROOM_W - 40) { rg.x = ROOM_W - 40; rg.boostVx = -Math.abs(rg.boostVx) * 0.7 - 20; }
      if (rg.y < 44) { rg.y = 44; rg.boostVy = Math.abs(rg.boostVy) * 0.7 + 16; }
      if (rg.y > ROOM_H - 36) { rg.y = ROOM_H - 36; rg.boostVy = -Math.abs(rg.boostVy) * 0.7 - 16; }

      // Touching a floating tube physically nudges it out of the way and sends it gliding faster!
      const pd = Math.hypot(pl.x - rg.x, pl.y - rg.y) || 1;
      if (pd < rg.r + 10) {
        inRing = true;
        const push = pl.moving ? 145 : 75;
        rg.boostVx += ((rg.x - pl.x) / pd) * push * dt * 4.2;
        rg.boostVy += ((rg.y - pl.y) / pd) * push * dt * 4.2;
      }
    }
    const dogClose = state.dog && state.dog.rescued && Math.hypot(pl.x - state.dog.x, pl.y - state.dog.y) < 72;
    const miloClose = room.miloCamp && Math.hypot(pl.x - room.miloCamp.x, pl.y - room.miloCamp.y) < 84;
    if (inRing || dogClose || miloClose) {
      f.aloneTimer = Math.max(0, (f.aloneTimer || 0) - dt * 2.2);
      if (inRing) pl.sanity = Math.min(100, pl.sanity + dt * 3.8);
    } else {
      f.aloneTimer = (f.aloneTimer || 0) + dt;
      if (f.aloneTimer > 2.4) {
        pl.sanity = Math.max(8, pl.sanity - dt * 2.2);
        if (Math.random() < dt * 0.45 && helpers.spawnPopup) {
          helpers.spawnPopup(pl.x, pl.y - 18, "DON'T GO ALONE!", "#ff6c96");
        }
      }
    }
  }

  // --- LV05: OVERGROWN ATRIUM (Tall Grass Stealth & Skylight Recharge Sanctuaries) ---
  else if (f.kind === "overgrown_atrium") {
    let inGrass = false;
    for (const g of f.grassPatches) {
      if (pl.x >= g.x && pl.x <= g.x + g.w && pl.y >= g.y && pl.y <= g.y + g.h) {
        inGrass = true;
        break;
      }
    }
    const wasStealth = f.stealthActive;
    f.stealthActive = inGrass && !pl.dashTimer && !(state.flashlightOn && pl.battery > 15);
    if (f.stealthActive && !wasStealth && helpers.spawnPopup) {
      helpers.spawnPopup(pl.x, pl.y - 16, "🌿 HIDDEN IN TURF", "#74ff9e");
    }
    for (const sk of f.skylights) {
      if (Math.hypot(pl.x - sk.x, pl.y - sk.y) < sk.r) {
        pl.battery = Math.min(100, pl.battery + dt * 24);
        pl.sanity = Math.min(100, pl.sanity + dt * 5.0);
      }
    }
  }

  // --- LV06: CLOUD TERRACE (Skyline Crosswind Gusts & Concrete Windbreak Pillars) ---
  else if (f.kind === "cloud_terrace") {
    f.gustCycle = (f.gustCycle + dt) % 8.5;
    if (f.gustCycle > 4.2 && f.gustCycle <= 5.5) {
      f.gustTelegraph = (f.gustCycle - 4.2) / 1.3;
      f.gustStrength = 0;
    } else if (f.gustCycle > 5.5 && f.gustCycle <= 8.0) {
      f.gustTelegraph = 0;
      f.gustStrength = Math.sin(((f.gustCycle - 5.5) / 2.5) * Math.PI);
    } else {
      f.gustTelegraph = 0;
      f.gustStrength = 0;
    }
    if (f.gustStrength > 0.12 && moveEnt) {
      const sheltered = f.pillars.some((p) => {
        const dy = Math.abs(pl.y - p.y);
        const behind = f.gustDir < 0 ? (pl.x < p.x && p.x - pl.x < 34) : (pl.x > p.x && pl.x - p.x < 34);
        return dy < 20 && behind;
      });
      const push = f.gustDir * f.gustStrength * (sheltered ? 8 : 66) * dt;
      if (!pl.dashTimer) moveEnt(room, pl, push, 0, 7, true);
      // Enemies also get blown by the gale — bait them toward the fog abyss!
      for (const e of room.enemies || []) {
        if (e.hp <= 0) continue;
        moveEnt(room, e, f.gustDir * f.gustStrength * 88 * dt, 0, 8, false);
        // Blown right against the open fog ledge = abyss wind-out KO!
        if (e.x < 28 || e.x > ROOM_W - 28) {
          e.hp = 0;
          if (helpers.spawnPopup) helpers.spawnPopup(e.x, e.y - 12, "WIND ABYSS KO!!", "#7cf6ff");
          if (helpers.spawnParticles) helpers.spawnParticles(e.x, e.y, ["#9cd8ff", "#ffffff", "#ffe866"], 16, 72);
          if (helpers.awardTokens) helpers.awardTokens(2, e.x, e.y);
        }
      }
    }
  }

  // --- LV07: DEAD MALL // 2AM (Motorized Escalators & Hanging Disco Prism Orbs) ---
  else if (f.kind === "dead_mall") {
    for (const orb of f.discoOrbs) {
      orb.flashTimer = Math.max(0, (orb.flashTimer || 0) - dt);
      orb.cd = Math.max(0, (orb.cd || 0) - dt);
    }
    for (const esc of f.escalators) {
      if (moveEnt && pl.x >= esc.x && pl.x <= esc.x + esc.w && pl.y >= esc.y && pl.y <= esc.y + esc.h) {
        moveEnt(room, pl, esc.vx * dt, esc.vy * dt, 7, true);
      }
      for (const e of room.enemies || []) {
        if (e.hp <= 0) continue;
        if (moveEnt && e.x >= esc.x && e.x <= esc.x + esc.w && e.y >= esc.y && e.y <= esc.y + esc.h) {
          moveEnt(room, e, esc.vx * 1.15 * dt, esc.vy * dt, 8, false);
        }
      }
    }
  }

  // --- LV08: MIST WAVE POOL (Booming Wave Surges & Giant Inflatable Inner Tube Bumpers) ---
  else if (f.kind === "mist_wavepool") {
    f.waveTimer -= dt;
    if (f.waveTimer <= 0 && !f.waveActive) {
      f.waveActive = true;
      f.waveX = f.waveDir > 0 ? -18 : ROOM_W + 18;
      f.waveTimer = 6.8;
      if (audio && audio.playSteamBlast) audio.playSteamBlast();
    }
    if (f.waveActive) {
      f.waveX += f.waveDir * 148 * dt;
      if ((f.waveDir > 0 && f.waveX > ROOM_W + 30) || (f.waveDir < 0 && f.waveX < -30)) {
        f.waveActive = false;
      }
      // Push player gently & slam tubes forward into monsters!
      if (Math.abs(pl.x - f.waveX) < 26 && !pl.dashTimer && moveEnt) {
        const behindTube = f.tubes.some((tb) => Math.hypot(pl.x - tb.x, pl.y - tb.y) < tb.r + 14);
        moveEnt(room, pl, f.waveDir * (behindTube ? 22 : 95) * dt, 0, 7, true);
      }
      for (const tb of f.tubes) {
        if (Math.abs(tb.x - f.waveX) < 24) {
          tb.vx += f.waveDir * 195 * dt;
        }
      }
    }
    // Update inflatable tubes (bouncy bumpers that knock & damage enemies!)
    for (const tb of f.tubes) {
      tb.x += tb.vx * dt;
      tb.y += tb.vy * dt;
      tb.vx *= Math.pow(0.28, dt);
      tb.vy *= Math.pow(0.28, dt);
      if (tb.x < 34) { tb.x = 34; tb.vx = Math.abs(tb.vx) * 0.7; }
      if (tb.x > ROOM_W - 34) { tb.x = ROOM_W - 34; tb.vx = -Math.abs(tb.vx) * 0.7; }
      if (tb.y < 40) { tb.y = 40; tb.vy = Math.abs(tb.vy) * 0.7; }
      if (tb.y > ROOM_H - 34) { tb.y = ROOM_H - 34; tb.vy = -Math.abs(tb.vy) * 0.7; }
      // Player can bump tubes around!
      const pd = Math.hypot(pl.x - tb.x, pl.y - tb.y) || 1;
      if (pd < tb.r + 8) {
        tb.vx += ((tb.x - pl.x) / pd) * 115 * dt;
        tb.vy += ((tb.y - pl.y) / pd) * 115 * dt;
      }
      // Fast tubes bonk enemies!
      const spd = Math.hypot(tb.vx, tb.vy);
      if (spd > 55) {
        for (const e of room.enemies || []) {
          if (e.hp <= 0) continue;
          if (Math.hypot(e.x - tb.x, e.y - tb.y) < tb.r + 10) {
            e.hp -= 1;
            e.stunTimer = Math.max(e.stunTimer || 0, 1.8);
            e.hitFlash = 0.28;
            e.vx = tb.vx * 1.1;
            e.vy = tb.vy * 1.1;
            tb.vx *= -0.5;
            if (helpers.spawnPopup) helpers.spawnPopup(e.x, e.y - 12, "TUBE BONK!!", tb.color);
          }
        }
      }
    }
  }

  // --- LV09: PASTEL STACKS (Cotton-Candy Pink Foam Swell — Pulse/Dash to Clear & Uncover Loot) ---
  else if (f.kind === "pastel_stacks") {
    f.tidePhase += dt;
    let inFoam = false;
    for (const fm of f.foams) {
      if (fm.cleared > 0) {
        fm.cleared = Math.max(0, fm.cleared - dt);
        continue;
      }
      const curR = fm.r + Math.sin(f.tidePhase * 1.4 + fm.x) * 4;
      const d = Math.hypot(pl.x - fm.x, pl.y - fm.y);
      if (d < curR) {
        if (pl.dashTimer > 0) {
          fm.cleared = 8.5;
          if (helpers.spawnParticles) helpers.spawnParticles(fm.x, fm.y, ["#ff9ce0", "#a8ffd8", "#ffffff"], 20, 80);
          if (fm.hasLoot && !fm.looted) {
            fm.looted = true;
            if (helpers.awardTokens) helpers.awardTokens(3, fm.x, fm.y);
            if (helpers.spawnPopup) helpers.spawnPopup(fm.x, fm.y - 12, "FOAM STASH +3¢!", "#ff9ce0");
          } else if (helpers.spawnPopup) {
            helpers.spawnPopup(fm.x, fm.y - 12, "FOAM CLEARED!", "#a8ffd8");
          }
        } else {
          inFoam = true;
        }
      }
    }
    if (inFoam && pl.moving && moveEnt) {
      // Gentle sticky cotton-candy drag
      pl.customSlowMult = 0.68;
    } else {
      pl.customSlowMult = 1.0;
    }
  }

  // --- LV10: COSMIC ARCADE '99 (2:17 AM Laser Overclock & Creeping Metal Folding Chair) ---
  else if (f.kind === "cosmic_arcade") {
    f.laserTimer = Math.max(0, (f.laserTimer || 0) - dt);
    for (const cab of f.cabinets) {
      cab.cd = Math.max(0, (cab.cd || 0) - dt);
      if (cab.cd <= 0 && Math.random() < dt * 0.25) cab.lit = !cab.lit;
    }
    if (f.laserTimer > 0) {
      for (const e of room.enemies || []) {
        if (e.hp <= 0) continue;
        if (Math.abs(e.y - f.laserY) < 22) {
          e.hp -= 1;
          e.stunTimer = Math.max(e.stunTimer || 0, 2.2);
          e.hitFlash = 0.28;
          if (helpers.spawnParticles) helpers.spawnParticles(e.x, e.y, ["#ff5ce8", "#5ceeff", "#ffe848"], 14, 72);
        }
      }
    }
    // The iconic metal folding chair silently slides closer ONLY when your back is turned!
    const ch = f.creepyChair;
    if (ch) {
      const dx = ch.x - pl.x;
      const dy = ch.y - pl.y;
      const d = Math.hypot(dx, dy) || 1;
      const lookX = pl.dir === "right" ? 1 : pl.dir === "left" ? -1 : 0;
      const lookY = pl.dir === "down" ? 1 : pl.dir === "up" ? -1 : 0;
      const dot = (dx / d) * lookX + (dy / d) * lookY;
      if (dot < -0.15 && d > 24 && d < 170) {
        ch.x -= (dx / d) * 32 * dt;
        ch.y -= (dy / d) * 32 * dt;
      }
    }
  }

  // --- LV11: BALL-PIT LABYRINTH (Ball-Pit Drag, Lurker Ripples & Yellow Play-Tube Zip) ---
  else if (f.kind === "ballpit_labyrinth") {
    f.lurkerSnapCd = Math.max(0, (f.lurkerSnapCd || 0) - dt);
    if (f.playTube) f.playTube.cd = Math.max(0, (f.playTube.cd || 0) - dt);
    let inPit = false;
    for (const pt of f.pits) {
      pt.lurkerPhase += dt * 1.9;
      if (pl.x >= pt.x && pl.x <= pt.x + pt.w && pl.y >= pt.y && pl.y <= pt.y + pt.h) {
        inPit = true;
        // Hidden lurker ripple orbits inside the ball pit!
        const lx = pt.x + pt.w * 0.5 + Math.cos(pt.lurkerPhase) * (pt.w * 0.34);
        const ly = pt.y + pt.h * 0.5 + Math.sin(pt.lurkerPhase * 1.3) * (pt.h * 0.34);
        const flashlightNear = state.flashlightOn && pl.battery > 10;
        if (!flashlightNear && Math.hypot(pl.x - lx, pl.y - ly) < 16 && f.lurkerSnapCd <= 0 && !pl.dashTimer) {
          f.lurkerSnapCd = 2.4;
          pl.sanity = Math.max(5, pl.sanity - 10);
          state.shake = Math.max(state.shake || 0, 3.2);
          if (helpers.spawnPopup) helpers.spawnPopup(pl.x, pl.y - 16, "BALL-PIT GRAB! USE LIGHT!", "#ff5878");
          if (helpers.spawnParticles) helpers.spawnParticles(lx, ly, ["#ff4458", "#ffe248", "#3c9eff"], 14, 65);
        }
      }
    }
    pl.customSlowMult = inPit && !pl.dashTimer ? 0.72 : 1.0;
    // Play-Tube instant shortcut zip when stepping into either glowing yellow end!
    const pt = f.playTube;
    if (pt && pt.cd <= 0) {
      if (Math.hypot(pl.x - pt.ax, pl.y - pt.ay) < 16) {
        pl.x = pt.bx; pl.y = pt.by; pt.cd = 1.6;
        if (audio && audio.playDash) audio.playDash();
        if (helpers.spawnPopup) helpers.spawnPopup(pl.x, pl.y - 16, "PLAY-TUBE ZIP!!", "#ffe848");
      } else if (Math.hypot(pl.x - pt.bx, pl.y - pt.by) < 16) {
        pl.x = pt.ax; pl.y = pt.ay; pt.cd = 1.6;
        if (audio && audio.playDash) audio.playDash();
        if (helpers.spawnPopup) helpers.spawnPopup(pl.x, pl.y - 16, "PLAY-TUBE ZIP!!", "#ffe848");
      }
    }
  }

  // --- LV12: PASTEL LAZY RIVER (Winding Directional Currents & Wall Aquarium Surge) ---
  else if (f.kind === "pastel_river") {
    if (f.aquarium) {
      f.aquarium.zappedCd = Math.max(0, (f.aquarium.zappedCd || 0) - dt);
      f.aquarium.glowTimer = Math.max(0, (f.aquarium.glowTimer || 0) - dt);
    }
    for (const rv of f.riverBands) {
      if (moveEnt && pl.x >= rv.x && pl.x <= rv.x + rv.w && pl.y >= rv.y && pl.y <= rv.y + rv.h) {
        moveEnt(room, pl, rv.vx * dt, rv.vy * dt, 7, true);
        pl.sanity = Math.min(100, pl.sanity + dt * 2.4);
      }
      for (const e of room.enemies || []) {
        if (e.hp <= 0) continue;
        if (moveEnt && e.x >= rv.x && e.x <= rv.x + rv.w && e.y >= rv.y && e.y <= rv.y + rv.h) {
          moveEnt(room, e, rv.vx * 1.25 * dt, rv.vy * dt, 8, false);
        }
      }
    }
  }

  // --- LV13: CASCADE CONCOURSE (Triple Overhead Waterfall Chutes & Rainbow Surf Stairs) ---
  else if (f.kind === "cascade_concourse") {
    const onDryDeck = pl.x >= f.rainbowDeck.x && pl.x <= f.rainbowDeck.x + f.rainbowDeck.w &&
                      pl.y >= f.rainbowDeck.y && pl.y <= f.rainbowDeck.y + f.rainbowDeck.h;
    if (onDryDeck) pl.sanity = Math.min(100, pl.sanity + dt * 3.0);
    for (const ch of f.chutes) {
      const cyc = (time + ch.phase) % 6.6;
      ch.telegraph = cyc > 3.6 && cyc <= 4.6 ? (cyc - 3.6) : 0;
      ch.active = cyc > 4.6 && cyc <= 6.2;
      if (ch.active) {
        // Waterfall deluge slams & stuns any monster baited under it!
        for (const e of room.enemies || []) {
          if (e.hp <= 0) continue;
          if (Math.hypot(e.x - ch.x, e.y - ch.y) < ch.r + 6 && (e.stunTimer || 0) < 0.8) {
            e.hp -= 1;
            e.stunTimer = 2.4;
            e.hitFlash = 0.3;
            if (helpers.spawnPopup) helpers.spawnPopup(e.x, e.y - 14, "CHUTE SLAM!!", "#5ceeff");
            if (helpers.spawnParticles) helpers.spawnParticles(ch.x, ch.y, ["#5ceeff", "#ff9ce8", "#ffffff"], 18, 86);
          }
        }
        // Gently washes player outward if standing right underneath
        const pd = Math.hypot(pl.x - ch.x, pl.y - ch.y);
        if (pd < ch.r && !pl.dashTimer && moveEnt) {
          const ang = Math.atan2(pl.y - ch.y, pl.x - ch.x);
          moveEnt(room, pl, Math.cos(ang) * 90 * dt, Math.sin(ang) * 90 * dt, 7, true);
        }
      }
    }
  }

  // --- LV14: YELLOW RAPIDS (Inflatable Raft Glide, Red/Green Signals & Blackout Tunnel Waves) ---
  else if (f.kind === "yellow_rapids") {
    f.signalTimer += dt;
    f.boostTimer = Math.max(0, (f.boostTimer || 0) - dt);
    if (f.signalTimer > 3.6) {
      f.signalTimer = 0;
      for (const s of f.signals) s.green = !s.green;
    }
    // Raft hydro-glide pushes smoothly along the lime-yellow rapids!
    if (moveEnt && !pl.dashTimer) {
      const mult = f.boostTimer > 0 ? 1.55 : 1.0;
      moveEnt(room, pl, f.flowVx * 0.55 * mult * dt, 0, 7, true);
    }
    // Passing under a GREEN signal triggers a raft turbo boost!
    for (const s of f.signals) {
      if (s.green && Math.hypot(pl.x - s.x, pl.y - s.y) < 30 && f.boostTimer <= 0.1) {
        f.boostTimer = 2.6;
        pl.battery = Math.min(100, pl.battery + 18);
        if (audio && audio.playPickup) audio.playPickup(false);
        if (helpers.spawnPopup) helpers.spawnPopup(s.x, s.y - 10, "GREEN SIGNAL! RAFT BOOST!", "#68ff9e");
      }
    }
    // Periodic Blackout Arch Tunnel plunge!
    f.darkTunnelTimer -= dt;
    if (f.darkTunnelTimer <= 0) {
      f.inDarkTunnel = !f.inDarkTunnel;
      f.darkTunnelTimer = f.inDarkTunnel ? 3.8 : 5.4;
      if (f.inDarkTunnel && helpers.spawnPopup) {
        helpers.spawnPopup(pl.x, pl.y - 18, "DARK TUNNEL — LIGHT UP!", "#ffe848");
      }
    }
  }
}

// ===== 3. PULSE INTERACTIONS FOR CUSTOM LEVELS =====
export function onCustomLevelPulse(state, ox, oy, maxR, audio, helpers) {
  const room = state && state.currentRoom;
  if (!room || !room.customFeat) return;
  const f = room.customFeat;

  // LV04: Pulsing near a pink pool ring triggers a waterpark ring shockwave!
  if (f.kind === "waterpark_buddy" && (f.ringWaveCd || 0) <= 0) {
    const hitRing = f.rings.find((rg) => Math.hypot(ox - rg.x, oy - rg.y) < maxR + rg.r);
    if (hitRing) {
      f.ringWaveCd = 2.2;
      for (const e of room.enemies || []) {
        if (e.hp > 0 && Math.hypot(e.x - hitRing.x, e.y - hitRing.y) < 120) {
          e.stunTimer = Math.max(e.stunTimer || 0, 2.0);
          e.hitFlash = 0.25;
        }
      }
      if (helpers.spawnPopup) helpers.spawnPopup(hitRing.x, hitRing.y - 16, "POOL RING SPLASH!", "#ff78b8");
      if (helpers.spawnParticles) helpers.spawnParticles(hitRing.x, hitRing.y, ["#ff78b8", "#7cf6ff", "#ffffff"], 18, 84);
    }
  }

  // LV07: Pulsing a hanging silver Disco Orb fires a blinding 360° prism flash!
  if (f.kind === "dead_mall") {
    for (const orb of f.discoOrbs) {
      if (orb.cd <= 0 && Math.hypot(ox - orb.x, oy - orb.y) < maxR + 24) {
        orb.cd = 5.0;
        orb.flashTimer = 1.1;
        for (const e of room.enemies || []) {
          if (e.hp <= 0) continue;
          e.blindTimer = Math.max(e.blindTimer || 0, 3.2);
          e.stunTimer = Math.max(e.stunTimer || 0, 2.4);
          e.hp -= 1;
          e.hitFlash = 0.35;
        }
        if (audio && audio.playAnimeSparkle) audio.playAnimeSparkle();
        if (helpers.spawnPopup) helpers.spawnPopup(orb.x, orb.y - 18, "✨ DISCO PRISM BLIND!!", "#7cf6ff");
        if (helpers.spawnParticles) helpers.spawnParticles(orb.x, orb.y, ["#5ceeff", "#ffffff", "#ff88e8", "#ffe848"], 26, 98);
      }
    }
  }

  // LV08: Pulsing giant inflatable tubes launches them like bowling bumpers!
  if (f.kind === "mist_wavepool") {
    for (const tb of f.tubes) {
      const d = Math.hypot(tb.x - ox, tb.y - oy) || 1;
      if (d < maxR + tb.r + 12) {
        tb.vx += ((tb.x - ox) / d) * 230;
        tb.vy += ((tb.y - oy) / d) * 230;
        if (helpers.spawnPopup) helpers.spawnPopup(tb.x, tb.y - 14, "TUBE LAUNCH!!", tb.color);
      }
    }
  }

  // LV09: Pulsing cotton-candy foam bursts it wide open & reveals hidden tokens!
  if (f.kind === "pastel_stacks") {
    for (const fm of f.foams) {
      if (fm.cleared <= 0 && Math.hypot(ox - fm.x, oy - fm.y) < maxR + fm.r) {
        fm.cleared = 9.0;
        if (helpers.spawnParticles) helpers.spawnParticles(fm.x, fm.y, ["#ff9ce0", "#a8ffd8", "#ffffff"], 22, 86);
        if (fm.hasLoot && !fm.looted) {
          fm.looted = true;
          if (helpers.awardTokens) helpers.awardTokens(3, fm.x, fm.y);
          if (helpers.spawnPopup) helpers.spawnPopup(fm.x, fm.y - 14, "COTTON STASH +3¢!", "#ff9ce0");
        }
      }
    }
  }

  // LV10: Pulsing any lit 1999 Arcade Cabinet fires a neon laser lane across the cosmic carpet!
  if (f.kind === "cosmic_arcade") {
    for (const cab of f.cabinets) {
      if (cab.cd <= 0 && Math.hypot(ox - cab.x, oy - cab.y) < maxR + 28) {
        cab.cd = 4.5;
        cab.lit = true;
        f.laserTimer = 0.75;
        f.laserY = cab.y;
        if (audio && audio.playTeslaZap) audio.playTeslaZap();
        if (helpers.awardTokens) helpers.awardTokens(1, cab.x, cab.y);
        if (helpers.spawnPopup) helpers.spawnPopup(cab.x, cab.y - 16, "⚡ FREE-PLAY LASER!!", cab.col);
        if (helpers.spawnParticles) helpers.spawnParticles(cab.x, cab.y, [cab.col, "#ffe848", "#ffffff"], 18, 86);
      }
    }
  }

  // LV12: Pulsing the glowing Wall Aquarium discharges an electric surf ripple across both lazy river channels!
  if (f.kind === "pastel_river" && f.aquarium && f.aquarium.zappedCd <= 0) {
    if (Math.hypot(ox - f.aquarium.x, oy - f.aquarium.y) < maxR + 34) {
      f.aquarium.zappedCd = 5.5;
      f.aquarium.glowTimer = 1.0;
      for (const e of room.enemies || []) {
        if (e.hp <= 0) continue;
        e.stunTimer = Math.max(e.stunTimer || 0, 2.8);
        e.hp -= 1;
        e.hitFlash = 0.3;
      }
      if (audio && audio.playTeslaZap) audio.playTeslaZap();
      if (helpers.spawnPopup) helpers.spawnPopup(f.aquarium.x - 24, f.aquarium.y - 16, "🐠 AQUARIUM SURGE!!", "#5ceeff");
    }
  }
}

// ===== 4. BESPOKE PROCEDURAL FLOOR PATTERNS FOR ALL 11 CUSTOM LEVELS =====
export function drawCustomFloorPattern(ctx, x, y, r, c, floorStyle, pal, time) {
  const S = TILE_SIZE;
  // LV04: Sun-baked Perfection Valley Mojave desert sand with cracked alkali ripples & sagebrush!
  if (floorStyle === "tremors_desert") {
    ctx.fillStyle = (r + c) % 2 === 0 ? "#cfa068" : "#c4945e";
    ctx.fillRect(x, y, S, S);
    ctx.strokeStyle = "rgba(116, 68, 32, 0.22)";
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 8 + (c % 3) * 3);
    ctx.quadraticCurveTo(x + 12, y + 5 + (r % 2) * 4, x + S - 2, y + 9);
    ctx.stroke();
    if ((r * 7 + c * 11) % 9 === 0) {
      ctx.fillStyle = "#5c7a3e";
      ctx.fillRect(x + 9, y + 11, 3, 2);
      ctx.fillRect(x + 11, y + 9, 2, 3);
    }
    return true;
  }

  // LV05: Tiny aqua/turquoise Japanese indoor waterpark mosaic tiles
  if (floorStyle === "waterpark_tile") {
    ctx.fillStyle = (r + c) % 2 === 0 ? "#4c7f7c" : "#447372";
    ctx.fillRect(x, y, S, S);
    ctx.strokeStyle = "rgba(18, 42, 44, 0.30)";
    ctx.lineWidth = 0.75;
    for (let gx = 6; gx < S; gx += 6) {
      ctx.beginPath(); ctx.moveTo(x + gx, y); ctx.lineTo(x + gx, y + S); ctx.stroke();
    }
    for (let gy = 6; gy < S; gy += 6) {
      ctx.beginPath(); ctx.moveTo(x, y + gy); ctx.lineTo(x + S, y + gy); ctx.stroke();
    }
    // Pool water caustic glint on central tiles
    if (r >= 2 && r <= 6 && c >= 2 && c <= 10) {
      const sh = 0.08 + 0.06 * Math.sin(time * 2.2 + c * 0.9 + r * 0.7);
      ctx.fillStyle = `rgba(170, 255, 245, ${sh.toFixed(2)})`;
      ctx.fillRect(x + 2, y + 2, S - 4, S - 4);
    }
    return true;
  }

  // LV05: Smooth gallery concrete floor (contrasts sharply with lush emerald grass patches!)
  if (floorStyle === "indoor_lawn") {
    ctx.fillStyle = (r + c) % 2 === 0 ? "#7c7e74" : "#73766c";
    ctx.fillRect(x, y, S, S);
    ctx.fillStyle = "rgba(255, 255, 240, 0.05)";
    ctx.fillRect(x + 1, y + 1, S - 2, 2);
    ctx.strokeStyle = "rgba(32, 36, 30, 0.18)";
    ctx.strokeRect(x + 0.5, y + 0.5, S - 1, S - 1);
    return true;
  }

  // LV06: Psychedelic orange/lime/mustard/violet swirling hotel terrace carpet!
  if (floorStyle === "sky_carpet") {
    const stripeCols = ["#7fa438", "#d46428", "#4e3468", "#949c34", "#c85826", "#668c32"];
    ctx.fillStyle = stripeCols[r % stripeCols.length];
    ctx.fillRect(x, y, S, S);
    // Subtle organic swirl motif matching reference carpet
    ctx.strokeStyle = "rgba(255, 245, 210, 0.16)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x + 8, y + 12, 5, 0, Math.PI * 1.4);
    ctx.arc(x + 18, y + 10, 4, Math.PI * 0.5, Math.PI * 2);
    ctx.stroke();
    return true;
  }

  // LV07: Glossy midnight-blue reflective cream-and-charcoal dead-mall checkerboard tile!
  if (floorStyle === "dead_mall") {
    const pat = (r * 3 + c * 2) % 4;
    ctx.fillStyle = pat === 0 ? "#8e9694" : pat === 1 ? "#2b3844" : pat === 2 ? "#7a8584" : "#3a4c5c";
    ctx.fillRect(x, y, S, S);
    // Wet-wax specular sheen from blue glass dome above
    const glint = Math.max(0, Math.sin(time * 0.9 + c * 0.6 - r * 0.4) - 0.68) * 0.45;
    if (glint > 0.01) {
      ctx.fillStyle = `rgba(148, 224, 255, ${glint.toFixed(2)})`;
      ctx.fillRect(x + 2, y + 2, S - 4, S - 4);
    }
    return true;
  }

  // LV08: Dark misty cobalt chlorine wave-pool floor
  if (floorStyle === "mist_wavepool") {
    ctx.fillStyle = (r + c) % 2 === 0 ? "#284c7c" : "#224370";
    ctx.fillRect(x, y, S, S);
    const rip = 0.07 + 0.06 * Math.sin(time * 3.0 + c * 1.2 + r * 0.5);
    ctx.fillStyle = `rgba(165, 222, 255, ${rip.toFixed(2)})`;
    ctx.fillRect(x + 2, y + ((Math.floor(time * 12 + c * 5) % (S - 4)) + 2), S - 4, 2);
    return true;
  }

  // LV09: Pastel mint-green & cotton-pink suburban paver tiles
  if (floorStyle === "pastel_suburb") {
    ctx.fillStyle = (r + c) % 2 === 0 ? "#9ce4c8" : "#f4b2d8";
    ctx.fillRect(x, y, S, S);
    ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
    ctx.fillRect(x + 2, y + 2, S - 4, 2);
    return true;
  }

  // LV10: Iconic 1999 BLACK COSMIC ARCADE CARPET with Saturn planets, spirals & neon comets!
  if (floorStyle === "cosmic_arcade") {
    ctx.fillStyle = "#14111d";
    ctx.fillRect(x, y, S, S);
    const h = (r * 31 + c * 17) % 11;
    if (h === 0 || h === 5) {
      // Ringed Saturn planet!
      const pCol = h === 0 ? "#ff689c" : "#ff9e44";
      ctx.fillStyle = pCol;
      ctx.beginPath(); ctx.arc(x + 12, y + 12, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#5ceeff";
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(x + 12, y + 12, 8.2, 2.4, -0.3, 0, Math.PI * 2); ctx.stroke();
    } else if (h === 2 || h === 7) {
      // Glowing green/gold neon spiral
      ctx.strokeStyle = h === 2 ? "#74ff9e" : "#ffe858";
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(x + 12, y + 12, 4.5, 0, Math.PI * 1.7); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + 12, y + 12, 2.2, 0, Math.PI * 1.6); ctx.stroke();
    } else if (h === 4 || h === 9) {
      // Tiny neon confetti triangles & stars
      ctx.fillStyle = "#5ceeff";
      ctx.fillRect(x + 5, y + 6, 2, 2);
      ctx.fillStyle = "#ff5ce8";
      ctx.fillRect(x + 16, y + 15, 2.5, 2);
      ctx.fillStyle = "#ffe848";
      ctx.fillRect(x + 14, y + 5, 2, 2);
    }
    return true;
  }

  // LV11: Multicolor primary jigsaw-puzzle playplace carpet!
  if (floorStyle === "playplace_puzzle") {
    const pCols = ["#c83842", "#2e64b8", "#d8b42c", "#329656"];
    ctx.fillStyle = pCols[(r * 3 + c) % 4];
    ctx.fillRect(x, y, S, S);
    // Jigsaw interlocking nubs!
    ctx.fillStyle = pCols[(r * 3 + c + 1) % 4];
    ctx.beginPath(); ctx.arc(x + S, y + S / 2, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = pCols[(r * 3 + c + 2) % 4];
    ctx.beginPath(); ctx.arc(x + S / 2, y + S, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(8, 6, 14, 0.28)"; // Moody VHS playplace dimness
    ctx.fillRect(x, y, S, S);
    return true;
  }

  // LV12: Glossy wet coral-pink & mint-teal checkerboard tile!
  if (floorStyle === "pastel_river") {
    ctx.fillStyle = (r + c) % 2 === 0 ? "#d97a7e" : "#84c4b4";
    ctx.fillRect(x, y, S, S);
    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    ctx.fillRect(x + 2, y + 2, S - 4, 3);
    ctx.strokeStyle = "rgba(42, 62, 58, 0.24)";
    ctx.strokeRect(x + 0.5, y + 0.5, S - 1, S - 1);
    return true;
  }

  // LV13: Vaporwave pink-lit marble + turquoise foam reflection!
  if (floorStyle === "pink_cascade") {
    ctx.fillStyle = (r + c) % 2 === 0 ? "#d694ac" : "#c6829c";
    ctx.fillRect(x, y, S, S);
    // Marble veins
    ctx.strokeStyle = "rgba(255, 232, 242, 0.22)";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + 2, y + S - 3); ctx.lineTo(x + S - 3, y + 4); ctx.stroke();
    return true;
  }

  // LV14: Flooded lime-yellow concrete Backrooms rapids corridor!
  if (floorStyle === "yellow_rapids") {
    ctx.fillStyle = (r + c) % 2 === 0 ? "#7c7c40" : "#707238";
    ctx.fillRect(x, y, S, S);
    // Rushing whitewater current streaks!
    const flow = ((time * 72 + c * 13) % S);
    ctx.fillStyle = "rgba(232, 246, 224, 0.24)";
    ctx.fillRect(x + ((flow) % (S - 8)), y + 6 + (r % 2) * 8, 9, 2);
    return true;
  }

  return false;
}

// ===== 5. RENDER FLOOR-LEVEL UNDERLAY (DRAWN BEFORE ENTITIES/PLAYER) =====
export function drawCustomLevelUnderlay(ctx, room, state, time) {
  if (!room || !room.customFeat || room.mode !== "topdown") return;
  const f = room.customFeat;

  ctx.save();
  ctx.translate(ROOM_OX, ROOM_OY);

  // LV04: PERFECTION VALLEY (TREMORS) — Safe Desert Boulders/Roof Slabs, Seismic Ripples, Burrowing Graboids & TNT!
  if (f.kind === "tremors_gulch") {
    // Expanding orange-gold seismic vibration rings from footsteps & burrowing Graboids
    for (const rp of f.ripples || []) {
      const t = rp.age / rp.life;
      ctx.strokeStyle = `rgba(255, 224, 138, ${((1 - t) * 0.72).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, rp.r + t * rp.maxR, (rp.r + t * rp.maxR) * 0.56, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Safe elevated concrete roof slabs / boulders ("Floor is Lava" sanctuaries!)
    for (const rk of f.safeRocks || []) {
      ctx.fillStyle = "rgba(42, 22, 10, 0.45)";
      ctx.beginPath(); ctx.ellipse(rk.x + 2, rk.y + 4, rk.rx + 2, rk.ry + 2, 0, 0, Math.PI * 2); ctx.fill();
      const rg = ctx.createRadialGradient(rk.x - 5, rk.y - 5, 3, rk.x, rk.y, rk.rx);
      rg.addColorStop(0, "#d8cfc0");
      rg.addColorStop(0.65, "#9c8f7c");
      rg.addColorStop(1, "#5c5144");
      ctx.fillStyle = rg;
      ctx.strokeStyle = "#18120c";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(rk.x, rk.y, rk.rx, rk.ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255, 248, 220, 0.75)";
      ctx.font = "bold 5.5px monospace";
      ctx.textAlign = "center";
      ctx.fillText("SAFE", rk.x, rk.y + 2);
    }

    // Burt's Red Dynamite / Pipe-Bomb Bundle sitting on boulder!
    if (f.bomb && !f.bomb.collected) {
      const bx = f.bomb.x;
      const by = f.bomb.y - 4 + Math.sin(time * 6) * 1.5;
      const glow = ctx.createRadialGradient(bx, by, 2, bx, by, 18);
      glow.addColorStop(0, "rgba(255, 92, 68, 0.65)");
      glow.addColorStop(1, "rgba(255, 92, 68, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(bx - 18, by - 18, 36, 36);
      ctx.fillStyle = "#d92836";
      ctx.strokeStyle = "#08060a";
      ctx.lineWidth = 1.1;
      ctx.fillRect(bx - 6, by - 5, 4, 11); ctx.strokeRect(bx - 6, by - 5, 4, 11);
      ctx.fillRect(bx - 2, by - 6, 4, 12); ctx.strokeRect(bx - 2, by - 6, 4, 12);
      ctx.fillRect(bx + 2, by - 5, 4, 11); ctx.strokeRect(bx + 2, by - 5, 4, 11);
      ctx.fillStyle = "#181820"; ctx.fillRect(bx - 7, by - 1, 14, 2.5);
      // Sparking fuse tip
      ctx.fillStyle = "#ffe866";
      ctx.beginPath(); ctx.arc(bx, by - 9, 2.2 + Math.sin(time * 18) * 0.8, 0, Math.PI * 2); ctx.fill();
      ctx.font = "bold 6px monospace"; ctx.textAlign = "center"; ctx.fillStyle = "#ffe866";
      ctx.fillText("TNT", bx, by - 13);
    }

    // Subterranean Graboid tunneling dirt-mound & erupting triple-tongue jaws!
    if (f.graboid) {
      const gb = f.graboid;
      const j = Math.sin(time * 28) * 2.2;
      ctx.fillStyle = "#6e4626";
      ctx.strokeStyle = "#26140a";
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(gb.x + j * 0.4, gb.y, 16, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#9c663a";
      ctx.beginPath(); ctx.ellipse(gb.x - 4, gb.y - 2, 7, 5, 0, 0, Math.PI * 2); ctx.arc(gb.x + 5, gb.y - 1, 5.5, 0, Math.PI * 2); ctx.fill();
      if (gb.eruptTimer > 0) {
        // Snapping giant desert worm mouth erupting through sand!
        ctx.fillStyle = "#5c2620";
        ctx.strokeStyle = "#080406";
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(gb.x, gb.y - 14, 13, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#1c0608";
        ctx.beginPath(); ctx.ellipse(gb.x, gb.y - 18, 8.5, 9.5, 0, 0, Math.PI * 2); ctx.fill();
        // Snapping orange Graboid snake-tongues!
        ctx.strokeStyle = "#ff6448"; ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(gb.x - 4, gb.y - 20); ctx.lineTo(gb.x - 12, gb.y - 30 + j);
        ctx.moveTo(gb.x + 4, gb.y - 20); ctx.lineTo(gb.x + 12, gb.y - 30 - j);
        ctx.stroke();
      } else {
        ctx.font = "bold 5.5px monospace"; ctx.textAlign = "center";
        ctx.fillStyle = gb.hunting ? "#ff5268" : "#ffe08a";
        ctx.fillText(gb.hunting ? "GRABOID!!" : "RUMBLING...", gb.x, gb.y - 13);
      }
    }

    // Graboid Tunnel Nest blocking the Exit TV until blown up with 3 Dynamite Bundles!
    if (f.nest && !f.nest.blown) {
      const nx = f.nest.x;
      const ny = f.nest.y;
      const got = (state.dungeon && state.dungeon.tremorsBombsCollected) || 0;
      const need = (state.dungeon && state.dungeon.tremorsBombsNeeded) || 3;
      ctx.fillStyle = "#4d2c1a";
      ctx.strokeStyle = "#120806";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(nx, ny, 28, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#180a08";
      ctx.beginPath(); ctx.ellipse(nx, ny - 2, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.font = "bold 6px monospace"; ctx.textAlign = "center";
      ctx.fillStyle = f.nest.planted ? "#ff5268" : (got >= need ? "#ffe866" : "#ffaa88");
      const msg = f.nest.planted
        ? `FUSE LIT!! ${f.nest.fuseTimer.toFixed(1)}s — STAND BACK!`
        : got >= need ? "[E] PLANT 3 TNT ON NEST!" : `GRABOID NEST BLOCKING TV (TNT ${got}/${need})`;
      ctx.fillText(msg, nx, ny - 20);
    }
  }

  // LV05: Floating pink polka-dot pool rings!
  else if (f.kind === "waterpark_buddy") {
    for (const rg of f.rings) {
      // Water ripple shadow
      ctx.strokeStyle = "rgba(170, 255, 248, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r + 3 + Math.sin(time * 3 + rg.phase) * 2, 0, Math.PI * 2);
      ctx.stroke();
      // Pink inflatable torus
      ctx.strokeStyle = "#e85482";
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r - 4, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#181020";
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2); ctx.stroke();
      // White polka dots!
      ctx.fillStyle = "#fff6fb";
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2 + time * 0.25;
        ctx.beginPath();
        ctx.arc(rg.x + Math.cos(ang) * (rg.r - 4), rg.y + Math.sin(ang) * (rg.r - 4), 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Subtle buddy tether glow between player & Ruffles when close!
    const pl = state.player;
    if (pl && state.dog && state.dog.rescued) {
      const d = Math.hypot(pl.x - state.dog.x, pl.y - state.dog.y);
      if (d < 76) {
        ctx.strokeStyle = "rgba(255, 168, 212, 0.35)";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(pl.x, pl.y); ctx.lineTo(state.dog.x, state.dog.y); ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }

  // LV05: Lush emerald indoor grass stealth turf + bright square ceiling skylight pools!
  else if (f.kind === "overgrown_atrium") {
    for (const g of f.grassPatches) {
      ctx.fillStyle = "#325c22";
      ctx.fillRect(g.x, g.y, g.w, g.h);
      ctx.fillStyle = "#487c2e";
      ctx.fillRect(g.x + 3, g.y + 3, g.w - 6, g.h - 6);
      // Swaying grass blades & tropical fronds
      ctx.strokeStyle = "#6ca844";
      ctx.lineWidth = 1.2;
      for (let gx = g.x + 6; gx < g.x + g.w - 4; gx += 9) {
        for (let gy = g.y + 8; gy < g.y + g.h - 4; gy += 10) {
          const sw = Math.sin(time * 2.4 + gx * 0.2 + gy * 0.1) * 2.2;
          ctx.beginPath();
          ctx.moveTo(gx, gy + 4);
          ctx.lineTo(gx + sw, gy - 4);
          ctx.stroke();
        }
      }
    }
    for (const sk of f.skylights) {
      const gr = ctx.createRadialGradient(sk.x, sk.y, 4, sk.x, sk.y, sk.r);
      gr.addColorStop(0, "rgba(248, 255, 232, 0.42)");
      gr.addColorStop(0.65, "rgba(218, 248, 206, 0.16)");
      gr.addColorStop(1, "rgba(218, 248, 206, 0)");
      ctx.fillStyle = gr;
      ctx.fillRect(sk.x - sk.r, sk.y - sk.r, sk.r * 2, sk.r * 2);
      ctx.strokeStyle = "rgba(255, 255, 240, 0.28)";
      ctx.lineWidth = 1;
      ctx.strokeRect(sk.x - 14, sk.y - 14, 28, 28);
    }
  }

  // LV06: Cloud Terrace — open blue fog abyss edge on left/right + distant red-rimmed skyscraper!
  else if (f.kind === "cloud_terrace") {
    // Open sky fog abyss strip along the left edge
    const fogGrad = ctx.createLinearGradient(0, 0, 34, 0);
    fogGrad.addColorStop(0, "#7b94bc");
    fogGrad.addColorStop(0.7, "#9bb4d8");
    fogGrad.addColorStop(1, "rgba(155, 180, 216, 0)");
    ctx.fillStyle = fogGrad;
    ctx.fillRect(0, 0, 34, ROOM_H);
    // Iconic distant round skyscraper with glowing red crown rising through the fog!
    ctx.fillStyle = "rgba(38, 48, 66, 0.72)";
    ctx.fillRect(5, 38, 16, 46);
    ctx.fillStyle = "#ff4248";
    ctx.fillRect(5, 41, 16, 3);
    // White concrete windbreak pillars
    for (const p of f.pillars) {
      ctx.fillStyle = "rgba(10, 14, 24, 0.35)";
      ctx.fillRect(p.x - 10, p.y - 8, 24, 20);
      ctx.fillStyle = "#e8e4d8";
      ctx.fillRect(p.x - 11, p.y - 14, 22, 24);
      ctx.strokeStyle = "#181420";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(p.x - 11, p.y - 14, 22, 24);
    }
  }

  // LV07: Dead Mall — motorized escalator conveyor lanes!
  else if (f.kind === "dead_mall") {
    for (const esc of f.escalators) {
      ctx.fillStyle = "#1c242e";
      ctx.fillRect(esc.x, esc.y, esc.w, esc.h);
      ctx.strokeStyle = "#62869e";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(esc.x, esc.y, esc.w, esc.h);
      // Animated metallic escalator steps + flow chevrons
      const dir = esc.vx >= 0 ? 1 : -1;
      const off = ((time * 52 * dir) % 14 + 14) % 14;
      ctx.strokeStyle = "rgba(148, 222, 255, 0.45)";
      ctx.lineWidth = 1.3;
      for (let sx = esc.x + off; sx < esc.x + esc.w - 4; sx += 14) {
        ctx.beginPath();
        ctx.moveTo(sx, esc.y + 3);
        ctx.lineTo(sx + dir * 5, esc.y + esc.h / 2);
        ctx.lineTo(sx, esc.y + esc.h - 3);
        ctx.stroke();
      }
    }
  }

  // LV11: Ball-Pit Labyrinth — deep multicolor ball-pit basins + yellow play-tube ends!
  else if (f.kind === "ballpit_labyrinth") {
    const bCols = ["#e83c48", "#3878e8", "#f4d438", "#f4f6fa", "#3cb85c"];
    for (const pt of f.pits) {
      ctx.fillStyle = "#181c2c";
      ctx.fillRect(pt.x - 2, pt.y - 2, pt.w + 4, pt.h + 4);
      ctx.strokeStyle = "#f4d438";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(pt.x - 2, pt.y - 2, pt.w + 4, pt.h + 4);
      // Packed colorful plastic balls!
      let idx = 0;
      for (let bx = pt.x + 6; bx < pt.x + pt.w - 4; bx += 9) {
        for (let by = pt.y + 6; by < pt.y + pt.h - 4; by += 9) {
          idx++;
          ctx.fillStyle = bCols[(idx * 7 + Math.floor(bx)) % bCols.length];
          ctx.beginPath(); ctx.arc(bx, by, 4.1, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.3)";
          ctx.fillRect(bx - 1.5, by - 2, 2, 1.5);
        }
      }
      // Subtle Lurker bulge moving beneath the plastic balls!
      const lx = pt.x + pt.w * 0.5 + Math.cos(pt.lurkerPhase) * (pt.w * 0.34);
      const ly = pt.y + pt.h * 0.5 + Math.sin(pt.lurkerPhase * 1.3) * (pt.h * 0.34);
      ctx.strokeStyle = "rgba(255, 68, 92, 0.72)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(lx, ly, 8 + Math.sin(time * 9) * 2, 0, Math.PI * 2); ctx.stroke();
    }
    // Yellow Play-Tube teleport portals
    const pt = f.playTube;
    if (pt) {
      for (const [tx, ty] of [[pt.ax, pt.ay], [pt.bx, pt.by]]) {
        ctx.fillStyle = "#f4d438";
        ctx.beginPath(); ctx.arc(tx, ty, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#161a2c";
        ctx.beginPath(); ctx.arc(tx, ty, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#5ceeff";
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(tx, ty, 9.5 + Math.sin(time * 6) * 1.5, 0, Math.PI * 2); ctx.stroke();
      }
    }
  }

  // LV12: Pastel Lazy River — winding sky-blue river channels + white tiled arch bridges!
  else if (f.kind === "pastel_river") {
    for (const rv of f.riverBands) {
      // Rounded pink-mint tiled river curb
      ctx.fillStyle = "#f4e8ee";
      ctx.fillRect(rv.x - 2, rv.y - 3, rv.w + 4, rv.h + 6);
      ctx.fillStyle = "#5ba4dc";
      ctx.fillRect(rv.x, rv.y, rv.w, rv.h);
      const dir = rv.vx >= 0 ? 1 : -1;
      const off = ((time * 54 * dir) % 20 + 20) % 20;
      ctx.strokeStyle = "rgba(220, 248, 255, 0.55)";
      ctx.lineWidth = 1.6;
      for (let sx = rv.x + off; sx < rv.x + rv.w - 6; sx += 20) {
        ctx.beginPath();
        ctx.moveTo(sx, rv.y + 6);
        ctx.lineTo(sx + dir * 7, rv.y + rv.h / 2);
        ctx.lineTo(sx, rv.y + rv.h - 6);
        ctx.stroke();
      }
    }
  }

  // LV13: Cascade Concourse — rainbow-striped high-ground stairs & waterfall splash target zones!
  else if (f.kind === "cascade_concourse") {
    const dk = f.rainbowDeck;
    const rbCols = ["#f29ec4", "#ffe47a", "#98eca8", "#88d8f8", "#d2a4f6"];
    const sw = dk.w / rbCols.length;
    for (let i = 0; i < rbCols.length; i++) {
      ctx.fillStyle = rbCols[i];
      ctx.fillRect(dk.x + i * sw, dk.y, sw + 1, dk.h);
    }
    ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(dk.x, dk.y, dk.w, dk.h);
    for (let sy = dk.y + 8; sy < dk.y + dk.h; sy += 8) {
      ctx.beginPath(); ctx.moveTo(dk.x, sy); ctx.lineTo(dk.x + dk.w, sy); ctx.stroke();
    }
    // Waterfall chute splash target circles
    for (const ch of f.chutes) {
      if (ch.telegraph > 0) {
        ctx.strokeStyle = `rgba(124, 246, 255, ${(0.3 + ch.telegraph * 0.65).toFixed(2)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(ch.x, ch.y, ch.r * (1.2 - ch.telegraph * 0.2), 0, Math.PI * 2); ctx.stroke();
      }
      if (ch.active) {
        const g = ctx.createRadialGradient(ch.x, ch.y, 4, ch.x, ch.y, ch.r + 6);
        g.addColorStop(0, "rgba(230, 255, 255, 0.92)");
        g.addColorStop(0.55, "rgba(92, 232, 255, 0.68)");
        g.addColorStop(1, "rgba(255, 140, 212, 0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(ch.x, ch.y, ch.r + 6, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  // LV14: Yellow Rapids — Crimson inflatable raft right under the player!
  else if (f.kind === "yellow_rapids") {
    const pl = state.player;
    if (pl) {
      ctx.save();
      ctx.translate(pl.x, pl.y + 4);
      // Whitewater bow wake
      ctx.strokeStyle = "rgba(240, 255, 240, 0.58)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 15 + Math.sin(time * 14) * 2, 0, Math.PI * 2);
      ctx.stroke();
      // Maroon/crimson inflatable rubber raft rim!
      ctx.fillStyle = "#6e1828";
      ctx.strokeStyle = "#180a10";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 0, 14, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#a8283e";
      ctx.beginPath(); ctx.ellipse(0, -1, 10, 6.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore();
}

// ===== 6. RENDER FOREGROUND PROPS, EFFECTS & SIGNATURE LANDMARKS (DRAWN OVER ENTITIES) =====
export function drawCustomLevelOverlay(ctx, room, state, time) {
  if (!room || !room.customFeat || room.mode !== "topdown") return;
  const f = room.customFeat;

  ctx.save();
  ctx.translate(ROOM_OX, ROOM_OY);

  // LV04: Subtle heat-shimmer & vibration danger border when walking on bare sand!
  if (f.kind === "tremors_gulch") {
    if ((f.vibration || 0) > 0.35) {
      ctx.strokeStyle = `rgba(255, 118, 56, ${(f.vibration * 0.52).toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, ROOM_W - 3, ROOM_H - 3);
    }
  }

  // LV05: Iconic giant cream-and-blue waterpark pillar with red Japanese hiragana warning!
  else if (f.kind === "waterpark_buddy") {
    const px = f.pillar.x;
    const py = f.pillar.y;
    // Tall cream/blue cylindrical column anchored at north wall
    ctx.fillStyle = "#c9be9e";
    ctx.fillRect(px - 22, -26, 44, 52);
    ctx.fillStyle = "#48749c";
    ctx.fillRect(px - 22, 16, 44, 24);
    ctx.strokeStyle = "#1c1824";
    ctx.lineWidth = 1.6;
    ctx.strokeRect(px - 22, -26, 44, 66);
    // Authentic red Japanese pillar warning from IMG_2723!
    ctx.fillStyle = "#963434";
    ctx.font = "bold 6.5px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ここから", px, -12);
    ctx.fillText("さきは", px, -4);
    ctx.fillText("ひとりで", px, 4);
    ctx.fillText("ゆかないこと", px, 12);
    // Warm chlorine humidity haze
    ctx.fillStyle = "rgba(170, 210, 190, 0.06)";
    ctx.fillRect(0, 0, ROOM_W, ROOM_H);
  }

  // LV05: Soft overcast skylight shafts & stealth aura
  else if (f.kind === "overgrown_atrium") {
    if (f.stealthActive) {
      ctx.fillStyle = "rgba(42, 92, 52, 0.14)";
      ctx.fillRect(0, 0, ROOM_W, ROOM_H);
    }
  }

  // LV06: Howling Skyline Crosswind Ribbons!
  else if (f.kind === "cloud_terrace") {
    const alpha = f.gustStrength > 0 ? 0.55 * f.gustStrength : 0.24 * f.gustTelegraph;
    if (alpha > 0.03) {
      ctx.strokeStyle = `rgba(220, 240, 255, ${alpha.toFixed(2)})`;
      ctx.lineWidth = f.gustStrength > 0 ? 2.0 : 1.0;
      const spd = f.gustStrength > 0 ? 240 : 95;
      for (let i = 0; i < 12; i++) {
        const wy = 18 + (i * 17) % (ROOM_H - 30);
        const wx = ((time * spd * f.gustDir + i * 63) % (ROOM_W + 60) + ROOM_W + 60) % (ROOM_W + 60) - 30;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + f.gustDir * (f.gustStrength > 0 ? 36 : 16), wy);
        ctx.stroke();
      }
    }
  }

  // LV07: Hanging silver disco orbs & 360° prism flash!
  else if (f.kind === "dead_mall") {
    for (const orb of f.discoOrbs) {
      ctx.fillStyle = "#cfdce6";
      ctx.beginPath(); ctx.arc(orb.x, orb.y - 16, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(orb.x - 3, orb.y - 19, 3, 2);
      if (orb.flashTimer > 0) {
        const a = Math.min(0.65, orb.flashTimer * 0.7);
        for (let r = 0; r < 12; r++) {
          const ang = (r / 12) * Math.PI * 2 + time * 4;
          ctx.strokeStyle = r % 2 === 0 ? `rgba(124, 246, 255, ${a.toFixed(2)})` : `rgba(255, 168, 240, ${a.toFixed(2)})`;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(orb.x, orb.y - 16);
          ctx.lineTo(orb.x + Math.cos(ang) * 180, orb.y - 16 + Math.sin(ang) * 180);
          ctx.stroke();
        }
      }
    }
    // Blue glass-dome overhead ambiance
    ctx.fillStyle = "rgba(42, 108, 168, 0.11)";
    ctx.fillRect(0, 0, ROOM_W, ROOM_H);
  }

  // LV08: Mist Wave Pool — Giant inflatable inner tubes, rolling white wave crest & thick chlorine steam!
  else if (f.kind === "mist_wavepool") {
    for (const tb of f.tubes) {
      ctx.fillStyle = tb.color;
      ctx.strokeStyle = "#141c28";
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(tb.x, tb.y, tb.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#1c3862";
      ctx.beginPath(); ctx.arc(tb.x, tb.y, tb.r * 0.48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Glossy vinyl highlight
      ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(tb.x, tb.y, tb.r * 0.76, -2.4, -1.0); ctx.stroke();
    }
    if (f.waveActive) {
      const wg = ctx.createLinearGradient(f.waveX - 24, 0, f.waveX + 24, 0);
      wg.addColorStop(0, "rgba(180, 232, 255, 0)");
      wg.addColorStop(0.5, "rgba(235, 250, 255, 0.75)");
      wg.addColorStop(1, "rgba(180, 232, 255, 0)");
      ctx.fillStyle = wg;
      ctx.fillRect(f.waveX - 24, 0, 48, ROOM_H);
    }
    // Chlorine mist ceiling fog + square overhead lamp glints
    ctx.fillStyle = "rgba(176, 198, 194, 0.16)";
    ctx.fillRect(0, 0, ROOM_W, ROOM_H);
    ctx.fillStyle = "rgba(255, 252, 234, 0.42)";
    for (let lx = 58; lx < ROOM_W - 40; lx += 64) {
      ctx.fillRect(lx, 4, 14, 5);
    }
  }

  // LV09: Pastel Stacks — Billowy pink cotton-candy foam clouds!
  else if (f.kind === "pastel_stacks") {
    for (const fm of f.foams) {
      if (fm.cleared > 0) continue;
      const r = fm.r + Math.sin(f.tidePhase * 1.4 + fm.x) * 4;
      ctx.fillStyle = "rgba(255, 166, 224, 0.78)";
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + time * 0.35;
        ctx.beginPath();
        ctx.arc(fm.x + Math.cos(a) * (r * 0.42), fm.y + Math.sin(a) * (r * 0.38), r * 0.56, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(255, 226, 246, 0.75)";
      ctx.beginPath(); ctx.arc(fm.x, fm.y - 2, r * 0.48, 0, Math.PI * 2); ctx.fill();
    }
  }

  // LV10: Cosmic Arcade '99 — Twin glowing arcade cabinets, laser beam, creeping metal chair & AM 2:17 OCT 14 1999 stamp!
  else if (f.kind === "cosmic_arcade") {
    // Blinding golden claw-cabinet light at north center
    const gGlow = ctx.createRadialGradient(ROOM_W / 2, 12, 4, ROOM_W / 2, 18, 66);
    gGlow.addColorStop(0, "rgba(255, 232, 128, 0.65)");
    gGlow.addColorStop(1, "rgba(255, 180, 64, 0)");
    ctx.fillStyle = gGlow;
    ctx.fillRect(ROOM_W / 2 - 66, 0, 132, 82);

    // Twin arcade cabinets
    for (const cab of f.cabinets) {
      ctx.fillStyle = "#1b1628";
      ctx.fillRect(cab.x - 10, cab.y - 14, 20, 28);
      ctx.strokeStyle = cab.lit ? cab.col : "#4a4262";
      ctx.lineWidth = 1.8;
      ctx.strokeRect(cab.x - 10, cab.y - 14, 20, 28);
      ctx.fillStyle = cab.lit ? cab.col : "#2a2438";
      ctx.fillRect(cab.x - 6, cab.y - 9, 12, 10);
      if (cab.lit) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(cab.x - 4, cab.y - 7, 4, 2);
      }
    }
    // Active Free-Play Neon Laser Lane!
    if (f.laserTimer > 0) {
      ctx.fillStyle = "rgba(92, 244, 255, 0.72)";
      ctx.fillRect(28, f.laserY - 6, ROOM_W - 56, 12);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(28, f.laserY - 2, ROOM_W - 56, 4);
    }
    // The lone metal folding chair in the middle of the cosmic carpet!
    if (f.creepyChair) {
      const ch = f.creepyChair;
      ctx.strokeStyle = "#cfd8e2";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(ch.x - 6, ch.y - 10, 12, 10);
      ctx.fillStyle = "#8a98a8";
      ctx.fillRect(ch.x - 6, ch.y, 12, 4);
      ctx.beginPath();
      ctx.moveTo(ch.x - 5, ch.y + 4); ctx.lineTo(ch.x - 6, ch.y + 10);
      ctx.moveTo(ch.x + 5, ch.y + 4); ctx.lineTo(ch.x + 6, ch.y + 10);
      ctx.stroke();
    }
    // Authentic camcorder timestamp from 07_vid_66bf!
    ctx.fillStyle = "rgba(255, 248, 224, 0.78)";
    ctx.font = "bold 7px monospace";
    ctx.textAlign = "left";
    ctx.fillText("AM 2:17", 10, ROOM_H - 18);
    ctx.fillText("OCT 14 1999", 10, ROOM_H - 9);
  }

  // LV12: Glowing cyan Wall Aquarium with animated fish silhouettes + plastic palm fronds!
  else if (f.kind === "pastel_river" && f.aquarium) {
    const aq = f.aquarium;
    ctx.fillStyle = aq.glowTimer > 0 ? "#8cfaff" : "#1c6e9e";
    ctx.fillRect(aq.x - 8, aq.y - 30, 14, 60);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.8;
    ctx.strokeRect(aq.x - 8, aq.y - 30, 14, 60);
    // Tiny swimming fish silhouettes
    ctx.fillStyle = "#ffd868";
    for (let i = 0; i < 3; i++) {
      const fy = aq.y - 18 + i * 18 + Math.sin(time * 2.5 + i) * 4;
      ctx.fillRect(aq.x - 4 + Math.sin(time * 1.8 + i) * 2, fy, 5, 2.5);
    }
  }

  // LV13: Vaporwave Pink Marble — 3 Giant Overhead Cyan Waterfall Chute Pipes + Pink/Cyan Mist!
  else if (f.kind === "cascade_concourse") {
    for (const ch of f.chutes) {
      // Giant cyan circular pipe overhead
      ctx.fillStyle = "#52c4e8";
      ctx.strokeStyle = "#18384c";
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(ch.x, 10, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#1b4c64";
      ctx.beginPath(); ctx.arc(ch.x, 10, 7, 0, Math.PI * 2); ctx.fill();
      if (ch.active) {
        // Roaring vertical turquoise-white waterfall column!
        const g = ctx.createLinearGradient(ch.x - 10, 12, ch.x + 10, ch.y);
        g.addColorStop(0, "rgba(116, 242, 255, 0.85)");
        g.addColorStop(0.5, "rgba(230, 255, 255, 0.92)");
        g.addColorStop(1, "rgba(255, 166, 224, 0.72)");
        ctx.fillStyle = g;
        ctx.fillRect(ch.x - 9, 12, 18, ch.y - 12);
      }
    }
    // Dreamy pink-cyan vaporwave mist sheen
    ctx.fillStyle = "rgba(255, 142, 204, 0.08)";
    ctx.fillRect(0, 0, ROOM_W, ROOM_H);
  }

  // LV14: Yellow Rapids — Red/Green Tunnel Traffic Signals & Blackout Tunnel Arch Darkness!
  else if (f.kind === "yellow_rapids") {
    for (const s of f.signals) {
      ctx.fillStyle = "#222624";
      ctx.fillRect(s.x - 6, s.y - 14, 12, 22);
      ctx.strokeStyle = "#0e100e";
      ctx.strokeRect(s.x - 6, s.y - 14, 12, 22);
      ctx.fillStyle = s.green ? "#38ff78" : "#223828";
      ctx.beginPath(); ctx.arc(s.x, s.y - 8, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = !s.green ? "#ff3848" : "#3a1e22";
      ctx.beginPath(); ctx.arc(s.x, s.y + 1, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    // Blackout Arched Tunnel plunge! (Cuts dark around player until flashlight beam opens it up)
    if (f.inDarkTunnel) {
      const pl = state.player;
      const px = pl ? pl.x : ROOM_W / 2;
      const py = pl ? pl.y : ROOM_H / 2;
      const lightR = state.flashlightOn && pl && pl.battery > 8 ? 115 : 46;
      const dg = ctx.createRadialGradient(px, py, lightR * 0.35, px, py, lightR);
      dg.addColorStop(0, "rgba(4, 6, 10, 0)");
      dg.addColorStop(1, "rgba(4, 6, 10, 0.84)");
      ctx.fillStyle = dg;
      ctx.fillRect(0, 0, ROOM_W, ROOM_H);
    }
  }

  ctx.restore();
}
