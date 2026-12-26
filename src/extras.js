// EXT3 // BACKROOMS 99 — Expanded CRT Floor Map, VHS Archive Compendium,
// Daily Seed Generator, Shareable Run Cards, & Mobile Ergonomics Settings.

import { ACHIEVEMENTS, TAPE_FUSIONS, VHS_MODS } from "./overdrive.js";

export const AUTOSAVE_KEY = "ext3_autosave_v1";
export const ERGO_KEY = "ext3_ergo_v1";

export const ARCHIVE_SECRETS = [
  { id: "bright_oaks", name: "BRIGHT OAKS BLVD", tag: "LV00 SAFE", desc: "A suburban cul-de-sac with riderless bikes, four wild neighbors, a farting pet bear, and goats in the woods." },
  { id: "anime_shrine", name: "ANIME DEN // EVA-01", tag: "LV00 SECRET", desc: "Hidden room off Bright Oaks Blvd stuffed with neon waifu scrolls, a 6-ft Evangelion cutout, and orange LCL Fanta." },
  { id: "poodle_rescue", name: "RUFFLES ♥", tag: "LV03 COMPANION", desc: "Rescued Milo's fearless curly chocolate-and-white poodle! Follows you across every floor, glows in the dark, and swims!" },
  { id: "navarre_beach", name: "NAVARRE BEACH, FL", tag: "LV07 SET-PIECE", desc: "White sugar sand, wooden fishing pier, and emerald Florida water where you swim under the causeway bridge." },
  { id: "boss_05", name: "HOTEL AMBUSH", tag: "LV05 CLIMAX", desc: "Survived the Terror Hotel Signal Lockdown on Floor 05!" },
  { id: "boss_10", name: "HARVEST STORM", tag: "LV10 CLIMAX", desc: "Survived the Bumper Crop Static Storm on Floor 10!" },
  { id: "boss_15", name: "CORE OVERLOAD", tag: "LV15 CLIMAX", desc: "Survived the Futuristic Halls Core Breach on Floor 15!" },
  { id: "boss_20", name: "EXT3 ARCHIVE CLASH", tag: "LV20 FINALE", desc: "Conquered the Floor 20 Finale and unlocked ALL 00–99 levels!" },
  { id: "easter_egg", name: "WHIMSICAL RELIC", tag: "HIDDEN EGG", desc: "Found a hidden Backrooms Easter Egg (rubber duck, plush dino, gramophone, paper boat, or sticky note)." },
  { id: "bear_fart", name: "THE FARTING BEAR", tag: "BRIGHT OAKS", desc: "Pet the Hoodie Kid's chunky pet bear and heard its symphony of three distinct farts." },
];

export function loadErgo() {
  try {
    const raw = localStorage.getItem(ERGO_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        leftHanded: Boolean(p.leftHanded),
        btnSize: ["compact", "std", "large"].includes(p.btnSize) ? p.btnSize : "std",
      };
    }
  } catch {}
  return { leftHanded: false, btnSize: "std" };
}

export function saveErgo(ergo) {
  try { localStorage.setItem(ERGO_KEY, JSON.stringify(ergo)); } catch {}
}

export function getDailySeedInfo() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const dateStr = `${y}-${m}-${d}`;
  // Deterministic FNV-style hash of YYYY-MM-DD
  let h = 2166136261 >>> 0;
  for (let i = 0; i < dateStr.length; i++) {
    h ^= dateStr.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return { dateStr, seed: (h >>> 0) || 19990707 };
}

export function buildShareCardText(state) {
  const floor = state.dungeon ? state.dungeon.floorNum : 0;
  const best = (state.meta && state.meta.bestFloor) || floor;
  const score = (state.runStats && state.runStats.score) || 0;
  const peak = (state.runStats && state.runStats.maxCombo) || 0;
  const strikes = (state.runStats && state.runStats.strikes) || 0;
  const imps = (state.runStats && state.runStats.imps) || 0;
  const streak = (state.meta && state.meta.dailyStreak) || 0;
  const modeTag = state.dailyDate
    ? `⚡ DAILY SEED (${state.dailyDate})${streak > 0 ? ` • 🔥 ${streak}-DAY STREAK` : ""}`
    : "📼 STANDARD ARCHIVE RUN";
  const status = state.mode === "victory" ? "🏆 ESCAPED LEVEL 99!" : `📺 REACHED LV${String(floor).padStart(2, "0")}`;
  return [
    `EXT3 // BACKROOMS 99`,
    `${status} (Best: LV${String(best).padStart(2, "0")}) • SCORE: ${score.toLocaleString()}`,
    `${modeTag}`,
    `🔥 Peak Combo: ${peak} • 🎳 Strikes: ${strikes} • 👾 Imps: ${imps}`,
    `Play free on phone or desktop: https://silverfoxhq.github.io/ext3-backrooms/`,
  ].join("\n");
}

