// EXT3 // BACKROOMS 99 — PHASE 2 ENGINE:
// VHS Floor Anomalies, Traveling Merchant "Gary from Facilities",
// Undertale-Style Mid-Game Flashback Cutscenes (LV03/LV10/LV20),
// Evolving Lobby Notes, Hazmat Suit Wardrobe, & Daily Seed Streak!

export const FLOOR_ANOMALIES = [
  {
    id: "golden_hour",
    code: "☀ GOLDEN HOUR",
    color: "#ffd866",
    tint: "rgba(255, 168, 52, 0.10)",
    desc: "Warm sunset tape bloom — 2x Brass Arcade Tokens on this floor!",
  },
  {
    id: "low_gravity",
    code: "🪐 LOW-G VHS",
    color: "#9ce8ff",
    tint: "rgba(110, 210, 255, 0.07)",
    desc: "Furniture bowling & Rubber Ducks sail 45% faster & farther!",
  },
  {
    id: "static_lightning",
    code: "⚡ STATIC STORM",
    color: "#ffe848",
    tint: "rgba(255, 240, 120, 0.05)",
    desc: "Periodic CRT lightning illuminates rooms & tops up your Crank Light!",
  },
  {
    id: "imp_swarm",
    code: "👾 IMP SURGE",
    color: "#ff74d8",
    tint: "rgba(255, 88, 210, 0.07)",
    desc: "+50% Arcade Score & bonus loot drops across the floor!",
  },
  {
    id: "neon_overdrive",
    code: "🌈 CHROMA BOOST",
    color: "#68ffaa",
    tint: "rgba(72, 255, 168, 0.06)",
    desc: "+14% Move Speed & faster Pulse recharge on this floor!",
  },
];

export function pickFloorAnomaly(floorNum, rng = Math.random) {
  if (floorNum === 0) return FLOOR_ANOMALIES[0]; // Always give Floor 00 the gorgeous warm Golden Hour vibe!
  return FLOOR_ANOMALIES[Math.floor(rng() * FLOOR_ANOMALIES.length)];
}

export const GARY_DEALS = [
  {
    id: "heart_tape",
    label: "TRADE 1 HEART → BOOTLEG VHS + 12★",
    desc: "Gary: \"Look, you got extra hearts. Hand one over and I'll slip you an unlisted Bootleg VHS Draft + 12 Arcade Tickets.\"",
  },
  {
    id: "sanity_loot",
    label: "TRADE 35 SANITY → 10¢ + 18★",
    desc: "Gary: \"Who needs calm nerves when you could have ten shiny quarters and eighteen Arcade Tickets?\"",
  },
  {
    id: "tokens_heart",
    label: "PAY 6¢ → +1 MAX HEART & FULL HEAL",
    desc: "Gary: \"Found an unopened Async Trauma Kit behind the boiler. Six tokens and it's yours.\"",
  },
  {
    id: "free_thermos",
    label: "FREE FACILITIES COFFEE (FULL LIGHT & SANITY)",
    desc: "Gary: \"Rough floor, huh? Here—on the house. Don't tell HR I'm still down here.\"",
  },
];

export function getGaryGreeting(state) {
  const mods = Object.keys(state.vhsMods || {});
  if (state.dog && state.dog.rescued) {
    return "* GARY FROM FACILITIES: \"Whoa—you actually found Milo's dog Biscuit?! He used to steal my lunch out of the breakroom.\"";
  }
  if (mods.includes("clown_cartridge")) {
    return "* GARY FROM FACILITIES: \"Are you the one launching squeaky rubber ducks at 60 mph down Corridor 4? Respect.\"";
  }
  if (mods.includes("static_pinball")) {
    return "* GARY FROM FACILITIES: \"Facilities asked me to write up whoever's bowling swivel chairs into monsters. I lost the clipboard.\"";
  }
  const fl = state.dungeon ? state.dungeon.floorNum : 0;
  return `* GARY FROM FACILITIES: "Welcome to Floor ${String(fl).padStart(2, "0")}. I've been on my 15-minute break since 1996. Wanna make a deal?"`;
}

