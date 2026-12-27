// Procedural 99-Level Backrooms Dungeon Generator
// Builds distinct connected room mazes for Levels 01..99, with per-room hazard
// identities: MONSTER LAIR, PITFALL DROP (collapsing + open pitfalls),
// SHIFTING HALL (living moving furniture), and MIXED ANOMALY.

import { getLevelConfig, THEME_FAMILIES } from "./levels.js";
import { PAYPHONE_CALLS, PHANTOM_MURALS } from "./overdrive.js";
import { GARY_DEALS, pickFloorAnomaly } from "./phase2.js";
import { RELAY_COLORS, pickUpgradeGateForFloor } from "./phase3.js";
import { CRATE_STYLES } from "./goldenFive.js";
import { getTerminalStory } from "./story.js";
import { populateCustomLevelRooms } from "./customLevels.js";

export const ROOM_COLS = 13;
export const ROOM_ROWS = 9;
export const TILE_SIZE = 24; // 13*24 = 312, 9*24 = 216 inside 384x288

export const UPGRADE_DEFS = {
  spring_boots: {
    id: "spring_boots",
    name: "SPRING BOOTS",
    short: "BOOTS",
    level: 1,
    color: "#6cf6ff",
    desc: "* You laced up Gary's SPRING BOOTS.\n* Double-jump in climbing rooms & dash farther over open pits.",
  },
  sonic_soda: {
    id: "sonic_soda",
    name: "SONIC AMP",
    short: "AMP",
    level: 2,
    color: "#ff66aa",
    desc: "* You wired up the SONIC AMP Booster.\n* Pulse now sends monsters flying & shatters Reinforced Cracked Vaults!",
  },
  uv_lens: {
    id: "uv_lens",
    name: "UV PHANTOM LENS",
    short: "UV-LENS",
    level: 4,
    color: "#ffe866",
    desc: "* Snapped the UV LENS onto your crank flashlight.\n* Wider beam, faster monster scare, & slows the Big Bads harder.",
  },
  bark_collar: {
    id: "bark_collar",
    name: "BARK MEGAPHONE",
    short: "BARK",
    level: 6,
    color: "#ff9e42",
    desc: "* Clipped the BARK MEGAPHONE onto your poodle's collar!\n* He lets out booming WOOF shockwaves that scare bothersome monsters & entities right away!",
  },
  grip_cleats: {
    id: "grip_cleats",
    name: "CAVERN CLEATS",
    short: "CLEATS",
    level: 8,
    color: "#7effa8",
    desc: "* Bolted steel CAVERN CLEATS onto your hazmat boots!\n* Move much faster through water & cracked cave floors crumble slower.",
  },
  sun_thermos: {
    id: "sun_thermos",
    name: "ALMOND THERMOS",
    short: "THERMOS",
    level: 10,
    color: "#8ceeff",
    desc: "* Found an insulated ALMOND THERMOS!\n* Cuts passive sanity drain in half and makes Almond Water heal +2 Hearts.",
  },
  phase_cloak: {
    id: "phase_cloak",
    name: "PHASE CLOAK",
    short: "CLOAK",
    level: 12,
    color: "#a88cff",
    desc: "* Draped on a translucent PHASE CLOAK!\n* Phase-Dashing turns you briefly invisible so Big Bads lose track of you!",
  },
  chrono_coil: {
    id: "chrono_coil",
    name: "CHRONO COIL",
    short: "CHRONO",
    level: 15,
    color: "#66f2ff",
    desc: "* Snapped in a humming CHRONO COIL!\n* Defeating monsters or grabbing VHS Tapes briefly slows time & recharges +18% Light!",
  },
  prism_crown: {
    id: "prism_crown",
    name: "PRISM CROWN",
    short: "CROWN",
    level: 18,
    color: "#ffe866",
    desc: "* Claimed the glowing PRISM CROWN!\n* Permanent +1 Max Heart & a gentle halo that keeps dark rooms readable even at 0% light!",
  },
  master_tape: {
    id: "master_tape",
    name: "MASTER TAPE",
    short: "MASTER",
    level: 20,
    color: "#ff68e8",
    desc: "* You claimed the legendary LEVEL 20 MASTER TAPE!\n* Permanent +1 Pulse Damage & instant Fever charge on every floor!",
  },
};

export const TILE = {
  FLOOR: 0,
  WATER: 1,       // Shallow luminous water (wadeable with splashes & caustics)
  CRACKED: 2,     // Fragile floor — trembles when stepped on, collapses into PITFALL!
  PITFALL: 3,     // Open abyssal hole! Walk into it = fall + lose 1 heart (Phase Dash over!)
  DEEP_VOID: 4,   // Stormy whirlpool / wall obstacle (impassable barrier)
  PILLAR: 5,      // Ceramic / architectural column
  PIPE: 6,        // Industrial pool/boiler pipe
  GLITCH_WALL: 7, // Shatterable chromatic static block (break with Space Pulse!)
  PALM: 8,        // Potted courtyard palm with warm floor uplight
  CORAL: 9,       // Bioluminescent nocturnal reef cluster
  PHANTOM_BRIDGE: 10, // Animal Well invisible bridge! Solidifies when lit by UV Lens flashlight!
};

export const ROOM_HAZARDS = {
  SAFE: "SAFE ENTRY",
  MONSTERS: "ENTITY ZONE",
  PITFALLS: "COLLAPSING FLOOR",
  SHIFTING: "SHIFTING FURNITURE",
  DARK_ZONE: "BLACKOUT SECTOR",
  FLOODED: "FLOODED CROSSING",
  SILO: "SILO CLIMB [SIDE-VIEW]",
  PERSP: "PERSPECTIVE ANOMALY",
  PUP_RESCUE: "STRAY WHIMPER [PICK UP]",
  MIXED: "UNSTABLE ANOMALY",
  EXIT: "EXIT CRT TV [PLUG TAPES]",
};

const EASTER_EGG_CATALOG = [
  {
    id: "rubber_duck",
    label: "RUBBER DUCK",
    sfx: "quack",
    reward: "sanity",
    text: "* SQUEAK. One small yellow duck staring straight into the infinite beige without blinking.\n  Somehow, your pulse slows down. (+22 Sanity)",
  },
  {
    id: "party_note",
    label: "STICKY NOTE =)",
    sfx: "chime",
    reward: "treat",
    text: "* A curled Post-it reads: 'COME TO THE PARTY =)'\n  You ball it up. A peanut-butter bone tumbles out from behind the wallpaper. (+15 Sanity)",
  },
  {
    id: "plush_dino",
    label: "PLUSH DINO",
    sfx: "quack",
    reward: "sanity",
    text: "* Threadbare green dinosaur missing its left button eye.\n  Smells faintly of cedar closets and August thunder. (+25 Sanity)",
  },
  {
    id: "gramophone",
    label: "GRAMOPHONE",
    sfx: "waltz",
    reward: "sanity",
    text: "* You nudge the brass tonearm. Three warm 1920s chords bloom through the dust\n  before the needle skips back into quiet. (+20 Sanity)",
  },
  {
    id: "squeaky_bone",
    label: "SQUEAKY TOY",
    sfx: "quack",
    reward: "treats2",
    text: "* SQUEAK! Wedged behind the baseboard next to two emergency dog treats.\n  Ruffles would weep tears of joy.",
  },
  {
    id: "arcade_score",
    label: "HI-SCORE TAG",
    sfx: "chime",
    reward: "battery",
    text: "* Keyed into the trim: 'HI-SCORE: 99,999 — GARY (STILL ON BREAK)'\n  Fresh 1994 D-cell taped underneath. (100% Light)",
  },
  {
    id: "noclip_chalk",
    label: "CHALK DOOR",
    sfx: "chime",
    reward: "sanity",
    text: "* Someone drew a doorway on the damp floor in blue chalk and wrote 'SHORTCUT.'\n  You knock politely anyway. Still polite. (+20 Sanity)",
  },
  {
    id: "paper_boat",
    label: "PAPER BOAT",
    sfx: "waltz",
    reward: "sanity",
    text: "* Folded crisp out of a November 1994 TV Guide.\n  Somebody sat down here in the hum long enough to make something gentle. (+22 Sanity)",
  },
];

const EXTRA_WHISPERS = [
  "hold [f] or right-click for crank flashlight\ntap [r] to hand-crank battery",
  "drink almond water bottles to keep your sanity\ndarkness drains your mind fast",
  "the giant stalker cannot be killed\npulse to stagger it, then run or phase dash",
  "phase dash [shift] clears open pitfalls\ncracked tiles collapse right behind you",
  "the furniture slides when you stop watching\npulse [space] to shove it back",
  "press [tab] crt tuner or [ / ] to jump\nanywhere across levels 00 to 99",
];

function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const DIRS = [
  { key: "N", dx: 0, dy: -1, opp: "S" },
  { key: "S", dx: 0, dy: 1, opp: "N" },
  { key: "E", dx: 1, dy: 0, opp: "W" },
  { key: "W", dx: -1, dy: 0, opp: "E" },
];