// Crisp CRT Blueprint Floor Map with hallway connectors & room icons!
export function renderFloorBlueprint(canvas, state, time = 0) {
  if (!canvas || !state || !state.dungeon) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  // Blueprint dark grid backdrop
  ctx.fillStyle = "#060b18";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(82, 224, 255, 0.08)";
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 20) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y < H; y += 20) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  const rooms = state.dungeon.rooms;
  const cur = state.currentRoom;
  const apexKeys = new Set((state.dungeon.apexes || (state.dungeon.apex ? [state.dungeon.apex] : [])).map((a) => a.roomKey));
  const allTapesReady = state.tapesCollected >= state.totalTapes;

  // Compute bounds of visible rooms so the entire floor centers cleanly!
  const visible = [];
  for (const r of rooms.values()) {
    const neighborVisited =
      rooms.get(`${r.gx + 1},${r.gy}`)?.visited ||
      rooms.get(`${r.gx - 1},${r.gy}`)?.visited ||
      rooms.get(`${r.gx},${r.gy + 1}`)?.visited ||
      rooms.get(`${r.gx},${r.gy - 1}`)?.visited;
    const revealExit = allTapesReady && r.role === "exit";
    if (r.visited || neighborVisited || revealExit) visible.push(r);
  }
  if (visible.length === 0) return;

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const r of visible) {
    minX = Math.min(minX, r.gx); maxX = Math.max(maxX, r.gx);
    minY = Math.min(minY, r.gy); maxY = Math.max(maxY, r.gy);
  }
  const spanX = Math.max(1, maxX - minX + 1);
  const spanY = Math.max(1, maxY - minY + 1);
  const stepX = Math.min(82, Math.floor((W - 64) / spanX));
  const stepY = Math.min(58, Math.floor((H - 54) / spanY));
  const cellW = Math.max(36, Math.round(stepX * 0.72));
  const cellH = Math.max(26, Math.round(stepY * 0.68));
  const midGx = (minX + maxX) / 2;
  const midGy = (minY + maxY) / 2;
  const toScreen = (gx, gy) => ({
    x: Math.round(W / 2 + (gx - midGx) * stepX),
    y: Math.round(H / 2 + (gy - midGy) * stepY),
  });

  // 1. Draw glowing doorway corridor connections first!
  const visSet = new Set(visible.map((r) => `${r.gx},${r.gy}`));
  ctx.strokeStyle = "rgba(116, 236, 255, 0.55)";
  ctx.lineWidth = 4;
  for (const r of visible) {
    const p1 = toScreen(r.gx, r.gy);
    for (const [k, dx, dy] of [["E", 1, 0], ["S", 0, 1]]) {
      if (!r.doors[k]) continue;
      const nk = `${r.gx + dx},${r.gy + dy}`;
      if (!visSet.has(nk)) continue;
      const p2 = toScreen(r.gx + dx, r.gy + dy);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
  }

  // 2. Draw each room box + crisp label icon!
  for (const r of visible) {
    const p = toScreen(r.gx, r.gy);
    const rx = Math.round(p.x - cellW / 2);
    const ry = Math.round(p.y - cellH / 2);
    const key = `${r.gx},${r.gy}`;
    const hasTape = r.pickups && r.pickups.some((pk) => pk.type === "tape" && !pk.collected);
    const hasPup = r.rescueDog && !r.rescueDog.rescued;
    const hasUpg = r.upgradePedestal && !r.upgradePedestal.collected;

    let fill = "rgba(42, 54, 78, 0.85)";
    let border = "rgba(130, 178, 214, 0.65)";
    let tag = r.id;

    if (!r.visited) {
      fill = "rgba(24, 34, 52, 0.55)";
      border = "rgba(92, 138, 178, 0.48)";
      tag = allTapesReady && r.role === "exit" ? "EXIT TV" : "???";
      if (allTapesReady && r.role === "exit") { fill = "rgba(255, 198, 56, 0.34)"; border = "#ffe848"; }
    } else if (r === cur) {
      fill = "rgba(255, 224, 72, 0.32)";
      border = "#ffe848";
      tag = "YOU";
    } else if (r.role === "exit") {
      fill = "rgba(255, 154, 48, 0.32)";
      border = "#ffaa33";
      tag = "EXIT TV";
    } else if (r.specialRoom === "bright_oaks") {
      fill = "rgba(56, 212, 118, 0.28)";
      border = "#5effa8";
      tag = "BR.OAKS";
    } else if (r.specialRoom === "anime_shrine") {
      fill = "rgba(255, 92, 232, 0.32)";
      border = "#ff72e8";
      tag = "EVA-01";
    } else if (r.specialRoom === "navarre_beach") {
      fill = "rgba(56, 226, 212, 0.30)";
      border = "#5cf0e0";
      tag = "NAVARRE";
    } else if (hasPup) {
      fill = "rgba(255, 130, 184, 0.30)";
      border = "#ff82b8";
      tag = "PUP ♥";
    } else if (hasUpg) {
      fill = "rgba(200, 124, 255, 0.30)";
      border = "#d88cff";
      tag = "UPGRADE";
    } else if (hasTape) {
      fill = "rgba(60, 238, 255, 0.28)";
      border = "#5ceeff";
      tag = "VHS 📼";
    } else if (r.mode === "sidescroll") {
      fill = "rgba(92, 228, 152, 0.24)";
      border = "#76e8a4";
      tag = "SILO";
    } else if (r.slotMachine) {
      tag = "SLOTS";
    } else if (r.vendingMachine) {
      tag = "VEND";
    }

    ctx.fillStyle = fill;
    ctx.fillRect(rx, ry, cellW, cellH);
    ctx.strokeStyle = border;
    ctx.lineWidth = r === cur ? 2.5 : 1.5;
    ctx.strokeRect(rx + 0.5, ry + 0.5, cellW - 1, cellH - 1);

    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = r === cur ? "#fff6b0" : "#eef6ff";
    ctx.fillText(tag, p.x, p.y + 3);

    if (apexKeys.has(key)) {
      const pulse = 4 + Math.sin(time * 9) * 1.4;
      ctx.fillStyle = "#ff2b3c";
      ctx.beginPath();
      ctx.arc(rx + cellW - 7, ry + 7, Math.max(2, pulse), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function renderArchiveGrid(gridEl, progressEl, meta, tab = "secrets", storyLog = []) {
  if (!gridEl) return;
  const arc = (meta && meta.archive) || { secrets: {}, mods: {}, fusions: {}, eggs: {} };
  const secMap = arc.secrets || {};
  const modMap = arc.mods || {};
  const fusMap = arc.fusions || {};
  const achMap = (meta && meta.achievements) || {};

  const totalDiscovered =
    Object.keys(secMap).length +
    Object.keys(modMap).length +
    Object.keys(fusMap).length +
    Object.keys(achMap).length;
  const totalPossible =
    ARCHIVE_SECRETS.length + VHS_MODS.length + TAPE_FUSIONS.length + Object.keys(ACHIEVEMENTS).length;

  if (progressEl) {
    progressEl.textContent =
      tab === "log"
        ? `RECENT TAPE & STORY TRANSCRIPT (${storyLog.length} SAVED — NOTHING IS EVER MISSED WHILE RUNNING!)`
        : `ARCHIVE COMPLETION: ${totalDiscovered}/${totalPossible} • BEST FLOOR: LV${String((meta && meta.bestFloor) || 0).padStart(2, "0")}`;
  }

  gridEl.innerHTML = "";
  if (tab === "log") {
    const wrap = document.createElement("div");
    wrap.className = "arch-log-list";
    if (!storyLog || storyLog.length === 0) {
      wrap.innerHTML = `<div class="arch-card"><div class="arch-card-head"><span>NO TRANSCRIPTS YET</span><span>LV00</span></div><div class="arch-card-desc">Explore rooms, inspect terminals, answer payphones, and talk to neighbors—every story beat automatically saves here so you can read safely anytime!</div></div>`;
    } else {
      for (const item of storyLog) {
        const div = document.createElement("div");
        div.className = "arch-card unlocked";
        const head = document.createElement("div");
        head.className = "arch-card-head";
        head.innerHTML = `<span>${item.speakerLabel || "CHANNEL EXT3"}</span><span>${item.floorTag || "LV00"}</span>`;
        const desc = document.createElement("div");
        desc.className = "arch-card-desc";
        desc.style.whiteSpace = "pre-wrap";
        desc.textContent = item.text;
        div.appendChild(head);
        div.appendChild(desc);
        wrap.appendChild(div);
      }
    }
    gridEl.appendChild(wrap);
    return;
  }

  const addCard = (title, tag, desc, unlocked) => {
    const div = document.createElement("div");
    div.className = `arch-card ${unlocked ? "unlocked" : "locked"}`;
    div.innerHTML = `
      <div class="arch-card-head">
        <span>${unlocked ? title : "??? [UNDISCOVERED]"}</span>
        <span>${tag}</span>
      </div>
      <div class="arch-card-desc">${unlocked ? desc : "Keep exploring floors, secret rooms, and bootleg drafts to unlock this entry."}</div>
    `;
    gridEl.appendChild(div);
  };

  if (tab === "secrets") {
    for (const s of ARCHIVE_SECRETS) {
      addCard(s.name, s.tag, s.desc, Boolean(secMap[s.id]));
    }
  } else if (tab === "mods") {
    for (const f of TAPE_FUSIONS) {
      addCard(`★ FUSION: ${f.name}`, "DUO", f.desc, Boolean(fusMap[f.id]));
    }
    for (const m of VHS_MODS) {
      addCard(`[${m.code}] ${m.name}`, m.tag, m.desc, Boolean(modMap[m.id]));
    }
  } else {
    for (const [id, def] of Object.entries(ACHIEVEMENTS)) {
      addCard(`★ ${def.name}`, `+${def.tickets}★`, def.desc, Boolean(achMap[id]));
    }
  }
}
