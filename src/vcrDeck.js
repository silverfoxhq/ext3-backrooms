// EXT3 // BACKROOMS 99 — "TAPE DECK // SIGNAL PLAY" (Signature 1994 VHS/CRT Mechanics)
// 1. Live 2.5s VHS Tape Rewind (<< REW) — Spatial playback buffer, damage-undo Tape Splice, & Static Ghost
// 2. Sony Trinitron DEGAUSS Magnetic Wave — WebGL coil warp, reveals Mimic TVs, stuns monsters, tunes B-Sides
// 3. B-Side Phantom Broadcasts — Hidden 1994 UHF frequency pockets tuned with Flashlight or Degauss
// 4. Diegetic 1994 VCR Timecode Radar — Subtle SP counter that reverses when The Bacteria / Mimics are near!

import { ROOM_COLS, ROOM_ROWS, TILE, TILE_SIZE } from "./dungeon.js";
import { getSkillMods } from "./skillTree.js";

const ROOM_OX = 36;
const ROOM_OY = 40;
const ROOM_W = ROOM_COLS * TILE_SIZE;
const ROOM_H = ROOM_ROWS * TILE_SIZE;

export const PHANTOM_BROADCASTS = [
  {
    ch: "B-01 // UHF-38",
    title: "BRIGHT OAKS WEATHER (NOV 14, 1994)",
    line: "\"...forty-four degrees over Bright Oaks Blvd tonight, damp fog rolling off Route 399, and an unexplained 60-hertz hum leaking out of Channel EXT3.\"",
  },
  {
    ch: "B-02 // ASYNC MEMO",
    title: "TAPE-HEAD CALIBRATION LOG",
    line: "\"Milo's margin note: If a hallway starts repeating itself, smash << REW. CH-00 loses its temper when you tape over its live feed.\"",
  },
  {
    ch: "B-03 // LATE NIGHT AD",
    title: "ALMOND-MATIC VENDING JINGLE",
    line: "\"Parched in an infinite beige corridor? Crack an Almond-Matic! Now with twelve percent less ceiling-tile dust.\"",
  },
  {
    ch: "B-04 // CH-00 LEAK",
    title: "OPEN MIC — BROADCASTER STUDIO",
    line: "\"...is the tally light still hot? Kill the—wait, no, hold the camera. They found the curly dog. Our numbers just jumped forty percent.\"",
  },
  {
    ch: "B-05 // VOICEMAIL",
    title: "BRIGHT OAKS VIDEO RENTAL",
    line: "\"Hi, message for Milo? You've still got an unlabelled black cassette six days overdue. Please be kind and rewind before it rewinds you.\"",
  },
  {
    ch: "B-06 // UHF-62",
    title: "TRINITRON DEGAUSS MANUAL",
    line: "\"BENCH TIP: Fire DEGAUSS to scrub magnetic fog, unmask counterfeit Exit TVs, and knock anything made of static off its heels.\"",
  },
  {
    ch: "B-07 // POOLROOMS",
    title: "LIFEGUARD INTERCOM (EMPTY)",
    line: "\"Pool closes in... error... error... please do not swim toward the humming drainpipes. The lifeguard left in 1991.\"",
  },
  {
    ch: "B-08 // PIPES",
    title: "BOILER ROOM PRESSURE REPORT",
    line: "\"Valve 09 whistling in B-flat again. Gary swears the steam is humming the ice cream truck tune from Bright Oaks.\"",
  },
  {
    ch: "B-09 // MILO'S WALKMAN",
    title: "SIDE-B CASSETTE SCRATCH",
    line: "\"If you tuned into this B-side—watch out for crimson TVs! Hit 'em with Degauss or Space and shatter the lens.\"",
  },
  {
    ch: "B-10 // SUBURBIA",
    title: "NEIGHBORHOOD WATCH RADIO",
    line: "\"Anyone spot a curly chocolate-and-white poodle wearing a little red star tag? Last seen sprinting headfirst into a glowing garage TV.\"",
  },
  {
    ch: "B-11 // HOTEL 05",
    title: "FRONT DESK WAKE-UP CALL",
    line: "\"Good morning! Your 1924 wake-up call is seventy years behind schedule. Room 237 kindly asks you NOT to check the mirror.\"",
  },
  {
    ch: "B-12 // ASYNC VAULT",
    title: "MASTER DECK BLUEPRINT FRAGMENT",
    line: "\"Floor 20 holds the Master Broadcast Deck. Cramming three stolen reels into each Exit TV strips one bolt off CH-00's cage.\"",
  },
  {
    ch: "B-13 // TEST PATTERN",
    title: "SMPTE COLOR BAR VOICEOVER",
    line: "\"This has been a test of the Emergency Liminal Broadcast System. Had this been an actual doorway, you'd already smell November rain.\"",
  },
  {
    ch: "B-14 // ARCADE",
    title: "HIGH SCORE ATTRACT SCREEN",
    line: "\"WINNER!! Cash Arcade Tickets in the Pause Shop for permanent gear that survives every reset CH-00 throws at you.\"",
  },
  {
    ch: "B-15 // STATIC ECHO",
    title: "THE BACTERIA ACOUSTIC PROFILE",
    line: "\"Field warning: When your VCR timecode glitches crimson and starts counting BACKWARD, whatever's next door already heard you.\"",
  },
  {
    ch: "B-16 // BRIGHT OAKS",
    title: "PORCH LIGHT SIGNAL",
    line: "\"The yellow porch bulb on House #14 hasn't burned out yet. Keep pulling tapes out of the static—we're leaving the screen door unlatched.\"",
  },
];