export function generateDungeon(levelNum = 0, customSeed = null, activeMutators = {}) {
  const muts = activeMutators || {};
  const levelConfig = getLevelConfig(levelNum);
  const seed = customSeed !== null ? (customSeed >>> 0) : levelConfig.defaultSeed;
  const rng = makeRng(seed);
  const rooms = new Map();
  const keyOf = (gx, gy) => `${gx},${gy}`;

  const targetCount = levelConfig.roomCount;
  const coords = [{ gx: 0, gy: 0, dist: 0 }];
  rooms.set(keyOf(0, 0), { gx: 0, gy: 0, dist: 0, doors: { N: false, S: false, E: false, W: false } });

  let attempts = 0;
  while (coords.length < targetCount && attempts < 500) {
    attempts++;
    const base = coords[Math.floor(rng() * coords.length)];
    const dir = DIRS[Math.floor(rng() * DIRS.length)];
    const nx = base.gx + dir.dx;
    const ny = base.gy + dir.dy;
    const nk = keyOf(nx, ny);
    if (rooms.has(nk)) continue;
    if (Math.abs(nx) > 3 || Math.abs(ny) > 3) continue;

    let adj = 0;
    for (const d of DIRS) {
      if (rooms.has(keyOf(nx + d.dx, ny + d.dy))) adj++;
    }
    if (adj > 1 && rng() < 0.72) continue;

    const node = { gx: nx, gy: ny, dist: base.dist + 1, doors: { N: false, S: false, E: false, W: false } };
    rooms.set(nk, node);
    coords.push(node);
  }

  for (const r of rooms.values()) {
    for (const d of DIRS) {
      if (rooms.has(keyOf(r.gx + d.dx, r.gy + d.dy))) {
        r.doors[d.key] = true;
      }
    }
  }

  const sorted = [...rooms.values()].sort((a, b) => b.dist - a.dist);
  let exitRoom = null;
  let mandatoryGateRoom = null;
  let mandatoryExitDir = null;
  let animeSecretRoom = null;

  if (levelConfig.num !== 7) {
    // RECURRING BRIGHT OAKS SAFE HUB TOPOLOGY (Every Floor except LV07 Navarre Beach!):
    // 1. Pick a non-start room whose SOUTH cell (gx, gy+1) is EMPTY so placing Exit Room south NEVER breaks connectivity!
    // 2. Place the Exit CRT TV Room directly SOUTH down Route 399 (sole door: N <-> Bright Oaks S)!
    // 3. Attach the Secret Anime / Evangelion Den to a free side of Bright Oaks Hub!
    const opp = { N: "S", S: "N", E: "W", W: "E" };
    const gateCandidates = sorted.filter((r) => !(r.gx === 0 && r.gy === 0) && !rooms.has(keyOf(r.gx, r.gy + 1)));
    if (gateCandidates.length > 0) {
      mandatoryGateRoom = gateCandidates[0];
    } else {
      // Fallback (rare vertical stack): sprout a fresh Bright Oaks hub room off the furthest room with an empty south cell!
      const anchor = sorted.find((r) => !(r.gx === 0 && r.gy === 0)) || sorted[0];
      let created = null;
      for (const d of [DIRS[2], DIRS[3], DIRS[0]]) {
        const hx = anchor.gx + d.dx;
        const hy = anchor.gy + d.dy;
        const hk = keyOf(hx, hy);
        if (!rooms.has(hk) && !rooms.has(keyOf(hx, hy + 1))) {
          created = { gx: hx, gy: hy, dist: anchor.dist + 1, doors: { N: false, S: false, E: false, W: false } };
          created.doors[opp[d.key]] = true;
          anchor.doors[d.key] = true;
          rooms.set(hk, created);
          coords.push(created);
          break;
        }
      }
      mandatoryGateRoom = created || anchor;
    }

    const exGx = mandatoryGateRoom.gx;
    const exGy = mandatoryGateRoom.gy + 1;
    const exKey = keyOf(exGx, exGy);
    if (rooms.has(exKey)) {
      exitRoom = rooms.get(exKey);
    } else {
      exitRoom = { gx: exGx, gy: exGy, dist: mandatoryGateRoom.dist + 1, doors: { N: true, S: false, E: false, W: false } };
      rooms.set(exKey, exitRoom);
      coords.push(exitRoom);
    }
    mandatoryGateRoom.doors.S = true;
    exitRoom.doors.N = true;
    exitRoom.role = "exit";
    mandatoryExitDir = "S";

    // Attach Secret Anime / Waifu / Evangelion Den to an empty neighbor of Bright Oaks Hub (prefer W, N, E)!
    const secretDirs = [
      { k: "W", dx: -1, dy: 0 },
      { k: "N", dx: 0, dy: -1 },
      { k: "E", dx: 1, dy: 0 },
    ];
    for (const sd of secretDirs) {
      const ak = keyOf(mandatoryGateRoom.gx + sd.dx, mandatoryGateRoom.gy + sd.dy);
      if (!rooms.has(ak)) {
        animeSecretRoom = {
          gx: mandatoryGateRoom.gx + sd.dx,
          gy: mandatoryGateRoom.gy + sd.dy,
          dist: mandatoryGateRoom.dist + 1,
          doors: { N: false, S: false, E: false, W: false },
          role: "secret",
        };
        animeSecretRoom.doors[opp[sd.k]] = true;
        // Lock the Anime Den on Floor 00 behind a "DO NOT ENTER" sign (unlocks Floor 01+!)
        if (levelConfig.num === 0) {
          mandatoryGateRoom.lockedDoors = mandatoryGateRoom.lockedDoors || {};
          mandatoryGateRoom.lockedDoors[sd.k] = "DO NOT ENTER";
        }
        mandatoryGateRoom.doors[sd.k] = true;
        mandatoryGateRoom.animeDoorDir = sd.k;
        rooms.set(ak, animeSecretRoom);
        coords.push(animeSecretRoom);
        break;
      }
    }
  } else {
    // LV07 keeps its iconic Navarre Beach coastal sanctuary right before the Exit CRT TV!
    exitRoom =
      levelConfig.num === 7
        ? (sorted.find((r) => r.dist >= 2) || sorted[0])
        : sorted[0];
    exitRoom.role = "exit";

    if (levelConfig.num === 7) {
      const opp = { N: "S", S: "N", E: "W", W: "E" };
      const allExitNeighbors = DIRS
        .map((d) => ({ dir: d.key, room: rooms.get(keyOf(exitRoom.gx + d.dx, exitRoom.gy + d.dy)) }))
        .filter((x) => Boolean(x.room));
      const nonStartNeighbors = allExitNeighbors.filter((x) => !(x.room.gx === 0 && x.room.gy === 0));
      if (nonStartNeighbors.length > 0) {
        nonStartNeighbors.sort((a, b) => a.room.dist - b.room.dist);
        const chosen = nonStartNeighbors[0];
        mandatoryGateRoom = chosen.room;
        mandatoryExitDir = opp[chosen.dir];
        for (const n of allExitNeighbors) {
          if (n.room === mandatoryGateRoom) {
            exitRoom.doors[n.dir] = true;
            n.room.doors[opp[n.dir]] = true;
          } else {
            exitRoom.doors[n.dir] = false;
            n.room.doors[opp[n.dir]] = false;
          }
        }
      }
    }
  }

  const candidates = [...rooms.values()]
    .sort((a, b) => b.dist - a.dist)
    .filter((r) => r !== exitRoom && r !== mandatoryGateRoom && r !== animeSecretRoom && !(r.gx === 0 && r.gy === 0));
  const tapeRooms = [];
  for (let i = 0; i < Math.min(3, candidates.length); i++) {
    const idx = Math.floor((i * candidates.length) / 3);
    const chosen = candidates[idx];
    if (chosen && !chosen.role) {
      chosen.role = "tape";
      tapeRooms.push(chosen);
    }
  }

  const startRoom = rooms.get(keyOf(0, 0));
  startRoom.role = "start";

  // Guarantee variety across the level's rooms so the player encounters
  // a Mario-style Side-Scroller Silo shaft, flooded water crossing, shifting
  // furniture, pitfalls, blackout room, AND monsters on every level!
  const hazardBag = levelConfig.siloHeavy
    ? [
        ROOM_HAZARDS.SILO,
        ROOM_HAZARDS.MONSTERS,
        ROOM_HAZARDS.SILO,
        ROOM_HAZARDS.FLOODED,
        ROOM_HAZARDS.PITFALLS,
        ROOM_HAZARDS.SHIFTING,
        ROOM_HAZARDS.PERSP,
      ]
    : [
        ROOM_HAZARDS.SILO,
        ROOM_HAZARDS.PERSP,
        ROOM_HAZARDS.FLOODED,
        ROOM_HAZARDS.SHIFTING,
        ROOM_HAZARDS.PITFALLS,
        ROOM_HAZARDS.DARK_ZONE,
        ROOM_HAZARDS.MONSTERS,
      ];
  let bagIdx = 0;
  let roomCodeCounter = 1;
  let siloCount = 0;
  const maxSilos = levelConfig.siloHeavy ? 3 : 1;

  for (const r of rooms.values()) {
    r.id = `RM-${String(roomCodeCounter++).padStart(2, "0")}`;
    r.visited = r.role === "start";
    r.theme = levelConfig.theme;
    r.palette = levelConfig.palette;
    r.isDark = false;
    r.mode = "topdown"; // "topdown" | "sidescroll" (Mario-style Silo ladder climbing!)

    if (r.role === "start") {
      r.hazardTag = ROOM_HAZARDS.SAFE;
      r.isDark = levelConfig.theme === THEME_FAMILIES.LIGHTS_OUT && levelConfig.num !== 8;
    } else if (r.role === "exit") {
      r.hazardTag = ROOM_HAZARDS.EXIT;
      r.isDark = levelConfig.theme === THEME_FAMILIES.LIGHTS_OUT || rng() < 0.25;
    } else {
      if (bagIdx < hazardBag.length) {
        r.hazardTag = hazardBag[bagIdx++];
      } else {
        const roll = rng();
        const hp = levelConfig.hazardProfile;
        if (levelConfig.siloHeavy && siloCount < maxSilos && roll < 0.35) r.hazardTag = ROOM_HAZARDS.SILO;
        else if (roll < hp.darkRoomRate * 0.55) r.hazardTag = ROOM_HAZARDS.DARK_ZONE;
        else if (roll < 0.44) r.hazardTag = ROOM_HAZARDS.PITFALLS;
        else if (roll < 0.68) r.hazardTag = ROOM_HAZARDS.SHIFTING;
        else if (roll < 0.88) r.hazardTag = ROOM_HAZARDS.MONSTERS;
        else r.hazardTag = ROOM_HAZARDS.MIXED;
      }
      if (r.hazardTag === ROOM_HAZARDS.SILO) {
        if (siloCount < maxSilos) {
          r.mode = "sidescroll";
          siloCount++;
        } else {
          r.hazardTag = ROOM_HAZARDS.MONSTERS;
        }
      }
      r.isDark =
        r.mode !== "sidescroll" &&
        (r.hazardTag === ROOM_HAZARDS.DARK_ZONE ||
          levelConfig.theme === THEME_FAMILIES.LIGHTS_OUT ||
          (r.hazardTag === ROOM_HAZARDS.MIXED && rng() < 0.4));
    }

    if (r === mandatoryGateRoom && levelConfig.num !== 7) {
      r.mode = "topdown";
      r.isDark = false;
      r.specialRoom = "bright_oaks";
      r.exitDoorDir = mandatoryExitDir;
      r.hazardTag = levelConfig.num === 0
        ? "BRIGHTON OAKS BLVD"
        : `BRIGHTON OAKS // ${levelConfig.code} SAFE HUB`;
      buildBrightOaksRoom(r, rng, levelConfig);
    } else if (r === animeSecretRoom && levelConfig.num !== 7) {
      r.mode = "topdown";
      r.isDark = false;
      r.specialRoom = "anime_shrine";
      r.hazardTag = "ANIME DEN // EVA-01";
      buildAnimeShrineRoom(r, rng, levelConfig);
    } else if (r === mandatoryGateRoom && levelConfig.num === 7) {
      r.mode = "topdown";
      r.isDark = false;
      r.specialRoom = "navarre_beach";
      r.safeWater = true;
      r.exitDoorDir = mandatoryExitDir;
      r.hazardTag = "NAVARRE BEACH, FL";
      buildNavarreBeachRoom(r, rng);
    } else if (r.mode === "sidescroll") {
      buildSideScrollSiloRoom(r, rng, levelConfig);
    } else {
      buildRoomInterior(r, rng, levelConfig);
    }
  }

  // Place 2 hidden whimsical Easter Eggs per level in scenic corners/alcoves (never overlapping Safe Hub rooms!)
  const eggRooms = [...rooms.values()].filter((r) => r.mode === "topdown" && r.role !== "exit" && !r.specialRoom);
  for (let i = 0; i < Math.min(2, eggRooms.length); i++) {
    const pickRoom = eggRooms[(levelConfig.num * 3 + i * 5) % eggRooms.length];
    if (!pickRoom || pickRoom.easterEgg) continue;
    let eggIdx = (levelConfig.num + i * 3) % EASTER_EGG_CATALOG.length;
    // Theme-matched iconic Easter Eggs!
    if (levelConfig.num === 37 || levelConfig.theme === THEME_FAMILIES.POOLROOMS) eggIdx = 0;
    else if (levelConfig.num === 18) eggIdx = 2;
    else if (levelConfig.num === 5) eggIdx = 3;
    else if (levelConfig.num === 3) eggIdx = 4;
    else if (levelConfig.num === 40 || levelConfig.theme === THEME_FAMILIES.ARCADE) eggIdx = 5;
    else if (levelConfig.num === 0 && i === 0) eggIdx = 1;
    const def = EASTER_EGG_CATALOG[eggIdx];
    const ec = i === 0 ? 1 : ROOM_COLS - 2;
    const er = i === 0 ? 1 : ROOM_ROWS - 2;
    if (pickRoom.grid[er][ec] >= TILE.DEEP_VOID) pickRoom.grid[er][ec] = TILE.FLOOR;
    pickRoom.easterEgg = {
      ...def,
      x: ec * TILE_SIZE + TILE_SIZE * 0.5,
      y: er * TILE_SIZE + TILE_SIZE * 0.5,
      found: false,
    };
  }

  // Place Practical Metroidvania-Lite Upgrade Pedestals all the way through LV20 (zero dry spells!)
  const lvlUpgrade =
    levelConfig.num === 1 ? UPGRADE_DEFS.spring_boots :
    levelConfig.num === 2 ? UPGRADE_DEFS.sonic_soda :
    levelConfig.num === 4 ? UPGRADE_DEFS.uv_lens :
    levelConfig.num === 6 ? UPGRADE_DEFS.bark_collar :
    levelConfig.num === 8 ? UPGRADE_DEFS.grip_cleats :
    levelConfig.num === 10 ? UPGRADE_DEFS.sun_thermos :
    levelConfig.num === 12 ? UPGRADE_DEFS.phase_cloak :
    levelConfig.num === 15 ? UPGRADE_DEFS.chrono_coil :
    levelConfig.num === 18 ? UPGRADE_DEFS.prism_crown :
    levelConfig.num === 20 ? UPGRADE_DEFS.master_tape : null;
  if (lvlUpgrade) {
    const upgRoom =
      [...rooms.values()].find((r) => r.mode === "topdown" && !r.specialRoom && r.role !== "start" && r.role !== "exit" && !r.rescueDog && !r.easterEgg && !r.prismPad) ||
      [...rooms.values()].find((r) => r.mode === "topdown" && !r.specialRoom && r.role !== "start" && r.role !== "exit" && !r.rescueDog) ||
      [...rooms.values()].find((r) => r.mode === "topdown" && !r.specialRoom && r.role !== "start" && r.role !== "exit");
    if (upgRoom) {
      const midC = Math.floor(ROOM_COLS / 2);
      const midR = Math.floor(ROOM_ROWS / 2);
      upgRoom.grid[midR][midC] = TILE.FLOOR;
      upgRoom.prismPad = null; // keep the Upgrade Pedestal centerpiece clean & unobstructed!
      upgRoom.upgradePedestal = {
        ...lvlUpgrade,
        x: midC * TILE_SIZE + TILE_SIZE / 2,
        y: midR * TILE_SIZE + TILE_SIZE / 2,
        collected: false,
      };
      upgRoom.hazardTag = `UPGRADE: ${lvlUpgrade.name}`;
    }
  }

  // Place 1 Level-Specific Optional Novelty Interaction on EVERY floor (00..25+)!
  if (levelConfig.novelty) {
    const novRoom =
      [...rooms.values()].find((r) => r.mode === "topdown" && !r.specialRoom && r.role !== "start" && r.role !== "exit" && !r.upgradePedestal && !r.easterEgg && !r.rescueDog) ||
      [...rooms.values()].find((r) => r.mode === "topdown" && !r.specialRoom && r.role !== "start" && r.role !== "exit");
    if (novRoom) {
      const nc = 2;
      const nr = ROOM_ROWS - 2;
      novRoom.grid[nr][nc] = TILE.FLOOR;
      novRoom.noveltyProp = {
        ...levelConfig.novelty,
        x: nc * TILE_SIZE + TILE_SIZE / 2,
        y: nr * TILE_SIZE + TILE_SIZE / 2,
        used: false,
      };
    }
  }

  // Place 1 Reinforced Cracked Seal Vault (Animal Well / Baldi upgrade gate!)
  // Teased on Level 00 & 01 ("Need B-Soda Blast!"), smashable on Level 02+!
  const vaultRoom = [...rooms.values()].find(
    (r) => r.mode === "topdown" && !r.specialRoom && r.role !== "start" && r.role !== "exit" && !r.upgradePedestal && !r.rescueDog
  );
  if (vaultRoom) {
    const vc = ROOM_COLS - 2;
    const vr = 2;
    vaultRoom.grid[vr][vc] = TILE.FLOOR;
    vaultRoom.crackedVault = {
      x: vc * TILE_SIZE + TILE_SIZE / 2,
      y: vr * TILE_SIZE + TILE_SIZE / 2,
      broken: false,
    };
  }

  // SIGNAL OVERDRIVE GADGETS & PHANTOM SECRETS (Every Floor 00..99!)
  const gadgetPool = [...rooms.values()].filter((r) => r.mode === "topdown" && !r.specialRoom && r.role !== "exit");

  // 1. ALMOND-MATIC 9000 VENDING MACHINE (spend Brass Arcade Tokens for wild loot & Bootleg Tapes!)
  const vendRoom =
    gadgetPool.find((r) => r.role === "start" && levelConfig.num === 0) ||
    gadgetPool.find((r) => r.role !== "start" && !r.upgradePedestal && !r.rescueDog && !r.crackedVault) ||
    gadgetPool[0];
  if (vendRoom) {
    const vc = ROOM_COLS - 2;
    const vr = 1;
    vendRoom.grid[vr][vc] = TILE.FLOOR;
    vendRoom.vendingMachine = {
      x: vc * TILE_SIZE + TILE_SIZE / 2,
      y: vr * TILE_SIZE + TILE_SIZE / 2 + 2,
      cost: 4,
      usesLeft: 3,
      wobble: 0,
    };
  }

  // 2. RINGING ROTARY PAYPHONE (Deltarune-style surreal calls + rewards!)
  const phoneRoom =
    gadgetPool.find((r) => r !== vendRoom && r.role !== "start" && !r.upgradePedestal && !r.rescueDog) ||
    gadgetPool.find((r) => r !== vendRoom) ||
    gadgetPool[0];
  if (phoneRoom) {
    const pc = 1;
    const pr = 1;
    phoneRoom.grid[pr][pc] = TILE.FLOOR;
    const call = PAYPHONE_CALLS[(levelConfig.num * 3 + Math.floor(rng() * PAYPHONE_CALLS.length)) % PAYPHONE_CALLS.length];
    phoneRoom.payphone = {
      x: pc * TILE_SIZE + TILE_SIZE / 2,
      y: pr * TILE_SIZE + TILE_SIZE / 2 + 2,
      answered: false,
      ringTimer: 0.4,
      call,
    };
  }

  // 3. HIDDEN PHANTOM GHOST SWITCHES (invisible until illuminated with Crank Flashlight!)
  const switchRooms = gadgetPool.filter((r) => !r.upgradePedestal && !r.rescueDog);
  for (let i = 0; i < Math.min(3, switchRooms.length); i++) {
    const sr = switchRooms[(i * 2 + levelConfig.num) % switchRooms.length];
    if (!sr || sr.ghostSwitch) continue;
    const sc = i === 0 ? 3 : ROOM_COLS - 4;
    const srow = i % 2 === 0 ? ROOM_ROWS - 2 : 2;
    if (sr.grid[srow][sc] > TILE.WATER) sr.grid[srow][sc] = TILE.FLOOR;
    sr.ghostSwitch = {
      x: sc * TILE_SIZE + TILE_SIZE / 2,
      y: srow * TILE_SIZE + TILE_SIZE / 2,
      reveal: 0,
      triggered: false,
    };
  }

  // 4. HIDDEN UV CHALK MURALS (only appear when your flashlight beam sweeps across them!)
  for (let i = 0; i < Math.min(3, gadgetPool.length); i++) {
    const mr = gadgetPool[(i * 3 + 1 + levelConfig.num) % gadgetPool.length];
    if (!mr || mr.phantomMural) continue;
    const mural = PHANTOM_MURALS[(levelConfig.num * 2 + i) % PHANTOM_MURALS.length];
    const mc = 2 + Math.floor(rng() * (ROOM_COLS - 4));
    const mrow = 2 + Math.floor(rng() * (ROOM_ROWS - 4));
    mr.phantomMural = {
      x: mc * TILE_SIZE + TILE_SIZE / 2,
      y: mrow * TILE_SIZE + TILE_SIZE / 2,
      glyph: mural.glyph,
      caption: mural.caption,
      reveal: 0,
      noted: false,
    };
  }

  // 5. SQUEAKY RUBBER DUCK & SPRING BOUNCE PADS (Emergent comedy physics sandbox!)
  const toyRoom =
    gadgetPool.find((r) => r.enemies && r.enemies.length > 0 && r !== vendRoom) ||
    gadgetPool.find((r) => r.role === "start") ||
    gadgetPool[0];
  if (toyRoom) {
    toyRoom.toys = toyRoom.toys || [];
    toyRoom.toys.push({
      kind: "duck",
      x: Math.floor(ROOM_COLS / 2) * TILE_SIZE + TILE_SIZE / 2 + 28,
      y: Math.floor(ROOM_ROWS / 2) * TILE_SIZE + TILE_SIZE / 2 + 12,
      vx: 0,
      vy: 0,
      honkCd: 0,
      lureTimer: 0,
    });
  }
  const padRooms = gadgetPool.filter((r) => r.role !== "start" && !r.upgradePedestal);
  const padKind =
    levelConfig.theme === THEME_FAMILIES.POOLROOMS ? "waterslide" :
    levelConfig.theme === THEME_FAMILIES.PLAYPLACE ? "trampoline" : "spring";
  for (let i = 0; i < Math.min(2, padRooms.length); i++) {
    const pr = padRooms[(i * 2 + levelConfig.num) % padRooms.length];
    if (!pr) continue;
    const bc = i === 0 ? 3 : ROOM_COLS - 4;
    const br = Math.floor(ROOM_ROWS / 2);
    if (pr.grid[br][bc] <= TILE.WATER) {
      pr.bouncePads = pr.bouncePads || [];
      pr.bouncePads.push({
        x: bc * TILE_SIZE + TILE_SIZE / 2,
        y: br * TILE_SIZE + TILE_SIZE / 2,
        kind: padKind,
        cooldown: 0,
        anim: 0,
      });
    }
  }

  // PHASE 2: HIDDEN CRACKED SECRET WALL (1 per floor — smash with Sonic Amp or Chair Bowling!)
  const secWallRoom =
    gadgetPool.find((r) => r.role !== "start" && !r.upgradePedestal && !r.rescueDog && !r.doors.N) ||
    gadgetPool.find((r) => r.role !== "start") ||
    gadgetPool[0];
  if (secWallRoom) {
    secWallRoom.secretWall = {
      x: ROOM_COLS * TILE_SIZE - 54,
      y: 12,
      broken: false,
    };
  }

  // PHASE 2: SERVICE ELEVATOR on Hotel / Office floors (LV04, LV05, etc.)!
  if (levelConfig.theme === THEME_FAMILIES.HOTEL || levelConfig.theme === THEME_FAMILIES.OFFICE) {
    const liftRoom = gadgetPool.find((r) => r.role !== "start" && r !== secWallRoom) || gadgetPool[0];
    if (liftRoom) {
      liftRoom.serviceLift = { x: 42, y: 26, used: false };
    }
  }

  // PHASE 2: TRAVELING MERCHANT NPC — "GARY FROM FACILITIES" (Floors 00, 01, 03, 05, 07...)!
  if (levelConfig.num === 0 || levelConfig.num % 2 === 1) {
    const garyRoom =
      gadgetPool.find((r) => r.role !== "start" && !r.upgradePedestal && !r.rescueDog && !r.vendingMachine && !r.payphone) ||
      gadgetPool.find((r) => r.role !== "start" && !r.payphone) ||
      gadgetPool.find((r) => r.role !== "start") ||
      startRoom;
    if (garyRoom) {
      // Guarantee clean walkable floor tiles under Gary & keep him clear of left-wall Payphones!
      const gc = garyRoom.payphone ? ROOM_COLS - 3 : 2;
      const gr = 2;
      garyRoom.grid[gr][gc] = TILE.FLOOR;
      garyRoom.grid[gr][Math.max(1, gc - 1)] = TILE.FLOOR;
      garyRoom.grid[Math.min(ROOM_ROWS - 2, gr + 1)][gc] = TILE.FLOOR;
      garyRoom.gary = {
        x: gc * TILE_SIZE + TILE_SIZE / 2,
        y: gr * TILE_SIZE + TILE_SIZE / 2,
        deal: GARY_DEALS[levelConfig.num % GARY_DEALS.length],
        traded: false,
        talked: false,
      };
    }
  }

  // PHASE 2: EVOLVING LOBBY (Room 1 on Floor 00 — cleanly spaced from BOTH Slots & Terminal!)
  if (levelConfig.num === 0 && startRoom) {
    startRoom.isEvolvingLobby = true;
    startRoom.lobbyNote = { x: 86, y: 74 };
  }

  // PHASE 3: METROIDVANIA UPGRADE GATE ("Come back with X!" — LV01+ teasers & LV04/LV08/LV12/LV15 unlocks!)
  const gateDef = pickUpgradeGateForFloor(levelConfig.num);
  if (gateDef) {
    const gateRoom =
      gadgetPool.find((r) => r.role !== "start" && !r.upgradePedestal && !r.rescueDog && !r.crackedVault && !r.gary) ||
      gadgetPool.find((r) => r.role !== "start") ||
      gadgetPool[0];
    if (gateRoom) {
      const gc = ROOM_COLS - 2;
      const gr = ROOM_ROWS - 2;
      gateRoom.grid[gr][gc] = TILE.FLOOR;
      gateRoom.upgradeGate = {
        ...gateDef,
        x: gc * TILE_SIZE + TILE_SIZE / 2,
        y: gr * TILE_SIZE + TILE_SIZE / 2,
        opened: false,
      };
    }
  }

  // PHASE 3: MULTI-ROOM CIRCUIT RELAY VAULT PUZZLE (LV03+: flip 2–3 relays across rooms to crack Vault!)
  let circuitPuzzle = null;
  if (levelConfig.num >= 3 && gadgetPool.length >= 3) {
    const relayTotal = levelConfig.num >= 7 ? 3 : 2;
    const circuitRooms = gadgetPool.filter((r) => r.role !== "start" && !r.upgradePedestal && !r.rescueDog && !r.terminal);
    const pool = circuitRooms.length >= relayTotal + 1 ? circuitRooms : gadgetPool.filter((r) => r.role !== "start" && !r.upgradePedestal && !r.rescueDog);
    const vaultRoom = pool[0];
    if (vaultRoom) {
      const vc = Math.floor(ROOM_COLS / 2);
      const vr = 1;
      vaultRoom.grid[vr][vc] = TILE.FLOOR;
      circuitPuzzle = {
        total: Math.min(relayTotal, Math.max(1, pool.length - 1)),
        activated: 0,
        vaultOpened: false,
        colors: [],
      };
      vaultRoom.circuitVault = {
        x: vc * TILE_SIZE + TILE_SIZE / 2,
        y: vr * TILE_SIZE + TILE_SIZE / 2 + 4,
        opened: false,
      };
      for (let i = 0; i < circuitPuzzle.total; i++) {
        const rr = pool[(i + 1) % pool.length];
        if (!rr || rr === vaultRoom) continue;
        const col = RELAY_COLORS[i % RELAY_COLORS.length];
        const rc = i % 2 === 0 ? 1 : ROOM_COLS - 2;
        const rrow = ROOM_ROWS - 2;
        rr.grid[rrow][rc] = TILE.FLOOR;
        rr.circuitRelay = {
          index: i,
          colorId: col.id,
          colorName: col.name,
          hex: col.hex,
          x: rc * TILE_SIZE + TILE_SIZE / 2,
          y: rrow * TILE_SIZE + TILE_SIZE / 2,
          activated: false,
        };
        circuitPuzzle.colors.push(col.hex);
      }
      circuitPuzzle.total = Math.max(1, circuitPuzzle.colors.length);
    }
  }

  // PHASE 3: PHOTO-SENSOR OPTICAL EYE PUZZLE (LV04+: shine Crank Flashlight straight into the eye!)
  if (levelConfig.num >= 4) {
    const eyeRoom =
      gadgetPool.find((r) => r.role !== "start" && !r.circuitVault && !r.upgradePedestal && !r.rescueDog) ||
      gadgetPool[0];
    if (eyeRoom) {
      const ec = 2;
      const er = 1;
      eyeRoom.grid[er][ec] = TILE.FLOOR;
      eyeRoom.photoEye = {
        x: ec * TILE_SIZE + TILE_SIZE / 2,
        y: er * TILE_SIZE + TILE_SIZE / 2,
        charge: 0,
        solved: false,
      };
    }
  }

  // PHASE 3: WEIGHTED CHAIR PRESSURE PLATE PUZZLE (LV05+: Pulse a rolling chair onto the floor plate!)
  if (levelConfig.num >= 5) {
    const plateRoom =
      gadgetPool.find((r) => r.role !== "start" && !r.circuitVault && !r.photoEye && !r.upgradePedestal && !r.rescueDog) ||
      gadgetPool.find((r) => r.role !== "start") ||
      gadgetPool[0];
    if (plateRoom) {
      const pc = Math.floor(ROOM_COLS / 2) + 2;
      const pr = Math.floor(ROOM_ROWS / 2);
      plateRoom.grid[pr][pc] = TILE.FLOOR;
      plateRoom.grid[pr][pc - 2] = TILE.FLOOR;
      plateRoom.grid[pr][pc + 1] = TILE.FLOOR;
      plateRoom.pressurePuzzle = {
        plateX: pc * TILE_SIZE + TILE_SIZE / 2,
        plateY: pr * TILE_SIZE + TILE_SIZE / 2,
        boxX: (pc + 1) * TILE_SIZE + TILE_SIZE / 2 + 4,
        boxY: pr * TILE_SIZE + TILE_SIZE / 2,
        pressed: false,
        solved: false,
      };
      // Guarantee a shoveable rolling office chair right next to the pressure plate!
      plateRoom.chairs = plateRoom.chairs || [];
      plateRoom.chairs.push({
        x: (pc - 2) * TILE_SIZE + TILE_SIZE / 2,
        y: pr * TILE_SIZE + TILE_SIZE / 2,
        vx: 0,
        vy: 0,
        spin: 0,
        strikes: 0,
        color: "#5ceeff",
      });
    }
  }

  // GOLDEN TEN (LV00–LV10): SMASHABLE THEMED CRATES & BESPOKE SIGNATURE LANDMARKS!
  if (levelConfig.num <= 10) {
    const crateStyle = CRATE_STYLES[levelConfig.num] || CRATE_STYLES[0];
    for (const r of gadgetPool) {
      if (r.role === "exit") continue;
      // Place 2–3 smashable themed props per room in open corner/side tiles!
      const spots = [
        [2, 2],
        [ROOM_COLS - 3, 2],
        [2, ROOM_ROWS - 3],
        [ROOM_COLS - 3, ROOM_ROWS - 3],
      ];
      r.supplyCrates = [];
      let placed = 0;
      const target = r.role === "start" ? 2 : 3;
      for (const [cc, cr] of spots) {
        if (placed >= target) break;
        if (r.grid[cr] && r.grid[cr][cc] === TILE.FLOOR) {
          r.supplyCrates.push({
            x: cc * TILE_SIZE + TILE_SIZE / 2,
            y: cr * TILE_SIZE + TILE_SIZE / 2,
            broken: false,
            style: crateStyle,
            loot: (placed + levelConfig.num) % 3 === 0 ? "rich" : "coin",
          });
          placed++;
        }
      }
      if (levelConfig.num === 1) r.hasRainWindows = true;
      if (levelConfig.num === 5) r.hasChandelier = true;
    }

    // LV00: Wall-Mounted Lobby PA Intercom in Room 1!
    if (levelConfig.num === 0 && startRoom) {
      startRoom.paIntercom = { x: Math.floor(ROOM_COLS / 2) * TILE_SIZE + TILE_SIZE / 2 + 44, y: 20, count: 0, paid: false };
    }

    // LV01: M.E.G. Breakroom Camp (Warm Lantern + Mini-Fridge + Lucky Espresso Speed Buff!)
    if (levelConfig.num === 1) {
      const campRoom =
        gadgetPool.find((r) => r.role !== "start" && !r.upgradePedestal && !r.vendingMachine && !r.noveltyProp) ||
        startRoom;
      if (campRoom) {
        campRoom.grid[6][1] = TILE.FLOOR;
        campRoom.grid[6][2] = TILE.FLOOR;
        campRoom.megCamp = { x: 42, y: 156, used: false };
      }
    }

    // LV02: Pressurized Red Brass Steam Valves (2 rooms — placed in lower-left corner clear of Payphones!)
    if (levelConfig.num === 2) {
      const valveRooms = gadgetPool.filter((r) => r.role !== "start" && !r.payphone).slice(0, 2);
      const list = valveRooms.length ? valveRooms : gadgetPool.filter((r) => r.role !== "start").slice(0, 2);
      for (const vr of list) {
        vr.grid[ROOM_ROWS - 3][1] = TILE.FLOOR;
        vr.grid[ROOM_ROWS - 3][2] = TILE.FLOOR;
        vr.steamValve = { x: 38, y: (ROOM_ROWS - 3) * TILE_SIZE + 12, cooldown: 0, blastTimer: 0, uses: 0 };
      }
    }

    // LV03: High-Voltage Tesla Arc Coils (2 rooms — clear of rescueDog, upgradeGate & circuitRelay!)
    if (levelConfig.num === 3) {
      const coilRooms = gadgetPool.filter((r) => r.role !== "start" && !r.rescueDog && !r.upgradeGate && !r.circuitRelay).slice(0, 2);
      for (const cr of coilRooms) {
        cr.grid[6][ROOM_COLS - 2] = TILE.FLOOR;
        cr.grid[6][ROOM_COLS - 3] = TILE.FLOOR;
        cr.teslaCoil = { x: (ROOM_COLS - 2) * TILE_SIZE + 8, y: 156, cooldown: 0, arcTimer: 0, uses: 0 };
      }
    }

    // LV06: Haunted Office Photocopier (Overgrown Atrium gallery — prints cursed memos & Arcade Tickets!)
    if (levelConfig.num === 6) {
      const copyRoom =
        gadgetPool.find((r) => r.role !== "start" && !r.upgradePedestal && !r.photoEye && !r.noveltyProp) ||
        startRoom;
      if (copyRoom) {
        copyRoom.grid[5][1] = TILE.FLOOR;
        copyRoom.grid[5][2] = TILE.FLOOR;
        copyRoom.copier = { x: 42, y: 132, printsLeft: 3, scanTimer: 0, memoIdx: 0 };
      }
    }

    // LV05: Grand Brass Concierge Service Bell (summons phantom room-service cloche & jazz notes!)
    if (levelConfig.num === 5) {
      const bellRoom =
        gadgetPool.find((r) => r.role !== "start" && !r.pressurePuzzle && !r.circuitVault && !r.noveltyProp) ||
        startRoom;
      if (bellRoom) {
        bellRoom.grid[6][4] = TILE.FLOOR;
        bellRoom.grid[6][5] = TILE.FLOOR;
        bellRoom.hotelBell = { x: 108, y: 156, dingsLeft: 3, ringTimer: 0 };
      }
    }
  }

  // STORY SAGA SET-PIECES:
  // 1) LV04 MILO'S LIVE SIGNAL CAMP (Reunion with your ally before the Floor 05 Terror Hotel!)
  if (levelConfig.num === 4) {
    const miloRoom =
      gadgetPool.find((r) => r.role !== "start" && !r.copier && !r.upgradePedestal && !r.gary && !r.vendingMachine) ||
      gadgetPool.find((r) => r.role !== "start" && !r.copier) ||
      startRoom;
    if (miloRoom) {
      miloRoom.grid[2][ROOM_COLS - 3] = TILE.FLOOR;
      miloRoom.grid[2][ROOM_COLS - 2] = TILE.FLOOR;
      miloRoom.grid[3][ROOM_COLS - 3] = TILE.FLOOR;
      miloRoom.miloCamp = {
        x: (ROOM_COLS - 3) * TILE_SIZE + TILE_SIZE / 2,
        y: 2 * TILE_SIZE + TILE_SIZE / 2 + 8,
        talked: false,
      };
    }
  }

  // 2) LV06 START ROOM: MILO'S CRACKED WALKMAN (Emotional aftermath of the LV05 Tragedy!)
  if (levelConfig.num === 6 && startRoom) {
    startRoom.miloWalkman = {
      x: Math.floor(ROOM_COLS / 2) * TILE_SIZE + TILE_SIZE / 2 + 34,
      y: Math.floor(ROOM_ROWS / 2) * TILE_SIZE + TILE_SIZE / 2 + 12,
      played: false,
    };
  }

  // 3) THE BROADCASTER'S FAKE EXIT TV TWIST (LV02, 05, 08, 11, 14, 17 — clear of terminals & vaults!)
  if ([2, 5, 8, 11, 14, 17].includes(levelConfig.num)) {
    const decoyRoom =
      gadgetPool.find(
        (r) =>
          r.role !== "start" &&
          !r.upgradePedestal &&
          !r.rescueDog &&
          !r.gary &&
          !r.miloCamp &&
          !r.hotelBell &&
          !r.terminal &&
          !r.circuitVault
      ) || gadgetPool.find((r) => r.role !== "start" && !r.terminal && !r.circuitVault) || gadgetPool.find((r) => r.role !== "start");
    if (decoyRoom) {
      const fc = Math.floor(ROOM_COLS / 2);
      const fr = ROOM_ROWS - 3;
      decoyRoom.grid[fr][fc] = TILE.FLOOR;
      decoyRoom.grid[Math.max(1, fr - 1)][fc] = TILE.FLOOR;
      decoyRoom.fakeExitTv = {
        x: fc * TILE_SIZE + TILE_SIZE / 2,
        y: fr * TILE_SIZE + TILE_SIZE / 2 + 4,
        triggered: false,
        smashed: false,
      };
    }
  }

  // 6. CRT-777 BACKROOMS SLOT CABINET (Placed in a side discovery room — keeps LV00 RM-01 clean & uncluttered!)
  const slotRoom =
    gadgetPool.find((r) => r.role !== "start" && r !== vendRoom && r !== phoneRoom && !r.upgradePedestal && !r.rescueDog) ||
    gadgetPool.find((r) => r.role !== "start") ||
    null;
  if (slotRoom) {
    const sc = 1;
    const sr = 1;
    slotRoom.grid[sr][sc] = TILE.FLOOR;
    slotRoom.slotMachine = {
      x: sc * TILE_SIZE + TILE_SIZE / 2,
      y: sr * TILE_SIZE + TILE_SIZE / 2 + 2,
      cost: 2,
      spinsLeft: 4,
      spinning: false,
      spinTimer: 0,
      reels: ["7", "🦆", "♥"],
      pendingOutcome: null,
      flashTimer: 0,
    };
  }

  // 7. OVER-THE-SHOULDER 3D CRAWL-VENT SHORTCUTS (Randomly spawned on ~55% of floors, guaranteed on LV00 & LV02 Drop-Slide!)
  const oppDir = { N: "S", S: "N", E: "W", W: "E" };
  const dirVec = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };
  const spawnVentsThisFloor = levelConfig.num === 0 || levelConfig.num === 2 || rng() < 0.55;
  let ventsPlaced = 0;
  const maxVents = spawnVentsThisFloor ? (levelConfig.num === 2 ? 2 : 1) : 0;
  const ventCandidates = [...rooms.values()].filter(
    (r) => !r.specialRoom && r.mode !== "sidescroll"
  );
  // Shuffle deterministically & prefer Tape / Start room connections
  ventCandidates.sort((a, b) => {
    const score = (r) => (r.role === "tape" ? 3 : r.role === "start" ? 2 : 0) + (rng() - 0.5) * 1.5;
    return score(b) - score(a);
  });
  for (const rA of ventCandidates) {
    if (ventsPlaced >= maxVents) break;
    if (rA.crawlVents && Object.keys(rA.crawlVents).length > 0) continue;
    for (const dKey of ["E", "N", "W", "S"]) {
      if (!rA.doors[dKey]) continue;
      const [dx, dy] = dirVec[dKey];
      const rB = rooms.get(`${rA.gx + dx},${rA.gy + dy}`);
      if (!rB || rB.specialRoom || rB.mode === "sidescroll") continue;
      if (rB.crawlVents && Object.keys(rB.crawlVents).length > 0) continue;
      rA.crawlVents = rA.crawlVents || {};
      rB.crawlVents = rB.crawlVents || {};
      const reason = levelConfig.num === 2
        ? "UNSTABLE PIPE DUCT"
        : (rA.role === "tape" || rB.role === "tape") ? "VHS VAULT BYPASS" : "MAINTENANCE SHORTCUT";
      rA.crawlVents[dKey] = reason;
      rB.crawlVents[oppDir[dKey]] = reason;
      ventsPlaced++;
      break;
    }
  }

  // 7b. GOLDEN STATIC IMP (Mischievous Treasure Goblin carrying a bag of Coins & Arcade Tickets!)
  if (levelConfig.num === 0 || rng() < 0.78) {
    const impRoom = gadgetPool.find((r) => r.role !== "start" && !r.rescueDog && !r.upgradePedestal) || gadgetPool[1];
    if (impRoom) {
      impRoom.staticImp = {
        x: Math.floor(ROOM_COLS / 2) * TILE_SIZE + TILE_SIZE / 2,
        y: Math.floor(ROOM_ROWS / 2) * TILE_SIZE + TILE_SIZE / 2 - 14,
        vx: 0,
        vy: 0,
        hp: 3,
        maxHp: 3,
        timer: 11.5,
        active: false,
        escaped: false,
        defeated: false,
        dropCd: 0.75,
        giggleCd: 1.2,
        hitFlash: 0,
        phase: rng() * 6,
      };
    }
  }

  // GUARANTEE EVERY DEAD-END ROOM (1 door only) HAS A PURPOSEFUL REWARD OR STORY BEAT!
  for (const r of rooms.values()) {
    const doorCount = (r.doors.N ? 1 : 0) + (r.doors.S ? 1 : 0) + (r.doors.E ? 1 : 0) + (r.doors.W ? 1 : 0);
    if (
      doorCount === 1 &&
      r.mode === "topdown" &&
      r.role !== "start" &&
      r.role !== "tape" &&
      r.role !== "exit" &&
      !r.rescueDog &&
      !r.upgradePedestal &&
      !r.easterEgg &&
      !r.crackedVault
    ) {
      const midC = Math.floor(ROOM_COLS / 2);
      const midR = Math.floor(ROOM_ROWS / 2);
      if (!r.terminal) {
        r.terminal = {
          x: midC * TILE_SIZE + TILE_SIZE / 2,
          y: 2 * TILE_SIZE + TILE_SIZE / 2,
          text: getTerminalStory(levelConfig.num, Math.abs(r.gx * 7 + r.gy * 11 + 3)),
          read: false,
        };
      }
      // Guarantee a rewarding stash at the end of every cul-de-sac!
      r.pickups.push({
        type: rng() < 0.45 ? "treat" : "almond",
        x: midC * TILE_SIZE + TILE_SIZE / 2,
        y: midR * TILE_SIZE + TILE_SIZE / 2,
        collected: false,
      });
    }
  }

  // Guarantee a permanent HEART-UP Medkit (+1 Max Heart & Full Heal!) on Floor 00 (and rare spawns on LV04 & LV08)!
  if (levelConfig.num === 0 || levelConfig.num === 4 || levelConfig.num === 8) {
    const heartRoom =
      [...rooms.values()].find((r) => r.mode === "topdown" && r.role !== "start" && r.role !== "exit" && r.dist <= 2 && !r.upgradePedestal) ||
      [...rooms.values()].find((r) => r.mode === "topdown" && r.role !== "start" && r.role !== "exit");
    if (heartRoom) {
      const hc = Math.floor(ROOM_COLS / 2);
      const hr = Math.floor(ROOM_ROWS / 2);
      heartRoom.grid[hr][hc] = TILE.FLOOR;
      heartRoom.pickups.push({
        type: "heartup",
        x: hc * TILE_SIZE + TILE_SIZE / 2,
        y: hr * TILE_SIZE + TILE_SIZE / 2,
        collected: false,
      });
    }
  }

  // Place a glowing CHECKPOINT SAVE TERMINAL in the Start Room on all Checkpoint Floors (LV03, 06, 07, 09, 12, 15, 18, 20...)!
  if (levelConfig.isCheckpoint || levelConfig.num === 20 || (levelConfig.num >= 3 && levelConfig.num % 3 === 0)) {
    const sc = 2;
    const sr = 2;
    startRoom.grid[sr][sc] = TILE.FLOOR;
    startRoom.savePoint = {
      x: sc * TILE_SIZE + TILE_SIZE / 2,
      y: sr * TILE_SIZE + TILE_SIZE / 2,
      saved: true,
    };
  }

  // LEVEL 03 SPECIAL: Place the shivering black-and-white miniature poodle runt
  // in an accessible nearby top-down room so the player rescues him on Level 3!
  if (levelConfig.num === 3) {
    const pupRoom =
      [...rooms.values()].find((r) => r.role !== "start" && r.role !== "exit" && r.mode === "topdown" && r.dist <= 2) ||
      [...rooms.values()].find((r) => r.role !== "start" && r.role !== "exit" && r.mode === "topdown") ||
      startRoom;
    if (pupRoom) {
      const midC = Math.floor(ROOM_COLS / 2);
      const midR = Math.floor(ROOM_ROWS / 2);
      // Clear a cozy corner near center-left for the shivering runt
      const pc = Math.max(2, midC - 2);
      const pr = midR;
      pupRoom.grid[pr][pc] = TILE.FLOOR;
      pupRoom.grid[pr][pc + 1] = TILE.FLOOR;
      pupRoom.rescueDog = {
        x: pc * TILE_SIZE + TILE_SIZE / 2,
        y: pr * TILE_SIZE + TILE_SIZE / 2,
        rescued: false,
      };
      pupRoom.hazardTag = ROOM_HAZARDS.PUP_RESCUE;
      // Place a starter dog treat right near him so the mechanic clicks immediately!
      pupRoom.pickups.push({
        type: "treat",
        x: (pc + 2) * TILE_SIZE + TILE_SIZE / 2,
        y: pr * TILE_SIZE + TILE_SIZE / 2,
        collected: false,
      });

      // GOLDEN FIVE (LV03): Trace Biscuit's glowing tiny pawprints from Room 1 straight to pupRoom!
      const bfsDirs = [
        { k: "N", dx: 0, dy: -1 },
        { k: "S", dx: 0, dy: 1 },
        { k: "E", dx: 1, dy: 0 },
        { k: "W", dx: -1, dy: 0 },
      ];
      const visited = new Set([keyOf(pupRoom.gx, pupRoom.gy)]);
      const queue = [pupRoom];
      while (queue.length > 0) {
        const cur = queue.shift();
        for (const d of bfsDirs) {
          if (!cur.doors[d.k]) continue;
          const nk = keyOf(cur.gx + d.dx, cur.gy + d.dy);
          if (visited.has(nk)) continue;
          const nb = rooms.get(nk);
          if (!nb) continue;
          visited.add(nk);
          // From nb, stepping opposite of d heads toward pupRoom!
          const opp = d.k === "N" ? "S" : d.k === "S" ? "N" : d.k === "E" ? "W" : "E";
          nb.pawTrailDir = opp;
          queue.push(nb);
        }
      }
    }
  }

  // Spawn Towering Unkillable Big Bad(s) roaming the level!
  // LV00-02: THE WIRE HOWLER • LV03 Debut: THE MIMIC • LV05+: Partygoer (=) & Void Stalker • LV12+: Dual Big Bads!
  const BIG_BAD_META = {
    bacteria: {
      kind: "bacteria",
      name: "THE WIRE HOWLER",
      spriteKey: "apex_bacteria",
      auraColor: "rgba(255, 22, 42, 0.28)",
      ringColor: "#ff243c",
      alert: "!! THE WIRE HOWLER FOUND YOU — RUN !!",
      caught: "snared by the Wire Howler — keep moving!",
    },
    mimic: {
      kind: "mimic",
      name: "THE MIMIC",
      spriteKey: "apex_mimic",
      auraColor: "rgba(255, 170, 34, 0.24)",
      ringColor: "#ffaa22",
      alert: "!! THE MIMIC DROPPED ITS DISGUISE — RUN !!",
      caught: "grabbed by the mimic — don't trust its voice!",
    },
    partyhost: {
      kind: "partyhost",
      name: "PARTYGOER =)",
      spriteKey: "apex_partyhost",
      auraColor: "rgba(255, 56, 184, 0.24)",
      ringColor: "#ff48c4",
      alert: "!! PARTYGOER =) WANTS YOU AT THE PARTY — RUN !!",
      caught: "tagged by the partygoer =) — run!",
    },
    voidwarden: {
      kind: "voidwarden",
      name: "VOID STALKER",
      spriteKey: "apex_voidwarden",
      auraColor: "rgba(56, 246, 255, 0.22)",
      ringColor: "#38f6ff",
      alert: "!! THE VOID STALKER EMERGED — RUN !!",
      caught: "caught by the void stalker — keep moving!",
    },
  };

  // ROGUELIKE CURSED VHS SHRINE (LV02+): optional high-risk / high-reward pact altar!
  if (levelConfig.num >= 2) {
    const shrineCandidates = sorted.filter(
      (r) =>
        r.role !== "start" &&
        r.role !== "exit" &&
        r.mode === "topdown" &&
        !r.specialRoom &&
        !r.rescueDog &&
        !r.miloCamp &&
        !r.gary
    );
    const shrineRoom = shrineCandidates.find((r) => !r.vendingMachine && !r.upgradePedestal) || shrineCandidates[0];
    if (shrineRoom) {
      const sc = 3;
      const sr = 2;
      if (shrineRoom.grid[sr]) shrineRoom.grid[sr][sc] = TILE.FLOOR;
      shrineRoom.cursedShrine = {
        x: sc * TILE_SIZE + TILE_SIZE / 2,
        y: sr * TILE_SIZE + TILE_SIZE / 2,
        used: false,
        pact: null,
      };
    }
  }

  // ELITE "GLITCH-CROWNED" ENEMY (LV06+, or LV02+ when any Challenge Mutator is enabled!)
  // Rewards brave combat with guaranteed +12 ★ Tickets, +3¢, and an instant Bootleg VHS Mod Draft!
  const anyMutator = Object.values(muts).some(Boolean);
  if (levelConfig.num >= 6 || (anyMutator && levelConfig.num >= 2)) {
    const eliteRooms = sorted.filter(
      (r) => r.role !== "start" && r.role !== "exit" && r.mode === "topdown" && !r.specialRoom && r.enemies && r.enemies.length > 0
    );
    const targetRoom = eliteRooms[0];
    if (targetRoom && targetRoom.enemies.length > 0) {
      const targetEnemy = targetRoom.enemies[0];
      targetEnemy.isElite = true;
      targetEnemy.hp += 2;
      targetEnemy.maxHp += 2;
      targetEnemy.awake = true;
    }
  }

  // CHALLENGE MUTATOR: BLACKOUT TAPE — shrouds every non-sanctuary room in deep darkness!
  if (muts.blackout_tape) {
    for (const r of rooms.values()) {
      if (!r.specialRoom) r.isDark = true;
    }
  }

  // 8. PROP SPACING GUARDRAIL — Guarantee >= 58px clearance between EVERY interactable in every room!
  // Prevents Gary/Vending/Coins or Checkpoint Save/Secret overlap on ANY floor (LV00..LV99)!
  const INTERACTABLE_KEYS = [
    "exitPortal", "savePoint", "rescueDog", "gary", "vendingMachine", "slotMachine",
    "terminal", "noveltyProp", "easterEgg", "payphone", "prismPad", "upgradePedestal",
    "crackedVault", "circuitVault", "circuitRelay", "upgradeGate", "serviceLift",
    "miloCamp", "miloWalkman", "lobbyNote", "paIntercom", "megCamp", "steamValve",
    "teslaCoil", "copier", "hotelBell", "sweepsTerminal", "fakeExitTv", "cursedShrine",
  ];
  const MIN_PROP_DIST = 58;
  for (const r of rooms.values()) {
    if (r.specialRoom || r.mode !== "topdown") continue;
    const placed = [];
    for (const key of INTERACTABLE_KEYS) {
      const pr = r[key];
      if (!pr || typeof pr.x !== "number" || typeof pr.y !== "number") continue;
      const tooClose = () => placed.some((o) => Math.hypot(pr.x - o.x, pr.y - o.y) < MIN_PROP_DIST);
      if (tooClose()) {
        let bestTile = null;
        let bestMinD = -1;
        for (let tr = 1; tr < ROOM_ROWS - 1; tr++) {
          for (let tc = 1; tc < ROOM_COLS - 1; tc++) {
            if (r.grid[tr][tc] !== TILE.FLOOR) continue;
            if ((tr === 1 || tr === ROOM_ROWS - 2) && Math.abs(tc - 6) <= 1) continue;
            if ((tc === 1 || tc === ROOM_COLS - 2) && Math.abs(tr - 4) <= 1) continue;
            const cx = tc * TILE_SIZE + TILE_SIZE / 2;
            const cy = tr * TILE_SIZE + TILE_SIZE / 2;
            const minD = placed.reduce((acc, o) => Math.min(acc, Math.hypot(cx - o.x, cy - o.y)), 999);
            if (minD > bestMinD) {
              bestMinD = minD;
              bestTile = { x: cx, y: cy, tr, tc };
            }
          }
        }
        if (bestTile && bestMinD >= 42) {
          pr.x = bestTile.x;
          pr.y = bestTile.y;
          r.grid[bestTile.tr][bestTile.tc] = TILE.FLOOR;
        }
      }
      placed.push({ x: pr.x, y: pr.y });
    }
  }

  const makeApex = (kind, spawnRoom, delay = 5.5) => {
    const meta = BIG_BAD_META[kind] || BIG_BAD_META.bacteria;
    return {
      ...meta,
      roomKey: keyOf(spawnRoom.gx, spawnRoom.gy),
      x: (ROOM_COLS * TILE_SIZE) / 2,
      y: (ROOM_ROWS * TILE_SIZE) / 2,
      vx: 0,
      vy: 0,
      roamTimer: delay,
      stunTimer: 0,
      hitFlash: 0,
      phase: Math.random() * Math.PI * 2,
      announcedInRoom: false,
      lureCd: 5.0,
    };
  };

  const stalkerCandidates = sorted.filter((r) => r.role !== "start" && r.role !== "exit" && r.mode !== "sidescroll" && !r.specialRoom);
  const stalkerSpawn =
    stalkerCandidates.find((r) => r.dist >= 2) ||
    stalkerCandidates[0] ||
    sorted.find((r) => r.role !== "start" && r.mode !== "sidescroll") ||
    sorted[0];

  const initRoam = levelConfig.num === 0 ? 11.0 : levelConfig.num === 1 ? 8.0 : 5.5;
  const apexes = [makeApex(levelConfig.bigBad || "bacteria", stalkerSpawn, initRoam)];
  const secondKind = levelConfig.secondBigBad || (muts.double_stalkers ? (levelConfig.bigBad === "mimic" ? "voidwarden" : "mimic") : null);
  if (secondKind && stalkerCandidates.length >= 2) {
    const secondRoom = stalkerCandidates.find((r) => r !== stalkerSpawn && r.dist >= 2) || stalkerCandidates[stalkerCandidates.length - 1];
    if (secondRoom && secondRoom !== stalkerSpawn) {
      apexes.push(makeApex(secondKind, secondRoom, muts.double_stalkers ? 6.0 : 8.2));
    }
  }
  const apex = apexes[0];

  const anomaly = pickFloorAnomaly(levelConfig.num, rng);

  const dungeonObj = {
    seed,
    floorNum: levelConfig.num,
    levelConfig,
    anomaly,
    circuitPuzzle,
    rooms,
    apex,
    apexes,
    totalTapes: tapeRooms.length,
    startKey: keyOf(0, 0),
  };
  populateCustomLevelRooms(dungeonObj, levelConfig, rng);
  return dungeonObj;
}

