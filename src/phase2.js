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
    unlockHint: "Classic yellow rain parka.",
  },
  {
    id: "crimson",
    name: "CRIMSON RESCUE",
    color: "#ff4458",
    filter: "hue-rotate(-42deg) saturate(1.45)",
    cost: 12,
    unlockHint: "Emergency red rescue coat.",
  },
  {
    id: "ranger",
    name: "FOREST RANGER",
    color: "#52d878",
    filter: "hue-rotate(68deg) saturate(1.25)",
    cost: 15,
    unlockHint: "Deep pine survival parka.",
  },
  {
    id: "eva01",
    name: "EVA-01 VIOLET",
    color: "#a85cff",
    filter: "hue-rotate(225deg) saturate(1.45)",
    cost: 20,
    secretKey: "anime_shrine",
    unlockHint: "Find the Anime Den or buy with ★.",
  },
  {
    id: "vaporwave",
    name: "VAPORWAVE CYAN",
    color: "#5ceeff",
    filter: "hue-rotate(155deg) saturate(1.55)",
    cost: 25,
    achKey: "fever_ignite",
    unlockHint: "Trigger Fever Overdrive or buy with ★.",
  },
  {
    id: "sakura",
    name: "SAKURA BLUSH",
    color: "#ff8cc8",
    filter: "hue-rotate(278deg) saturate(1.35) brightness(1.08)",
    cost: 28,
    unlockHint: "Pastel neon rose jacket.",
  },
  {
    id: "gold777",
    name: "GOLDEN 777 VIP",
    color: "#ffe848",
    filter: "saturate(1.8) brightness(1.18) contrast(1.12)",
    cost: 32,
    achKey: "floor_05",
    unlockHint: "Reach Floor 05 or buy with ★.",
  },
  {
    id: "stealth",
    name: "MIDNIGHT STEALTH",
    color: "#8ea8c8",
    filter: "saturate(0.16) brightness(0.56) contrast(1.45)",
    cost: 40,
    achKey: "floor_10",
    unlockHint: "Reach Floor 10 or buy with ★.",
  },
];

// Purchasable Colored Aura Upgrades for Ruffles (gives clear visual color + simple perk!)
export const RUFFLES_AURAS = [
  {
    id: "warm",
    name: "WARM LANTERN",
    color: "#ffe49e",
    ring: "rgba(255, 232, 168, 0.45)",
    cost: 0,
    perk: "Default soft golden glow around Ruffles.",
  },
  {
    id: "cobalt",
    name: "COBALT WARD",
    color: "#52e4ff",
    ring: "rgba(82, 228, 255, 0.58)",
    cost: 15,
    perk: "Electric blue aura • 20% faster Zoomies recharge.",
  },
  {
    id: "emerald",
    name: "EMERALD CALM",
    color: "#58ff9c",
    ring: "rgba(88, 255, 156, 0.56)",
    cost: 20,
    perk: "Mint green aura • Slowly restores Sanity near Ruffles.",
  },
  {
    id: "solar",
    name: "SOLAR GOLD",
    color: "#ffe248",
    ring: "rgba(255, 226, 72, 0.62)",
    cost: 25,
    perk: "Bright gold aura • +40% wider glow in dark rooms.",
  },
  {
    id: "sakura",
    name: "SAKURA HEART",
    color: "#ff78be",
    ring: "rgba(255, 120, 190, 0.62)",
    cost: 30,
    perk: "Pink heart aura • Petting Ruffles heals +12 Sanity & +1¢.",
  },
  {
    id: "prism",
    name: "PRISM STAR",
    color: "#ff9ce8",
    ring: "rgba(124, 246, 255, 0.68)",
    cost: 45,
    rainbow: true,
    perk: "Rainbow aura • Combines every Ruffles aura perk!",
  },
];

export function isAuraUnlocked(aura, meta) {
  if (!aura || aura.id === "warm") return true;
  if (!meta) return false;
  return Boolean(meta.unlockedAuras && meta.unlockedAuras[aura.id]);
}