export function createVcrDeckState() {
  return {
    buffer: [],          // Rolling snapshots: { roomKey, x, y, hp, sanity, dir, t }
    sampleTimer: 0,
    charge: 1.0,         // 0..1 (1.0 = << REW READY!)
    rewinding: null,     // { path: [...], idx, progress, originX, originY, healedHp }
    rewindFx: 0,         // 0..1 WebGL u_rewind strength
    degaussCd: 0,        // seconds until DEGAUSS thermistor resets
    degaussFx: 0,        // 0..1 WebGL u_degauss strength
    powerFx: 0.08,       // 0..1 WebGL u_power tube warmup (ramps to 1.0 on floor load)
    spliceGhost: null,   // { roomKey, x, y, timer, zappedIds }
    lastDamageAt: -99,
    lastDamageHpBefore: 3,
    tapeClockSec: 0,
    dangerProximity: 0,  // 0 = safe, 1 = adjacent room, 2 = same room!
    phantomTunedCount: 0,
  };
}

export function resetVcrDeckForFloor(state) {
  if (!state.vcr) state.vcr = createVcrDeckState();
  state.vcr.buffer = [];
  state.vcr.rewinding = null;
  state.vcr.rewindFx = 0;
  state.vcr.spliceGhost = null;
  state.vcr.powerFx = 0.22; // Crisp ~0.22s CRT tube power-on expand!
  state.vcr.charge = Math.max(state.vcr.charge || 0, 1.0);
  seedPhantomBroadcast(state.dungeon);
}