function buildRoomInterior(room, rng, levelConfig) {
  const grid = Array.from({ length: ROOM_ROWS }, () => Array(ROOM_COLS).fill(TILE.FLOOR));
  const midC = Math.floor(ROOM_COLS / 2); // 6
  const midR = Math.floor(ROOM_ROWS / 2); // 4
  const theme = room.theme;
  const arch = levelConfig.layoutArchetype || theme;

  // 1. Level-Specific Architectural Layout (unique room geometry across Levels 00..19!)
  if (arch === "matrix_chamber") {
    // Level 12: Matrix — stark symmetrical white test chamber with minimalist central plinths & glitch edges
    grid[2][2] = TILE.GLITCH_WALL; grid[2][10] = TILE.GLITCH_WALL;
    grid[6][2] = TILE.GLITCH_WALL; grid[6][10] = TILE.GLITCH_WALL;
    if (rng() < 0.6) { grid[midR][3] = TILE.PILLAR; grid[midR][9] = TILE.PILLAR; }
  } else if (arch === "warehouse_bays") {
    // Level 01: Habitable Zone — wide concrete loading bays & stacked pallet aisles
    for (const c of [3, 9]) {
      grid[1][c] = TILE.PILLAR; grid[2][c] = TILE.PILLAR;
      grid[6][c] = TILE.PILLAR; grid[7][c] = TILE.PILLAR;
    }
    if (rng() < 0.45) { grid[3][5] = TILE.WATER; grid[3][7] = TILE.WATER; }
  } else if (arch === "generator_hall") {
    // Level 03: Electrical Station — twin high-voltage transformer banks & conduit trenches
    for (let r = 2; r <= 6; r += 2) {
      grid[r][3] = TILE.PIPE; grid[r][9] = TILE.PIPE;
    }
    grid[2][midC] = TILE.GLITCH_WALL; grid[6][midC] = TILE.GLITCH_WALL;
  } else if (arch === "cubicle_grid") {
    // Level 04: Abandoned Office — tidy rows of office cubicle walls & rainy window puddles
    for (const [r, c] of [[2, 2], [2, 4], [2, 8], [2, 10], [6, 2], [6, 4], [6, 8], [6, 10]]) {
      grid[r][c] = TILE.PILLAR;
    }
    if (rng() < 0.5) { grid[1][5] = TILE.WATER; grid[1][7] = TILE.WATER; }
  } else if (arch === "apartment_corridor") {
    // Level 13: Infinite Apartments — long parallel interior walls with doorways punched through
    for (let c = 2; c <= 10; c++) {
      if (c !== 4 && c !== midC && c !== 8) {
        grid[2][c] = TILE.PILLAR;
        grid[6][c] = TILE.PILLAR;
      }
    }
  } else if (arch === "scifi_corridor") {
    // Level 15: Futuristic Halls — angular starship bulkhead ribs & plasma conduit bays
    grid[1][3] = TILE.PIPE; grid[1][9] = TILE.PIPE;
    grid[7][3] = TILE.PIPE; grid[7][9] = TILE.PIPE;
    grid[3][2] = TILE.GLITCH_WALL; grid[5][2] = TILE.GLITCH_WALL;
    grid[3][10] = TILE.GLITCH_WALL; grid[5][10] = TILE.GLITCH_WALL;
  } else if (arch === "chasm_bridges" || arch === "cavern_tunnels") {
    // Level 08 & 16: Cavern Tunnels / Altered Topography — narrow rock bridges over deep chasms!
    for (const [r, c] of [[1, 1], [1, 2], [1, 10], [1, 11], [7, 1], [7, 2], [7, 10], [7, 11]]) {
      grid[r][c] = arch === "chasm_bridges" ? TILE.PIT : TILE.PILLAR;
    }
    if (rng() < 0.65) {
      grid[3][3] = TILE.CRACKED; grid[3][9] = TILE.CRACKED;
      grid[5][3] = TILE.CRACKED; grid[5][9] = TILE.CRACKED;
    }
  } else if (arch === "carrier_deck") {
    // Level 17: The Carrier — flooded steel hangar strips flanked by heavy industrial pipes
    for (let r = 1; r <= 7; r++) {
      if (r !== midR) { grid[r][1] = TILE.WATER; grid[r][11] = TILE.WATER; }
    }
    grid[2][4] = TILE.PIPE; grid[2][8] = TILE.PIPE;
    grid[6][4] = TILE.PIPE; grid[6][8] = TILE.PIPE;
  } else if (arch === "attic_rafters") {
    // Level 19: Attic Floorboards — creaky timber rafters with brittle cracked boards between joists!
    for (let c = 2; c <= 10; c += 2) {
      grid[2][c] = TILE.CRACKED;
      grid[6][c] = TILE.CRACKED;
    }
    grid[3][2] = TILE.PILLAR; grid[3][10] = TILE.PILLAR;
    grid[5][2] = TILE.PILLAR; grid[5][10] = TILE.PILLAR;
  } else if (theme === THEME_FAMILIES.POOLROOMS) {
    const v = Math.floor(rng() * 3);
    if (room.role === "start" || v === 0) {
      for (let r = 2; r <= 6; r++) {
        for (let c = 3; c <= 9; c++) {
          if (Math.abs(c - midC) <= 2 && Math.abs(r - midR) <= 1) continue;
          grid[r][c] = TILE.WATER;
        }
      }
      grid[1][2] = TILE.PILLAR;
      grid[1][10] = TILE.PILLAR;
      grid[7][2] = TILE.PIPE;
      grid[7][10] = TILE.PIPE;
    } else if (v === 1) {
      for (let r = 1; r <= 7; r++) {
        grid[r][2] = TILE.WATER;
        grid[r][3] = TILE.WATER;
        grid[r][9] = TILE.WATER;
        grid[r][10] = TILE.WATER;
      }
      grid[2][5] = TILE.PILLAR;
      grid[2][7] = TILE.PILLAR;
      grid[6][5] = TILE.PILLAR;
      grid[6][7] = TILE.PILLAR;
    } else {
      for (let r = 2; r <= 6; r++) {
        for (let c = 2; c <= 10; c++) {
          if (rng() < 0.42) grid[r][c] = TILE.WATER;
        }
      }
      grid[1][1] = TILE.DEEP_VOID;
      grid[1][11] = TILE.DEEP_VOID;
      grid[7][1] = TILE.PIPE;
      grid[7][11] = TILE.PIPE;
    }
  } else if (theme === THEME_FAMILIES.COURTYARD) {
    grid[1][1] = TILE.PALM;
    grid[1][11] = TILE.PALM;
    grid[7][1] = TILE.PALM;
    grid[7][11] = TILE.PALM;
    if (rng() < 0.55) {
      grid[3][4] = TILE.PILLAR;
      grid[3][8] = TILE.PILLAR;
      grid[5][4] = TILE.PILLAR;
      grid[5][8] = TILE.PILLAR;
    } else {
      for (let c = 4; c <= 8; c++) {
        grid[2][c] = TILE.WATER;
        grid[6][c] = TILE.WATER;
      }
    }
  } else if (theme === THEME_FAMILIES.MOONLIT) {
    for (let r = 0; r < ROOM_ROWS; r++) {
      for (let c = 0; c < ROOM_COLS; c++) grid[r][c] = TILE.WATER;
    }
    for (let c = 0; c < ROOM_COLS; c++) grid[midR][c] = TILE.FLOOR;
    for (let r = 0; r < ROOM_ROWS; r++) grid[r][midC] = TILE.FLOOR;
    for (let r = midR - 1; r <= midR + 1; r++) {
      for (let c = midC - 1; c <= midC + 1; c++) grid[r][c] = TILE.FLOOR;
    }
    grid[1][2] = TILE.CORAL;
    grid[2][10] = TILE.CORAL;
    grid[6][2] = TILE.CORAL;
    grid[7][10] = TILE.CORAL;
  } else if (theme === THEME_FAMILIES.PIPES) {
    for (let r = 1; r <= 7; r += 3) {
      grid[r][2] = TILE.PIPE;
      grid[r][10] = TILE.PIPE;
    }
    if (rng() < 0.5) {
      for (let r = 2; r <= 6; r++) {
        grid[r][4] = TILE.WATER;
        grid[r][8] = TILE.WATER;
      }
    }
  } else if (theme === THEME_FAMILIES.LOBBY || theme === THEME_FAMILIES.OFFICE) {
    // Procedural Backrooms Level 0 Lobby maze partitions (unique layout every room!)
    const layoutStyle = Math.floor(rng() * 4);
    if (layoutStyle === 0) {
      // Classic staggered yellow office divider walls
      for (let r = 2; r <= 6; r++) {
        if (r !== midR) grid[r][3] = TILE.PILLAR;
        if (r !== midR - 1 && r !== midR + 1) grid[r][9] = TILE.PILLAR;
      }
    } else if (layoutStyle === 1) {
      // Symmetrical four-corner cubicle alcoves
      for (const [pr, pc] of [[2, 2], [2, 3], [2, 9], [2, 10], [6, 2], [6, 3], [6, 9], [6, 10]]) {
        grid[pr][pc] = TILE.PILLAR;
      }
    } else if (layoutStyle === 2) {
      // Winding diagonal maze pillars + damp carpet puddle
      for (let i = 1; i <= 5; i++) {
        grid[1 + i][2 + i] = TILE.PILLAR;
        if (i < 4) grid[7 - i][8 + (i % 3)] = TILE.PILLAR;
      }
      grid[3][9] = TILE.WATER;
      grid[4][9] = TILE.WATER;
    } else {
      // Central broken partition + static glitch dividers
      grid[2][4] = TILE.PILLAR;
      grid[2][8] = TILE.PILLAR;
      grid[6][4] = TILE.PILLAR;
      grid[6][8] = TILE.PILLAR;
      if (room.role !== "start") {
        grid[3][midC] = TILE.GLITCH_WALL;
        grid[5][midC] = TILE.GLITCH_WALL;
      }
    }
  } else if (theme === THEME_FAMILIES.HOTEL || theme === THEME_FAMILIES.ARCADE || theme === THEME_FAMILIES.PLAYPLACE) {
    const v = Math.floor(rng() * 3);
    if (v === 0) {
      grid[1][2] = TILE.PILLAR;
      grid[1][10] = TILE.PILLAR;
      grid[7][2] = TILE.PILLAR;
      grid[7][10] = TILE.PILLAR;
      grid[midR][2] = TILE.PILLAR;
      grid[midR][10] = TILE.PILLAR;
    } else if (v === 1) {
      // Ornate colonnade aisle down center
      for (const c of [3, 9]) {
        grid[2][c] = TILE.PILLAR;
        grid[6][c] = TILE.PILLAR;
      }
      if (theme === THEME_FAMILIES.PLAYPLACE) {
        grid[3][5] = TILE.GLITCH_WALL;
        grid[5][7] = TILE.GLITCH_WALL;
      }
    } else {
      grid[2][2] = TILE.PILLAR;
      grid[2][10] = TILE.PILLAR;
      grid[6][2] = TILE.PILLAR;
      grid[6][10] = TILE.PILLAR;
      if (theme === THEME_FAMILIES.ARCADE) {
        grid[2][midC] = TILE.GLITCH_WALL;
        grid[6][midC] = TILE.GLITCH_WALL;
      }
    }
  } else if (theme === THEME_FAMILIES.MEADOW) {
    // Level 10: Bumper Crop — winding dirt paths, barn pillars, and sparkling irrigation ponds!
    grid[1][1] = TILE.PALM;
    grid[1][11] = TILE.PALM;
    grid[7][1] = TILE.PALM;
    grid[7][11] = TILE.PALM;
    if (rng() < 0.6) {
      for (let r = 2; r <= 3; r++) {
        for (let c = 2; c <= 4; c++) grid[r][c] = TILE.WATER;
      }
      grid[6][9] = TILE.PILLAR;
      grid[6][10] = TILE.PILLAR;
    } else {
      grid[2][3] = TILE.PILLAR;
      grid[2][9] = TILE.PILLAR;
      grid[6][3] = TILE.PILLAR;
      grid[6][9] = TILE.PILLAR;
    }
  } else if (theme === THEME_FAMILIES.SUBURBS) {
    grid[1][1] = TILE.PALM;
    grid[1][11] = TILE.PALM;
    grid[7][1] = TILE.PALM;
    grid[7][11] = TILE.PALM;
    for (let c = 3; c <= 9; c++) {
      if (c !== midC) {
        grid[2][c] = TILE.WATER; // rain puddles!
        grid[6][c] = TILE.WATER;
      }
    }
  } else if (theme === THEME_FAMILIES.LIGHTS_OUT || theme === THEME_FAMILIES.GLITCH_VOID) {
    grid[2][4] = TILE.GLITCH_WALL;
    grid[2][8] = TILE.GLITCH_WALL;
    grid[6][4] = TILE.GLITCH_WALL;
    grid[6][8] = TILE.GLITCH_WALL;
  }

  // 2. Inject Room-Specific Hazards: FLOODED CROSSINGS, PITFALLS & CRACKED COLLAPSING FLOOR!
  if (room.hazardTag === ROOM_HAZARDS.FLOODED) {
    // Wide flooded trench across the middle of the room so you MUST wade (slowed!) or Phase Dash!
    for (let r = 1; r <= ROOM_ROWS - 2; r++) {
      for (let c = 4; c <= 8; c++) {
        grid[r][c] = TILE.WATER;
      }
    }
    // Small dry stepping stone in center
    grid[midR][midC] = TILE.FLOOR;
  }

  const hasPitfalls =
    room.hazardTag === ROOM_HAZARDS.PITFALLS ||
    room.hazardTag === ROOM_HAZARDS.MIXED ||
    (room.role === "exit" && levelConfig.num >= 4);

  if (hasPitfalls) {
    const pattern = Math.floor(rng() * 3);
    if (pattern === 0) {
      // Open void pitfall moat with cracked tile bridges!
      for (let r = 2; r <= 6; r++) {
        for (let c = 3; c <= 9; c++) {
          const onRing = r === 2 || r === 6 || c === 3 || c === 9;
          if (!onRing) continue;
          const isBridge = r === midR || c === midC;
          grid[r][c] = isBridge ? TILE.CRACKED : TILE.PITFALL;
        }
      }
    } else if (pattern === 1) {
      // Checkerboard cracked floor & open abyssal drop pockets
      for (let r = 1; r <= 7; r++) {
        for (let c = 2; c <= 10; c++) {
          if (Math.abs(c - midC) <= 1 && Math.abs(r - midR) <= 1) continue;
          if ((r + c) % 3 === 0 && rng() < 0.55) {
            grid[r][c] = rng() < 0.45 ? TILE.PITFALL : TILE.CRACKED;
          }
        }
      }
    } else {
      // Twin chasms with collapsing stepping stones across the middle
      for (let r = 1; r <= 7; r++) {
        grid[r][4] = r === midR ? TILE.CRACKED : TILE.PITFALL;
        grid[r][8] = r === midR ? TILE.CRACKED : TILE.PITFALL;
      }
      grid[midR][3] = TILE.CRACKED;
      grid[midR][9] = TILE.CRACKED;
    }
  }

  // Always guarantee safe non-pitfall landing zones at doorways & room center
  const makeSafe = (r, c) => {
    if (r >= 0 && r < ROOM_ROWS && c >= 0 && c < ROOM_COLS) {
      if (grid[r][c] !== TILE.WATER) grid[r][c] = TILE.FLOOR;
    }
  };
  makeSafe(midR, midC);
  makeSafe(midR, midC - 1);
  makeSafe(midR, midC + 1);
  makeSafe(midR - 1, midC);
  makeSafe(midR + 1, midC);

  if (room.doors.N) { makeSafe(0, midC); makeSafe(1, midC); makeSafe(1, midC - 1); makeSafe(1, midC + 1); }
  if (room.doors.S) { makeSafe(ROOM_ROWS - 1, midC); makeSafe(ROOM_ROWS - 2, midC); makeSafe(ROOM_ROWS - 2, midC - 1); makeSafe(ROOM_ROWS - 2, midC + 1); }
  if (room.doors.W) { makeSafe(midR, 0); makeSafe(midR, 1); makeSafe(midR - 1, 1); makeSafe(midR + 1, 1); }
  if (room.doors.E) { makeSafe(midR, ROOM_COLS - 1); makeSafe(midR, ROOM_COLS - 2); makeSafe(midR - 1, ROOM_COLS - 2); makeSafe(midR + 1, ROOM_COLS - 2); }

  room.grid = grid;
  room.cracks = new Map(); // "r,c" -> collapse countdown (0.55s -> PITFALL!)
  room.furniture = [];
  room.pickups = [];
  room.terminal = null;
  room.camPad = null;
  room.prismPad = null; // Interactive Perspective Warp Pad (Isometric Tilt / Mini-World / Giant-World!)
  room.easterEgg = null;
  room.exitPortal = null;
  room.enemies = [];
  room.projectiles = [];
  room.ripples = [];
  room.toys = [];
  room.bouncePads = [];
  room.confetti = [];
  room.vendingMachine = null;
  room.slotMachine = null;
  room.staticImp = null;
  room.payphone = null;
  room.ghostSwitch = null;
  room.phantomMural = null;
  room.floorCache = null; // Pre-baked 10x high-detail room art canvas!
  room.decor = buildRoomDecor(room, rng, levelConfig);
  room.steamVents =
    theme === THEME_FAMILIES.PIPES || levelConfig.rule?.id === "steam"
      ? [
          { x: 48, y: 14, phase: rng() * 6 },
          { x: ROOM_COLS * TILE_SIZE - 48, y: 14, phase: rng() * 6 + 2.5 },
        ]
      : [];

  const tileCenter = (c, r) => ({
    x: c * TILE_SIZE + TILE_SIZE * 0.5,
    y: r * TILE_SIZE + TILE_SIZE * 0.5,
  });

  // Perspective-Play Anomaly Pad! Lets players tilt rooms into 3D Isometric Diorama or Scale-Shift!
  if (
    room.hazardTag === ROOM_HAZARDS.PERSP ||
    (levelConfig.rule?.id === "scale" && room.role !== "start" && room.role !== "exit" && rng() < 0.45) ||
    (levelConfig.rule?.id === "collapse" && room.role !== "start" && rng() < 0.4)
  ) {
    const pTypes = ["iso", "tiny", "giant"];
    const pType = levelConfig.rule?.id === "scale"
      ? (rng() < 0.55 ? "tiny" : "giant")
      : pTypes[Math.floor(rng() * pTypes.length)];
    const pc = tileCenter(midC, Math.max(2, midR - 1));
    grid[Math.max(2, midR - 1)][midC] = TILE.FLOOR;
    room.prismPad = {
      x: pc.x,
      y: pc.y,
      kind: pType, // "iso" (3D Isometric Tilt!) | "tiny" (Dollhouse Mini!) | "giant" (Macro Giant!)
      active: false,
    };
  }

  // 3. Spawn Shifting / Living Furniture in SHIFTING or MIXED rooms!
  const hasShifting =
    room.hazardTag === ROOM_HAZARDS.SHIFTING ||
    room.hazardTag === ROOM_HAZARDS.MIXED ||
    (room.role === "tape" && rng() < 0.55);

  if (hasShifting) {
    const fCount = room.hazardTag === ROOM_HAZARDS.SHIFTING ? 4 + Math.floor(rng() * 3) : 2 + Math.floor(rng() * 2);
    const themeFurnPool =
      levelConfig.theme === THEME_FAMILIES.LOBBY ? ["desk", "printer", "cabinet"] :
      levelConfig.theme === THEME_FAMILIES.OFFICE ? ["train_bench", "crate"] :
      (levelConfig.theme === THEME_FAMILIES.POOLROOMS || levelConfig.theme === THEME_FAMILIES.COURTYARD) ? ["pool_tube", "pool_lounger"] :
      [levelConfig.palette.furnitureStyle || "train_bench"];
    const fStyle = themeFurnPool[Math.floor(rng() * themeFurnPool.length)];
    let placed = 0;
    for (let tries = 0; tries < 50 && placed < fCount; tries++) {
      const c = 2 + Math.floor(rng() * (ROOM_COLS - 4));
      const r = 1 + Math.floor(rng() * (ROOM_ROWS - 2));
      if (Math.abs(c - midC) <= 1 && Math.abs(r - midR) <= 1) continue;
      if (grid[r][c] !== TILE.FLOOR) continue;
      const pos = tileCenter(c, r);
      const axis = rng() < 0.5 ? "x" : "y";
      room.furniture.push({
        style: fStyle,
        x: pos.x,
        y: pos.y,
        vx: 0,
        vy: 0,
        spin: 0,
        bowling: false,
        targetX: pos.x,
        targetY: pos.y,
        axis,
        dir: rng() < 0.5 ? 1 : -1,
        shiftTimer: 0.9 + rng() * 1.4,
        moving: false,
        stunTimer: 0,
      });
      placed++;
    }
  } else if (room.role !== "exit") {
    // Spawn 1–2 playful pushable bowling props (rolling chairs / CRT carts) in regular rooms too!
    const themeFurnPool2 =
      levelConfig.theme === THEME_FAMILIES.LOBBY ? ["desk", "printer", "cabinet"] :
      levelConfig.theme === THEME_FAMILIES.OFFICE ? ["train_bench", "crate"] :
      (levelConfig.theme === THEME_FAMILIES.POOLROOMS || levelConfig.theme === THEME_FAMILIES.COURTYARD) ? ["pool_tube", "pool_lounger"] :
      [levelConfig.palette.furnitureStyle || "desk"];
    const fStyle = themeFurnPool2[Math.floor(rng() * themeFurnPool2.length)];
    const propCount = room.role === "start" ? 1 : 1 + (rng() < 0.45 ? 1 : 0);
    for (let pIdx = 0; pIdx < propCount; pIdx++) {
      const c = pIdx === 0 ? 3 : ROOM_COLS - 4;
      const r = pIdx === 0 ? 2 : ROOM_ROWS - 3;
      if (grid[r][c] === TILE.FLOOR) {
        const pos = tileCenter(c, r);
        room.furniture.push({
          style: fStyle,
          x: pos.x,
          y: pos.y,
          vx: 0,
          vy: 0,
          spin: 0,
          bowling: false,
          stationary: true,
          targetX: pos.x,
          targetY: pos.y,
          axis: "x",
          dir: 1,
          shiftTimer: 999,
          moving: false,
          stunTimer: 0,
        });
      }
    }
  }

  // 4. Terminals, Tapes, Almond Water, Batteries, Exit Portal
  const findOpenSpot = () => {
    for (let tries = 0; tries < 35; tries++) {
      const c = 1 + Math.floor(rng() * (ROOM_COLS - 2));
      const r = 1 + Math.floor(rng() * (ROOM_ROWS - 2));
      if (Math.abs(c - midC) <= 1 && Math.abs(r - midR) <= 1) continue;
      if (grid[r][c] <= TILE.WATER) return tileCenter(c, r);
    }
    return tileCenter(2, 2);
  };

  if (room.role === "start") {
    const tPos = tileCenter(midC, 1);
    room.terminal = {
      x: tPos.x,
      y: tPos.y + 4,
      text: levelConfig.whisper,
      read: false,
    };
    // Always supply a starter Almond Water & Battery Pack right in the entry lobby!
    const aw = tileCenter(2, midR);
    const bat = tileCenter(ROOM_COLS - 3, midR);
    grid[midR][2] = TILE.FLOOR;
    grid[midR][ROOM_COLS - 3] = TILE.FLOOR;
    room.pickups.push({ type: "almond", x: aw.x, y: aw.y, collected: false });
    room.pickups.push({ type: "battery", x: bat.x, y: bat.y, collected: false });
    // Starter Brass Arcade Tokens so players immediately hear the rising chimes & can try Almond-Matic!
    const tk1 = tileCenter(4, 2);
    const tk2 = tileCenter(ROOM_COLS - 5, ROOM_ROWS - 3);
    room.pickups.push({ type: "token", x: tk1.x, y: tk1.y, collected: false });
    room.pickups.push({ type: "token", x: tk2.x, y: tk2.y, collected: false });
  } else if (room.role === "tape") {
    const p = tileCenter(midC, midR);
    room.pickups.push({
      type: "tape",
      x: p.x,
      y: p.y,
      collected: false,
      label: `TAPE // ${levelConfig.code}-${room.id}`,
    });
  } else if (room.role === "exit") {
    const p = tileCenter(midC, midR);
    // Exit CRT TV + VCR Deck where you plug in all 3 VHS Tapes!
    room.exitPortal = {
      x: p.x,
      y: p.y - 4,
      insertedTapes: 0,
      ritualActive: false,
      ritualTimer: 0,
      glowPower: 0,
    };
  } else if (rng() < 0.42) {
    const tPos = tileCenter(midC, 2);
    if (grid[2][midC] <= TILE.WATER) {
      room.terminal = {
        x: tPos.x,
        y: tPos.y,
        text: getTerminalStory(levelConfig.num, Math.abs(room.gx * 5 + room.gy * 3)),
        read: false,
      };
    }
  }

  // Balanced survival resource drops (scarce enough that Almond Water & Batteries genuinely matter!)
  if (room.role !== "start") {
    const supplyBoost = levelConfig.rule?.id === "supply" ? 0.16 : 0;
    if (rng() < 0.34 + supplyBoost) {
      const pos = findOpenSpot();
      room.pickups.push({ type: "almond", x: pos.x, y: pos.y, collected: false });
    }
    if (room.isDark || rng() < 0.34 + supplyBoost) {
      const pos = findOpenSpot();
      room.pickups.push({ type: "battery", x: pos.x, y: pos.y, collected: false });
    }
    // Mysterious Dog Treats (spawn subtly from Level 00 onward — no spoilers!)
    const treatChance = levelConfig.num === 3 ? 0.62 : levelConfig.num >= 2 ? 0.42 : 0.24;
    if (rng() < treatChance) {
      const pos = findOpenSpot();
      room.pickups.push({ type: "treat", x: pos.x, y: pos.y, collected: false });
    }
    // Shiny Brass Arcade Tokens (spend at Almond-Matic Vending Machines!)
    const tokenCount = rng() < 0.65 ? (rng() < 0.35 ? 2 : 1) : 0;
    for (let ti = 0; ti < tokenCount; ti++) {
      const pos = findOpenSpot();
      room.pickups.push({ type: "token", x: pos.x, y: pos.y, collected: false });
    }
  }

  // 5. Spawn Diverse Monsters (Smudge, Phantom, Skitter, Watcher!)
  const wantsMonsters =
    room.role !== "start" &&
    (room.hazardTag === ROOM_HAZARDS.MONSTERS ||
      room.hazardTag === ROOM_HAZARDS.MIXED ||
      room.role === "exit" ||
      room.role === "tape" ||
      rng() < 0.35);

  if (wantsMonsters) {
    const baseCount =
      levelConfig.num === 0 ? 1 :
      room.hazardTag === ROOM_HAZARDS.MONSTERS ? 2 + Math.floor(rng() * 2) :
      room.role === "exit" ? 2 + Math.min(2, Math.floor(levelConfig.num / 25)) :
      1 + Math.floor(rng() * 2);
    const count = levelConfig.num === 0 ? Math.min(2, baseCount) : Math.min(5, baseCount + Math.floor(levelConfig.num / 35));

    // Use each level's canonical Backrooms Wiki entity roster (8 distinct entities across LV00..LV19!)
    const pool =
      (levelConfig.entities && levelConfig.entities.length > 0)
        ? levelConfig.entities
        : theme === THEME_FAMILIES.MOONLIT || theme === THEME_FAMILIES.LIGHTS_OUT
        ? ["smiler", "wretch", "hound"]
        : ["smudge", "skitter", "phantom", "duller", "faceling"];

    let placed = 0;
    for (let tries = 0; tries < 60 && placed < count; tries++) {
      const c = 2 + Math.floor(rng() * (ROOM_COLS - 4));
      const r = 1 + Math.floor(rng() * (ROOM_ROWS - 2));
      if (Math.abs(c - midC) <= 1 && Math.abs(r - midR) <= 1) continue;
      if (grid[r][c] > TILE.WATER) continue;
      const pos = tileCenter(c, r);
      const type = pool[(placed + Math.floor(rng() * pool.length)) % pool.length];
      // Escalating roguelike threat: monsters stay genuinely scary from LV00 onward & toughen on LV04+ and LV08+!
      const depthHp = levelConfig.num >= 8 ? 2 : levelConfig.num >= 4 ? 1 : 0;
      const hp = ((type === "smudge" || type === "watcher" || type === "smiler" || type === "wretch") ? 3 : 2) + depthHp;
      room.enemies.push({
        type,
        x: pos.x,
        y: pos.y,
        vx: 0,
        vy: 0,
        hp,
        maxHp: hp,
        awake: type !== "smudge" && type !== "faceling",
        stunTimer: 0,
        hitFlash: 0,
        actionCd: 1.0 + rng() * 1.2,
        dashTimer: 0,
        phase: rng() * Math.PI * 2,
      });
      placed++;
    }
  }
}

