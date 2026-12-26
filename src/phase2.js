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
    desc: "Gary: \"Look, you've got spare pulse to burn. Slide me one Heart and I'll pass you an unlisted Bootleg VHS Draft plus 12 Arcade Tickets under the table.\"",
  },
  {
    id: "sanity_loot",
    label: "TRADE 35 SANITY → 10¢ + 18★",
    desc: "Gary: \"Peace of mind is overrated. Trade thirty-five points of composure for ten brass quarters and eighteen Arcade Tickets.\"",
  },
  {
    id: "tokens_heart",
    label: "PAY 6¢ → +1 MAX HEART & FULL HEAL",
    desc: "Gary: \"Pulled a factory-sealed Async Trauma Kit out from behind Boiler 4. Six tokens, no paperwork.\"",
  },
  {
    id: "free_thermos",
    label: "FREE FACILITIES COFFEE (FULL LIGHT & SANITY)",
    desc: "Gary: \"Long floor, huh? Pour yourself a cup—burnt since '94, hits like jumper cables. Don't tell HR.\"",
  },
];

export function getGaryGreeting(state) {
  const mods = Object.keys(state.vhsMods || {});
  if (state.dog && state.dog.rescued) {
    return "* GARY FROM FACILITIES: \"Well I'll be—you actually found Milo's curly menace Ruffles. Stole half my ham-and-Swiss off a clipboard last Tuesday.\"";
  }
  if (mods.includes("clown_cartridge")) {
    return "* GARY FROM FACILITIES: \"So you're the lunatic firing squeaky waterfowl down Corridor 4 at highway speed. Quietly rooting for you.\"";
  }
  if (mods.includes("static_pinball")) {
    return "* GARY FROM FACILITIES: \"Facilities ordered me to write up whoever's bowling swivel chairs into monsters. Terrible shame—I lost my pen.\"";
  }
  const fl = state.dungeon ? state.dungeon.floorNum : 0;
  return `* GARY FROM FACILITIES: "Floor ${String(fl).padStart(2, "0")}. Technically been on my fifteen-minute union break since April of '96. Care to barter?"`;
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
    return "* MILO'S NOTE: \"You cracked Floor 20 wide open. Ruffles's dog bed in Room 1 is now legally protected landmark property.\"";
  }
  if (hasAnime) {
    return "* MILO'S NOTE: \"Wait—you found the bootleg Evangelion den behind Bright Oaks?! Whatever you do, don't ask what's in the orange cooler.\"";
  }
  if (hasPup) {
    return "* MILO'S NOTE: \"You brought Ruffles back! Pulled his favorite blue bed straight into the Lobby so he's got home base.\"";
  }
  if (runs >= 2) {
    return `* MILO'S NOTE (TAKE #${runs + 1}): "Dumped back in the Lobby? Shake it off—cash your ★ Tickets and check Route 399 south of Bright Oaks."`;
  }
  return "* MILO'S NOTE: \"Three VHS Reels crack the Exit TV. Keep your flashlight fed, and trust nothing that smiles from inside glass.\"";
}

// ===== 3 UNDERTALE-STYLE MID-GAME FLASHBACK TAPES (LV03, LV10, LV20!) =====
export const FLASHBACK_TAPES = {
  lv03: [
    {
      scene: "biscuit_lost",
      tag: "MEMORY REEL // NOVEMBER 1994",
      text: "The snow parts like curtains. Eleven pounds of curly chocolate-and-white fur vaults straight into a howling garage TV—refusing to let Milo go alone...",
    },
    {
      scene: "biscuit_found",
      tag: "MEMORY REEL // RUFFLES FOUND ♥",
      text: "Milo dropped a trail of peanut-butter bones praying someone kind would beat the dark to him.\nRuffles's nose snaps upward—he's got Milo's scent two stairwells up on Floor 04.",
    },
  ],
  lv10: [
    {
      scene: "memory_splice",
      tag: "MEMORY REEL // FLOOR 10",
      text: "Bright Oaks Blvd. Navarre Beach. The Terror Hotel.\nCH-00 isn't inventing worlds—it's hoarding 1994 in amber so nobody ever grows up and walks out.",
    },
    {
      scene: "memory_truth",
      tag: "MEMORY REEL // MILO'S VOICE",
      text: "Through wheat-field hiss: \"Gary jammed the repeater! Keep climbing to Floor 20—I'm still banging on the glass inside the Master Deck!\"",
    },
  ],
  lv20: [
    {
      scene: "finale_1994",
      tag: "MASTER DECK SHATTERED // MILO FREED ★",
      text: "The Master Tape blows apart in blinding cyan-gold sparks! Milo tumbles straight onto dry floor into Ruffles's airborne tackles!",
    },
    {
      scene: "finale_unlock",
      tag: "ALL 99 CHANNELS OPEN // LV99 TRUE CORE",
      text: "The broadcast lock snaps clean! All 99 floors stand open—hunt CH-00's True Core on Floor 99 and switch the signal off forever.",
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
    // Warm garage doorway + Ruffles + yellow hazmat explorer!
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
      // Yellow hazmat explorer kneeling beside Ruffles!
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