export function seedPhantomBroadcast(dungeon) {
  if (!dungeon || !dungeon.rooms) return;
  // Progressive complexity: unlock B-Side Phantom Broadcasts starting on Floor 02+!
  if ((dungeon.floorNum || 0) < 2) return;
  const candidates = [];
  for (const r of dungeon.rooms.values()) {
    const key = `${r.gx},${r.gy}`;
    if (key === dungeon.startKey) continue;
    if (r.mode === "sidescroll") continue;
    candidates.push(r);
  }
  if (!candidates.length) return;
  const seed = Math.abs(Math.floor((dungeon.seed || 1994) * 31 + (dungeon.floorNum || 0) * 97));
  const picked = candidates[seed % candidates.length];
  const msg = PHANTOM_BROADCASTS[Math.abs((dungeon.floorNum || 0) + seed) % PHANTOM_BROADCASTS.length];
  // Place on a guaranteed open TILE.FLOOR tile so it NEVER hides behind solid pipes or pillars!
  const spots = [
    { x: 64, y: 54 },
    { x: ROOM_W - 64, y: 54 },
    { x: 64, y: ROOM_H - 54 },
    { x: ROOM_W - 64, y: ROOM_H - 54 },
  ];
  const pref = spots[(seed >>> 2) % spots.length] || spots[0];
  let spot = pref;
  if (picked.grid) {
    const isOpen = (c, r) => c > 1 && c < ROOM_COLS - 2 && r > 1 && r < ROOM_ROWS - 2 && picked.grid[r] && picked.grid[r][c] === TILE.FLOOR;
    const pc = Math.max(2, Math.min(ROOM_COLS - 3, Math.floor(pref.x / TILE_SIZE)));
    const pr = Math.max(2, Math.min(ROOM_ROWS - 3, Math.floor(pref.y / TILE_SIZE)));
    if (isOpen(pc, pr)) {
      spot = { x: pc * TILE_SIZE + TILE_SIZE / 2, y: pr * TILE_SIZE + TILE_SIZE / 2 };
    } else {
      let bestD = Infinity;
      for (let r = 2; r < ROOM_ROWS - 2; r++) {
        for (let c = 2; c < ROOM_COLS - 2; c++) {
          if (!isOpen(c, r)) continue;
          const wx = c * TILE_SIZE + TILE_SIZE / 2;
          const wy = r * TILE_SIZE + TILE_SIZE / 2;
          const d = Math.hypot(wx - pref.x, wy - pref.y);
          if (d < bestD) { bestD = d; spot = { x: wx, y: wy }; }
        }
      }
    }
  }
  picked.phantomBroadcast = {
    x: spot.x,
    y: spot.y,
    progress: 0,
    tuned: false,
    flareTimer: 0,
    broadcast: msg,
  };
}

export function noteVcrDamage(state, hpBefore) {
  if (!state.vcr) state.vcr = createVcrDeckState();
  state.vcr.lastDamageAt = state.elapsed || 0;
  state.vcr.lastDamageHpBefore = hpBefore;
}

export function boostVcrRewindCharge(state, amount = 0.35) {
  if (!state.vcr) state.vcr = createVcrDeckState();
  state.vcr.charge = Math.min(1.0, (state.vcr.charge || 0) + amount);
}

export function triggerTapeRewind(state, audio, helpers) {
  if (state.mode !== "playing" || state.paused || state.transition || state.dialogPaused || state.storyCard) return false;
  if (!state.vcr) state.vcr = createVcrDeckState();
  const vcr = state.vcr;
  const room = state.currentRoom;
  const pl = state.player;
  if (!room || !pl) return false;

  if (vcr.rewinding) return false;
  if (vcr.charge < 0.99) {
    if (audio && audio.playUiDenied) audio.playUiDenied();
    if (helpers && helpers.spawnPopup) {
      helpers.spawnPopup(pl.x, pl.y - 16, `REW ${Math.round(vcr.charge * 100)}%`, "#9cb4c8");
    }
    return false;
  }

  const curKey = `${room.gx},${room.gy}`;
  const roomFrames = vcr.buffer.filter((f) => f.roomKey === curKey);
  if (roomFrames.length < 3) {
    if (audio && audio.playUiDenied) audio.playUiDenied();
    if (helpers && helpers.spawnPopup) {
      helpers.spawnPopup(pl.x, pl.y - 16, "NO TAPE YET!", "#ffe278");
    }
    return false;
  }

  // Take up to ~2.4s of frames in reverse order
  const path = roomFrames.slice(-30).reverse();
  const originX = pl.x;
  const originY = pl.y;

  // Emergency Tape-Splice Save: if player took damage in the last 1.9s, undo 1 heart!
  const recentHit = ((state.elapsed || 0) - (vcr.lastDamageAt || -99)) <= 1.9;
  const healedHp = recentHit && pl.hp < Math.min(pl.maxHp, vcr.lastDamageHpBefore) ? 1 : 0;
  if (healedHp > 0) {
    pl.hp = Math.min(pl.maxHp, pl.hp + healedHp);
    vcr.lastDamageAt = -99;
  }
  pl.invuln = Math.max(pl.invuln || 0, 0.95);
  pl.sanity = Math.min(100, pl.sanity + (state.vhsMods && state.vhsMods.rewind_buffer ? 18 : 8));

  // Leave a crackling Static Splice Ghost at origin that stuns pursuing monsters!
  vcr.spliceGhost = {
    roomKey: curKey,
    x: originX,
    y: originY,
    timer: 2.6,
    zappedIds: new Set(),
  };

  vcr.charge = 0;
  vcr.rewinding = {
    path,
    duration: 0.42,
    elapsed: 0,
    healedHp,
  };
  vcr.rewindFx = 1.0;
  state.tearBoost = Math.max(state.tearBoost || 0, 0.85);
  if (audio && audio.playVcrRewind) audio.playVcrRewind();
  if (helpers && helpers.triggerHaptic) helpers.triggerHaptic("dash");
  if (helpers && helpers.spawnPopup) {
    helpers.spawnPopup(
      originX,
      originY - 18,
      healedHp > 0 ? "<< REW SPLICE! +1 HP" : "<< VHS REWIND!",
      healedHp > 0 ? "#74ff9e" : "#7cf6ff"
    );
  }
  return true;
}