export const HAZMAT_SKINS = [
  {
    id: "classic",
    name: "ASYNC YELLOW",
    color: "#ffd62e",
    filter: "none",
    cost: 0,
    unlockHint: "Classic standard-issue Backrooms hazmat suit.",
  },
  {
    id: "eva01",
    name: "EVA-01 UNIT",
    color: "#a85cff",
    filter: "hue-rotate(225deg) saturate(1.45)",
    cost: 20,
    secretKey: "anime_shrine",
    unlockHint: "Discover the Secret Anime Den off Bright Oaks Blvd (or unlock for 20★).",
  },
  {
    id: "vaporwave",
    name: "EXT3 VAPORWAVE",
    color: "#5ceeff",
    filter: "hue-rotate(155deg) saturate(1.55)",
    cost: 25,
    achKey: "fever_ignite",
    unlockHint: "Ignite Channel 99 FEVER OVERDRIVE (or unlock for 25★).",
  },
  {
    id: "gold777",
    name: "GOLDEN 777 VIP",
    color: "#ffe848",
    filter: "saturate(1.75) brightness(1.18) contrast(1.12)",
    cost: 30,
    achKey: "floor_05",
    unlockHint: "Reach Floor 05 Terror Hotel (or unlock for 30★).",
  },
  {
    id: "stealth",
    name: "VOID STEALTH",
    color: "#8ea8c8",
    filter: "saturate(0.16) brightness(0.56) contrast(1.45)",
    cost: 35,
    achKey: "floor_10",
    unlockHint: "Reach Floor 10 Bumper Crop (or unlock for 35★).",
  },
];

export function isSkinUnlocked(skin, meta) {
  if (!skin || skin.id === "classic") return true;
  if (!meta) return false;
  if (meta.unlockedSkins && meta.unlockedSkins[skin.id]) return true;
  if (skin.secretKey && meta.archive && meta.archive.secrets && meta.archive.secrets[skin.secretKey]) return true;
  if (skin.achKey && meta.achievements && meta.achievements[skin.achKey]) return true;
  return false;
}

export function getEquippedSkin(meta) {
  const id = (meta && meta.equippedSkin) || "classic";
  return HAZMAT_SKINS.find((s) => s.id === id) || HAZMAT_SKINS[0];
}

export function updateDailyStreak(meta, todayStr) {
  if (!meta || !todayStr) return { streak: 1, bonusTickets: 0, isNewDay: false };
  const last = meta.lastDailyDate || "";
  if (last === todayStr) {
    return { streak: meta.dailyStreak || 1, bonusTickets: 0, isNewDay: false };
  }
  // Check if yesterday matches!
  let nextStreak = 1;
  if (last) {
    const d1 = new Date(last + "T00:00:00Z");
    const d2 = new Date(todayStr + "T00:00:00Z");
    const diffDays = Math.round((d2 - d1) / 86400000);
    if (diffDays === 1) nextStreak = (meta.dailyStreak || 1) + 1;
  }
  meta.lastDailyDate = todayStr;
  meta.dailyStreak = nextStreak;
  const bonusTickets = nextStreak >= 3 ? 40 : nextStreak === 2 ? 25 : 15;
  meta.tickets = (meta.tickets || 0) + bonusTickets;
  return { streak: nextStreak, bonusTickets, isNewDay: true };
}