// Purposeful Multi-Biome 2D Side-Scroller Platformer Builder!
// 6 distinct visual styles + 4 varied platform/ladder layouts so NO two adjacent levels share the same shaft!
// Every ladder leads directly to either a real exit hatch OR a rewarding upper loft/vault.
function buildSideScrollSiloRoom(room, rng, levelConfig) {
  const grid = Array.from({ length: ROOM_ROWS }, () => Array(ROOM_COLS).fill(TILE.FLOOR));
  room.grid = grid;
  room.cracks = new Map();
  room.furniture = [];
  room.pickups = [];
  room.terminal = null;
  room.camPad = null;
  room.exitPortal = null;
  room.enemies = [];
  room.projectiles = [];
  room.ripples = [];

  const W = ROOM_COLS * TILE_SIZE; // 312
  const H = ROOM_ROWS * TILE_SIZE; // 216
  const groundY = H - 22;          // 194

  room.siloStyle = levelConfig.siloStyle || "pipe_silo";
  const layoutList = ["twin_silo", "zigzag_racks", "grand_atrium", "split_towers"];
  // Pick level's signature layout (and vary if a level has multiple platformer rooms!)
  const roomSalt = Math.abs(room.gx * 3 + room.gy * 5);
  const baseIdx = Math.max(0, layoutList.indexOf(levelConfig.siloLayout || "twin_silo"));
  room.siloLayout = layoutList[(baseIdx + roomSalt) % layoutList.length];

  // Give each platformer style its own fitting hazard tag!
  const STYLE_TAGS = {
    pipe_silo: "STEAM SILO [2D CLIMB]",
    warehouse_racks: "STORAGE RACKS [2D CLIMB]",
    hotel_atrium: "ATRIUM BALCONIES [2D]",
    aquatic_tower: "DIVING TOWER [2D]",
    cavern_shaft: "MINE SHAFT [2D CLIMB]",
    whimsy_climb: levelConfig.num === 10 ? "BARN RAFTERS [2D]" :
      levelConfig.num === 18 ? "JUNGLE GYM [2D]" :
      levelConfig.num === 12 ? "MATRIX GRID [2D]" : "FIRE ESCAPE [2D]",
  };
  room.hazardTag = STYLE_TAGS[room.siloStyle] || "VERTICAL SHAFT [2D]";

  const enemyPool = (levelConfig.entities && levelConfig.entities.length) ? levelConfig.entities : ["skitter", "hound", "smudge"];
  const pickPatrolEnemy = (x, y, minX, maxX) => ({
    type: enemyPool[Math.floor(rng() * enemyPool.length)],
    x,
    y,
    vx: 36 + Math.min(20, levelConfig.num * 0.4),
    vy: 0,
    hp: 2,
    maxHp: 2,
    awake: true,
    stunTimer: 0,
    hitFlash: 0,
    actionCd: 1.0,
    dashTimer: 0,
    phase: rng() * Math.PI * 2,
    patrolMinX: minX,
    patrolMaxX: maxX,
  });

  if (room.siloLayout === "zigzag_racks") {
    // LAYOUT B: Zigzag Warehouse / Fire-Escape Switchback Racks!
    room.waterZone = room.siloStyle === "aquatic_tower"
      ? { x: 40, w: 232, y: groundY - 4, h: 26 }
      : { x: 140, w: 120, y: groundY - 4, h: 26 };
    room.platforms = [
      { x: 0, y: groundY, w: W, h: 22, solidFloor: true },
      { x: 14, y: 148, w: 158, h: 9 },                     // Lower-left wide shelf
      { x: 138, y: 106, w: 158, h: 9 },                    // Mid-right wide shelf
      { x: 18, y: 64, w: 154, h: 9 },                      // High-left walkway
      { x: 214, y: 36, w: 82, h: 9, springVault: true },   // High-right SPRING BOOTS Secret Loft!
    ];
    room.ladders = [
      { x: 46, yTop: 146, yBot: groundY, w: 18 },          // Bottom -> Lower-left
      { x: 150, yTop: 104, yBot: 150, w: 18 },             // Lower-left -> Mid-right
      { x: 148, yTop: 62, yBot: 108, w: 18 },              // Mid-right -> High-left
    ];
    if (room.doors.N) {
      room.ladders.push({ x: 147, yTop: 8, yBot: 66, w: 18 }); // High-left -> TOP HATCH!
    } else {
      room.pickups.push({ type: room.role === "tape" ? "tape" : "treat", x: 52, y: 50, collected: false, label: `TAPE // ${levelConfig.code}-${room.id}` });
    }
    if (room.role === "tape" && room.doors.N) {
      room.pickups.push({ type: "tape", x: 244, y: 92, collected: false, label: `TAPE // ${levelConfig.code}-${room.id}` });
    }
    room.pickups.push({ type: "almond", x: 92, y: 50, collected: false });
    room.pickups.push({ type: "battery", x: 238, y: 22, collected: false, springReward: true });
    room.pickups.push({ type: "treat", x: 270, y: 22, collected: false, springReward: true });
    room.enemies.push(pickPatrolEnemy(200, 98, 148, 286));
  } else if (room.siloLayout === "grand_atrium") {
    // LAYOUT C: Symmetrical Grand Atrium Balconies + Central Loft!
    room.waterZone = { x: 106, w: 100, y: groundY - 4, h: 26 };
    room.platforms = [
      { x: 0, y: groundY, w: W, h: 22, solidFloor: true },
      { x: 16, y: 140, w: 88, h: 9 },                      // West lower balcony
      { x: 208, y: 140, w: 88, h: 9 },                     // East lower balcony
      { x: 16, y: 88, w: 104, h: 9 },                      // West upper gallery
      { x: 192, y: 88, w: 104, h: 9 },                     // East upper gallery
      { x: 112, y: 62, w: 88, h: 9 },                      // Center chandelier bridge
      { x: 214, y: 34, w: 82, h: 9, springVault: true },   // High-right SPRING BOOTS Secret Loft!
    ];
    room.ladders = [
      { x: 48, yTop: 86, yBot: groundY, w: 18 },           // West main shaft
      { x: 246, yTop: 86, yBot: groundY, w: 18 },          // East main shaft
      { x: 112, yTop: 60, yBot: 90, w: 18 },               // West gallery -> Center bridge
    ];
    if (room.doors.N) {
      room.ladders.push({ x: 147, yTop: 8, yBot: 64, w: 18 }); // Center bridge -> TOP HATCH!
    } else {
      room.pickups.push({ type: room.role === "tape" ? "tape" : "treat", x: W / 2, y: 48, collected: false, label: `TAPE // ${levelConfig.code}-${room.id}` });
    }
    if (room.role === "tape" && room.doors.N) {
      room.pickups.push({ type: "tape", x: W / 2, y: 48, collected: false, label: `TAPE // ${levelConfig.code}-${room.id}` });
    }
    room.pickups.push({ type: "almond", x: 76, y: 74, collected: false });
    room.pickups.push({ type: "battery", x: 238, y: 20, collected: false, springReward: true });
    room.pickups.push({ type: "treat", x: 270, y: 20, collected: false, springReward: true });
    room.enemies.push(pickPatrolEnemy(236, 80, 200, 286));
  } else if (room.siloLayout === "split_towers") {
    // LAYOUT D: Twin Towers Over Deep Flooded Basin (high-altitude bridge crossing!)
    room.waterZone = { x: 56, w: 200, y: groundY - 4, h: 26 };
    room.platforms = [
      { x: 0, y: groundY, w: W, h: 22, solidFloor: true },
      { x: 12, y: 132, w: 86, h: 9 },                      // West tower mid
      { x: 214, y: 132, w: 86, h: 9 },                     // East tower mid
      { x: 64, y: 84, w: 184, h: 9 },                      // High skybridge spanning both towers!
      { x: 14, y: 46, w: 74, h: 9 },                       // West crow's nest
      { x: 216, y: 34, w: 82, h: 9, springVault: true },   // High-right SPRING BOOTS Secret Loft!
    ];
    room.ladders = [
      { x: 28, yTop: 130, yBot: groundY, w: 18 },          // Bottom -> West tower
      { x: 266, yTop: 130, yBot: groundY, w: 18 },         // Bottom -> East tower
      { x: 72, yTop: 82, yBot: 134, w: 18 },               // West tower -> Skybridge
      { x: 222, yTop: 82, yBot: 134, w: 18 },              // East tower -> Skybridge
      { x: 46, yTop: 44, yBot: 134, w: 18 },               // West tower -> Crow's nest
    ];
    if (room.doors.N) {
      room.ladders.push({ x: 147, yTop: 8, yBot: 86, w: 18 });
    } else {
      room.platforms.push({ x: 118, y: 46, w: 76, h: 9 });
      room.ladders.push({ x: 147, yTop: 44, yBot: 86, w: 18 });
      room.pickups.push({ type: room.role === "tape" ? "tape" : "treat", x: W / 2, y: 32, collected: false, label: `TAPE // ${levelConfig.code}-${room.id}` });
    }
    if (room.role === "tape" && room.doors.N) {
      room.pickups.push({ type: "tape", x: W / 2, y: 70, collected: false, label: `TAPE // ${levelConfig.code}-${room.id}` });
    }
    room.pickups.push({ type: "almond", x: 34, y: 32, collected: false });
    room.pickups.push({ type: "battery", x: 240, y: 20, collected: false, springReward: true });
    room.pickups.push({ type: "treat", x: 272, y: 20, collected: false, springReward: true });
    room.enemies.push(pickPatrolEnemy(W / 2, 76, 74, 238));
  } else {
    // LAYOUT A: Classic Twin-Side Silo Shaft
    room.waterZone = { x: 86, w: 140, y: groundY - 4, h: 26 };
    room.platforms = [
      { x: 0, y: groundY, w: W, h: 22, solidFloor: true },
      { x: 12, y: 142, w: 112, h: 9 },
      { x: 188, y: 142, w: 112, h: 9 },
      { x: 88, y: 94, w: 136, h: 9 },
      { x: 14, y: 50, w: 86, h: 9 },
      { x: 212, y: 34, w: 84, h: 9, springVault: true },
    ];
    room.ladders = [
      { x: 56, yTop: 140, yBot: groundY, w: 18 },
      { x: 240, yTop: 140, yBot: groundY, w: 18 },
      { x: 108, yTop: 92, yBot: 144, w: 18 },
      { x: 190, yTop: 92, yBot: 144, w: 18 },
      { x: 40, yTop: 48, yBot: 144, w: 18 },
    ];
    if (room.doors.N) {
      room.ladders.push({ x: 147, yTop: 8, yBot: 96, w: 18 });
    } else {
      room.platforms.push({ x: 114, y: 48, w: 84, h: 9 });
      room.ladders.push({ x: 147, yTop: 46, yBot: 96, w: 18 });
      room.pickups.push({
        type: room.role === "tape" ? "tape" : "treat",
        x: W / 2,
        y: 34,
        collected: false,
        label: `TAPE // ${levelConfig.code}-${room.id}`,
      });
    }
    if (room.role === "tape" && room.doors.N) {
      room.pickups.push({
        type: "tape",
        x: W / 2,
        y: 78,
        collected: false,
        label: `TAPE // ${levelConfig.code}-${room.id}`,
      });
    }
    room.pickups.push({ type: "almond", x: 54, y: 36, collected: false });
    room.pickups.push({ type: "battery", x: 238, y: 20, collected: false, springReward: true });
    room.pickups.push({ type: "treat", x: 270, y: 20, collected: false, springReward: true });
    room.enemies.push(pickPatrolEnemy(W / 2 + 24, 86, 96, 214));
  }
}