export function triggerDegaussWave(state, audio, helpers, freeTrigger = false) {
  if (state.mode !== "playing" || state.paused || state.transition) return false;
  if (!state.vcr) state.vcr = createVcrDeckState();
  const vcr = state.vcr;
  const room = state.currentRoom;
  const pl = state.player;
  if (!room || !pl) return false;

  if (!freeTrigger && vcr.degaussCd > 0) {
    if (audio && audio.playUiDenied) audio.playUiDenied();
    if (helpers && helpers.spawnPopup) {
      helpers.spawnPopup(pl.x, pl.y - 16, `COIL ${Math.ceil(vcr.degaussCd)}s`, "#d9b8ff");
    }
    return false;
  }

  vcr.degaussCd = freeTrigger ? Math.max(vcr.degaussCd, 5.5) : 11.5;
  vcr.degaussFx = 1.0;
  state.shake = Math.max(state.shake || 0, 6.5);
  state.tearBoost = Math.max(state.tearBoost || 0, 0.55);
  if (audio && audio.playDegauss) audio.playDegauss();
  if (helpers && helpers.triggerHaptic) helpers.triggerHaptic("pulse");

  // Restore sanity static
  pl.sanity = Math.min(100, pl.sanity + 14);
  if (helpers && helpers.spawnPopup) {
    helpers.spawnPopup(pl.x, pl.y - 20, "TRINITRON DEGAUSS!", "#ff8cf6");
  }

  // 1) Push & stun nearby regular monsters magnetically
  for (const e of room.enemies || []) {
    if (e.hp <= 0) continue;
    const dx = e.x - pl.x;
    const dy = e.y - pl.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 145) {
      const nx = dx / (dist || 1);
      const ny = dy / (dist || 1);
      e.vx = (e.vx || 0) + nx * 210;
      e.vy = (e.vy || 0) + ny * 210;
      e.blindTimer = Math.max(e.blindTimer || 0, 2.2);
      e.hitFlash = 0.35;
      if (e.hp > 1) e.hp -= 1;
    }
  }

  // 2) Slow & recoil The Bacteria / Apex Stalkers in same room
  const roomKey = `${room.gx},${room.gy}`;
  const apexes = (state.dungeon && (state.dungeon.apexes || (state.dungeon.apex ? [state.dungeon.apex] : []))) || [];
  for (const a of apexes) {
    if (a.roomKey === roomKey) {
      a.blindTimer = Math.max(a.blindTimer || 0, 2.4);
      const dx = a.x - pl.x;
      const dy = a.y - pl.y;
      const d = Math.hypot(dx, dy) || 1;
      a.x = Math.max(24, Math.min(ROOM_W - 24, a.x + (dx / d) * 32));
      a.y = Math.max(24, Math.min(ROOM_H - 24, a.y + (dy / d) * 32));
      if (helpers && helpers.spawnPopup) {
        helpers.spawnPopup(a.x, a.y - 22, "MAGNETIC RECOIL!", "#7cf6ff");
      }
    }
  }

  // 3) Unmask any Fake Crimson Decoy TV in the room safely!
  if (room.fakeExitTv && !room.fakeExitTv.smashed && !room.fakeExitTv.triggered) {
    room.fakeExitTv.triggered = true;
    if (helpers && helpers.spawnPopup) {
      helpers.spawnPopup(room.fakeExitTv.x, room.fakeExitTv.y - 22, "MIMIC EXPOSED!!", "#ff4c6a");
    }
  }

  // 4) Instantly lock onto & tune any hidden B-Side Phantom Broadcast in the room!
  if (room.phantomBroadcast && !room.phantomBroadcast.tuned) {
    completePhantomBroadcast(room.phantomBroadcast, state, audio, helpers);
  }

  return true;
}

