// EXT3 // BACKROOMS 99 — "RATINGS OVERDRIVE" ADDICTIVE CORE ENGINE
// 1. Starter Floor-00 Free Bootleg Cassette (instant build choice in 10 seconds!)
// 2. Basekit Domino Strike & Wall-Slam Pinball Physics (kinetic chain-reaction combat!)
// 3. Live CH-00 Cable TV Ratings & PRIME TIME Overdrive (escalating viewers, Broadcaster hype ticker, personal best records!)
// 4. Room-Clear Jackpot Pop + Guaranteed Mid-Floor Bootleg Cassette Drops
// 5. Optional High-Stakes "SWEEPS WEEK" Broadcast Challenge Terminal (1 per floor)

import { ROOM_COLS, ROOM_ROWS, TILE, TILE_SIZE } from "./dungeon.js";
import { getTotalSkillInvestment } from "./skillTree.js";

const ROOM_OX = 36;
const ROOM_OY = 40;
const ROOM_W = ROOM_COLS * TILE_SIZE;
const ROOM_H = ROOM_ROWS * TILE_SIZE;
const BEST_VIEWERS_KEY = "ext3_best_viewers_v1";

const RATINGS_TIERS = [
  { min: 0,     grade: "D",  label: "PUBLIC ACCESS",  color: "#9aa8b8", hype: null },
  { min: 1200,  grade: "C",  label: "LATE NIGHT",     color: "#74ff9e", hype: "CH-00: \"Look at that—three insomniacs just stopped flipping!\"" },
  { min: 3500,  grade: "B",  label: "CABLE HIT",      color: "#5ceeff", hype: "CH-00: \"Not half bad, #09! Mattresses and car lots are calling!\"" },
  { min: 8000,  grade: "A",  label: "SWEEPS HIT!",    color: "#ffe848", hype: "CH-00: \"NEEDLES IN THE RED!! GIVE 'EM CHAIRS, KID!!\"" },
  { min: 16000, grade: "S",  label: "MUST-SEE TV!",   color: "#ff72c8", hype: "CH-00: \"WE'RE CRUSHING SEINFELD AT 9 PM!! DON'T DIE NOW!!\"" },
  { min: 30000, grade: "S+", label: "PRIME TIME!!",   color: "#ff4868", hype: "CH-00: \"99% HOUSEHOLD SHARE!! PURE 1994 GOLD!!\"" },
];

function loadBestViewers() {
  try {
    return Math.max(0, Number(localStorage.getItem(BEST_VIEWERS_KEY)) || 0);
  } catch {
    return 0;
  }
}

function saveBestViewers(v) {
  try {
    localStorage.setItem(BEST_VIEWERS_KEY, String(Math.floor(v)));
  } catch {}
}

export function createAddictionState() {
  return {
    viewers: 120,
    displayViewers: 120,
    bestViewers: loadBestViewers(),
    beatRecordThisRun: false,
    tierIdx: 0,
    primeMeter: 0,          // 0..100 -> triggers 9s PRIME TIME OVERDRIVE!
    primeTimer: 0,          // >0 = PRIME TIME active!
    chainStep: 0,
    chainTimer: 0,
    hypeTicker: null,       // { text, color, timer, maxTime }
    roomsCleared: 0,
    noHitRooms: 0,
    skillDropsThisFloor: 0,
    sweepsActive: null,     // { roomKey, timer, failed, x, y }
    dominoCdMap: new WeakMap(),
    wallSlamCdMap: new WeakMap(),
  };
}

export function getRatingsTier(viewers) {
  let idx = 0;
  for (let i = RATINGS_TIERS.length - 1; i >= 0; i--) {
    if (viewers >= RATINGS_TIERS[i].min) {
      idx = i;
      break;
    }
  }
  return { idx, ...RATINGS_TIERS[idx] };
}

function findOpenFloorSpot(room, prefX, prefY) {
  if (!room || !room.grid) return { x: prefX, y: prefY };
  const isFree = (c, r) => {
    if (c <= 1 || c >= ROOM_COLS - 2 || r <= 1 || r >= ROOM_ROWS - 2) return false;
    const t = room.grid[r] && room.grid[r][c];
    return t === TILE.FLOOR;
  };
  const pc = Math.max(2, Math.min(ROOM_COLS - 3, Math.floor(prefX / TILE_SIZE)));
  const pr = Math.max(2, Math.min(ROOM_ROWS - 3, Math.floor(prefY / TILE_SIZE)));
  if (isFree(pc, pr)) return { x: pc * TILE_SIZE + TILE_SIZE / 2, y: pr * TILE_SIZE + TILE_SIZE / 2 };
  let best = null;
  let bestD = Infinity;
  for (let r = 2; r < ROOM_ROWS - 2; r++) {
    for (let c = 2; c < ROOM_COLS - 2; c++) {
      if (!isFree(c, r)) continue;
      const wx = c * TILE_SIZE + TILE_SIZE / 2;
      const wy = r * TILE_SIZE + TILE_SIZE / 2;
      const d = Math.hypot(wx - prefX, wy - prefY);
      if (d < bestD) { bestD = d; best = { x: wx, y: wy }; }
    }
  }
  return best || { x: ROOM_W / 2, y: ROOM_H / 2 + 24 };
}