export function getEquippedAura(meta) {
  const id = (meta && meta.equippedAura) || "warm";
  return RUFFLES_AURAS.find((a) => a.id === id) || RUFFLES_AURAS[0];
}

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
    return "* MILO'S NOTE: \"Wait—you found the bootleg Evangelion den behind Brighton Oaks?! Whatever you do, don't ask what's in the orange cooler.\"";
  }
  if (hasPup) {
    return "* MILO'S NOTE: \"You found Ruffles! Pulled his favorite blue bed straight into the Lobby so he's got home base.\"";
  }
  if (runs >= 2) {
    return `* MILO'S NOTE (TAKE #${runs + 1}): "Dumped back in the Lobby? Shake it off—cash your ★ Tickets and check Route 399 south of Brighton Oaks."`;
  }
  return "* MILO'S NOTE: \"Three VHS Reels crack the Exit TV. Keep your flashlight fed, and trust nothing that smiles from inside glass.\"";
}

// ===== 3 GRAPHIC-NOVEL MID-GAME FLASHBACK TAPES (LV03, LV10, LV20!) =====
export const FLASHBACK_TAPES = {
  lv03: [
    {
      scene: "biscuit_lost",
      tag: "MEMORY REEL // HOURS EARLIER (FLOOR 03)",
      text: "When the breakers blew, your friend MILO shoved Ruffles into a taped supply box with poked air-holes—hiding his best friend before the monster cornered the hall.",
    },
    {
      scene: "biscuit_found",
      tag: "MEMORY REEL // RUFFLES FOUND ♥",
      text: "Hours in the dark—waiting for someone kind to find the shaking box. The moment YOUR yellow parka lifts the lid, Ruffles locks onto Milo's trail toward Floor 04!",
    },
  ],
  lv10: [
    {
      scene: "memory_splice",
      tag: "MEMORY REEL // FLOOR 10",
      text: "Brighton Oaks Blvd. Navarre Beach. The Backrooms.\nCH-00 isn't inventing worlds—it's hoarding 1994 in amber so nobody ever grows up and walks out.",
    },
    {
      scene: "memory_truth",
      tag: "MEMORY REEL // MILO'S VOICE",
      text: "Through crackling Walkman static: \"Gary jammed the repeater! Keep climbing to Floor 20—I'm still banging on the glass inside the Master Deck!\"",
    },
  ],
  lv20: [
    {
      scene: "finale_1994",
      tag: "MASTER DECK SHATTERED // MILO FREED ★",
      text: "The Master Tape blows apart in blinding cyan-gold sparks! Your friend Milo tumbles straight onto dry floor into Ruffles's airborne tackles!",
    },
    {
      scene: "finale_unlock",
      tag: "ALL 99 CHANNELS OPEN // LV99 TRUE CORE",
      text: "The broadcast lock snaps clean! All 99 floors stand open—hunt CH-00's True Core on Floor 99 and switch the signal off forever.",
    },
  ],
};