function completePhantomBroadcast(pb, state, audio, helpers) {
  if (!pb || pb.tuned) return;
  pb.tuned = true;
  pb.progress = 1;
  pb.flareTimer = 3.2;
  if (state.vcr) state.vcr.phantomTunedCount = (state.vcr.phantomTunedCount || 0) + 1;
  state.tokens = (state.tokens || 0) + 8;
  if (state.runStats) state.runStats.score = (state.runStats.score || 0) + 450;
  if (state.meta) state.meta.tickets = (state.meta.tickets || 0) + 8;
  if (state.player) state.player.sanity = Math.min(100, state.player.sanity + 20);
  if (audio && audio.playPhantomTune) audio.playPhantomTune();
  if (helpers && helpers.spawnPopup) {
    helpers.spawnPopup(pb.x, pb.y - 18, "B-SIDE TUNED! +8¢ +8★", "#7cf6ff");
  }
  const b = pb.broadcast;
  if (helpers && helpers.showSubtitle && b) {
    helpers.showSubtitle(
      `* [{cyan}${b.ch}{/}] {gold}${b.title}{/}\n  ${b.line}\n  {mint}+8¢ TOKENS • +8★ TICKETS • +20 SANITY{/}`,
      6.4,
      false,
      "tape"
    );
  }
}