export function resetAddictionForFloor(state, isFreshRun = false) {
  if (!state.addict || isFreshRun) {
    state.addict = createAddictionState();
  } else {
    state.addict.sweepsActive = null;
    state.addict.chainTimer = 0;
    state.addict.chainStep = 0;
    state.addict.skillDropsThisFloor = 0;
  }

  const dungeon = state.dungeon;
  if (!dungeon || !dungeon.rooms) return;

  // Track initial combat rooms so we know when a room genuinely gets cleared!
  for (const r of dungeon.rooms.values()) {
    const liveCount = (r.enemies || []).filter((e) => e.hp > 0).length;
    r._hadCombat = liveCount > 0;
    r._clearAwarded = false;
    r._tookDamage = false;
    r.bootlegDrop = null;
    r.sweepsTerminal = null;
  }

  // 1) Calm spooky early-floor pacing: keep Floor 00 Room 1 pure traversal (no flashing starter upgrade clutter!);
  //    Starter Skill Cassette waits cleanly in a side discovery room on Floor 01+ instead!
  const totalSkillRanks = state.skills && state.skills.ranks
    ? (state.skills.ranks.speed || 0) + (state.skills.ranks.light || 0) + (state.skills.ranks.pulse || 0)
    : 0;
  if (dungeon.floorNum >= 1 && totalSkillRanks === 0 && !(state.skills && state.skills.points > 0)) {
    const sideRoom = [...dungeon.rooms.values()].find((r) => r.role !== "start" && !r.specialRoom && r.mode !== "sidescroll");
    if (sideRoom) {
      const spot = findOpenFloorSpot(sideRoom, 120, 148);
      sideRoom.bootlegDrop = {
        x: spot.x,
        y: spot.y,
        collected: false,
        label: "SIGNAL UPGRADE",
        source: "skill",
      };
    }
  }

  // 2) SWEEPS WEEK RISK/REWARD CHALLENGE TERMINAL (unlocks at Floor 03+ for progressive complexity!)
  const candidates = [];
  if ((dungeon.floorNum || 0) >= 3) {
    for (const r of dungeon.rooms.values()) {
      const k = `${r.gx},${r.gy}`;
      if (k === dungeon.startKey) continue;
      if (r.mode === "sidescroll" || r.specialRoom) continue;
      if (r.phantomBroadcast) continue;
      candidates.push(r);
    }
  }
  if (candidates.length > 0) {
    const seed = Math.abs(Math.floor((dungeon.seed || 1994) * 53 + (dungeon.floorNum || 0) * 41));
    const chosen = candidates[seed % candidates.length];
    const swSpot = findOpenFloorSpot(chosen, ROOM_W - 68, ROOM_H - 56);
    chosen.sweepsTerminal = {
      x: swSpot.x,
      y: swSpot.y,
      used: false,
      won: false,
      active: false,
    };
  }
}

export function pushHypeTicker(state, text, color = "#ffe848", duration = 2.6) {
  if (!state.addict) state.addict = createAddictionState();
  state.addict.hypeTicker = { text, color, timer: duration, maxTime: duration };
}