// Rich per-room decorative storytelling props (rugs, wall signs, floor clutter, chalk arrows, wheat tufts!)
function buildRoomDecor(room, rng, levelConfig) {
  const theme = room.theme;
  const W = ROOM_COLS * TILE_SIZE;
  const H = ROOM_ROWS * TILE_SIZE;

  const rugs = [];
  if (theme === THEME_FAMILIES.HOTEL) {
    rugs.push({ kind: "runner", x: W / 2 - 22, y: 12, w: 44, h: H - 24, color: "#9e1c34", trim: "#f0c864" });
  } else if (theme === THEME_FAMILIES.LOBBY || theme === THEME_FAMILIES.OFFICE) {
    rugs.push({ kind: "stain", x: 36 + rng() * 140, y: 34 + rng() * 100, w: 42 + rng() * 36, h: 24 + rng() * 24 });
  } else if (theme === THEME_FAMILIES.PLAYPLACE) {
    rugs.push({ kind: "star_mat", x: W / 2 - 46, y: H / 2 - 30, w: 92, h: 60 });
  } else if (theme === THEME_FAMILIES.ARCADE) {
    rugs.push({ kind: "neon_ring", x: W / 2, y: H / 2, r: 42 });
  } else if (theme === THEME_FAMILIES.SUBURBS) {
    rugs.push({ kind: "crosswalk", x: 12, y: H / 2 - 14, w: W - 24, h: 28 });
  }

  // Wall props along the top 2.5D wall (signs, frames, breaker boxes, neon tubes, exit markers!)
  const wallProps = [];
  const isRainFloor = levelConfig.num === 1 || theme === THEME_FAMILIES.OFFICE;
  const signPool =
    isRainFloor ? ["rain_window", "rain_window", "exit_sign", "bulletin"] :
    theme === THEME_FAMILIES.LOBBY ? ["exit_sign", "vent", "clock", "sticky_wall"] :
    theme === THEME_FAMILIES.HOTEL ? ["painting", "sconce", "room_num", "sconce"] :
    theme === THEME_FAMILIES.ARCADE ? ["neon_bar", "marquee", "neon_bar"] :
    theme === THEME_FAMILIES.PIPES ? ["gauge", "breaker", "warning_stripe"] :
    theme === THEME_FAMILIES.POOLROOMS ? ["tile_arch", "pool_clock", "tile_arch"] :
    theme === THEME_FAMILIES.MEADOW ? ["sun_window", "barn_lantern", "sun_window"] :
    theme === THEME_FAMILIES.PLAYPLACE ? ["abc_banner", "crayon_sun", "abc_banner"] :
    ["sconce", "vent", "sconce"];

  const slots = [44, 108, W - 108, W - 44];
  slots.forEach((sx, idx) => {
    if (Math.abs(sx - W / 2) < 34 && room.doors.N) return;
    if (isRainFloor && (idx === 0 || idx === 3)) {
      // Guarantee visible rain-streaked midnight windows on BOTH outer walls of every rain-floor room!
      wallProps.push({ kind: "rain_window", x: sx, num: 100 + levelConfig.num * 7 + idx * 3 });
    } else if (rng() < 0.78) {
      wallProps.push({
        kind: signPool[(idx + Math.floor(rng() * signPool.length)) % signPool.length],
        x: sx,
        num: 100 + levelConfig.num * 7 + idx * 3,
      });
    }
  });

  // Scattered tactile floor details (papers, chalk arrows, flowers, rivets, tiles, tokens!)
  const details = [];
  const detailCount = 7 + Math.floor(rng() * 7);
  for (let i = 0; i < detailCount; i++) {
    const dx = 18 + rng() * (W - 36);
    const dy = 18 + rng() * (H - 36);
    const col = Math.floor(dx / TILE_SIZE);
    const row = Math.floor(dy / TILE_SIZE);
    if (room.grid[row]?.[col] !== TILE.FLOOR) continue;
    details.push({
      x: dx,
      y: dy,
      seed: Math.floor(rng() * 1000),
      kind:
        theme === THEME_FAMILIES.MEADOW ? (rng() < 0.65 ? "wheat" : "flower") :
        theme === THEME_FAMILIES.LOBBY || theme === THEME_FAMILIES.OFFICE ? (rng() < 0.5 ? "paper" : "stain_dot") :
        theme === THEME_FAMILIES.PIPES ? (rng() < 0.5 ? "grate" : "cable") :
        theme === THEME_FAMILIES.ARCADE ? "confetti" :
        theme === THEME_FAMILIES.PLAYPLACE ? "crayon_scribble" :
        theme === THEME_FAMILIES.POOLROOMS ? "tile_glint" :
        theme === THEME_FAMILIES.HOTEL ? "petal_gold" :
        "pebble",
    });
  }

  return { rugs, wallProps, details, seed: Math.floor(rng() * 99999) };
}