export function updateVcrDeck(dt, state, audio, helpers) {
  if (!state.vcr) state.vcr = createVcrDeckState();
  const vcr = state.vcr;

  // Smoothly ramp CRT tube power-on warmup and decay shader effects even during hitstop/dialogs
  vcr.powerFx = Math.min(1.0, (vcr.powerFx || 1.0) + dt * 4.4);
  vcr.degaussFx = Math.max(0, (vcr.degaussFx || 0) - dt * 0.92);
  vcr.degaussCd = Math.max(0, (vcr.degaussCd || 0) - dt);
  if (!vcr.rewinding) {
    vcr.rewindFx = Math.max(0, (vcr.rewindFx || 0) - dt * 3.8);
  }

  if (state.mode !== "playing" || state.paused || state.dialogPaused || !state.player || !state.currentRoom) {
    return false;
  }

  const pl = state.player;
  const room = state.currentRoom;
  const roomKey = `${room.gx},${room.gy}`;

  // Recharge << REW spool (boosted by PULSE Lv3 Twin Echo skill or rewind_buffer VHS mod!)
  const skMods = getSkillMods(state);
  const baseRewRate = (state.vhsMods && state.vhsMods.rewind_buffer) ? (1 / 8.5) : (1 / 16.0);
  const rechargeRate = baseRewRate * (skMods.rewSpeedMul || 1.0);
  if (!vcr.rewinding && vcr.charge < 1.0) {
    vcr.charge = Math.min(1.0, vcr.charge + dt * rechargeRate);
  }

  // Compute diegetic proximity radar (The Bacteria or unsmashed Mimic TV in same / adjacent room)
  let prox = 0;
  if (room.fakeExitTv && !room.fakeExitTv.smashed) prox = Math.max(prox, 2);
  const apexes = (state.dungeon && (state.dungeon.apexes || (state.dungeon.apex ? [state.dungeon.apex] : []))) || [];
  for (const a of apexes) {
    if (a.roomKey === roomKey) {
      prox = 2;
    } else if (a.roomKey) {
      const [ax, ay] = a.roomKey.split(",").map(Number);
      if (Math.abs(ax - room.gx) + Math.abs(ay - room.gy) <= 1) {
        prox = Math.max(prox, 1);
      }
    }
  }
  vcr.dangerProximity = prox;

  // Tape timecode advances normally—or creeps BACKWARD when danger is in the room!
  vcr.tapeClockSec = Math.max(0, (vcr.tapeClockSec || 0) + (prox === 2 ? -dt * 1.4 : dt));

  // Update active Static Splice Ghost (zaps enemies that chase through it!)
  if (vcr.spliceGhost) {
    vcr.spliceGhost.timer -= dt;
    if (vcr.spliceGhost.timer <= 0) {
      vcr.spliceGhost = null;
    } else if (vcr.spliceGhost.roomKey === roomKey) {
      for (const e of room.enemies || []) {
        if (e.hp <= 0 || vcr.spliceGhost.zappedIds.has(e)) continue;
        if (Math.hypot(e.x - vcr.spliceGhost.x, e.y - vcr.spliceGhost.y) < 28) {
          vcr.spliceGhost.zappedIds.add(e);
          e.blindTimer = Math.max(e.blindTimer || 0, 2.0);
          e.hitFlash = 0.3;
          if (helpers && helpers.spawnPopup) {
            helpers.spawnPopup(e.x, e.y - 14, "SPLICE ZAP!", "#7cf6ff");
          }
        }
      }
    }
  }

  // Update B-Side Phantom Broadcast tuning (shine Flashlight beam nearby to lock onto the UHF pocket!)
  if (room.phantomBroadcast) {
    const pb = room.phantomBroadcast;
    if (pb.flareTimer > 0) pb.flareTimer = Math.max(0, pb.flareTimer - dt);
    if (!pb.tuned) {
      const dist = Math.hypot(pl.x - pb.x, pl.y - pb.y);
      const reachMul = skMods.beamReachMul || 1.0;
      const beamOn = (pl.cranking || pl.battery > 12) && dist < 82 * reachMul;
      if (beamOn && (pl.cranking || dist < 48 * reachMul)) {
        pb.progress = Math.min(1, pb.progress + dt * (pl.cranking ? 1.35 : 0.72));
        if (pb.progress >= 1) {
          completePhantomBroadcast(pb, state, audio, helpers);
        }
      } else {
        pb.progress = Math.max(0, pb.progress - dt * 0.35);
      }
    }
  }

  // Active High-Speed Tape Rewind playback!
  if (vcr.rewinding) {
    const rw = vcr.rewinding;
    rw.elapsed += dt;
    const p = Math.min(1, rw.elapsed / rw.duration);
    const idx = Math.min(rw.path.length - 1, Math.floor(p * (rw.path.length - 1)));
    const frame = rw.path[idx];
    if (frame) {
      pl.x = frame.x;
      pl.y = frame.y;
      pl.dir = frame.dir || pl.dir;
      pl.vx = 0;
      pl.vy = 0;
    }
    vcr.rewindFx = Math.max(0.25, 1.0 - p * 0.45);
    if (p >= 1) {
      vcr.rewinding = null;
      vcr.buffer = [];
    }
    return true; // Signals main update loop to skip normal movement during rewind zip!
  }

  // Record rolling VHS Tape Buffer snapshot every 0.075s
  vcr.sampleTimer = (vcr.sampleTimer || 0) + dt;
  if (vcr.sampleTimer >= 0.075) {
    vcr.sampleTimer = 0;
    vcr.buffer.push({
      roomKey,
      x: pl.x,
      y: pl.y,
      hp: pl.hp,
      sanity: pl.sanity,
      dir: pl.dir,
      t: state.elapsed || 0,
    });
    if (vcr.buffer.length > 52) vcr.buffer.shift();
  }

  return false;
}