export function addViewers(state, baseAmount, reason, x, y, audio, helpers) {
  if (!state.addict) state.addict = createAddictionState();
  const ad = state.addict;

  ad.chainStep = Math.min(16, (ad.chainStep || 0) + 1);
  ad.chainTimer = 3.8;

  const mult = ad.primeTimer > 0 ? 2.2 : 1 + Math.min(1.5, ad.chainStep * 0.14);
  const gained = Math.round(baseAmount * mult);
  ad.viewers = Math.min(99999, Math.round(ad.viewers + gained));

  // Fill PRIME TIME Overdrive meter!
  if (ad.primeTimer <= 0) {
    ad.primeMeter = Math.min(100, ad.primeMeter + Math.min(34, Math.max(8, Math.round(baseAmount / 42))));
    if (ad.primeMeter >= 100) {
      ignitePrimeTime(state, audio, helpers);
    }
  } else {
    // Keep extending Prime Time slightly on chain hits!
    ad.primeTimer = Math.min(11.5, ad.primeTimer + 0.35);
  }

  // Check Ratings Tier promotion!
  const tier = getRatingsTier(ad.viewers);
  if (tier.idx > ad.tierIdx) {
    ad.tierIdx = tier.idx;
    if (tier.hype) pushHypeTicker(state, tier.hype, tier.color, 3.0);
    if (helpers && helpers.spawnPopup && state.player) {
      helpers.spawnPopup(state.player.x, state.player.y - 24, `RATINGS: ${tier.grade} — ${tier.label}!`, tier.color);
    }
  }

  // Live Personal Best Record celebration!
  if (ad.viewers > ad.bestViewers && ad.viewers >= 1200) {
    ad.bestViewers = ad.viewers;
    saveBestViewers(ad.bestViewers);
    if (!ad.beatRecordThisRun) {
      ad.beatRecordThisRun = true;
      pushHypeTicker(state, `★ NEW RATINGS RECORD: ${ad.viewers.toLocaleString()} VIEWERS!! ★`, "#ffe848", 3.4);
      if (helpers && helpers.spawnConfettiBurst) helpers.spawnConfettiBurst(24);
    }
  }

  // Ascending pentatonic chain chime (pure arcade dopamine!)
  if (audio && audio.playChainChime && ad.chainStep >= 2) {
    audio.playChainChime(ad.chainStep);
  }

  return gained;
}

export function ignitePrimeTime(state, audio, helpers) {
  if (!state.addict) state.addict = createAddictionState();
  const ad = state.addict;
  ad.primeMeter = 0;
  ad.primeTimer = 9.0;
  state.feverTimer = Math.max(state.feverTimer || 0, 9.0);
  state.shake = Math.max(state.shake || 0, 6.0);
  state.tearBoost = Math.max(state.tearBoost || 0, 0.65);
  if (state.player) state.player.sanity = Math.min(100, state.player.sanity + 25);
  if (audio && audio.playPrimeTimeHype) audio.playPrimeTimeHype();
  if (helpers && helpers.spawnConfettiBurst) helpers.spawnConfettiBurst(38);
  if (helpers && helpers.triggerHaptic) helpers.triggerHaptic("vhs");
  pushHypeTicker(state, "★ PRIME TIME!! 2X LOOT • FAST DASH • MEGA PULSE! ★", "#ffe848", 3.2);
  if (helpers && helpers.spawnPopup && state.player) {
    helpers.spawnPopup(state.player.x, state.player.y - 22, "★ PRIME TIME OVERDRIVE!! ★", "#ffe848");
  }
}

export function noteAddictionDamage(state) {
  if (!state.addict) return;
  const ad = state.addict;
  if (state.currentRoom) state.currentRoom._tookDamage = true;
  ad.noHitRooms = 0;
  // Cancel active Sweeps Week No-Hit Challenge cleanly if hit & reset Sweeps TV so it never sticks on "SURVIVE 0s!"
  if (ad.sweepsActive && !ad.sweepsActive.failed) {
    ad.sweepsActive.failed = true;
    ad.sweepsActive = null;
    if (state.currentRoom && state.currentRoom.sweepsTerminal) {
      state.currentRoom.sweepsTerminal.active = false;
      state.currentRoom.sweepsTerminal.used = true;
    }
    pushHypeTicker(state, "CH-00: \"OOF! COMMERCIAL BREAK! Sweeps Challenge lost—try next floor!\"", "#ff6884", 3.0);
  }
  ad.chainStep = 0;
  ad.chainTimer = 0;
  ad.viewers = Math.max(80, Math.round(ad.viewers * 0.88));
}

export function triggerSweepsChallenge(state, audio, helpers) {
  const room = state.currentRoom;
  if (!room || !room.sweepsTerminal || room.sweepsTerminal.used || room.sweepsTerminal.active) return false;
  if (!state.addict) state.addict = createAddictionState();
  const st = room.sweepsTerminal;
  st.active = true;
  const roomKey = `${room.gx},${room.gy}`;
  state.addict.sweepsActive = {
    roomKey,
    timer: 10.0,
    failed: false,
    x: st.x,
    y: st.y,
  };
  // Spawn 2 lively bonus challengers on guaranteed open floor tiles for immediate dodging/bowling thrills!
  room.enemies = room.enemies || [];
  const spawnPts = [
    findOpenFloorSpot(room, 60, 60),
    findOpenFloorSpot(room, ROOM_W - 60, 60),
  ];
  spawnPts.forEach((pt, idx) => {
    room.enemies.push({
      type: idx === 0 ? "skitter" : "smudge",
      x: pt.x,
      y: pt.y,
      vx: 0,
      vy: 0,
      hp: 2,
      maxHp: 2,
      speed: idx === 0 ? 64 : 52,
      phase: idx * 2.1,
      awake: true,
      stunTimer: 0.55,
      hitFlash: 0.25,
      blindTimer: 0,
      shootCd: 2.0,
    });
  });
  state.shake = Math.max(state.shake || 0, 4.5);
  state.tearBoost = Math.max(state.tearBoost || 0, 0.5);
  if (audio && audio.playPrimeTimeHype) audio.playPrimeTimeHype();
  pushHypeTicker(state, "★ SWEEPS CHALLENGE: SURVIVE 10s NO-HIT FOR MEGA JACKPOT + FREE VHS MOD!! ★", "#ffe848", 3.6);
  if (helpers && helpers.spawnPopup) {
    helpers.spawnPopup(st.x, st.y - 18, "SWEEPS LIVE! 10s!", "#ffe848");
  }
  return true;
}