// LEVEL 00 MANDATORY EASTER EGG ROOM: "BRIGHT OAKS BOULEVARD"
// A quiet suburban cul-de-sac filled with empty houses, riderless bicycles cruising in circles,
// a house fire at the far end, 7 Bible-holding kids running across the street to bump into you,
// and a herd of goats arriving 10 seconds later to haul all the kids away!
function buildBrightOaksRoom(room, rng, levelConfig = null) {
  const grid = Array.from({ length: ROOM_ROWS }, () => Array(ROOM_COLS).fill(TILE.FLOOR));
  room.grid = grid;
  room.cracks = new Map();
  room.furniture = [];
  room.pickups = [];
  room.terminal = null;
  room.camPad = null;
  room.exitPortal = null;
  room.enemies = [];
  room.projectiles = [];
  room.ripples = [];
  room.decor = { rugs: [], wallProps: [], details: [], seed: 1994 };

  const W = ROOM_COLS * TILE_SIZE; // 312
  const H = ROOM_ROWS * TILE_SIZE; // 216

  // 5 autonomous riderless bicycles orbiting the cul-de-sac!
  const bikes = [];
  const bikeCols = ["#ff4458", "#3ceeff", "#ffe248", "#74ff9e", "#ff74d4"];
  for (let i = 0; i < 5; i++) {
    bikes.push({
      angle: (i / 5) * Math.PI * 2,
      speed: (i % 2 === 0 ? 0.65 : -0.58) + (rng() - 0.5) * 0.14,
      rx: 46 + (i % 2) * 12,
      ry: 30 + (i % 3) * 6,
      color: bikeCols[i % bikeCols.length],
      spinBoost: 0,
    });
  }

  room.brightOaks = {
    floorNum: levelConfig ? levelConfig.num : 0,
    cx: 132,
    cy: 116,
    jukebox: { x: 132, y: 186, trackIdx: 0 },
    mailbox: { x: 132, y: 116, opened: false },
    hwySign: { x: W - 21, y: Math.round(H / 2), honked: false, headlightTimer: 0 },
    // Evolving Hub Trophies & Quick-Swap Wardrobe Mirror (unlocks permanently via bestFloor milestones!)
    mirror: { x: 90, y: 184 },
    doghouse: { x: 92, y: 40, used: false },
    surfRack: { x: 170, y: 184, used: false },
    trophyCase: { x: 132, y: 36, used: false },
    bikeRingAwarded: false,
    fire: { x: 186, y: 68, triggered: false }, // Right on the corner of the cul-de-sac, slightly left of the upper-right house!
    oppositeHouse: { x: 56, y: 162 },
    bikes,
    kids: [],
    goats: [],
    phase: "idle", // "idle" | "kids" | "herding" | "goats" | "done"
    timer: 0,
    neighbors: {
      fatGuy: {
        x: 42,
        y: 58,
        talkCount: 0,
        lanternTimer: 0,
        bubble: "",
        bubbleTimer: 0,
      },
      fireBoy: {
        x: 214,
        y: 62,
        bearX: 242,
        bearY: 74,
        bearFartCount: 0,
        bearFartTimer: 0,
        bearBubble: "",
        bearBubbleTimer: 0,
        talkCount: 0,
        duelTimer: 0,
        slamImpact: 0,
        bubble: "",
        bubbleTimer: 0,
      },
      streakGuy: {
        x: 42,
        y: 150,
        homeX: 42,
        homeY: 150,
        dogX: 78,
        dogY: 156,
        dogBubble: "",
        dogBubbleTimer: 0,
        talkCount: 0,
        insideTimer: 0,
        hasCereal: false,
        guitarTimer: 0,
        noteCd: 0,
        notes: [],
        bubble: "",
        bubbleTimer: 0,
      },
      blondGuy: {
        x: 204,
        y: 152,
        homeX: 204,
        homeY: 152,
        dogX: 228,
        dogY: 156,
        talkCount: 0,
        phase: "idle", // "idle" | "peeing" | "reveal" | "crying" | "running_in" | "inside"
        timer: 0,
        streamCd: 0,
        peeTargetX: 160,
        peeTargetY: 118,
        wetPants: false,
        bubble: "",
        bubbleTimer: 0,
      },
    },
  };
}