export function getEvolvingLobbyNote(meta) {
  const runs = (meta && meta.totalRuns) || 0;
  const best = (meta && meta.bestFloor) || 0;
  const hasAnime = Boolean(meta && meta.archive && meta.archive.secrets && meta.archive.secrets.anime_shrine);
  const hasPup = Boolean(meta && meta.archive && meta.archive.secrets && meta.archive.secrets.poodle_rescue);
  if (best >= 20) {
    return "* MILO'S GOLD STICKY NOTE (LOBBY): \"You broke the Floor 20 Master Lock! Biscuit's dog bed is officially VIP property in Room 1 now.\"";
  }
  if (hasAnime) {
    return "* MILO'S STICKY NOTE: \"Wait—you actually found my secret Evangelion room off Bright Oaks Blvd?! Please do not touch the orange Fanta cooler.\"";
  }
  if (hasPup) {
    return "* MILO'S STICKY NOTE: \"You found Biscuit on Floor 03! I set up his little blue dog bed right here in the Lobby whenever you start a run.\"";
  }
  if (runs >= 2) {
    return `* MILO'S STICKY NOTE (RUN #${runs + 1}): "Back on Floor 00 again? Don't sweat it—check Bright Oaks Blvd on your way to the Exit TV, and spend your ★ Tickets in the Shop!"`;
  }
  return "* MILO'S STICKY NOTE: \"Welcome to Channel EXT3. Grab 3 VHS Tapes, follow Route 399 south from Bright Oaks Blvd, and keep your crank light charged!\"";
}

// ===== 3 UNDERTALE-STYLE MID-GAME FLASHBACK TAPES (LV03, LV10, LV20!) =====
export const FLASHBACK_TAPES = {
  lv03: [
    {
      scene: "biscuit_lost",
      tag: "MEMORY REEL // NOVEMBER 1994",
      text: "The static parts. A tiny black-and-white poodle bolts straight through a glowing blue garage TV—chasing after Milo into the humming yellow dark...",
    },
    {
      scene: "biscuit_found",
      tag: "MEMORY REEL // BISCUIT FOUND ♥",
      text: "Milo left a trail of peanut-butter treats hoping someone kind would reach Biscuit first.\nBiscuit wags furiously—his nose can track Milo straight to Floor 04!",
    },
  ],
  lv10: [
    {
      scene: "memory_splice",
      tag: "MEMORY REEL // FLOOR 10",
      text: "Halfway down the spool, the Broadcaster's secret unravels. Bright Oaks Blvd... Navarre Beach... the Terror Hotel...\nCH-00 isn't inventing worlds—it's hoarding 1994 so nobody ever leaves.",
    },
    {
      scene: "memory_truth",
      tag: "MEMORY REEL // MILO IS STILL AWAKE",
      text: "Through the golden wheat static, Milo's voice breaks through: \"Gary jammed the repeater! Keep climbing to Floor 20—I'm locked inside the Master Deck!\"",
    },
  ],
  lv20: [
    {
      scene: "finale_1994",
      tag: "MASTER DECK SHATTERED // MILO FREED ★",
      text: "The Master Tape explodes in blinding cyan-gold phosphor! Static unspools like confetti—and Milo tumbles straight out into Biscuit's ecstatic leaps!",
    },
    {
      scene: "finale_unlock",
      tag: "ALL 99 CHANNELS OPEN // TRUE CORE ON LV99",
      text: "The Broadcaster's grip shatters across every floor! Levels 00–99 are now unlocked—dive all the way to Floor 99 to eject CH-00's True Core forever!",
    },
  ],
};