export function drawVcrRoomFX(ctx, room, state, time) {
  if (!room || !state || !state.vcr) return;
  const vcr = state.vcr;
  const roomKey = `${room.gx},${room.gy}`;

  // 1) Draw Hidden B-Side Phantom Broadcast Pocket
  if (room.phantomBroadcast) {
    const pb = room.phantomBroadcast;
    const x = ROOM_OX + pb.x;
    const y = ROOM_OY + pb.y;
    ctx.save();
    if (!pb.tuned) {
      const pulse = 0.55 + 0.45 * Math.sin(time * 6.5);
      // Faint floating VHS vertical tracking bars + UHF rings
      ctx.strokeStyle = pb.progress > 0.05 ? "rgba(124, 246, 255, 0.85)" : `rgba(124, 246, 255, ${0.28 + pulse * 0.22})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, 10 + pulse * 3, 0, Math.PI * 2);
      ctx.stroke();

      // Vertical snow static bars
      for (let i = -2; i <= 2; i++) {
        const h = 5 + ((Math.sin(time * 18 + i * 3.1) + 1) * 4);
        ctx.fillStyle = i % 2 === 0 ? "rgba(124, 246, 255, 0.65)" : "rgba(255, 224, 102, 0.55)";
        ctx.fillRect(Math.round(x + i * 3.5), Math.round(y - h / 2), 2, Math.round(h));
      }

      if (pb.progress > 0.04) {
        // Tuning lock progress bar!
        ctx.fillStyle = "rgba(10, 9, 14, 0.88)";
        ctx.fillRect(x - 16, y - 18, 32, 4);
        ctx.fillStyle = "#7cf6ff";
        ctx.fillRect(x - 15, y - 17, Math.round(30 * pb.progress), 2);
        ctx.font = "bold 5px monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#ffe888";
        ctx.fillText("TUNING B-SIDE...", x, y - 21);
      } else if (state.player && Math.hypot(state.player.x - pb.x, state.player.y - pb.y) < 92) {
        ctx.font = "bold 5px monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(124, 246, 255, 0.82)";
        ctx.fillText("B-SIDE SIGNAL [LIGHT]", x, y - 15);
      }
    } else if (pb.flareTimer > 0) {
      // Ghostly 1994 Phantom TV Memory materializing!
      const alpha = Math.min(1, pb.flareTimer * 0.6);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#0e2168";
      ctx.fillRect(x - 12, y - 10, 24, 17);
      ctx.strokeStyle = "#eef4ff";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(x - 12, y - 10, 24, 17);
      ctx.fillStyle = "#7cf6ff";
      ctx.font = "bold 5px monospace";
      ctx.textAlign = "center";
      ctx.fillText("▶ B-SIDE", x, y);
    }
    ctx.restore();
  }

  // 2) Draw Static Splice Ghost left behind by << REW
  if (vcr.spliceGhost && vcr.spliceGhost.roomKey === roomKey) {
    const sg = vcr.spliceGhost;
    const x = ROOM_OX + sg.x;
    const y = ROOM_OY + sg.y;
    ctx.save();
    const alpha = Math.min(0.9, sg.timer * 0.55);
    ctx.globalAlpha = alpha;
    const jitter = Math.sin(time * 48) * 1.6;
    ctx.strokeStyle = "#7cf6ff";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x - 7 + jitter, y - 11, 14, 20);
    ctx.strokeStyle = "#ff5c8a";
    ctx.strokeRect(x - 7 - jitter, y - 11, 14, 20);
    ctx.fillStyle = "rgba(124, 246, 255, 0.35)";
    ctx.fillRect(x - 5, y - 9, 10, 16);
    ctx.font = "bold 4.8px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#e8fcff";
    ctx.fillText("<< SPLICE", x, y - 14);
    ctx.restore();
  }

  // 3) Draw Rewind Trail Phosphor Echoes while rewinding!
  if (vcr.rewinding && vcr.rewinding.path.length > 1) {
    ctx.save();
    const path = vcr.rewinding.path;
    for (let i = 0; i < path.length; i += 3) {
      const pt = path[i];
      const px = ROOM_OX + pt.x;
      const py = ROOM_OY + pt.y;
      ctx.fillStyle = i % 6 === 0 ? "rgba(124, 246, 255, 0.55)" : "rgba(255, 92, 138, 0.45)";
      ctx.fillRect(Math.round(px - 4), Math.round(py - 6), 8, 12);
    }
    ctx.restore();
  }
}

export function drawVcrOsdOverlay(ctx, state, time, viewX, viewY, viewW, viewH) {
  if (!state || !state.vcr || state.mode !== "playing") return;
  const vcr = state.vcr;
  ctx.save();

  const sweepsUp = Boolean(state.addict && state.addict.sweepsActive);
  const ratingsUp = Boolean(state.addict && state.dungeon && state.dungeon.floorNum >= 1);
  const bossUp = Boolean(state.currentRoom && state.currentRoom.exitPortal && state.currentRoom.exitPortal.bossWave && !state.currentRoom.exitPortal.bossCleared);

  // 1) Active Sony Trinitron << REW On-Screen Tape Banner (offsets cleanly below Sweeps countdown!)
  if (vcr.rewinding || vcr.rewindFx > 0.25) {
    const rewY = viewY + (sweepsUp ? 30 : 8);
    ctx.fillStyle = "rgba(8, 18, 56, 0.86)";
    ctx.fillRect(viewX + 8, rewY, 92, 16);
    ctx.strokeStyle = "#eef4ff";
    ctx.lineWidth = 1;
    ctx.strokeRect(viewX + 8, rewY, 92, 16);
    ctx.font = "bold 8px monospace";
    ctx.textAlign = "left";
    ctx.fillStyle = Math.sin(time * 28) > 0 ? "#8cf8ff" : "#ffffff";
    ctx.fillText("<< REW  -00:02", viewX + 13, rewY + 11);
  }

  // 2) Active DEGAUSS Coil Indicator (offsets cleanly below Ratings Badge / Boss Bar!)
  if (vcr.degaussFx > 0.25) {
    const degY = viewY + (ratingsUp ? (bossUp ? 56 : 34) : 8);
    ctx.fillStyle = "rgba(18, 10, 26, 0.88)";
    ctx.fillRect(viewX + viewW - 86, degY, 78, 14);
    ctx.strokeStyle = "#ff8cf6";
    ctx.lineWidth = 1;
    ctx.strokeRect(viewX + viewW - 86, degY, 78, 14);
    ctx.font = "bold 7px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe888";
    ctx.fillText("DEGAUSS COIL", viewX + viewW - 47, degY + 10);
  }

  // 3) Diegetic 1994 Camcorder / VCR Timecode & Proximity Horror Radar (bottom-right of viewport)
  const sec = Math.floor(vcr.tapeClockSec || 0);
  const mm = String(Math.floor(sec / 60) % 60).padStart(2, "0");
  const ss = String(sec % 60).padStart(2, "0");
  const danger = vcr.dangerProximity || 0;
  const rx = viewX + viewW - 6;
  const ry = viewY + viewH - 6;

  ctx.textAlign = "right";
  ctx.font = "bold 6.5px monospace";
  if (danger === 2) {
    // Crimson CH-00 interference — Bacteria or Mimic TV is in THIS room!
    const flicker = Math.sin(time * 22) > -0.2;
    ctx.fillStyle = "rgba(24, 4, 10, 0.72)";
    ctx.fillRect(rx - 74, ry - 15, 76, 17);
    ctx.fillStyle = flicker ? "#ff4c6a" : "#ffe278";
    ctx.fillText(`CH-00 -00:${mm}:${ss}`, rx - 2, ry - 7);
    ctx.font = "bold 5.2px monospace";
    ctx.fillStyle = "rgba(255, 160, 175, 0.9)";
    ctx.fillText("SIGNAL CORRUPT!", rx - 2, ry - 1);
  } else if (danger === 1) {
    ctx.fillStyle = "rgba(14, 10, 12, 0.56)";
    ctx.fillRect(rx - 66, ry - 15, 68, 17);
    ctx.fillStyle = "#ffd866";
    ctx.fillText(`SP  00:${mm}:${ss}`, rx - 2, ry - 7);
    ctx.font = "bold 5px monospace";
    ctx.fillStyle = "rgba(255, 180, 96, 0.85)";
    ctx.fillText("STATIC NEARBY", rx - 2, ry - 1);
  } else {
    ctx.fillStyle = "rgba(8, 8, 12, 0.42)";
    ctx.fillRect(rx - 62, ry - 14, 64, 16);
    ctx.fillStyle = "rgba(235, 226, 198, 0.78)";
    ctx.fillText(`SP  00:${mm}:${ss}`, rx - 2, ry - 7);
    ctx.font = "bold 5px monospace";
    ctx.fillStyle = "rgba(180, 232, 212, 0.68)";
    const rewTxt = vcr.charge >= 0.99 ? "NOV 14 94 • REW" : `NOV 14 94 • ${Math.round(vcr.charge * 100)}%`;
    ctx.fillText(rewTxt, rx - 2, ry - 1);
  }

  ctx.restore();
}