// SECRET ANIME / WAIFU / EVANGELION SHRINE ROOM connected directly off Bright Oaks Boulevard!
function buildAnimeShrineRoom(room, rng, levelConfig = null) {
  const grid = Array.from({ length: ROOM_ROWS }, () => Array(ROOM_COLS).fill(TILE.FLOOR));
  room.grid = grid;
  room.cracks = new Map();
  room.furniture = [];
  room.pickups = [
    { type: "token", x: 64, y: 150, collected: false },
    { type: "token", x: 248, y: 150, collected: false },
  ];
  room.terminal = null;
  room.camPad = null;
  room.exitPortal = null;
  room.enemies = [];
  room.projectiles = [];
  room.ripples = [];
  room.toys = [];
  room.bouncePads = [];
  room.confetti = [];
  room.vendingMachine = null;
  room.slotMachine = null;
  room.staticImp = null;
  room.payphone = null;
  room.ghostSwitch = null;
  room.phantomMural = null;
  room.decor = { rugs: [], wallProps: [], details: [], seed: 2015 };
  room.animeShrine = {
    floorNum: levelConfig ? levelConfig.num : 0,
    shrineX: Math.floor(ROOM_COLS / 2) * TILE_SIZE + TILE_SIZE / 2,
    shrineY: 102,
    inspected: false,
    coolers: { x: 254, y: 88, drank: false },
    katanaRack: { x: 30, y: 96, sharpened: false },
    gachapon: { x: 54, y: 170, freeUsed: false, spins: 0 },
    scrolls: [
      { id: 0, x: 58, y: 34, tag: "SENPAI ♥", inspected: false },
      { id: 1, x: 156, y: 34, tag: "EVA-00", inspected: false },
      { id: 2, x: 254, y: 34, tag: "BAKA!!", inspected: false },
    ],
    otakuSynced: false,
    petals: Array.from({ length: 18 }, (_, i) => ({
      x: (i * 43) % (ROOM_COLS * TILE_SIZE),
      y: (i * 29) % (ROOM_ROWS * TILE_SIZE),
      sp: 14 + (i % 4) * 6,
      phase: i * 1.1,
    })),
  };
}