// High-craft Graphic-Novel Helper: Curly Chocolate-and-White Parti Poodle Ruffles!
function drawIllustratedRuffles(ctx, x, y, sc = 1, time = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);
  // Fluffy white poodle legs
  ctx.fillStyle = "#f2eee6"; ctx.strokeStyle = "#09080f"; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(-10, 4, 5, 11, 2); ctx.roundRect(4, 4, 5, 11, 2); ctx.fill(); ctx.stroke();
  // Curly white chest & body + tail puff
  const bodyPuffs = [[-13, -1, 5.5], [-6, 1, 7.5], [3, 1, 8], [10, 0, 6.5]];
  ctx.fillStyle = "#f6f2ea";
  for (const [px, py, r] of bodyPuffs) { ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  // Signature chocolate-brown saddle patch across back!
  ctx.fillStyle = "#76513b";
  ctx.beginPath(); ctx.ellipse(-2, -2, 8.5, 5.8, -0.1, 0, Math.PI * 2); ctx.fill();
  // Black collar + shiny red star ID tag!
  ctx.fillStyle = "#12131c"; ctx.fillRect(6, -1, 7, 3);
  ctx.fillStyle = "#e82c3e";
  ctx.beginPath(); ctx.arc(11, 4.5, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Curly chocolate-brown poodle head + floppy curly ears!
  ctx.fillStyle = "#5c3c28";
  ctx.beginPath(); ctx.arc(6, -9, 5.5, 0, Math.PI * 2); ctx.arc(17, -8, 5.0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#7d563f";
  ctx.beginPath(); ctx.arc(11, -13, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Fluffy white snout + shiny dark nose & bright eyes
  ctx.fillStyle = "#f8f4ed";
  ctx.beginPath(); ctx.ellipse(15, -9, 5.2, 3.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#121018";
  ctx.beginPath(); ctx.arc(18.5, -10, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(12.2, -12.5, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.fillRect(11.6, -13.3, 0.9, 0.9);
  ctx.restore();
}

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

  const pulse = 0.72 + 0.28 * Math.sin(time * 3.5);
  const cx = W / 2;
  const cy = H / 2;

  if (panel.scene === "biscuit_lost" || panel.scene === "biscuit_found") {
    // Rich moody Electrical Station corridor perspective backdrop (NOT a plain brown void!)
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0b1420");
    bg.addColorStop(0.55, "#18283a");
    bg.addColorStop(1, "#090d14");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Architectural concrete pillars & industrial conduit pipes with electric blue rim light!
    ctx.fillStyle = "#121d2b";
    ctx.fillRect(24, 0, 44, H);
    ctx.fillRect(W - 68, 0, 44, H);
    ctx.fillStyle = "rgba(84, 224, 255, 0.16)";
    ctx.fillRect(66, 0, 3, H);
    ctx.fillRect(W - 70, 0, 3, H);
    // Perspective tiled floor lines
    ctx.fillStyle = "#141d28";
    ctx.fillRect(0, H * 0.64, W, H * 0.36);
    ctx.strokeStyle = "rgba(82, 200, 236, 0.18)";
    ctx.lineWidth = 1;
    for (let x = -40; x <= W + 40; x += 48) {
      ctx.beginPath(); ctx.moveTo(cx + (x - cx) * 0.45, H * 0.64); ctx.lineTo(x, H); ctx.stroke();
    }

    // Warm golden flashlight / overhead bulb pool illuminating the cardboard box!
    const g = ctx.createRadialGradient(cx, cy + 8, 8, cx, cy + 8, 125);
    g.addColorStop(0, `rgba(255, 228, 146, ${0.42 * pulse})`);
    g.addColorStop(0.55, "rgba(110, 198, 228, 0.14)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Detailed 3D Corrugated Cardboard Box with packing tape, red FRAGILE band & open flaps!
    const bx = cx - 42;
    const by = cy + 8;
    ctx.fillStyle = "rgba(4, 6, 12, 0.65)";
    ctx.beginPath(); ctx.ellipse(bx, by + 32, 46, 11, 0, 0, Math.PI * 2); ctx.fill();
    const boxG = ctx.createLinearGradient(bx - 36, by - 16, bx + 36, by + 30);
    boxG.addColorStop(0, "#d49b5c");
    boxG.addColorStop(0.6, "#a8723c");
    boxG.addColorStop(1, "#66401e");
    ctx.fillStyle = boxG;
    ctx.strokeStyle = "#08070c";
    ctx.lineWidth = 2;
    ctx.fillRect(bx - 34, by - 12, 68, 42);
    ctx.strokeRect(bx - 34, by - 12, 68, 42);
    // Open angled flaps
    ctx.fillStyle = "#e0ad70";
    ctx.beginPath(); ctx.moveTo(bx - 34, by - 12); ctx.lineTo(bx - 52, by - 26); ctx.lineTo(bx - 6, by - 26); ctx.lineTo(bx - 2, by - 12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx + 34, by - 12); ctx.lineTo(bx + 52, by - 26); ctx.lineTo(bx + 6, by - 26); ctx.lineTo(bx + 2, by - 12); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Red FRAGILE stripe & poked air holes!
    ctx.fillStyle = "#d43242"; ctx.fillRect(bx - 32, by + 16, 64, 6);
    ctx.fillStyle = "#18100c";
    ctx.beginPath(); ctx.arc(bx - 16, by + 2, 3.2, 0, Math.PI * 2); ctx.arc(bx + 16, by + 2, 3.2, 0, Math.PI * 2); ctx.fill();

    if (panel.scene === "biscuit_lost") {
      // MILO (green flannel, messy brown hair, yellow Walkman) tucking Ruffles safely into the box!
      const mx = cx + 52;
      const my = cy + 6;
      // Milo's green flannel jacket & jeans
      ctx.fillStyle = "#2b426e"; ctx.strokeStyle = "#08070d"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(mx - 14, my + 8, 28, 26, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#2e6b48";
      ctx.beginPath(); ctx.roundRect(mx - 18, my - 24, 36, 36, 8); ctx.fill(); ctx.stroke();
      // Flannel plaid lines
      ctx.strokeStyle = "rgba(12, 32, 20, 0.55)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(mx - 16, my - 10); ctx.lineTo(mx + 16, my - 10); ctx.moveTo(mx, my - 22); ctx.lineTo(mx, my + 10); ctx.stroke();
      // Yellow Walkman clipped at hip
      ctx.fillStyle = "#f2c629"; ctx.fillRect(mx + 8, my + 4, 10, 12); ctx.strokeRect(mx + 8, my + 4, 10, 12);
      // Milo's head + messy brown hair
      ctx.fillStyle = "#ecc4a4"; ctx.strokeStyle = "#08070d"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(mx, my - 35, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#4d2f1a";
      ctx.beginPath(); ctx.arc(mx, my - 39, 13.5, Math.PI, Math.PI * 2); ctx.fill();
      // Ruffles peeking bravely out of the taped box!
      drawIllustratedRuffles(ctx, bx - 4, by - 14 + Math.sin(time * 5) * 1.5, 1.35, time);
      ctx.fillStyle = "#ffe888"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
      ctx.fillText("MILO (YOUR FRIEND)", mx, my + 45);
    } else {
      // YOU (hooded yellow rain parka & round cyan goggles!) kneeling as curly Ruffles leaps happily out!
      const hop = Math.abs(Math.sin(time * 7.5)) * -9;
      drawIllustratedRuffles(ctx, bx + 18, by - 16 + hop, 1.55, time);
      // Floating warm pink hearts
      ctx.fillStyle = "#ff68a8"; ctx.font = "bold 15px monospace"; ctx.textAlign = "center";
      ctx.fillText("♥", bx + 22, by - 46 + hop);
      // Detailed organic hooded yellow rain parka explorer kneeling beside box!
      const hx = cx + 64;
      const hy = cy + 12;
      const parkaG = ctx.createLinearGradient(hx - 20, hy - 34, hx + 22, hy + 30);
      parkaG.addColorStop(0, "#ffe066"); parkaG.addColorStop(0.55, "#e09f24"); parkaG.addColorStop(1, "#7d4c10");
      ctx.fillStyle = parkaG; ctx.strokeStyle = "#08070d"; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(hx - 18, hy - 18); ctx.quadraticCurveTo(hx, hy - 26, hx + 18, hy - 18);
      ctx.quadraticCurveTo(hx + 24, hy + 6, hx + 20, hy + 30);
      ctx.lineTo(hx - 22, hy + 30); ctx.quadraticCurveTo(hx - 24, hy + 6, hx - 18, hy - 18);
      ctx.fill(); ctx.stroke();
      // Soft rounded yellow parka hood & twin round glowing cyan goggles!
      ctx.beginPath(); ctx.arc(hx - 2, hy - 32, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#16141e"; ctx.beginPath(); ctx.ellipse(hx - 6, hy - 31, 9, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#66ecff";
      ctx.beginPath(); ctx.arc(hx - 10, hy - 31, 3.6, 0, Math.PI * 2); ctx.arc(hx - 2, hy - 31, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#7cf6ff"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
      ctx.fillText("YOU (YELLOW PARKA)", hx, hy + 44);
    }
  } else if (panel.scene === "memory_splice" || panel.scene === "memory_truth") {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#120c18"); bg.addColorStop(1, "#09060e");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#18120e";
    ctx.fillRect(22, cy - 36, W - 44, 72);
    ctx.strokeStyle = "#ffd978";
    ctx.lineWidth = 2;
    ctx.strokeRect(22, cy - 36, W - 44, 72);
    const frames = [
      { x: 46, col: "#2e7a48", lbl: "BRIGHTON OAKS" },
      { x: 152, col: "#24b8b0", lbl: "NAVARRE" },
      { x: 258, col: "#7c36ee", lbl: "EXT3 TV" },
    ];
    for (const f of frames) {
      ctx.fillStyle = f.col;
      ctx.fillRect(f.x, cy - 24, 80, 48);
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fillRect(f.x, cy + 8, 80, 16);
      ctx.font = "bold 8px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff4d2";
      ctx.fillText(f.lbl, f.x + 40, cy + 19);
    }
  } else {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#141024"); bg.addColorStop(1, "#090612");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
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