export function drawFlashbackScene(canvas, panel, time = 0) {
  if (!canvas || !panel) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.save();
  const sc = canvas.width / 384;
  ctx.setTransform(sc, 0, 0, sc, 0, 0);
  ctx.imageSmoothingEnabled = true;
  const W = 384;
  const H = canvas.height / sc;
  ctx.clearRect(0, 0, W, H);

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#1d140c");
  bg.addColorStop(0.65, "#2f2014");
  bg.addColorStop(1, "#120a06");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const pulse = 0.72 + 0.28 * Math.sin(time * 3.5);
  const cx = W / 2;
  const cy = H / 2;

  if (panel.scene === "biscuit_lost" || panel.scene === "biscuit_found") {
    const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 88);
    g.addColorStop(0, `rgba(255, 224, 130, ${0.58 * pulse})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(cx - 90, cy - 90, 180, 180);
    // Warm garage doorway + Biscuit + yellow hazmat explorer!
    ctx.fillStyle = "#5c3e24";
    ctx.fillRect(cx - 86, cy - 42, 46, 76);
    ctx.fillStyle = "#ffe888";
    ctx.fillRect(cx - 78, cy - 34, 30, 68);
    // Little poodle hopping happily!
    const hop = Math.abs(Math.sin(time * 8)) * -5;
    ctx.fillStyle = "#181822";
    ctx.beginPath(); ctx.arc(cx + 8, cy + 6 + hop, 5, 0, Math.PI * 2); ctx.arc(cx + 24, cy + 6 + hop, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f8faff";
    ctx.fillRect(cx + 8, cy + 8 + hop, 16, 14);
    ctx.beginPath(); ctx.arc(cx + 16, cy + hop, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ff68a8";
    ctx.font = "bold 14px monospace";
    ctx.textAlign = "center";
    ctx.fillText("♥", cx + 16, cy - 16 + hop);
    if (panel.scene === "biscuit_found") {
      // Yellow hazmat explorer kneeling beside Biscuit!
      ctx.fillStyle = "#f2c629";
      ctx.fillRect(cx + 46, cy - 10, 20, 32);
      ctx.fillStyle = "#161a24";
      ctx.fillRect(cx + 49, cy - 5, 14, 8);
      ctx.fillStyle = "#68f4ff";
      ctx.fillRect(cx + 52, cy - 2, 3, 3);
      ctx.fillRect(cx + 58, cy - 2, 3, 3);
    }
  } else if (panel.scene === "memory_splice" || panel.scene === "memory_truth") {
    // Unspooling golden VHS film strip showing Bright Oaks & Navarre Beach memories!
    ctx.fillStyle = "#18120e";
    ctx.fillRect(22, cy - 36, W - 44, 72);
    ctx.strokeStyle = "#ffd978";
    ctx.lineWidth = 2;
    ctx.strokeRect(22, cy - 36, W - 44, 72);
    // 3 glowing memory frames on the VHS tape!
    const frames = [
      { x: 46, col: "#2e7a48", lbl: "BR. OAKS" },
      { x: 152, col: "#24b8b0", lbl: "NAVARRE" },
      { x: 258, col: "#7c36ee", lbl: "EXT3 TV" },
    ];
    for (const f of frames) {
      ctx.fillStyle = f.col;
      ctx.fillRect(f.x, cy - 24, 80, 48);
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fillRect(f.x, cy + 8, 80, 16);
      ctx.font = "bold 9px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff4d2";
      ctx.fillText(f.lbl, f.x + 40, cy + 19);
    }
  } else {
    // Master Tape Finale: Glowing cyan-gold Trinitron bursting open with rainbow rays!
    const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 140);
    g.addColorStop(0, `rgba(118, 252, 255, ${0.72 * pulse})`);
    g.addColorStop(0.5, `rgba(255, 224, 78, ${0.38 * pulse})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center";
    ctx.font = "bold 20px monospace";
    ctx.fillStyle = "#ffe866";
    ctx.fillText("★ MASTER TAPE UNLOCKED ★", cx, cy - 6);
    ctx.font = "bold 10px monospace";
    ctx.fillStyle = "#9cfaff";
    ctx.fillText("LEVELS 00–99 OPEN • OVERCLOCK MODE READY", cx, cy + 18);
  }

  ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
  for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
  ctx.strokeStyle = "rgba(255, 214, 128, 0.5)";
  ctx.lineWidth = 2;
  ctx.strokeRect(2, 2, W - 4, H - 4);
  ctx.restore();
}