// LEVEL 07 MANDATORY SET-PIECE ROOM: "NAVARRE BEACH, FL"
// Bright white sugar sand, wooden Navarre Beach fishing pier, crystal-clear Florida emerald water,
// and a concrete coastal bridge you must swim underneath to reach the Exit CRT TV room!
function buildNavarreBeachRoom(room, rng) {
  const grid = Array.from({ length: ROOM_ROWS }, () => Array(ROOM_COLS).fill(TILE.FLOOR));
  room.grid = grid;
  room.cracks = new Map();
  room.furniture = [];
  room.pickups = [];
  room.terminal = null;
  room.camPad = null;
  room.exitPortal = null;
  room.enemies = [];
  room.projectiles = [];
  room.ripples = [];
  room.decor = { rugs: [], wallProps: [], details: [], seed: 32566 };

  const W = ROOM_COLS * TILE_SIZE; // 312
  const H = ROOM_ROWS * TILE_SIZE; // 216
  const exitDir = room.exitDoorDir || "E";

  let waterRect;
  let bridgeRect;
  let pierRect;
  let verticalBridge = false;

  if (exitDir === "E" || exitDir === "W") {
    verticalBridge = true;
    if (exitDir === "E") {
      // Sand on West (cols 0..4), crystal-clear water on East (cols 5..12), vertical bridge at x=214..246
      for (let r = 0; r < ROOM_ROWS; r++) {
        for (let c = 5; c < ROOM_COLS; c++) grid[r][c] = TILE.WATER;
      }
      waterRect = { x: 5 * TILE_SIZE, y: 0, w: W - 5 * TILE_SIZE, h: H };
      bridgeRect = { x: 214, y: 0, w: 34, h: H };
      pierRect = { x: 96, y: 26, w: 72, h: 24 };
    } else {
      // Sand on East (cols 8..12), water on West (cols 0..7), vertical bridge at x=64..98
      for (let r = 0; r < ROOM_ROWS; r++) {
        for (let c = 0; c <= 7; c++) grid[r][c] = TILE.WATER;
      }
      waterRect = { x: 0, y: 0, w: 8 * TILE_SIZE, h: H };
      bridgeRect = { x: 64, y: 0, w: 34, h: H };
      pierRect = { x: 146, y: 26, w: 72, h: 24 };
    }
  } else {
    verticalBridge = false;
    if (exitDir === "N") {
      // Sand on South (rows 5..8), water on North (rows 0..4), horizontal bridge at y=36..68
      for (let r = 0; r <= 4; r++) {
        for (let c = 0; c < ROOM_COLS; c++) grid[r][c] = TILE.WATER;
      }
      waterRect = { x: 0, y: 0, w: W, h: 5 * TILE_SIZE };
      bridgeRect = { x: 0, y: 36, w: W, h: 32 };
      pierRect = { x: 34, y: 92, w: 26, h: 58 };
    } else {
      // Sand on North (rows 0..3), water on South (rows 4..8), horizontal bridge at y=148..180
      for (let r = 4; r < ROOM_ROWS; r++) {
        for (let c = 0; c < ROOM_COLS; c++) grid[r][c] = TILE.WATER;
      }
      waterRect = { x: 0, y: 4 * TILE_SIZE, w: W, h: H - 4 * TILE_SIZE };
      bridgeRect = { x: 0, y: 148, w: W, h: 32 };
      pierRect = { x: 34, y: 66, w: 26, h: 58 };
    }
  }

  room.navarreBeach = {
    exitDir,
    verticalBridge,
    waterRect,
    bridgeRect,
    pierRect,
  };
}