export function updateAddictionEngine(dt, state, audio, helpers) {
  if (!state.addict) state.addict = createAddictionState();
  const ad = state.addict;

  // Smooth rolling odometer animation for live TV viewer count!
  ad.displayViewers += (ad.viewers - ad.displayViewers) * Math.min(1, dt * 8);

  if (ad.hypeTicker) {
    ad.hypeTicker.timer -= dt;
    if (ad.hypeTicker.timer <= 0) ad.hypeTicker = null;
  }

  if (state.mode !== "playing" || state.paused || state.dialogPaused || state.vhsDraft || !state.player || !state.currentRoom) return;

  const pl = state.player;
  const room = state.currentRoom;
  const roomKey = `${room.gx},${room.gy}`;

  if (ad.chainTimer > 0) {
    ad.chainTimer -= dt;
    if (ad.chainTimer <= 0) ad.chainStep = 0;
  }

  // Active PRIME TIME OVERDRIVE perks!
  if (ad.primeTimer > 0) {
    ad.primeTimer = Math.max(0, ad.primeTimer - dt);
    // Super-responsive zero/low dash cooldown & full-room loot magnet during Prime Time!
    if (pl.dashCd > 0.16) pl.dashCd = 0.16;
    for (const p of room.pickups || []) {
      if (p.collected) continue;
      const dx = pl.x - p.x;
      const dy = pl.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d > 6 && d < 220) {
        p.x += (dx / d) * dt * 165;
        p.y += (dy / d) * dt * 165;
      }
    }
  }

  // 1) BASEKIT DOMINO STRIKE & WALL-SLAM PINBALL PHYSICS!
  const enemies = room.enemies || [];
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e.hp <= 0) continue;
    const spd = Math.hypot(e.vx || 0, e.vy || 0);
    if (spd < 92) continue;

    // A) Wall-Slam Check!
    const nearWall = e.x <= 22 || e.x >= ROOM_W - 22 || e.y <= 22 || e.y >= ROOM_H - 22;
    const lastWall = ad.wallSlamCdMap.get(e) || -99;
    if (nearWall && (state.elapsed || 0) - lastWall > 0.35) {
      ad.wallSlamCdMap.set(e, state.elapsed || 0);
      e.hp -= 1;
      e.hitFlash = 0.25;
      e.vx = -(e.vx || 0) * 0.55;
      e.vy = -(e.vy || 0) * 0.55;
      state.shake = Math.max(state.shake || 0, 3.8);
      state.hitstop = Math.max(state.hitstop || 0, 0.028);
      if (audio && audio.playDominoCrunch) audio.playDominoCrunch(false);
      if (helpers && helpers.spawnParticles) {
        helpers.spawnParticles(e.x, e.y, ["#ffe866", "#ffffff", "#ff7c48"], 14, 82);
      }
      if (helpers && helpers.spawnPopup) {
        helpers.spawnPopup(e.x, e.y - 14, e.hp <= 0 ? "WALL SPLAT!! KO" : "WALL SLAM! -1", "#ffbe48");
      }
      addViewers(state, e.hp <= 0 ? 550 : 320, "WALL SLAM", e.x, e.y, audio, helpers);
      if (e.hp <= 0 && helpers && helpers.onBonusEnemyKill) helpers.onBonusEnemyKill(e);
    }

    // B) Enemy-to-Enemy DOMINO STRIKE!
    for (let j = 0; j < enemies.length; j++) {
      if (i === j) continue;
      const other = enemies[j];
      if (other.hp <= 0) continue;
      if (Math.hypot(e.x - other.x, e.y - other.y) < 20) {
        const lastDom = ad.dominoCdMap.get(other) || -99;
        if ((state.elapsed || 0) - lastDom > 0.32) {
          ad.dominoCdMap.set(other, state.elapsed || 0);
          ad.dominoCdMap.set(e, state.elapsed || 0);
          other.hp -= 2;
          other.hitFlash = 0.3;
          other.stunTimer = 0.8;
          other.vx = (e.vx || 0) * 1.12;
          other.vy = (e.vy || 0) * 1.12;
          e.vx = -(e.vx || 0) * 0.35;
          e.vy = -(e.vy || 0) * 0.35;
          state.shake = Math.max(state.shake || 0, 5.2);
          state.hitstop = Math.max(state.hitstop || 0, 0.042);
          if (audio && audio.playDominoCrunch) audio.playDominoCrunch(true);
          if (helpers && helpers.spawnParticles) {
            helpers.spawnParticles(other.x, other.y, ["#7cf6ff", "#ffe848", "#ff5ce8", "#ffffff"], 22, 98);
          }
          if (helpers && helpers.spawnPopup) {
            helpers.spawnPopup(other.x, other.y - 18, "DOMINO STRIKE!! +3¢", "#ffe848");
          }
          if (helpers && helpers.awardTokens) helpers.awardTokens(3, other.x, other.y);
          addViewers(state, 850, "DOMINO", other.x, other.y, audio, helpers);
          if (other.hp <= 0 && helpers && helpers.onBonusEnemyKill) helpers.onBonusEnemyKill(other);
        }
      }
    }
  }

  // 2) ROOM-CLEAR JACKPOT POP + MID-FLOOR BOOTLEG VHS CASSETTE DROPS!
  if (room._hadCombat && !room._clearAwarded) {
    const alive = enemies.some((e) => e.hp > 0);
    if (!alive) {
      room._clearAwarded = true;
      ad.roomsCleared = (ad.roomsCleared || 0) + 1;
      const untouched = !room._tookDamage;
      if (untouched) {
        ad.noHitRooms = (ad.noHitRooms || 0) + 1;
        pl.battery = Math.min(100, (pl.battery || 0) + 20);
      }
      const rewBonus = untouched ? 0.38 : 0.30;
      if (state.vcr) state.vcr.charge = Math.min(1.0, (state.vcr.charge || 0) + rewBonus);
      const tokBonus = (ad.primeTimer > 0 ? 6 : 3) + (untouched ? 2 : 0);
      const tktBonus = (ad.primeTimer > 0 ? 8 : 4) + (untouched ? 3 : 0);
      if (helpers && helpers.awardTokens) helpers.awardTokens(tokBonus, pl.x - 8, pl.y);
      if (helpers && helpers.awardTickets) helpers.awardTickets(tktBonus, pl.x + 8, pl.y);
      if (audio && audio.playRoomClearFanfare) audio.playRoomClearFanfare();
      if (helpers && helpers.spawnConfettiBurst) helpers.spawnConfettiBurst(untouched ? 24 : 16);
      if (helpers && helpers.spawnPopup) {
        const clearTxt = untouched && ad.noHitRooms >= 2
          ? `★ UNTOUCHED x${ad.noHitRooms}! +${tktBonus}★ +20% LITE`
          : untouched
          ? `★ FLAWLESS CLEAR! +${tktBonus}★ +20% LITE`
          : `ROOM CLEARED! +${tktBonus}★ +30% REW`;
        helpers.spawnPopup(pl.x, pl.y - 20, clearTxt, untouched ? "#ffe848" : "#74ff9e");
      }
      if (untouched && ad.noHitRooms >= 2) {
        pushHypeTicker(state, `★ ${ad.noHitRooms} FLAWLESS ROOMS IN A ROW! CH-00 RATINGS SURGING! ★`, "#ffe848", 2.8);
      }
      addViewers(state, untouched ? 1350 : 950, "ROOM CLEAR", pl.x, pl.y, audio, helpers);

      // Balanced Skill Point Economy (target maxing 12/12 around LV07-LV08, never interrupting bosses or Floor 00!)
      const fl = (state.dungeon && state.dungeon.floorNum) || 0;
      const bossActive = Boolean(room.exitPortal && room.exitPortal.bossWave && !room.exitPortal.bossCleared);
      const skillsMaxed = getTotalSkillInvestment(state) >= 12;
      if (!bossActive && !room.bootlegDrop && fl >= 1) {
        if (!skillsMaxed && (ad.skillDropsThisFloor || 0) < 1 && ad.roomsCleared % 3 === 0) {
          ad.skillDropsThisFloor = (ad.skillDropsThisFloor || 0) + 1;
          const dropPt = findOpenFloorSpot(room, pl.x + (pl.x > ROOM_W / 2 ? -28 : 28), pl.y);
          room.bootlegDrop = {
            x: dropPt.x,
            y: dropPt.y,
            collected: false,
            label: "+1 SKILL PT!",
            source: "skill_silent",
          };
        } else if (fl >= 2 && ad.roomsCleared % 4 === 0) {
          const dropPt = findOpenFloorSpot(room, pl.x + (pl.x > ROOM_W / 2 ? -28 : 28), pl.y);
          room.bootlegDrop = {
            x: dropPt.x,
            y: dropPt.y,
            collected: false,
            label: "BOOTLEG VHS MOD!",
            source: "room_clear",
          };
        }
      }
    }
  }

  // 3) PICK UP FLOOR SKILL OR BOOTLEG VHS CASSETTE!
  if (room.bootlegDrop && !room.bootlegDrop.collected) {
    const bd = room.bootlegDrop;
    if (Math.hypot(pl.x - bd.x, pl.y - bd.y) < 22) {
      bd.collected = true;
      addViewers(state, 500, "UPGRADE", bd.x, bd.y, audio, helpers);
      if (bd.source === "skill" && helpers && helpers.openSkillUpgrade) {
        // Room 1 Starter auto-opens the Skill Tree cleanly!
        helpers.openSkillUpgrade(1, true);
      } else if (bd.source === "skill_silent" && helpers && helpers.openSkillUpgrade) {
        // Mid-floor Skill Point grants cleanly WITHOUT yanking you out of combat!
        helpers.openSkillUpgrade(1, false);
      } else if (helpers && helpers.openVhsDraft) {
        helpers.openVhsDraft(null, bd.source || "vending");
      }
    }
  }

  // 4) ACTIVE SWEEPS WEEK 10-SECOND NO-HIT CHALLENGE!
  if (ad.sweepsActive) {
    const sw = ad.sweepsActive;
    if (sw.roomKey !== roomKey) {
      // Left room early -> cancel cleanly on the ORIGINAL Sweeps room so it never sticks on "SURVIVE 0s!"
      const prevRoom = state.dungeon && state.dungeon.rooms && state.dungeon.rooms.get(sw.roomKey);
      if (prevRoom && prevRoom.sweepsTerminal) prevRoom.sweepsTerminal.active = false;
      if (room.sweepsTerminal) room.sweepsTerminal.active = false;
      ad.sweepsActive = null;
    } else {
      sw.timer -= dt;
      if (sw.timer <= 0) {
        ad.sweepsActive = null;
        if (room.sweepsTerminal) {
          room.sweepsTerminal.active = false;
          room.sweepsTerminal.used = true;
          room.sweepsTerminal.won = true;
        }
        // MEGA SWEEPS JACKPOT!!
        pl.hp = pl.maxHp;
        pl.sanity = 100;
        if (helpers && helpers.awardTokens) helpers.awardTokens(10, sw.x - 10, sw.y);
        if (helpers && helpers.awardTickets) helpers.awardTickets(20, sw.x + 10, sw.y);
        if (audio && audio.playPrimeTimeHype) audio.playPrimeTimeHype();
        if (helpers && helpers.spawnConfettiBurst) helpers.spawnConfettiBurst(52);
        addViewers(state, 4200, "SWEEPS JACKPOT", sw.x, sw.y, audio, helpers);
        pushHypeTicker(state, "★ SWEEPS JACKPOT!! FULL HEAL +20★ +10¢ + FREE VHS MOD!! ★", "#ffe848", 3.8);
        const prizePt = findOpenFloorSpot(room, sw.x - 24, sw.y);
        room.bootlegDrop = {
          x: prizePt.x,
          y: prizePt.y,
          collected: false,
          label: "SWEEPS VHS PRIZE!",
          source: "vending",
        };
      }
    }
  }
}

export function drawAddictionRoomProps(ctx, room, state, time) {
  if (!room) return;

  // 1) Glowing Floating Physical Bootleg VHS Cassette Pickup!
  if (room.bootlegDrop && !room.bootlegDrop.collected) {
    const bd = room.bootlegDrop;
    const x = ROOM_OX + bd.x;
    const y = ROOM_OY + bd.y + Math.sin(time * 5.2) * 2.5;
    ctx.save();
    // Radiant gold-cyan aura
    const g = ctx.createRadialGradient(x, y, 2, x, y, 24);
    g.addColorStop(0, "rgba(255, 232, 72, 0.58)");
    g.addColorStop(0.55, "rgba(92, 238, 255, 0.25)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - 24, y - 24, 48, 48);

    // Mini physical VHS cassette sprite with twin white spools & cream label!
    ctx.fillStyle = "#1d1b22";
    ctx.fillRect(Math.round(x - 10), Math.round(y - 6), 20, 12);
    ctx.strokeStyle = Math.sin(time * 10) > 0 ? "#ffe848" : "#7cf6ff";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(Math.round(x - 10), Math.round(y - 6), 20, 12);
    // Twin spools
    ctx.fillStyle = "#efe4c8";
    ctx.fillRect(Math.round(x - 6), Math.round(y - 4), 3, 3);
    ctx.fillRect(Math.round(x + 3), Math.round(y - 4), 3, 3);
    // Cream sticker strip
    ctx.fillStyle = "#ece0c0";
    ctx.fillRect(Math.round(x - 8), Math.round(y + 1), 16, 4);
    ctx.fillStyle = "#cf3147";
    ctx.fillRect(Math.round(x - 8), Math.round(y + 1), 16, 1.5);

    ctx.font = "bold 5.2px monospace";
    ctx.textAlign = "center";
    const lbl = bd.label || "BOOTLEG VHS!";
    const tw = ctx.measureText(lbl).width + 6;
    ctx.fillStyle = "rgba(12, 10, 16, 0.90)";
    ctx.fillRect(Math.round(x - tw / 2), Math.round(y - 17), Math.round(tw), 8);
    ctx.fillStyle = "#ffe866";
    ctx.fillText(lbl, x, Math.round(y - 11));
    ctx.restore();
  }

  // 2) Optional Risk/Reward SWEEPS WEEK Challenge TV!
  if (room.sweepsTerminal) {
    const st = room.sweepsTerminal;
    const x = ROOM_OX + st.x;
    const y = ROOM_OY + st.y;
    const close = state.player && Math.hypot(state.player.x - st.x, state.player.y - st.y) < 46;
    ctx.save();

    if (!st.used) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 8);
      const g = ctx.createRadialGradient(x, y, 2, x, y, 26);
      g.addColorStop(0, st.active ? "rgba(255, 72, 104, 0.52)" : `rgba(255, 224, 68, ${(0.28 + pulse * 0.2).toFixed(2)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - 26, y - 26, 52, 52);
    }

    // Gold/charcoal Sweeps Broadcast Monitor
    ctx.fillStyle = st.used ? "#1f1d22" : "#2c2214";
    ctx.fillRect(x - 11, y - 10, 22, 16);
    ctx.strokeStyle = st.used ? "#5e564a" : st.active ? "#ff4c6a" : "#ffe848";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x - 11, y - 10, 22, 16);
    ctx.fillStyle = st.used ? "#121014" : st.active ? "#4a0c18" : "#122634";
    ctx.fillRect(x - 8, y - 7, 16, 10);
    if (!st.used) {
      ctx.fillStyle = st.active ? "#ff6884" : "#ffe848";
      ctx.font = "bold 5.5px monospace";
      ctx.textAlign = "center";
      ctx.fillText(st.active ? "LIVE" : "★$$$", x, y);
    }

    const lbl = st.won
      ? "SWEEPS WON ★"
      : st.used
      ? "OFF AIR"
      : st.active
      ? `SURVIVE ${Math.ceil((state.addict?.sweepsActive?.timer || 0))}s!`
      : close
      ? "[E] SWEEPS CHALLENGE!"
      : "★ SWEEPS TV";
    ctx.font = "bold 5px monospace";
    ctx.textAlign = "center";
    const tw = ctx.measureText(lbl).width + 6;
    ctx.fillStyle = "rgba(12, 10, 14, 0.90)";
    ctx.fillRect(Math.round(x - tw / 2), y - 20, Math.round(tw), 8);
    ctx.fillStyle = st.active ? "#ff6884" : st.used ? "#9c9488" : "#ffe866";
    ctx.fillText(lbl, x, y - 14);
    ctx.restore();
  }
}

export function drawRatingsOverdriveOSD(ctx, state, time, viewX, viewY, viewW, viewH) {
  if (!state || !state.addict || state.mode !== "playing") return;
  // Calm spooky opening pacing: keep Floors 00 & 01 purely atmospheric & traversal-focused; Live Ratings unlock at Floor 02+!
  const floorNum = (state.dungeon && state.dungeon.floorNum) || 0;
  if (floorNum < 2) return;
  const ad = state.addict;
  const tier = getRatingsTier(ad.viewers);
  ctx.save();

  // 1) Compact Live TV Ratings Badge (hidden in calm Safe Hub sanctuaries so custom art stays 100% unobstructed!)
  const inSafeHub = Boolean(state.currentRoom && (state.currentRoom.specialRoom === "bright_oaks" || state.currentRoom.specialRoom === "anime_shrine"));
  const bw = 96;
  const bh = 22;
  const bx = viewX + viewW - bw - 6;
  const bossBarUp = Boolean(state.currentRoom && state.currentRoom.exitPortal && state.currentRoom.exitPortal.bossWave && !state.currentRoom.exitPortal.bossCleared);
  const isNarrow = viewW < 280;
  // On mobile portrait during a Boss Lockdown, dock Ratings cleanly to bottom-right so the Boss Bar is 100% unobstructed!
  const by = bossBarUp
    ? (isNarrow ? viewY + viewH - 44 : viewY + 46)
    : viewY + 6;

  const isPrime = ad.primeTimer > 0;
  if (!inSafeHub) {
  ctx.fillStyle = isPrime ? "rgba(38, 12, 22, 0.90)" : "rgba(10, 10, 15, 0.78)";
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = isPrime ? (Math.sin(time * 20) > 0 ? "#ffe848" : "#ff5c92") : tier.color;
  ctx.lineWidth = 1;
  ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);

  // Grade pill on left
  ctx.fillStyle = isPrime ? "#ffe848" : tier.color;
  ctx.fillRect(bx + 2, by + 2, 17, 13);
  ctx.font = "bold 8px monospace";
  ctx.textAlign = "center";
  ctx.fillStyle = "#120e0a";
  ctx.fillText(isPrime ? "★" : tier.grade, bx + 10.5, by + 11.5);

  // Live Viewership counter
  ctx.textAlign = "left";
  ctx.font = "bold 6.4px monospace";
  ctx.fillStyle = isPrime ? "#ffe866" : "#f5ebd0";
  const vStr = Math.round(ad.displayViewers).toLocaleString();
  ctx.fillText(isPrime ? `PRIME ${ad.primeTimer.toFixed(1)}s` : `${vStr} LIVE`, bx + 22, by + 10);

  // Prime Time Overdrive / Chain Meter bar across bottom of ratings badge
  ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
  ctx.fillRect(bx + 2, by + 17, bw - 4, 3);
  const fillPct = isPrime ? Math.min(1, ad.primeTimer / 9.0) : Math.min(1, ad.primeMeter / 100);
  ctx.fillStyle = isPrime ? "#ff5ce8" : tier.color;
  ctx.fillRect(bx + 2, by + 17, Math.round((bw - 4) * fillPct), 3);
  }

  // 2) Active Sweeps Week 10s Countdown Bar (top-left opposite the Ratings badge — zero overlap on mobile!)
  if (ad.sweepsActive) {
    const sw = ad.sweepsActive;
    const swW = Math.max(108, Math.min(136, viewW - bw - 18));
    const swX = viewX + 6;
    const swY = viewY + 6;
    ctx.fillStyle = "rgba(28, 6, 14, 0.90)";
    ctx.fillRect(swX, swY, swW, 20);
    ctx.strokeStyle = "#ffe848";
    ctx.strokeRect(swX + 0.5, swY + 0.5, swW - 1, 19);
    ctx.font = "bold 6.2px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe866";
    ctx.fillText(`★ SWEEPS: ${sw.timer.toFixed(1)}s ★`, swX + swW / 2, swY + 11);
    ctx.fillStyle = "#ff4c6a";
    ctx.fillRect(swX + 3, swY + 15, Math.round((swW - 6) * Math.max(0, sw.timer / 10)), 2.5);
  }

  // 3) Live Non-Blocking Broadcaster Hype Ticker (bottom-center just above viewport edge)
  if (ad.hypeTicker && !state.dialogPaused && !state.subtitle) {
    const ht = ad.hypeTicker;
    const a = Math.min(1, ht.timer * 2.2, (ht.maxTime - ht.timer) * 6);
    if (a > 0.04) {
      ctx.globalAlpha = a * 0.94;
      ctx.font = "bold 5.8px monospace";
      const txt = ht.text.slice(0, 56);
      const tw = Math.min(viewW - 14, Math.round(ctx.measureText(txt).width + 14));
      const tx = viewX + Math.round((viewW - tw) / 2);
      const chyronUp = Boolean(state.atmo && state.atmo.chyron);
      const ty = viewY + viewH - (chyronUp ? 46 : 34);
      ctx.fillStyle = "rgba(12, 10, 16, 0.90)";
      ctx.fillRect(tx, ty, tw, 13);
      ctx.strokeStyle = ht.color;
      ctx.strokeRect(tx + 0.5, ty + 0.5, tw - 1, 12);
      ctx.textAlign = "center";
      ctx.fillStyle = ht.color;
      ctx.fillText(txt, tx + tw / 2, ty + 9);
    }
  }

  // 4) Subtle Golden Prime-Time Border Shimmer when Overdrive is active!
  if (isPrime) {
    ctx.globalAlpha = 0.28 + 0.16 * Math.sin(time * 14);
    ctx.strokeStyle = "#ffe848";
    ctx.lineWidth = 3;
    ctx.strokeRect(viewX + 2, viewY + 2, viewW - 4, viewH - 4);
  }

  ctx.restore();
}
