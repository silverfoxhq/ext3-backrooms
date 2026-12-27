import { LiminalAudio } from "./audio.js";
import { createCrawlVent, renderCrawlVent, triggerCrawlVentDash, triggerCrawlVentPulse, updateCrawlVent } from "./crawlVent.js";
import { CRTPostProcessor } from "./crtShader.js";
import { generateDungeon, ROOM_COLS, ROOM_ROWS, TILE, TILE_SIZE } from "./dungeon.js";
import { getLevelConfig } from "./levels.js";
import {
  ACHIEVEMENTS,
  CHALLENGE_MUTATORS,
  getActiveFusions,
  getComboRank,
  getMetaCost,
  getMutatorBonusPct,
  getMutatorTicketMult,
  getNextMilestone,
  loadMeta,
  META_UPGRADES,
  pickDraftMods,
  pickFloorDare,
  rollSlotOutcome,
  RUN_MILESTONES,
  saveMeta,
  VENDING_OUTCOMES,
  VHS_MODS,
} from "./overdrive.js";
import { BASE_H, BASE_W, renderCRTOSD, renderPortraitCRTOSD, renderRoomLayer, ROOM_H, ROOM_OX, ROOM_OY, ROOM_W } from "./roomRenderer.js";
import { SpriteBank } from "./sprites.js";
import {
  getFloorDescent,
  getBiscuitRescueScene,
  getBroadcasterIntroScene,
  getFakeTvTrapScene,
  getGaryDialogueScene,
  getHotelAmbushIntroScene,
  getMiloReunionScene,
  getMiloWalkmanScene,
  getTapeLore,
  getTransitionStory,
  MYSTERIOUS_TREAT_LINES,
  POODLE_RESCUE_STORY,
  SPEAKER_META,
} from "./story.js";
import { drawDescentScene, renderDialogMarkup, stripDialogMarkup } from "./descentCanvas.js";
import {
  boostVcrRewindCharge,
  createVcrDeckState,
  drawVcrOsdOverlay,
  noteVcrDamage,
  resetVcrDeckForFloor,
  triggerDegaussWave,
  triggerTapeRewind,
  updateVcrDeck,
} from "./vcrDeck.js";
import {
  capturePendingCamcorderSnap,
  drawFloorChyronOSD,
  requestCamcorderSnap,
  triggerFloorChyron,
  updateAtmosphere,
} from "./atmosphere.js";
import {
  addViewers,
  drawRatingsOverdriveOSD,
  noteAddictionDamage,
  pushHypeTicker,
  resetAddictionForFloor,
  triggerSweepsChallenge,
  updateAddictionEngine,
} from "./addictionEngine.js";
import {
  createSkillTreeState,
  ensureSkillTree,
  getSkillMods,
  grantSkillPoint,
  investSkillBranch,
  SKILL_BRANCHES,
} from "./skillTree.js";
import { detectSpeaker, drawDialogPortrait } from "./portraits.js";
import { drawIntroScene, INTRO_SEEN_KEY, INTRO_SLIDES } from "./intro.js";
import {
  drawFlashbackScene,
  FLASHBACK_TAPES,
  getEquippedAura,
  getEvolvingLobbyNote,
  getGaryGreeting,
  HAZMAT_SKINS,
  isAuraUnlocked,
  isSkinUnlocked,
  RUFFLES_AURAS,
  updateDailyStreak,
} from "./phase2.js";
import { isUpgradeGateSatisfied } from "./phase3.js";
import { computeFloorGrade, COPIER_MEMOS, LOBBY_PA_LINES } from "./goldenFive.js";
import { isPlayerStealthedInGrass, onCustomLevelPulse, updateCustomLevelMechanics } from "./customLevels.js";
import {
  AUTOSAVE_KEY,
  buildShareCardText,
  getDailySeedInfo,
  loadErgo,
  renderArchiveGrid,
  renderFloorBlueprint,
  saveErgo,
} from "./extras.js";

const glCanvas = document.getElementById("gl-canvas");
const crt = new CRTPostProcessor(glCanvas);
const audio = new LiminalAudio();
const sprites = new SpriteBank();

const HD_SCALE = 2;
const RES_PRESETS = [
  { w: 384, h: 288, label: "384×288 RETRO" },
  { w: 768, h: 576, label: "768×576 HD-CRT" },
  { w: 960, h: 720, label: "960×720 ULTRA" },
];
const bufCanvas = document.createElement("canvas");
bufCanvas.width = BASE_W * HD_SCALE;
bufCanvas.height = BASE_H * HD_SCALE;
const bufCtx = bufCanvas.getContext("2d");
bufCtx.imageSmoothingEnabled = true;
bufCtx.imageSmoothingQuality = "high";

const outCanvas = document.createElement("canvas");
outCanvas.width = BASE_W * HD_SCALE;
outCanvas.height = BASE_H * HD_SCALE;
const outCtx = outCanvas.getContext("2d");
outCtx.imageSmoothingEnabled = true;
outCtx.imageSmoothingQuality = "high";

const portCanvas = document.createElement("canvas");
portCanvas.width = 240 * HD_SCALE;
portCanvas.height = 520 * HD_SCALE;
const portCtx = portCanvas.getContext("2d");
portCtx.imageSmoothingEnabled = true;
portCtx.imageSmoothingQuality = "high";

const portraitCam = { x: (BASE_W - 192) / 2 };

const keys = new Set();
let rightMouseHeld = false;

const touchInput = {
  active: false,
  mode: "auto", // "auto" | "on" | "off"
  stickPointerId: null,
  stickTouchId: null,
  stickX: 0,
  stickY: 0,
  crankPointerId: null,
  crankTouchId: null,
  cranking: false,
};

const TOUCH_TUTORIAL_STEPS = [
  {
    id: "move",
    prompt: "DRAG THE LEFT STICK TO MOVE",
    hint: "Walk around Lobby • Up climbs ladders",
    doneLabel: "MOVEMENT READY",
  },
  {
    id: "pulse",
    prompt: "TAP [PULSE] TO FIGHT MONSTERS",
    hint: "Defeats small entities & shoves shifting furniture",
    doneLabel: "PULSE READY",
  },
  {
    id: "dash",
    prompt: "TAP [DASH] TO PHASE DASH",
    hint: "Jumps safely over open pitfalls & bursts across water",
    doneLabel: "PHASE DASH READY",
  },
  {
    id: "flashlight",
    prompt: "HOLD [CRANK LIGHT] TO BRIGHTEN BEAM",
    hint: "Hold 2s for max light • Let go & it dims slowly",
    doneLabel: "CRANK LIGHT READY",
  },
  {
    id: "explore",
    prompt: "FIND 3 VHS TAPES → TAP [USE] AT EXIT TV",
    hint: "Grab Almond Water for Sanity • Tap [PAUSE] for Field Guide",
    doneLabel: "GOOD LUCK — TAP [PAUSE] FOR HELP",
  },
];

const TUTORIAL_STEPS = [
  {
    id: "move",
    prompt: "PRESS [WASD] OR ARROWS TO MOVE",
    hint: "Walk around the Lobby to explore",
    doneLabel: "MOVEMENT READY",
  },
  {
    id: "pulse",
    prompt: "PRESS [SPACE] OR CLICK TO PULSE",
    hint: "Fights small monsters & shoves shifting furniture",
    doneLabel: "PULSE READY",
  },
  {
    id: "dash",
    prompt: "PRESS [SHIFT] TO PHASE DASH",
    hint: "Jumps safely over open pitfalls & dodges monsters",
    doneLabel: "PHASE DASH READY",
  },
  {
    id: "flashlight",
    prompt: "HOLD [F] OR RIGHT-CLICK TO CRANK LIGHT",
    hint: "Hold 2s for full brightness • Let go & it dims slowly",
    doneLabel: "CRANK LIGHT READY",
  },
  {
    id: "explore",
    prompt: "COLLECT 3 VHS TAPES → PLUG INTO EXIT CRT TV",
    hint: "Grab Almond Water for Sanity & enter a glowing doorway!",
    doneLabel: "GOOD LUCK — PRESS [ESC] FOR CONTROLS",
  },
];

const state = {
  mode: "title", // "title" | "playing" | "gameover" | "victory"
  paused: false,
  dungeon: null,
  currentRoom: null,
  prevRoom: null,
  transition: null,
  storyCard: null, // { text, timer, maxTimer, nextLevel, heading }
  player: null,
  dog: {
    rescued: false,
    x: ROOM_W / 2 - 20,
    y: ROOM_H / 2 + 16,
    vy: 0,
    dir: "right",
    treats: 0,
    assistTimer: 0,    // >0: carrying your flashlight ahead of you (6.5s)
    cooldown: 0,       // >0: panting/resting cooldown so it's helpful but balanced (14s)
    bubbleText: "",
    bubbleTimer: 0,
    growlCd: 0,
    barkCd: 0,
    inWater: false,
    moving: false,
  },
  tapesCollected: 0,
  totalTapes: 3,
  easterEggsFound: 0,
  tokens: 0,
  tokenMilestone: 0,
  vhsMods: {},
  activeFusions: [],
  vhsDraft: null, // { choices, nextLevel, source }
  meta: loadMeta(),
  shopOpen: false,
  wardrobeOpen: false,
  mutatorOpen: false,
  mapOpen: false,
  archiveOpen: false,
  archiveTab: "secrets",
  intro: { active: false, slides: INTRO_SLIDES, isFlashback: false, slideIdx: 0, charPos: 0, blipCd: 0, onComplete: null },
  storyLog: [],
  confettiBurst: [],
  lightningCd: 6.5,
  dailyDate: null,
  ergo: loadErgo(),
  subtitleSpeaker: null,
  subtitleMoveTime: 0,
  dialogPaused: false,
  dialogQueue: [],
  dialogMood: "normal",
  dialogCharPos: 0,
  dialogPlainLen: 0,
  dialogBlipCd: 0,
  dialogChoices: null,
  dialogOnFinish: null,
  storyFlags: {
    defiance: 0,
    sync: 0,
    broadcasterMet: false,
    miloMet: false,
    walkmanBuff: false,
  },
  espressoTimer: 0,
  tapeWayfinderDir: null,
  floorMetrics: { elapsed: 0, damage: 0, crates: 0, maxCombo: 0, secrets: 0, sinceTape: 0 },
  runSummaryOpen: false,
  runStats: { ticketsEarned: 0, strikes: 0, maxCombo: 0, tapes: 0, imps: 0, highestFloor: 0, score: 0 },
  floorDare: null,
  feverTimer: 0,
  combo: { count: 0, timer: 0 },
  hitstop: 0,
  popups: [],
  timeEcho: null, // { x, y, timer, roomKey, spriteKey }
  rewindUsedOnFloor: false,
  pulseCounter: 0,
  momentum: 0,
  visorEmote: { mood: "", timer: 0 },
  maxHp: 3,
  shake: 0,
  checkpoint: null, // { level, maxHp, upgrades, dogRescued, treats, easterEggsFound }
  upgrades: {
    spring_boots: false,
    sonic_soda: false,
    uv_lens: false,
    bark_collar: false,
    grip_cleats: false,
    sun_thermos: false,
    phase_cloak: false,
    chrono_coil: false,
    prism_crown: false,
    master_tape: false,
  },
  bubbleShieldReady: false,
  cloakTimer: 0,
  chronoSlowTimer: 0,
  siphonKills: 0,
  delayedEchoes: [],
  motionNightBlend: 0,
  perspective: {
    isoTarget: 0,
    isoBlend: 0,
    targetScale: 1.0,
    playerScale: 1.0,
  },
  elapsed: 0,
  pulses: [],
  particles: [],
  trails: [],
  subtitle: "",
  subtitleTimer: 0,
  subtitleSticky: false,
  subtitleOrigin: null,
  subtitleAge: 0,
  achievementToast: null, // { name, desc, tickets, timer, maxTimer }
  exitWayfinderDir: null, // "N" | "S" | "E" | "W" | null
  tearBoost: 0,
  flash: 0,
  drawPlayerInThisRoom: true,
  sanityTickCd: 0,
  tutorial: {
    active: false, // Discovery-first opening: never clutter Floor 00 with blocking tutorial banners!
    stepIdx: 0,
    completeFlash: 0,
    moveDist: 0,
    lightHeld: 0,
    steps: TUTORIAL_STEPS,
  },
};

function resetTutorial() {
  state.tutorial.active = true;
  state.tutorial.stepIdx = 0;
  state.tutorial.completeFlash = 0;
  state.tutorial.moveDist = 0;
  state.tutorial.lightHeld = 0;
  try { localStorage.removeItem("ext3_tut_done"); } catch {}
}

function completeTutorialStep(stepId) {
  const tut = state.tutorial;
  if (!tut.active || tut.completeFlash > 0) return;
  const cur = tut.steps[tut.stepIdx];
  if (!cur || cur.id !== stepId) return;
  tut.completeFlash = 0.72;
  audio.playPickup(false);
}

try {
  if (localStorage.getItem("ext3_tut_done") === "1") {
    state.tutorial.active = false;
  }
} catch {}

function getMaxSelectableLevel() {
  const best = (state.meta && state.meta.bestFloor) || 0;
  return best > 20 ? 99 : Math.max(0, best);
}

function syncLevelDialUI(levelNum) {
  const slider = document.getElementById("opt-level");
  const label = document.getElementById("val-level");
  const tLbl = document.getElementById("t-lbl-lvl");
  const prevBtn = document.getElementById("t-btn-lvl-prev");
  const nextBtn = document.getElementById("t-btn-lvl-next");
  const maxUnlocked = getMaxSelectableLevel();
  const code = `LV${String(levelNum).padStart(2, "0")}`;
  if (slider) {
    slider.max = String(maxUnlocked);
    slider.value = String(Math.min(levelNum, maxUnlocked));
  }
  if (label) {
    label.textContent = maxUnlocked >= 99 ? `${code} (ALL)` : `${code}/${String(maxUnlocked).padStart(2, "0")}`;
  }
  if (tLbl) tLbl.textContent = code;
  if (prevBtn) prevBtn.style.opacity = levelNum <= 0 ? "0.35" : "1";
  if (nextBtn) nextBtn.style.opacity = levelNum >= maxUnlocked ? "0.35" : "1";
}

function tryJumpToLevel(targetLvl) {
  const maxUnlocked = getMaxSelectableLevel();
  const clamped = Math.max(0, Math.min(99, Math.round(targetLvl)));
  if (clamped > maxUnlocked) {
    audio.playHit(false);
    const curMaxStr = `LV${String(maxUnlocked).padStart(2, "0")}`;
    const nextStr = `LV${String(maxUnlocked + 1).padStart(2, "0")}`;
    showSubtitle(
      `* ${nextStr} is locked! Beat ${curMaxStr} through the Exit CRT TV to unlock it.\n  (Get past Level 20 to unlock ALL 00–99 levels!)`,
      5.0,
      false
    );
    syncLevelDialUI(state.dungeon ? state.dungeon.floorNum : 0);
    return false;
  }
  state.mode = "playing";
  startNewRun(clamped);
  return true;
}

const SAVE_KEY = "ext3_save_v1";

function loadCheckpoint() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.level === "number" && parsed.level >= 3) {
      return parsed;
    }
  } catch {}
  return null;
}

function saveCheckpoint(levelNum) {
  const sk = ensureSkillTree(state);
  const cp = {
    level: Math.max(3, Math.floor(levelNum)),
    maxHp: Math.max(3, Math.min(8, state.maxHp || 3)),
    upgrades: { ...state.upgrades },
    vhsMods: { ...state.vhsMods },
    skills: { points: sk.points || 0, ranks: { ...sk.ranks } },
    storyFlags: { ...(state.storyFlags || {}) },
    tokens: state.tokens || 0,
    dogRescued: Boolean(state.dog && state.dog.rescued),
    treats: Math.max(0, (state.dog && state.dog.treats) || 0),
    easterEggsFound: state.easterEggsFound || 0,
  };
  state.checkpoint = cp;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(cp)); } catch {}
}

function restoreFromCheckpoint() {
  const cp = state.checkpoint || loadCheckpoint();
  if (!cp) {
    startNewRun(0, null, true);
    return;
  }
  state.checkpoint = cp;
  state.maxHp = Math.max(3, Math.min(8, cp.maxHp || 3));
  state.upgrades = {
    spring_boots: Boolean(cp.upgrades && cp.upgrades.spring_boots),
    sonic_soda: Boolean(cp.upgrades && cp.upgrades.sonic_soda),
    uv_lens: Boolean(cp.upgrades && cp.upgrades.uv_lens),
    bark_collar: Boolean(cp.upgrades && cp.upgrades.bark_collar),
    grip_cleats: Boolean(cp.upgrades && cp.upgrades.grip_cleats),
    sun_thermos: Boolean(cp.upgrades && cp.upgrades.sun_thermos),
    phase_cloak: Boolean(cp.upgrades && cp.upgrades.phase_cloak),
    chrono_coil: Boolean(cp.upgrades && cp.upgrades.chrono_coil),
    prism_crown: Boolean(cp.upgrades && cp.upgrades.prism_crown),
    master_tape: Boolean(cp.upgrades && cp.upgrades.master_tape),
  };
  state.vhsMods = { ...(cp.vhsMods || {}) };
  state.skills = cp.skills
    ? { points: cp.skills.points || 0, ranks: { speed: 0, light: 0, pulse: 0, ...(cp.skills.ranks || {}) }, open: false }
    : createSkillTreeState();
  if (cp.storyFlags) {
    state.storyFlags = { defiance: 0, sync: 0, broadcasterMet: false, miloMet: false, walkmanBuff: false, ...cp.storyFlags };
  }
  state.tokens = Math.max(0, cp.tokens || 0);
  state.dog.rescued = Boolean(cp.dogRescued);
  state.dog.treats = Math.max(0, cp.treats || 0);
  state.dog.assistTimer = 0;
  state.dog.cooldown = 0;
  state.easterEggsFound = cp.easterEggsFound || 0;
  startNewRun(cp.level, null, false);
  syncSkillBadges();
  showSubtitle(`* Rewound to Checkpoint — Floor ${String(cp.level).padStart(2, "0")}.\n  Full health & gear restored.`, 5.5, true);
}

state.checkpoint = loadCheckpoint();

// ===== STEP 1: AUTO-RESUME ON MOBILE TAB REFRESH (Exact Mid-Floor Snapshot!) =====
function loadAutoResume() {
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    if (p && typeof p.floorNum === "number" && typeof p.seed === "number" && p.roomKey) return p;
  } catch {}
  return null;
}

function clearAutoResume() {
  try { localStorage.removeItem(AUTOSAVE_KEY); } catch {}
}

function saveAutoResume() {
  if (state.mode !== "playing" || !state.dungeon || !state.currentRoom || !state.player) return;
  try {
    const visitedKeys = [];
    const collectedPickups = {};
    const foundEggs = [];
    let insertedTapes = 0;
    for (const [k, rm] of state.dungeon.rooms.entries()) {
      if (rm.visited) visitedKeys.push(k);
      if (rm.easterEgg && rm.easterEgg.found) foundEggs.push(k);
      if (rm.exitPortal) insertedTapes = rm.exitPortal.insertedTapes || 0;
      if (rm.pickups && rm.pickups.length) {
        const idxs = [];
        rm.pickups.forEach((pk, idx) => { if (pk.collected) idxs.push(idx); });
        if (idxs.length) collectedPickups[k] = idxs;
      }
    }
    const snap = {
      ts: Date.now(),
      floorNum: state.dungeon.floorNum,
      seed: state.dungeon.seed,
      dailyDate: state.dailyDate || null,
      roomKey: `${state.currentRoom.gx},${state.currentRoom.gy}`,
      roomId: state.currentRoom.id,
      visitedKeys,
      collectedPickups,
      foundEggs,
      insertedTapes,
      tapesCollected: state.tapesCollected || 0,
      tokens: state.tokens || 0,
      maxHp: state.maxHp || 3,
      upgrades: { ...state.upgrades },
      vhsMods: { ...state.vhsMods },
      skills: { points: (state.skills && state.skills.points) || 0, ranks: { speed: 0, light: 0, pulse: 0, ...((state.skills && state.skills.ranks) || {}) } },
      storyFlags: { ...(state.storyFlags || {}) },
      easterEggsFound: state.easterEggsFound || 0,
      runStats: { ...state.runStats },
      elapsed: state.elapsed || 0,
      player: {
        x: Math.round(state.player.x),
        y: Math.round(state.player.y),
        hp: state.player.hp,
        maxHp: state.player.maxHp,
        sanity: Math.round(state.player.sanity),
        battery: Math.round(state.player.battery),
        dir: state.player.dir,
      },
      dog: {
        rescued: Boolean(state.dog && state.dog.rescued),
        treats: Math.max(0, (state.dog && state.dog.treats) || 0),
        x: Math.round((state.dog && state.dog.x) || ROOM_W / 2),
        y: Math.round((state.dog && state.dog.y) || ROOM_H / 2),
      },
    };
    localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(snap));
  } catch {}
}

function restoreAutoResume() {
  const snap = loadAutoResume();
  if (!snap) return false;
  state.dailyDate = snap.dailyDate || null;
  state.maxHp = Math.max(3, Math.min(8, snap.maxHp || 3));
  state.upgrades = { ...state.upgrades, ...(snap.upgrades || {}) };
  state.vhsMods = { ...(snap.vhsMods || {}) };
  state.skills = snap.skills
    ? { points: snap.skills.points || 0, ranks: { speed: 0, light: 0, pulse: 0, ...(snap.skills.ranks || {}) }, open: false }
    : createSkillTreeState();
  if (snap.storyFlags) {
    state.storyFlags = { defiance: 0, sync: 0, broadcasterMet: false, miloMet: false, walkmanBuff: false, ...snap.storyFlags };
  }
  state.tokens = Math.max(0, snap.tokens || 0);
  state.dog.rescued = Boolean(snap.dog && snap.dog.rescued);
  state.dog.treats = Math.max(0, (snap.dog && snap.dog.treats) || 0);
  state.easterEggsFound = snap.easterEggsFound || 0;
  startNewRun(snap.floorNum, snap.seed, false);
  state.runStats = { ...state.runStats, ...(snap.runStats || {}) };
  state.elapsed = snap.elapsed || 0;
  for (const vk of snap.visitedKeys || []) {
    const r = state.dungeon.rooms.get(vk);
    if (r) r.visited = true;
  }
  for (const [rk, idxs] of Object.entries(snap.collectedPickups || {})) {
    const r = state.dungeon.rooms.get(rk);
    if (r && r.pickups) {
      for (const idx of idxs) { if (r.pickups[idx]) r.pickups[idx].collected = true; }
    }
  }
  for (const ek of snap.foundEggs || []) {
    const r = state.dungeon.rooms.get(ek);
    if (r && r.easterEgg) r.easterEgg.found = true;
  }
  for (const rm of state.dungeon.rooms.values()) {
    if (rm.exitPortal && snap.insertedTapes) {
      rm.exitPortal.insertedTapes = Math.min(state.totalTapes, snap.insertedTapes);
      rm.exitPortal.glowPower = rm.exitPortal.insertedTapes / Math.max(1, state.totalTapes);
    }
  }
  state.tapesCollected = Math.min(state.totalTapes, snap.tapesCollected || 0);
  const targetRoom = state.dungeon.rooms.get(snap.roomKey);
  if (targetRoom) {
    state.currentRoom = targetRoom;
    targetRoom.visited = true;
  }
  if (snap.player && state.player) {
    state.player.x = Math.max(16, Math.min(ROOM_W - 16, snap.player.x));
    state.player.y = Math.max(16, Math.min(ROOM_H - 16, snap.player.y));
    state.player.hp = Math.max(1, Math.min(state.player.maxHp, snap.player.hp));
    state.player.sanity = Math.max(15, Math.min(100, snap.player.sanity));
    state.player.battery = Math.max(0, Math.min(100, snap.player.battery));
    state.player.dir = snap.player.dir || "down";
    state.player.safeX = state.player.x;
    state.player.safeY = state.player.y;
  }
  if (state.dog.rescued && snap.dog) {
    state.dog.x = snap.dog.x;
    state.dog.y = snap.dog.y;
  }
  state.exitWayfinderDir = computeExitWayfinderDir();
  spawnPopup(state.player.x, state.player.y - 22, `RESUMED LV${String(snap.floorNum).padStart(2, "0")}`, "#7cf6ff");
  return true;
}

function recordArchive(category, id) {
  if (!state.meta) return;
  state.meta.archive = state.meta.archive || { secrets: {}, mods: {}, fusions: {}, eggs: {} };
  state.meta.archive[category] = state.meta.archive[category] || {};
  if (!state.meta.archive[category][id]) {
    state.meta.archive[category][id] = true;
    saveMeta(state.meta);
  }
}

function startNewRun(levelNum = 0, customSeed = null, resetCompanion = false, skipMetaUnlock = false) {
  const clamped = Math.max(0, Math.min(99, Math.floor(levelNum)));
  const activeMuts = { ...((state.meta && state.meta.activeMutators) || {}) };
  state.activeMutators = activeMuts;
  const dungeon = generateDungeon(clamped, customSeed, activeMuts);
  const cfg = dungeon.levelConfig;
  const keepSanity = state.player && clamped > 0 ? Math.max(65, state.player.sanity) : 100;
  const keepBatt = state.player && clamped > 0 ? Math.max(45, state.player.battery) : 50;

  state.dungeon = dungeon;
  state.currentRoom = dungeon.rooms.get(dungeon.startKey);
  state.prevRoom = null;
  resetVcrDeckForFloor(state);
  ensureSkillTree(state);
  triggerFloorChyron(state, cfg);
  resetAddictionForFloor(state, clamped === 0 || resetCompanion);
  state.transition = null;
  state.storyCard = null;
  state.tapesCollected = 0;
  state.totalTapes = dungeon.totalTapes;
  state.perspective = { isoTarget: 0, isoBlend: 0, targetScale: 1.0, playerScale: 1.0 };
  state.motionNightBlend = 0;
  state.pulses = [];
  state.particles = [];
  state.trails = [];
  state.popups = [];
  state.timeEcho = null;
  state.rewindUsedOnFloor = false;
  state.bubbleShieldReady = Boolean(state.vhsMods && state.vhsMods.bubble_shield);
  state.cloakTimer = 0;
  state.chronoSlowTimer = 0;
  state.delayedEchoes = [];
  state.vhsDraft = null;
  state.shopOpen = false;
  state.runSummaryOpen = false;
  state.hitstop = 0;
  state.feverTimer = 0;
  state.combo = { count: 0, timer: 0 };
  state.momentum = 0;
  // Progressive complexity: Floor Dares unlock at Floor 03+ and Tutorial Tips auto-retire cleanly after LV00!
  state.floorDare = clamped >= 3 ? pickFloorDare(clamped) : null;
  if (clamped >= 1 && state.tutorial) state.tutorial.active = false;
  state.activeFusions = getActiveFusions(state.vhsMods);
  state.tearBoost = 0.65;
  state.flash = 0;
  state.shake = 0;
  syncVhsDraftUI();
  syncArcadeShopUI();
  syncRunSummaryUI();
  if (clamped === 0) {
    state.elapsed = 0;
    state.runStats = { ticketsEarned: 0, strikes: 0, maxCombo: 0, tapes: 0, imps: 0, highestFloor: 0, score: 0 };
  }
  if (clamped > (state.runStats.highestFloor || 0)) state.runStats.highestFloor = clamped;
  if (!skipMetaUnlock && clamped > (state.meta.bestFloor || 0)) {
    const prevBest = state.meta.bestFloor || 0;
    state.meta.bestFloor = clamped;
    saveMeta(state.meta);
    if (clamped >= 5) unlockAchievement("floor_05");
    if (clamped >= 10) unlockAchievement("floor_10");
    if (clamped >= 20) unlockAchievement("floor_20");
    if (prevBest <= 20 && clamped > 20) {
      setTimeout(() => showSubtitle("* ★ YOU PASSED LEVEL 20! ALL 00–99 LEVELS ARE NOW UNLOCKED IN THE LEVEL PICKER!", 6.5, true), 400);
    }
  }

  const metaRanks = state.meta.ranks || {};
  const armorBonus = metaRanks.hazmat_armor || 0;
  const startQuarters = (metaRanks.pocket_quarters || 0) * 3;

  if (resetCompanion) {
    state.dog.rescued = false;
    state.dog.treats = 0;
    state.dog.assistTimer = 0;
    state.dog.cooldown = 0;
    state.dog.bubbleText = "";
    state.dog.bubbleTimer = 0;
    state.upgrades = {
      spring_boots: false, sonic_soda: false, uv_lens: false, bark_collar: false,
      grip_cleats: false, sun_thermos: false, phase_cloak: false, chrono_coil: false,
      prism_crown: false, master_tape: false,
    };
    state.vhsMods = {};
    state.skills = createSkillTreeState();
    state.activeFusions = [];
    state.tokens = startQuarters;
    state.tokenMilestone = 0;
    state.maxHp = Math.min(8, 3 + armorBonus);
    state.storyFlags = { defiance: 0, sync: 0, broadcasterMet: false, miloMet: false, walkmanBuff: false };
  } else {
    state.maxHp = Math.min(8, Math.max(state.maxHp || 3, 3 + armorBonus));
    if (clamped === 0 && state.tokens < startQuarters) state.tokens = startQuarters;
    // Keep your rescued miniature poodle across ALL additional floors once you've found him!
    state.dog.assistTimer = 0;
    state.dog.cooldown = 0;
    state.dog.bubbleText = "";
    state.dog.bubbleTimer = 0;
  }

  // Emergency Squeak Duck meta upgrade: spawns 1 temporary 3-squeak decoy duck on Floor 00 Room 1!
  if (clamped === 0 && metaRanks.duck_permit && state.currentRoom) {
    state.currentRoom.toys = state.currentRoom.toys || [];
    if (state.currentRoom.toys.length === 0) {
      state.currentRoom.toys.push({ kind: "duck", x: ROOM_W / 2 + 34, y: ROOM_H / 2 + 12, vx: 0, vy: 0, honkCd: 0, lureTimer: 0, squeaksLeft: 3, maxLife: 18 });
    }
  }
  // Hide already-owned upgrade pedestals if re-visiting an earlier level
  for (const rm of dungeon.rooms.values()) {
    if (rm.upgradePedestal && state.upgrades[rm.upgradePedestal.id]) {
      rm.upgradePedestal.collected = true;
    }
  }
  // If already rescued and jumping back into Level 3, don't duplicate the stray runt
  if (state.dog.rescued) {
    for (const rm of dungeon.rooms.values()) {
      if (rm.rescueDog) rm.rescueDog.rescued = true;
    }
  }

  const maxHp = activeMuts.glass_run ? 2 : Math.max(3, Math.min(8, state.maxHp || 3));
  if (activeMuts.glass_run) state.maxHp = 2;
  state.player = {
    x: ROOM_W / 2,
    y: ROOM_H / 2 + 12,
    vy: 0,
    grounded: false,
    jumpsLeft: 1,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    ladderIgnoreTimer: 0,
    leapVx: 0,
    onLadder: false,
    inWater: false,
    safeX: ROOM_W / 2,
    safeY: ROOM_H / 2 + 12,
    dir: "down",
    moving: false,
    hp: maxHp,
    maxHp,
    sanity: keepSanity,
    battery: keepBatt,       // 0..100 progressive crank charge (determines brightness!)
    cranking: false,         // true while holding F / Right-Click
    flashlightOn: false,     // true whenever crank charge > 2%
    overchargeTimer: 0,      // brief slow-dim boost after grabbing a Battery Pack
    crankSfxCd: 0,
    invuln: 0,
    pulseCd: 0,
    dashCd: 0,
    dashTimer: 0,
    dashDx: 0,
    dashDy: 1,
    rippleCd: 0,
    jumpWasHeld: false,
  };

  state.dog.x = state.player.x - 18;
  state.dog.y = state.player.y + 4;
  state.dog.vy = 0;

  // Automatic Checkpoint Save on all Checkpoint Floors (LV03, LV06, LV07 Ocean, LV09, LV12, LV15, LV18, LV20...)!
  if (cfg.isCheckpoint || clamped === 20 || (clamped >= 3 && clamped % 3 === 0)) {
    saveCheckpoint(clamped);
  }
  if (state.upgrades.master_tape) {
    state.feverTimer = Math.max(state.feverTimer, 4.5);
  }

  // Automatic Open-Loop Milestone Payouts (LV03, LV04, LV07, LV10, LV20, LV40, LV70, LV99!)
  if (state.meta) {
    state.meta.claimedMilestones = state.meta.claimedMilestones || {};
    for (const ms of RUN_MILESTONES) {
      if (clamped >= ms.floor && !state.meta.claimedMilestones[ms.floor]) {
        state.meta.claimedMilestones[ms.floor] = true;
        state.meta.tickets = (state.meta.tickets || 0) + ms.reward;
        if (state.runStats) state.runStats.ticketsEarned = (state.runStats.ticketsEarned || 0) + ms.reward;
        saveMeta(state.meta);
        state.achievementToast = {
          name: `MILESTONE ${ms.tag}: ${ms.title}`,
          desc: `${ms.hint} (+${ms.reward} ★!)`,
          tickets: ms.reward,
          timer: 4.5,
          maxTimer: 4.5,
        };
      }
    }
  }
  syncLevelDialUI(clamped);
  state.crawlVent = null;
  state.espressoTimer = 0;
  state.tapeWayfinderDir = null;
  state.floorMetrics = { elapsed: 0, damage: 0, crates: 0, maxCombo: 0, secrets: 0, sinceTape: 0 };
  audio.setEvaChiptune(false);
  audio.setSiloAmbience(false);
  audio.setFloor(clamped);
  audio.setTheme(cfg.theme, cfg.musicPitchShift);
  // Keep Floor 00 opening uncluttered & discovery-first (no instant popup banner blocking Room 1!)
  if (clamped > 0) {
    showSubtitle(cfg.whisper, 5.2, false);
  }
}

function triggerHaptic(kind) {
  try {
    if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.haptic) {
      window.webkit.messageHandlers.haptic.postMessage(kind);
    }
  } catch {}
}

const crtDialogEl = document.getElementById("crt-dialog");
const crtDialogPortraitEl = document.getElementById("crt-dialog-portrait");
const crtDialogSpeakerEl = document.getElementById("crt-dialog-speaker");
const crtDialogBadgeEl = document.getElementById("crt-dialog-badge");
const crtDialogTextEl = document.getElementById("crt-dialog-text");
const crtDialogChoicesEl = document.getElementById("crt-dialog-choices");
const crtDialogHintEl = document.getElementById("crt-dialog-hint");
const crtDialogCloseBtn = document.getElementById("crt-dialog-close");
const crtDialogNextBtn = document.getElementById("crt-dialog-next");
let lastChoicePickAt = 0;
let lastPortraitTransform = null;
const descentOverlayEl = document.getElementById("descent-overlay");
const descentCanvasEl = document.getElementById("descent-canvas");
const descentTagEl = document.getElementById("descent-tag");
const descentGradeEl = document.getElementById("descent-grade");
const descentHeadingEl = document.getElementById("descent-heading");
const descentTextEl = document.getElementById("descent-text");
const descentBonusEl = document.getElementById("descent-bonus");
const descentNextEl = document.getElementById("descent-next");
const btnDescentContinue = document.getElementById("btn-descent-continue");

let lastDialogVisible = false;
let lastDialogText = "";
let lastDialogCharRendered = -1;
let lastDialogSticky = false;
let lastDialogBottom = "";
let lastDialogTheme = "";
let lastDialogChoicesKey = "";
let lastDescentVisible = false;

function clearDialogChoicesDOM() {
  lastDialogChoicesKey = "";
  if (crtDialogChoicesEl) {
    crtDialogChoicesEl.replaceChildren();
    crtDialogChoicesEl.classList.add("hidden");
  }
}

function dismissSubtitle() {
  const wasPausedDlg = Boolean(state.dialogPaused);
  state.subtitle = "";
  state.subtitleTimer = 0;
  state.subtitleSticky = false;
  state.dialogPaused = false;
  state.dialogQueue = [];
  state.dialogChoices = null;
  state.dialogCharPos = 0;
  state.dialogPlainLen = 0;
  lastDialogText = "";
  lastDialogCharRendered = -1;
  clearDialogChoicesDOM();
  if (wasPausedDlg && state.player) {
    // Brief post-dialogue grace so stalking Apexes never insta-hit on the frame a conversation closes!
    state.player.invuln = Math.max(state.player.invuln || 0, 1.0);
  }
  const cb = state.dialogOnFinish;
  state.dialogOnFinish = null;
  syncDialogUI();
  if (typeof cb === "function") cb();
}

function advanceDialogue() {
  if (!state.subtitle) return;
  // 1) If still typing out, snap-finish the current beat cleanly!
  if (state.dialogCharPos < state.dialogPlainLen) {
    state.dialogCharPos = state.dialogPlainLen;
    syncDialogUI();
    return;
  }
  // 2) If waiting on an interactive player choice, do NOT close on blank tap—wait for a choice!
  if (state.dialogChoices && state.dialogChoices.length > 0) {
    return;
  }
  // 3) Advance to next queued beat if available!
  if (state.dialogQueue && state.dialogQueue.length > 0) {
    const nextBeat = state.dialogQueue.shift();
    applyDialogBeat(nextBeat);
    return;
  }
  dismissSubtitle();
}

function applyDialogBeat(beat) {
  if (!beat) {
    dismissSubtitle();
    return;
  }
  const raw = String(beat.text || "");
  state.subtitle = raw;
  state.subtitleSpeaker = beat.speaker || detectSpeaker(raw);
  state.dialogMood = beat.mood || "normal";
  state.dialogPlainLen = stripDialogMarkup(raw).length;
  state.dialogCharPos = 0;
  state.dialogBlipCd = 0;
  state.dialogChoices = beat.choices || null;
  state.subtitleSticky = true;
  state.dialogPaused = state.mode === "playing";
  state.subtitleTimer = 0;
  state.subtitleAge = 0;
  state.subtitleMoveTime = 0;
  lastDialogText = "";
  lastDialogCharRendered = -1;
  clearDialogChoicesDOM();
  logStoryEntry(stripDialogMarkup(raw), state.subtitleSpeaker);
  if (beat.tear) state.tearBoost = Math.max(state.tearBoost, beat.tear);
  if (beat.shake) state.shake = Math.max(state.shake, beat.shake);
  if (beat.speaker === "broadcaster" && beat.tear) audio.playSignalHijack();
  else audio.playVoiceBlip(state.subtitleSpeaker);
  if (typeof beat.onShow === "function") beat.onShow();
  syncDialogUI();
}

function startDialogue(beats, onFinish = null) {
  if (!Array.isArray(beats) || beats.length === 0) return;
  state.dialogQueue = beats.slice(1);
  state.dialogOnFinish = onFinish;
  applyDialogBeat(beats[0]);
}

function executeGaryDeal(room, g) {
  const pl = state.player;
  if (!pl || !g || g.traded) return;
  const d = g.deal;
  if (d.id === "heart_tape") {
    if (pl.hp <= 1) {
      audio.playHit(false);
      startDialogue([{ speaker: "gary", text: "Easy there—you're running on your last Heart. I'm a facilities guy, not a coroner. Drink some {cyan}Almond Water{/} first." }]);
      return;
    }
    pl.hp -= 1;
    g.traded = true;
    awardTickets(12, g.x, g.y);
    addScore(500, g.x, g.y);
    audio.playShopBuy();
    dismissSubtitle();
    openVhsDraft(null, "vending");
  } else if (d.id === "sanity_loot") {
    pl.sanity = Math.max(15, pl.sanity - 35);
    g.traded = true;
    awardTokens(10, g.x - 8, g.y);
    awardTickets(18, g.x + 8, g.y);
    addScore(650, g.x, g.y);
    audio.playJackpot();
    spawnConfettiBurst(24);
    startDialogue([{ speaker: "gary", text: "Pleasure doing business. Sanity's just dead weight anyway—pocket the payout. ({gold}+10¢{/} & {pink}+18 ★{/})" }]);
  } else if (d.id === "tokens_heart") {
    if (state.tokens < 6) {
      audio.playHit(false);
      startDialogue([{ speaker: "gary", text: `Trauma Kit runs {gold}6 Brass Tokens{/}. You've got ${state.tokens}¢—go shake a payphone or two.` }]);
      return;
    }
    state.tokens -= 6;
    g.traded = true;
    state.maxHp = Math.min(8, (state.maxHp || 3) + 1);
    pl.maxHp = state.maxHp;
    pl.hp = pl.maxHp;
    audio.playPickup(true);
    spawnParticles(pl.x, pl.y, ["#ff5268", "#ffe866", "#ffffff"], 22, 82);
    startDialogue([{ speaker: "gary", text: "Duct-taped your seams and doubled the lining. Try not to bleed on my wax job. ({pink}+1 MAX HEART{/} & {mint}FULL HEAL{/})" }]);
  } else {
    g.traded = true;
    pl.battery = 100;
    pl.overchargeTimer = 8.0;
    pl.sanity = 100;
    audio.playDrink();
    spawnParticles(pl.x, pl.y, ["#ffe268", "#6cf6ff", "#ffffff"], 20, 74);
    startDialogue([{ speaker: "gary", text: "Facilities dark roast—brewed on a hot steam pipe since Tuesday. Wakes the dead. ({cyan}100% Light & Full Sanity{/})" }]);
  }
}

function applyDialogueChoice(choice) {
  if (!choice) return;
  const eff = choice.effect;
  const pl = state.player;
  const room = state.currentRoom;
  state.dialogChoices = null;
  clearDialogChoicesDOM();
  audio.playVhsInsert();
  triggerHaptic("crank");

  if (eff === "cursed_blood_splice") {
    if (!pl || (state.maxHp || 3) <= 2) {
      audio.playUiDenied();
      startDialogue([{ speaker: "broadcaster", mood: "sinister", text: "You barely have two beats left in that chest. Come back with a spare Heart, kid." }]);
      return;
    }
    if (room && room.cursedShrine) {
      room.cursedShrine.used = true;
      room.cursedShrine.pact = "blood";
    }
    state.maxHp = Math.max(2, (state.maxHp || 3) - 1);
    pl.maxHp = state.maxHp;
    pl.hp = Math.min(pl.hp, pl.maxHp);
    awardTickets(18, pl.x, pl.y);
    awardTokens(4, pl.x + 12, pl.y);
    spawnParticles(pl.x, pl.y, ["#ff3b68", "#ffe848", "#d85cff", "#ffffff"], 28, 92);
    state.shake = Math.max(state.shake, 4.5);
    state.tearBoost = 0.75;
    audio.playJackpot();
    dismissSubtitle();
    openVhsDraft(null, "shrine");
    return;
  }
  if (eff === "cursed_blackout_pact") {
    if (room && room.cursedShrine) {
      room.cursedShrine.used = true;
      room.cursedShrine.pact = "blackout";
    }
    if (state.dungeon && state.dungeon.rooms) {
      for (const r of state.dungeon.rooms.values()) {
        if (!r.specialRoom) r.isDark = true;
      }
    }
    if (pl) pl.sanity = Math.max(15, pl.sanity - 25);
    awardTickets(25, pl ? pl.x : 156, pl ? pl.y : 108);
    awardTokens(6, pl ? pl.x + 12 : 168, pl ? pl.y : 108);
    audio.playJackpot();
    state.shake = Math.max(state.shake, 5.0);
    state.tearBoost = 0.85;
    if (pl) spawnParticles(pl.x, pl.y, ["#9a48ff", "#ffe848", "#5ceeff"], 30, 96);
    startDialogue([
      { speaker: "broadcaster", mood: "sinister", text: "{shake}LIGHTS OUT ACROSS THE FLOOR!{/} Hope your crank arm's warm. ({pink}+25 ★{/} & {gold}+6¢{/})" },
    ]);
    return;
  }
  if (eff === "cursed_walk_away") {
    dismissSubtitle();
    return;
  }
  if (eff === "defy_intro") {
    state.storyFlags.defiance += 1;
    awardTickets(5, pl ? pl.x : 156, pl ? pl.y : 120);
    startDialogue([
      { speaker: "broadcaster", mood: "sinister", tear: 0.7, text: "{shake}OH, THIS ONE BITES BACK!!{/} Sponsors are gonna eat this alive—don't touch that dial! ({gold}+1 DEFIANCE • +5 ★{/})" },
    ]);
    return;
  }
  if (eff === "probe_intro") {
    state.storyFlags.sync += 1;
    if (pl) { pl.battery = 100; pl.overchargeTimer = 8.0; }
    startDialogue([
      { speaker: "broadcaster", mood: "normal", text: "Curious little moth. Every floor's a slice of '94—and Milo's pacing the rain up on {cyan}Floor 04{/}, if your battery lasts. ({cyan}+1 SYNC • FULL LIGHT{/})" },
    ]);
    return;
  }
  if (eff === "silent_intro") {
    awardTokens(3, pl ? pl.x : 156, pl ? pl.y : 120);
    state.espressoTimer = Math.max(state.espressoTimer || 0, 14);
    startDialogue([
      { speaker: "broadcaster", mood: "sinister", text: "Deadpan? Ooh, brooding cable drama—very '94. Take three tokens for the vending machine, sweetheart. ({gold}+3¢ • +SPEED{/})" },
    ]);
    return;
  }
  if (eff === "promise_biscuit") {
    state.storyFlags.defiance += 1;
    state.dog.treats += 2;
    audio.playDogHappy();
    startDialogue([
      { speaker: "poodle", mood: "happy", text: "{pink}*FIERCE TINY YIP!*{/} Ruffles puffs out his chocolate curls like an eleven-pound lion. ({gold}+2 TREATS • +1 DEFIANCE{/})" },
    ]);
    return;
  }
  if (eff === "track_scent") {
    state.storyFlags.sync += 1;
    awardTokens(4, state.dog.x, state.dog.y);
    awardTickets(8, state.dog.x, state.dog.y - 10);
    audio.playDogHappy();
    startDialogue([
      { speaker: "poodle", mood: "happy", text: "Ruffles pries up a loose floor tile with one snowy paw and sits smugly beside a forgotten stash! ({gold}+4¢ • +8 ★ • +1 SYNC{/})" },
    ]);
    return;
  }
  if (eff === "milo_truth") {
    if (pl) { pl.hp = pl.maxHp; pl.sanity = 100; }
    audio.playDrink();
    startDialogue([
      { speaker: "milo", mood: "normal", text: "I tried dubbing our Brighton Oaks summer tape onto {cyan}EXT3{/}. {red}CH-00{/} smelled real nostalgia and bit down—it's terrified of the power button." },
      { speaker: "milo", mood: "happy", text: "Here—split my last cold Almond Water. Meet me at the {gold}Floor 05 Hotel{/} before it rewrites the lobby. ({mint}FULL HP & SANITY{/})" },
    ]);
    return;
  }
  if (eff === "milo_gear") {
    awardTokens(6, pl ? pl.x : 156, pl ? pl.y : 120);
    awardTickets(12, pl ? pl.x : 156, pl ? pl.y - 10 : 110);
    state.dog.treats += 2;
    audio.playJackpot();
    startDialogue([
      { speaker: "milo", mood: "happy", text: "Empty my pack—laundromat quarters, prize tickets, and Ruffles's emergency peanut-butter stash. ({gold}+6¢ • +12 ★ • +2 TREATS{/})" },
    ]);
    return;
  }
  if (eff === "milo_promise") {
    state.storyFlags.defiance += 1;
    state.maxHp = Math.min(8, (state.maxHp || 3) + 1);
    if (pl) { pl.maxHp = state.maxHp; pl.hp = pl.maxHp; }
    audio.playPickup(true);
    spawnConfettiBurst(24);
    startDialogue([
      { speaker: "milo", mood: "happy", text: "Deal. You, me, and {pink}Ruffles{/}. Nobody ends up on a rerun shelf tonight. ({pink}+1 MAX HEART • +1 DEFIANCE{/})" },
    ]);
    return;
  }
  if (eff === "fake_tv_smash") {
    state.storyFlags.defiance += 1;
    if (room && room.fakeExitTv) {
      room.fakeExitTv.smashed = true;
      spawnParticles(room.fakeExitTv.x, room.fakeExitTv.y, ["#ff3e68", "#ffe848", "#62f4ff", "#ffffff"], 28, 95);
    }
    audio.playCrateSmash();
    audio.playJackpot();
    awardTokens(6, pl ? pl.x : 156, pl ? pl.y : 120);
    awardTickets(14, pl ? pl.x : 156, pl ? pl.y - 10 : 110);
    state.shake = Math.max(state.shake, 6.0);
    startDialogue([
      { speaker: "broadcaster", mood: "sinister", tear: 0.85, text: "{shake}{red}HEY!! DO YOU HAVE ANY IDEA WHAT A '94 TRINITRON COSTS?!{/}{/} That comes out of your prize pool—get off my stage! ({gold}+14 ★ • +6¢ • +1 DEFIANCE{/})" },
    ]);
    return;
  }
  if (eff === "fake_tv_hijack") {
    state.storyFlags.sync += 1;
    if (room && room.fakeExitTv) room.fakeExitTv.smashed = true;
    if (state.dungeon) {
      for (const r of state.dungeon.rooms.values()) r.visited = true;
    }
    if (pl) { pl.battery = 100; pl.overchargeTimer = 10; }
    state.exitWayfinderDir = computeExitWayfinderDir();
    audio.playPickup(true);
    startDialogue([
      { speaker: "tape", mood: "normal", text: "You bend the rabbit ears backward until CH-00's own telemetry bleeds out—{cyan}ENTIRE FLOOR MAPPED{/} + {gold}100% Light{/}. ({cyan}+1 SYNC{/})" },
    ]);
    return;
  }
  if (eff === "gary_trade") {
    if (room && room.gary) executeGaryDeal(room, room.gary);
    return;
  }
  if (eff === "gary_lore") {
    if (pl) { pl.battery = 100; pl.sanity = Math.min(100, pl.sanity + 35); }
    audio.playDrink();
    startDialogue([
      { speaker: "gary", mood: "normal", text: "{red}CH-00{/} moved in the night we powered the Master Deck on {gold}Floor 20{/}. Hates silence, hates ad-libs, hates being turned off. Here—burnt coffee on the house. ({cyan}100% Light & +35 Sanity{/})" },
    ]);
    return;
  }
  dismissSubtitle();
}

function finishDescentOverlay() {
  if (!state.storyCard) return;
  const nextLvl = state.storyCard.nextLevel;
  state.storyCard = null;
  syncDescentUI();
  if (nextLvl > 99) {
    state.mode = "victory";
    showSubtitle("TAPE EJECTED — YOU ESCAPED CHANNEL EXT3!", 10, true, "milo");
  } else if (nextLvl === 1) {
    // Progressive complexity: Floor 00 -> 01 rewards a clean direct Skill Point instead of random mod jargon!
    grantSkillPoint(state, 1, audio, getVcrHelpers());
    startNewRun(nextLvl);
    openSkillTree();
  } else {
    grantSkillPoint(state, 1, audio, getVcrHelpers());
    openVhsDraft(nextLvl, "floor");
  }
}

function getNextFloorTeaser(nextLvl) {
  const teasers = {
    1: "NEXT ▶ LV01 HABITABLE ZONE • ⚠ Skitter Spiders • 🎙 Live Broadcaster Call-In",
    2: "NEXT ▶ LV02 PIPE DREAMS • ⚙ Steam Valves • 🏃 Spring Boots Upgrade!",
    3: "NEXT ▶ LV03 ELECTRICAL STATION • 🐾 RUFFLES'S SIGNAL DETECTED!",
    4: "NEXT ▶ LV04 DO NOT GO ALONE • 🏊 Japanese Waterpark • 🎙 Milo's Hideout!",
    5: "NEXT ▶ LV05 OVERGROWN ATRIUM • 🌿 Tall-Grass Stealth • ⚠ CLIMAX AMBUSH!",
    6: "NEXT ▶ LV06 CLOUD TERRACE • 🌬 Skyline Crosswinds • 📼 Find Milo's Walkman",
    7: "NEXT ▶ LV07 DEAD MALL // 2AM • 🪩 Escalator Lanes & Disco Prism Orbs!",
    8: "NEXT ▶ LV08 MIST WAVE POOL • 🌊 Rolling Wave Surges & Inflatable Tubes!",
    9: "NEXT ▶ LV09 PASTEL STACKS • ☁ Cotton-Candy Foam Tide & Stacked Houses!",
    10: "NEXT ▶ LV10 COSMIC ARCADE '99 • 🕹 2:17 AM Lasers & Creeping Chair!",
    11: "NEXT ▶ LV11 BALL-PIT LABYRINTH • 🟡 Lurker Ripples & Play-Tube Zip!",
    12: "NEXT ▶ LV12 PASTEL LAZY RIVER • 🐠 River Currents & Wall Aquariums!",
    13: "NEXT ▶ LV13 CASCADE CONCOURSE • 💦 Triple Waterfall Chutes & Rainbow Stairs!",
    14: "NEXT ▶ LV14 YELLOW RAPIDS • 🛶 Inflatable Raft & Blackout Tunnel Signals!",
    20: "NEXT ▶ LV20 THE MASTER DECK • ★ FINAL BROADCASTER SHOWDOWN TO SAVE MILO!",
  };
  if (teasers[nextLvl]) return teasers[nextLvl];
  const cfg = getLevelConfig(nextLvl);
  return cfg
    ? `NEXT ▶ ${cfg.code} ${cfg.name.toUpperCase()} • ${cfg.rule ? cfg.rule.label : "NEW ANOMALY DETECTED"}`
    : "NEXT CHANNEL READY ▶";
}

function syncDescentUI() {
  if (!descentOverlayEl) return;
  const card = state.storyCard;
  const visible = Boolean(card);
  if (visible !== lastDescentVisible) {
    descentOverlayEl.classList.toggle("hidden", !visible);
    lastDescentVisible = visible;
    if (visible && card) {
      const desc = card.descent || {};
      descentOverlayEl.classList.toggle("tragedy", desc.anim === "milo_tragedy");
      if (descentTagEl) descentTagEl.textContent = desc.tag || card.heading || "BREACH";
      if (descentGradeEl) {
        const g = card.gradeInfo;
        descentGradeEl.textContent = g ? `RANK ${g.grade} • ${g.title}` : "SIGNAL LOCKED";
        if (g) {
          descentGradeEl.style.color = g.color;
          descentGradeEl.style.borderColor = g.color;
        }
      }
      if (descentHeadingEl) descentHeadingEl.textContent = desc.heading || card.heading || "";
      if (descentTextEl) renderDialogMarkup(descentTextEl, desc.text || card.text || "", Infinity);
      if (descentBonusEl) {
        const g = card.gradeInfo;
        descentBonusEl.textContent = g
          ? `★ FLOOR BONUS: +${g.bonusTickets} ARCADE TICKETS  •  +${g.bonusScore} SCORE  •  +1 SKILL PT`
          : "";
      }
      if (descentNextEl) descentNextEl.textContent = getNextFloorTeaser(card.nextLevel ?? 1);
      drawDescentScene(descentCanvasEl, desc.anim || "vhs_warp", performance.now() / 1000);
    }
  }
}

if (btnDescentContinue) {
  btnDescentContinue.addEventListener("click", (e) => {
    e.stopPropagation();
    audio.playPickup(false);
    finishDescentOverlay();
  });
}
if (descentOverlayEl) {
  descentOverlayEl.addEventListener("click", (e) => {
    if (e.target === descentOverlayEl) {
      audio.playPickup(false);
      finishDescentOverlay();
    }
  });
}

function unlockAchievement(id) {
  const def = ACHIEVEMENTS[id];
  if (!def) return;
  state.meta.achievements = state.meta.achievements || {};
  if (state.meta.achievements[id]) return;
  state.meta.achievements[id] = true;
  state.meta.tickets = (state.meta.tickets || 0) + def.tickets;
  state.runStats.ticketsEarned = (state.runStats.ticketsEarned || 0) + def.tickets;
  saveMeta(state.meta);
  state.achievementToast = {
    name: def.name,
    desc: def.desc,
    tickets: def.tickets,
    timer: 4.4,
    maxTimer: 4.4,
  };
  audio.playDareComplete();
  triggerHaptic("rescue");
}

function computeExitWayfinderDir() {
  if (!state.dungeon || !state.currentRoom) return null;
  if (state.tapesCollected < state.totalTapes) return null;
  const cur = state.currentRoom;
  if (cur.role === "exit") return null;
  const rooms = state.dungeon.rooms;
  const startKey = `${cur.gx},${cur.gy}`;
  const dirs = [
    { k: "N", dx: 0, dy: -1 },
    { k: "S", dx: 0, dy: 1 },
    { k: "E", dx: 1, dy: 0 },
    { k: "W", dx: -1, dy: 0 },
  ];
  const visited = new Set([startKey]);
  const q = [{ room: cur, firstDir: null }];
  while (q.length > 0) {
    const node = q.shift();
    if (node.room.role === "exit") return node.firstDir;
    for (const d of dirs) {
      if (!node.room.doors[d.k]) continue;
      const nk = `${node.room.gx + d.dx},${node.room.gy + d.dy}`;
      if (visited.has(nk)) continue;
      const nb = rooms.get(nk);
      if (!nb) continue;
      visited.add(nk);
      q.push({ room: nb, firstDir: node.firstDir || d.k });
    }
  }
  return null;
}

function computeNearestTapeDir() {
  if (!state.dungeon || !state.currentRoom) return null;
  if (state.tapesCollected >= state.totalTapes) return null;
  const cur = state.currentRoom;
  const hasTapeHere = (cur.pickups || []).some((p) => p.type === "tape" && !p.collected);
  if (hasTapeHere) return null;
  const rooms = state.dungeon.rooms;
  const startKey = `${cur.gx},${cur.gy}`;
  const dirs = [
    { k: "N", dx: 0, dy: -1 },
    { k: "S", dx: 0, dy: 1 },
    { k: "E", dx: 1, dy: 0 },
    { k: "W", dx: -1, dy: 0 },
  ];
  const visited = new Set([startKey]);
  const q = [{ room: cur, firstDir: null }];
  while (q.length > 0) {
    const node = q.shift();
    if (node.room !== cur && (node.room.pickups || []).some((p) => p.type === "tape" && !p.collected)) {
      return node.firstDir;
    }
    for (const d of dirs) {
      if (!node.room.doors[d.k]) continue;
      const nk = `${node.room.gx + d.dx},${node.room.gy + d.dy}`;
      if (visited.has(nk)) continue;
      const nb = rooms.get(nk);
      if (!nb) continue;
      visited.add(nk);
      q.push({ room: nb, firstDir: node.firstDir || d.k });
    }
  }
  return null;
}

function smashSupplyCrate(room, cr) {
  if (!cr || cr.broken) return;
  cr.broken = true;
  audio.playCrateSmash();
  triggerHaptic("crank");
  state.hitstop = Math.max(state.hitstop || 0, 0.024);
  state.shake = Math.max(state.shake || 0, 2.2);
  const cols = (cr.style && cr.style.shard) || ["#e2bc76", "#ffe848", "#ffffff"];
  spawnParticles(cr.x, cr.y - 2, cols, 16, 74);
  if (state.floorMetrics) state.floorMetrics.crates += 1;
  addCombo(1, cr.x, cr.y);
  addScore(100, cr.x, cr.y - 6);
  const coins = cr.loot === "rich" ? 2 : 1;
  awardTokens(coins, cr.x, cr.y - 10);
  if (cr.loot === "rich") {
    awardTickets(2, cr.x + 8, cr.y - 14);
    if (Math.random() < 0.48) {
      room.pickups.push({ type: Math.random() < 0.5 ? "almond" : "treat", x: cr.x, y: cr.y, collected: false });
      spawnPopup(cr.x, cr.y - 16, "SUPPLY DROP!", "#74ff9e");
    }
  }
}

function logStoryEntry(text, speaker) {
  const clean = stripDialogMarkup(text).trim();
  if (!clean || clean.length < 14) return;
  if (state.storyLog.length > 0 && state.storyLog[0].text === clean) return;
  const fl = state.dungeon ? `LV${String(state.dungeon.floorNum).padStart(2, "0")}` : "LV00";
  const rm = state.currentRoom ? state.currentRoom.id : "";
  const meta = SPEAKER_META[speaker] || SPEAKER_META.hazmat;
  state.storyLog.unshift({
    text: clean,
    floorTag: rm ? `${fl} // ${rm}` : fl,
    speakerLabel: meta.name || "ARCHIVE TRANSCRIPT",
  });
  if (state.storyLog.length > 40) state.storyLog.pop();
}

function showSubtitle(text, duration = 3.4, sticky = false, speaker = null, mood = "normal") {
  const raw = String(text || "");
  state.subtitle = raw;
  state.subtitleSpeaker = speaker || detectSpeaker(raw);
  state.dialogMood = mood || "normal";
  state.dialogQueue = [];
  state.dialogChoices = null;
  state.dialogOnFinish = null;
  state.dialogPlainLen = stripDialogMarkup(raw).length;
  // Sticky/story dialogue types out with Undertale character voice blips; quick combat alerts snap fast!
  state.dialogCharPos = sticky === true ? 0 : state.dialogPlainLen;
  state.dialogBlipCd = 0;
  lastDialogText = "";
  lastDialogCharRendered = -1;
  clearDialogChoicesDOM();
  logStoryEntry(raw, state.subtitleSpeaker);
  const isSafeRoom = Boolean(
    state.currentRoom &&
    (state.currentRoom.specialRoom === "bright_oaks" || state.currentRoom.specialRoom === "anime_shrine")
  );
  if (sticky === true) {
    state.subtitleSticky = true;
    state.dialogPaused = !isSafeRoom && state.mode === "playing";
    state.subtitleTimer = state.dialogPaused ? 0 : Math.max(9.5, duration * 1.55);
  } else {
    const isLongStory = raw.includes("\n") || duration >= 5.5;
    state.subtitleSticky = false;
    state.dialogPaused = false;
    state.subtitleTimer = isLongStory ? Math.min(5.2, Math.max(3.8, duration * 0.72)) : Math.min(3.5, Math.max(2.4, duration * 0.65));
  }
  state.subtitleAge = 0;
  state.subtitleMoveTime = 0;
  state.subtitleOrigin = state.player ? { x: state.player.x, y: state.player.y } : null;
  syncDialogUI();
}

function syncDialogUI(deckBottomCssPx = null) {
  if (!crtDialogEl || !crtDialogTextEl || !crtDialogHintEl) return;
  const visible =
    state.mode !== "title" &&
    !state.paused &&
    !state.storyCard &&
    Boolean(state.subtitle) &&
    (state.subtitleSticky || state.subtitleTimer > 0);
  if (visible !== lastDialogVisible) {
    crtDialogEl.classList.toggle("hidden", !visible);
    lastDialogVisible = visible;
  }
  if (!visible) return;

  // Update Speaker Nameplate, Live Status Badge & Faction CRT Theme!
  const sp = state.subtitleSpeaker || "hazmat";
  const meta = SPEAKER_META[sp] || SPEAKER_META.hazmat;
  const themeCls = `theme-${meta.theme || "hazmat"}`;
  if (themeCls !== lastDialogTheme) {
    crtDialogEl.classList.remove("theme-broadcaster", "theme-milo", "theme-poodle", "theme-gary", "theme-tape", "theme-eva01", "theme-hazmat");
    crtDialogEl.classList.add(themeCls);
    lastDialogTheme = themeCls;
  }
  if (crtDialogSpeakerEl) {
    crtDialogSpeakerEl.textContent = meta.name;
    crtDialogSpeakerEl.style.color = meta.accent || "#7cf6ff";
  }
  if (crtDialogBadgeEl) {
    const qLeft = (state.dialogQueue && state.dialogQueue.length) || 0;
    crtDialogBadgeEl.textContent = qLeft > 0 ? `${meta.badge} • +${qLeft}` : meta.badge;
  }

  // Render Typewriter Text with Expressive Markup ({gold}, {red}, {shake}, {wave}!)
  const charCount = Math.min(state.dialogPlainLen || 0, Math.floor(state.dialogCharPos || 0));
  if (state.subtitle !== lastDialogText || charCount !== lastDialogCharRendered) {
    renderDialogMarkup(crtDialogTextEl, state.subtitle, charCount);
    lastDialogText = state.subtitle;
    lastDialogCharRendered = charCount;
  }

  // Render Interactive Dialogue Choices once typing finishes!
  const typingDone = charCount >= (state.dialogPlainLen || 0);
  const showChoices = Boolean(typingDone && state.dialogChoices && state.dialogChoices.length > 0);
  const choicesKey = showChoices ? state.dialogChoices.map((c) => c.id).join("|") : "";
  if (crtDialogChoicesEl && (choicesKey !== lastDialogChoicesKey || (!showChoices && (!crtDialogChoicesEl.classList.contains("hidden") || crtDialogChoicesEl.childElementCount > 0)))) {
    lastDialogChoicesKey = choicesKey;
    crtDialogChoicesEl.classList.toggle("hidden", !showChoices);
    crtDialogChoicesEl.replaceChildren();
    if (showChoices) {
      state.dialogChoices.forEach((choice) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "dlg-choice-btn";
        const lbl = document.createElement("span");
        lbl.textContent = choice.label;
        btn.appendChild(lbl);
        if (choice.tag) {
          const tg = document.createElement("span");
          tg.className = "dlg-choice-tag";
          tg.textContent = choice.tag;
          btn.appendChild(tg);
        }
        const pick = (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          const nowTs = performance.now();
          if (nowTs - lastChoicePickAt < 260) return;
          lastChoicePickAt = nowTs;
          applyDialogueChoice(choice);
        };
        btn.addEventListener("touchstart", pick, { passive: false });
        btn.addEventListener("click", pick);
        crtDialogChoicesEl.appendChild(btn);
      });
    }
  }

  if (crtDialogNextBtn) {
    const showNextBtn = !showChoices && (state.dialogPaused || state.subtitleSticky);
    crtDialogNextBtn.classList.toggle("hidden", !showNextBtn);
    if (showNextBtn) {
      crtDialogNextBtn.textContent = !typingDone
        ? "SKIP ▶▶"
        : state.dialogQueue && state.dialogQueue.length > 0
        ? "NEXT ▶"
        : "OK ✓";
    }
  }

  const isTouch = Boolean(touchInput && touchInput.active);
  const desiredHint = showChoices
    ? (isTouch ? "TAP A RESPONSE" : "PICK A RESPONSE (KEYS [1]-[3] OR CLICK)")
    : !typingDone
    ? (isTouch ? "TAP TO SKIP ▶▶" : "CLICK / [E] / SPACE TO SKIP ▶▶")
    : state.dialogQueue && state.dialogQueue.length > 0
    ? (isTouch ? `⏸ PAUSED • TAP FOR NEXT (${state.dialogQueue.length} LEFT) ▶` : `⏸ PAUSED • [E] / SPACE FOR NEXT (${state.dialogQueue.length} LEFT) ▶`)
    : state.dialogPaused
    ? (isTouch ? "⏸ PAUSED • TAP TO CONTINUE" : "⏸ PAUSED • [E] / SPACE TO CONTINUE")
    : state.subtitleSticky
    ? (isTouch ? "TAP TO DISMISS • SAVED IN [≡] LOG" : "CLICK / [E] TO DISMISS • SAVED IN [≡] LOG")
    : "AUTO-CLEARS ON RUN • SAVED IN [≡] LOG";

  if (state.subtitleSticky !== lastDialogSticky || crtDialogHintEl.textContent !== desiredHint) {
    crtDialogEl.classList.toggle("sticky", state.subtitleSticky);
    crtDialogHintEl.textContent = desiredHint;
    lastDialogSticky = state.subtitleSticky;
  }
  crtDialogEl.classList.toggle("moving-fade", Boolean(!state.subtitleSticky && !state.dialogPaused && state.player && state.player.moving));
  if (touchInput.active && typeof deckBottomCssPx === "number") {
    const bStr = `${Math.max(120, Math.round(deckBottomCssPx))}px`;
    if (bStr !== lastDialogBottom) {
      crtDialogEl.style.bottom = bStr;
      lastDialogBottom = bStr;
    }
  } else if (!touchInput.active && lastDialogBottom !== "84px") {
    crtDialogEl.style.bottom = "84px";
    lastDialogBottom = "84px";
  }
}

if (crtDialogCloseBtn) {
  const onClose = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dismissSubtitle();
    triggerHaptic("crank");
  };
  crtDialogCloseBtn.addEventListener("touchstart", onClose, { passive: false });
  crtDialogCloseBtn.addEventListener("click", onClose);
}
if (crtDialogNextBtn) {
  const onNext = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const nowTs = performance.now();
    if (nowTs - lastChoicePickAt < 220) return;
    lastChoicePickAt = nowTs;
    advanceDialogue();
    triggerHaptic("crank");
  };
  crtDialogNextBtn.addEventListener("touchstart", onNext, { passive: false });
  crtDialogNextBtn.addEventListener("click", onNext);
}
if (crtDialogEl) {
  const onDismiss = (e) => {
    if (e.target && e.target.closest && e.target.closest(".dlg-choice-btn, #crt-dialog-close, #crt-dialog-next")) return;
    e.preventDefault();
    e.stopPropagation();
    const nowTs = performance.now();
    if (nowTs - lastChoicePickAt < 220) return;
    lastChoicePickAt = nowTs;
    advanceDialogue();
    triggerHaptic("crank");
  };
  crtDialogEl.addEventListener("touchstart", onDismiss, { passive: false });
  crtDialogEl.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch") return;
    onDismiss(e);
  });
}

function spawnParticles(x, y, colors, count = 12, speed = 58) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = speed * (0.35 + Math.random() * 0.85);
    state.particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      color: colors[i % colors.length],
      size: 2 + Math.floor(Math.random() * 2),
      age: 0,
      life: 0.25 + Math.random() * 0.35,
    });
  }
}

function spawnPopup(x, y, text, color = "#ffe866") {
  // Anti-overlap vertical stagger & clean cap so floating text NEVER stacks into unreadable clutter!
  let py = y;
  for (let i = state.popups.length - 1; i >= 0; i--) {
    const p = state.popups[i];
    if (p.age < 0.45 && Math.abs(p.x - x) < 42 && Math.abs(p.y - py) < 12) {
      py -= 11;
    }
  }
  state.popups.push({ x, y: Math.max(12, py), text, color, age: 0, life: 0.95 });
  if (state.popups.length > 8) state.popups.shift();
}

function awardTickets(baseAmount, x = null, y = null) {
  const luck = (state.meta.ranks && state.meta.ranks.luck_777) || 0;
  const curseMult = getMutatorTicketMult(state.activeMutators || (state.meta && state.meta.activeMutators));
  const total = Math.max(1, Math.round(baseAmount * (1 + luck * 0.3) * curseMult));
  state.meta.tickets = (state.meta.tickets || 0) + total;
  state.runStats.ticketsEarned = (state.runStats.ticketsEarned || 0) + total;
  saveMeta(state.meta);
  if (x !== null && y !== null) {
    spawnPopup(x, y - 18, `+${total} ★`, "#ff88dc");
  }
}

function handleEliteDefeat(e) {
  if (!e || !e.isElite || e.eliteLooted) return;
  e.eliteLooted = true;
  audio.playJackpot();
  triggerHaptic("rescue");
  state.shake = Math.max(state.shake, 5.5);
  state.flash = Math.max(state.flash || 0, 0.45);
  spawnParticles(e.x, e.y - 6, ["#ffe848", "#d85cff", "#5ceeff", "#ffffff"], 34, 108);
  spawnPopup(e.x, e.y - 24, "★ ELITE CROWN KO! +12★", "#ffe848");
  awardTickets(12, e.x, e.y);
  awardTokens(3, e.x + 12, e.y);
  addScore(900, e.x, e.y);
  if (!state.vhsDraft) {
    setTimeout(() => {
      if (state.mode === "playing" && !state.vhsDraft) openVhsDraft(null, "elite");
    }, 360);
  }
}

function igniteFever(duration = 7.5) {
  const wasActive = state.feverTimer > 0;
  state.feverTimer = Math.max(state.feverTimer, duration);
  state.visorEmote = { mood: "overdrive", timer: duration };
  if (!wasActive) {
    unlockAchievement("fever_ignite");
    audio.playFeverIgnite();
    triggerHaptic("vhs");
    state.flash = 0.55;
    state.tearBoost = Math.max(state.tearBoost, 0.72);
    if (state.player) {
      spawnParticles(state.player.x, state.player.y, ["#ff5ce8", "#5ceeff", "#ffe848", "#74ff9e"], 30, 110);
      spawnPopup(state.player.x, state.player.y - 20, "⚡ FEVER OVERDRIVE!! ⚡", "#ff5ce8");
    }
    showSubtitle("* ⚡ CHANNEL 99 FEVER OVERDRIVE!! Speed +28%, Half Pulse Cooldown & Ram Monsters for Double Loot!", 4.4, false);
  }
}

function advanceDare(dareId, amount = 1) {
  const d = state.floorDare;
  if (!d || d.done || d.id !== dareId) return;
  d.progress = Math.min(d.goal, (d.progress || 0) + amount);
  if (d.progress >= d.goal) {
    d.done = true;
    audio.playDareComplete();
    triggerHaptic("rescue");
    const pl = state.player;
    awardTickets(d.tickets, pl ? pl.x : ROOM_W / 2, pl ? pl.y : ROOM_H / 2);
    awardTokens(d.tokens, pl ? pl.x + 12 : ROOM_W / 2, pl ? pl.y : ROOM_H / 2);
    if (pl) {
      spawnParticles(pl.x, pl.y - 6, ["#ffe848", "#ff5ce8", "#5ceeff", "#74ff9e"], 30, 96);
      spawnPopup(pl.x, pl.y - 24, `DARE CLEAR: ${d.name}!`, "#ffe848");
      if (d.bonus === "heal") { pl.hp = Math.min(pl.maxHp, pl.hp + 1); pl.sanity = Math.min(100, pl.sanity + 35); }
      else if (d.bonus === "sanity") { pl.sanity = 100; }
      else if (d.bonus === "battery") { pl.battery = 100; pl.overchargeTimer = 10; }
    }
    showSubtitle(`* ★ FLOOR DARE COMPLETE: ${d.name}!\n  Earned +${d.tickets} Arcade Tickets & +${d.tokens} Brass Tokens!`, 5.2, false);
  }
}

function addCombo(pts = 1, x = null, y = null) {
  state.combo.count += pts;
  state.combo.timer = 5.0;
  if (state.combo.count > (state.runStats.maxCombo || 0)) state.runStats.maxCombo = state.combo.count;
  if (state.combo.count > (state.meta.bestCombo || 0)) {
    state.meta.bestCombo = state.combo.count;
    saveMeta(state.meta);
  }
  audio.playComboChime(state.combo.count);
  const rank = getComboRank(state.combo.count);
  if (rank.mult >= 4) advanceDare("combo_4", 1);
  if (state.combo.count >= 8) {
    if (state.feverTimer > 0) state.feverTimer = Math.min(10.5, state.feverTimer + 1.15);
    else igniteFever(7.5);
  }
  if (rank.mult >= 2 && x !== null && y !== null) {
    spawnPopup(x, y - 14, rank.label, rank.color);
    if (rank.mult >= 4) state.visorEmote = { mood: "overdrive", timer: 1.8 };
  }
}

function addScore(basePts, x = null, y = null) {
  const rank = getComboRank(state.combo ? state.combo.count : 0);
  const impMul = state.dungeon && state.dungeon.anomaly && state.dungeon.anomaly.id === "imp_swarm" ? 1.5 : 1.0;
  const feverMul = state.feverTimer > 0 ? 1.5 : 1.0;
  const pts = Math.round(basePts * rank.mult * impMul * feverMul);
  state.runStats.score = (state.runStats.score || 0) + pts;
  if (state.runStats.score > (state.meta.bestScore || 0)) {
    state.meta.bestScore = state.runStats.score;
    saveMeta(state.meta);
  }
  if (x !== null && y !== null && pts >= 400) {
    spawnPopup(x, y - 22, `+${pts} PTS!`, "#74ff9e");
  }
}

function spawnConfettiBurst(count = 28) {
  // Authentic Backrooms cracking CRT glass & static glitch shards (zero party confetti!)
  const cols = ["#141822", "#3a485a", "#68e6ff", "#c8d6e2", "#e8c468", "#242b38"];
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 28 + Math.random() * 88;
    state.confettiBurst.push({
      x: ROOM_W * 0.5 + (Math.random() - 0.5) * 90,
      y: ROOM_H * 0.45 + (Math.random() - 0.5) * 60,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 12,
      size: 2.6 + Math.random() * 4.2,
      rot: Math.random() * 6.28,
      spin: (Math.random() - 0.5) * 10,
      color: cols[i % cols.length],
      age: 0,
      life: 0.72 + Math.random() * 0.52,
    });
  }
}

function awardTokens(baseAmount, x, y) {
  const rank = getComboRank(state.combo.count);
  const lucky = state.vhsMods.lucky_coin ? 2 : 1;
  const goldenAnom = state.dungeon && state.dungeon.anomaly && state.dungeon.anomaly.id === "golden_hour" ? 2 : 1;
  const feverMul = state.feverTimer > 0 ? 1.5 : 1;
  const total = Math.max(1, Math.round(baseAmount * lucky * goldenAnom * feverMul * (rank.mult >= 3 ? 1.5 : 1)));
  state.tokens += total;
  addScore(total * 45);
  spawnPopup(x, y - 6, `+${total} ¢`, "#ffd84d");
  // GOLD RUSH Tape Fusion (MAG-99 + 777-CRT): Every Token zaps the nearest monster!
  if (state.activeFusions.some((f) => f.id === "gold_rush") && state.currentRoom && state.currentRoom.enemies) {
    const tgt = state.currentRoom.enemies.find((e) => e.hp > 0);
    if (tgt) {
      tgt.hp -= 1;
      tgt.hitFlash = 0.2;
      spawnParticles(tgt.x, tgt.y - 4, ["#ffd84d", "#ffffff"], 10, 62);
      spawnPopup(tgt.x, tgt.y - 12, "GOLD ZAP!", "#ffd84d");
    }
  }
  if (state.vhsMods.lucky_coin) {
    const nextMil = Math.floor(state.tokens / 15);
    if (nextMil > state.tokenMilestone) {
      state.tokenMilestone = nextMil;
      if (state.player && state.player.hp < state.player.maxHp) {
        state.player.hp = Math.min(state.player.maxHp, state.player.hp + 1);
        spawnPopup(state.player.x, state.player.y - 16, "777 +1 HEART!", "#ff6ca8");
        audio.playPickup(true);
      }
    }
  }
}

function syncArcadeShopUI() {
  const overlay = document.getElementById("arcade-shop-overlay");
  const grid = document.getElementById("arcade-shop-grid");
  const bal = document.getElementById("arcade-shop-tickets");
  if (!overlay || !grid) return;
  if (!state.shopOpen) {
    overlay.classList.add("hidden");
    return;
  }
  overlay.classList.remove("hidden");
  if (bal) bal.textContent = `★ ${state.meta.tickets || 0} TICKETS`;
  grid.innerHTML = "";
  for (const upg of META_UPGRADES) {
    const rank = (state.meta.ranks && state.meta.ranks[upg.id]) || 0;
    const maxed = rank >= upg.maxRank;
    const cost = getMetaCost(upg, rank);
    const canBuy = !maxed && (state.meta.tickets || 0) >= cost;
    const pips = "●".repeat(rank) + "○".repeat(upg.maxRank - rank);
    const card = document.createElement("button");
    card.type = "button";
    card.className = `shop-item ${maxed ? "maxed" : canBuy ? "affordable" : "locked"}`;
    card.style.setProperty("--shop-color", upg.color);
    card.innerHTML = `
      <div class="shop-item-top">
        <span class="shop-icon">${upg.icon} ${upg.name}</span>
        <span class="shop-pips">${pips}</span>
      </div>
      <div class="shop-desc">${upg.desc}</div>
      <div class="shop-cost">${maxed ? "MAXED ★" : canBuy ? `UNLOCK — ★ ${cost}` : `NEED ★ ${cost}`}</div>
    `;
    card.addEventListener("click", () => buyMetaUpgrade(upg.id));
    grid.appendChild(card);
  }
}

function buyMetaUpgrade(id) {
  const upg = META_UPGRADES.find((u) => u.id === id);
  if (!upg) return;
  const rank = (state.meta.ranks && state.meta.ranks[id]) || 0;
  if (rank >= upg.maxRank) return;
  const cost = getMetaCost(upg, rank);
  if ((state.meta.tickets || 0) < cost) {
    audio.playHit(false);
    return;
  }
  state.meta.tickets -= cost;
  state.meta.ranks[id] = rank + 1;
  saveMeta(state.meta);
  audio.playShopBuy();
  triggerHaptic("rescue");
  // Apply heart bonus immediately if mid-run!
  if (id === "hazmat_armor" && state.player) {
    state.maxHp = Math.min(8, (state.maxHp || 3) + 1);
    state.player.maxHp = state.maxHp;
    state.player.hp = Math.min(state.maxHp, state.player.hp + 1);
  } else if (id === "pocket_quarters") {
    state.tokens += 3;
  }
  syncArcadeShopUI();
  syncRunSummaryUI();
}

function openArcadeShop() {
  state.shopOpen = true;
  state.runSummaryOpen = false;
  audio.playVhsDeckClick();
  syncRunSummaryUI();
  syncArcadeShopUI();
}

function closeArcadeShop() {
  state.shopOpen = false;
  audio.playVhsEject();
  syncArcadeShopUI();
  if (state.mode === "gameover" || state.mode === "victory") {
    state.runSummaryOpen = true;
    syncRunSummaryUI();
  }
}

function syncRunSummaryUI() {
  const overlay = document.getElementById("run-summary-overlay");
  if (!overlay) return;
  if (!state.runSummaryOpen) {
    overlay.classList.add("hidden");
    return;
  }
  overlay.classList.remove("hidden");
  const titleEl = document.getElementById("summary-title");
  const subEl = document.getElementById("summary-sub");
  const statsEl = document.getElementById("summary-stats");
  const retryBtn = document.getElementById("btn-summary-retry");
  const shopBtn = document.getElementById("btn-summary-shop");
  const isWin = state.mode === "victory";
  const curFloor = state.dungeon ? state.dungeon.floorNum : 0;
  const tapesLeft = Math.max(0, (state.totalTapes || 3) - (state.tapesCollected || 0));
  const soCloseHook = isWin
    ? "MASTER TAPE UNLOCKED! ALL 99 FLOORS OPEN!"
    : tapesLeft === 0
    ? `SO CLOSE!! You had ALL 3 VHS Tapes for LV${String(curFloor + 1).padStart(2, "0")}!`
    : tapesLeft === 1
    ? `SO CLOSE!! Only 1 VHS away from ${getNextFloorTeaser(curFloor + 1).replace("NEXT ▶ ", "")}`
    : curFloor < 3 && !(state.dog && state.dog.rescued)
    ? `Ruffles's red star tag is pinging on LV03 — spend ★${state.meta.tickets || 0} Tickets & dive back in!`
    : `TICKET BANK: ★ ${state.meta.tickets || 0} (+${state.runStats.ticketsEarned || 0} ★ EARNED THIS RUN)`;
  if (titleEl) titleEl.textContent = isWin ? "EXT3 // TAPE ESCAPED!" : "EXT3 // SIGNAL LOST";
  if (subEl) subEl.textContent = soCloseHook;
  if (statsEl) {
    const nextMs = getNextMilestone(Math.max(curFloor, state.meta.bestFloor || 0));
    statsEl.innerHTML = `
      <div class="sum-stat"><span>FLOOR / BEST</span><strong>LV${String(curFloor).padStart(2, "0")} / LV${String(state.meta.bestFloor || 0).padStart(2, "0")}</strong></div>
      <div class="sum-stat"><span>NEXT MILESTONE</span><strong style="color:#ffe866">${nextMs.tag}: ${nextMs.title} (+${nextMs.reward}★)</strong></div>
      <div class="sum-stat"><span>TICKETS EARNED</span><strong>+${state.runStats.ticketsEarned || 0} ★ (BANK: ${state.meta.tickets || 0}★)</strong></div>
      <div class="sum-stat"><span>PEAK COMBO / STREAK</span><strong>x${getComboRank(state.runStats.maxCombo || 0).mult} / 🔥${state.meta.dailyStreak || 0}d</strong></div>
    `;
  }
  if (retryBtn) {
    const cp = state.checkpoint;
    retryBtn.textContent = !isWin && cp ? `REWIND FLOOR ${String(cp.level).padStart(2, "0")} [SPACE]` : "PLAY AGAIN [SPACE]";
  }
  if (shopBtn) {
    const affordable = META_UPGRADES.some((u) => {
      const r = (state.meta.ranks && state.meta.ranks[u.id]) || 0;
      return r < u.maxRank && (state.meta.tickets || 0) >= getMetaCost(u, r);
    });
    shopBtn.textContent = affordable ? `★ UPGRADE SHOP (UNLOCK READY!)` : `★ ARCADE SHOP (${state.meta.tickets || 0}★)`;
    shopBtn.classList.toggle("pulse-ready", affordable);
  }
}

function syncVhsDraftUI() {
  const overlay = document.getElementById("vhs-draft-overlay");
  const cardsEl = document.getElementById("vhs-draft-cards");
  const subEl = document.getElementById("vhs-draft-sub");
  if (!overlay || !cardsEl) return;
  if (!state.vhsDraft) {
    overlay.classList.add("hidden");
    return;
  }
  overlay.classList.remove("hidden");
  if (subEl) {
    subEl.textContent = state.vhsDraft.source === "vending"
      ? "ALMOND-MATIC DISPENSED A RARE BOOTLEG — PICK 1 MOD TO SPLICE NOW!"
      : state.vhsDraft.source === "elite"
      ? "★ ELITE GLITCH-CROWNED BOUNTY — SPLICE 1 FREE BOOTLEG MOD!"
      : state.vhsDraft.source === "shrine"
      ? "☠ CURSED VHS PACT SEALED — CLAIM YOUR FORBIDDEN BOOTLEG MOD!"
      : "TAPE SYNC COMPLETE — SPLICE 1 BOOTLEG VHS MOD INTO YOUR SIGNAL!";
  }
  cardsEl.innerHTML = "";
  state.vhsDraft.choices.forEach((mod, idx) => {
    const curLv = mod.stackable ? (typeof state.vhsMods[mod.id] === "number" ? state.vhsMods[mod.id] : state.vhsMods[mod.id] ? 1 : 0) : 0;
    const lvTag = mod.stackable ? `LV${curLv + 1}/${mod.maxLevel || 3}` : mod.tag;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "vhs-card";
    btn.style.setProperty("--mod-color", mod.color);
    btn.innerHTML = `
      <div class="vhs-cassette-lid">
        <span class="vhs-code">[${idx + 1}] ${mod.code}</span>
        <span class="vhs-reels" aria-hidden="true"><i class="vhs-spool"></i><i class="vhs-bridge"></i><i class="vhs-spool"></i></span>
        <span class="vhs-tag">${lvTag}</span>
      </div>
      <div class="vhs-cassette-sticker">
        <div class="vhs-name">${mod.name}</div>
        <div class="vhs-desc">${mod.desc}</div>
      </div>
    `;
    btn.addEventListener("click", () => selectVhsMod(mod.id));
    cardsEl.appendChild(btn);
  });
}

function openVhsDraft(nextLevel = null, source = "floor") {
  const choices = pickDraftMods(state.vhsMods, Math.random, 3);
  state.vhsDraft = { choices, nextLevel, source };
  audio.playVHSInsert(3);
  syncVhsDraftUI();
}

function selectVhsMod(modId) {
  if (!state.vhsDraft) return;
  const mod = VHS_MODS.find((m) => m.id === modId) || state.vhsDraft.choices[0];
  const nextLvl = state.vhsDraft.nextLevel;
  const prevFusions = state.activeFusions ? state.activeFusions.map((f) => f.id) : [];
  if (mod.stackable) {
    const curLv = typeof state.vhsMods[mod.id] === "number" ? state.vhsMods[mod.id] : state.vhsMods[mod.id] ? 1 : 0;
    state.vhsMods[mod.id] = Math.min(mod.maxLevel || 3, curLv + 1);
  } else {
    state.vhsMods[mod.id] = true;
  }
  state.activeFusions = getActiveFusions(state.vhsMods);
  recordArchive("mods", mod.id);
  const newFusion = state.activeFusions.find((f) => !prevFusions.includes(f.id));
  if (newFusion) recordArchive("fusions", newFusion.id);
  state.vhsDraft = null;
  syncVhsDraftUI();
  audio.playVhsInsert();
  audio.playTapeSplice();
  if (newFusion) {
    audio.playJackpot();
    unlockAchievement("tape_fusion");
  }
  triggerHaptic("rescue");
  if (state.checkpoint) saveCheckpoint(state.checkpoint.level);
  if (typeof nextLvl === "number") {
    if (nextLvl > 99) {
      clearAutoResume();
      state.mode = "victory";
      awardTickets(60);
      state.runSummaryOpen = true;
      syncRunSummaryUI();
      showSubtitle("TAPE EJECTED — YOU ESCAPED CHANNEL EXT3!", 10);
    } else {
      startNewRun(nextLvl);
      const fuseNote = newFusion ? `\n★ TAPE FUSION UNLOCKED: ${newFusion.name} — ${newFusion.desc}` : "";
      showSubtitle(`* SPLICED [${mod.code}] ${mod.name}!${fuseNote}`, 6.8, false);
    }
  } else {
    state.visorEmote = { mood: "overdrive", timer: 2.2 };
    if (state.player) {
      spawnParticles(state.player.x, state.player.y - 6, [mod.color, "#ffffff", "#ffe866"], 28, 92);
      spawnPopup(state.player.x, state.player.y - 16, newFusion ? `FUSION: ${newFusion.name}!` : `SPLICED: ${mod.code}!`, newFusion ? newFusion.color : mod.color);
    }
    const fuseNote = newFusion ? `\n★ TAPE FUSION UNLOCKED: ${newFusion.name} — ${newFusion.desc}` : "";
    showSubtitle(`* SPLICED [${mod.code}] ${mod.name}!${fuseNote}`, 6.8, false);
  }
}

function damagePlayer(amount = 1, msg = null) {
  if (state.currentRoom?.specialRoom === "bright_oaks" || state.currentRoom?.specialRoom === "anime_shrine") return; // Safe sanctuary rooms!
  const pl = state.player;
  if (pl.invuln > 0) return;

  // ORB-01 (ALMOND BUBBLE): Absorbs 1 hit per floor completely!
  if (state.vhsMods.bubble_shield && state.bubbleShieldReady) {
    state.bubbleShieldReady = false;
    pl.invuln = 1.6;
    state.shake = Math.max(state.shake, 3.0);
    audio.playBouncePad();
    spawnParticles(pl.x, pl.y - 4, ["#66f6ff", "#ffffff", "#a8ffea"], 24, 88);
    spawnPopup(pl.x, pl.y - 16, "BUBBLE BLOCKED!!", "#66f6ff");
    showSubtitle("* ORB-01 ALMOND BUBBLE absorbed the hit! (Refreshes on next floor)", 4.2, false);
    return;
  }

  // << REW (REWIND BUFFER) VHS MOD: Once per floor, auto-rewinds fatal hits back to your Time-Echo!
  if (state.vhsMods.rewind_buffer && !state.rewindUsedOnFloor && pl.hp - amount <= 0) {
    state.rewindUsedOnFloor = true;
    if (state.timeEcho && state.timeEcho.roomKey === `${state.currentRoom.gx},${state.currentRoom.gy}`) {
      pl.x = state.timeEcho.x;
      pl.y = state.timeEcho.y;
    } else {
      pl.x = pl.safeX;
      pl.y = pl.safeY;
    }
    pl.invuln = 2.2;
    state.flash = 0.85;
    state.tearBoost = 1.0;
    state.hitstop = 0.055;
    audio.playRewindZip();
    triggerHaptic("rescue");
    spawnParticles(pl.x, pl.y, ["#5ceeff", "#ffffff", "#ff5ce8"], 28, 96);
    spawnPopup(pl.x, pl.y - 14, "<< TAPE REWIND!!", "#5ceeff");
    showSubtitle("* << REWIND BUFFER SAVED YOU! Tape snapped back 2 seconds before impact!", 5.2, false);
    return;
  }

  noteVcrDamage(state, pl.hp);
  noteAddictionDamage(state);
  pl.hp -= amount;
  if (state.floorMetrics) state.floorMetrics.damage += amount;
  pl.invuln = 1.5;
  state.visorEmote = { mood: "hurt", timer: 1.1 };
  // Ruffles occasionally reacts with concern when you take a hit (organic, never spammy!)
  if (state.dog && state.dog.rescued && (!state.dog.bubbleTimer || state.dog.bubbleTimer <= 0) && Math.random() < 0.58) {
    state.dog.bubbleText = Math.random() < 0.5 ? "ARF!?" : "!";
    state.dog.bubbleTimer = 1.9;
    audio.playDogBark(false);
  }
  state.combo.count = 0;
  state.combo.timer = 0;
  state.flash = 1.0;
  state.shake = Math.max(state.shake, 5.5);
  state.tearBoost = Math.max(state.tearBoost, 0.92);
  audio.playHit(false);
  triggerHaptic("damage");
  spawnParticles(pl.x, pl.y, ["#ff3b14", "#ff2878", "#ffffff"], 16, 78);
  if (msg) showSubtitle(msg, 4.2, false);
  if (pl.hp <= 0) {
    clearAutoResume();
    state.mode = "gameover";
    state.gameOverGrace = 0.75;
    state.meta.totalRuns = (state.meta.totalRuns || 0) + 1;
    saveMeta(state.meta);
    state.runSummaryOpen = true;
    dismissSubtitle();
    syncRunSummaryUI();
  }
}

function triggerCrank() {
  if (state.mode !== "playing" || state.paused || state.transition) return;
  const pl = state.player;
  if (pl.crankCd > 0) return;
  pl.crankCd = 0.24;
  pl.battery = Math.min(100, pl.battery + 18 * (getSkillMods(state).crankSpeedMul || 1.0));
  audio.playCrank();
  spawnParticles(pl.x, pl.y - 6, ["#ffe248", "#ffffff", "#52ff88"], 6, 42);
  completeTutorialStep("crank");
}

function firePulseAt(ox, oy, maxR, isEcho = false) {
  const pl = state.player;
  const room = state.currentRoom;
  const hasSoda = Boolean(state.upgrades && state.upgrades.sonic_soda);
  const pinball = Boolean(state.vhsMods.static_pinball);
  const overclock = Boolean(state.vhsMods.sanity_overclock && pl.sanity >= 70);

  state.pulses.push({ x: ox, y: oy, age: 0, life: hasSoda || overclock ? 0.38 : 0.3, maxR, echo: isEcho });
  if (overclock && !isEcho) {
    state.pulses.push({ x: ox, y: oy, age: -0.06, life: 0.36, maxR: maxR * 0.78, echo: true });
  }
  spawnParticles(ox, oy - 4, isEcho ? ["#5ceeff", "#ffffff", "#c87cff"] : ["#ff3b14", "#18b4ff", "#ffe842", "#ff2ea8"], hasSoda ? 18 : 10, hasSoda ? 96 : 72);

  // GOLDEN FIVE: Smashable themed supply crates explode into coins & combos on Pulse!
  if (room.supplyCrates) {
    for (const cr of room.supplyCrates) {
      if (!cr.broken && Math.hypot(cr.x - ox, cr.y - oy) < maxR + 14) {
        smashSupplyCrate(room, cr);
      }
    }
  }
  onCustomLevelPulse(state, ox, oy, maxR, audio, { spawnPopup, spawnParticles, awardTokens });

  // STORY SAGA: Pulse smashes The Broadcaster's Decoy Fake Exit TV for instant Defiance Bounty!
  if (room.fakeExitTv && !room.fakeExitTv.smashed && Math.hypot(room.fakeExitTv.x - ox, room.fakeExitTv.y - oy) < maxR + 22) {
    const tv = room.fakeExitTv;
    tv.smashed = true;
    state.storyFlags.defiance += 1;
    audio.playCrateSmash();
    audio.playJackpot();
    triggerHaptic("vhs");
    state.shake = Math.max(state.shake, 5.5);
    state.tearBoost = Math.max(state.tearBoost, 0.72);
    if (state.vcr) state.vcr.degaussFx = 1.0;
    audio.playDegauss();
    spawnParticles(tv.x, tv.y, ["#ff3e68", "#ffe848", "#62f4ff", "#ffffff"], 28, 96);
    spawnPopup(tv.x, tv.y - 12, "DECOY SMASHED!! +14★", "#ff4c6a");
    awardTokens(6, tv.x - 8, tv.y);
    awardTickets(14, tv.x + 8, tv.y);
    startDialogue([
      { speaker: "broadcaster", mood: "sinister", tear: 0.75, text: "{shake}{red}MY DECOY TRINITRON!!{/}{/} That was mahogany-grain laminate, Viewer #09! ({gold}+14 ★ • +6¢ • +1 DEFIANCE{/})" },
    ]);
  }

  // PHASE 2: Hidden Cracked Secret Wall (shatter with Sonic Amp OR high-speed bowling!)
  if (room.secretWall && !room.secretWall.broken) {
    const sw = room.secretWall;
    if (Math.hypot(sw.x - ox, sw.y - oy) < maxR + 22) {
      if (hasSoda || isEcho || state.feverTimer > 0) {
        sw.broken = true;
        audio.playHit(true);
        audio.playJackpot();
        triggerHaptic("vhs");
        spawnConfettiBurst(24);
        spawnParticles(sw.x, sw.y, ["#ffe848", "#5ceeff", "#ff68d8", "#ffffff"], 26, 94);
        spawnPopup(sw.x, sw.y + 8, "SECRET WALL!! ★", "#ffe848");
        awardTokens(4, sw.x - 8, sw.y + 12);
        awardTickets(10, sw.x + 8, sw.y + 12);
        addScore(600, sw.x, sw.y + 10);
        room.pickups.push({ type: "almond", x: sw.x, y: sw.y + 18, collected: false });
        showSubtitle("* CRACK-BOOM!! You blew open a hidden Secret Wall alcove! (+4¢, +10 ★ & Almond Water!)", 4.2, false);
      } else {
        audio.playCrack();
        showSubtitle("* Hairline cracks shimmer in the wall! Smash it with SONIC AMP (LV02), FEVER, or bowl a chair into it!", 4.2, false);
      }
    }
  }

  // Reinforced Cracked Security Vault (Animal Well / Baldi upgrade gate!)
  if (room.crackedVault && !room.crackedVault.broken) {
    const v = room.crackedVault;
    if (Math.hypot(v.x - ox, v.y - oy) < maxR + 18) {
      if (hasSoda) {
        v.broken = true;
        audio.playHit(true);
        audio.playPickup(true);
        triggerHaptic("vhs");
        state.hitstop = 0.048;
        state.tearBoost = Math.max(state.tearBoost, 0.65);
        spawnParticles(v.x, v.y, ["#ffe866", "#ff66aa", "#6cf6ff", "#ffffff"], 26, 95);
        spawnPopup(v.x, v.y - 10, "VAULT SMASH!!", "#ffe866");
        room.pickups.push({ type: "treat", x: v.x - 10, y: v.y + 4, collected: false });
        room.pickups.push({ type: "almond", x: v.x + 10, y: v.y + 4, collected: false });
        room.pickups.push({ type: "token", x: v.x, y: v.y + 10, collected: false });
        showSubtitle("* KABOOM! Your Sonic Amp shattered the Cracked Vault!\n* Secret supplies spilled out!", 4.4);
      } else {
        audio.playCrack();
        spawnParticles(v.x, v.y, ["#9aa8bc", "#ffe066"], 8, 45);
        showSubtitle("* Reinforced Cracked Vault — too thick for your regular Pulse!\n* Find the SONIC AMP upgrade on Level 02 to smash vaults like this open.", 4.8);
      }
    }
  }
  // Shatter glitch walls
  for (let r = 0; r < ROOM_ROWS; r++) {
    for (let c = 0; c < ROOM_COLS; c++) {
      if (room.grid[r][c] === TILE.GLITCH_WALL) {
        const cx = c * TILE_SIZE + TILE_SIZE / 2;
        const cy = r * TILE_SIZE + TILE_SIZE / 2;
        if (Math.hypot(cx - ox, cy - oy) < maxR + 10) {
          room.grid[r][c] = TILE.FLOOR;
          spawnParticles(cx, cy, ["#ff3b14", "#24e8ff", "#ff2ea8", "#ffe842"], 16, 85);
          state.tearBoost = Math.max(state.tearBoost, 0.55);
          audio.playHit(true);
        }
      }
    }
  }

  // PHYSICS FURNITURE BOWLING! Launch chairs/carts/desks across the room to ricochet & bowl into monsters!
  const timeBilliards = state.activeFusions.some((f) => f.id === "time_billiards") && Boolean(state.timeEcho);
  for (const f of room.furniture) {
    const dx = f.x - ox;
    const dy = f.y - oy;
    const d = Math.hypot(dx, dy);
    if (d < maxR + 16) {
      f.stunTimer = 2.6;
      f.moving = false;
      const nx = dx / (d || 1);
      const ny = dy / (d || 1);
      const lowG = state.dungeon && state.dungeon.anomaly && state.dungeon.anomaly.id === "low_gravity" ? 1.45 : 1.0;
      const launchSp = (pinball ? 315 : hasSoda ? 265 : 225) * (timeBilliards ? 1.38 : 1.0) * lowG;
      f.vx = nx * launchSp;
      f.vy = ny * launchSp;
      f.spin = (Math.random() < 0.5 ? 1 : -1) * (pinball ? 14 : 9);
      f.bowling = true;
      audio.playFurnitureScrape();
      spawnPopup(f.x, f.y - 10, timeBilliards ? "TIME BILLIARDS!!" : pinball ? "PINBALL!!" : "SLIDE!", "#ffbe48");
      spawnParticles(f.x, f.y, ["#ffe866", "#5ceeff", "#ffffff"], 8, 65);
    }
  }

  // Kick & Squeak Rubber Ducks across the room to lure monsters & Big Bads!
  if (room.toys) {
    for (const toy of room.toys) {
      const dx = toy.x - ox;
      const dy = toy.y - oy;
      const d = Math.hypot(dx, dy);
      if (d < maxR + 16) {
        const nx = dx / (d || 1);
        const ny = dy / (d || 1);
        toy.vx = nx * 240;
        toy.vy = ny * 240;
        toy.lureTimer = 6.5;
        audio.playRubberDuck();
        spawnPopup(toy.x, toy.y - 10, "SQUEAK!!", "#ffea48");
      }
    }
  }

  // Clear nearby Watcher static orbs
  for (let i = room.projectiles.length - 1; i >= 0; i--) {
    const orb = room.projectiles[i];
    if (Math.hypot(orb.x - ox, orb.y - oy) < maxR + 8) {
      spawnParticles(orb.x, orb.y, ["#3cf4ff", "#ff2a88"], 8, 60);
      room.projectiles.splice(i, 1);
    }
  }

  // Fight off SMALL monsters (killable! Supports Pinball Bowling + Combo + Hitstop!)
  for (const e of room.enemies) {
    if (e.hp <= 0) continue;
    const dx = e.x - ox;
    const dy = e.y - oy;
    const d = Math.hypot(dx, dy);
    if (d < maxR + 14) {
      const skm = getSkillMods(state);
      // ★ BASEKIT PHOSPHOR CRIT SHATTER + ANIME KATANA BLADE FOCUS!
      const isBlindedCrit = e.blindTimer > 0;
      const bladeBonus = (state.bladeFocusCharges || 0) > 0 ? 1 : 0;
      const blindShatter = isBlindedCrit ? 1 + (skm.blindShatterDmg || 0) : 0;
      const dmg = (overclock ? 2 : 1) + (state.upgrades.master_tape ? 1 : 0) + (skm.pulseBonusDmg || 0) + blindShatter + bladeBonus;
      e.hp -= dmg;
      e.awake = true;
      e.hitFlash = isBlindedCrit ? 0.28 : 0.18;
      e.stunTimer = hasSoda || pinball || isBlindedCrit ? 0.72 : 0.30;
      e.pinball = pinball || isBlindedCrit;
      const nx = dx / (d || 1);
      const ny = dy / (d || 1);
      const knock = (pinball ? 320 : isBlindedCrit ? 285 : hasSoda ? 255 : 155) * (skm.pulseKnockMul || 1.0);
      e.vx = nx * knock;
      e.vy = ny * knock;
      state.shake = Math.max(state.shake, isBlindedCrit ? 5.0 : e.hp <= 0 ? 4.4 : 2.4);
      state.hitstop = Math.max(state.hitstop, isBlindedCrit ? 0.048 : e.hp <= 0 ? 0.042 : 0.022);
      audio.playHit(true);
      spawnParticles(
        e.x,
        e.y - 6,
        isBlindedCrit ? ["#ffe848", "#6cf8ff", "#ffffff", "#ff5ce8"] : ["#ff3b14", "#0d6eff", "#ffe028", "#6cf2ff"],
        isBlindedCrit ? 28 : e.hp <= 0 ? 24 : 11,
        isBlindedCrit ? 104 : 86
      );
      if (isBlindedCrit) {
        e.blindTimer = 0; // consume blind into explosive Phosphor Crit!
        if (pl) pl.battery = Math.min(100, pl.battery + 18);
        awardTokens(2, e.x, e.y - 4);
        addViewers(state, 350, "PHOSPHOR CRIT", e.x, e.y, audio, getAddictionHelpers());
        spawnPopup(e.x, e.y - 20, "⚡ PHOSPHOR CRIT! +2¢", "#ffe848");
      }
      if (e.hp <= 0) {
        if (skm.dashResetOnKo && pl) pl.dashCd = 0;
        addCombo(1, e.x, e.y);
        boostVcrRewindCharge(state, 0.22);
        addViewers(state, 420, "ZAP KO", e.x, e.y, audio, getAddictionHelpers());
        advanceDare("zap_3", 1);
        if (state.upgrades.chrono_coil) {
          state.chronoSlowTimer = Math.max(state.chronoSlowTimer, 2.2);
          pl.battery = Math.min(100, pl.battery + 18);
        }
        if (state.vhsMods.vampire_crt) {
          state.siphonKills = (state.siphonKills || 0) + 1;
          if (state.siphonKills % 4 === 0) {
            pl.hp = Math.min(pl.maxHp, pl.hp + 1);
            pl.sanity = Math.min(100, pl.sanity + 20);
            spawnPopup(pl.x, pl.y - 16, "DRAIN +1 HEART!", "#ff4878");
            audio.playPickup(true);
          }
        }
        spawnPopup(e.x, e.y - 8, state.feverTimer > 0 ? "FEVER ZAP!!" : "ZAPPED!", state.feverTimer > 0 ? "#ff5ce8" : "#6cf2ff");
        awardTokens(state.feverTimer > 0 ? 2 : 1, e.x + 8, e.y);
        awardTickets(state.feverTimer > 0 ? 2 : 1);
        addScore(150);
        if (e.isElite) handleEliteDefeat(e);
        if (overclock || Math.random() < 0.38) {
          room.pickups.push({
            type: overclock ? "almond" : Math.random() < 0.55 ? "battery" : "almond",
            x: Math.max(20, Math.min(ROOM_W - 20, e.x)),
            y: Math.max(20, Math.min(ROOM_H - 20, e.y)),
            collected: false,
          });
        }
      } else {
        spawnPopup(e.x, e.y - 8, "BONK!", "#ffe048");
      }
    }
  }

  // MILESTONE BOSS SET-PIECE PYLONS (LV10 / LV20 / LV70 / LV99): Pulse shatters them!
  if (room.exitPortal && room.exitPortal.bossWave && !room.exitPortal.bossCleared && room.exitPortal.bossWave.pylons) {
    const bw = room.exitPortal.bossWave;
    const pylonDmg = (state.feverTimer > 0 ? 2 : 1) + (state.upgrades && state.upgrades.master_tape ? 1 : 0);
    for (const py of bw.pylons) {
      if (py.hp <= 0) continue;
      if (Math.hypot(py.x - ox, py.y - oy) < maxR + 22) {
        py.hp = Math.max(0, py.hp - pylonDmg);
        py.hitFlash = 0.25;
        audio.playHit(true);
        state.shake = Math.max(state.shake, 4.0);
        state.hitstop = Math.max(state.hitstop, 0.032);
        spawnParticles(py.x, py.y - 6, [py.color || "#5ceeff", "#ffe848", "#ffffff"], 18, 86);
        if (py.hp <= 0) {
          bw.timer = Math.max(0.2, bw.timer - 4.0);
          awardTokens(2, py.x, py.y);
          addScore(450, py.x, py.y);
          spawnPopup(py.x, py.y - 16, "⚡ PYLON SHATTERED!", "#ffe848");
          audio.playJackpot();
        } else {
          spawnPopup(py.x, py.y - 14, `CRACK (${py.hp}/${py.maxHp})`, py.color || "#5ceeff");
        }
      }
    }
  }

  // GOLDEN STATIC IMP (Treasure Goblin!) — bonk it before it warps away for a MEGA PINATA!
  if (room.staticImp && !room.staticImp.defeated && !room.staticImp.escaped) {
    const imp = room.staticImp;
    const dImp = Math.hypot(imp.x - ox, imp.y - oy);
    if (dImp < maxR + 18) {
      damageStaticImp(room, imp, state.feverTimer > 0 ? 2 : 1, (imp.x - ox) / (dImp || 1), (imp.y - oy) / (dImp || 1));
    }
  }

  // GIANT BIG BADS: unkillable! Pulse only briefly flinches/pushes them so you can escape!
  const apexList = state.dungeon.apexes || (state.dungeon.apex ? [state.dungeon.apex] : []);
  const roomKey = `${room.gx},${room.gy}`;
  for (const ax of apexList) {
    if (ax.roomKey !== roomKey) continue;
    const dx = ax.x - ox;
    const dy = ax.y - oy;
    const d = Math.hypot(dx, dy);
    if (d < maxR + 22) {
      ax.hitFlash = 0.22;
      ax.stunTimer = hasSoda ? 0.68 : 0.48;
      ax.vx = (dx / (d || 1)) * (hasSoda ? 140 : 90);
      ax.vy = (dy / (d || 1)) * (hasSoda ? 140 : 90);
      audio.playApexDread(ax.kind);
      spawnPopup(ax.x, ax.y - 18, "STAGGERED!", "#ff66aa");
      spawnParticles(ax.x, ax.y - 14, [ax.ringColor || "#ff2618", "#1cd8ff", "#090510"], 14, 90);
    }
  }
}

function damageStaticImp(room, imp, dmg = 1, nx = 1, ny = 0) {
  if (!imp || imp.defeated || imp.escaped) return;
  imp.active = true;
  imp.hp -= dmg;
  imp.hitFlash = 0.22;
  imp.vx = nx * 170;
  imp.vy = ny * 170;
  state.hitstop = Math.max(state.hitstop, 0.045);
  state.shake = Math.max(state.shake, 4.4);
  if (imp.hp <= 0) {
    imp.defeated = true;
    state.runStats.imps = (state.runStats.imps || 0) + 1;
    state.meta.totalImps = (state.meta.totalImps || 0) + 1;
    saveMeta(state.meta);
    unlockAchievement("imp_buster");
    audio.playJackpot();
    triggerHaptic("vhs");
    spawnParticles(imp.x, imp.y - 6, ["#ffd84d", "#ff5ce8", "#5ceeff", "#ffffff"], 36, 112);
    spawnPopup(imp.x, imp.y - 16, "IMP BUSTED!!", "#ffe848");
    addCombo(3, imp.x, imp.y);
    awardTokens(6, imp.x - 10, imp.y);
    awardTickets(state.vhsMods.imp_radar ? 32 : 16, imp.x + 10, imp.y);
    addScore(1200, imp.x, imp.y);
    spawnConfettiBurst(28);
    room.pickups.push({ type: "almond", x: Math.max(22, Math.min(ROOM_W - 22, imp.x - 10)), y: imp.y + 4, collected: false });
    room.pickups.push({ type: "treat", x: Math.max(22, Math.min(ROOM_W - 22, imp.x + 10)), y: imp.y + 4, collected: false });
    pushHypeTicker(state, "★ GOLDEN IMP BUSTED!! +6¢ • +16★ • BONUS LOOT!! ★", "#ffe848", 3.4);
  } else {
    audio.playImpGiggle();
    spawnParticles(imp.x, imp.y - 4, ["#ffd84d", "#ffffff"], 12, 74);
    spawnPopup(imp.x, imp.y - 12, "COIN DROP!", "#ffd84d");
    room.pickups.push({ type: "token", x: imp.x, y: imp.y, collected: false });
  }
}

function triggerPulse() {
  if (state.mode !== "playing" || state.paused || state.transition || state.vhsDraft || state.shopOpen || state.runSummaryOpen) return;
  if (state.crawlVent && state.crawlVent.active) {
    triggerCrawlVentPulse(state.crawlVent, audio, { triggerHaptic });
    return;
  }
  const pl = state.player;
  if (pl.pulseCd > 0) return;
  const turboRank = (state.meta.ranks && state.meta.ranks.turbo_cap) || 0;
  const chromaCd = state.dungeon && state.dungeon.anomaly && state.dungeon.anomaly.id === "neon_overdrive" ? 0.84 : 1.0;
  const cdMul = Math.max(0.48, 1 - turboRank * 0.14) * (state.feverTimer > 0 ? 0.62 : 1.0) * chromaCd;
  // Balanced early-game cadence (0.76s base CD, 46px base reach) so monsters stay genuinely scary until you upgrade!
  pl.pulseCd = 0.76 * cdMul;
  state.pulseCounter = (state.pulseCounter || 0) + 1;
  audio.playPulse();
  triggerHaptic("pulse");
  state.tearBoost = Math.max(state.tearBoost, 0.32);
  completeTutorialStep("pulse");

  const hasSoda = Boolean(state.upgrades && state.upgrades.sonic_soda);
  const overclock = Boolean(state.vhsMods.sanity_overclock && pl.sanity >= 70);
  const feverScale = state.feverTimer > 0 ? 1.22 : 1.0;
  const skm = getSkillMods(state);
  const maxR = Math.round((hasSoda ? 74 : 46) * (overclock ? 1.32 : 1.0) * feverScale * (skm.pulseRadiusMul || 1.0));

  firePulseAt(pl.x, pl.y, maxR, false);
  if ((state.bladeFocusCharges || 0) > 0) {
    state.bladeFocusCharges -= 1;
    spawnParticles(pl.x, pl.y, ["#ff68e8", "#5ceeff", "#ffffff"], 14, 96);
    spawnPopup(pl.x, pl.y - 16, `⚔ BLADE WAVE! (${state.bladeFocusCharges} LEFT)`, "#ff78e8");
  }

  // ★ PRIME TIME OVERDRIVE & PULSE LV4 MASTER AMP fire independent echo waves!
  if (state.addict && state.addict.primeTimer > 0) {
    state.delayedEchoes.push({ x: pl.x, y: pl.y, maxR: Math.round(maxR * 1.15), timer: 0.16 });
  }
  if (skm.doubleEchoWave) {
    state.delayedEchoes.push({ x: pl.x, y: pl.y, maxR: Math.round(maxR * 1.08), timer: 0.28 });
  }

  // TRINITRON OVERCHARGE: Unlocks at LIGHT LV2+ (keeps LV00-LV01 grounded & scary!) — manual [G] still works anytime!
  const degThresh = skm.degaussThreshold || 95;
  const lightRank = (state.skills && state.skills.ranks && state.skills.ranks.light) || 0;
  if (lightRank >= 2 && (pl.battery >= degThresh || (pl.maxLightGrace || 0) > 0) && (!state.vcr || (state.vcr.degaussCd || 0) <= 0)) {
    pl.maxLightGrace = 0;
    doDegaussWave(true);
  }

  // SUB-80 (BASS DROP ECHO): Queue a delayed seismic 2nd shockwave 0.42s later!
  if (state.vhsMods.bass_drop) {
    state.delayedEchoes.push({ x: pl.x, y: pl.y, maxR: Math.round(maxR * 0.95), timer: 0.42 });
  }

  // << REW (REWIND BUFFER): Also detonate a simultaneous pulse from your cyan Time-Echo ghost!
  const room = state.currentRoom;
  if (state.vhsMods.rewind_buffer && state.timeEcho && state.timeEcho.roomKey === `${room.gx},${room.gy}`) {
    firePulseAt(state.timeEcho.x, state.timeEcho.y, Math.round(maxR * 0.9), true);
  }

  // HONK! DECOY TAPE: Every 5th Pulse (with 8s cooldown) tosses 1 temporary 3.2s Squeaky Decoy Duck!
  if (state.vhsMods.clown_cartridge && state.pulseCounter % 5 === 0 && (state.duckModCd || 0) <= 0 && room.mode !== "sidescroll") {
    const aimAng = pl.dir === "up" ? -Math.PI / 2 : pl.dir === "down" ? Math.PI / 2 : pl.dir === "left" ? Math.PI : 0;
    room.toys = room.toys || [];
    if (room.toys.length >= 1) room.toys.shift();
    state.duckModCd = 8.0;
    room.toys.push({
      kind: "duck",
      x: pl.x + Math.cos(aimAng) * 14,
      y: pl.y + Math.sin(aimAng) * 14,
      vx: Math.cos(aimAng) * 195,
      vy: Math.sin(aimAng) * 195,
      honkCd: 0.15,
      lureTimer: 3.2,
      squeaksLeft: 3,
      maxLife: 5.5,
    });
    audio.playRubberDuck();
    spawnPopup(pl.x, pl.y - 16, "DECOY HONK!", "#ffea48");
  }
}

function triggerSiloJump() {
  if (state.mode !== "playing" || state.paused || state.transition || state.storyCard) return;
  const pl = state.player;
  if (!pl) return;
  pl.jumpBufferTimer = 0.14;
}

function triggerDash() {
  if (state.mode !== "playing" || state.paused || state.transition) return;
  if (state.crawlVent && state.crawlVent.active) {
    const mx = (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) - (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0) + (Math.abs(touchInput.stickX) > 0.16 ? touchInput.stickX : 0);
    triggerCrawlVentDash(state.crawlVent, mx, audio, { triggerHaptic });
    return;
  }
  if (state.currentRoom && state.currentRoom.mode === "sidescroll") {
    triggerSiloJump();
    return;
  }
  const pl = state.player;
  if (pl.dashCd > 0) return;
  let dx = 0;
  let dy = 0;
  if (keys.has("KeyW") || keys.has("ArrowUp")) dy -= 1;
  if (keys.has("KeyS") || keys.has("ArrowDown")) dy += 1;
  if (keys.has("KeyA") || keys.has("ArrowLeft")) dx -= 1;
  if (keys.has("KeyD") || keys.has("ArrowRight")) dx += 1;
  if (dx === 0 && dy === 0 && (Math.abs(touchInput.stickX) > 0.16 || Math.abs(touchInput.stickY) > 0.16)) {
    dx = touchInput.stickX;
    dy = touchInput.stickY;
  }
  if (dx === 0 && dy === 0) {
    if (pl.dir === "up") dy = -1;
    else if (pl.dir === "down") dy = 1;
    else if (pl.dir === "left") dx = -1;
    else dx = 1;
  }
  const len = Math.hypot(dx, dy) || 1;
  pl.dashDx = dx / len;
  pl.dashDy = dy / len;
  const turboRank = (state.meta.ranks && state.meta.ranks.turbo_cap) || 0;
  const skmDash = getSkillMods(state);
  const dashCdMul = Math.max(0.45, 1 - turboRank * 0.16) * (skmDash.dashCdMul || 1.0);
  pl.dashTimer = (state.upgrades.spring_boots ? 0.22 : 0.17) + (skmDash.dashDurBonus || 0);
  pl.dashCd = Math.max(0.22, (state.vhsMods.carpet_skates ? 0.34 : 0.68) * dashCdMul);
  pl.invuln = Math.max(pl.invuln, pl.dashTimer + 0.06);
  if (state.upgrades.phase_cloak) state.cloakTimer = 1.25;
  if (state.vhsMods.chrono_frame) state.chronoSlowTimer = Math.max(state.chronoSlowTimer, 1.8);
  if (state.vhsMods.rewind_buffer && state.currentRoom) {
    const sk = pl.dir === "up" ? "playerUp" : pl.dir === "left" ? "playerLeft" : pl.dir === "right" ? "playerRight" : "playerDown";
    state.timeEcho = { x: pl.x, y: pl.y, timer: 2.6, roomKey: `${state.currentRoom.gx},${state.currentRoom.gy}`, spriteKey: sk };
  }
  if (state.vhsMods.carpet_skates && state.currentRoom) {
    state.currentRoom.confetti = state.currentRoom.confetti || [];
    state.currentRoom.confetti.push({ x: pl.x, y: pl.y, life: 4.5, age: 0 });
  }
  audio.playDash();
  triggerHaptic("dash");
  state.tearBoost = Math.max(state.tearBoost, 0.24);
  completeTutorialStep("dash");
}

function triggerDogBarkScare(room, dog) {
  if (!room || !dog || !dog.rescued) return false;
  let scared = 0;
  for (const e of room.enemies) {
    if (e.hp <= 0) continue;
    const dx = e.x - dog.x;
    const dy = e.y - dog.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d < 118) {
      e.blindTimer = 2.6;
      e.stunTimer = 0.65;
      e.vx = (dx / d) * 195;
      e.vy = (dy / d) * 195;
      scared++;
    }
  }
  // Even scares away Bright Oaks Bible kids briefly!
  if (room.brightOaks && room.brightOaks.kids.length) {
    for (const k of room.brightOaks.kids) {
      const dx = k.x - dog.x;
      const dy = k.y - dog.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < 110) {
        k.x = Math.max(20, Math.min(ROOM_W - 20, k.x + (dx / d) * 34));
        k.y = Math.max(20, Math.min(ROOM_H - 20, k.y + (dy / d) * 34));
        k.bubble = "AAAH! DOG!";
        scared++;
      }
    }
  }
  dog.bubbleText = "WOOF!! 🔊";
  dog.bubbleTimer = 2.2;
  audio.playBarkShockwave();
  triggerHaptic("pulse");
  state.shake = Math.max(state.shake, 3.0);
  state.pulses.push({ x: dog.x, y: dog.y, age: 0, life: 0.38, maxR: 88 });
  spawnParticles(dog.x, dog.y - 6, ["#ffae42", "#ffe866", "#ffffff", "#7cf6ff"], 18, 86);
  return scared > 0;
}

function triggerDogTreat() {
  if (state.mode !== "playing" || state.paused || state.transition || state.storyCard) return;
  const dog = state.dog;
  if (!dog.rescued) {
    if (dog.treats > 0) {
      showSubtitle("* You hold up a Mysterious Dog Treat.\n  (...Nothing happens. Yet.)", 4.2, true);
    } else {
      showSubtitle("* Your treat pocket is empty.", 3.0, false);
    }
    return;
  }
  // If Bark Megaphone is equipped and player has no treats (or dog is resting), still allow free Bark Scare!
  if (state.upgrades.bark_collar && (dog.treats <= 0 || dog.cooldown > 0)) {
    if (dog.barkCd <= 0) {
      dog.barkCd = 4.5;
      triggerDogBarkScare(state.currentRoom, dog);
      showSubtitle("* WOOF!! Your poodle's Bark Megaphone scares nearby entities right away!", 4.2, false);
    } else {
      showSubtitle(`* Bark Megaphone recharging (${Math.ceil(dog.barkCd)}s)...`, 2.5, false);
    }
    return;
  }
  if (dog.assistTimer > 0) {
    if (state.upgrades.bark_collar && dog.barkCd <= 0) {
      dog.barkCd = 4.5;
      triggerDogBarkScare(state.currentRoom, dog);
    } else {
      showSubtitle(`* Pup already has ZOOMIES + flashlight (${Math.ceil(dog.assistTimer)}s left)!`, 2.4, false);
    }
    return;
  }
  if (dog.cooldown > 0) {
    showSubtitle(`* Pup is catching his breath (${Math.ceil(dog.cooldown)}s cooldown)`, 2.6, false);
    return;
  }
  if (dog.treats <= 0) {
    showSubtitle("* Out of treats! Search alcoves for more crunchy bones.", 3.4, false);
    return;
  }
  dog.treats -= 1;
  dog.assistTimer = 6.5;
  dog.bubbleText = "ZOOMIES! ♥";
  dog.bubbleTimer = 2.4;
  audio.playDogBark(true);
  if (state.upgrades.bark_collar) {
    dog.barkCd = 4.5;
    triggerDogBarkScare(state.currentRoom, dog);
  }
  triggerHaptic("rescue");
  spawnParticles(dog.x, dog.y - 8, ["#ffe494", "#ffffff", "#ff6892", "#7cf6ff"], 18, 72);
  showSubtitle("* TREAT BOOST! Pup grabbed your light + ZOOMIES (+22% speed) for 6.5s!", 4.4, false);
}

function triggerInteract() {
  if (state.mode !== "playing" || state.paused || state.transition || state.storyCard || state.vhsDraft) return;
  // If an interactive dialog is currently pausing the action, pressing [E] / READ smoothly resumes!
  if (state.dialogPaused && state.subtitle) {
    if ((state.subtitleAge || 0) >= 0.16) advanceDialogue();
    return;
  }
  const room = state.currentRoom;
  const pl = state.player;
  if (!room || !pl) return;

  // STORY SAGA: LV04 MILO'S LIVE SIGNAL CAMP (Interactive Reunion + Choices!)
  if (room.miloCamp && Math.hypot(pl.x - room.miloCamp.x, pl.y - room.miloCamp.y) < 58) {
    const camp = room.miloCamp;
    state.storyFlags.miloMet = true;
    if (!camp.talked) {
      camp.talked = true;
      audio.playPickup(true);
      triggerHaptic("rescue");
      startDialogue(getMiloReunionScene(state.dog.rescued, state.storyFlags.defiance));
    } else {
      startDialogue([
        { speaker: "milo", mood: "happy", text: "Grab all 3 Memory Reels and meet me at the {gold}Floor 05 Terror Hotel Exit TV{/}—we're kicking CH-00's door off its hinges." },
      ]);
    }
    return;
  }

  // STORY SAGA: LV06 START ROOM — MILO'S CRACKED WALKMAN (Tragedy Aftermath + Walkman Buff!)
  if (room.miloWalkman && Math.hypot(pl.x - room.miloWalkman.x, pl.y - room.miloWalkman.y) < 52) {
    const wm = room.miloWalkman;
    wm.played = true;
    state.storyFlags.walkmanBuff = true;
    pl.sanity = 100;
    pl.battery = 100;
    pl.overchargeTimer = 8.0;
    audio.playPickup(true);
    triggerHaptic("rescue");
    spawnParticles(wm.x, wm.y, ["#ffe262", "#62f4ff", "#ff88c2", "#ffffff"], 22, 74);
    startDialogue(getMiloWalkmanScene());
    return;
  }

  // OPTIONAL RISK/REWARD: SWEEPS WEEK CHALLENGE TERMINAL!
  if (room.sweepsTerminal && !room.sweepsTerminal.used && !room.sweepsTerminal.active && Math.hypot(pl.x - room.sweepsTerminal.x, pl.y - room.sweepsTerminal.y) < 54) {
    triggerSweepsChallenge(state, audio, getAddictionHelpers());
    return;
  }

  // STORY SAGA: THE BROADCASTER'S FAKE EXIT TV TWIST!
  if (room.fakeExitTv && !room.fakeExitTv.smashed && Math.hypot(pl.x - room.fakeExitTv.x, pl.y - room.fakeExitTv.y) < 58) {
    room.fakeExitTv.triggered = true;
    audio.playSignalHijack();
    triggerHaptic("roar");
    state.shake = Math.max(state.shake, 5.5);
    state.tearBoost = Math.max(state.tearBoost, 0.9);
    startDialogue(getFakeTvTrapScene());
    return;
  }

  // 00-G5. GOLDEN FIVE (LV00–LV05) SIGNATURE INTERACTIVE LANDMARKS!
  if (room.paIntercom && Math.hypot(pl.x - room.paIntercom.x, pl.y - room.paIntercom.y) < 58) {
    const pa = room.paIntercom;
    const line = LOBBY_PA_LINES[pa.count % LOBBY_PA_LINES.length];
    pa.count += 1;
    audio.playNeighborVoice("glitch", "Attention wanderers.");
    if (!pa.paid) {
      pa.paid = true;
      awardTokens(2, pa.x, pa.y + 12);
      addScore(150, pa.x, pa.y + 8);
      if (state.floorMetrics) state.floorMetrics.secrets += 1;
    }
    showSubtitle(line, 5.8, true, "hazmat");
    return;
  }

  if (room.megCamp && Math.hypot(pl.x - room.megCamp.x, pl.y - room.megCamp.y) < 58) {
    const camp = room.megCamp;
    if (!camp.used) {
      camp.used = true;
      state.espressoTimer = 20.0;
      pl.hp = Math.min(pl.maxHp, pl.hp + 1);
      pl.sanity = 100;
      awardTokens(3, camp.x, camp.y - 8);
      awardTickets(6, camp.x + 10, camp.y - 8);
      addScore(400, camp.x, camp.y);
      if (state.floorMetrics) state.floorMetrics.secrets += 1;
      spawnConfettiBurst(24);
      audio.playDrink();
      audio.playPickup(true);
      triggerHaptic("rescue");
      spawnPopup(camp.x, camp.y - 18, "⚡ ESPRESSO BOOST!!", "#ffe848");
      showSubtitle("* M.E.G. BREAKROOM CAMP: You down an espresso thick enough to patch drywall.\n  +20% Speed for 20s, +1 Heart, Full Sanity, +3¢ & +6 ★.", 5.8, true, "hazmat");
    } else {
      showSubtitle("* The camp lantern ticks warmly. Empty carafe, burnt grounds, and a sticky note: \"DON'T BLINK ON FLOOR 02.\"", 4.8, true, "hazmat");
    }
    return;
  }

  if (room.steamValve && Math.hypot(pl.x - room.steamValve.x, pl.y - room.steamValve.y) < 58) {
    const v = room.steamValve;
    if (v.cooldown > 0) {
      audio.playUiDenied();
      spawnPopup(v.x, v.y - 12, `WAIT ${Math.ceil(v.cooldown)}s`, "#ff9874");
      showSubtitle(`* The Brass Steam Valve is re-pressurizing (${Math.ceil(v.cooldown)}s)...`, 3.2, false);
      return;
    }
    v.cooldown = 7.5;
    v.blastTimer = 0.8;
    v.uses += 1;
    audio.playSteamBlast();
    triggerHaptic("pulse");
    state.shake = Math.max(state.shake, 4.5);
    spawnParticles(v.x, v.y, ["#ffffff", "#d8f4ff", "#ffe866"], 28, 110);
    let launched = 0;
    for (const e of room.enemies || []) {
      if (e.hp <= 0) continue;
      const d = Math.hypot(e.x - v.x, e.y - v.y);
      if (d < 130) {
        const ang = Math.atan2(e.y - v.y, e.x - v.x);
        e.vx = Math.cos(ang) * 240;
        e.vy = Math.sin(ang) * 240;
        e.stunTimer = Math.max(e.stunTimer || 0, 2.2);
        e.hp -= 1;
        e.hitFlash = 0.25;
        launched++;
      }
    }
    if (v.uses <= 2) {
      awardTokens(2, v.x + 8, v.y + 8);
      addScore(300 + launched * 150, v.x, v.y);
      if (state.floorMetrics && v.uses === 1) state.floorMetrics.secrets += 1;
    }
    addCombo(1 + launched, v.x, v.y);
    spawnPopup(v.x, v.y - 16, launched > 0 ? `STEAM KO x${launched}!!` : "STEAM BLAST!!", "#d8f4ff");
    showSubtitle(
      launched > 0
        ? `* PSSSSSHHHH!! Pressurized steam BLASTS ${launched} entity(s) across Pipe Dreams! (+${300 + launched * 150} SCR!)`
        : "* PSSSSSHHHH!! You crank the red brass valve — a roaring plume of steam clears the room & shakes loose Brass Tokens!",
      4.4,
      false
    );
    return;
  }

  if (room.teslaCoil && Math.hypot(pl.x - room.teslaCoil.x, pl.y - room.teslaCoil.y) < 58) {
    const c = room.teslaCoil;
    if (c.cooldown > 0) {
      audio.playUiDenied();
      spawnPopup(c.x, c.y - 12, `WAIT ${Math.ceil(c.cooldown)}s`, "#7cf6ff");
      showSubtitle(`* Tesla Arc Coil recharging capacitors (${Math.ceil(c.cooldown)}s)...`, 3.2, false);
      return;
    }
    c.cooldown = 8.0;
    c.arcTimer = 0.75;
    c.uses += 1;
    pl.battery = 100;
    pl.overchargeTimer = 10;
    audio.playTeslaZap();
    triggerHaptic("vhs");
    state.flash = 0.4;
    state.shake = Math.max(state.shake, 4.0);
    spawnParticles(c.x, c.y - 8, ["#7cf6ff", "#ffffff", "#ffe848"], 30, 105);
    let zapped = 0;
    for (const e of room.enemies || []) {
      if (e.hp <= 0) continue;
      e.stunTimer = Math.max(e.stunTimer || 0, 3.6);
      e.hp -= 1;
      e.hitFlash = 0.32;
      zapped++;
    }
    if (c.uses <= 2) {
      awardTokens(2, c.x - 8, c.y + 8);
      addScore(300 + zapped * 150, c.x, c.y);
      if (state.floorMetrics && c.uses === 1) state.floorMetrics.secrets += 1;
    }
    addCombo(1 + zapped, c.x, c.y);
    spawnPopup(c.x, c.y - 20, zapped > 0 ? `⚡ ZAPPED x${zapped}!!` : "⚡ 100% OVERCHARGE!", "#7cf6ff");
    showSubtitle(
      zapped > 0
        ? `* BZZZ-KRAK!! Chain lightning STUNS ${zapped} entity(s) for 3.6s & Overcharges your Crank Flashlight to 100%!`
        : "* BZZZ-KRAK!! The Tesla Arc Coil surges — your Crank Flashlight is 100% Overcharged!",
      4.6,
      false
    );
    return;
  }

  if (room.copier && Math.hypot(pl.x - room.copier.x, pl.y - room.copier.y) < 58) {
    const cp = room.copier;
    if (cp.printsLeft <= 0) {
      audio.playUiDenied();
      spawnPopup(cp.x, cp.y - 12, "OUT OF TONER", "#ff9898");
      showSubtitle("* HAUNTED PHOTOCOPIER: \"PC LOAD LETTER // OUT OF CYAN TONER.\"", 4.2, false, "hazmat");
      return;
    }
    cp.printsLeft -= 1;
    cp.scanTimer = 0.75;
    const memo = COPIER_MEMOS[cp.memoIdx % COPIER_MEMOS.length];
    cp.memoIdx += 1;
    audio.playCopierScan();
    triggerHaptic("pickup");
    awardTokens(2, cp.x - 8, cp.y - 8);
    awardTickets(4, cp.x + 8, cp.y - 8);
    addScore(250, cp.x, cp.y);
    if (state.floorMetrics && cp.memoIdx === 1) state.floorMetrics.secrets += 1;
    spawnConfettiBurst(18);
    spawnPopup(cp.x, cp.y - 18, "+4 ★ +2¢ PRINTED!", "#74ff9e");
    showSubtitle(`${memo}\n  (+4 Arcade Tickets, +2 Brass Tokens & +250 SCR spit out of the paper tray!)`, 6.0, true, "hazmat");
    return;
  }

  if (room.hotelBell && Math.hypot(pl.x - room.hotelBell.x, pl.y - room.hotelBell.y) < 58) {
    const hb = room.hotelBell;
    if (hb.dingsLeft <= 0) {
      audio.playUiDenied();
      spawnPopup(hb.x, hb.y - 12, "BELL QUIET", "#d8b4a0");
      showSubtitle("* The brass concierge bell rests cold and silent. Room service checked out in 1929.", 4.4, false, "hazmat");
      return;
    }
    hb.dingsLeft -= 1;
    hb.ringTimer = 1.0;
    audio.playHotelBell();
    triggerHaptic("rescue");
    spawnParticles(hb.x, hb.y - 8, ["#ffe866", "#ff68b8", "#ffffff"], 22, 74);
    awardTokens(3, hb.x - 8, hb.y - 8);
    awardTickets(6, hb.x + 8, hb.y - 8);
    addScore(350, hb.x, hb.y);
    if (state.floorMetrics && hb.dingsLeft === 2) state.floorMetrics.secrets += 1;
    if (hb.dingsLeft === 2) {
      room.pickups.push({ type: "almond", x: hb.x + 18, y: hb.y + 8, collected: false });
      spawnPopup(hb.x, hb.y - 18, "♪ ROOM SERVICE!!", "#ffe866");
      showSubtitle("* DING!! A velvet-gloved phantom glides out of the wallpaper and sets down a silver cloche — chilled Almond Water, +3¢ & +6 ★.", 5.8, true, "hazmat");
    } else if (hb.dingsLeft === 1) {
      room.pickups.push({ type: "treat", x: hb.x + 18, y: hb.y + 8, collected: false });
      spawnPopup(hb.x, hb.y - 18, "♪ VIP TREAT!!", "#ffe866");
      showSubtitle("* DING!! Room service presents a gourmet peanut-butter bone on a silver saucer (+3¢ & +6 ★) as distant 1920s brass swells.", 5.8, true, "hazmat");
    } else {
      pl.sanity = 100;
      spawnConfettiBurst(26);
      spawnPopup(hb.x, hb.y - 18, "♪ PENTHOUSE TIP!!", "#ff88e8");
      showSubtitle("* DING!! Final concierge courtesy: Full Sanity restored, +3¢ & +6 ★. Please do not look under the mattress.", 5.8, true, "hazmat");
    }
    return;
  }

  // 00-P3a. PHASE 3 CIRCUIT RELAY SWITCHES (Multi-Room Floor Puzzle!)
  if (room.circuitRelay && Math.hypot(pl.x - room.circuitRelay.x, pl.y - room.circuitRelay.y) < 44) {
    const r = room.circuitRelay;
    const cp = state.dungeon && state.dungeon.circuitPuzzle;
    if (!r.activated) {
      r.activated = true;
      if (cp) cp.activated = Math.min(cp.total, (cp.activated || 0) + 1);
      const act = cp ? cp.activated : 1;
      const tot = cp ? cp.total : 2;
      audio.playPuzzleSwitch(act, tot);
      triggerHaptic("pickup");
      addScore(350, r.x, r.y);
      spawnParticles(r.x, r.y - 4, [r.hex, "#ffe848", "#ffffff"], 22, 76);
      spawnPopup(r.x, r.y - 16, `RELAY ${act}/${tot} ON!`, r.hex);
      if (act >= tot) {
        audio.playPuzzleSolved();
        spawnConfettiBurst(24);
        showSubtitle(`* ${r.colorName} RELAY ONLINE (${act}/${tot})!!\n  ALL CIRCUIT RELAYS POWERED! Head back to the Circuit Vault on this floor to claim your Bootleg VHS Draft & loot!`, 6.5, true);
      } else {
        showSubtitle(`* ${r.colorName} RELAY ONLINE (${act}/${tot})!\n  Find the remaining ${tot - act} color-coded relay(s) on this floor to unlock the Circuit Vault!`, 5.5, true);
      }
    } else {
      showSubtitle(`* The ${r.colorName} Circuit Relay is humming steadily at full power.`, 4.0, true);
    }
    return;
  }

  // 00-P3b. PHASE 3 MULTI-ROOM CIRCUIT VAULT!
  if (room.circuitVault && Math.hypot(pl.x - room.circuitVault.x, pl.y - room.circuitVault.y) < 46) {
    const v = room.circuitVault;
    const cp = state.dungeon && state.dungeon.circuitPuzzle;
    const act = cp ? cp.activated : 0;
    const tot = cp ? cp.total : 2;
    if (v.opened) {
      showSubtitle("* The Circuit Vault stands open and empty. Signal relays humming cleanly.", 4.0, true);
      return;
    }
    if (act < tot) {
      audio.playHit(false);
      showSubtitle(`* CIRCUIT VAULT LOCKED (${act}/${tot} Relays Powered).\n  Explore other rooms on this floor to flip all ${tot} glowing Circuit Relays, then return here for a Bootleg VHS Draft & jackpot!`, 6.0, true);
      return;
    }
    v.opened = true;
    if (cp) cp.vaultOpened = true;
    pl.sanity = 100;
    awardTokens(5, v.x - 10, v.y);
    awardTickets(12, v.x + 10, v.y);
    addScore(800, v.x, v.y);
    spawnConfettiBurst(38);
    audio.playPuzzleSolved();
    triggerHaptic("rescue");
    spawnPopup(v.x, v.y - 18, "CIRCUIT VAULT OPEN!!", "#ffe848");
    showSubtitle("* CIRCUIT VAULT UNLOCKED!! (+800 SCR, +12 ★, +5¢ & Full Sanity!) Splicing bonus Bootleg VHS Draft...", 5.2, false);
    openVhsDraft(null, "vending");
    return;
  }

  // 00-P3c. PHASE 3 METROIDVANIA UPGRADE GATE ("Come back with X!")
  if (room.upgradeGate && Math.hypot(pl.x - room.upgradeGate.x, pl.y - room.upgradeGate.y) < 46) {
    const g = room.upgradeGate;
    if (g.opened) {
      showSubtitle(`* ${g.badge} Cache already raided! Nice Metroidvania backtracking.`, 4.0, true);
      return;
    }
    if (!isUpgradeGateSatisfied(g, state.upgrades)) {
      audio.playHit(false);
      spawnPopup(g.x, g.y - 16, `NEED ${g.badge}!`, g.color);
      showSubtitle(g.hint, 6.5, true);
      return;
    }
    g.opened = true;
    pl.hp = Math.min(pl.maxHp, pl.hp + 1);
    pl.sanity = 100;
    awardTokens(g.tokens || 6, g.x - 10, g.y);
    awardTickets(g.tickets || 15, g.x + 10, g.y);
    addScore(g.score || 900, g.x, g.y);
    spawnConfettiBurst(40);
    audio.playPuzzleSolved();
    triggerHaptic("rescue");
    spawnParticles(g.x, g.y - 4, [g.color, "#ffe848", "#ffffff"], 28, 86);
    spawnPopup(g.x, g.y - 20, `${g.badge} CRACKED!!`, "#ffe848");
    if (g.draft) {
      showSubtitle(g.openText, 5.2, false);
      openVhsDraft(null, "vending");
    } else {
      showSubtitle(g.openText, 6.0, true);
    }
    return;
  }

  // 00-P2a. TRAVELING MERCHANT — GARY FROM FACILITIES (Interactive Choices!)
  if (room.gary && Math.hypot(pl.x - room.gary.x, pl.y - room.gary.y) < 48) {
    const g = room.gary;
    if (g.traded) {
      audio.playVoiceBlip("gary");
      startDialogue([
        { speaker: "gary", text: "Lunchbox is tapped out on this floor, pal. See you two stairwells down—and kick any TV that bleeds {red}red snow{/}." },
      ]);
      return;
    }
    g.talked = true;
    audio.playVoiceBlip("gary");
    startDialogue(getGaryDialogueScene(state, g));
    return;
  }

  // 00-P2b. SERVICE ELEVATOR (Hotel / Office Secret Penthouse Stash!)
  if (room.serviceLift && Math.hypot(pl.x - room.serviceLift.x, pl.y - room.serviceLift.y) < 44) {
    const sl = room.serviceLift;
    if (!sl.used) {
      sl.used = true;
      audio.playVendingClunk();
      triggerHaptic("pickup");
      awardTokens(4, sl.x, sl.y + 10);
      awardTickets(8, sl.x + 10, sl.y + 10);
      addScore(400, sl.x, sl.y + 8);
      room.pickups.push({ type: "almond", x: sl.x, y: sl.y + 18, collected: false });
      room.pickups.push({ type: "treat", x: sl.x + 14, y: sl.y + 18, collected: false });
      spawnParticles(sl.x, sl.y + 8, ["#ffe848", "#5ceeff", "#ffffff"], 20, 74);
      showSubtitle("* DING!! The Service Elevator doors rattle open—penthouse supplies spill out! (+4¢, +8 ★, Almond Water & Treat!)", 4.6, false);
    } else {
      showSubtitle("* The Service Elevator shaft hums quietly. Nothing left inside.", 3.0, false);
    }
    return;
  }

  // 00-P2c. EVOLVING LOBBY STICKY NOTE (Milo's cross-run message!)
  if (room.lobbyNote && Math.hypot(pl.x - room.lobbyNote.x, pl.y - room.lobbyNote.y) < 42) {
    audio.playPickup(false);
    showSubtitle(getEvolvingLobbyNote(state.meta), 6.2, true, "milo");
    return;
  }

  // 00a. CRT-777 BACKROOMS SLOT CABINET (2¢ per spin — Mega Jackpots, Duck Storms, Static Imps!)
  if (room.slotMachine && Math.hypot(pl.x - room.slotMachine.x, pl.y - room.slotMachine.y) < 58) {
    const sm = room.slotMachine;
    if (sm.spinning) {
      audio.playUiDenied();
      return;
    }
    if (sm.spinsLeft <= 0) {
      audio.playUiDenied();
      spawnPopup(sm.x, sm.y - 12, "LIMIT REACHED", "#ff88a8");
      showSubtitle("* CRT-777 displays: \"JACKPOT LIMIT REACHED. TRY THE NEXT FLOOR!\"", 4.2, false, "slots");
      return;
    }
    if (state.tokens < sm.cost) {
      audio.playUiDenied();
      spawnPopup(sm.x, sm.y - 12, `NEED ${sm.cost}¢`, "#ff7288");
      showSubtitle(`* CRT-777 SLOT CABINET (${sm.cost}¢ per pull — you have ${state.tokens}¢). Smash crates, answer Payphones, or bowl chairs for coins!`, 5.0, false, "slots");
      return;
    }
    state.tokens -= sm.cost;
    sm.spinsLeft -= 1;
    sm.spinning = true;
    sm.spinTimer = 1.05;
    sm.tickCd = 0.05;
    const luckRank = (state.meta.ranks && state.meta.ranks.luck_777) || 0;
    sm.pendingOutcome = rollSlotOutcome(luckRank);
    advanceDare("slot_pull", 1);
    audio.playSlotTick();
    triggerHaptic("pulse");
    spawnPopup(sm.x, sm.y - 16, "SPINNING!!", "#ffe848");
    return;
  }

  // 00b. ALMOND-MATIC 9000 VENDING MACHINE! Spend Brass Arcade Tokens for wild loot & Bootleg Tapes!
  if (room.vendingMachine && Math.hypot(pl.x - room.vendingMachine.x, pl.y - room.vendingMachine.y) < 58) {
    const vm = room.vendingMachine;
    if (vm.usesLeft <= 0) {
      audio.playUiDenied();
      spawnPopup(vm.x, vm.y - 12, "SOLD OUT", "#ff88a8");
      showSubtitle("* ALMOND-MATIC 9000 displays: \"SOLD OUT. TRY THE NEXT FLOOR OR SHAKE HARDER.\"", 4.5, false, "vending");
      return;
    }
    if (state.tokens < vm.cost) {
      audio.playUiDenied();
      spawnPopup(vm.x, vm.y - 12, `NEED ${vm.cost}¢`, "#ff7288");
      showSubtitle(`* ALMOND-MATIC 9000 (${vm.cost}¢ per vend — you have ${state.tokens}¢). Smash crates, defeat monsters, or answer Payphones for Brass Tokens!`, 5.2, false, "vending");
      return;
    }
    state.tokens -= vm.cost;
    vm.usesLeft -= 1;
    vm.wobble = 0.45;
    advanceDare("slot_pull", 1);
    audio.playVendingClunk();
    triggerHaptic("pickup");
    state.shake = Math.max(state.shake, 2.8);
    spawnParticles(vm.x, vm.y, ["#5ceeff", "#ffe848", "#ff68a8", "#ffffff"], 20, 74);
    const roll = VENDING_OUTCOMES[Math.floor(Math.random() * VENDING_OUTCOMES.length)];
    spawnPopup(vm.x, vm.y - 16, roll.label, "#5ceeff");
    if (roll.id === "almond_fizz") {
      pl.hp = Math.min(pl.maxHp, pl.hp + 1);
      pl.sanity = Math.min(100, pl.sanity + 40);
    } else if (roll.id === "rubber_duck") {
      room.toys = room.toys || [];
      room.toys.push({ kind: "duck", x: vm.x, y: vm.y + 18, vx: (Math.random() - 0.5) * 90, vy: 85, honkCd: 0.1, lureTimer: 3.4, squeaksLeft: 3, maxLife: 7.5 });
      audio.playRubberDuck();
    } else if (roll.id === "mystery_treat") {
      state.dog.treats += 2;
    } else if (roll.id === "heart_shake") {
      state.maxHp = Math.min(8, (state.maxHp || 3) + 1);
      pl.maxHp = state.maxHp;
      pl.hp = pl.maxHp;
    } else if (roll.id === "overcharge_cell") {
      pl.battery = 100;
      pl.overchargeTimer = 10;
      addCombo(4, vm.x, vm.y);
    } else if (roll.id === "bootleg_tape") {
      showSubtitle(roll.receipt, 5.0, false, "vending");
      openVhsDraft(null, "vending");
      return;
    }
    state.visorEmote = { mood: "happy", timer: 1.8 };
    showSubtitle(roll.receipt, 4.8, false, "vending");
    return;
  }

  // 00b. RINGING ROTARY PAYPHONE! Answer for hilarious Backrooms calls & freebies!
  if (room.payphone && Math.hypot(pl.x - room.payphone.x, pl.y - room.payphone.y) < 58) {
    const ph = room.payphone;
    const call = ph.call;
    if (!ph.answered) {
      ph.answered = true;
      audio.playPickup(true);
      triggerHaptic("pickup");
      spawnParticles(ph.x, ph.y - 4, ["#ffe866", "#5ceeff", "#ffffff"], 18, 66);
      if (call.reward === "tokens") {
        awardTokens(call.amount, ph.x, ph.y);
      } else if (call.reward === "sanity") {
        pl.sanity = Math.min(100, pl.sanity + call.amount);
        spawnPopup(ph.x, ph.y - 12, `+${call.amount} SANITY`, "#5ceeff");
      } else if (call.reward === "treat") {
        state.dog.treats += call.amount;
        spawnPopup(ph.x, ph.y - 12, "+1 MYST. TREAT", "#ffe494");
      } else if (call.reward === "battery") {
        pl.battery = 100;
        pl.overchargeTimer = 8;
        spawnPopup(ph.x, ph.y - 12, "LIGHT 100%!", "#ffe848");
      } else if (call.reward === "sanity_tokens") {
        pl.sanity = Math.min(100, pl.sanity + 28);
        awardTokens(call.amount, ph.x, ph.y);
      } else {
        awardTokens(call.amount || 3, ph.x, ph.y);
      }
      addCombo(1, ph.x, ph.y);
      advanceDare("payphone", 1);
      awardTickets(state.vhsMods.payphone_vip ? 10 : 4);
      if (state.vhsMods.payphone_vip) {
        awardTokens(3, ph.x + 10, ph.y);
        room.toys = room.toys || [];
        room.toys.push({ kind: "duck", x: ph.x + 14, y: ph.y + 14, vx: 65, vy: 55, honkCd: 0.1, lureTimer: 8 });
      }
    }
    showSubtitle(`☎ ${call.caller}:\n${call.lines}`, 7.0, true);
    return;
  }

  // 00c. SECRET ANIME / WAIFU / EVANGELION DEN (attached to every Bright Oaks Safe Hub!)
  if (room.animeShrine) {
    const sh = room.animeShrine;
    const cands = [{ k: "shrine", d: Math.hypot(pl.x - sh.shrineX, pl.y - sh.shrineY), maxD: 56 }];
    if (sh.coolers) cands.push({ k: "cooler", d: Math.hypot(pl.x - sh.coolers.x, pl.y - sh.coolers.y), maxD: 46 });
    if (sh.katanaRack) cands.push({ k: "katana", d: Math.hypot(pl.x - sh.katanaRack.x, pl.y - sh.katanaRack.y), maxD: 46 });
    if (sh.gachapon) cands.push({ k: "gacha", d: Math.hypot(pl.x - sh.gachapon.x, pl.y - sh.gachapon.y), maxD: 46 });
    if (sh.scrolls) {
      for (const sc of sh.scrolls) {
        cands.push({ k: `scroll_${sc.id}`, sc, d: Math.hypot(pl.x - sc.x, pl.y - sc.y), maxD: 40 });
      }
    }
    const valid = cands.filter((c) => c.d < c.maxD).sort((a, b) => a.d - b.d);
    const pick = valid[0];
    if (pick) {
      if (pick.k === "cooler") {
        if (!sh.coolers.drank) {
          sh.coolers.drank = true;
          pl.hp = Math.min(pl.maxHp, pl.hp + 1);
          pl.sanity = Math.min(100, pl.sanity + 25);
          audio.playPickup(true);
          audio.playAnimeSparkle();
          triggerHaptic("pickup");
          spawnParticles(sh.coolers.x, sh.coolers.y - 6, ["#ff9228", "#ffe866", "#5ceeff", "#ffffff"], 20, 74);
          spawnPopup(sh.coolers.x, sh.coolers.y - 16, "+1 HEART // LCL!", "#ff9838");
          showSubtitle("* Ice-cold NERV LCL tank... okay, it's definitely flat orange Fanta. Still hits. (+1 Heart & +25 Sanity)", 4.4, false, "eva01");
        } else {
          audio.playAnimeSparkle();
          showSubtitle("* Crushed orange cans and a masking-tape note: \"GET IN THE HAZMAT SUIT, KID.\"", 3.6, false, "eva01");
        }
        return;
      }
      if (pick.k === "katana") {
        audio.playKnifeShing();
        audio.playAnimeSparkle();
        triggerHaptic("pulse");
        state.flash = Math.max(state.flash || 0, 0.35);
        spawnParticles(sh.katanaRack.x, sh.katanaRack.y, ["#ff68e8", "#5ceeff", "#ffffff", "#ffe848"], 24, 96);
        if (!sh.katanaRack.sharpened) {
          sh.katanaRack.sharpened = true;
          state.bladeFocusCharges = (state.bladeFocusCharges || 0) + 3;
          spawnPopup(sh.katanaRack.x, sh.katanaRack.y - 16, "⚔ +3 BLADE PULSES!", "#ff78e8");
          showSubtitle("* While the dark buzzed outside, you studied the mall-kiosk blade. (Next 3 Pulses deal +1 DMG.)", 4.6, false, "eva01");
        } else {
          spawnPopup(sh.katanaRack.x, sh.katanaRack.y - 14, "SHING!!", "#5ceeff");
          showSubtitle("* Hollow stainless steel bought at a 1996 food court. Terrifyingly shiny.", 3.2, false, "eva01");
        }
        return;
      }
      if (pick.k === "gacha") {
        const gp = sh.gachapon;
        const isFree = !gp.freeUsed;
        if (!isFree && state.tokens < 2) {
          audio.playHit(false);
          spawnPopup(gp.x, gp.y - 16, "NEED 2¢!", "#ff6884");
          return;
        }
        if (isFree) gp.freeUsed = true;
        else state.tokens -= 2;
        gp.spins += 1;
        audio.playJackpot();
        audio.playAnimeSparkle();
        triggerHaptic("pickup");
        spawnParticles(gp.x, gp.y - 8, ["#ff68d8", "#ffe848", "#48ff68", "#5ceeff"], 22, 84);
        const prizes = [
          () => { pl.hp = Math.min(pl.maxHp, pl.hp + 1); pl.sanity = Math.min(100, pl.sanity + 30); spawnPopup(gp.x, gp.y - 18, "★ RAMUNE SODA! +1 HP", "#5ceeff"); return "Capsule popped: Fizzing Ramune Soda! (+1 Heart & +30 Sanity)"; },
          () => { pl.battery = 100; pl.overchargeTimer = 8; awardTokens(3, gp.x, gp.y); spawnPopup(gp.x, gp.y - 18, "★ SHURIKEN! +3¢ LITE", "#ffe848"); return "Capsule popped: Shiny Plastic Shuriken + 3¢ & Full Light!"; },
          () => { awardTickets(8, gp.x, gp.y); spawnPopup(gp.x, gp.y - 18, "★ MECHA DECAL! +8★", "#ff78e8"); return "Capsule popped: Holographic Unit-01 Decal! (+8 Arcade Tickets!)"; },
          () => { state.dog.treats += 2; spawnPopup(gp.x, gp.y - 18, "★ ONIGIRI! +2 TREATS", "#74ff9e"); return "Capsule popped: Tuna Rice Balls—Ruffles's weakness! (+2 Treats)"; },
        ];
        const msg = prizes[(gp.spins + (sh.floorNum || 0)) % prizes.length]();
        pushHypeTicker(state, `★ ANIME GACHA: ${msg}`, "#ff88e8", 3.4);
        return;
      }
      if (pick.k.startsWith("scroll_")) {
        const sc = pick.sc;
        sc.inspected = true;
        audio.playAnimeSparkle();
        spawnParticles(sc.x, sc.y + 6, ["#ff78e8", "#ffe848", "#ffffff"], 14, 64);
        const lines = [
          "* Wall Scroll #1: \"Notice me, Hazmat-senpai!! ♥\" (Someone laminated it against fluorescent moisture.)",
          "* Wall Scroll #2: \"EVA-00 // Field Reminder: Never let your dynamo go dry in the blackout.\"",
          "* Wall Scroll #3: \"BAKA!!\" — Corner pinned down with a 1997 Anime Club meeting flyer.",
        ];
        spawnPopup(sc.x, sc.y + 12, sc.tag, "#ff9ce8");
        if (!sh.otakuSynced && sh.scrolls.every((s) => s.inspected)) {
          sh.otakuSynced = true;
          pl.sanity = Math.min(100, pl.sanity + 20);
          awardTickets(5, sc.x, sc.y + 10);
          spawnConfettiBurst(18);
          pushHypeTicker(state, "★ FULL OTAKU SYNC!! +5★ & +20 SANITY! ★", "#ff78e8", 3.2);
        } else {
          showSubtitle(lines[sc.id] || lines[0], 3.8, false, "eva01");
        }
        return;
      }
      if (pick.k === "shrine") {
        audio.playEvaFanfare();
        audio.setEvaChiptune(true, true);
        audio.playAnimeSparkle();
        triggerHaptic("rescue");
        state.visorEmote = { mood: "overdrive", timer: 2.2 };
        spawnParticles(sh.shrineX, sh.shrineY - 8, ["#ff68d8", "#48ff68", "#ffe848", "#5ceeff", "#ffffff"], 28, 92);
        spawnPopup(sh.shrineX, sh.shrineY - 22, "♪ 8-BIT EVA-01!! ★", "#ff78e8");
        if (!sh.inspected) {
          sh.inspected = true;
          pl.sanity = Math.min(100, pl.sanity + 15);
          awardTokens(3, sh.shrineX - 10, sh.shrineY);
          awardTickets(6, sh.shrineX + 10, sh.shrineY);
          showSubtitle("* 6-ft EVA-01 cutout & 8-bit 'Cruel Angel's Thesis' blasting from nowhere! (+15 Sanity, +3¢, +6 ★)", 4.6, false, "eva01");
        } else {
          const quips = [
            "* EVA-01 judges your posture from cardboard eternity. Sync Rate: 400%.",
            "* A milk crate of bootleg '97 fansubs labeled 'RAW — NO SUBS — PRAY.'",
            "* Somewhere behind the foamboard, an 8-bit synth refuses to run out of batteries.",
          ];
          sh.quipIdx = ((sh.quipIdx || 0) + 1) % quips.length;
          showSubtitle(quips[sh.quipIdx], 3.8, false, "eva01");
        }
        return;
      }
    }
  }

  // 0a. BRIGHT OAKS SAFE HUB NEIGHBORS, MAILBOX, HWY 399, BIKES, JUKEBOX & FIRE!
  if (room.brightOaks) {
    const bo = room.brightOaks;
    const nb = bo.neighbors;
    const targets = [];
    if (nb) {
      if (nb.fatGuy) targets.push({ kind: "fatGuy", d: Math.hypot(pl.x - nb.fatGuy.x, pl.y - nb.fatGuy.y) });
      if (nb.fireBoy) targets.push({ kind: "fireBoy", d: Math.hypot(pl.x - nb.fireBoy.x, pl.y - nb.fireBoy.y) });
      if (nb.fireBoy && typeof nb.fireBoy.bearX === "number") {
        targets.push({ kind: "fireBear", d: Math.hypot(pl.x - nb.fireBoy.bearX, pl.y - nb.fireBoy.bearY) });
      }
      if (nb.streakGuy && nb.streakGuy.insideTimer <= 0) {
        targets.push({ kind: "streakGuy", d: Math.hypot(pl.x - nb.streakGuy.x, pl.y - nb.streakGuy.y) });
      }
      if (nb.streakGuy && typeof nb.streakGuy.dogX === "number") {
        targets.push({ kind: "streakDog", d: Math.hypot(pl.x - nb.streakGuy.dogX, pl.y - nb.streakGuy.dogY) });
      }
      if (nb.blondGuy && nb.blondGuy.phase === "idle") {
        const bd = Math.min(
          Math.hypot(pl.x - nb.blondGuy.x, pl.y - nb.blondGuy.y),
          Math.hypot(pl.x - nb.blondGuy.dogX, pl.y - nb.blondGuy.dogY)
        );
        targets.push({ kind: "blondGuy", d: bd });
      }
    }
    targets.push({ kind: "fire", d: Math.hypot(pl.x - bo.fire.x, pl.y - bo.fire.y) });
    if (bo.jukebox) targets.push({ kind: "jukebox", d: Math.hypot(pl.x - bo.jukebox.x, pl.y - bo.jukebox.y) });
    if (bo.mailbox) targets.push({ kind: "mailbox", d: Math.hypot(pl.x - bo.mailbox.x, pl.y - bo.mailbox.y) });
    if (bo.hwySign) targets.push({ kind: "hwySign", d: Math.hypot(pl.x - bo.hwySign.x, pl.y - bo.hwySign.y) });
    const hubBest = Math.max((state.meta && state.meta.bestFloor) || 0, (state.dungeon && state.dungeon.floorNum) || 0);
    if (bo.mirror) targets.push({ kind: "mirror", d: Math.hypot(pl.x - bo.mirror.x, pl.y - bo.mirror.y) });
    if (bo.doghouse && (hubBest >= 3 || (state.dog && state.dog.rescued))) targets.push({ kind: "doghouse", d: Math.hypot(pl.x - bo.doghouse.x, pl.y - bo.doghouse.y) });
    if (bo.surfRack && hubBest >= 7) targets.push({ kind: "surfRack", d: Math.hypot(pl.x - bo.surfRack.x, pl.y - bo.surfRack.y) });
    if (bo.trophyCase && hubBest >= 10) targets.push({ kind: "trophyCase", d: Math.hypot(pl.x - bo.trophyCase.x, pl.y - bo.trophyCase.y) });
    if (bo.bikes && bo.bikes.length) {
      let bestBike = null;
      let bestBd = 999;
      for (const bk of bo.bikes) {
        const bx = bo.cx + Math.cos(bk.angle) * bk.rx;
        const by = bo.cy + Math.sin(bk.angle) * bk.ry;
        const bd = Math.hypot(pl.x - bx, pl.y - by);
        if (bd < bestBd) { bestBd = bd; bestBike = { bk, bx, by }; }
      }
      if (bestBike && bestBd < 34) targets.push({ kind: "bike", d: bestBd, bikeInfo: bestBike });
    }
    targets.sort((a, b) => a.d - b.d);
    const closest = targets[0];

    if (closest && closest.d < 48) {
      if (closest.kind === "mirror") {
        audio.playAnimeSparkle();
        openWardrobe();
        return;
      }
      if (closest.kind === "doghouse") {
        const dh = bo.doghouse;
        if (!dh.used) {
          dh.used = true;
          state.dog.treats = (state.dog.treats || 0) + 1;
          pl.sanity = Math.min(100, pl.sanity + 18);
          audio.playDogHappy();
          triggerHaptic("pickup");
          spawnParticles(dh.x, dh.y - 6, ["#ff88b4", "#ffe866", "#ffffff"], 18, 64);
          spawnPopup(dh.x, dh.y - 18, "🐾 +1 TREAT +SANITY!", "#ffe866");
          showSubtitle("* RUFFLES'S DOGHOUSE (LV03 Trophy): Fresh peanut-butter bone tucked inside! (+1 Treat & +18 Sanity)", 3.8, false);
        } else {
          audio.playDogHappy();
          spawnPopup(dh.x, dh.y - 16, "♥ COZY DOGHOUSE", "#ffa872");
        }
        return;
      }
      if (closest.kind === "surfRack") {
        const sr = bo.surfRack;
        if (!sr.used) {
          sr.used = true;
          state.espressoTimer = Math.max(state.espressoTimer || 0, 22);
          awardTokens(2, sr.x, sr.y);
          audio.playPickup(true);
          triggerHaptic("pickup");
          spawnParticles(sr.x, sr.y - 6, ["#3ce8ff", "#ffe848", "#ffffff"], 20, 70);
          spawnPopup(sr.x, sr.y - 18, "🌊 +2¢ & BEACH SPEED!", "#5ceeff");
          showSubtitle("* NAVARRE SURF & GOLD VHS RACK (LV07 Trophy): Ocean breeze charges your boots! (+2¢ & +15% Speed for 22s)", 4.0, false);
        } else {
          audio.playVhsDeckClick();
          spawnPopup(sr.x, sr.y - 16, "🌊 NAVARRE TROPHY", "#5ceeff");
        }
        return;
      }
      if (closest.kind === "trophyCase") {
        const tc = bo.trophyCase;
        if (!tc.used) {
          tc.used = true;
          pl.battery = 100;
          pl.hp = Math.min(pl.maxHp, pl.hp + 1);
          audio.playJackpot();
          triggerHaptic("rescue");
          spawnParticles(tc.x, tc.y - 6, ["#ffe848", "#5ceeff", "#ff68d8", "#ffffff"], 24, 78);
          spawnPopup(tc.x, tc.y - 18, "★ +1 HEART & FULL LIGHT!", "#ffe848");
          showSubtitle(`* MILESTONE TROPHY CASE (BEST LV${String(hubBest).padStart(2, "0")}): Your conquered CRT stars restore +1 Heart & 100% Light!`, 4.2, false);
        } else {
          audio.playVhsDeckClick();
          spawnPopup(tc.x, tc.y - 16, `★ BEST LV${String(hubBest).padStart(2, "0")}`, "#ffe866");
        }
        return;
      }
      if (closest.kind === "mailbox") {
        const mb = bo.mailbox;
        if (!mb.opened) {
          mb.opened = true;
          awardTokens(2, mb.x - 8, mb.y);
          state.dog.treats += 1;
          pl.battery = 100;
          audio.playPickup(true);
          triggerHaptic("pickup");
          spawnParticles(mb.x, mb.y - 8, ["#ffe848", "#5ceeff", "#ffffff", "#ff68a8"], 20, 74);
          spawnPopup(mb.x, mb.y - 18, "📬 +2¢ +1 TREAT +LITE!", "#ffe848");
          const mailNotes = [
            "BLOCKBUSTER LATE FEE: $4,812.00 — Please be kind, rewind.",
            "POSTCARD FROM GARY: 'Boiler's still hot. Left you two quarters.'",
            "MILO'S SCRIBBLE: 'Grab a Katana boost in the Anime Den before Exit TV!'",
            "MARCO'S PIZZA FLYER: 'Still looking for House #4 on Brighton Oaks Blvd.'",
            "ELECTRIC BILL (1994): 'Usage: 99,999 kWh. Stop cranking that flashlight.'",
          ];
          const note = mailNotes[(bo.floorNum || 0) % mailNotes.length];
          pushHypeTicker(state, `📬 ${note}`, "#ffe866", 3.6);
        } else {
          audio.playVhsDeckClick();
          spawnPopup(mb.x, mb.y - 16, "EMPTY MAILBOX", "#9cb4c8");
        }
        return;
      }
      if (closest.kind === "hwySign") {
        const hs = bo.hwySign;
        hs.headlightTimer = 2.2;
        if (audio.playTrafficHorn) audio.playTrafficHorn();
        else audio.playDash();
        triggerHaptic("dash");
        spawnParticles(hs.x, hs.y, ["#ffe848", "#ffffff", "#5ceeff"], 16, 72);
        if (!hs.honked) {
          hs.honked = true;
          state.espressoTimer = Math.max(state.espressoTimer || 0, 14);
          spawnPopup(hs.x - 16, hs.y - 16, "🛣️ HONK!! +SPEED!", "#ffe848");
          pushHypeTicker(state, "🛣️ ROUTE 399 TRAFFIC HORNS! +15% HIGHWAY TAILWIND SPEED (14s)!", "#ffe866", 3.4);
        } else {
          spawnPopup(hs.x - 16, hs.y - 16, "HONK!! ROUTE 399", "#9cf6ff");
        }
        return;
      }
      if (closest.kind === "bike" && closest.bikeInfo) {
        const { bk, bx, by } = closest.bikeInfo;
        bk.speed = -bk.speed * 1.15;
        bk.spinBoost = 1.4;
        audio.playAnimeSparkle();
        triggerHaptic("pickup");
        spawnParticles(bx, by - 4, [bk.color, "#ffe848", "#ffffff"], 16, 68);
        if (!bo.bikeRingAwarded) {
          bo.bikeRingAwarded = true;
          pl.sanity = Math.min(100, pl.sanity + 12);
          awardTokens(1, bx, by);
          spawnPopup(bx, by - 14, "🚲 RING-RING!! +1¢", "#74ff9e");
        } else {
          spawnPopup(bx, by - 14, "🚲 RING-RING!!", bk.color);
        }
        return;
      }
      if (closest.kind === "jukebox") {
        const jb = bo.jukebox;
        const tracks = [
          { theme: "arcade", name: "NEON SYNTHWAVE MIX" },
          { theme: "poolrooms", name: "SUBLIME ECHO LO-FI" },
          { theme: "hotel", name: "1920s MIDNIGHT WALTZ" },
          { theme: "moonlit", name: "STARLIGHT CRUISE" },
          { theme: "lobby", name: "CLASSIC BRIGHTON OAKS HUM" },
        ];
        jb.trackIdx = ((jb.trackIdx || 0) + 1) % tracks.length;
        const tr = tracks[jb.trackIdx];
        audio.setTheme(tr.theme, 1.0);
        audio.playAnimeSparkle();
        spawnParticles(jb.x, jb.y - 10, ["#ff68d8", "#5ceeff", "#ffe848", "#74ff9e"], 16, 62);
        spawnPopup(jb.x, jb.y - 18, `♪ ${tr.name}`, "#ffe848");
        showSubtitle(`* RETRO JUKEBOX: Now spinning "${tr.name}" across Brighton Oaks Blvd! ♪`, 3.6, false);
        return;
      }
      if (closest.kind === "fatGuy") {
        const fg = nb.fatGuy;
        const step = fg.talkCount % 3;
        fg.talkCount += 1;
        if (step === 0) {
          fg.bubble = "I'LL CUT YOU!";
          fg.bubbleTimer = 3.2;
          audio.playNeighborVoice("deep", "I'll cut you!");
          setTimeout(() => audio.playKnifeShing(), 360);
          triggerHaptic("pulse");
          spawnParticles(fg.x, fg.y - 10, ["#ffffff", "#d8e6f4"], 8, 52);
          showSubtitle("* Neighbor: \"I'll cut you!\"", 5.5, true);
        } else if (step === 1) {
          fg.bubble = "HEY, HEY, HEY!";
          fg.bubbleTimer = 3.2;
          audio.playNeighborVoice("deep", "Hey, hey, hey!");
          setTimeout(() => audio.playJollyHey(), 320);
          triggerHaptic("pickup");
          showSubtitle("* Neighbor: \"Hey, hey, hey!\"", 5.5, true);
        } else {
          fg.bubble = "GREEN LANTERN'S LIGHT!!";
          fg.bubbleTimer = 4.4;
          fg.lanternTimer = 4.4;
          audio.playNeighborVoice("deep", "Beware my power, Green Lantern's light!!");
          setTimeout(() => audio.playGreenLantern(), 420);
          triggerHaptic("rescue");
          state.shake = Math.max(state.shake, 3.0);
          spawnParticles(fg.x, fg.y - 14, ["#2eff7a", "#9effbe", "#ffffff"], 26, 86);
          spawnPopup(fg.x, fg.y - 24, "GREEN LANTERN!!", "#3eff88");
          showSubtitle("* Neighbor: \"Beware my power — GREEN LANTERN'S LIGHT!!\"\n  A bright emerald ring glows on his hand and a green mask snaps across his face as he floats into the air!", 6.5, true);
        }
        return;
      }

      if (closest.kind === "fireBoy") {
        const fb = nb.fireBoy;
        const step = fb.talkCount % 3;
        fb.talkCount += 1;
        if (step === 0) {
          fb.bubble = "WHERE IS BUBBA?";
          fb.bubbleTimer = 3.2;
          audio.playNeighborVoice("monotone", "Where is Bubba?");
          showSubtitle("* Hoodie Kid: \"Where is Bubba?\"", 5.5, true);
        } else if (step === 1) {
          fb.bubble = "GOATS IN THE WOODS...";
          fb.bubbleTimer = 3.4;
          audio.playNeighborVoice("monotone", "Careful, there's goats in the woods.");
          setTimeout(() => audio.playGoatBleat(), 480);
          showSubtitle("* Hoodie Kid: \"Careful, there's goats in the woods...\"", 5.5, true);
        } else {
          fb.bubble = "THE HEART OF THE CARDS!!";
          fb.bubbleTimer = 3.8;
          fb.duelTimer = 3.8;
          fb.slamImpact = 1.0;
          audio.playNeighborVoice("monotone", "The heart of the cards!");
          setTimeout(() => audio.playDuelSlam(), 340);
          triggerHaptic("vhs");
          state.shake = Math.max(state.shake, 5.2);
          state.pulses.push({ x: fb.x + 8, y: fb.y + 4, age: 0, life: 0.42, maxR: 54, echo: true });
          spawnParticles(fb.x + 8, fb.y + 4, ["#ffe848", "#5ceeff", "#ff68c8", "#ffffff"], 28, 96);
          spawnPopup(fb.x, fb.y - 22, "CARD SLAM!!", "#ffe848");
          showSubtitle("* Hoodie Kid: \"THE HEART OF THE CARDS!!\"\n  He whips out a Duel Disk, drops into a swinging stance, and SLAMS a card straight into the ground!", 6.2, true);
        }
        return;
      }

      if (closest.kind === "fireBear") {
        const fb = nb.fireBoy;
        const variant = (fb.bearFartCount || 0) % 3;
        fb.bearFartCount = (fb.bearFartCount || 0) + 1;
        fb.bearFartTimer = 1.45;
        fb.bearBubbleTimer = 3.2;
        audio.playBearFart(variant);
        recordArchive("secrets", "bear_fart");
        if (state.dog && state.dog.rescued) {
          state.dog.bubbleText = "ARF!! EWW! 💨";
          state.dog.bubbleTimer = 2.6;
          setTimeout(() => audio.playDogBark(false), 260);
        }
        triggerHaptic("pulse");
        state.shake = Math.max(state.shake, variant === 2 ? 3.4 : 2.2);
        spawnParticles(fb.bearX + 8, fb.bearY, ["#8cff58", "#c8ff68", "#68b848", "#d8f078"], variant === 2 ? 18 : 12, 42);
        if (variant === 0) {
          fb.bearBubble = "BRAAAP!! 💨";
          showSubtitle("* The Hoodie Kid's pet bear stares straight into your soul and rips a massive BRAAAP!!", 5.5, true);
        } else if (variant === 1) {
          fb.bearBubble = "*pffft-eee!*";
          showSubtitle("* The pet bear leans slightly on one paw and lets out a tight, squeaky *pffft-eee!*", 5.5, true);
        } else {
          fb.bearBubble = "PFFFRRRBT!! 💨";
          showSubtitle("* The pet bear rumbles like a tuba and lets out an earth-shaking PFFFRRRBT!!", 5.5, true);
        }
        return;
      }

      if (closest.kind === "streakGuy") {
        const sg = nb.streakGuy;
        const step = sg.talkCount % 3;
        sg.talkCount += 1;
        if (step === 0) {
          sg.bubble = "BOWL OF CEREAL...";
          sg.bubbleTimer = 2.0;
          sg.insideTimer = 5.0;
          sg.hasCereal = false;
          audio.playNeighborVoice("glitch", "I'm gonna have a bowl of cereal.");
          setTimeout(() => audio.playDoorStep(), 460);
          spawnParticles(sg.x, sg.y, ["#d8e4f0", "#ffffff"], 8, 36);
          showSubtitle("* White-Streak Guy: \"I'm gonna have a bowl of cereal.\"\n  He steps inside his house... (Wait 5 seconds!)", 5.8, true);
        } else if (step === 1) {
          sg.bubble = "PhD IN LIFE.";
          sg.bubbleTimer = 3.4;
          audio.playNeighborVoice("glitch", "I got my PhD in life.");
          setTimeout(() => audio.playWisdomChord(), 420);
          showSubtitle("* White-Streak Guy: \"I got my PhD in life.\"", 5.5, true);
        } else {
          sg.bubble = "♪ ROOFTOP SOLO!! ♫";
          sg.bubbleTimer = 5.0;
          sg.guitarTimer = 5.0;
          sg.noteCd = 0.08;
          sg.notes = [];
          audio.playNeighborVoice("glitch", "Check this out!!");
          setTimeout(() => audio.playGuitarRiff(), 320);
          triggerHaptic("pickup");
          spawnParticles(46, 152, ["#ffe848", "#5ceeff", "#ff74c4"], 16, 68);
          showSubtitle("* He pulls out a guitar and LEAPS right onto the roof of his house, shredding a sunny Brighton Oaks solo! ♪♫", 6.2, true);
        }
        return;
      }

      if (closest.kind === "streakDog") {
        const sg = nb.streakGuy;
        sg.dogBubble = "♥ GOOD BOY!";
        sg.dogBubbleTimer = 3.0;
        pl.sanity = Math.min(100, pl.sanity + 4);
        state.visorEmote = { mood: "happy", timer: 1.6 };
        audio.playDogHappy();
        triggerHaptic("pickup");
        spawnParticles(sg.dogX, sg.dogY - 6, ["#ff74b8", "#ffe866", "#ffffff"], 12, 50);
        spawnPopup(sg.dogX, sg.dogY - 12, "GOOD BOY! ♥", "#ff88c8");
        showSubtitle("* You pet the golden retriever: \"Good boy!\" (+4 Sanity — his tail is wagging at lightspeed!)", 5.5, true);
        return;
      }

      if (closest.kind === "blondGuy") {
        const bg = nb.blondGuy;
        const step = (bg.talkCount || 0) % 3;
        bg.talkCount = (bg.talkCount || 0) + 1;
        if (step === 0) {
          bg.bubble = "WANNA PLAY GAMES?";
          bg.bubbleTimer = 3.2;
          audio.playNeighborVoice("twangy", "Wanna come hang out and play video games?");
          showSubtitle("* Blond Guy: \"Wanna come hang out and play video games?\"", 5.5, true);
        } else if (step === 1) {
          bg.bubble = "I'M FIRST PLAYER!";
          bg.bubbleTimer = 3.2;
          audio.playNeighborVoice("twangy", "I'm first player!");
          showSubtitle("* Blond Guy: \"I'm first player!\"", 5.5, true);
        } else {
          // 3rd talk: "I gotta pee!" -> steps UP into open grass -> pees TOWARD player's direction -> looks startled & hops backward -> "I'm Bubba." (!) -> visibly wets pants & cries -> sprints inside for 10s!
          bg.bubble = "I GOTTA PEE!";
          bg.bubbleTimer = 3.5;
          bg.phase = "peeing";
          bg.timer = 3.6;
          bg.streamCd = 0.08;
          bg.wetPants = false;
          bg.startled = false;
          // Move Bubba UP into the open cul-de-sac lawn so his whole body, stream, startled hop & wet pants are 100% visible!
          bg.x = 186;
          bg.y = 122;
          // Nudge player cleanly to the left/open cul-de-sac if right on top of him so both are clearly visible!
          const sdx = pl.x - bg.x;
          const sdy = pl.y - bg.y;
          const sd = Math.hypot(sdx, sdy) || 1;
          if (sd < 44) {
            pl.x = Math.max(46, Math.min(152, bg.x - 42));
            pl.y = Math.max(66, Math.min(134, bg.y + (sdy >= 0 ? 4 : -8)));
          }
          bg.peeTargetX = pl.x;
          bg.peeTargetY = pl.y;
          state.shake = Math.max(state.shake, 3.0);
          audio.playNeighborVoice("twangy", "I gotta pee!");
          setTimeout(() => { audio.playFurnitureScrape(); audio.playPeeStream(); }, 340);
          triggerHaptic("pulse");
          spawnParticles(pl.x, pl.y, ["#ffffff", "#ffe866"], 8, 46);
          showSubtitle("* Blond Guy: \"I gotta pee!\"\n  He steps onto the open lawn, shoves you back, and starts peeing right toward you...", 4.4, false);
        }
        return;
      }

      if (closest.kind === "fire") {
        if (bo.phase === "idle") {
          bo.phase = "kids";
          bo.timer = 10.0;
          bo.fire.triggered = true;
          bo.kids = [];
          const quips = ["HAVE YOU READ THIS?", "EXCUSE ME!", "WAIT UP!", "LOOK!", "HEY!", "HOLD ON!", "HI!!"];
          for (let i = 0; i < 7; i++) {
            const ang = (i / 7) * Math.PI * 2;
            bo.kids.push({
              x: bo.oppositeHouse.x + Math.cos(ang) * 18,
              y: bo.oppositeHouse.y + Math.sin(ang) * 12,
              vx: 0,
              vy: 0,
              orbitAngle: ang,
              orbitDir: i % 2 === 0 ? 1 : -1,
              swoopPhase: i * 1.35,
              peelTimer: 0,
              shirt: ["#4ca8ff", "#ff6888", "#68e88c", "#ffbe48", "#c278ff", "#5ceeff", "#ff8248"][i],
              bubble: quips[i],
              phase: i * 1.1,
              carried: false,
            });
          }
          bo.chatterCd = 0.25;
          audio.playKidChatter(false);
          triggerHaptic("pulse");
          state.shake = Math.max(state.shake, 3.0);
          showSubtitle("* You poke the house fire on Brighton Oaks Blvd.\n  Across the street, the front door bursts open — 7 kids holding Bibles are sprinting straight at you!", 7.0, true);
        } else if (bo.phase === "kids") {
          showSubtitle("* They aren't hurting you, they just REALLY keep bumping into you with those Bibles...", 4.5, false);
        } else {
          showSubtitle("* The bonfire crackles peacefully. Still zero explanation for the goats.", 4.8, true);
        }
        return;
      }
    }
  }

  // 0b. Level-Specific Optional Novelty Prop (unique on EVERY floor 00..25!)
  if (room.noveltyProp && Math.hypot(pl.x - room.noveltyProp.x, pl.y - room.noveltyProp.y) < 48) {
    const nv = room.noveltyProp;
    audio.playEasterEgg(nv.reward === "heal" ? "waltz" : "chime");
    triggerHaptic("pickup");
    spawnParticles(nv.x, nv.y - 4, ["#ffe866", "#7cf6ff", "#ff74c4", "#ffffff"], 18, 68);
    if (!nv.used) {
      nv.used = true;
      if (nv.reward === "sanity") pl.sanity = Math.min(100, pl.sanity + 22);
      else if (nv.reward === "battery") { pl.battery = 100; pl.overchargeTimer = 8; }
      else if (nv.reward === "heal") { pl.hp = Math.min(pl.maxHp, pl.hp + 1); pl.sanity = Math.min(100, pl.sanity + 22); }
      else if (nv.reward === "treat") { state.dog.treats += 1; }
    }
    showSubtitle(nv.text, 6.5, true);
    return;
  }

  // 0. Glowing CHECKPOINT SAVE CRT (Level 03, 06, 07, 09...) — Saves progress & plays Kingdom Hearts crystal chime!
  if (room.savePoint && Math.hypot(pl.x - room.savePoint.x, pl.y - room.savePoint.y) < 48) {
    pl.hp = pl.maxHp;
    pl.sanity = 100;
    pl.battery = 100;
    saveCheckpoint(state.dungeon.floorNum);
    if (audio.playSaveChime) audio.playSaveChime();
    else audio.playPickup(true);
    triggerHaptic("rescue");
    state.shake = Math.max(state.shake, 2.5);
    spawnParticles(room.savePoint.x, room.savePoint.y - 6, ["#5effa8", "#8ef6ff", "#ffffff"], 22, 72);
    showSubtitle(`* CHECKPOINT SAVED (Floor ${String(state.dungeon.floorNum).padStart(2, "0")}).\n  Health, Sanity & Crank Light topped off!`, 6.0, true);
    return;
  }

  // 1. Open the Shaking Mystery Box on Level 03 — Ruffles pops out to his own celesta leitmotif!
  if (room.rescueDog && !room.rescueDog.rescued) {
    const d = Math.hypot(pl.x - room.rescueDog.x, pl.y - room.rescueDog.y);
    if (d < 50) {
      room.rescueDog.rescued = true;
      state.dog.rescued = true;
      state.dog.x = room.rescueDog.x;
      state.dog.y = room.rescueDog.y;
      state.dog.treats = Math.max(state.dog.treats + 2, 2);
      state.dog.assistTimer = 0;
      state.dog.cooldown = 0;
      state.dog.bubbleText = "RUFF!! ♥";
      state.dog.bubbleTimer = 3.2;
      if (state.dungeon.floorNum >= 3) saveCheckpoint(state.dungeon.floorNum);
      recordArchive("secrets", "poodle_rescue");
      unlockAchievement("good_boy");
      audio.playDogBark(true);
      if (audio.playRufflesMotif) audio.playRufflesMotif();
      triggerHaptic("rescue");
      spawnParticles(room.rescueDog.x, room.rescueDog.y - 6, ["#ffffff", "#c48d52", "#ff6892", "#ffe494"], 26, 82);
      state.tearBoost = Math.max(state.tearBoost, 0.35);
      const launchRescueDlg = () => startDialogue(getBiscuitRescueScene());
      startFlashbackTape("lv03", launchRescueDlg);
      if (!state.intro || !state.intro.active) launchRescueDlg();
      return;
    }
  }

  // 2. Hidden Whimsical Easter Egg inspection!
  if (room.easterEgg) {
    const egg = room.easterEgg;
    if (Math.hypot(pl.x - egg.x, pl.y - egg.y) < 42) {
      audio.playEasterEgg(egg.sfx);
      triggerHaptic("rescue");
      spawnParticles(egg.x, egg.y - 4, ["#ffe866", "#ff6ca8", "#7cf6ff", "#ffffff"], 18, 68);
      if (!egg.found) {
        egg.found = true;
        state.easterEggsFound += 1;
        recordArchive("secrets", "easter_egg");
        if (egg.reward === "sanity") pl.sanity = Math.min(100, pl.sanity + 22);
        else if (egg.reward === "treat") { pl.sanity = Math.min(100, pl.sanity + 15); state.dog.treats += 1; }
        else if (egg.reward === "treats2") { state.dog.treats += 2; if (state.dog.rescued) { state.dog.bubbleText = "YIP!! ♥"; state.dog.bubbleTimer = 2.6; audio.playDogBark(true); } }
        else if (egg.reward === "battery") { pl.battery = 100; pl.overchargeTimer = 10; }
      }
      showSubtitle(egg.text, 6.0, true);
      return;
    }
  }

  // 3. Interactive Perspective Prism Pad (3D Isometric Tilt / Tiny Mode / Giant Mode!)
  if (room.prismPad) {
    const pad = room.prismPad;
    if (Math.hypot(pl.x - pad.x, pl.y - pad.y) < 42) {
      pad.active = !pad.active;
      audio.playPerspectiveWarp();
      triggerHaptic("pulse");
      state.tearBoost = Math.max(state.tearBoost, 0.52);
      spawnParticles(pad.x, pad.y, ["#3cf4ff", "#ff42b8", "#ffe866", "#ffffff"], 20, 74);
      if (pad.kind === "iso") {
        state.perspective.isoTarget = pad.active ? 1.0 : 0.0;
        showSubtitle(pad.active ? "PERSPECTIVE WARP: 3D ISOMETRIC DIORAMA!" : "PERSPECTIVE RESTORED: FLAT OVERHEAD", 3.4);
      } else if (pad.kind === "tiny") {
        state.perspective.targetScale = pad.active ? 0.62 : 1.0;
        showSubtitle(pad.active ? "SCALE SHIFT: DOLLHOUSE MINI MODE!" : "SCALE RESTORED: NORMAL SIZE", 3.4);
      } else {
        state.perspective.targetScale = pad.active ? 1.34 : 1.0;
        showSubtitle(pad.active ? "SCALE SHIFT: GIANT WANDERER MODE!" : "SCALE RESTORED: NORMAL SIZE", 3.4);
      }
      return;
    }
  }

  // 4a. LV04 TREMORS SIDE MISSION: Plant 3 Dynamite Bundles to blow open the Graboid Nest sealing the Exit TV!
  if (room.customFeat && room.customFeat.kind === "tremors_gulch" && room.customFeat.nest && !room.customFeat.nest.blown) {
    const nest = room.customFeat.nest;
    if (Math.hypot(pl.x - nest.x, pl.y - nest.y) < 58) {
      const got = (state.dungeon && state.dungeon.tremorsBombsCollected) || 0;
      const need = (state.dungeon && state.dungeon.tremorsBombsNeeded) || 3;
      if (nest.planted) {
        spawnPopup(nest.x, nest.y - 18, "FUSE LIT — STAND BACK!!", "#ff5268");
        return;
      }
      if (got >= need) {
        nest.planted = true;
        nest.fuseTimer = 2.0;
        audio.playVHSInsert(2);
        spawnPopup(nest.x, nest.y - 18, "TNT PLANTED! RUN BACK!!", "#ffe866");
        showSubtitle("* You jam Burt's 3 dynamite bundles straight into the Graboid Nest and strike a match—STAND BACK!", 3.2, false);
        return;
      } else {
        audio.playUiDenied();
        showSubtitle(`* A pulsing Graboid Nest seals the Exit CRT TV!\n  Find ${need - got} more Dynamite Bundle(s) across Perfection Valley (${got}/${need} TNT) to blow it open!`, 4.2, false);
        return;
      }
    }
  }

  // ROGUELIKE CURSED VHS SHRINE ALTAR (LV02+ risk-reward pact!)
  if (room.cursedShrine && Math.hypot(pl.x - room.cursedShrine.x, pl.y - room.cursedShrine.y) < 48) {
    const cs = room.cursedShrine;
    if (cs.used) {
      audio.playUiDenied();
      spawnPopup(cs.x, cs.y - 16, "PACT SEALED", "#9a90b8");
      showSubtitle("* The Cursed VHS Altar lies cold and silent. Your bargain is already etched onto magnetic tape.", 3.6, false);
      return;
    }
    audio.playVHSInsert(2);
    startDialogue([
      {
        speaker: "broadcaster",
        mood: "sinister",
        text: "A humming {pink}CURSED VHS SHRINE{/}. Trade flesh or light for forbidden signal power—what's your wager?",
        choices: [
          { label: "BLOOD SPLICE (-1 Max Heart → Free VHS Mod + 18★ + 4¢)", effect: "cursed_blood_splice" },
          { label: "BLACKOUT PACT (Darken Floor & -25 Sanity → +25★ + 6¢)", effect: "cursed_blackout_pact" },
          { label: "Walk away (leave the altar untouched)", effect: "cursed_walk_away" },
        ],
      },
    ]);
    return;
  }

  // 4. Exit CRT TV + VCR Deck — Plug in EACH VHS Tape INDIVIDUALLY (1/3 -> 2/3 -> 3/3) with mechanical VHS clunk!
  if (room.exitPortal && !room.exitPortal.ritualActive) {
    const ep = room.exitPortal;
    const d = Math.hypot(pl.x - ep.x, pl.y - ep.y);
    if (d < 54) {
      if (ep.insertedTapes < state.tapesCollected && ep.insertedTapes < state.totalTapes) {
        ep.insertedTapes = Math.min(state.totalTapes, ep.insertedTapes + 1);
        ep.glowPower = ep.insertedTapes / state.totalTapes;
        audio.playVHSInsert(ep.insertedTapes);
        triggerHaptic("vhs");
        state.tearBoost = Math.max(state.tearBoost, 0.48);
        spawnParticles(ep.x, ep.y + 4, ["#52f4ff", "#ffe248", "#ff42a8", "#ffffff"], 22, 74);
        if (ep.insertedTapes >= state.totalTapes) {
          const fl = state.dungeon ? state.dungeon.floorNum : 0;
          const bossMeta = {
            5: { title: "LV05 CLIMAX: WATERPARK AMBUSH", dur: 14, pylonCount: 0, rewardTickets: 25, msg: "!! LV05 SIGNAL AMBUSH !!\nHold out for 14s while the Exit CRT locks its signal!" },
            10: { title: "LV10 BOSS: SIGNAL WARDEN", dur: 22, pylonCount: 3, pylonHp: 2, rewardTickets: 45, msg: "!! LV10 MILESTONE BOSS: SIGNAL WARDEN !!\nShatter all 3 STATIC PYLONS with [SPACE] Pulse or [F] Light!" },
            15: { title: "LV15 CLIMAX: RAPIDS OVERLOAD", dur: 15, pylonCount: 0, rewardTickets: 35, msg: "!! LV15 SIGNAL BREACH !!\nSurvive 15s while the Exit CRT stabilizes!" },
            20: { title: "LV20 BOSS: MASTER DECK AVATAR", dur: 26, pylonCount: 4, pylonHp: 2, rewardTickets: 75, msg: "!! LV20 FINALE: SHATTER THE MASTER DECK !!\nBreak all 4 COLOR-BAR RELAYS with [SPACE] or [F] to free Milo!" },
            70: { title: "LV70 BOSS: SUB-STATIC SOVEREIGN", dur: 30, pylonCount: 5, pylonHp: 3, rewardTickets: 120, msg: "!! LV70 ABYSS BOSS: SUB-STATIC SOVEREIGN !!\nDestroy all 5 VOID ANCHORS with [SPACE] or [F] to banish the abyss!" },
            99: { title: "LV99 FINALE: TRUE CORE EJECT", dur: 34, pylonCount: 6, pylonHp: 3, rewardTickets: 200, msg: "!! LV99 TRUE CORE CLIMAX !!\nShatter all 6 CORE SEALS to switch Channel EXT3 off forever!" },
          }[fl];
          if (bossMeta && !ep.bossCleared && !ep.bossWave) {
            const pylons = [];
            if (bossMeta.pylonCount > 0) {
              const pylonCols = ["#5ceeff", "#ffe848", "#ff48c8", "#74ff9e", "#b85cff", "#ff5268"];
              const count = bossMeta.pylonCount;
              for (let i = 0; i < count; i++) {
                const a = (i / count) * Math.PI * 2 - Math.PI / 2;
                const px = Math.max(38, Math.min(ROOM_W - 38, ep.x + Math.cos(a) * 86));
                const py = Math.max(42, Math.min(ROOM_H - 36, ep.y + Math.sin(a) * 62));
                pylons.push({
                  x: px,
                  y: py,
                  hp: bossMeta.pylonHp || 2,
                  maxHp: bossMeta.pylonHp || 2,
                  color: pylonCols[i % pylonCols.length],
                  hitFlash: 0,
                  lightCook: 0,
                  phase: i * 1.4,
                });
              }
            }
            ep.bossWave = {
              floor: fl,
              title: bossMeta.title,
              timer: bossMeta.dur,
              maxTimer: bossMeta.dur,
              rewardTickets: bossMeta.rewardTickets || 25,
              pylons,
              spawnCd: 0.45,
              orbCd: 1.75,
            };
            if (fl >= 70) room.isDark = true;
            audio.playApexDread("voidwarden");
            triggerHaptic("roar");
            state.shake = Math.max(state.shake, 5.5);
            state.tearBoost = 0.9;
            if (fl === 5) {
              startDialogue(getHotelAmbushIntroScene());
            } else {
              showSubtitle(bossMeta.msg, 6.0, false, "broadcaster");
            }
          } else if (!ep.bossWave || ep.bossCleared) {
            ep.ritualActive = true;
            ep.ritualTimer = 1.75;
            audio.playTVWarp();
            state.tearBoost = 0.85;
            showSubtitle("ALL 3 VHS TAPES INSERTED — CRT SIGNAL LOCKED!\nSTEPPING INTO CHANNEL EXT3...", 3.0);
          }
        } else if (ep.insertedTapes < state.tapesCollected) {
          showSubtitle(
            `CLUNK! VHS TAPE ${ep.insertedTapes}/${state.totalTapes} INSERTED — tap again for Tape ${ep.insertedTapes + 1}!`,
            2.8
          );
        } else {
          showSubtitle(
            `CLUNK! VHS TAPE ${ep.insertedTapes}/${state.totalTapes} PLUGGED IN — find ${state.totalTapes - state.tapesCollected} more tape(s)!`,
            3.6
          );
        }
        return;
      } else if (state.tapesCollected < state.totalTapes) {
        const need = state.totalTapes - state.tapesCollected;
        showSubtitle(`EXIT CRT TV LOCKED — collect ${need} more VHS tape(s) on this level!`, 3.6);
        audio.playUiDenied();
        return;
      }
    }
  }

  // 3. Read glowing CRT Lore Terminals
  if (room.terminal) {
    const d = Math.hypot(pl.x - room.terminal.x, pl.y - room.terminal.y);
    if (d < 46) {
      room.terminal.read = true;
      showSubtitle(room.terminal.text, 6.2, true);
      state.tearBoost = Math.max(state.tearBoost, 0.42);
      audio.playPickup(false);
      return;
    }
  }

  // 5. PET THE POODLE! Restores Sanity, sparks joy, and occasionally digs up a shiny Arcade Token!
  if (state.dog.rescued && Math.hypot(pl.x - state.dog.x, pl.y - state.dog.y) < 42) {
    const dog = state.dog;
    audio.playDogHappy();
    triggerHaptic("pickup");
    pl.sanity = Math.min(100, pl.sanity + 6);
    state.visorEmote = { mood: "happy", timer: 1.8 };
    dog.bubbleText = "♥ HAPPY YIP!";
    dog.bubbleTimer = 2.0;
    spawnParticles(dog.x, dog.y - 8, ["#ff6ca8", "#ffffff", "#ffe866"], 12, 54);
    spawnPopup(dog.x, dog.y - 14, "♥ PET!", "#ff74b8");
    const vipRank = (state.meta.ranks && state.meta.ranks.good_boy_vip) || 0;
    if (Math.random() < (0.32 + vipRank * 0.22)) {
      awardTokens(1 + (vipRank >= 2 ? 1 : 0), dog.x + 10, dog.y - 4);
      showSubtitle("* You ruffle Ruffles's chocolate curls! He does an outraged happy spin and kicks up stray Brass Tokens.", 4.2, false);
    } else {
      showSubtitle("* You scratch behind Ruffles's curly ears. His red star tag jingles softly. (+6 Sanity — eleven pounds of pure nerve.)", 3.6, false);
    }
    return;
  }

  // Nothing interactable within reach — ALWAYS give crisp tactile denied feedback so taps never feel broken!
  audio.playUiDenied();
  triggerHaptic("crank");
  const nearbyProps = [
    room.vendingMachine, room.slotMachine, room.paIntercom, room.lobbyNote,
    room.megCamp, room.steamValve, room.teslaCoil, room.copier, room.hotelBell,
    room.gary, room.miloCamp, room.miloWalkman, room.fakeExitTv, room.payphone,
    room.exitPortal, room.terminal, room.circuitRelay, room.circuitVault, room.upgradeGate,
  ].filter(Boolean);
  const nearest = nearbyProps.find((pr) => Math.hypot(pl.x - pr.x, pl.y - pr.y) < 118);
  if (nearest) {
    spawnPopup(pl.x, pl.y - 16, "WALK CLOSER!", "#ff9898");
  }
}

function isSolidTile(room, x, y) {
  const c = Math.floor(x / TILE_SIZE);
  const r = Math.floor(y / TILE_SIZE);
  if (c < 0 || c >= ROOM_COLS || r < 0 || r >= ROOM_ROWS) return true;
  const t = room.grid[r][c];
  return t >= TILE.DEEP_VOID;
}

function isBlockedByFurniture(room, x, y, radius = 7) {
  for (const f of room.furniture) {
    if (Math.abs(x - f.x) < 10 + radius * 0.5 && Math.abs(y - f.y) < 8 + radius * 0.5) {
      return true;
    }
  }
  return false;
}

function isWaterAt(room, x, y) {
  if (!room) return false;
  // Navarre Beach shoreline (white sand on left x < 108, emerald Gulf water & bridge on right x >= 108!)
  if (room.specialRoom === "navarre_beach") return x >= 108;
  // Custom flooded waterpark / wave pool / lazy river / yellow rapids floors!
  if (room.customFeat) {
    const k = room.customFeat.kind;
    if (k === "waterpark_buddy" || k === "mist_wavepool" || k === "yellow_rapids") return true;
    if (k === "pastel_river" && room.customFeat.riverBands) {
      return room.customFeat.riverBands.some((rv) => x >= rv.x && x <= rv.x + rv.w && y >= rv.y && y <= rv.y + rv.h);
    }
  }
  const c = Math.floor(x / TILE_SIZE);
  const r = Math.floor(y / TILE_SIZE);
  if (c < 0 || c >= ROOM_COLS || r < 0 || r >= ROOM_ROWS) return false;
  return room.grid[r][c] === TILE.WATER;
}

function moveWithCollision(room, entity, dx, dy, radius = 7, checkFurn = true) {
  const canStand = (tx, ty) => (
    !isSolidTile(room, tx - radius, ty - radius * 0.6) &&
    !isSolidTile(room, tx + radius, ty - radius * 0.6) &&
    !isSolidTile(room, tx - radius, ty + radius * 0.6) &&
    !isSolidTile(room, tx + radius, ty + radius * 0.6) &&
    (!checkFurn || !isBlockedByFurniture(room, tx, ty, radius))
  );
  const nx = entity.x + dx;
  if (canStand(nx, entity.y)) {
    entity.x = nx;
  } else if (dx !== 0 && Math.abs(dy) < 0.05 && entity === state.player) {
    // Zelda/Isaac Doorway & Pillar Corner-Assist (silky gliding around edges!)
    if (canStand(nx, entity.y - 5)) entity.y -= Math.min(2.0, Math.abs(dx));
    else if (canStand(nx, entity.y + 5)) entity.y += Math.min(2.0, Math.abs(dx));
  }
  const ny = entity.y + dy;
  if (canStand(entity.x, ny)) {
    entity.y = ny;
  } else if (dy !== 0 && Math.abs(dx) < 0.05 && entity === state.player) {
    if (canStand(entity.x - 5, ny)) entity.x -= Math.min(2.0, Math.abs(dy));
    else if (canStand(entity.x + 5, ny)) entity.x += Math.min(2.0, Math.abs(dy));
  }
}

function checkDoorTransitions() {
  const room = state.currentRoom;
  const pl = state.player;
  const midX = ROOM_W / 2;
  const midY = ROOM_H / 2;

  let dir = null;
  if (room.mode === "sidescroll") {
    const groundY = ROOM_H - 22;
    const pressDown = keys.has("KeyS") || keys.has("ArrowDown") || touchInput.stickY > 0.52;
    if (room.doors.N && pl.y < 20 && Math.abs(pl.x - 156) < 26) {
      dir = { dx: 0, dy: -1, entrySide: "S" };
    } else if (room.doors.S && pl.y > groundY - 16 && Math.abs(pl.x - midX) < 22 && pressDown) {
      dir = { dx: 0, dy: 1, entrySide: "N" };
    } else if (room.doors.W && pl.x < 13 && pl.y > groundY - 40) {
      dir = { dx: -1, dy: 0, entrySide: "E" };
    } else if (room.doors.E && pl.x > ROOM_W - 13 && pl.y > groundY - 40) {
      dir = { dx: 1, dy: 0, entrySide: "W" };
    }
  } else {
    if (room.doors.N && pl.y < 11 && Math.abs(pl.x - midX) < 18) dir = { dx: 0, dy: -1, entrySide: "S" };
    else if (room.specialRoom === "bright_oaks" && room.doors.S && pl.y > ROOM_H - 13 && pl.x >= ROOM_W - 52) dir = { dx: 0, dy: 1, entrySide: "N" };
    else if (room.specialRoom !== "bright_oaks" && room.doors.S && pl.y > ROOM_H - 11 && Math.abs(pl.x - midX) < 18) dir = { dx: 0, dy: 1, entrySide: "N" };
    else if (room.doors.W && pl.x < 11 && Math.abs(pl.y - midY) < 18) dir = { dx: -1, dy: 0, entrySide: "E" };
    else if (room.doors.E && pl.x > ROOM_W - 11 && Math.abs(pl.y - midY) < 18) dir = { dx: 1, dy: 0, entrySide: "W" };
  }

  if (!dir) return;
  const nextRoom = state.dungeon.rooms.get(`${room.gx + dir.dx},${room.gy + dir.dy}`);
  if (!nextRoom) return;

  // Lock the Anime Den on Level 00 behind the "DO NOT ENTER" sign (unlocks on Level 01+!)
  const doorKeyCheck = dir.dy < 0 ? "N" : dir.dy > 0 ? "S" : dir.dx < 0 ? "W" : "E";
  if ((room.lockedDoors && room.lockedDoors[doorKeyCheck]) || (nextRoom.specialRoom === "anime_shrine" && state.dungeon && state.dungeon.floorNum === 0)) {
    pl.x = Math.max(18, Math.min(ROOM_W - 18, pl.x - dir.dx * 14));
    pl.y = Math.max(18, Math.min(ROOM_H - 18, pl.y - dir.dy * 14));
    if (!room._lockWarnCd || state.time - room._lockWarnCd > 1.4) {
      room._lockWarnCd = state.time;
      audio.playUiDenied();
      spawnPopup(pl.x, pl.y - 16, "DO NOT ENTER (OPENS LV01+)", "#ff5c72");
    }
    return;
  }

  // OVER-THE-SHOULDER FIRST-PERSON 3D CRAWL-VENT PERSPECTIVE SWITCH!
  const doorKey = dir.dy < 0 ? "N" : dir.dy > 0 ? "S" : dir.dx < 0 ? "W" : "E";
  const oppKey = { N: "S", S: "N", E: "W", W: "E" }[doorKey];
  if (room.crawlVents && room.crawlVents[doorKey] && !(room._ventsCleared && room._ventsCleared[doorKey])) {
    const reason = typeof room.crawlVents[doorKey] === "string" ? room.crawlVents[doorKey] : "SHORTCUT TO TAPE SECTOR";
    const flNum = state.dungeon ? state.dungeon.floorNum : 0;
    // On LV02 Pipe Dreams, mid-vent floor buckle drops you into a DIFFERENT room down the shaft!
    let dropTarget = nextRoom;
    if (flNum === 2 && state.dungeon && state.dungeon.rooms) {
      const alt = [...state.dungeon.rooms.values()].find(
        (r) => r !== room && r !== nextRoom && !r.specialRoom && r.mode === "topdown"
      );
      if (alt) dropTarget = alt;
    }
    state.crawlVent = createCrawlVent(room, nextRoom, dir, flNum, reason, dropTarget);
    state.crawlVent.doorKey = doorKey;
    state.crawlVent.oppKey = oppKey;
    dismissSubtitle();
    state.tearBoost = Math.max(state.tearBoost, 0.45);
    audio.setSiloAmbience(true);
    audio.playPerspectiveWarp();
    return;
  }

  completeRoomTransition(room, nextRoom, dir);
}

function completeRoomTransition(room, nextRoom, dir) {
  const pl = state.player;
  const midX = ROOM_W / 2;
  const midY = ROOM_H / 2;
  const prevMode = room.mode;
  state.prevRoom = room;
  state.currentRoom = nextRoom;
  nextRoom.visited = true;
  state.transition = { dx: dir.dx, dy: dir.dy, progress: 0 };

  // Compute clean spawn coordinates whether entering OVERHEAD or SIDE-SCROLLER SILO!
  if (nextRoom.mode === "sidescroll") {
    const groundY = ROOM_H - 22;
    pl.vy = 0;
    pl.onLadder = false;
    pl.grounded = true;
    if (dir.entrySide === "N") {
      // Dropped in through top hatch onto central silo ladder!
      pl.x = 156;
      pl.y = 28;
      pl.onLadder = true;
      pl.grounded = false;
    } else if (dir.entrySide === "S") {
      pl.x = midX;
      pl.y = groundY - 9;
    } else if (dir.entrySide === "W") {
      pl.x = 22;
      pl.y = groundY - 9;
    } else {
      pl.x = ROOM_W - 22;
      pl.y = groundY - 9;
    }
  } else {
    pl.vy = 0;
    pl.onLadder = false;
    pl.grounded = false;
    if (dir.entrySide === "S") {
      pl.x = nextRoom.specialRoom === "bright_oaks" ? ROOM_W - 22 : midX;
      pl.y = ROOM_H - 20;
    }
    else if (dir.entrySide === "N") { pl.x = midX; pl.y = 18; }
    else if (dir.entrySide === "E") { pl.x = ROOM_W - 18; pl.y = midY; }
    else { pl.x = 18; pl.y = midY; }
  }

  pl.safeX = pl.x;
  pl.safeY = pl.y;
  pl.inWater = false;
  // GOTY QoL: Room-Entry Grace Shield (0.78s) + Anti-Camp Nudge so you NEVER get cheaply hit on frame 1!
  pl.invuln = Math.max(pl.invuln, 0.78);
  for (const en of (nextRoom.enemies || [])) {
    if (en.hp <= 0) continue;
    const dEn = Math.hypot(en.x - pl.x, en.y - pl.y);
    if (dEn < 46) {
      en.x = ROOM_W / 2 + (en.x - ROOM_W / 2) * 0.4;
      en.y = ROOM_H / 2 + (en.y - ROOM_H / 2) * 0.4;
    }
  }
  const nextApexes = state.dungeon.apexes || (state.dungeon.apex ? [state.dungeon.apex] : []);
  const nKeyCheck = `${nextRoom.gx},${nextRoom.gy}`;
  for (const ax of nextApexes) {
    if (ax.roomKey === nKeyCheck && Math.hypot(ax.x - pl.x, ax.y - pl.y) < 58) {
      ax.x = ROOM_W / 2;
      ax.y = ROOM_H / 2;
      ax.stunTimer = Math.max(ax.stunTimer || 0, 0.65);
    }
  }
  state.exitWayfinderDir = computeExitWayfinderDir();
  state.perspective.isoTarget = nextRoom.prismPad && nextRoom.prismPad.active && nextRoom.prismPad.kind === "iso" ? 1 : 0;
  state.perspective.targetScale = 1.0;

  // Bring rescued miniature poodle smoothly into the new room!
  if (state.dog.rescued) {
    state.dog.x = Math.max(16, Math.min(ROOM_W - 16, pl.x - dir.dx * 16));
    state.dog.y = nextRoom.mode === "sidescroll" ? pl.y : Math.max(16, Math.min(ROOM_H - 16, pl.y - dir.dy * 16));
    state.dog.vy = 0;
    if (nextRoom.isDark && state.dog.treats > 0 && state.dog.cooldown <= 0 && state.dog.assistTimer <= 0) {
      state.dog.bubbleText = "WOOF! [T] LIGHT";
      state.dog.bubbleTimer = 2.8;
      audio.playDogBark(false);
    }
  }

  state.pulses = [];
  state.particles = [];
  state.trails = [];
  state.tearBoost = Math.max(state.tearBoost, prevMode !== nextRoom.mode ? 0.92 : 0.72);
  audio.setEvaChiptune(nextRoom.specialRoom === "anime_shrine");
  audio.setSiloAmbience(nextRoom.mode === "sidescroll");
  audio.playTransition();
  completeTutorialStep("explore");
  dismissSubtitle();

  const nextKey = `${nextRoom.gx},${nextRoom.gy}`;
  const activeApexList = state.dungeon.apexes || (state.dungeon.apex ? [state.dungeon.apex] : []);
  const apexHere = activeApexList.find((a) => a.roomKey === nextKey);
  state.meta.seenRooms = state.meta.seenRooms || {};
  const markRoomOnce = (tag) => {
    if (nextRoom._bannerShown || state.meta.seenRooms[tag]) return false;
    nextRoom._bannerShown = true;
    state.meta.seenRooms[tag] = true;
    saveMeta(state.meta);
    return true;
  };
  if (apexHere) {
    apexHere.announcedInRoom = true;
    apexHere.roarVisual = 0.7;
    audio.playApexDread(apexHere.kind);
    triggerHaptic("roar");
    spawnPopup(pl.x, pl.y - 20, "!! DANGER — RUN !!", "#ff4868");
  } else if (nextRoom.specialRoom === "bright_oaks") {
    recordArchive("secrets", "bright_oaks");
    if (state.dog && state.dog.rescued) { state.dog.bubbleText = "FRENS!! ♥"; state.dog.bubbleTimer = 3.2; }
    // Concise 1-line non-blocking toast ONCE per floor — NEVER repeats on re-entry!
    if (!nextRoom._bannerShown) {
      nextRoom._bannerShown = true;
      const fl = state.dungeon ? state.dungeon.floorNum : 0;
      const hubTag = fl === 0 ? "BRIGHTON OAKS BLVD • SAFE HUB" : `BRIGHTON OAKS // LV${String(fl).padStart(2, "0")} HUB`;
      spawnPopup(pl.x, pl.y - 18, hubTag, "#74ff9e");
    }
  } else if (nextRoom.specialRoom === "anime_shrine") {
    recordArchive("secrets", "anime_shrine");
    if (state.dog && state.dog.rescued) { state.dog.bubbleText = "KAWAII! ★"; state.dog.bubbleTimer = 3.2; }
    audio.playAnimeSparkle();
    if (!nextRoom._bannerShown) {
      nextRoom._bannerShown = true;
      spawnPopup(pl.x, pl.y - 18, "ANIME DEN // EVA-01", "#ff78e8");
    }
  } else if (nextRoom.specialRoom === "navarre_beach") {
    recordArchive("secrets", "navarre_beach");
    if (state.dog && state.dog.rescued) { state.dog.bubbleText = "BEACH DAY! 🕶"; state.dog.bubbleTimer = 3.2; }
    if (markRoomOnce("navarre_beach")) {
      showSubtitle("NAVARRE BEACH — Swim under the bridge → Exit TV.", 4.2, false);
    }
  } else if (nextRoom.rescueDog && !nextRoom.rescueDog.rescued && !nextRoom._bannerShown) {
    nextRoom._bannerShown = true;
    audio.playDogWhimper();
    spawnPopup(nextRoom.rescueDog.x, nextRoom.rescueDog.y - 16, "RESCUE BISCUIT!", "#ff88c2");
  } else if (nextRoom.mode === "sidescroll" && markRoomOnce("silo_intro")) {
    spawnPopup(pl.x, pl.y - 18, "2D SILO — CLIMB & JUMP!", "#74ff9e");
  } else if (nextRoom.role === "exit" && state.tapesCollected >= state.totalTapes && !nextRoom._bannerShown) {
    nextRoom._bannerShown = true;
    spawnPopup(pl.x, pl.y - 18, "PLUG TAPES INTO EXIT TV!", "#ffe848");
  } else if (nextRoom.isDark && markRoomOnce("dark_intro")) {
    spawnPopup(pl.x, pl.y - 18, "HOLD LIGHT TO SEE!", "#ffe866");
  }
  saveAutoResume();
}

const MIMIC_LURE_LINES = [
  '* "...h-hello? Over here! I found the exit..." [STATIC]',
  '* "...wait up! Don\'t leave me in the next room..." [WARPED TAPE]',
  '* "...hey! I have a VHS tape right here..." [CRACKLE]',
];

function updateApexStalker(dt) {
  const apexes = state.dungeon.apexes || (state.dungeon.apex ? [state.dungeon.apex] : []);
  if (!apexes.length) return;
  const curRoom = state.currentRoom;
  const curKey = `${curRoom.gx},${curRoom.gy}`;
  const pl = state.player;

  for (const ax of apexes) {
    ax.hitFlash = Math.max(0, ax.hitFlash - dt);
    ax.stunTimer = Math.max(0, ax.stunTimer - dt);
    ax.blindTimer = Math.max(0, (ax.blindTimer || 0) - dt);
    ax.roarVisual = Math.max(0, (ax.roarVisual || 0) - dt);
    ax.lureCd = Math.max(0, (ax.lureCd || 0) - dt);

    if (ax.roomKey === curKey && ax.blindTimer > 0) {
      // FIX: Degauss Magnetic Recoil genuinely blinds/staggers The Bacteria & Big Bads!
      const bdx = ax.x - pl.x;
      const bdy = ax.y - pl.y;
      const bd = Math.hypot(bdx, bdy) || 1;
      ax.x = Math.max(18, Math.min(ROOM_W - 18, ax.x + (bdx / bd) * 26 * dt));
      ax.y = Math.max(18, Math.min(ROOM_H - 18, ax.y + (bdy / bd) * 26 * dt));
      continue;
    }

    if (ax.roomKey === curKey) {
      // Big Bad spots you! Emit its signature horror SFX + static shockwave + VHS tear!
      if (!ax.announcedInRoom) {
        ax.announcedInRoom = true;
        ax.roarVisual = 0.7;
        audio.playApexDread(ax.kind);
        triggerHaptic("roar");
        state.tearBoost = Math.max(state.tearBoost, 0.92);
        showSubtitle(ax.alert || "!! BIG BAD SPOTTED YOU — RUN !!", 4.4, false);
      }
      // Check if a Squeaky Rubber Duck is distracting the Big Bad (limited window + immunity so it's never permastun OP!)
      ax.duckImmuneTimer = Math.max(0, (ax.duckImmuneTimer || 0) - dt);
      const rawDuck = curRoom.toys && curRoom.toys.find((t) => t.kind === "duck" && t.lureTimer > 0);
      const activeDuck = ax.duckImmuneTimer <= 0 ? rawDuck : null;
      if (activeDuck) {
        ax.duckDistractAcc = (ax.duckDistractAcc || 0) + dt;
        if (ax.duckDistractAcc >= 2.6) {
          ax.duckImmuneTimer = 7.5;
          ax.duckDistractAcc = 0;
          spawnPopup(ax.x, ax.y - 18, "SHAKES IT OFF!", "#ff5868");
        }
      } else {
        ax.duckDistractAcc = 0;
      }
      const cloaked = state.cloakTimer > 0;
      const targetX = activeDuck ? activeDuck.x : cloaked ? ROOM_W / 2 : pl.x;
      const targetY = activeDuck ? activeDuck.y : cloaked ? ROOM_H / 2 : pl.y;
      const dx = targetX - ax.x;
      const dy = targetY - ax.y;
      const dist = Math.hypot(dx, dy) || 1;
      const distToPl = Math.hypot(pl.x - ax.x, pl.y - ax.y) || 1;
      state.tearBoost = Math.max(state.tearBoost, Math.max(0.24, (1 - distToPl / 220) * 0.78));
      if (distToPl < 90 && (!state.visorEmote || state.visorEmote.timer <= 0)) {
        state.visorEmote = { mood: "shock", timer: 0.45 };
      }

      if (ax.stunTimer > 0) {
        ax.x = Math.max(20, Math.min(ROOM_W - 20, ax.x + ax.vx * dt));
        ax.y = Math.max(20, Math.min(ROOM_H - 20, ax.y + ax.vy * dt));
        ax.vx *= 0.88;
        ax.vy *= 0.88;
      } else {
        // Distinct pacing per Big Bad (gentler opening speed on Floor 00 & 01 so new players hook right in!)
        let sp = state.dungeon.floorNum === 0 ? 42 : state.dungeon.floorNum === 1 ? 48 : 54 + Math.min(20, state.dungeon.floorNum * 0.22);
        if (ax.kind === "mimic") {
          // Movie-style uncanny stop-start twitching surge!
          const cycle = (state.elapsed * 0.85 + (ax.phase || 0)) % 2.2;
          sp = cycle < 0.35 ? 14 : sp * 1.14;
        } else if (ax.kind === "partyhost") {
          // Erratic loping sprint!
          sp *= 0.92 + 0.24 * Math.abs(Math.sin(state.elapsed * 3.4));
        } else if (ax.kind === "voidwarden") {
          // Smooth relentless dread glide!
          sp *= 1.04;
        }
        // Carpet Skates confetti slows pursuing Big Bads!
        if (curRoom.confetti && curRoom.confetti.some((c) => Math.hypot(c.x - ax.x, c.y - ax.y) < 34)) {
          sp *= 0.52;
        }

        // Tactical 80%+ flashlight beam (scales cleanly with LIGHT Skill Tree + UV Lens!) slows Big Bads!
        const skmAx = getSkillMods(state);
        const beamStrong = pl.battery >= 80 || (state.dog.rescued && state.dog.assistTimer > 0);
        const axReach = (state.upgrades.uv_lens ? 170 : 135) * (skmAx.beamReachMul || 1.0);
        const axHalfCone = Math.min(1.12, 0.48 * (skmAx.beamWidthMul || 1.0));
        if (beamStrong && distToPl < axReach) {
          const aimAng = pl.dir === "up" ? -Math.PI / 2 : pl.dir === "down" ? Math.PI / 2 : pl.dir === "left" ? Math.PI : 0;
          const toAx = Math.atan2(ax.y - pl.y, ax.x - pl.x);
          const diff = Math.abs(Math.atan2(Math.sin(toAx - aimAng), Math.cos(toAx - aimAng)));
          if (diff < axHalfCone) {
            sp *= state.upgrades.uv_lens || skmAx.blindShatterDmg ? 0.60 : 0.74;
            ax.hitFlash = Math.max(ax.hitFlash, 0.06);
          }
        }
        const sway = Math.sin(state.elapsed * 2.8 + (ax.phase || 0)) * (ax.kind === "partyhost" ? 0.32 : 0.18);
        const nx = dx / dist;
        const ny = dy / dist;
        ax.x += (nx - ny * sway) * sp * dt;
        ax.y += (ny + nx * sway) * sp * dt;
        ax.x = Math.max(18, Math.min(ROOM_W - 18, ax.x));
        ax.y = Math.max(18, Math.min(ROOM_H - 18, ax.y));
        if (sp > 24) audio.playBigBadStep(ax.kind);
      }

      // Contact with towering Big Bad!
      if (distToPl < 22 && pl.invuln <= 0) {
        damagePlayer(1, ax.caught || "caught by the big bad — keep running!");
        pl.sanity = Math.max(0, pl.sanity - 14);
      }
    } else {
      ax.announcedInRoom = false;
      // Movie-style Mimic adjacent-room vocal mimicry lure!
      if (ax.kind === "mimic" && ax.lureCd <= 0) {
        const [agx, agy] = ax.roomKey.split(",").map(Number);
        if (Math.abs(agx - curRoom.gx) + Math.abs(agy - curRoom.gy) === 1) {
          ax.lureCd = 11.5;
          audio.playMimicLure();
          const line = MIMIC_LURE_LINES[Math.floor(Math.random() * MIMIC_LURE_LINES.length)];
          showSubtitle(line, 5.2, false);
        }
      }

      // Periodically prowl one room closer toward the player
      ax.roamTimer -= dt;
      if (ax.roamTimer <= 0) {
        ax.roamTimer = Math.max(4.5, 8.5 - state.dungeon.floorNum * 0.04);
        const aRoom = state.dungeon.rooms.get(ax.roomKey);
        if (aRoom) {
          const neighbors = [];
          const dirs = [
            { k: "N", dx: 0, dy: -1 },
            { k: "S", dx: 0, dy: 1 },
            { k: "E", dx: 1, dy: 0 },
            { k: "W", dx: -1, dy: 0 },
          ];
          for (const d of dirs) {
            if (!aRoom.doors[d.k]) continue;
            const nk = `${aRoom.gx + d.dx},${aRoom.gy + d.dy}`;
            const nb = state.dungeon.rooms.get(nk);
            if (nb && nb.role !== "start" && nb.mode !== "sidescroll" && !nb.specialRoom) {
              const distToPl = Math.abs(nb.gx - curRoom.gx) + Math.abs(nb.gy - curRoom.gy);
              neighbors.push({ key: nk, dist: distToPl, fromDx: -d.dx, fromDy: -d.dy });
            }
          }
          if (neighbors.length > 0) {
            neighbors.sort((a, b) => a.dist - b.dist);
            const pick = Math.random() < 0.7 ? neighbors[0] : neighbors[Math.floor(Math.random() * neighbors.length)];
            ax.roomKey = pick.key;
            ax.x = ROOM_W / 2 + pick.fromDx * (ROOM_W * 0.36);
            ax.y = ROOM_H / 2 + pick.fromDy * (ROOM_H * 0.36);
          }
        }
      }
    }
  }
}

function updateSideScrollMovement(dt, room, pl) {
  const left = keys.has("KeyA") || keys.has("ArrowLeft") || touchInput.stickX < -0.22;
  const right = keys.has("KeyD") || keys.has("ArrowRight") || touchInput.stickX > 0.22;
  const keyUp = keys.has("KeyW") || keys.has("ArrowUp");
  const stickUp = touchInput.stickY < -0.44;
  const up = keyUp || stickUp;
  const down = keys.has("KeyS") || keys.has("ArrowDown") || touchInput.stickY > 0.48;

  const ix = (right ? 1 : 0) - (left ? 1 : 0);
  if (ix < 0) pl.dir = "left";
  else if (ix > 0) pl.dir = "right";

  pl.coyoteTimer = Math.max(0, (pl.coyoteTimer || 0) - dt);
  pl.jumpBufferTimer = Math.max(0, (pl.jumpBufferTimer || 0) - dt);
  pl.ladderIgnoreTimer = Math.max(0, (pl.ladderIgnoreTimer || 0) - dt);

  // Desktop W/Up tap also queues jump (when not climbing straight up a ladder, or when tilting sideways off a ladder!).
  // On mobile touch, the dedicated right-thumb JUMP button handles jumps cleanly so joystick UP is pure ladder climbing!
  if (keyUp && !pl.jumpWasHeld) {
    if (!pl.onLadder || ix !== 0) {
      pl.jumpBufferTimer = 0.13;
    }
  }

  // Check if overlapping any climbable silo ladder (suppressed briefly after leaping off a ladder!)
  const touchingLadder = pl.ladderIgnoreTimer <= 0
    ? (room.ladders || []).find(
        (l) => Math.abs(pl.x - (l.x + l.w / 2)) < l.w * 0.72 && pl.y + 8 >= l.yTop && pl.y - 8 <= l.yBot
      )
    : null;

  if (touchingLadder && (up || down)) {
    pl.onLadder = true;
    pl.vy = 0;
    pl.leapVx = 0;
  } else if (!touchingLadder) {
    pl.onLadder = false;
  }

  // Check flooded lower water trench (slows walking by ~45%!)
  const wz = room.waterZone;
  const inWater = !!(wz && pl.x >= wz.x && pl.x <= wz.x + wz.w && pl.y + 9 >= wz.y);
  pl.inWater = inWater;

  const prevX = pl.x;
  const prevY = pl.y;

  // Handle crisp buffered JUMP: works off ladders, on ground/coyote time, AND mid-air Spring Boots double-jump!
  if (pl.jumpBufferTimer > 0) {
    if (pl.onLadder) {
      // Clean Celeste/Mario leap straight off the ladder without re-grabbing it!
      pl.onLadder = false;
      pl.ladderIgnoreTimer = 0.26;
      pl.vy = -246;
      pl.leapVx = ix * 68;
      pl.grounded = false;
      pl.coyoteTimer = 0;
      pl.jumpsLeft = state.upgrades.spring_boots ? 1 : 0;
      pl.jumpBufferTimer = 0;
      audio.playJump(false, true);
      triggerHaptic("dash");
      spawnParticles(pl.x, pl.y + 6, ["#e8f2ff", "#ffca48", "#8ef6ff"], 8, 52);
    } else if (pl.grounded || pl.coyoteTimer > 0) {
      pl.vy = inWater ? -202 : -250;
      pl.grounded = false;
      pl.coyoteTimer = 0;
      pl.jumpsLeft = state.upgrades.spring_boots ? 1 : 0;
      pl.jumpBufferTimer = 0;
      audio.playJump(false);
      triggerHaptic("crank");
      spawnParticles(pl.x, pl.y + 8, ["#e8f2ff", "#ffca48"], 6, 44);
    } else if (pl.jumpsLeft > 0) {
      pl.vy = -246;
      pl.jumpsLeft -= 1;
      pl.jumpBufferTimer = 0;
      pl.ladderIgnoreTimer = Math.max(pl.ladderIgnoreTimer, 0.16);
      audio.playJump(true);
      triggerHaptic("dash");
      spawnParticles(pl.x, pl.y + 8, ["#6cf6ff", "#ffe866", "#ffffff"], 12, 62);
    }
  }

  const skmSilo = getSkillMods(state);
  const siloNoWaterSlow = Boolean(skmSilo.noWaterSlow || state.upgrades.grip_cleats || state.vhsMods.carpet_skates);
  const siloSpMul = Math.min(1.42, skmSilo.moveSpeedMul || 1.0);
  if (pl.dashTimer > 0) {
    pl.dashTimer -= dt;
    const dashDir = pl.dashDx !== 0 ? Math.sign(pl.dashDx) : (pl.dir === "left" ? -1 : 1);
    pl.x += dashDir * 240 * dt;
    pl.vy = 0;
    const spriteKey = pl.dir === "left" ? "playerLeft" : "playerRight";
    state.trails.push({ x: pl.x, y: pl.y, alpha: 0.8, spriteKey });
    pl.moving = true;
  } else if (pl.onLadder && touchingLadder) {
    // Climb up & down ladders smoothly (scales with SPEED skills!)
    const climbSp = 88 * siloSpMul;
    const moveY = (down ? 1 : 0) - (up ? 1 : 0);
    pl.y += moveY * climbSp * dt;
    pl.x += ix * 68 * siloSpMul * dt;
    // Gently center toward ladder rungs while climbing vertically
    if (moveY !== 0 && ix === 0) {
      const lx = touchingLadder.x + touchingLadder.w / 2;
      pl.x += (lx - pl.x) * Math.min(1, dt * 10);
      audio.playLadderStep(moveY);
    }
    pl.grounded = false;
    pl.jumpsLeft = state.upgrades.spring_boots ? 2 : 1;
    pl.moving = moveY !== 0 || ix !== 0;
  } else {
    // Run + Mario Jump + Gravity + One-Way Steel Catwalks (scales with SPEED & HYDRO GLIDE!)
    const runSp = ((inWater && !siloNoWaterSlow) ? 54 : 106) * siloSpMul;
    pl.x += (ix * runSp + (pl.leapVx || 0)) * dt;
    pl.leapVx = (pl.leapVx || 0) * Math.max(0, 1 - dt * 6.5);
    pl.moving = ix !== 0;
    if (ix !== 0 && pl.grounded) {
      audio.playMetalStep(inWater);
      if (inWater && pl.rippleCd <= 0) {
        pl.rippleCd = 0.24;
        room.ripples.push({ x: pl.x, y: pl.y + 6, r: 3, age: 0, life: 0.72 });
      }
    }

    pl.vy = Math.min(340, pl.vy + 580 * dt);
    const oldBottom = pl.y + 8;
    pl.y += pl.vy * dt;
    const newBottom = pl.y + 8;
    const wasGrounded = pl.grounded;
    const impactVy = pl.vy;
    pl.grounded = false;

    for (const plat of room.platforms || []) {
      const withinX = pl.x + 5 >= plat.x && pl.x - 5 <= plat.x + plat.w;
      if (!withinX) continue;
      // Drop through upper catwalks if holding S, never drop through solid bottom floor!
      if (!plat.solidFloor && down) continue;
      if (pl.vy >= 0 && oldBottom <= plat.y + 5 && newBottom >= plat.y) {
        pl.y = plat.y - 8;
        pl.vy = 0;
        pl.leapVx = 0;
        pl.grounded = true;
        pl.coyoteTimer = 0.12;
        pl.jumpsLeft = state.upgrades.spring_boots ? 2 : 1;
        if (!wasGrounded && impactVy > 65) {
          audio.playMetalLand(impactVy, inWater);
        }
        break;
      }
    }
    if (wasGrounded && !pl.grounded && pl.vy >= 0) {
      pl.coyoteTimer = 0.12;
    }
  }

  pl.jumpWasHeld = keyUp;
  pl.x = Math.max(8, Math.min(ROOM_W - 8, pl.x));
  pl.y = Math.max(10, Math.min(ROOM_H - 28, pl.y));
  state.tutorial.moveDist += Math.hypot(pl.x - prevX, pl.y - prevY);
  if (state.tutorial.moveDist >= 26) completeTutorialStep("move");
}

function updateDogCompanion(dt, room, pl) {
  const dog = state.dog;
  if (!dog.rescued) return;

  dog.bubbleTimer = Math.max(0, dog.bubbleTimer - dt);
  dog.growlCd = Math.max(0, dog.growlCd - dt);
  dog.barkCd = Math.max(0, (dog.barkCd || 0) - dt);
  // Active Ruffles Aura Perks (Cobalt faster cooldown, Emerald passive sanity calm!)
  const eqAura = getEquippedAura(state.meta);
  if ((eqAura.id === "cobalt" || eqAura.id === "prism") && dog.cooldown > 0) {
    dog.cooldown = Math.max(0, dog.cooldown - dt * 0.25);
  }
  if ((eqAura.id === "emerald" || eqAura.id === "prism") && Math.hypot(pl.x - dog.x, pl.y - dog.y) < 68) {
    pl.sanity = Math.min(100, pl.sanity + dt * 1.8);
  }
  if (!room.customFeat || room.customFeat.kind !== "tremors_gulch" || !room.customFeat.graboid) {
    dog.scared = false;
  }
  if (dog.carried) {
    dog.x = pl.x;
    dog.y = pl.y;
    dog.inWater = false;
    dog.moving = false;
    return;
  }
  dog.inWater = room.mode === "topdown" && isWaterAt(room, dog.x, dog.y);
  if (dog.inWater && Math.random() < dt * 4.5) {
    room.ripples.push({ x: dog.x, y: dog.y + 4, r: 2.5, age: 0, life: 0.6 });
  }

  // Bark Megaphone Auto-Protect: automatically barks to scare off crowding monsters!
  if (state.upgrades.bark_collar && dog.barkCd <= 0 && room.enemies.length > 0) {
    const closeThreat = room.enemies.find((e) => e.hp > 0 && e.blindTimer <= 0 && Math.hypot(e.x - pl.x, e.y - pl.y) < 58);
    if (closeThreat) {
      dog.barkCd = 7.0;
      triggerDogBarkScare(room, dog);
    }
  }

  if (dog.assistTimer > 0) {
    dog.assistTimer -= dt;
    if (dog.assistTimer <= 0) {
      dog.assistTimer = 0;
      dog.cooldown = 14.0; // balanced rest cooldown so dark rooms stay tense!
      dog.bubbleText = "*pant*";
      dog.bubbleTimer = 2.0;
      showSubtitle("pup returned your flashlight — resting for 14s", 2.8);
    }
  } else if (dog.cooldown > 0) {
    dog.cooldown = Math.max(0, dog.cooldown - dt);
  }

  // Passive danger sense: quietly growls if Bacteria is in an adjacent room!
  const ax = state.dungeon.apex;
  if (ax && dog.growlCd <= 0 && ax.roomKey !== `${room.gx},${room.gy}`) {
    const [agx, agy] = ax.roomKey.split(",").map(Number);
    if (Math.abs(agx - room.gx) + Math.abs(agy - room.gy) === 1) {
      dog.growlCd = 7.5;
      dog.bubbleText = "grrr... !";
      dog.bubbleTimer = 2.2;
      audio.playDogGrowl();
    }
  }

  // Target position:
  // - Assisting with flashlight: trots ~28px AHEAD of the player shining his bright beam!
  // - Following normally: trots ~20px BEHIND the player!
  let tx = pl.x;
  let ty = pl.y;
  const fx = pl.dir === "left" ? -1 : pl.dir === "right" ? 1 : 0;
  const fy = pl.dir === "up" ? -1 : pl.dir === "down" ? 1 : 0;

  if (room.mode === "sidescroll") {
    const lead = dog.assistTimer > 0 ? 28 : -20;
    const faceSign = pl.dir === "left" ? -1 : 1;
    tx = Math.max(14, Math.min(ROOM_W - 14, pl.x + faceSign * lead));
    ty = pl.y + 1;
  } else if (dog.assistTimer > 0) {
    tx = Math.max(16, Math.min(ROOM_W - 16, pl.x + fx * 30));
    ty = Math.max(16, Math.min(ROOM_H - 16, pl.y + fy * 28));
  } else {
    tx = Math.max(16, Math.min(ROOM_W - 16, pl.x - fx * 20 - (fx === 0 ? 14 : 0)));
    ty = Math.max(16, Math.min(ROOM_H - 16, pl.y - fy * 18 + 4));
  }

  const dx = tx - dog.x;
  const dy = ty - dog.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 3) {
    const sp = Math.min(145, 58 + dist * 2.4);
    dog.x += (dx / dist) * sp * dt;
    dog.y += (dy / dist) * sp * dt;
    if (Math.abs(dx) > 1.5) dog.dir = dx < 0 ? "left" : "right";
    dog.moving = true;
  } else {
    dog.moving = false;
    if (pl.dir === "left" || pl.dir === "right") dog.dir = pl.dir;
  }
}

function update(dt) {
  state.tearBoost = Math.max(0, state.tearBoost - dt * 1.45);
  state.flash = Math.max(0, state.flash - dt * 3.2);
  state.shake = Math.max(0, (state.shake || 0) - dt * 22);
  state.gameOverGrace = Math.max(0, (state.gameOverGrace || 0) - dt);
  const vcrIsRewinding = updateVcrDeck(dt, state, audio, getVcrHelpers());
  updateAtmosphere(dt, state, audio, { spawnPopup, spawnParticles, triggerHaptic });
  updateCustomLevelMechanics(dt, state, audio, { moveWithCollision, spawnPopup, spawnParticles, awardTokens, damagePlayer });
  // Audible CRT Exit TV white-noise snow static whenever inside an Exit TV room until all 3 tapes are plugged in!
  if (audio && audio.setExitTvStatic) {
    const epNow = state.currentRoom && state.currentRoom.exitPortal;
    if (state.mode === "playing" && !state.paused && epNow && !epNow.ritualActive && (epNow.insertedTapes || 0) < (state.totalTapes || 3)) {
      const rem = ((state.totalTapes || 3) - (epNow.insertedTapes || 0)) / Math.max(1, state.totalTapes || 3);
      audio.setExitTvStatic(0.45 + rem * 0.55);
    } else {
      audio.setExitTvStatic(0);
    }
  }
  updateAddictionEngine(dt, state, audio, getAddictionHelpers());
  if (state.subtitle && !state.paused) {
    state.subtitleAge = (state.subtitleAge || 0) + dt;
    // Undertale/Deltarune Typewriter Tick + Per-Character Voice Blips!
    if (state.dialogCharPos < state.dialogPlainLen) {
      const prev = Math.floor(state.dialogCharPos);
      const speed = state.subtitleSpeaker === "broadcaster" ? 46 : 56;
      state.dialogCharPos = Math.min(state.dialogPlainLen, state.dialogCharPos + dt * speed);
      const cur = Math.floor(state.dialogCharPos);
      state.dialogBlipCd = Math.max(0, (state.dialogBlipCd || 0) - dt);
      if (cur > prev && state.dialogBlipCd <= 0) {
        const plain = stripDialogMarkup(state.subtitle);
        const ch = plain[cur - 1];
        if (ch && ch !== " " && ch !== "\n") {
          audio.playVoiceBlip(state.subtitleSpeaker || "hazmat");
          state.dialogBlipCd = state.subtitleSpeaker === "broadcaster" ? 0.068 : 0.052;
        }
      }
    }
  }
  if (state.subtitleTimer > 0 && !state.paused && !state.dialogPaused) {
    state.subtitleTimer = Math.max(0, state.subtitleTimer - dt);
    // Smart Chase & Movement Auto-Clear: ONLY applies to non-sticky alerts (never cuts off sticky Easter egg reads!)
    if (!state.subtitleSticky && state.mode === "playing" && state.player && state.currentRoom) {
      const pl = state.player;
      if (pl.moving) state.subtitleMoveTime = (state.subtitleMoveTime || 0) + dt;
      else state.subtitleMoveTime = Math.max(0, (state.subtitleMoveTime || 0) - dt * 1.5);

      const movedFar = state.subtitleOrigin && Math.hypot(pl.x - state.subtitleOrigin.x, pl.y - state.subtitleOrigin.y) > 36;
      const roomKey = `${state.currentRoom.gx},${state.currentRoom.gy}`;
      const apexes = (state.dungeon && (state.dungeon.apexes || (state.dungeon.apex ? [state.dungeon.apex] : []))) || [];
      const bigBadNear = apexes.some((a) => a.roomKey === roomKey && Math.hypot(a.x - pl.x, a.y - pl.y) < 110);
      const mobNear = (state.currentRoom.enemies || []).some((e) => e.hp > 0 && Math.hypot(e.x - pl.x, e.y - pl.y) < 76);

      if ((bigBadNear || mobNear) && pl.moving && state.subtitleAge > 0.65) {
        state.subtitleTimer = Math.min(state.subtitleTimer, 0.25);
      } else if ((movedFar && state.subtitleAge > 0.85) || (state.subtitleMoveTime > 0.85 && state.subtitleAge > 1.15)) {
        dismissSubtitle();
      }
    }
  }
  // Undertale-style Opening Story Intro / Mid-Game Flashback typewriter tick!
  if (state.intro && state.intro.active) {
    const slides = state.intro.slides || INTRO_SLIDES;
    const slide = slides[state.intro.slideIdx] || slides[0];
    if (state.intro.charPos < slide.text.length) {
      const prev = Math.floor(state.intro.charPos);
      state.intro.charPos = Math.min(slide.text.length, state.intro.charPos + dt * 36);
      const cur = Math.floor(state.intro.charPos);
      state.intro.blipCd = Math.max(0, (state.intro.blipCd || 0) - dt);
      if (cur > prev && state.intro.blipCd <= 0) {
        const ch = slide.text[cur - 1];
        if (ch && ch !== " " && ch !== "\n") {
          audio.playIntroBlip();
          state.intro.blipCd = 0.055;
        }
      }
      if (introTextEl) introTextEl.textContent = slide.text.slice(0, cur);
    }
  }
  if (state.achievementToast) {
    state.achievementToast.timer -= dt;
    if (state.achievementToast.timer <= 0) state.achievementToast = null;
  }
  syncDialogUI();

  if (state.mode !== "playing" || state.paused || state.dialogPaused || state.vhsDraft || (state.skills && state.skills.open) || state.shopOpen || state.wardrobeOpen || state.mutatorOpen || state.runSummaryOpen || state.mapOpen || state.archiveOpen || (state.intro && state.intro.active)) return;
  if (state.hitstop > 0) {
    state.hitstop = Math.max(0, state.hitstop - dt);
    return;
  }
  if (vcrIsRewinding) return;
  state.elapsed += dt;

  // OVER-THE-SHOULDER 3D CRAWL-VENT UPDATE!
  if (state.crawlVent && state.crawlVent.active) {
    const ix =
      (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) -
      (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0) +
      (Math.abs(touchInput.stickX) > 0.14 ? touchInput.stickX : 0);
    const iy =
      (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0) -
      (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) +
      (Math.abs(touchInput.stickY) > 0.14 ? touchInput.stickY : 0);
    const lightHeld = keys.has("KeyF") || rightMouseHeld || touchInput.cranking;
    updateCrawlVent(
      dt,
      state.crawlVent,
      { ix: Math.max(-1, Math.min(1, ix)), iy: Math.max(-1, Math.min(1, iy)), lightHeld },
      state,
      audio,
      {
        triggerHaptic,
        onVentScrape: () => {
          if (state.player) {
            state.player.sanity = Math.max(12, state.player.sanity - 10);
            if (state.player.hp > 1 && state.crawlVent.hits >= 2) {
              damagePlayer(1, "scraped a protruding vent pipe!");
            }
          }
        },
      }
    );
    if (state.crawlVent && state.crawlVent.done) {
      const cv = state.crawlVent;
      state.crawlVent = null;
      if (cv.backedOut) {
        // Player manually crawled backward out of the vent -> step safely back into starting room!
        audio.setSiloAmbience(cv.fromRoom && cv.fromRoom.mode === "sidescroll");
        state.player.x = Math.max(24, Math.min(ROOM_W - 24, state.player.x - cv.dir.dx * 16));
        state.player.y = Math.max(24, Math.min(ROOM_H - 24, state.player.y - cv.dir.dy * 16));
      } else {
        if (cv.fromRoom && cv.doorKey) {
          cv.fromRoom._ventsCleared = cv.fromRoom._ventsCleared || {};
          cv.fromRoom._ventsCleared[cv.doorKey] = true;
        }
        if (cv.toRoom && cv.oppKey) {
          cv.toRoom._ventsCleared = cv.toRoom._ventsCleared || {};
          cv.toRoom._ventsCleared[cv.oppKey] = true;
        }
        const bonus = cv.coins + (cv.hits === 0 ? 15 : 0);
        if (bonus > 0) state.coins = (state.coins || 0) + bonus;
        completeRoomTransition(cv.fromRoom, cv.toRoom, cv.dir);
        audio.setSiloAmbience(cv.toRoom && cv.toRoom.mode === "sidescroll");
        if (cv.dropSlideDone) {
          // Safe center landing after sliding down the broken LV02 chute!
          state.player.x = ROOM_W * 0.5;
          state.player.y = ROOM_H * 0.5;
          spawnPopup(state.player.x, state.player.y - 18, "CHUTE DROP!! LANDED IN NEW ROOM!", "#ffaa48");
        } else if (cv.hits === 0) {
          audio.playRoomClearFanfare();
          spawnPopup(state.player.x, state.player.y - 16, `FLAWLESS VENT! +${bonus}¢`, "#7cf6ff");
        } else if (bonus > 0) {
          spawnPopup(state.player.x, state.player.y - 14, `VENT CLEARED! +${bonus}¢`, "#ffe266");
        }
      }
    }
    return;
  }
  if (state.feverTimer > 0) {
    state.feverTimer = Math.max(0, state.feverTimer - dt);
    if (state.player && Math.random() < 0.38) {
      const pl = state.player;
      const sk = pl.dir === "up" ? "playerUp" : pl.dir === "left" ? "playerLeft" : pl.dir === "right" ? "playerRight" : "playerDown";
      state.trails.push({ x: pl.x, y: pl.y, alpha: 0.65, spriteKey: sk });
    }
  }
  if (state.combo.timer > 0) {
    state.combo.timer = Math.max(0, state.combo.timer - dt);
    if (state.combo.timer <= 0) state.combo.count = 0;
  }
  if (state.visorEmote && state.visorEmote.timer > 0) {
    state.visorEmote.timer = Math.max(0, state.visorEmote.timer - dt);
    if (state.visorEmote.timer <= 0) state.visorEmote.mood = "";
  }
  if (state.timeEcho) {
    state.timeEcho.timer -= dt;
    if (state.timeEcho.timer <= 0) state.timeEcho = null;
  }
  state.cloakTimer = Math.max(0, (state.cloakTimer || 0) - dt);
  state.chronoSlowTimer = Math.max(0, (state.chronoSlowTimer || 0) - dt);
  state.espressoTimer = Math.max(0, (state.espressoTimer || 0) - dt);
  if (state.floorMetrics) {
    state.floorMetrics.elapsed += dt;
    state.floorMetrics.sinceTape += dt;
    if (state.combo && state.combo.count > state.floorMetrics.maxCombo) {
      state.floorMetrics.maxCombo = state.combo.count;
    }
    // INSTANT Live Wayfinder Compass (0s delay!) so first-time players ALWAYS know which door leads to the next VHS Tape or Exit TV!
    if (state.tapesCollected < state.totalTapes) {
      const hasTapeHere = state.currentRoom && (state.currentRoom.pickups || []).some((p) => !p.collected && p.type === "tape");
      state.tapeWayfinderDir = hasTapeHere ? null : computeNearestTapeDir();
      state.exitWayfinderDir = null;
    } else {
      state.tapeWayfinderDir = null;
      state.exitWayfinderDir = state.currentRoom && state.currentRoom.exitPortal ? null : computeExitWayfinderDir();
    }
  }
  if (state.currentRoom) {
    const cr = state.currentRoom;
    if (cr.steamValve) {
      cr.steamValve.cooldown = Math.max(0, cr.steamValve.cooldown - dt);
      cr.steamValve.blastTimer = Math.max(0, cr.steamValve.blastTimer - dt);
    }
    if (cr.teslaCoil) {
      cr.teslaCoil.cooldown = Math.max(0, cr.teslaCoil.cooldown - dt);
      cr.teslaCoil.arcTimer = Math.max(0, cr.teslaCoil.arcTimer - dt);
    }
    if (cr.copier && cr.copier.scanTimer > 0) cr.copier.scanTimer = Math.max(0, cr.copier.scanTimer - dt);
    if (cr.hotelBell && cr.hotelBell.ringTimer > 0) cr.hotelBell.ringTimer = Math.max(0, cr.hotelBell.ringTimer - dt);
  }
  if (state.delayedEchoes && state.delayedEchoes.length > 0) {
    for (let i = state.delayedEchoes.length - 1; i >= 0; i--) {
      const de = state.delayedEchoes[i];
      de.timer -= dt;
      if (de.timer <= 0) {
        state.delayedEchoes.splice(i, 1);
        audio.playPulse();
        firePulseAt(de.x, de.y, de.maxR, true);
      }
    }
  }
  for (let i = state.popups.length - 1; i >= 0; i--) {
    const pp = state.popups[i];
    pp.age += dt;
    pp.y -= dt * 22;
    if (pp.age >= pp.life) state.popups.splice(i, 1);
  }

  // Bespoke Floor Descent Cutscene Overlay (Player-paced — never auto-skips while reading!)
  if (state.storyCard) {
    syncDescentUI();
    return;
  }

  // Advance progressive tutorial step-complete confirmation flash
  if (state.tutorial.active && state.tutorial.completeFlash > 0) {
    state.tutorial.completeFlash -= dt;
    if (state.tutorial.completeFlash <= 0) {
      state.tutorial.completeFlash = 0;
      state.tutorial.stepIdx++;
      if (state.tutorial.stepIdx >= state.tutorial.steps.length) {
        state.tutorial.active = false;
        try { localStorage.setItem("ext3_tut_done", "1"); } catch {}
      }
    }
  }

  if (state.transition) {
    state.transition.progress += dt * 3.4;
    if (state.transition.progress >= 1) {
      state.transition = null;
      state.prevRoom = null;
    }
    return;
  }

  const room = state.currentRoom;
  const pl = state.player;
  pl.invuln = Math.max(0, pl.invuln - dt);
  pl.pulseCd = Math.max(0, pl.pulseCd - dt);
  pl.dashCd = Math.max(0, pl.dashCd - dt);
  pl.rippleCd = Math.max(0, pl.rippleCd - dt);
  pl.crankSfxCd = Math.max(0, pl.crankSfxCd - dt);
  pl.overchargeTimer = Math.max(0, pl.overchargeTimer - dt);
  pl.maxLightGrace = Math.max(0, (pl.maxLightGrace || 0) - dt);
  pl.electricSkimTimer = Math.max(0, (pl.electricSkimTimer || 0) - dt);

  // Smooth Perspective-Warp interpolation (Isometric Tilt + Dollhouse/Giant Scale!)
  state.perspective.isoBlend += (state.perspective.isoTarget - state.perspective.isoBlend) * Math.min(1, dt * 6.5);
  state.perspective.playerScale += (state.perspective.targetScale - state.perspective.playerScale) * Math.min(1, dt * 6.5);

  const levelRuleId = state.dungeon.levelConfig.rule ? state.dungeon.levelConfig.rule.id : "";

  // Level 94 (MOTION) authentic Wikidot Day / Night cycle (night halts the music!)
  if (levelRuleId === "motion") {
    const cycle = (Math.sin(state.elapsed * 0.28) + 1) * 0.5; // ~22s smooth day/night wave
    state.motionNightBlend = Math.max(0, Math.min(1, (cycle - 0.35) * 1.8));
  } else {
    state.motionNightBlend = 0;
  }

  // Progressive Dynamo Crank Flashlight (charges 30% faster on Level 03 Electrical Station!)
  const holdingCrank = keys.has("KeyF") || rightMouseHeld || touchInput.cranking;
  const skmLight = getSkillMods(state);
  pl.cranking = holdingCrank;
  if (holdingCrank) {
    const wasFull = pl.battery >= 99.5;
    const walkmanMult = state.storyFlags && state.storyFlags.walkmanBuff ? 1.35 : 1.0;
    const chargeRate = (levelRuleId === "voltage" ? 65.0 : 50.0) * walkmanMult * (skmLight.crankSpeedMul || 1.0);
    pl.battery = Math.min(100, pl.battery + dt * chargeRate);
    if (pl.battery >= (skmLight.degaussThreshold || 95)) {
      pl.maxLightGrace = 0.65; // 0.65s release grace so 1-thumb mobile players can release Light and tap Pulse for Free Degauss!
    }
    if (pl.crankSfxCd <= 0) {
      pl.crankSfxCd = wasFull ? 0.38 : 0.24;
      audio.playCrank(wasFull);
      if (!wasFull) triggerHaptic("crank");
    }
    state.tutorial.lightHeld += dt;
    if (state.tutorial.lightHeld >= 0.75) completeTutorialStep("flashlight");
  } else {
    // Punchier, shorter battery life (~3.3s from full) — extended cleanly by LIGHT Lv2 Turbo Crank!
    const dimRate = (pl.overchargeTimer > 0 ? 14.0 : 30.0) * (skmLight.batteryDrainMul || 1.0);
    pl.battery = Math.max(0, pl.battery - dt * dimRate);
  }
  pl.flashlightOn = pl.battery > 2.0;

  // Lore-Accurate Sanity System + Dynamic Big Bad Horror Chase Music Shift!
  const curKey = `${room.gx},${room.gy}`;
  const allApexes = state.dungeon.apexes || (state.dungeon.apex ? [state.dungeon.apex] : []);
  const activeBigBad = allApexes.find((a) => a.roomKey === curKey) || null;
  const apexHere = Boolean(activeBigBad) || Boolean(room.exitPortal && room.exitPortal.bossWave && !room.exitPortal.bossCleared);
  audio.setDynamicState(apexHere, levelRuleId === "motion" && state.motionNightBlend > 0.62, activeBigBad ? activeBigBad.kind : (room.exitPortal?.bossWave ? "voidwarden" : null));

  let sanityDrain = levelRuleId === "quiet" ? 0.38 : 0.72;
  if (state.upgrades.sun_thermos) sanityDrain *= 0.5; // Almond Thermos cuts sanity drain in half!
  if (levelRuleId === "sunlit" && !room.isDark) sanityDrain = -1.5; // Meadow / Courtyard calms & heals!
  if (levelRuleId === "sublime" && pl.inWater) sanityDrain = -3.4;  // Poolrooms warm water heals sanity!
  if (room.isDark && pl.battery < 25 && state.dog.assistTimer <= 0 && !state.dog.rescued) sanityDrain += 3.2;
  if (room.isDark && pl.battery < 25 && state.dog.assistTimer <= 0 && state.dog.rescued) sanityDrain += 1.4; // Glowing poodle comforts you in the dark!
  if (levelRuleId === "motion" && state.motionNightBlend > 0.62) sanityDrain += 1.6;
  if (apexHere) sanityDrain += 2.6;
  if (room.specialRoom === "bright_oaks" || room.specialRoom === "anime_shrine") sanityDrain = -0.8; // Safe sanctuary rooms!
  pl.sanity = Math.max(0, Math.min(100, pl.sanity - sanityDrain * dt));

  // Low Sanity CRT hallucination effects!
  if (pl.sanity < 38) {
    state.tearBoost = Math.max(state.tearBoost, (1 - pl.sanity / 38) * 0.42);
  }
  if (pl.sanity <= 0) {
    state.sanityTickCd -= dt;
    if (state.sanityTickCd <= 0) {
      state.sanityTickCd = 4.2;
      damagePlayer(1, "sanity depleted — drink almond water!");
    }
  }

  // STEP 5: MILESTONE MINI-BOSS CLIMAX LOCKDOWN (LV05, LV10, LV15, LV20, LV70, LV99!)
  if (room.exitPortal && room.exitPortal.bossWave && !room.exitPortal.bossCleared) {
    const ep = room.exitPortal;
    const bw = ep.bossWave;
    bw.timer -= dt;
    bw.spawnCd -= dt;
    bw.orbCd -= dt;
    state.tearBoost = Math.max(state.tearBoost, 0.28);
    // Allow Crank Flashlight [F] to overload & shatter Boss Pylons too!
    if (bw.pylons && bw.pylons.length) {
      const beamOnNow = pl.battery > 12 && (pl.crankHeld || pl.overchargeTimer > 0);
      const beamAngleNow = pl.dir === "up" ? -Math.PI / 2 : pl.dir === "down" ? Math.PI / 2 : pl.dir === "left" ? Math.PI : 0;
      for (const py of bw.pylons) {
        py.hitFlash = Math.max(0, (py.hitFlash || 0) - dt);
        if (py.hp <= 0) continue;
        if (beamOnNow) {
          const pdx = py.x - pl.x;
          const pdy = py.y - pl.y;
          const pd = Math.hypot(pdx, pdy);
          if (pd < 126) {
            let ad = Math.atan2(pdy, pdx) - beamAngleNow;
            while (ad > Math.PI) ad -= Math.PI * 2;
            while (ad < -Math.PI) ad += Math.PI * 2;
            if (Math.abs(ad) < 0.65) {
              py.lightCook = (py.lightCook || 0) + dt;
              if (py.lightCook >= 0.72) {
                py.lightCook = 0;
                py.hp = Math.max(0, py.hp - 1);
                py.hitFlash = 0.25;
                audio.playHit(true);
                spawnParticles(py.x, py.y - 6, [py.color || "#5ceeff", "#ffe848", "#ffffff"], 14, 78);
                if (py.hp <= 0) {
                  bw.timer = Math.max(0.2, bw.timer - 4.0);
                  awardTokens(2, py.x, py.y);
                  spawnPopup(py.x, py.y - 16, "⚡ BEAM OVERLOAD!", "#ffe848");
                  audio.playJackpot();
                } else {
                  spawnPopup(py.x, py.y - 14, `OVERLOAD (${py.hp}/${py.maxHp})`, py.color || "#5ceeff");
                }
              }
            }
          }
        }
      }
      const remainingPylons = bw.pylons.filter((p) => p.hp > 0).length;
      if (remainingPylons === 0) bw.timer = 0;
    }
    const alive = room.enemies.filter((e) => e.hp > 0).length;
    if (bw.spawnCd <= 0 && alive < (bw.floor >= 70 ? 5 : bw.floor >= 20 ? 4 : 3)) {
      bw.spawnCd = bw.floor >= 70 ? 2.1 : bw.floor >= 15 ? 2.4 : 2.9;
      // Pick a guaranteed open TILE.FLOOR spot >= 62px away from player (never inside pillars!)
      let sx = 36;
      let sy = 36;
      const openSpots = [];
      for (let rr = 2; rr < ROOM_ROWS - 2; rr++) {
        for (let cc = 2; cc < ROOM_COLS - 2; cc++) {
          if (room.grid && room.grid[rr] && room.grid[rr][cc] === TILE.FLOOR) {
            const wx = cc * TILE_SIZE + TILE_SIZE / 2;
            const wy = rr * TILE_SIZE + TILE_SIZE / 2;
            if (Math.hypot(wx - pl.x, wy - pl.y) >= 62) openSpots.push({ x: wx, y: wy });
          }
        }
      }
      if (openSpots.length) {
        const picked = openSpots[Math.floor(Math.random() * openSpots.length)];
        sx = picked.x;
        sy = picked.y;
      }
      const pool = bw.floor === 5 ? ["phantom", "skitter"] : bw.floor === 10 ? ["smiler", "hound"] : ["wretch", "skitter", "smiler"];
      const kind = pool[Math.floor(Math.random() * pool.length)];
      const isBossElite = bw.floor >= 70 && alive === 0;
      room.enemies.push({
        type: kind, x: sx, y: sy, vx: 0, vy: 0, hp: isBossElite ? 4 : 2, maxHp: isBossElite ? 4 : 2, awake: true,
        isElite: isBossElite, stunTimer: 0.35, blindTimer: 0, hitFlash: 0, actionCd: 1.1, dashTimer: 0, phase: Math.random() * 6,
      });
      spawnParticles(sx, sy, ["#ff3b52", "#ffe848", "#5ceeff"], 12, 62);
    }
    if (bw.orbCd <= 0) {
      bw.orbCd = bw.floor >= 70 ? 1.55 : bw.floor >= 15 ? 1.9 : 2.4;
      const count = bw.floor >= 70 ? 8 : bw.floor >= 15 ? 6 : 4;
      const baseA = state.elapsed * (bw.floor >= 70 ? 1.35 : 0.9);
      for (let i = 0; i < count; i++) {
        const a = baseA + (i / count) * Math.PI * 2;
        room.projectiles.push({ x: ep.x, y: ep.y + 4, vx: Math.cos(a) * (bw.floor >= 70 ? 78 : 68), vy: Math.sin(a) * (bw.floor >= 70 ? 78 : 68), life: 2.8 });
      }
    }
    if (bw.timer <= 0) {
      ep.bossCleared = true;
      recordArchive("secrets", `boss_${String(bw.floor).padStart(2, "0")}`);
      // Vaporize all ambush enemies in a massive celebratory blast!
      for (const e of room.enemies) {
        if (e.hp > 0) {
          e.hp = 0;
          spawnParticles(e.x, e.y, ["#ffe848", "#5ceeff", "#ff5ce8", "#ffffff"], 18, 92);
        }
      }
      room.projectiles = [];
      pl.hp = Math.min(pl.maxHp, pl.hp + 1);
      pl.sanity = Math.min(100, pl.sanity + 35);
      const bossTickets = bw.rewardTickets || 25;
      const bossCoins = bw.floor >= 70 ? 20 : bw.floor >= 20 ? 12 : 8;
      awardTokens(bossCoins, ep.x - 10, ep.y);
      awardTickets(bossTickets, ep.x + 10, ep.y);
      addScore(bw.floor >= 70 ? 6000 : 2500, ep.x, ep.y);
      spawnConfettiBurst(52);
      audio.playJackpot();
      audio.playTVWarp();
      triggerHaptic("rescue");
      state.flash = 0.85;
      state.shake = 6.0;
      spawnPopup(ep.x, ep.y - 20, "BOSS CONQUERED!! ★", "#ffe848");
      ep.ritualActive = true;
      ep.ritualTimer = 1.85;
      showSubtitle(`* ★ ${bw.title} CONQUERED!\n  +${bossTickets} Arcade Tickets, +${bossCoins} Brass Tokens & +1 Heart! Warping deeper into Channel EXT3...`, 5.4, false);
      if (bw.floor === 10) startFlashbackTape("lv10");
      else if (bw.floor === 20) startFlashbackTape("lv20");
    }
  }

  // Exit CRT TV 3-VHS Ritual Warp Animation (glows bright cyan-gold onto the character!)
  if (room.exitPortal && room.exitPortal.ritualActive) {
    const ep = room.exitPortal;
    ep.ritualTimer -= dt;
    ep.glowPower = 1.0 + (1 - Math.max(0, ep.ritualTimer) / 1.75) * 0.8;
    state.tearBoost = Math.max(state.tearBoost, 0.48);
    pl.moving = false;
    pl.dir = "up";
    if (Math.random() < 0.45) {
      spawnParticles(ep.x + (Math.random() - 0.5) * 26, ep.y, ["#7cf6ff", "#ffe87a", "#ffffff"], 2, 48);
    }
    if (ep.ritualTimer <= 0) {
      const doneLvl = state.dungeon.floorNum;
      const descent = getFloorDescent(doneLvl, state.storyFlags);
      logStoryEntry(`${descent.heading}: ${stripDialogMarkup(descent.text)}`, descent.speaker || "tape");
      const fm = state.floorMetrics || {};
      const gradeInfo = computeFloorGrade({
        elapsedSec: fm.elapsed || 60,
        damageTaken: fm.damage || 0,
        maxCombo: fm.maxCombo || 0,
        cratesBroken: fm.crates || 0,
        secretsFound: fm.secrets || 0,
      });
      awardTickets(gradeInfo.bonusTickets);
      addScore(gradeInfo.bonusScore);
      if (descent.anim === "milo_tragedy") {
        audio.playSignalHijack();
        state.shake = Math.max(state.shake, 7.0);
      } else {
        spawnConfettiBurst(42);
      }
      state.storyCard = {
        heading: descent.heading,
        text: descent.text,
        descent,
        gradeInfo,
        timer: 999,
        maxTimer: 999,
        nextLevel: doneLvl + 1,
      };
      state.tearBoost = 0.9;
      syncDescentUI();
    }
    return;
  }

  // Player Movement (branches cleanly between 2D Side-Scroller Silo & Top-Down Overhead!)
  if (room.mode === "sidescroll") {
    updateSideScrollMovement(dt, room, pl);
  } else {
    let ix = 0;
    let iy = 0;
    if (keys.has("KeyW") || keys.has("ArrowUp")) iy -= 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) iy += 1;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) ix -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) ix += 1;
    if (ix === 0 && iy === 0 && (Math.abs(touchInput.stickX) > 0.14 || Math.abs(touchInput.stickY) > 0.14)) {
      ix = touchInput.stickX;
      iy = touchInput.stickY;
    }

    const inWaterNow = isWaterAt(room, pl.x, pl.y);
    pl.inWater = inWaterNow;

    if (pl.dashTimer > 0) {
      pl.dashTimer -= dt;
      // Phase Dash sails right over pitfalls, bursts through water, & smashes supply crates!
      moveWithCollision(room, pl, pl.dashDx * 255 * dt, pl.dashDy * 255 * dt, 6.5, true);
      if (room.supplyCrates) {
        for (const cr of room.supplyCrates) {
          if (!cr.broken && Math.hypot(cr.x - pl.x, cr.y - pl.y) < 18) {
            smashSupplyCrate(room, cr);
          }
        }
      }
      const spriteKey =
        pl.dir === "up" ? "playerUp" :
        pl.dir === "left" ? "playerLeft" :
        pl.dir === "right" ? "playerRight" : "playerDown";
      state.trails.push({ x: pl.x, y: pl.y, alpha: 0.8, spriteKey });
      pl.moving = true;
    } else if (ix !== 0 || iy !== 0) {
      const len = Math.hypot(ix, iy);
      ix /= len;
      iy /= len;
      if (Math.abs(ix) > Math.abs(iy)) pl.dir = ix < 0 ? "left" : "right";
      else pl.dir = iy < 0 ? "up" : "down";

      // Water slows walking by ~45% (unless Cavern Cleats or Carpet Skates equipped!); Neon Overdrive +12%; Poodle Treat Zoomies +22%; >> FF Momentum up to +34%!
      const neonBoost = levelRuleId === "neon" ? 1.12 : 1.0;
      const zoomiesBoost = state.dog.rescued && state.dog.assistTimer > 0 ? 1.22 : 1.0;
      if (state.vhsMods.fast_forward) {
        state.momentum = Math.min(1, state.momentum + dt * 0.55);
      } else {
        state.momentum = 0;
      }
      const ffBoost = 1.0 + state.momentum * 0.34;
      const feverBoost = state.feverTimer > 0 ? 1.28 : 1.0;
      const espressoBoost = state.espressoTimer > 0 ? 1.20 : 1.0;
      const chromaBoost = state.dungeon && state.dungeon.anomaly && state.dungeon.anomaly.id === "neon_overdrive" ? 1.14 : 1.0;
      const skmMove = getSkillMods(state);
      const waterSpeed = (state.upgrades.grip_cleats || state.vhsMods.carpet_skates || skmMove.noWaterSlow) ? 94 : (room.safeWater ? 66 : 52);
      const customSlow = (room && room.customFeat && typeof pl.customSlowMult === "number") ? pl.customSlowMult : 1.0;
      const speed = Math.min(182, (inWaterNow ? waterSpeed : 94) * (skmMove.moveSpeedMul || 1.0) * neonBoost * zoomiesBoost * ffBoost * feverBoost * espressoBoost * chromaBoost * customSlow);
      const prevX = pl.x;
      const prevY = pl.y;
      moveWithCollision(room, pl, ix * speed * dt, iy * speed * dt, 6.5, true);
      state.tutorial.moveDist += Math.hypot(pl.x - prevX, pl.y - prevY);
      if (state.tutorial.moveDist >= 26) completeTutorialStep("move");
      pl.moving = true;
      if (state.vhsMods.fast_forward && state.momentum > 0.55 && Math.random() < 0.25) {
        const sk = pl.dir === "up" ? "playerUp" : pl.dir === "left" ? "playerLeft" : pl.dir === "right" ? "playerRight" : "playerDown";
        state.trails.push({ x: pl.x, y: pl.y, alpha: 0.45, spriteKey: sk });
      }
      if (Math.random() < 0.16) {
        spawnParticles(pl.x, pl.y + 6, inWaterNow ? ["#7cf6ff", "#ffffff"] : ["#e6dcba", "#b5a67c"], 1, 14);
      }
      const stepPitch = state.perspective.playerScale < 0.8 ? 1.45 : state.perspective.playerScale > 1.15 ? 0.72 : 1.0;
      audio.playStep(inWaterNow, stepPitch);

      if (inWaterNow && pl.rippleCd <= 0) {
        pl.rippleCd = 0.24;
        room.ripples.push({ x: pl.x, y: pl.y + 4, r: 3, age: 0, life: 0.75 });
      }
    } else {
      pl.moving = false;
      state.momentum = Math.max(0, state.momentum - dt * 1.4);
    }

    pl.x = Math.max(8, Math.min(ROOM_W - 8, pl.x));
    pl.y = Math.max(8, Math.min(ROOM_H - 8, pl.y));

    // Pitfalls & Cracked Collapsing Tiles check
    const pc = Math.floor(pl.x / TILE_SIZE);
    const pr = Math.floor(pl.y / TILE_SIZE);
    if (pr >= 0 && pr < ROOM_ROWS && pc >= 0 && pc < ROOM_COLS) {
      const curTile = room.grid[pr][pc];
      const isElectric = Boolean(state.dungeon.levelConfig.electricWater && !room.safeWater);
      if (curTile === TILE.WATER && isElectric && pl.dashTimer <= 0) {
        // QoL: SPEED LV3 HYDRO GLIDE grants a brief 0.38s insulated skim grace on LV07 electric water corners!
        const hasHydro = Boolean(getSkillMods(state).noWaterSlow);
        if (hasHydro && (pl.electricSkimCooldown || 0) <= 0 && (pl.electricSkimTimer || 0) <= 0) {
          pl.electricSkimTimer = 0.38;
          pl.electricSkimCooldown = 1.6;
          spawnParticles(pl.x, pl.y, ["#7cf6ff", "#ffffff"], 8, 52);
          spawnPopup(pl.x, pl.y - 14, "HYDRO SKIM!", "#7cf6ff");
        } else if (!hasHydro || (pl.electricSkimTimer || 0) <= 0) {
          // Level 07 Thalassophobia: Electrified ocean water zaps you & snaps you cleanly back to safe tile center!
          audio.playElectricZap();
          spawnParticles(pl.x, pl.y, ["#5cf6ff", "#ffe842", "#ffffff"], 20, 86);
          pl.x = pl.safeX;
          pl.y = pl.safeY;
          damagePlayer(1, "* BZZT! Electrified ocean water! Stick to the platforms or Dash across!");
        }
      } else if (curTile === TILE.FLOOR || (curTile === TILE.WATER && !isElectric)) {
        // Save safe respawn at tile center (prevents 60fps 1px pit-edge bounce loops!)
        pl.safeX = pc * TILE_SIZE + TILE_SIZE / 2;
        pl.safeY = pr * TILE_SIZE + TILE_SIZE / 2;
        if (pl.electricSkimCooldown > 0) pl.electricSkimCooldown = Math.max(0, pl.electricSkimCooldown - dt);
      } else if (curTile === TILE.CRACKED && pl.dashTimer <= 0) {
        const ck = `${pr},${pc}`;
        if (!room.cracks.has(ck)) {
          room.cracks.set(ck, state.upgrades.grip_cleats ? 0.96 : 0.52);
          audio.playCrack();
          spawnParticles(pc * TILE_SIZE + 12, pr * TILE_SIZE + 12, ["#d8c6a8", "#685848"], 6, 40);
        }
      } else if (curTile === TILE.PITFALL && pl.dashTimer <= 0) {
        audio.playPitfall();
        pl.x = pl.safeX;
        pl.y = pl.safeY;
        const dashMsg = touchInput.active ? "Fell into a pitfall — tap DASH across!" : "Fell into a pitfall — phase dash [SHIFT] across!";
        damagePlayer(1, dashMsg);
      }
    }
  }

  // BRIGHT OAKS BOULEVARD LIVE ANIMATION (Jiggling Dodge Bikes + Interactive Neighbor Stunts + 7 Bible Kids + Crying Goat Herding!)
  if (room.brightOaks) {
    const bo = room.brightOaks;
    if (bo.hwySign && bo.hwySign.headlightTimer > 0) {
      bo.hwySign.headlightTimer = Math.max(0, bo.hwySign.headlightTimer - dt);
    }
    // Update interactive Bright Oaks neighbor timers & stunts!
    if (bo.neighbors) {
      const { fatGuy: fg, fireBoy: fb, streakGuy: sg, blondGuy: bg } = bo.neighbors;
      if (fg) {
        fg.bubbleTimer = Math.max(0, (fg.bubbleTimer || 0) - dt);
        if (fg.lanternTimer > 0) {
          fg.lanternTimer = Math.max(0, fg.lanternTimer - dt);
          if (Math.random() < 0.35) spawnParticles(fg.x, fg.y - 24, ["#2eff7a", "#b8ffd2", "#ffffff"], 1, 26);
        }
      }
      if (fb) {
        fb.bubbleTimer = Math.max(0, (fb.bubbleTimer || 0) - dt);
        fb.duelTimer = Math.max(0, (fb.duelTimer || 0) - dt);
        fb.slamImpact = Math.max(0, (fb.slamImpact || 0) - dt * 1.4);
        fb.bearBubbleTimer = Math.max(0, (fb.bearBubbleTimer || 0) - dt);
        if (fb.bearFartTimer > 0) {
          fb.bearFartTimer = Math.max(0, fb.bearFartTimer - dt);
          if (fb.bearFartTimer > 0.5 && Math.random() < 0.25) {
            spawnParticles(fb.bearX + 8, fb.bearY - 2, ["#8cff58", "#c8ff68"], 1, 20);
          }
        }
      }
      if (sg) {
        sg.bubbleTimer = Math.max(0, (sg.bubbleTimer || 0) - dt);
        sg.dogBubbleTimer = Math.max(0, (sg.dogBubbleTimer || 0) - dt);
        if (sg.insideTimer > 0) {
          sg.insideTimer = Math.max(0, sg.insideTimer - dt);
          if (sg.insideTimer <= 0) {
            sg.hasCereal = true;
            sg.bubble = "MMM, CEREAL!";
            sg.bubbleTimer = 3.4;
            audio.playDoorStep();
            setTimeout(() => audio.playNeighborVoice("glitch", "Mmm, cereal!"), 180);
            spawnParticles(sg.x, sg.y - 6, ["#ffffff", "#ffe866", "#7cf6ff"], 10, 40);
            showSubtitle("* White-Streak Guy walks back out with a fresh bowl of cereal!", 4.2, false);
          }
        }
        if (sg.guitarTimer > 0) {
          sg.guitarTimer = Math.max(0, sg.guitarTimer - dt);
          sg.noteCd = Math.max(0, (sg.noteCd || 0) - dt);
          if (sg.noteCd <= 0) {
            sg.noteCd = 0.36;
            sg.notes = sg.notes || [];
            sg.notes.push({
              x: 46 + (Math.random() - 0.5) * 20,
              y: 138,
              vy: -18 - Math.random() * 10,
              vx: (Math.random() - 0.5) * 14,
              sym: Math.random() < 0.5 ? "♪" : "♫",
              col: ["#ffe848", "#5ceeff", "#ff74c4", "#74ff9e"][Math.floor(Math.random() * 4)],
              age: 0,
              life: 1.3,
            });
          }
        }
        if (sg.notes && sg.notes.length > 0) {
          for (let i = sg.notes.length - 1; i >= 0; i--) {
            const n = sg.notes[i];
            n.age += dt;
            n.x += n.vx * dt;
            n.y += n.vy * dt;
            if (n.age >= n.life) sg.notes.splice(i, 1);
          }
        }
      }
      if (bg) {
        bg.bubbleTimer = Math.max(0, (bg.bubbleTimer || 0) - dt);
        if (bg.phase === "peeing") {
          bg.timer -= dt;
          bg.streamCd = Math.max(0, (bg.streamCd || 0) - dt);
          // Hilariously track toward the player's direction while peeing!
          bg.peeTargetX = (bg.peeTargetX ?? pl.x) + (pl.x - (bg.peeTargetX ?? pl.x)) * Math.min(1, dt * 4.5);
          bg.peeTargetY = (bg.peeTargetY ?? pl.y) + (pl.y - (bg.peeTargetY ?? pl.y)) * Math.min(1, dt * 4.5);
          if (bg.streamCd <= 0) {
            bg.streamCd = 0.42;
            audio.playPeeStream();
            const pdx = bg.peeTargetX - bg.x;
            const pdy = bg.peeTargetY - bg.y;
            const pd = Math.hypot(pdx, pdy) || 1;
            const reach = Math.min(22, Math.max(12, pd * 0.45));
            spawnParticles(bg.x + (pdx / pd) * reach, bg.y + 4 + (pdy / pd) * reach * 0.55, ["#ffe858", "#d8c434"], 2, 16);
          }
          if (bg.timer <= 0) {
            bg.phase = "reveal";
            bg.timer = 2.1;
            bg.startled = true;
            bg.bubble = "I'M BUBBA.";
            bg.bubbleTimer = 2.1;
            // Startled hop BACKWARD away from player, staying high/clear in the open lawn so everything is visible!
            const adx = bg.x - pl.x;
            const ady = bg.y - pl.y;
            const ad = Math.hypot(adx, ady) || 1;
            bg.hopTargetX = Math.max(152, Math.min(238, bg.x + (adx / ad) * 20));
            bg.hopTargetY = Math.max(92, Math.min(132, bg.y + (ady / ad) * 12));
            audio.playExclamation();
            setTimeout(() => audio.playNeighborVoice("twangy", "I'm Bubba."), 220);
            triggerHaptic("pulse");
            showSubtitle("* Bubba freezes, hops backward looking startled (!), and blurts out: \"I'm Bubba.\"", 4.2, false);
          }
        } else if (bg.phase === "reveal") {
          bg.timer -= dt;
          if (typeof bg.hopTargetX === "number") {
            bg.x += (bg.hopTargetX - bg.x) * Math.min(1, dt * 10);
            bg.y += (bg.hopTargetY - bg.y) * Math.min(1, dt * 10);
          }
          if (bg.timer <= 0) {
            bg.phase = "crying";
            bg.timer = 2.0;
            bg.startled = false;
            bg.wetPants = true;
            bg.bubble = "WAAAH!!";
            bg.bubbleTimer = 2.8;
            audio.playKidCry();
            spawnParticles(bg.x, bg.y + 4, ["#5ceeff", "#ffe858", "#483a14"], 10, 34);
            showSubtitle("* Bubba bursts into tears, visibly wets his pants in the grass, and bolts back inside!", 4.6, false);
          }
        } else if (bg.phase === "crying") {
          bg.timer -= dt;
          if (bg.timer <= 0) {
            bg.phase = "running_in";
            bg.timer = 1.4;
          }
        } else if (bg.phase === "running_in") {
          bg.timer -= dt;
          const doorX = 214;
          const doorY = 174;
          const rdx = doorX - bg.x;
          const rdy = doorY - bg.y;
          const rd = Math.hypot(rdx, rdy) || 1;
          bg.x += (rdx / rd) * 92 * dt;
          bg.y += (rdy / rd) * 92 * dt;
          if (rd < 7 || bg.timer <= 0) {
            bg.phase = "inside";
            bg.timer = 10.0;
            bg.bubble = "";
            bg.bubbleTimer = 0;
            audio.playDoorStep();
          }
        } else if (bg.phase === "inside") {
          bg.timer -= dt;
          if (bg.timer <= 0) {
            bg.phase = "idle";
            bg.x = bg.homeX || 204;
            bg.y = bg.homeY || 152;
            bg.wetPants = false;
            bg.startled = false;
            bg.bubble = "";
            bg.bubbleTimer = 0;
            audio.playDoorStep();
          }
        }
      }
    }
    for (let bi = 0; bi < bo.bikes.length; bi++) {
      const b = bo.bikes[bi];
      b.angle += b.speed * dt;
      b.ox = b.ox || 0;
      b.oy = b.oy || 0;
      b.vx = b.vx || 0;
      b.vy = b.vy || 0;
      b.jiggle = Math.max(0, (b.jiggle || 0) - dt);
      b.bellCd = Math.max(0, (b.bellCd || 0) - dt);

      const bx = bo.cx + Math.cos(b.angle) * b.rx + b.ox;
      const by = bo.cy + Math.sin(b.angle) * b.ry + b.oy;
      const bdx = bx - pl.x;
      const bdy = by - pl.y;
      const bd = Math.hypot(bdx, bdy);
      if (bd < 18) {
        const nx = bdx / (bd || 1);
        const ny = bdy / (bd || 1);
        b.vx = nx * 135;
        b.vy = ny * 135;
        b.jiggle = 0.62;
        if (b.bellCd <= 0) {
          b.bellCd = 0.45;
          audio.playBikeBell(bi);
          spawnParticles(bx, by - 4, ["#ffe866", "#ffffff", b.color], 5, 42);
        }
      }
      b.ox += b.vx * dt;
      b.oy += b.vy * dt;
      const damp = Math.pow(0.88, dt * 60);
      b.vx *= damp;
      b.vy *= damp;
      b.ox *= Math.max(0, 1 - dt * 1.35);
      b.oy *= Math.max(0, 1 - dt * 1.35);
      // Keep bikes neatly inside the room while dodging
      b.ox = Math.max(-44, Math.min(44, b.ox));
      b.oy = Math.max(-36, Math.min(36, b.oy));
    }
    if (bo.phase === "kids") {
      bo.timer -= dt;
      bo.chatterCd = Math.max(0, (bo.chatterCd || 0) - dt);
      if (bo.chatterCd <= 0) {
        bo.chatterCd = 0.42 + Math.random() * 0.45;
        audio.playKidChatter(false);
      }

      // Bee-swarm movement: kids spread out, buzz in orbits around you, swoop in to bump you, and peel back out!
      for (let i = 0; i < bo.kids.length; i++) {
        const k = bo.kids[i];
        k.orbitAngle = (k.orbitAngle || 0) + k.orbitDir * (2.6 + (i % 3) * 0.45) * dt;
        k.peelTimer = Math.max(0, (k.peelTimer || 0) - dt);

        // Swoop in close to bump, then peel back out into a wide buzzing ring so all 7 stay clearly spread out!
        const swooping = k.peelTimer <= 0 && Math.sin(state.elapsed * 2.5 + k.swoopPhase) > 0.32;
        const targetDist = swooping ? 10 : 32 + (i % 3) * 11;
        const tx = pl.x + Math.cos(k.orbitAngle) * targetDist;
        const ty = pl.y + Math.sin(k.orbitAngle) * targetDist;

        let ax = (tx - k.x) * 4.2;
        let ay = (ty - k.y) * 4.2;

        // Strong kid-to-kid separation so they NEVER bunch into one blob!
        for (let j = 0; j < bo.kids.length; j++) {
          if (i === j) continue;
          const o = bo.kids[j];
          const sdx = k.x - o.x;
          const sdy = k.y - o.y;
          const sd = Math.hypot(sdx, sdy) || 0.1;
          if (sd < 28) {
            const push = ((28 - sd) / 28) * 320;
            ax += (sdx / sd) * push;
            ay += (sdy / sd) * push;
          }
        }

        k.vx = (k.vx || 0) * 0.84 + ax * dt;
        k.vy = (k.vy || 0) * 0.84 + ay * dt;
        const vMag = Math.hypot(k.vx, k.vy);
        if (vMag > 118) { k.vx = (k.vx / vMag) * 118; k.vy = (k.vy / vMag) * 118; }
        k.x = Math.max(18, Math.min(ROOM_W - 18, k.x + k.vx * dt));
        k.y = Math.max(20, Math.min(ROOM_H - 18, k.y + k.vy * dt));

        // Playfully bump & jostle the player around (zero damage + funny kid bump chirp!)
        const dx = pl.x - k.x;
        const dy = pl.y - k.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 15) {
          const nx = dx / d;
          const ny = dy / d;
          pl.x = Math.max(16, Math.min(ROOM_W - 16, pl.x + nx * 135 * dt));
          pl.y = Math.max(16, Math.min(ROOM_H - 16, pl.y + ny * 135 * dt));
          k.vx = -nx * 96;
          k.vy = -ny * 96;
          k.peelTimer = 0.85; // peel back out into the swarm after bumping!
          if (bo.chatterCd < 0.25) {
            bo.chatterCd = 0.35;
            audio.playKidChatter(true);
          }
        }
      }
      if (bo.timer <= 0) {
        // STAGE 1: Goats burst onto the cul-de-sac -> kids start crying & try to escape while goats herd them into a tight bunch!
        bo.phase = "herding";
        bo.timer = 3.6;
        bo.herdCx = bo.cx;
        bo.herdCy = bo.cy;
        bo.cryCd = 0.15;
        bo.goats = [];
        for (let i = 0; i < 5; i++) {
          const ang = (i / 5) * Math.PI * 2;
          bo.goats.push({
            x: bo.cx + Math.cos(ang) * 132,
            y: bo.cy + Math.sin(ang) * 96,
            ang,
            color: i % 2 === 0 ? "#f4efe6" : "#b89674",
          });
        }
        const cryLines = ["WAAAH!!", "NOOO!!", "MOMMY!!", "GET AWAY!!", "MY BIBLE!!", "WAAAH!!", "HELP!!"];
        for (let i = 0; i < bo.kids.length; i++) {
          bo.kids[i].crying = true;
          bo.kids[i].bubble = cryLines[i % cryLines.length];
        }
        audio.playGoatBleat();
        audio.playKidCry();
        state.shake = Math.max(state.shake, 3.0);
        showSubtitle("* BAAAAH!! A herd of goats just stormed Bright Oaks Blvd! The kids start crying and trying to run, but the goats are herding them together!", 6.2, false);
      }
    } else if (bo.phase === "herding") {
      bo.timer -= dt;
      bo.cryCd = Math.max(0, (bo.cryCd || 0) - dt);
      if (bo.cryCd <= 0) {
        bo.cryCd = 0.55 + Math.random() * 0.35;
        audio.playKidCry();
        if (Math.random() < 0.45) audio.playGoatBleat();
      }
      // Goats close in from a wide ring to a tight herding circle, bunching all 7 crying kids together!
      const prog = Math.max(0, Math.min(1, 1 - bo.timer / 3.6));
      const ringRx = 115 * (1 - prog) + 20 * prog;
      const ringRy = 82 * (1 - prog) + 15 * prog;
      for (let i = 0; i < bo.goats.length; i++) {
        const g = bo.goats[i];
        g.ang = (g.ang || 0) + (2.3 + prog * 1.4) * dt;
        const tx = bo.herdCx + Math.cos(g.ang) * ringRx;
        const ty = bo.herdCy + Math.sin(g.ang) * ringRy;
        g.x += (tx - g.x) * Math.min(1, dt * 4.5);
        g.y += (ty - g.y) * Math.min(1, dt * 4.5);
      }
      // Crying kids frantically try to escape away from the closest goat — getting pushed inward into a tight trembling bunch!
      for (let i = 0; i < bo.kids.length; i++) {
        const k = bo.kids[i];
        k.crying = true;
        let nearG = bo.goats[0];
        let minD = 999;
        for (const g of bo.goats) {
          const d = Math.hypot(k.x - g.x, k.y - g.y);
          if (d < minD) { minD = d; nearG = g; }
        }
        // Flee away from nearest goat + panicked zigzag, while herding pressure pulls the group into one tight bunch!
        const escX = nearG ? (k.x - nearG.x) / (minD || 1) : 0;
        const escY = nearG ? (k.y - nearG.y) / (minD || 1) : 0;
        const bunchPull = 1.6 + prog * 5.8;
        const bx = (bo.herdCx + Math.cos(i * 1.7 + state.elapsed * 5) * (12 * (1 - prog * 0.7)) - k.x) * bunchPull;
        const by = (bo.herdCy + Math.sin(i * 1.7 + state.elapsed * 5) * (9 * (1 - prog * 0.7)) - k.y) * bunchPull;
        const fleeWeight = (1 - prog * 0.82) * 82;
        k.vx = (k.vx || 0) * 0.8 + (escX * fleeWeight + bx) * dt * 2.5;
        k.vy = (k.vy || 0) * 0.8 + (escY * fleeWeight + by) * dt * 2.5;
        k.x = Math.max(24, Math.min(ROOM_W - 24, k.x + k.vx * dt));
        k.y = Math.max(24, Math.min(ROOM_H - 24, k.y + k.vy * dt));
      }
      if (bo.timer <= 0) {
        // STAGE 2: All 7 crying kids are bunched together -> goats scoop up the whole bundle & carry them off-screen!
        bo.phase = "goats";
        bo.timer = 3.8;
        audio.playGoatBleat();
        audio.playKidCry();
        pl.sanity = Math.min(100, pl.sanity + 25);
        awardTickets(8, bo.herdCx, bo.herdCy);
        unlockAchievement("bright_oaks_fan");
        showSubtitle("* The goats bunched all seven crying kids together and carried the whole bundle off Bright Oaks Blvd! (+25 Sanity & +8 ★)", 6.8, true);
      }
    } else if (bo.phase === "goats") {
      bo.timer -= dt;
      bo.cryCd = Math.max(0, (bo.cryCd || 0) - dt);
      if (bo.cryCd <= 0) {
        bo.cryCd = 0.65;
        audio.playKidCry();
      }
      // Goats march off in a tight pack carrying the bunched crying kids together!
      bo.herdCx = (bo.herdCx || bo.cx) + 92 * dt;
      for (let i = 0; i < bo.goats.length; i++) {
        const g = bo.goats[i];
        const gxT = bo.herdCx + ((i % 3) - 1) * 14;
        const gyT = bo.herdCy + (Math.floor(i / 3) - 0.5) * 16 + Math.sin(state.elapsed * 14 + i) * 4;
        g.x += (gxT - g.x) * Math.min(1, dt * 8);
        g.y += (gyT - g.y) * Math.min(1, dt * 8);
      }
      for (let i = 0; i < bo.kids.length; i++) {
        const k = bo.kids[i];
        k.carried = true;
        k.crying = true;
        const g = bo.goats[i % bo.goats.length];
        k.x = g.x + ((i % 2) === 0 ? -3 : 3);
        k.y = g.y - 7;
        k.bubble = i % 2 === 0 ? "WAAAH!!" : "PUT ME DOWN!!";
      }
      if (bo.timer <= 0) {
        bo.phase = "done";
        bo.kids = [];
        bo.goats = [];
      }
    }
  }

  // Update Rescued Miniature Poodle Companion AI!
  updateDogCompanion(dt, room, pl);

  // Advance collapsing cracked floor timers
  for (const [ck, remaining] of room.cracks.entries()) {
    const next = remaining - dt;
    if (next <= 0) {
      const [cr, cc] = ck.split(",").map(Number);
      room.grid[cr][cc] = TILE.PITFALL;
      room.cracks.delete(ck);
      spawnParticles(cc * TILE_SIZE + 12, cr * TILE_SIZE + 12, ["#1c1226", "#ff4268", "#d8c6a8"], 12, 62);
    } else {
      room.cracks.set(ck, next);
    }
  }

  // Update Shifting & Bowling Physics Furniture! (Ricochets off walls & bowls straight into monsters for STRIKES!)
  for (const f of room.furniture) {
    if (f.stunTimer > 0) {
      f.stunTimer -= dt;
    }
    const fSp = Math.hypot(f.vx || 0, f.vy || 0);
    if (fSp > 12) {
      const nx = f.x + f.vx * dt;
      const ny = f.y + f.vy * dt;
      let bounced = false;
      if (nx < 20 || nx > ROOM_W - 20 || isSolidTile(room, nx, f.y)) {
        f.vx = -f.vx * 0.78;
        bounced = true;
      } else {
        f.x = nx;
      }
      if (ny < 20 || ny > ROOM_H - 20 || isSolidTile(room, f.x, ny)) {
        f.vy = -f.vy * 0.78;
        bounced = true;
      } else {
        f.y = ny;
      }
      if (bounced) {
        audio.playFurnitureScrape();
        spawnParticles(f.x, f.y, ["#ffe866", "#5ceeff"], 6, 48);
      }
      const drag = state.vhsMods.static_pinball ? 0.96 : 0.91;
      f.vx *= Math.pow(drag, dt * 60);
      f.vy *= Math.pow(drag, dt * 60);
      f.spin = (f.spin || 0) * Math.pow(0.94, dt * 60);

      // FURNITURE BOWLING STRIKE INTO MONSTERS!
      if (fSp > 46) {
        for (const e of room.enemies) {
          if (e.hp <= 0) continue;
          if (Math.hypot(e.x - f.x, e.y - f.y) < 20) {
            e.hp -= state.vhsMods.static_pinball ? 3 : 2;
            e.hitFlash = 0.22;
            e.stunTimer = 0.9;
            e.vx = f.vx * 1.15;
            e.vy = f.vy * 1.15;
            f.vx = -f.vx * 0.55;
            f.vy = -f.vy * 0.55;
            state.hitstop = 0.048;
            state.shake = Math.max(state.shake, 5.2);
            audio.playBowlingStrike();
            triggerHaptic("vhs");
            spawnParticles(e.x, e.y - 6, ["#ffe848", "#ff5ce8", "#5ceeff", "#ffffff"], 26, 98);
            spawnPopup(e.x, e.y - 12, "STRIKE!!", "#ffe848");
            state.runStats.strikes = (state.runStats.strikes || 0) + 1;
            state.meta.totalStrikes = (state.meta.totalStrikes || 0) + 1;
            saveMeta(state.meta);
            unlockAchievement("first_strike");
            advanceDare("bowling", 1);
            addCombo(2, e.x, e.y);
            awardTokens(2, e.x + 8, e.y - 4);
            awardTickets(3);
            if (e.hp <= 0) {
              advanceDare("zap_3", 1);
              room.pickups.push({ type: "token", x: e.x, y: e.y, collected: false });
              if (e.isElite) handleEliteDefeat(e);
            }
            break;
          }
        }
        // Bowling Chair Strike into Golden Static Imp!
        if (room.staticImp && !room.staticImp.defeated && !room.staticImp.escaped) {
          const imp = room.staticImp;
          if (Math.hypot(imp.x - f.x, imp.y - f.y) < 22) {
            damageStaticImp(room, imp, 2, f.vx / (fSp || 1), f.vy / (fSp || 1));
            f.vx = -f.vx * 0.5;
            f.vy = -f.vy * 0.5;
            advanceDare("bowling", 1);
          }
        }
      }
    } else {
      f.vx = 0;
      f.vy = 0;
      f.bowling = false;
      if (f.moving) {
        const dx = f.targetX - f.x;
        const dy = f.targetY - f.y;
        const d = Math.hypot(dx, dy);
        const step = 72 * dt;
        if (d <= step) {
          f.x = f.targetX;
          f.y = f.targetY;
          f.moving = false;
        } else {
          f.x += (dx / d) * step;
          f.y += (dy / d) * step;
        }
        const pd = Math.hypot(pl.x - f.x, pl.y - f.y);
        if (pd < 16) {
          moveWithCollision(room, pl, ((pl.x - f.x) / (pd || 1)) * 110 * dt, ((pl.y - f.y) / (pd || 1)) * 110 * dt, 6, false);
        }
      } else if (f.stunTimer <= 0 && !f.stationary) {
        f.shiftTimer -= dt;
        if (f.shiftTimer <= 0) {
          f.shiftTimer = 1.6 + Math.random() * 1.4;
          const stepTiles = 1 + (Math.random() < 0.45 ? 1 : 0);
          const mx = f.axis === "x" ? f.dir * TILE_SIZE * stepTiles : 0;
          const my = f.axis === "y" ? f.dir * TILE_SIZE * stepTiles : 0;
          const tx = Math.max(28, Math.min(ROOM_W - 28, f.x + mx));
          const ty = Math.max(28, Math.min(ROOM_H - 28, f.y + my));
          const tc = Math.floor(tx / TILE_SIZE);
          const tr = Math.floor(ty / TILE_SIZE);
          if (tr >= 1 && tr < ROOM_ROWS - 1 && tc >= 1 && tc < ROOM_COLS - 1 && room.grid[tr][tc] === TILE.FLOOR) {
            f.targetX = tc * TILE_SIZE + TILE_SIZE / 2;
            f.targetY = tr * TILE_SIZE + TILE_SIZE / 2;
            f.moving = true;
            audio.playFurnitureScrape();
          } else {
            f.dir *= -1;
          }
        }
      }
    }
  }

  // Spring Floor Bounce Pads — launch player & bowling furniture with joyful BOING!
  if (room.bouncePads) {
    for (const bp of room.bouncePads) {
      bp.cooldown = Math.max(0, (bp.cooldown || 0) - dt);
      bp.anim = Math.max(0, (bp.anim || 0) - dt * 3.5);
      if (bp.cooldown <= 0 && Math.hypot(pl.x - bp.x, pl.y - bp.y) < 16) {
        bp.cooldown = 0.7;
        bp.anim = 1.0;
        const aimAng = pl.dir === "up" ? -Math.PI / 2 : pl.dir === "down" ? Math.PI / 2 : pl.dir === "left" ? Math.PI : 0;
        pl.dashDx = Math.cos(aimAng);
        pl.dashDy = Math.sin(aimAng);
        pl.dashTimer = state.vhsMods.super_bounce ? 0.42 : 0.28;
        pl.invuln = Math.max(pl.invuln, state.vhsMods.super_bounce ? 0.55 : 0.35);
        pl.superBounceActive = Boolean(state.vhsMods.super_bounce);
        audio.playBouncePad();
        spawnParticles(bp.x, bp.y, ["#5ceeff", "#ffe848", "#ffffff"], 14, 72);
        spawnPopup(bp.x, bp.y - 12, state.vhsMods.super_bounce ? "MEGA BOING!!" : "BOING!!", "#5ceeff");
      }
      for (const f of room.furniture) {
        if (Math.hypot(f.x - bp.x, f.y - bp.y) < 16 && Math.hypot(f.vx || 0, f.vy || 0) > 20 && bp.anim <= 0.1) {
          bp.anim = 1.0;
          f.vx *= 1.45;
          f.vy *= 1.45;
          audio.playBouncePad();
          spawnPopup(bp.x, bp.y - 12, "SUPER BOING!", "#ffbe48");
        }
      }
    }
  }

  // Squeaky Rubber Duck Toy Physics! (Temporary tactical decoy — pops into confetti after 3 squeaks or short timer!)
  state.duckModCd = Math.max(0, (state.duckModCd || 0) - dt);
  if (room.toys) {
    for (let ti = room.toys.length - 1; ti >= 0; ti--) {
      const toy = room.toys[ti];
      toy.honkCd = Math.max(0, (toy.honkCd || 0) - dt);
      toy.lureTimer = Math.max(0, (toy.lureTimer || 0) - dt);
      if (typeof toy.maxLife === "number") {
        toy.maxLife -= dt;
      }
      if (typeof toy.squeaksLeft !== "number") toy.squeaksLeft = 3;
      const pd = Math.hypot(pl.x - toy.x, pl.y - toy.y);
      if (pd < 15 && pd > 0.5) {
        toy.vx = ((toy.x - pl.x) / pd) * 145;
        toy.vy = ((toy.y - pl.y) / pd) * 145;
        toy.lureTimer = Math.max(toy.lureTimer, 2.4);
        if (toy.honkCd <= 0) {
          toy.honkCd = 0.55;
          toy.squeaksLeft -= 1;
          audio.playRubberDuck(toy.squeaksLeft <= 0 ? "pop" : "squeak");
          spawnPopup(toy.x, toy.y - 10, toy.squeaksLeft <= 0 ? "POP! 🦆" : "SQUEAK!", "#ffea48");
        }
      } else if (toy.lureTimer > 0) {
        // Gentle tiny decoy chirps while Ducky is actively distracting monsters!
        toy.idleChirpCd = (toy.idleChirpCd ?? 1.4) - dt;
        if (toy.idleChirpCd <= 0) {
          toy.idleChirpCd = 2.0 + Math.random() * 1.1;
          audio.playRubberDuck("idle");
        }
      }
      const nx = toy.x + (toy.vx || 0) * dt;
      const ny = toy.y + (toy.vy || 0) * dt;
      if (nx < 16 || nx > ROOM_W - 16 || isSolidTile(room, nx, toy.y)) {
        toy.vx = -(toy.vx || 0) * 0.82;
        if (toy.honkCd <= 0) { toy.honkCd = 0.45; audio.playRubberDuck("bounce"); }
      } else {
        toy.x = nx;
      }
      if (ny < 16 || ny > ROOM_H - 16 || isSolidTile(room, toy.x, ny)) {
        toy.vy = -(toy.vy || 0) * 0.82;
        if (toy.honkCd <= 0) { toy.honkCd = 0.45; audio.playRubberDuck("bounce"); }
      } else {
        toy.y = ny;
      }
      toy.vx = (toy.vx || 0) * Math.pow(0.95, dt * 60);
      toy.vy = (toy.vy || 0) * Math.pow(0.95, dt * 60);
      // Pop temporary decoy duck once its squeaks or lifespan run out!
      if (toy.squeaksLeft <= 0 || (typeof toy.maxLife === "number" && toy.maxLife <= 0)) {
        if (toy.squeaksLeft > 0) audio.playRubberDuck("pop");
        spawnParticles(toy.x, toy.y, ["#ffea48", "#ff9848", "#ffffff"], 14, 68);
        room.toys.splice(ti, 1);
        continue;
      }
      // QUACK+ (COMBAT DUCKS): Bouncing ducks bonk monsters for 1 damage!
      if (state.vhsMods.duck_army && Math.hypot(toy.vx, toy.vy) > 40 && room.enemies) {
        for (const en of room.enemies) {
          if (en.hp > 0 && Math.hypot(en.x - toy.x, en.y - toy.y) < 16 && (en.hitFlash || 0) <= 0) {
            en.hp -= 1;
            en.hitFlash = 0.28;
            toy.vx = -toy.vx * 0.8;
            toy.vy = -toy.vy * 0.8;
            audio.playRubberDuck("squeak");
            spawnPopup(en.x, en.y - 12, "QUACK BONK!", "#ffea48");
            if (en.hp <= 0) { addCombo(1, en.x, en.y); awardTokens(1, en.x, en.y); }
          }
        }
      }
      // DISCO DUCKS Tape Fusion: Rubber Ducks leave slowing rainbow confetti!
      if (state.activeFusions.some((f) => f.id === "disco_ducks") && Math.hypot(toy.vx, toy.vy) > 35 && Math.random() < 0.14) {
        room.confetti = room.confetti || [];
        room.confetti.push({ x: toy.x, y: toy.y, life: 4.0, age: 0 });
      }
    }
  }

  // CRT-777 BACKROOMS SLOT CABINET REEL SPIN & PAYOUT RESOLUTION!
  if (room.slotMachine) {
    const sm = room.slotMachine;
    sm.flashTimer = Math.max(0, (sm.flashTimer || 0) - dt);
    if (sm.spinning) {
      sm.spinTimer -= dt;
      sm.tickCd -= dt;
      const syms = ["7", "🦆", "♥", "⚡", "¢", "👾"];
      if (sm.tickCd <= 0) {
        sm.tickCd = 0.085;
        sm.reels = [
          syms[Math.floor(Math.random() * syms.length)],
          syms[Math.floor(Math.random() * syms.length)],
          syms[Math.floor(Math.random() * syms.length)],
        ];
        audio.playSlotTick();
      }
      if (sm.spinTimer <= 0) {
        sm.spinning = false;
        sm.flashTimer = 1.6;
        const out = sm.pendingOutcome || rollSlotOutcome(0);
        sm.reels = out.reels;
        state.shake = Math.max(state.shake, 4.0);
        spawnParticles(sm.x, sm.y, [out.color, "#ffffff", "#ffe848", "#5ceeff"], 28, 92);
        spawnPopup(sm.x, sm.y - 16, out.label, out.color);
        if (out.id === "mega_777") {
          unlockAchievement("jackpot_777");
          audio.playJackpot();
          awardTokens(8, sm.x - 10, sm.y);
          awardTickets(15, sm.x + 10, sm.y);
          igniteFever(8.0);
          showSubtitle(out.text, 5.5, false);
          openVhsDraft(null, "vending");
        } else if (out.id === "duck_storm") {
          audio.playRubberDuck();
          room.toys = room.toys || [];
          for (let d = 0; d < 3; d++) {
            const ang = (d / 3) * Math.PI * 2 + 0.5;
            room.toys.push({ kind: "duck", x: sm.x + Math.cos(ang) * 14, y: sm.y + 14 + Math.sin(ang) * 10, vx: Math.cos(ang) * 180, vy: Math.sin(ang) * 180, honkCd: 0.2, lureTimer: 8.5 });
          }
          awardTickets(5);
          showSubtitle(out.text, 5.4, false);
        } else if (out.id === "imp_heist") {
          audio.playImpGiggle();
          room.staticImp = {
            x: sm.x + 22, y: sm.y + 18, vx: 90, vy: 40,
            hp: 3, maxHp: 3, timer: 11.5, active: true, escaped: false, defeated: false,
            dropCd: 0.6, giggleCd: 1.0, hitFlash: 0, phase: 0,
          };
          showSubtitle(out.text, 5.4, false);
        } else if (out.id === "heart_jackpot") {
          audio.playPickup(true);
          pl.hp = pl.maxHp;
          pl.sanity = 100;
          awardTickets(4, sm.x, sm.y);
          room.pickups.push({ type: "almond", x: sm.x + 14, y: sm.y + 14, collected: false });
          showSubtitle(out.text, 5.2, false);
        } else {
          audio.playVendingClunk();
          pl.battery = 100;
          pl.overchargeTimer = 10;
          awardTokens(6, sm.x - 8, sm.y);
          awardTickets(6, sm.x + 8, sm.y);
          showSubtitle(out.text, 5.2, false);
        }
      }
    }
  }

  // GOLDEN STATIC IMP (Treasure Goblin AI — runs away giggling, drops coins, warps out if you're too slow!)
  if (room.staticImp && !room.staticImp.defeated && !room.staticImp.escaped) {
    const imp = room.staticImp;
    imp.hitFlash = Math.max(0, (imp.hitFlash || 0) - dt);
    if (!imp.active) {
      imp.active = true;
      if (state.vhsMods.imp_radar) imp.timer += 5.0;
      audio.playImpGiggle();
      spawnPopup(imp.x, imp.y - 16, "CATCH THE IMP!!", "#ffe848");
      showSubtitle("* A sparkling GOLDEN STATIC IMP is bolting across the room with a bag of coins & tickets — CATCH IT!!", 4.8, false);
    }
    imp.timer -= dt;
    imp.dropCd -= dt;
    imp.giggleCd -= dt;
    const dx = imp.x - pl.x;
    const dy = imp.y - pl.y;
    const dist = Math.hypot(dx, dy) || 1;
    // Flee away from player + weave around room center so it doesn't stay stuck in a corner!
    const toCenterX = (ROOM_W / 2 - imp.x) * 0.45;
    const toCenterY = (ROOM_H / 2 - imp.y) * 0.45;
    const weave = Math.sin(state.elapsed * 5.2 + imp.phase) * 0.7;
    const fx = (dx / dist) * 86 + toCenterX * 0.65 - (dy / dist) * weave * 42;
    const fy = (dy / dist) * 86 + toCenterY * 0.65 + (dx / dist) * weave * 42;
    imp.vx = imp.vx * 0.85 + fx * 0.15;
    imp.vy = imp.vy * 0.85 + fy * 0.15;
    moveWithCollision(room, imp, imp.vx * dt, imp.vy * dt, 7, false);
    imp.x = Math.max(20, Math.min(ROOM_W - 20, imp.x));
    imp.y = Math.max(20, Math.min(ROOM_H - 20, imp.y));

    if (imp.dropCd <= 0) {
      imp.dropCd = 1.45;
      room.pickups.push({ type: "token", x: imp.x, y: imp.y, collected: false });
      spawnParticles(imp.x, imp.y, ["#ffd84d", "#ffffff"], 5, 34);
    }
    if (imp.giggleCd <= 0) {
      imp.giggleCd = 2.6;
      audio.playImpGiggle();
    }
    // Phase-dashing OR Fever-ramming directly into the Static Imp bonks it!
    if (dist < 18 && (pl.dashTimer > 0 || state.feverTimer > 0) && imp.hitFlash <= 0) {
      damageStaticImp(room, imp, state.feverTimer > 0 ? 2 : 1, dx / dist, dy / dist);
    }
    if (imp.timer <= 0 && !imp.defeated) {
      imp.escaped = true;
      audio.playRewindZip();
      spawnParticles(imp.x, imp.y, ["#ff5ce8", "#5ceeff", "#ffe848"], 20, 80);
      spawnPopup(imp.x, imp.y - 12, "IMP WARPED OUT!", "#ff88dc");
    }
  }

  // Vending Machine wobble & Ringing Rotary Payphone ambient rings!
  if (room.vendingMachine && room.vendingMachine.wobble > 0) {
    room.vendingMachine.wobble = Math.max(0, room.vendingMachine.wobble - dt);
  }
  if (room.payphone && !room.payphone.answered) {
    room.payphone.ringTimer -= dt;
    if (room.payphone.ringTimer <= 0) {
      room.payphone.ringTimer = 3.8;
      audio.playPhoneRing();
      spawnParticles(room.payphone.x, room.payphone.y - 8, ["#ffe866", "#5ceeff"], 4, 28);
    }
  }

  // Carpet Skates glitter confetti decay
  if (room.confetti) {
    for (let i = room.confetti.length - 1; i >= 0; i--) {
      room.confetti[i].age += dt;
      if (room.confetti[i].age >= room.confetti[i].life) room.confetti.splice(i, 1);
    }
  }

  checkDoorTransitions();

  // Pickups: VHS Tapes, Almond Water, Batteries, Heart-Up Medkits, Brass Tokens, Mysterious Treats!
  // Satisfying Basekit Magnetic Loot Vacuum (scales smoothly with SPEED skill, Magnet Coil & Phosphor Magnet!)
  const magRank = (state.meta.ranks && state.meta.ranks.magnet_coil) || 0;
  const speedRank = (state.skills && state.skills.ranks && state.skills.ranks.speed) || 0;
  const magModLv = typeof state.vhsMods.phosphor_magnet === "number"
    ? state.vhsMods.phosphor_magnet
    : state.vhsMods.phosphor_magnet ? 1 : 0;
  const magRange = 54 + speedRank * 10 + magRank * 16 + magModLv * 28;
  const magPullSp = 6.2 + speedRank * 0.45 + magRank * 0.65 + magModLv * 1.1;
  state.lootStreakTimer = Math.max(0, (state.lootStreakTimer || 0) - dt);
  if (state.lootStreakTimer <= 0) state.lootStreak = 0;
  for (const p of room.pickups) {
    if (p.collected) continue;
    const distP = Math.hypot(pl.x - p.x, pl.y - p.y);
    if (distP < magRange && distP > 2) {
      const pull = Math.min(1, dt * magPullSp);
      p.x += (pl.x - p.x) * pull;
      p.y += (pl.y - p.y) * pull;
    }
    if (distP < 20) {
      p.collected = true;
      state.lootStreak = Math.min(12, (state.lootStreak || 0) + 1);
      state.lootStreakTimer = 1.6;
      if (state.lootStreak >= 2 && audio.playChainChime) audio.playChainChime(state.lootStreak);
      if (state.vhsMods.phosphor_magnet) {
        state.pulses.push({ x: pl.x, y: pl.y, age: 0, life: 0.22, maxR: 36, echo: true });
      }
      if (p.type === "token") {
        addCombo(1, p.x, p.y);
        awardTokens(1, p.x, p.y);
        spawnParticles(p.x, p.y, ["#ffd84d", "#fff6a8", "#ffffff"], 10, 56);
      } else if (p.type === "heartup") {
        state.maxHp = Math.min(8, (state.maxHp || 3) + 1);
        pl.maxHp = state.maxHp;
        pl.hp = pl.maxHp;
        pl.sanity = Math.min(100, pl.sanity + 30);
        if (state.checkpoint) saveCheckpoint(state.checkpoint.level);
        audio.playPickup(true);
        triggerHaptic("rescue");
        state.shake = Math.max(state.shake, 3.2);
        state.hitstop = Math.max(state.hitstop, 0.045);
        spawnConfettiBurst(20);
        spawnParticles(p.x, p.y, ["#ff3b52", "#ffe866", "#ffffff", "#ff82a8"], 26, 82);
        spawnPopup(p.x, p.y - 16, `♥ +1 MAX HEART (${pl.maxHp})!`, "#ff6884");
        pushHypeTicker(state, `★ FIRST-AID HEART UP! MAX HP NOW ${pl.maxHp} HEARTS & FULL HEAL! ★`, "#ff6884", 3.0);
        completeTutorialStep("explore");
      } else if (p.type === "almond") {
        pl.sanity = Math.min(100, pl.sanity + 45);
        const healAmt = state.upgrades.sun_thermos ? 2 : 1;
        if (pl.hp < pl.maxHp) pl.hp = Math.min(pl.maxHp, pl.hp + healAmt);
        audio.playDrink();
        spawnParticles(p.x, p.y, ["#42d8f5", "#ffe494", "#ffffff"], 16, 65);
        spawnPopup(p.x, p.y - 12, `+${healAmt} HP & SANITY`, "#62f4ff");
        completeTutorialStep("explore");
      } else if (p.type === "battery") {
        pl.battery = 100;
        pl.overchargeTimer = 5.5;
        audio.playPickup(false);
        spawnParticles(p.x, p.y, ["#ffe248", "#52ff88", "#ffffff"], 14, 65);
        spawnPopup(p.x, p.y - 12, "LIGHT 100%!", "#ffe248");
        completeTutorialStep("explore");
      } else if (p.type === "treat") {
        state.dog.treats += 1;
        audio.playPickup(false);
        spawnPopup(p.x, p.y - 12, `+1 TREAT (${state.dog.treats})`, "#ffe494");
        if (state.dog.rescued) {
          audio.playDogBark(false);
        } else {
          state.meta.seenPickups = state.meta.seenPickups || {};
          if (!state.meta.seenPickups.mystery_treat) {
            state.meta.seenPickups.mystery_treat = true;
            saveMeta(state.meta);
            const line = MYSTERIOUS_TREAT_LINES[0];
            showSubtitle(line, 4.0, false);
          }
        }
        spawnParticles(p.x, p.y, ["#ffe494", "#ff9b42", "#ffffff"], 12, 58);
      } else {
        state.tapesCollected++;
        boostVcrRewindCharge(state, 0.45);
        addViewers(state, 1200, "VHS TAPE", p.x, p.y, audio, getAddictionHelpers());
        if (state.floorMetrics) state.floorMetrics.sinceTape = 0;
        state.runStats.tapes = (state.runStats.tapes || 0) + 1;
        if (state.tapesCollected >= state.totalTapes) {
          state.tapeWayfinderDir = null;
          state.exitWayfinderDir = computeExitWayfinderDir();
        } else {
          state.tapeWayfinderDir = computeNearestTapeDir();
          state.exitWayfinderDir = null;
        }
        if (state.upgrades.chrono_coil) {
          state.chronoSlowTimer = Math.max(state.chronoSlowTimer, 2.5);
          pl.battery = Math.min(100, pl.battery + 18);
        }
        awardTickets(6, p.x, p.y);
        addCombo(2, p.x, p.y);
        audio.playPickup(true);
        triggerHaptic("pickup");
        state.hitstop = Math.max(state.hitstop, 0.045);
        state.shake = Math.max(state.shake, 3.0);
        state.tearBoost = Math.max(state.tearBoost, 0.58);
        spawnParticles(p.x, p.y, ["#ffe233", "#3ceeff", "#ff3b14", "#ffffff"], 24, 86);
        const curFl = state.dungeon ? state.dungeon.floorNum : 0;
        const lore = getTapeLore(curFl, Math.max(0, state.tapesCollected - 1));
        state.meta.seenPickups = state.meta.seenPickups || {};
        // Progressive pacing: let Floor 00 stay simple & uninterrupted; Broadcaster interrupts on Floor 01 Tape 1!
        if (curFl === 1 && state.tapesCollected === 1 && !state.storyFlags.broadcasterMet && !state.meta.seenPickups.broadcaster_intro) {
          state.storyFlags.broadcasterMet = true;
          state.meta.seenPickups.broadcaster_intro = true;
          saveMeta(state.meta);
          startDialogue([
            {
              speaker: "tape",
              text: `{gold}REEL 1/3: "${lore.title}"{/}\n${lore.snippet}`,
            },
            ...getBroadcasterIntroScene(),
          ]);
        } else if (state.tapesCollected >= state.totalTapes) {
          spawnPopup(p.x, p.y - 14, "ALL 3 VHS! → EXIT TV", "#ffe848");
          pushHypeTicker(state, "★ ALL 3 VHS LOCKED!! FOLLOW THE GOLDEN ARROW TO THE EXIT CRT TV! ★", "#ffe848", 3.8);
          logStoryEntry(`REEL 3/3 "${lore.title}": ${lore.snippet}`, "tape");
        } else {
          spawnPopup(p.x, p.y - 14, `VHS ${state.tapesCollected}/${state.totalTapes}`, "#62f4ff");
          // Non-blocking VCR Intercept Ribbon drips mystery lore without ever interrupting flow!
          pushHypeTicker(state, `▶ REEL ${state.tapesCollected}/3: "${lore.title}" — ${lore.snippet.slice(0, 48)}`, "#7cf6ff", 3.6);
          logStoryEntry(`REEL ${state.tapesCollected}/3 "${lore.title}": ${lore.snippet}`, "tape");
        }
        saveAutoResume();
      }
    }
  }

  // Collect Practical Traversal Upgrade Pedestals (generous 28px mobile grab radius!)
  if (room.upgradePedestal && !room.upgradePedestal.collected) {
    const upg = room.upgradePedestal;
    if (Math.hypot(pl.x - upg.x, pl.y - upg.y) < 28) {
      upg.collected = true;
      state.upgrades[upg.id] = true;
      if (upg.id === "prism_crown") {
        state.maxHp = Math.min(8, (state.maxHp || 3) + 1);
        pl.maxHp = state.maxHp;
        pl.hp = pl.maxHp;
      } else if (upg.id === "master_tape") {
        igniteFever(6.0);
      }
      if (state.checkpoint) saveCheckpoint(state.checkpoint.level);
      audio.playPickup(true);
      audio.playPerspectiveWarp();
      triggerHaptic("rescue");
      state.shake = Math.max(state.shake, 3.8);
      state.tearBoost = Math.max(state.tearBoost, 0.55);
      spawnParticles(upg.x, upg.y - 6, [upg.color, "#ffffff", "#ffe866"], 28, 86);
      showSubtitle(upg.desc, 6.8, true);
      saveAutoResume();
    }
  }

  // Tactical Crank Flashlight Monster-Repel + Hidden Phantom Layer Reveal!
  // Shining a bright beam (>=42% charge or Poodle's bright beam) repels monsters AND reveals hidden Ghost Switches & UV Chalk Murals!
  const beamStrong = pl.battery >= 42 || (state.dog.rescued && state.dog.assistTimer > 0);
  const beamRevealOn = pl.battery >= 26 || (state.dog.rescued && state.dog.assistTimer > 0);
  const beamOriginX = state.dog.rescued && state.dog.assistTimer > 0 ? state.dog.x : pl.x;
  const beamOriginY = state.dog.rescued && state.dog.assistTimer > 0 ? state.dog.y : pl.y;
  const beamAim =
    pl.dir === "up" ? -Math.PI / 2 :
    pl.dir === "down" ? Math.PI / 2 :
    pl.dir === "left" ? Math.PI : 0;
  const skmBeam = getSkillMods(state);
  const beamMaxDist = (state.upgrades.uv_lens ? 165 : 132) * (state.vhsMods.prism_beam ? 1.4 : 1.0) * (skmBeam.beamReachMul || 1.0);
  const beamHalfAngle = Math.min(1.18, 0.58 * (skmBeam.beamWidthMul || 1.0));

  const isInBeam = (tx, ty) => {
    if (!beamRevealOn || room.mode === "sidescroll") return false;
    const bdx = tx - beamOriginX;
    const bdy = ty - beamOriginY;
    const bDist = Math.hypot(bdx, bdy);
    if (bDist > beamMaxDist) return false;
    let angDiff = Math.atan2(bdy, bdx) - beamAim;
    while (angDiff > Math.PI) angDiff -= Math.PI * 2;
    while (angDiff < -Math.PI) angDiff += Math.PI * 2;
    return Math.abs(angDiff) < beamHalfAngle;
  };

  // Hidden Phantom Ghost Switch (invisible until lit with Crank Flashlight!)
  if (room.ghostSwitch && !room.ghostSwitch.triggered) {
    const gs = room.ghostSwitch;
    if (isInBeam(gs.x, gs.y)) {
      gs.reveal = Math.min(1, gs.reveal + dt * (state.vhsMods.prism_beam ? 2.4 : 1.35));
      if (Math.random() < 0.28) spawnParticles(gs.x, gs.y, ["#5ceeff", "#ffe866", "#ffffff"], 1, 24);
      if (gs.reveal >= 1) {
        gs.triggered = true;
        audio.playGhostReveal();
        triggerHaptic("rescue");
        state.shake = Math.max(state.shake, 3.0);
        spawnParticles(gs.x, gs.y, ["#5ceeff", "#ff66cc", "#ffe848", "#ffffff"], 26, 86);
        spawnPopup(gs.x, gs.y - 12, "PHANTOM CACHE!!", "#5ceeff");
        advanceDare("ghost_cache", 1);
        addCombo(2, gs.x, gs.y);
        awardTokens(3, gs.x + 8, gs.y);
        awardTickets(5);
        room.pickups.push({ type: Math.random() < 0.5 ? "treat" : "almond", x: gs.x, y: gs.y + 8, collected: false });
        showSubtitle("* PHANTOM CACHE REVEALED! Your flashlight materialized a hidden stash (+3 Tokens & supplies)!", 5.2, false);
      }
    } else {
      gs.reveal = Math.max(0, gs.reveal - dt * 0.45);
    }
  }

  // Hidden UV Chalk Mural (illuminates under Crank Flashlight beam!)
  if (room.phantomMural) {
    const pm = room.phantomMural;
    if (isInBeam(pm.x, pm.y)) {
      pm.reveal = Math.min(1, pm.reveal + dt * 2.2);
      if (pm.reveal > 0.72 && !pm.noted) {
        pm.noted = true;
        audio.playComboChime(3);
        spawnPopup(pm.x, pm.y - 12, "UV SECRET!", "#c87cff");
        showSubtitle(`* [UV CHALK REVEALED] ${pm.caption}`, 5.5, false);
      }
    } else {
      pm.reveal = Math.max(0, pm.reveal - dt * 0.6);
    }
  }

  // PHASE 3: PHOTO-SENSOR OPTICAL EYE PUZZLE (LV04+: shine Crank Flashlight straight into the eye!)
  if (room.photoEye && !room.photoEye.solved) {
    const eye = room.photoEye;
    if (isInBeam(eye.x, eye.y)) {
      eye.charge = Math.min(1, (eye.charge || 0) + dt * 0.92);
      if (Math.random() < 0.35) spawnParticles(eye.x, eye.y, ["#ffe848", "#5ceeff", "#ffffff"], 1, 24);
      if (eye.charge >= 1) {
        eye.solved = true;
        pl.battery = 100;
        pl.overchargeTimer = 10;
        awardTokens(4, eye.x - 8, eye.y + 8);
        awardTickets(8, eye.x + 8, eye.y + 8);
        addScore(600, eye.x, eye.y);
        spawnConfettiBurst(28);
        audio.playPuzzleSolved();
        triggerHaptic("rescue");
        spawnPopup(eye.x, eye.y - 16, "OPTICAL EYE OPEN!!", "#74ff9e");
        showSubtitle("* OPTICAL SENSOR TRIGGERED!! Your Crank Flashlight unlocked the wall cache (+600 SCR, +8 ★, +4¢ & 100% Overcharged Light!)", 5.8, true);
      }
    } else {
      eye.charge = Math.max(0, (eye.charge || 0) - dt * 0.38);
    }
  }

  // PHASE 3: WEIGHTED CHAIR PRESSURE PLATE PUZZLE (LV05+: Pulse a rolling chair onto the floor plate!)
  if (room.pressurePuzzle && !room.pressurePuzzle.solved) {
    const pp = room.pressurePuzzle;
    const chairs = room.chairs || [];
    const onChair = chairs.find((c) => Math.hypot(c.x - pp.plateX, c.y - pp.plateY) < 20);
    const onPlayer = Math.hypot(pl.x - pp.plateX, pl.y - pp.plateY) < 18;
    pp.pressed = Boolean(onChair || onPlayer);
    if (onChair) {
      onChair.x = pp.plateX;
      onChair.y = pp.plateY;
      onChair.vx = 0;
      onChair.vy = 0;
      pp.solved = true;
      awardTokens(4, pp.boxX - 8, pp.boxY);
      awardTickets(10, pp.boxX + 8, pp.boxY);
      addScore(500, pp.boxX, pp.boxY);
      room.pickups.push({ type: "almond", x: pp.boxX, y: pp.boxY + 18, collected: false });
      room.pickups.push({ type: "treat", x: pp.boxX + 14, y: pp.boxY + 18, collected: false });
      spawnConfettiBurst(30);
      audio.playPuzzleSolved();
      triggerHaptic("rescue");
      spawnParticles(pp.boxX, pp.boxY, ["#74ff9e", "#ffe848", "#ff68c8", "#ffffff"], 26, 84);
      spawnPopup(pp.boxX, pp.boxY - 18, "PLATE PUZZLE SOLVED!!", "#74ff9e");
      showSubtitle("* CLICK!! The weighted office chair locked the floor plate down and popped open the Sealed Lockbox! (+500 SCR, +10 ★, +4¢, Almond Water & Treat!)", 6.0, true);
    }
  }

  // Update Small Monsters (including Silo catwalk patrol, Flashlight Blindness, Rubber Duck Lures, & Ghost-Channel Steal!)
  const roomDuck = room.toys && room.toys.find((t) => t.kind === "duck" && t.lureTimer > 0);
  let closestPhantom = 999;
  for (const e of room.enemies) {
    if (e.hp <= 0) continue;
    e.hitFlash = Math.max(0, e.hitFlash - dt);
    e.stunTimer = Math.max(0, e.stunTimer - dt);
    e.blindTimer = Math.max(0, (e.blindTimer || 0) - dt);
    e.ghostCd = Math.max(0, (e.ghostCd || 0) - dt);

    const chaseX = roomDuck ? roomDuck.x : pl.x;
    const chaseY = roomDuck ? roomDuck.y : pl.y;
    const dx = chaseX - e.x;
    const dy = chaseY - e.y;
    const dist = Math.hypot(dx, dy) || 1;
    const distToPl = Math.hypot(pl.x - e.x, pl.y - e.y) || 1;
    if (e.type === "phantom") closestPhantom = Math.min(closestPhantom, distToPl);

    // CH-00 (GHOST CHANNEL): Phase-dashing through a monster steals its static!
    if (state.vhsMods.ghost_channel && pl.dashTimer > 0 && distToPl < 22 && e.ghostCd <= 0) {
      e.ghostCd = 0.85;
      e.stunTimer = Math.max(e.stunTimer, 1.4);
      e.hitFlash = 0.25;
      pl.battery = Math.min(100, pl.battery + 30);
      pl.sanity = Math.min(100, pl.sanity + 12);
      addCombo(2, e.x, e.y);
      spawnPopup(e.x, e.y - 14, "STATIC STEAL!!", "#c87cff");
      spawnParticles(e.x, e.y, ["#c87cff", "#5ceeff", "#ffffff"], 16, 72);
      // PHANTOM TURBO Tape Fusion: Ghost-dashing ignites +3.5s FEVER OVERDRIVE!
      if (state.activeFusions.some((f) => f.id === "phantom_turbo")) {
        igniteFever(Math.max(state.feverTimer + 2.5, 4.0));
      }
    }

    // FEVER OVERDRIVE RAMMING: Running straight into small monsters during Fever zaps them for double loot!
    if (state.feverTimer > 0 && distToPl < 20) {
      e.hp = 0;
      state.hitstop = 0.04;
      state.shake = Math.max(state.shake, 4.2);
      audio.playHit(true);
      spawnParticles(e.x, e.y - 6, ["#ff5ce8", "#5ceeff", "#ffe848", "#ffffff"], 26, 98);
      spawnPopup(e.x, e.y - 12, "FEVER SMASH!!", "#ff5ce8");
      addCombo(1, e.x, e.y);
      advanceDare("zap_3", 1);
      awardTokens(2, e.x + 8, e.y);
      awardTickets(2);
      if (e.isElite) handleEliteDefeat(e);
      continue;
    }

    // Check if caught inside our bright directional Flashlight Cone!
    if (beamStrong && room.mode !== "sidescroll") {
      const bdx = e.x - beamOriginX;
      const bdy = e.y - beamOriginY;
      const bDist = Math.hypot(bdx, bdy);
      if (bDist < beamMaxDist) {
        let angDiff = Math.atan2(bdy, bdx) - beamAim;
        while (angDiff > Math.PI) angDiff -= Math.PI * 2;
        while (angDiff < -Math.PI) angDiff += Math.PI * 2;
        if (Math.abs(angDiff) < beamHalfAngle) {
          e.blindTimer = Math.max(e.blindTimer || 0, 0.55 + (skmBeam.blindBonusSec || 0));
          e.awake = true;
          const fleeSp = state.upgrades.uv_lens ? 118 : 88;
          moveWithCollision(room, e, (bdx / (bDist || 1)) * fleeSp * dt, (bdy / (bDist || 1)) * fleeSp * dt, 8, false);
          if (state.vhsMods.prism_beam) {
            e.prismCook = (e.prismCook || 0) + dt;
            if (e.prismCook >= 0.55) {
              e.prismCook = 0;
              e.hp -= 1;
              e.hitFlash = 0.2;
              audio.playHit(true);
              spawnPopup(e.x, e.y - 10, "PRISM BURN!", "#fff082");
              if (e.hp <= 0) {
                if (getSkillMods(state).dashResetOnKo && pl) pl.dashCd = 0;
                addCombo(1, e.x, e.y);
                awardTokens(1, e.x, e.y);
                if (e.isElite) handleEliteDefeat(e);
              }
            }
          }
          if (Math.random() < 0.16) {
            spawnParticles(e.x, e.y - 6, ["#fff8b8", "#7cf6ff"], 2, 34);
          }
          continue;
        }
      }
    }

    // FIX: Blinded enemies (from Flashlight, LIGHT LV3 Sunbeam, Degauss, or Splice Ghost) stagger away and CANNOT attack or deal contact damage!
    if (e.blindTimer > 0 && room.mode !== "sidescroll") {
      const fDist = Math.hypot(dx, dy) || 1;
      moveWithCollision(room, e, -(dx / fDist) * 34 * dt, -(dy / fDist) * 34 * dt, 8, false);
      continue;
    }

    if (room.mode === "sidescroll" && typeof e.patrolMinX === "number") {
      // Side-scroller catwalk patrol (honors blindTimer from Degauss too!)
      if (e.blindTimer > 0) {
        continue;
      }
      if (e.stunTimer > 0) {
        e.x = Math.max(e.patrolMinX, Math.min(e.patrolMaxX, e.x + e.vx * dt));
        e.vx *= 0.88;
      } else {
        if (!e.vx) e.vx = 38;
        e.x += e.vx * dt;
        if (e.x <= e.patrolMinX) { e.x = e.patrolMinX; e.vx = Math.abs(e.vx); }
        if (e.x >= e.patrolMaxX) { e.x = e.patrolMaxX; e.vx = -Math.abs(e.vx); }
      }
      if (dist < 14 && pl.invuln <= 0) damagePlayer(1);
      continue;
    }

    if (e.stunTimer > 0) {
      moveWithCollision(room, e, e.vx * dt, e.vy * dt, 8, false);
      e.vx *= 0.86;
      e.vy *= 0.86;
    } else if (isPlayerStealthedInGrass(state) && !roomDuck && distToPl > 22) {
      // LV05 Overgrown Atrium: hidden in lush indoor grass — monsters wander aimlessly past you!
      const wanderA = (state.time || 0) * 0.9 + (e.x + e.y) * 0.05;
      moveWithCollision(room, e, Math.cos(wanderA) * 16 * dt, Math.sin(wanderA) * 16 * dt, 8, true);
    } else if (e.type === "smudge") {
      if (!e.awake && dist < 88) e.awake = true;
      if (e.awake) {
        const turboMul = state.activeMutators && state.activeMutators.turbo_horrors ? 1.28 : 1.0;
        const sp = (36 + Math.min(24, state.dungeon.floorNum * 0.35)) * turboMul;
        moveWithCollision(room, e, (dx / dist) * sp * dt, (dy / dist) * sp * dt, 9, true);
      }
    } else if (e.type === "skitter") {
      // Bursty erratic spider darts!
      e.actionCd -= dt;
      if (e.actionCd <= 0) {
        e.actionCd = 1.2 + Math.random() * 0.7;
        e.dashTimer = 0.32;
        const a = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.5;
        const turboMul = state.activeMutators && state.activeMutators.turbo_horrors ? 1.25 : 1.0;
        e.vx = Math.cos(a) * 118 * turboMul;
        e.vy = Math.sin(a) * 118 * turboMul;
      }
      if (e.dashTimer > 0) {
        e.dashTimer -= dt;
        moveWithCollision(room, e, e.vx * dt, e.vy * dt, 7, true);
      }
    } else if (e.type === "watcher" || e.type === "smiler") {
      // Smiler: hovers at mid-range and fires slow dodgeable static orbs
      if (dist > 90) moveWithCollision(room, e, (dx / dist) * 24 * dt, (dy / dist) * 24 * dt, 8, false);
      e.actionCd -= dt;
      if (e.actionCd <= 0 && dist < 190) {
        e.actionCd = Math.max(1.5, 2.5 - state.dungeon.floorNum * 0.01);
        room.projectiles.push({
          x: e.x,
          y: e.y - 4,
          vx: (dx / dist) * 78,
          vy: (dy / dist) * 78,
          life: 2.6,
        });
      }
    } else if (e.type === "hound") {
      // Backrooms Hound: fast crouched hunter (recoils hard when blinded by flashlight!)
      const turboMul = state.activeMutators && state.activeMutators.turbo_horrors ? 1.28 : 1.0;
      const sp = (52 + Math.min(20, state.dungeon.floorNum * 0.32)) * turboMul;
      moveWithCollision(room, e, (dx / dist) * sp * dt, (dy / dist) * sp * dt, 8, true);
    } else if (e.type === "duller") {
      // Backrooms Duller: Weeping-Angel style — glides ONLY when your back is turned!
      const toE = Math.atan2(e.y - pl.y, e.x - pl.x);
      let lookDiff = toE - beamAim;
      while (lookDiff > Math.PI) lookDiff -= Math.PI * 2;
      while (lookDiff < -Math.PI) lookDiff += Math.PI * 2;
      const playerLookingAt = Math.abs(lookDiff) < 0.72 && dist < 145;
      if (!playerLookingAt) {
        const sp = 54 + Math.min(20, state.dungeon.floorNum * 0.28);
        moveWithCollision(room, e, (dx / dist) * sp * dt, (dy / dist) * sp * dt, 8, false);
      }
    } else if (e.type === "faceling") {
      // Backrooms Faceling: wanders calmly until startled up close, then rushes!
      if (!e.awake) {
        if (dist < 56) e.awake = true;
        else {
          const wanderA = Math.sin(state.elapsed * 0.8 + e.phase) * Math.PI;
          moveWithCollision(room, e, Math.cos(wanderA) * 18 * dt, Math.sin(wanderA) * 18 * dt, 8, true);
        }
      } else {
        const sp = 48 + Math.min(18, state.dungeon.floorNum * 0.25);
        moveWithCollision(room, e, (dx / dist) * sp * dt, (dy / dist) * sp * dt, 8, true);
      }
    } else if (e.type === "wretch") {
      // Backrooms Wretch / Insanity: relentless hunter that drains Sanity on contact!
      const sp = 56 + Math.min(22, state.dungeon.floorNum * 0.30);
      const zig = Math.sin(state.elapsed * 7 + e.phase) * 0.28;
      const nx = dx / dist;
      const ny = dy / dist;
      moveWithCollision(room, e, (nx - ny * zig) * sp * dt, (ny + nx * zig) * sp * dt, 8, true);
    } else {
      // Deathmoth (phantom) glides through walls
      const sp = 35 + Math.min(22, state.dungeon.floorNum * 0.3);
      const sway = Math.sin(state.elapsed * 3.5 + e.phase) * 0.45;
      const nx = dx / dist;
      const ny = dy / dist;
      e.x = Math.max(12, Math.min(ROOM_W - 12, e.x + (nx - ny * sway) * sp * dt));
      e.y = Math.max(12, Math.min(ROOM_H - 12, e.y + (ny + nx * sway) * sp * dt));
    }

    if (distToPl < 14 && pl.invuln <= 0) {
      damagePlayer(1);
      if (e.type === "wretch") pl.sanity = Math.max(0, pl.sanity - 12);
    }
  }

  // Update Watcher Static Orbs
  for (let i = room.projectiles.length - 1; i >= 0; i--) {
    const orb = room.projectiles[i];
    orb.life -= dt;
    orb.x += orb.vx * dt;
    orb.y += orb.vy * dt;
    if (orb.life <= 0 || orb.x < 4 || orb.x > ROOM_W - 4 || orb.y < 4 || orb.y > ROOM_H - 4) {
      room.projectiles.splice(i, 1);
      continue;
    }
    if (Math.hypot(orb.x - pl.x, orb.y - pl.y) < 11 && pl.invuln <= 0) {
      room.projectiles.splice(i, 1);
      damagePlayer(1);
    }
  }

  if (closestPhantom < 95) {
    state.tearBoost = Math.max(state.tearBoost, (1 - closestPhantom / 95) * 0.4);
  }

  // Update THE GIANT APEX STALKER across the level!
  updateApexStalker(dt);

  // Ripples, pulses, trails, particles
  for (let i = room.ripples.length - 1; i >= 0; i--) {
    const rp = room.ripples[i];
    rp.age += dt;
    rp.r += dt * 16;
    if (rp.age >= rp.life) room.ripples.splice(i, 1);
  }
  for (let i = state.pulses.length - 1; i >= 0; i--) {
    state.pulses[i].age += dt;
    if (state.pulses[i].age >= state.pulses[i].life) state.pulses.splice(i, 1);
  }
  for (let i = state.trails.length - 1; i >= 0; i--) {
    state.trails[i].alpha -= dt * 4.5;
    if (state.trails[i].alpha <= 0) state.trails.splice(i, 1);
  }
  // PHASE 2: Static Lightning Anomaly periodic flash + free light top-up & Confetti physics!
  if (state.dungeon && state.dungeon.anomaly && state.dungeon.anomaly.id === "static_lightning") {
    state.lightningCd = (state.lightningCd || 7.5) - dt;
    if (state.lightningCd <= 0) {
      state.lightningCd = 7.5;
      state.flash = Math.max(state.flash, 0.32);
      pl.battery = Math.min(100, pl.battery + 22);
      spawnPopup(pl.x, pl.y - 18, "⚡ STATIC +22% LITE", "#ffe848");
    }
  }
  for (let i = state.confettiBurst.length - 1; i >= 0; i--) {
    const c = state.confettiBurst[i];
    c.age += dt;
    c.x += c.vx * dt + Math.sin(state.elapsed * 8 + i) * 16 * dt;
    c.y += c.vy * dt;
    if (c.age >= c.life) state.confettiBurst.splice(i, 1);
  }

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.age += dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vx *= 0.92;
    pt.vy *= 0.92;
    if (pt.age >= pt.life) state.particles.splice(i, 1);
  }
}

function render(time) {
  bufCtx.setTransform(HD_SCALE, 0, 0, HD_SCALE, 0, 0);
  bufCtx.imageSmoothingEnabled = true;
  bufCtx.imageSmoothingQuality = "high";
  bufCtx.clearRect(0, 0, BASE_W, BASE_H);

  if (state.crawlVent && state.crawlVent.active) {
    renderCrawlVent(bufCtx, BASE_W, BASE_H, state.crawlVent, state, time);
  } else if (state.transition && state.prevRoom) {
    const p = state.transition.progress;
    const ease = 1 - Math.pow(1 - p, 3);
    const ox = -state.transition.dx * BASE_W * ease;
    const oy = -state.transition.dy * BASE_H * ease;
    state.drawPlayerInThisRoom = false;
    renderRoomLayer(bufCtx, state.prevRoom, time, sprites, state, ox, oy);
    state.drawPlayerInThisRoom = true;
    renderRoomLayer(
      bufCtx,
      state.currentRoom,
      time,
      sprites,
      state,
      ox + state.transition.dx * BASE_W,
      oy + state.transition.dy * BASE_H
    );
  } else {
    state.drawPlayerInThisRoom = true;
    const skX = state.shake > 0.1 ? (Math.random() - 0.5) * state.shake * 1.4 : 0;
    const skY = state.shake > 0.1 ? (Math.random() - 0.5) * state.shake * 1.4 : 0;
    renderRoomLayer(bufCtx, state.currentRoom, time, sprites, state, skX, skY);
  }

  // Never accidentally enter vertical portrait mode when the screen is widescreen/landscape!
  const isPortraitFull =
    touchInput.active &&
    window.innerHeight > window.innerWidth * 1.05 &&
    glCanvas.clientHeight > glCanvas.clientWidth * 1.08;

  if (isPortraitFull) {
    // True Dedicated-Deck Vertical Handheld CRT (ZERO top gap & ZERO controls covering the action!)
    const cw = Math.max(1, glCanvas.clientWidth);
    const ch = Math.max(1, glCanvas.clientHeight);
    const aspect = Math.max(1.25, Math.min(2.35, ch / cw));
    const portW = 240;
    const portH = Math.round(portW * aspect);
    if (portCanvas.width !== portW * HD_SCALE || portCanvas.height !== portH * HD_SCALE) {
      portCanvas.width = portW * HD_SCALE;
      portCanvas.height = portH * HD_SCALE;
    }
    portCtx.setTransform(HD_SCALE, 0, 0, HD_SCALE, 0, 0);
    portCtx.imageSmoothingEnabled = true;
    portCtx.imageSmoothingQuality = "high";

    // Measure actual live top utility pills & bottom thumb controls in portCanvas coordinates!
    const canvasRect = glCanvas.getBoundingClientRect();
    const scaleY = portH / Math.max(1, canvasRect.height);
    const topBarEl = document.querySelector(".touch-topbar");
    const rightWingEl = document.querySelector(".touch-right-wing");
    const leftWingEl = document.querySelector(".touch-left-wing");

    let topBarBot = 16;
    if (topBarEl) {
      const r = topBarEl.getBoundingClientRect();
      if (r.height > 0) topBarBot = Math.ceil((r.bottom - canvasRect.top) * scaleY);
    }
    let controlsTop = portH - 84;
    let controlsTopCss = canvasRect.bottom - 160;
    if (rightWingEl && leftWingEl) {
      const rr = rightWingEl.getBoundingClientRect();
      const lr = leftWingEl.getBoundingClientRect();
      const minTopPx = Math.min(rr.height > 0 ? rr.top : canvasRect.bottom, lr.height > 0 ? lr.top : canvasRect.bottom);
      if (minTopPx < canvasRect.bottom) {
        controlsTopCss = minTopPx;
        controlsTop = Math.floor((minTopPx - canvasRect.top) * scaleY);
      }
    }
    // Keep the Retina #crt-dialog docked cleanly right above the bottom controller deck!
    syncDialogUI(window.innerHeight - controlsTopCss + 10);

    const hudTopY = Math.max(14, Math.min(44, topBarBot + 3));
    const hasStrip =
      (state.dog && (state.dog.rescued || state.dog.treats > 0)) ||
      (state.upgrades && (state.upgrades.spring_boots || state.upgrades.sonic_soda || state.upgrades.uv_lens));
    const hudH = hasStrip ? 50 : 39;
    const viewTop = hudTopY + hudH + 2;
    const deckTopY = Math.max(viewTop + 132, Math.min(portH - 58, controlsTop - 4));
    const viewH = Math.max(132, deckTopY - viewTop);

    // Fill top bezel & dedicated bottom handheld controller faceplate
    const bgCol = (state.currentRoom && state.currentRoom.palette && state.currentRoom.palette.outerBg) || "#0b0912";
    portCtx.fillStyle = "#08070d";
    portCtx.fillRect(0, 0, portW, portH);
    portCtx.fillStyle = bgCol;
    portCtx.fillRect(0, viewTop, portW, viewH);

    // Fit the FULL vertical room (north door to south door, top Silo hatch to flooded basin!)
    // cleanly inside [viewTop .. deckTopY] at 1:1 aspect ratio so NOTHING is ever covered by buttons!
    const srcY = 16;
    const srcH = 256; // full playable room + north/south walls (strips only empty outer black margin)
    const fitScale = viewH / srcH;
    const srcW = Math.max(184, Math.min(BASE_W, Math.round(portW / fitScale)));

    const targetCamX = Math.max(0, Math.min(BASE_W - srcW, ROOM_OX + state.player.x - srcW / 2));
    if (state.transition) {
      portraitCam.x = targetCamX;
    } else {
      portraitCam.x += (targetCamX - portraitCam.x) * 0.2;
    }
    const camX = Math.max(0, Math.min(BASE_W - srcW, Math.round(portraitCam.x)));
    lastPortraitTransform = { camX, srcY, srcW, srcH, viewTop, viewH, portW, portH };

    portCtx.imageSmoothingEnabled = true;
    if (state.crawlVent && state.crawlVent.active) {
      portCtx.save();
      portCtx.translate(0, viewTop);
      renderCrawlVent(portCtx, portW, viewH, state.crawlVent, state, time);
      portCtx.restore();
    } else {
      portCtx.drawImage(
        bufCanvas,
        camX * HD_SCALE, srcY * HD_SCALE, srcW * HD_SCALE, srcH * HD_SCALE,
        0, viewTop, portW, viewH
      );
    }

    // Dedicated sleek Trinitron dark controller deck BELOW the game viewport
    const deckGrad = portCtx.createLinearGradient(0, deckTopY, 0, portH);
    deckGrad.addColorStop(0, "#151320");
    deckGrad.addColorStop(0.18, "#0d0b14");
    deckGrad.addColorStop(1, "#07060b");
    portCtx.fillStyle = deckGrad;
    portCtx.fillRect(0, deckTopY, portW, portH - deckTopY);

    // Crisp phosphor screen rim lines framing the unobstructed game screen
    portCtx.fillStyle = "rgba(124, 240, 255, 0.26)";
    portCtx.fillRect(0, viewTop, portW, 1);
    portCtx.fillStyle = "rgba(255, 202, 86, 0.34)";
    portCtx.fillRect(0, deckTopY, portW, 1);

    // Crisp portrait-native CRT OSD (HUD hugs right under top pills; subtitles render in crisp Retina DOM!)
    renderPortraitCRTOSD(portCtx, state, time, portW, portH, { hudTopY, viewTop, deckTopY });
    if (!(state.crawlVent && state.crawlVent.active)) {
      drawVcrOsdOverlay(portCtx, state, time, 0, viewTop, portW, viewH);
      drawFloorChyronOSD(portCtx, state, time, 0, viewTop, portW, viewH);
      drawRatingsOverdriveOSD(portCtx, state, time, 0, viewTop, portW, viewH);
    }

    // Lighter blur & chroma split on small vertical mobile screens so HUD & pixel art stay razor-sharp!
    const savedBlur = crt.params.edgeBlur;
    const savedChroma = crt.params.chroma;
    crt.params.edgeBlur = savedBlur * 0.42;
    crt.params.chroma = savedChroma * 0.45;
    const vcr = state.vcr || {};
    crt.render(portCanvas, time, state.tearBoost, state.flash, 0.16, vcr.rewindFx || 0, vcr.degaussFx || 0, vcr.powerFx ?? 1.0);
    capturePendingCamcorderSnap(glCanvas, state);
    crt.params.edgeBlur = savedBlur;
    crt.params.chroma = savedChroma;
  } else {
    if (!(state.crawlVent && state.crawlVent.active)) {
      renderCRTOSD(bufCtx, state, time);
      drawVcrOsdOverlay(bufCtx, state, time, ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);
      drawFloorChyronOSD(bufCtx, state, time, ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);
      drawRatingsOverdriveOSD(bufCtx, state, time, ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);
    }
    const vcr = state.vcr || {};
    if (outCanvas.width !== bufCanvas.width || outCanvas.height !== bufCanvas.height) {
      outCtx.imageSmoothingEnabled = outCanvas.width >= BASE_W * HD_SCALE;
      outCtx.clearRect(0, 0, outCanvas.width, outCanvas.height);
      outCtx.drawImage(bufCanvas, 0, 0, outCanvas.width, outCanvas.height);
      crt.render(outCanvas, time, state.tearBoost, state.flash, 1.0, vcr.rewindFx || 0, vcr.degaussFx || 0, vcr.powerFx ?? 1.0);
    } else {
      crt.render(bufCanvas, time, state.tearBoost, state.flash, 1.0, vcr.rewindFx || 0, vcr.degaussFx || 0, vcr.powerFx ?? 1.0);
    }
    capturePendingCamcorderSnap(glCanvas, state);
  }

  if (touchInput.active) {
    syncTouchUI();
  } else if (btnBezelDegauss && state.vcr) {
    const degReady = (state.vcr.degaussCd || 0) <= 0.05;
    btnBezelDegauss.classList.toggle("degauss-ready", degReady);
    btnBezelDegauss.textContent = degReady ? "[◎] DEGAUSS [G]" : `[◎] COIL ${Math.ceil(state.vcr.degaussCd)}s`;
  }
  if (lastDialogVisible && crtDialogPortraitEl) {
    const isTypingNow = (state.dialogCharPos || 0) < (state.dialogPlainLen || 0);
    drawDialogPortrait(crtDialogPortraitEl, state.subtitleSpeaker || "hazmat", time, isTypingNow, state.dialogMood || "normal");
  }
  if (state.storyCard && descentCanvasEl) {
    const desc = state.storyCard.descent || {};
    drawDescentScene(descentCanvasEl, desc.anim || "vhs_warp", time);
  }
  if (state.mapOpen) {
    renderFloorBlueprint(document.getElementById("floor-map-canvas"), state, time);
  }
  if (state.intro && state.intro.active) {
    if (state.intro.isFlashback) {
      const slides = state.intro.slides || [];
      drawFlashbackScene(introCanvasEl, slides[state.intro.slideIdx] || slides[0], time);
    } else {
      drawIntroScene(introCanvasEl, state.intro.slideIdx, time);
    }
  }
}

// --- Input, Pause Menu, CRT Tuner & Native iOS Multi-Touch Controller ---
const pauseOverlay = document.getElementById("pause-overlay");
const btnPause = document.getElementById("btn-pause");
const btnResume = document.getElementById("btn-resume");
const btnReplayTut = document.getElementById("btn-replay-tut");
const btnPauseTouch = document.getElementById("btn-pause-touch");
const btnPauseTuner = document.getElementById("btn-pause-tuner");
const btnPauseMute = document.getElementById("btn-pause-mute");
const btnPauseNew = document.getElementById("btn-pause-new");

const tunerPanel = document.getElementById("tuner-panel");
const btnTuner = document.getElementById("btn-tuner");
const btnClose = document.getElementById("tuner-close");
const btnMute = document.getElementById("btn-mute");
const btnSeed = document.getElementById("btn-seed");

// Touch Deck Elements
const stickZone = document.getElementById("stick-zone");
const stickNub = document.getElementById("stick-nub");
const stickCaption = document.getElementById("stick-caption");
const btnTouchPulse = document.getElementById("btn-touch-pulse");
const btnTouchDash = document.getElementById("btn-touch-dash");
const tDashMain = document.getElementById("t-dash-main");
const tDashSub = document.getElementById("t-dash-sub");
const btnTouchUse = document.getElementById("btn-touch-use");
const tUseMain = document.getElementById("t-use-main");
const tUseSub = document.getElementById("t-use-sub");
const btnTouchTreat = document.getElementById("btn-touch-treat");
const tTreatMain = document.getElementById("t-treat-main");
const tTreatSub = document.getElementById("t-treat-sub");
const btnTouchLight = document.getElementById("btn-touch-light");
const tLightFill = document.getElementById("t-light-fill");
const tLightMain = document.getElementById("t-light-main");
const tLightSub = document.getElementById("t-light-sub");
const tBtnPause = document.getElementById("t-btn-pause");
const tBtnTuner = document.getElementById("t-btn-tuner");
const tBtnLvlPrev = document.getElementById("t-btn-lvl-prev");
const tBtnLvlNext = document.getElementById("t-btn-lvl-next");
const tBtnMute = document.getElementById("t-btn-mute");
const tBtnRew = document.getElementById("t-btn-rew");
const btnBezelDegauss = document.getElementById("btn-bezel-degauss");
const mBtnDegauss = document.getElementById("m-btn-degauss");
const mBtnRew = document.getElementById("m-btn-rew");

function getVcrHelpers() {
  return { spawnPopup, showSubtitle, triggerHaptic, awardTickets, awardTokens, syncSkillBadges };
}

function getAddictionHelpers() {
  return {
    spawnPopup,
    spawnParticles,
    spawnConfettiBurst,
    triggerHaptic,
    awardTokens,
    awardTickets,
    openVhsDraft,
    openSkillUpgrade: (pts = 1, autoOpen = true) => {
      const granted = grantSkillPoint(state, pts, audio, getVcrHelpers());
      if (granted && autoOpen) openSkillTree();
    },
    onBonusEnemyKill: (e) => {
      const skm = getSkillMods(state);
      if (skm.dashResetOnKo && state.player) state.player.dashCd = 0;
      addCombo(1, e.x, e.y);
      boostVcrRewindCharge(state, 0.22);
      awardTokens(1, e.x + 6, e.y);
      awardTickets(2);
      addScore(220);
    },
  };
}

function doTapeRewind() {
  const ok = triggerTapeRewind(state, audio, getVcrHelpers());
  if (ok && state.player) addViewers(state, 650, "TAPE REWIND", state.player.x, state.player.y, audio, getAddictionHelpers());
  return ok;
}

function doDegaussWave(freeTrigger = false) {
  const ok = triggerDegaussWave(state, audio, getVcrHelpers(), freeTrigger);
  if (ok && state.player) addViewers(state, 550, "DEGAUSS", state.player.x, state.player.y, audio, getAddictionHelpers());
  return ok;
}

const stickRing = stickZone ? stickZone.querySelector(".stick-ring") : null;
let stickOriginX = 0;
let stickOriginY = 0;

function resetStickState() {
  touchInput.stickPointerId = null;
  touchInput.stickTouchId = null;
  touchInput.stickX = 0;
  touchInput.stickY = 0;
  if (stickNub) stickNub.style.transform = "translate3d(0, 0, 0)";
  if (stickRing) stickRing.style.transform = "translate3d(0, 0, 0)";
  if (stickZone) stickZone.classList.remove("active");
}

function resetCrankState() {
  touchInput.crankPointerId = null;
  touchInput.crankTouchId = null;
  touchInput.cranking = false;
  if (btnTouchLight) btnTouchLight.classList.remove("pressed", "cranking");
}

function resetTouchState() {
  resetStickState();
  resetCrankState();
}

function applyTouchMode(mode) {
  touchInput.mode = mode;
  const isTouchDevice =
    window.matchMedia("(pointer: coarse)").matches ||
    "ontouchstart" in window ||
    navigator.maxTouchPoints > 0;
  const enable = mode === "on" || (mode === "auto" && isTouchDevice);
  touchInput.active = enable;
  document.body.classList.toggle("touch-mode", enable);
  state.tutorial.steps = enable ? TOUCH_TUTORIAL_STEPS : TUTORIAL_STEPS;
  if (btnPauseTouch) {
    btnPauseTouch.textContent = `TOUCH: ${mode.toUpperCase()}`;
  }
  if (!enable) resetTouchState();
  // Re-fit WebGL CRT canvas cleanly after layout shift
  requestAnimationFrame(() => crt.resize());
}

function syncTouchUI() {
  const pl = state.player;
  const room = state.currentRoom;
  if (!pl || !room) return;

  if (stickCaption) {
    stickCaption.textContent = room.mode === "sidescroll" ? "RUN / CLIMB" : "MOVE";
  }

  // Context-Smart DASH -> JUMP Button in 2D Silo Rooms (dedicated right-thumb Jump & Ladder-Leap!)
  if (btnTouchDash && tDashMain && tDashSub) {
    const isSilo = room.mode === "sidescroll";
    btnTouchDash.classList.toggle("silo-jump", isSilo);
    if (isSilo) {
      tDashMain.textContent = "JUMP";
      tDashSub.textContent = pl.onLadder
        ? "OFF LADDER"
        : state.upgrades.spring_boots
          ? "2x SPRING"
          : "TAP JUMP";
    } else {
      tDashMain.textContent = "DASH";
      tDashSub.textContent = "PITFALL";
    }
  }

  // Live Crank Light Gauge on the Hold button!
  if (tLightFill && btnTouchLight) {
    const pct = Math.max(0, Math.min(100, Math.round(pl.battery)));
    tLightFill.style.width = `${pct}%`;
    btnTouchLight.classList.toggle("cranking", pl.cranking);
    if (tLightMain) {
      tLightMain.textContent = pl.cranking
        ? (pct >= 99 ? "LIGHT MAX 100%!" : `CRANKING ${pct}%`)
        : `HOLD LIGHT (${pct}%)`;
    }
    if (tLightSub) {
      tLightSub.textContent = pl.cranking ? "HOLD TO SUSTAIN" : "HOLD 2s FOR MAX";
    }
  }

  // Contextual USE button lights up when near Upgrade Pedestal, Rescue, Exit CRT TV, or Terminal!
  if (btnTouchUse && tUseMain && tUseSub) {
    let ready = false;
    let main = "USE";
    let sub = state.dog.rescued ? "TV / PUP" : "TV / LOG";
    if (room.miloCamp && Math.hypot(pl.x - room.miloCamp.x, pl.y - room.miloCamp.y) < 58) {
      ready = true; main = "TALK!"; sub = "MILO CAMP";
    } else if (room.sweepsTerminal && !room.sweepsTerminal.used && !room.sweepsTerminal.active && Math.hypot(pl.x - room.sweepsTerminal.x, pl.y - room.sweepsTerminal.y) < 54) {
      ready = true; main = "SWEEPS!"; sub = "10s JACKPOT";
    } else if (room.miloWalkman && Math.hypot(pl.x - room.miloWalkman.x, pl.y - room.miloWalkman.y) < 52) {
      ready = true; main = "PLAY!"; sub = "WALKMAN";
    } else if (room.fakeExitTv && !room.fakeExitTv.smashed && Math.hypot(pl.x - room.fakeExitTv.x, pl.y - room.fakeExitTv.y) < 58) {
      ready = true; main = "EXIT TV?"; sub = "INSPECT";
    } else if (room.gary && Math.hypot(pl.x - room.gary.x, pl.y - room.gary.y) < 58) {
      ready = true; main = "TALK!"; sub = "GARY";
    } else if (room.paIntercom && Math.hypot(pl.x - room.paIntercom.x, pl.y - room.paIntercom.y) < 58) {
      ready = true; main = "PA CALL"; sub = "INTERCOM";
    } else if (room.lobbyNote && Math.hypot(pl.x - room.lobbyNote.x, pl.y - room.lobbyNote.y) < 58) {
      ready = true; main = "READ!"; sub = "MILO NOTE";
    } else if (room.megCamp && Math.hypot(pl.x - room.megCamp.x, pl.y - room.megCamp.y) < 58) {
      ready = true; main = room.megCamp.used ? "CAMP" : "ESPRESSO!"; sub = "M.E.G. CAMP";
    } else if (room.steamValve && Math.hypot(pl.x - room.steamValve.x, pl.y - room.steamValve.y) < 58) {
      ready = true; main = room.steamValve.cooldown > 0 ? "WAIT" : "BLAST!"; sub = "STEAM VALVE";
    } else if (room.teslaCoil && Math.hypot(pl.x - room.teslaCoil.x, pl.y - room.teslaCoil.y) < 58) {
      ready = true; main = room.teslaCoil.cooldown > 0 ? "WAIT" : "ZAP!"; sub = "TESLA COIL";
    } else if (room.copier && Math.hypot(pl.x - room.copier.x, pl.y - room.copier.y) < 58) {
      ready = true; main = room.copier.printsLeft > 0 ? "PRINT!" : "EMPTY"; sub = "COPIER";
    } else if (room.hotelBell && Math.hypot(pl.x - room.hotelBell.x, pl.y - room.hotelBell.y) < 58) {
      ready = true; main = room.hotelBell.dingsLeft > 0 ? "DING!" : "QUIET"; sub = "CONCIERGE";
    } else if (room.circuitRelay && Math.hypot(pl.x - room.circuitRelay.x, pl.y - room.circuitRelay.y) < 52) {
      ready = true; main = "FLIP!"; sub = "RELAY";
    } else if (room.circuitVault && Math.hypot(pl.x - room.circuitVault.x, pl.y - room.circuitVault.y) < 54) {
      ready = true; main = "OPEN!"; sub = "VAULT";
    } else if (room.upgradeGate && !room.upgradeGate.opened && Math.hypot(pl.x - room.upgradeGate.x, pl.y - room.upgradeGate.y) < 54) {
      ready = true; main = "CHECK"; sub = room.upgradeGate.badge;
    } else if (room.serviceLift && Math.hypot(pl.x - room.serviceLift.x, pl.y - room.serviceLift.y) < 52) {
      ready = true; main = "LIFT"; sub = "SERVICE";
    } else if (room.slotMachine && Math.hypot(pl.x - room.slotMachine.x, pl.y - room.slotMachine.y) < 58) {
      ready = true;
      main = room.slotMachine.spinning ? "SPINNING" : `SPIN ${room.slotMachine.cost}¢`;
      sub = `CRT-777 (${state.tokens}¢)`;
    } else if (room.vendingMachine && Math.hypot(pl.x - room.vendingMachine.x, pl.y - room.vendingMachine.y) < 58) {
      ready = true;
      main = `VEND ${room.vendingMachine.cost}¢`;
      sub = `YOU HAVE ${state.tokens}¢`;
    } else if (room.payphone && Math.hypot(pl.x - room.payphone.x, pl.y - room.payphone.y) < 58) {
      ready = true;
      main = room.payphone.answered ? "RECALL" : "ANSWER!";
      sub = "PAYPHONE";
    } else if (room.animeShrine && (() => {
      const sh = room.animeShrine;
      const cands = [{ k: "shrine", d: Math.hypot(pl.x - sh.shrineX, pl.y - sh.shrineY), maxD: 56, main: "INSPECT!", sub: "EVA-01" }];
      if (sh.coolers) cands.push({ k: "cooler", d: Math.hypot(pl.x - sh.coolers.x, pl.y - sh.coolers.y), maxD: 46, main: "DRINK!", sub: "ORANGE LCL" });
      if (sh.katanaRack) cands.push({ k: "katana", d: Math.hypot(pl.x - sh.katanaRack.x, pl.y - sh.katanaRack.y), maxD: 46, main: "BLADE!", sub: "KATANA RACK" });
      if (sh.gachapon) cands.push({ k: "gacha", d: Math.hypot(pl.x - sh.gachapon.x, pl.y - sh.gachapon.y), maxD: 46, main: sh.gachapon.freeUsed ? "GACHA 2¢" : "FREE SPIN!", sub: "CAPSULE" });
      if (sh.scrolls) {
        for (const sc of sh.scrolls) cands.push({ k: "scroll", d: Math.hypot(pl.x - sc.x, pl.y - sc.y), maxD: 40, main: "CHECK!", sub: sc.tag });
      }
      const hit = cands.filter((c) => c.d < c.maxD).sort((a, b) => a.d - b.d)[0];
      if (hit) { ready = true; main = hit.main; sub = hit.sub; return true; }
      return false;
    })()) {
      // handled above
    } else if (room.brightOaks && (() => {
      const bo = room.brightOaks;
      const nb = bo.neighbors;
      const dFire = Math.hypot(pl.x - bo.fire.x, pl.y - bo.fire.y);
      const dMail = bo.mailbox ? Math.hypot(pl.x - bo.mailbox.x, pl.y - bo.mailbox.y) : 999;
      const dHwy = bo.hwySign ? Math.hypot(pl.x - bo.hwySign.x, pl.y - bo.hwySign.y) : 999;
      const dJuke = bo.jukebox ? Math.hypot(pl.x - bo.jukebox.x, pl.y - bo.jukebox.y) : 999;
      const hubReach = Math.max((state.meta && state.meta.bestFloor) || 0, (state.dungeon && state.dungeon.floorNum) || 0);
      const dMir = bo.mirror ? Math.hypot(pl.x - bo.mirror.x, pl.y - bo.mirror.y) : 999;
      const dDogH = bo.doghouse && (hubReach >= 3 || (state.dog && state.dog.rescued)) ? Math.hypot(pl.x - bo.doghouse.x, pl.y - bo.doghouse.y) : 999;
      const dSurf = bo.surfRack && hubReach >= 7 ? Math.hypot(pl.x - bo.surfRack.x, pl.y - bo.surfRack.y) : 999;
      const dTroph = bo.trophyCase && hubReach >= 10 ? Math.hypot(pl.x - bo.trophyCase.x, pl.y - bo.trophyCase.y) : 999;
      const dFat = nb?.fatGuy ? Math.hypot(pl.x - nb.fatGuy.x, pl.y - nb.fatGuy.y) : 999;
      const dBoy = nb?.fireBoy ? Math.hypot(pl.x - nb.fireBoy.x, pl.y - nb.fireBoy.y) : 999;
      const dBear = nb?.fireBoy && typeof nb.fireBoy.bearX === "number" ? Math.hypot(pl.x - nb.fireBoy.bearX, pl.y - nb.fireBoy.bearY) : 999;
      const dStr = nb?.streakGuy && nb.streakGuy.insideTimer <= 0 ? Math.hypot(pl.x - nb.streakGuy.x, pl.y - nb.streakGuy.y) : 999;
      const dStrDog = nb?.streakGuy && typeof nb.streakGuy.dogX === "number" ? Math.hypot(pl.x - nb.streakGuy.dogX, pl.y - nb.streakGuy.dogY) : 999;
      const dBl = nb?.blondGuy && nb.blondGuy.phase === "idle" ? Math.min(Math.hypot(pl.x - nb.blondGuy.x, pl.y - nb.blondGuy.y), Math.hypot(pl.x - nb.blondGuy.dogX, pl.y - nb.blondGuy.dogY)) : 999;
      const best = Math.min(dFire, dMail, dHwy, dJuke, dMir, dDogH, dSurf, dTroph, dFat, dBoy, dBear, dStr, dStrDog, dBl);
      if (best < 48) {
        ready = true;
        if (best === dMir) { main = "SUITS ◈"; sub = "WARDROBE"; }
        else if (best === dDogH) { main = "DOGHOUSE"; sub = "LV03 TROPHY"; }
        else if (best === dSurf) { main = "SURF 🌊"; sub = "LV07 TROPHY"; }
        else if (best === dTroph) { main = "TROPHIES"; sub = "LV10+ ★"; }
        else if (best === dMail) { main = bo.mailbox.opened ? "CHECK" : "MAIL ★"; sub = "MAILBOX"; }
        else if (best === dHwy) { main = "HONK!"; sub = "ROUTE 399"; }
        else if (best === dJuke) { main = "MUSIC ♪"; sub = "JUKEBOX"; }
        else if (best === dFire) { main = "FIRE!"; sub = "INSPECT"; }
        else if (best === dBear) { main = "BEAR!"; sub = "PET BEAR"; }
        else if (best === dStrDog) { main = "PET ♥"; sub = "GOOD BOY"; }
        else { main = "TALK!"; sub = "NEIGHBOR"; }
        return true;
      }
      return false;
    })()) {
      // handled above
    } else if (room.cursedShrine && Math.hypot(pl.x - room.cursedShrine.x, pl.y - room.cursedShrine.y) < 48) {
      ready = !room.cursedShrine.used;
      main = room.cursedShrine.used ? "SEALED" : "PACT ☠";
      sub = "CURSED VHS";
    } else if (room.noveltyProp && Math.hypot(pl.x - room.noveltyProp.x, pl.y - room.noveltyProp.y) < 48) {
      ready = true;
      main = "CHECK!";
      sub = room.noveltyProp.label.slice(0, 10);
    } else if (room.savePoint && Math.hypot(pl.x - room.savePoint.x, pl.y - room.savePoint.y) < 48) {
      ready = true;
      main = "SAVE!";
      sub = "CHECKPOINT";
    } else if (room.rescueDog && !room.rescueDog.rescued && Math.hypot(pl.x - room.rescueDog.x, pl.y - room.rescueDog.y) < 48) {
      ready = true;
      main = "PICK UP!";
      sub = "RESCUE PUP";
    } else if (room.easterEgg && Math.hypot(pl.x - room.easterEgg.x, pl.y - room.easterEgg.y) < 44) {
      ready = true;
      main = "SECRET!";
      sub = room.easterEgg.label.slice(0, 10);
    } else if (room.prismPad && Math.hypot(pl.x - room.prismPad.x, pl.y - room.prismPad.y) < 44) {
      ready = true;
      main = room.prismPad.kind === "iso" ? "3D WARP" : "SCALE";
      sub = room.prismPad.active ? "RESET" : "ACTIVATE";
    } else if (room.customFeat && room.customFeat.kind === "tremors_gulch" && room.customFeat.nest && !room.customFeat.nest.blown && Math.hypot(pl.x - room.customFeat.nest.x, pl.y - room.customFeat.nest.y) < 58) {
      const got = (state.dungeon && state.dungeon.tremorsBombsCollected) || 0;
      const need = (state.dungeon && state.dungeon.tremorsBombsNeeded) || 3;
      ready = got >= need && !room.customFeat.nest.planted;
      main = room.customFeat.nest.planted ? "RUN!!" : (got >= need ? "PLANT TNT!" : "NEST LOCKED");
      sub = room.customFeat.nest.planted ? "FUSE LIT" : `TNT ${got}/${need}`;
    } else if (room.exitPortal && !room.exitPortal.ritualActive && Math.hypot(pl.x - room.exitPortal.x, pl.y - room.exitPortal.y) < 54) {
      const ep = room.exitPortal;
      if (ep.insertedTapes < state.tapesCollected) {
        ready = true;
        main = "PLUG VHS!";
        sub = `TAPE ${ep.insertedTapes + 1}/${state.totalTapes}`;
      } else {
        main = "EXIT TV";
        sub = `NEED ${state.totalTapes - state.tapesCollected} VHS`;
      }
    } else if (room.terminal && Math.hypot(pl.x - room.terminal.x, pl.y - room.terminal.y) < 46) {
      ready = true;
      main = "READ";
      sub = "CRT LOG";
    }
    btnTouchUse.classList.toggle("ready", ready);
    tUseMain.textContent = main;
    tUseSub.textContent = sub;
  }

  // Highlight SHOP / PAUSE subtly whenever you have enough Arcade Tickets to buy a permanent Meta-Upgrade!
  const canUpgradeShop = META_UPGRADES.some((u) => {
    const r = (state.meta.ranks && state.meta.ranks[u.id]) || 0;
    return r < u.maxRank && (state.meta.tickets || 0) >= getMetaCost(u, r);
  });
  if (btnBezelShop) {
    btnBezelShop.textContent = canUpgradeShop ? `★ SHOP (${state.meta.tickets}★!)` : `★ SHOP (${state.meta.tickets || 0}★)`;
  }
  if (tBtnPause) {
    tBtnPause.textContent = canUpgradeShop ? "▌▌ PAUSE ★" : "▌▌ PAUSE";
  }
  // Live Auto-Degauss Readiness Indicator on Mobile PULSE Button!
  if (btnTouchPulse) {
    const skmPulse = getSkillMods(state);
    const coilReady = (pl.battery >= (skmPulse.degaussThreshold || 95) || (pl.maxLightGrace || 0) > 0) && (!state.vcr || (state.vcr.degaussCd || 0) <= 0.05);
    btnTouchPulse.classList.toggle("coil-ready", coilReady);
    const pSub = btnTouchPulse.querySelector("span");
    if (pSub) pSub.textContent = coilReady ? "COIL READY!" : "ATTACK";
  }
  if (state.vcr) {
    const rewReady = (state.vcr.charge || 0) >= 0.99;
    const degReady = (state.vcr.degaussCd || 0) <= 0.05;
    if (tBtnRew) {
      tBtnRew.classList.toggle("rew-ready", rewReady);
      tBtnRew.textContent = rewReady ? "<< REW" : `<< ${Math.round((state.vcr.charge || 0) * 100)}%`;
    }
    if (btnBezelDegauss) {
      btnBezelDegauss.classList.toggle("degauss-ready", degReady);
      btnBezelDegauss.textContent = degReady ? "[◎] DEGAUSS [G]" : `[◎] COIL ${Math.ceil(state.vcr.degaussCd)}s`;
    }
  }

  // Live Mysterious Treats / Poodle Button (ZERO spoilers before Level 03 rescue!)
  if (btnTouchTreat && tTreatMain && tTreatSub) {
    const dog = state.dog;
    if (!dog.rescued) {
      btnTouchTreat.classList.remove("active-light");
      btnTouchTreat.classList.toggle("dimmed", dog.treats === 0);
      tTreatMain.textContent = dog.treats > 0 ? `??? ×${dog.treats}` : "???";
      tTreatSub.textContent = dog.treats > 0 ? "MYST. TREAT" : "EMPTY";
    } else if (dog.assistTimer > 0) {
      btnTouchTreat.classList.add("active-light");
      btnTouchTreat.classList.remove("dimmed");
      tTreatMain.textContent = `ZOOM ${dog.assistTimer.toFixed(1)}s`;
      tTreatSub.textContent = `TREATS: ${dog.treats}`;
    } else if (dog.cooldown > 0) {
      btnTouchTreat.classList.remove("active-light");
      btnTouchTreat.classList.add("dimmed");
      tTreatMain.textContent = `REST ${Math.ceil(dog.cooldown)}s`;
      tTreatSub.textContent = `TREATS: ${dog.treats}`;
    } else {
      btnTouchTreat.classList.remove("active-light");
      btnTouchTreat.classList.toggle("dimmed", dog.treats === 0);
      tTreatMain.textContent = `TREAT (${dog.treats})`;
      tTreatSub.textContent = dog.treats > 0 ? "LIGHT+BOOST" : "NO TREATS";
    }
  }
}

function syncMuteLabels() {
  const txt = audio.muted ? "SFX: OFF" : "SFX: ON";
  btnMute.textContent = txt;
  if (btnPauseMute) btnPauseMute.textContent = txt;
  const mMute = document.getElementById("m-btn-mute");
  if (mMute) mMute.textContent = txt;
  if (tBtnMute) tBtnMute.textContent = audio.muted ? "MUTE" : "SFX";
}

function syncPauseMeta() {
  const cfg = state.dungeon && state.dungeon.levelConfig;
  const lvLabel = cfg ? `${cfg.code} ${cfg.name}` : "LV00 THE LOBBY";
  const subTxt = `${lvLabel} • ${state.tokens || 0}¢ • ★${(state.meta && state.meta.tickets) || 0}`;
  const dSub = document.getElementById("pause-desktop-sub");
  const mSub = document.getElementById("pause-mobile-sub");
  if (dSub) dSub.textContent = subTxt;
  if (mSub) mSub.textContent = subTxt;
  const bestFl = Math.max((state.dungeon && state.dungeon.floorNum) || 0, (state.meta && state.meta.bestFloor) || 0);
  const nextMs = getNextMilestone(bestFl);
  const msTxt = `BEST LV${String(bestFl).padStart(2, "0")} → NEXT GOAL: ${nextMs.tag} ${nextMs.title} (+${nextMs.reward}★)`;
  const dMs = document.getElementById("pause-milestone-desktop");
  const mMs = document.getElementById("pause-milestone-mobile");
  if (dMs) dMs.textContent = msTxt;
  if (mMs) mMs.textContent = msTxt;
  const bonusPct = getMutatorBonusPct(state.meta && state.meta.activeMutators);
  const btnPauseM = document.getElementById("btn-pause-mutators");
  const btnMobM = document.getElementById("m-btn-mutators");
  if (btnPauseM) btnPauseM.textContent = bonusPct > 0 ? `☠ CURSES (+${bonusPct}%★)` : "☠ CURSES";
  if (btnMobM) btnMobM.textContent = `☠ CURSES (+${bonusPct}%★)`;
}

function setPaused(val, silent = false) {
  const wasPaused = Boolean(state.paused);
  state.paused = val;
  if (pauseOverlay) pauseOverlay.classList.toggle("hidden", !val);
  if (!silent) {
    if (val && !wasPaused) {
      audio.playVhsPauseIn();
    } else if (!val && wasPaused) {
      audio.playVhsPlayResume();
    }
  }
  if (val) {
    keys.clear();
    rightMouseHeld = false;
    resetTouchState();
    toggleTuner(false, true);
    syncPauseCheckpointBtn();
    syncPauseMeta();
    syncSkillBadges();
  }
}

function toggleTuner(force, silent = false) {
  const wasHidden = tunerPanel.classList.contains("hidden");
  const show = typeof force === "boolean" ? force : wasHidden;
  tunerPanel.classList.toggle("hidden", !show);
  if (!silent && show !== !wasHidden) {
    if (show) audio.playVhsDeckClick();
    else audio.playVhsEject();
  }
  if (show && state.paused) {
    state.paused = false;
    if (pauseOverlay) pauseOverlay.classList.add("hidden");
  }
}

btnPause.addEventListener("click", () => {
  audio.unlock();
  if (state.mode === "title") state.mode = "playing";
  setPaused(!state.paused);
});
btnResume.addEventListener("click", () => setPaused(false));
btnReplayTut.addEventListener("click", () => {
  resetTutorial();
  setPaused(false);
});
if (btnPauseTouch) {
  btnPauseTouch.addEventListener("click", () => {
    const next = touchInput.mode === "auto" ? "on" : touchInput.mode === "on" ? "off" : "auto";
    applyTouchMode(next);
  });
}
btnPauseTuner.addEventListener("click", () => {
  setPaused(false);
  toggleTuner(true);
});
btnPauseMute.addEventListener("click", () => {
  audio.unlock();
  audio.setMuted(!audio.muted);
  syncMuteLabels();
});
btnPauseNew.addEventListener("click", () => {
  audio.unlock();
  state.mode = "playing";
  setPaused(false);
  startNewRun(state.dungeon.floorNum, Math.floor(Math.random() * 1e9));
});

const btnPauseShop = document.getElementById("btn-pause-shop");
const btnPauseCheckpoint = document.getElementById("btn-pause-checkpoint");
const btnPauseRestart = document.getElementById("btn-pause-restart");
const btnShopClose = document.getElementById("btn-shop-close");
const btnSummaryRetry = document.getElementById("btn-summary-retry");
const btnSummaryShop = document.getElementById("btn-summary-shop");
const btnSummaryFresh = document.getElementById("btn-summary-fresh");
const btnBezelShop = document.getElementById("btn-bezel-shop");

function syncPauseCheckpointBtn() {
  const mCp = document.getElementById("m-btn-checkpoint");
  const cp = state.checkpoint || loadCheckpoint();
  if (cp && typeof cp.level === "number") {
    const lbl = `↺ CHECKPOINT (LV${String(cp.level).padStart(2, "0")})`;
    if (btnPauseCheckpoint) {
      btnPauseCheckpoint.classList.remove("hidden");
      btnPauseCheckpoint.textContent = lbl;
    }
    if (mCp) {
      mCp.classList.remove("hidden");
      mCp.textContent = lbl;
    }
  } else {
    if (btnPauseCheckpoint) btnPauseCheckpoint.classList.add("hidden");
    if (mCp) mCp.classList.add("hidden");
  }
}

// Wire Dedicated Mobile Pause Menu Controls & Segmented Tabs!
const bindMobileProxy = (mobileId, desktopEl) => {
  const mEl = document.getElementById(mobileId);
  if (mEl && desktopEl) {
    mEl.addEventListener("click", () => desktopEl.click());
  }
};
document.querySelectorAll(".pm-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    const target = tab.dataset.pmTab;
    document.querySelectorAll(".pm-tab").forEach((t) => t.classList.toggle("active", t === tab));
    document.querySelectorAll(".pm-panel").forEach((p) => p.classList.toggle("hidden", p.dataset.pmPanel !== target));
  });
});
const skillTreeOverlay = document.getElementById("skill-tree-overlay");
const skillColumnsEl = document.getElementById("skill-columns");
const skillPointsBadgeEl = document.getElementById("skill-points-badge");
const skillSubEl = document.getElementById("skill-sub");
const btnSkillClose = document.getElementById("btn-skill-close");
const btnPauseSkills = document.getElementById("btn-pause-skills");

function renderSkillTreeUI() {
  if (!skillTreeOverlay || !skillColumnsEl) return;
  const sk = ensureSkillTree(state);
  skillTreeOverlay.classList.toggle("hidden", !sk.open);
  if (!sk.open) return;

  if (skillPointsBadgeEl) {
    skillPointsBadgeEl.textContent = sk.points > 0 ? `★ ${sk.points} PT${sk.points === 1 ? "" : "S"} READY` : "POINTS: 0";
  }
  if (skillSubEl) {
    skillSubEl.textContent = sk.points > 0
      ? "PICK A TRACK TO UPGRADE NOW — INSTANT STAT BOOST!"
      : "EARN +1 SKILL POINT EVERY FLOOR & ON COMBAT ROOM CLEARS!";
  }

  skillColumnsEl.innerHTML = "";
  for (const branch of SKILL_BRANCHES) {
    const rank = sk.ranks[branch.id] || 0;
    const maxed = rank >= branch.tiers.length;
    const canBuy = !maxed && sk.points > 0;
    const col = document.createElement("div");
    col.className = "skill-col";
    col.style.setProperty("--sk-col", branch.color);

    const nodesHtml = branch.tiers.map((tier, idx) => {
      const cls = idx < rank ? "unlocked" : idx === rank ? "next" : "locked";
      const mark = idx < rank ? "■" : idx === rank ? "▶" : "□";
      return `
        <div class="skill-node ${cls}">
          <div class="skill-node-title">${mark} LV${idx + 1} ${tier.name}</div>
          <div class="skill-node-desc">${tier.short}</div>
        </div>
      `;
    }).join("");

    col.innerHTML = `
      <div class="skill-col-head">
        <span class="skill-col-name">${branch.icon} ${branch.name}</span>
        <span class="skill-col-rank">${rank}/${branch.tiers.length}</span>
      </div>
      <div class="skill-col-stat">${branch.shortStat}</div>
      <div class="skill-nodes">${nodesHtml}</div>
      <button type="button" class="skill-up-btn" ${canBuy ? "" : "disabled"}>
        ${maxed ? "MAXED ★" : canBuy ? `▲ UPGRADE ${branch.name}` : "NEED 1 PT"}
      </button>
    `;

    const upBtn = col.querySelector(".skill-up-btn");
    if (upBtn) {
      upBtn.addEventListener("click", () => {
        if (investSkillBranch(state, branch.id, audio, getVcrHelpers())) {
          renderSkillTreeUI();
          syncSkillBadges();
          if (sk.points <= 0) {
            setTimeout(() => closeSkillTree(), 260);
          }
        }
      });
    }
    skillColumnsEl.appendChild(col);
  }
}

function syncSkillBadges() {
  const sk = ensureSkillTree(state);
  const pts = sk.points || 0;
  if (btnPauseSkills) {
    btnPauseSkills.textContent = pts > 0 ? `[▲] SKILLS (${pts}!)` : "[▲] SKILLS [K]";
  }
  const tBtnSkill = document.getElementById("t-btn-skill");
  if (tBtnSkill) {
    tBtnSkill.classList.toggle("hidden", pts <= 0);
    tBtnSkill.textContent = pts > 1 ? `▲ +${pts}` : "▲ SKILL";
  }
  const mSub = document.getElementById("m-skills-sub");
  if (mSub) {
    mSub.textContent = pts > 0 ? `★ ${pts} POINT${pts === 1 ? "" : "S"} READY!` : `SPD ${sk.ranks.speed} • LIT ${sk.ranks.light} • PLS ${sk.ranks.pulse}`;
  }
}

const tBtnSkillEl = document.getElementById("t-btn-skill");
if (tBtnSkillEl) {
  tBtnSkillEl.addEventListener("click", () => {
    audio.unlock();
    if (state.mode === "playing" && !state.dialogPaused && !state.storyCard) openSkillTree();
  });
}

function openSkillTree() {
  const sk = ensureSkillTree(state);
  sk.open = true;
  if (state.paused) setPaused(false, true);
  audio.playVhsDeckClick();
  renderSkillTreeUI();
  syncSkillBadges();
}

function closeSkillTree() {
  const sk = ensureSkillTree(state);
  if (!sk.open) return;
  sk.open = false;
  audio.playVhsEject();
  renderSkillTreeUI();
  syncSkillBadges();
}

if (btnSkillClose) btnSkillClose.addEventListener("click", closeSkillTree);
if (btnPauseSkills) btnPauseSkills.addEventListener("click", () => openSkillTree());

bindMobileProxy("m-btn-resume", btnResume);
bindMobileProxy("m-btn-skills", btnPauseSkills);
bindMobileProxy("m-btn-shop", btnPauseShop);
bindMobileProxy("m-btn-log", document.getElementById("btn-pause-log"));
bindMobileProxy("m-btn-archive", document.getElementById("btn-pause-archive"));
bindMobileProxy("m-btn-wardrobe", document.getElementById("btn-pause-wardrobe"));
bindMobileProxy("m-btn-mute", btnPauseMute);
const mBtnMapDirect = document.getElementById("m-btn-map");
if (mBtnMapDirect) mBtnMapDirect.addEventListener("click", () => { setPaused(false, true); openFloorMap(); });
bindMobileProxy("m-btn-intro", document.getElementById("btn-pause-intro"));
bindMobileProxy("m-btn-new", btnPauseNew);
bindMobileProxy("m-btn-tut", btnReplayTut);
bindMobileProxy("m-btn-checkpoint", btnPauseCheckpoint);
bindMobileProxy("m-btn-restart", btnPauseRestart);

if (btnPauseCheckpoint) {
  btnPauseCheckpoint.addEventListener("click", () => {
    audio.unlock();
    state.mode = "playing";
    setPaused(false);
    restoreFromCheckpoint();
  });
}
if (btnPauseRestart) {
  btnPauseRestart.addEventListener("click", () => {
    audio.unlock();
    clearAutoResume();
    state.dailyDate = null;
    state.mode = "playing";
    setPaused(false);
    startNewRun(0, Math.floor(Math.random() * 1e9), true);
    if (state.meta.ranks && state.meta.ranks.starter_tape) openVhsDraft(null, "vending");
    showSubtitle("* Fresh run started on Floor 00! (Your permanent Arcade Tickets & Shop unlocks are kept.)", 4.8, false);
  });
}

// ===== STEP 2, 4, 7, 8 UI CONTROLLERS: FLOOR MAP, VHS ARCHIVE, TITLE MENU, DAILY SEED, SHARE CARD & MOBILE ERGONOMICS =====
const titleOverlay = document.getElementById("title-overlay");
const titleResumeNote = document.getElementById("title-resume-note");
const btnTitleContinue = document.getElementById("btn-title-continue");
const btnTitleNew = document.getElementById("btn-title-new");
const btnTitleDaily = document.getElementById("btn-title-daily");
const btnTitleShop = document.getElementById("btn-title-shop");
const btnTitleArchive = document.getElementById("btn-title-archive");

const floorMapOverlay = document.getElementById("floor-map-overlay");
const floorMapCanvas = document.getElementById("floor-map-canvas");
const mapTitleEl = document.getElementById("map-title");
const btnMinimapHit = document.getElementById("btn-minimap-hit");
const btnBezelMap = document.getElementById("btn-bezel-map");
const btnPauseMap = document.getElementById("btn-pause-map");
const btnMapClose = document.getElementById("btn-map-close");
const tBtnMap = document.getElementById("t-btn-map");

const archiveOverlay = document.getElementById("archive-overlay");
const archiveGridEl = document.getElementById("archive-grid");
const archiveProgressEl = document.getElementById("archive-progress");
const btnPauseArchive = document.getElementById("btn-pause-archive");
const btnPauseLog = document.getElementById("btn-pause-log");
const btnArchiveClose = document.getElementById("btn-archive-close");
const btnTitleIntro = document.getElementById("btn-title-intro");
const btnTitleWardrobe = document.getElementById("btn-title-wardrobe");
const btnPauseWardrobe = document.getElementById("btn-pause-wardrobe");
const btnPauseIntro = document.getElementById("btn-pause-intro");
const wardrobeOverlay = document.getElementById("wardrobe-overlay");
const wardrobeGridEl = document.getElementById("wardrobe-grid");
const wardrobeSubEl = document.getElementById("wardrobe-sub");
const btnWardrobeClose = document.getElementById("btn-wardrobe-close");
const mutatorOverlay = document.getElementById("mutator-overlay");
const mutatorGridEl = document.getElementById("mutator-grid");
const mutatorBonusPill = document.getElementById("mutator-bonus-pill");
const btnTitleMutators = document.getElementById("btn-title-mutators");
const btnPauseMutators = document.getElementById("btn-pause-mutators");
const btnMobMutators = document.getElementById("m-btn-mutators");
const btnMutatorClose = document.getElementById("btn-mutator-close");
const introOverlay = document.getElementById("intro-overlay");
const introCanvasEl = document.getElementById("intro-canvas");
const introTagEl = document.getElementById("intro-tag");
const introTextEl = document.getElementById("intro-text");
const introDotsEl = document.getElementById("intro-dots");
const introHintEl = document.getElementById("intro-hint");
const btnIntroSkip = document.getElementById("btn-intro-skip");
const btnSummaryShare = document.getElementById("btn-summary-share");
const btnPauseLeftHand = document.getElementById("btn-pause-lefthand");
const btnPauseBtnSize = document.getElementById("btn-pause-btnsize");

function syncTitleOverlayUI() {
  if (!titleOverlay) return;
  const show = state.mode === "title" && !state.shopOpen && !state.wardrobeOpen && !state.mutatorOpen && !state.archiveOpen && !state.mapOpen && !(state.intro && state.intro.active);
  titleOverlay.classList.toggle("hidden", !show);
  if (!show) return;
  const curseBonus = getMutatorBonusPct(state.meta && state.meta.activeMutators);
  if (btnTitleMutators) {
    btnTitleMutators.textContent = curseBonus > 0 ? `☠ CURSES (+${curseBonus}% ★)` : "☠ CURSES (+0% ★)";
    btnTitleMutators.style.background = curseBonus > 0 ? "rgba(180, 26, 58, 0.36)" : "";
  }
  const auto = loadAutoResume();
  const cp = state.checkpoint || loadCheckpoint();
  const daily = getDailySeedInfo();
  const streak = (state.meta && state.meta.dailyStreak) || 0;
  if (btnTitleDaily) btnTitleDaily.textContent = streak > 0 ? `[~] DAILY SEED (${daily.dateStr}) • ${streak}D` : `[~] DAILY SEED (${daily.dateStr})`;
  if (auto) {
    if (btnTitleContinue) btnTitleContinue.textContent = `▶ RESUME LV${String(auto.floorNum).padStart(2, "0")} (${auto.roomId || "SAVED"})`;
    if (btnTitleNew) btnTitleNew.classList.remove("hidden");
    if (titleResumeNote) {
      titleResumeNote.classList.remove("hidden");
      titleResumeNote.textContent = `AUTO-SAVED MID-RUN • TAPES ${auto.tapesCollected || 0}/3 • ${auto.tokens || 0}¢`;
    }
  } else if (cp && cp.level >= 3) {
    if (btnTitleContinue) btnTitleContinue.textContent = `▶ CONTINUE CHECKPOINT (LV${String(cp.level).padStart(2, "0")})`;
    if (btnTitleNew) btnTitleNew.classList.remove("hidden");
    if (titleResumeNote) {
      titleResumeNote.classList.remove("hidden");
      titleResumeNote.textContent = `CHECKPOINT SAVED AT FLOOR ${String(cp.level).padStart(2, "0")}`;
    }
  } else {
    if (btnTitleContinue) btnTitleContinue.textContent = "▶ ENTER FLOOR 00";
    if (btnTitleNew) btnTitleNew.classList.add("hidden");
    if (titleResumeNote) titleResumeNote.classList.add("hidden");
  }
}

function openFloorMap() {
  if (state.mode !== "playing") return;
  state.mapOpen = true;
  if (state.paused) setPaused(false, true);
  audio.playVhsDeckClick();
  if (floorMapOverlay) floorMapOverlay.classList.remove("hidden");
  if (mapTitleEl && state.dungeon) {
    mapTitleEl.textContent = `${state.dungeon.levelConfig.code} ${state.dungeon.levelConfig.name} — BLUEPRINT`;
  }
  renderFloorBlueprint(floorMapCanvas, state, performance.now() / 1000);
}

function closeFloorMap() {
  state.mapOpen = false;
  audio.playVhsEject();
  if (floorMapOverlay) floorMapOverlay.classList.add("hidden");
}

function toggleFloorMap() {
  if (state.mapOpen) closeFloorMap();
  else openFloorMap();
}

function openArchive(defaultTab = null) {
  if (defaultTab) state.archiveTab = defaultTab;
  state.archiveOpen = true;
  if (state.paused) setPaused(false, true);
  audio.playVhsDeckClick();
  if (archiveOverlay) archiveOverlay.classList.remove("hidden");
  document.querySelectorAll("[data-arch-tab]").forEach((b) => b.classList.toggle("active", b.getAttribute("data-arch-tab") === state.archiveTab));
  syncTitleOverlayUI();
  renderArchiveGrid(archiveGridEl, archiveProgressEl, state.meta, state.archiveTab || "secrets", state.storyLog);
}

function syncIntroSlideUI() {
  const slides = (state.intro && state.intro.slides) || INTRO_SLIDES;
  const slide = slides[state.intro.slideIdx] || slides[0];
  if (introTagEl) introTagEl.textContent = slide.tag;
  if (introTextEl) introTextEl.textContent = slide.text.slice(0, Math.floor(state.intro.charPos));
  if (introDotsEl) {
    introDotsEl.textContent = slides.map((_, i) => (i === state.intro.slideIdx ? "●" : "○")).join(" ");
  }
  if (introHintEl) {
    introHintEl.textContent = state.intro.slideIdx >= slides.length - 1 ? "TAP / SPACE TO CONTINUE ▶" : "TAP / SPACE FOR NEXT ▶";
  }
}

function startOpeningIntro(onComplete = null, startSlide = 0) {
  state.intro = { active: true, slides: INTRO_SLIDES, isFlashback: false, slideIdx: startSlide, charPos: 0, blipCd: 0, onComplete };
  if (introOverlay) introOverlay.classList.remove("hidden");
  syncTitleOverlayUI();
  syncIntroSlideUI();
  drawIntroScene(introCanvasEl, startSlide, performance.now() / 1000);
  audio.playIntroChord(startSlide);
}

function startFlashbackTape(tapeId, onComplete = null) {
  const slides = FLASHBACK_TAPES[tapeId];
  if (!slides) return;
  const seenKey = `ext3_fb_${tapeId}`;
  try {
    if (localStorage.getItem(seenKey) === "1" && !onComplete) return;
    localStorage.setItem(seenKey, "1");
  } catch {}
  state.intro = { active: true, slides, isFlashback: true, slideIdx: 0, charPos: 0, blipCd: 0, onComplete };
  if (btnIntroSkip) btnIntroSkip.textContent = "SKIP TAPE >>";
  if (introOverlay) introOverlay.classList.remove("hidden");
  syncTitleOverlayUI();
  syncIntroSlideUI();
  drawFlashbackScene(introCanvasEl, slides[0], performance.now() / 1000);
  audio.playIntroChord(2);
}

function finishOpeningIntro() {
  const cb = state.intro && state.intro.onComplete;
  const wasFb = state.intro && state.intro.isFlashback;
  state.intro = { active: false, slides: INTRO_SLIDES, isFlashback: false, slideIdx: 0, charPos: 0, blipCd: 0, onComplete: null };
  if (introOverlay) introOverlay.classList.add("hidden");
  if (!wasFb) {
    try { localStorage.setItem(INTRO_SEEN_KEY, "1"); } catch {}
  }
  syncTitleOverlayUI();
  if (typeof cb === "function") cb();
}

function advanceOpeningIntro() {
  if (!state.intro || !state.intro.active) return;
  const slides = state.intro.slides || INTRO_SLIDES;
  const slide = slides[state.intro.slideIdx] || slides[0];
  if (state.intro.charPos < slide.text.length - 1) {
    state.intro.charPos = slide.text.length;
    if (introTextEl) introTextEl.textContent = slide.text;
    return;
  }
  if (state.intro.slideIdx < slides.length - 1) {
    state.intro.slideIdx += 1;
    state.intro.charPos = 0;
    syncIntroSlideUI();
    audio.playIntroChord(state.intro.slideIdx);
  } else {
    finishOpeningIntro();
  }
}

let activeWardrobeTab = "suits";

function renderWardrobeUI() {
  if (!wardrobeGridEl) return;
  const curSuit = (state.meta && state.meta.equippedSkin) || "classic";
  const curAura = (state.meta && state.meta.equippedAura) || "warm";
  if (wardrobeSubEl) {
    wardrobeSubEl.textContent = activeWardrobeTab === "suits"
      ? `SUIT COLORS • TICKET BANK: ★ ${state.meta.tickets || 0}`
      : `RUFFLES AURA UPGRADES • TICKET BANK: ★ ${state.meta.tickets || 0}`;
  }
  document.querySelectorAll("[data-ward-tab]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-ward-tab") === activeWardrobeTab);
    if (!btn._wardBound) {
      btn._wardBound = true;
      btn.addEventListener("click", () => {
        activeWardrobeTab = btn.getAttribute("data-ward-tab") || "suits";
        audio.playVhsDeckClick();
        renderWardrobeUI();
      });
    }
  });
  wardrobeGridEl.innerHTML = "";

  if (activeWardrobeTab === "auras") {
    for (const aura of RUFFLES_AURAS) {
      const unlocked = isAuraUnlocked(aura, state.meta);
      const equipped = curAura === aura.id;
      const canBuy = !unlocked && (state.meta.tickets || 0) >= aura.cost;
      const card = document.createElement("button");
      card.type = "button";
      card.className = `shop-item ${equipped ? "maxed" : (unlocked || canBuy) ? "affordable" : "locked"}`;
      card.style.setProperty("--shop-color", aura.color);
      card.innerHTML = `
        <div class="shop-item-top">
          <span class="shop-icon">🐾 ${aura.name}</span>
          <span class="shop-pips">${equipped ? "ACTIVE ★" : unlocked ? "OWNED" : `★ ${aura.cost}`}</span>
        </div>
        <div class="shop-desc">${aura.perk}</div>
        <div class="shop-cost">${equipped ? "EQUIPPED ★" : unlocked ? "TAP TO EQUIP" : canBuy ? `UNLOCK — ★ ${aura.cost}` : `NEED ★ ${aura.cost}`}</div>
      `;
      card.addEventListener("click", () => {
        if (unlocked) {
          state.meta.equippedAura = aura.id;
          saveMeta(state.meta);
          audio.playDogBark(true);
          renderWardrobeUI();
        } else if (canBuy) {
          state.meta.tickets -= aura.cost;
          state.meta.unlockedAuras = state.meta.unlockedAuras || {};
          state.meta.unlockedAuras[aura.id] = true;
          state.meta.equippedAura = aura.id;
          saveMeta(state.meta);
          audio.playShopBuy();
          renderWardrobeUI();
        } else {
          audio.playUiDenied();
        }
      });
      wardrobeGridEl.appendChild(card);
    }
    return;
  }

  for (const skin of HAZMAT_SKINS) {
    const unlocked = isSkinUnlocked(skin, state.meta);
    const equipped = curSuit === skin.id;
    const canBuy = !unlocked && (state.meta.tickets || 0) >= skin.cost;
    const card = document.createElement("button");
    card.type = "button";
    card.className = `shop-item ${equipped ? "maxed" : (unlocked || canBuy) ? "affordable" : "locked"}`;
    card.style.setProperty("--shop-color", skin.color);
    card.innerHTML = `
      <div class="shop-item-top">
        <span class="shop-icon">🧥 ${skin.name}</span>
        <span class="shop-pips">${equipped ? "ACTIVE ★" : unlocked ? "OWNED" : `★ ${skin.cost}`}</span>
      </div>
      <div class="shop-desc">${skin.unlockHint}</div>
      <div class="shop-cost">${equipped ? "EQUIPPED ★" : unlocked ? "TAP TO EQUIP" : canBuy ? `UNLOCK — ★ ${skin.cost}` : `NEED ★ ${skin.cost}`}</div>
    `;
    card.addEventListener("click", () => {
      if (unlocked) {
        state.meta.equippedSkin = skin.id;
        saveMeta(state.meta);
        audio.playPickup(true);
        renderWardrobeUI();
      } else if (canBuy) {
        state.meta.tickets -= skin.cost;
        state.meta.unlockedSkins = state.meta.unlockedSkins || {};
        state.meta.unlockedSkins[skin.id] = true;
        state.meta.equippedSkin = skin.id;
        saveMeta(state.meta);
        audio.playShopBuy();
        renderWardrobeUI();
      } else {
        audio.playUiDenied();
      }
    });
    wardrobeGridEl.appendChild(card);
  }
}

function openWardrobe() {
  state.wardrobeOpen = true;
  if (state.paused) setPaused(false, true);
  audio.playVhsDeckClick();
  if (wardrobeOverlay) wardrobeOverlay.classList.remove("hidden");
  syncTitleOverlayUI();
  renderWardrobeUI();
}

function closeWardrobe() {
  state.wardrobeOpen = false;
  audio.playVhsEject();
  if (wardrobeOverlay) wardrobeOverlay.classList.add("hidden");
  syncTitleOverlayUI();
}

function renderMutatorsUI() {
  if (!mutatorGridEl) return;
  state.meta.activeMutators = state.meta.activeMutators || {};
  const totalPct = getMutatorBonusPct(state.meta.activeMutators);
  if (mutatorBonusPill) mutatorBonusPill.textContent = `+${totalPct}% ★ BONUS`;
  mutatorGridEl.innerHTML = "";
  for (const m of CHALLENGE_MUTATORS) {
    const active = Boolean(state.meta.activeMutators[m.id]);
    const card = document.createElement("div");
    card.className = `shop-card${active ? " maxed" : ""}`;
    card.style.setProperty("--upg-color", m.color);
    card.innerHTML = `
      <div class="shop-card-top">
        <span class="shop-icon" style="color:${m.color}">${m.icon}</span>
        <span class="shop-name">${m.name}</span>
        <span class="shop-rank" style="color:${m.color}">+${m.bonusPct}% ★</span>
      </div>
      <div class="shop-desc">${m.desc}</div>
      <button type="button" class="shop-buy-btn" style="${active ? "background:rgba(220,38,76,0.38);border-color:#ff5278;color:#fff;" : ""}">${active ? "✓ CURSE ACTIVE (TAP TO REMOVE)" : `ENABLE CURSE (+${m.bonusPct}% ★)`}</button>
    `;
    card.querySelector(".shop-buy-btn").addEventListener("click", () => {
      state.meta.activeMutators[m.id] = !active;
      saveMeta(state.meta);
      audio.playVhsDeckClick();
      renderMutatorsUI();
      syncPauseMeta();
    });
    mutatorGridEl.appendChild(card);
  }
}

function openMutators() {
  state.mutatorOpen = true;
  if (state.paused) setPaused(false, true);
  audio.playVhsDeckClick();
  if (mutatorOverlay) mutatorOverlay.classList.remove("hidden");
  syncTitleOverlayUI();
  renderMutatorsUI();
}

function closeMutators() {
  state.mutatorOpen = false;
  audio.playVhsEject();
  if (mutatorOverlay) mutatorOverlay.classList.add("hidden");
  syncTitleOverlayUI();
  syncPauseMeta();
}

function closeArchive() {
  state.archiveOpen = false;
  audio.playVhsEject();
  if (archiveOverlay) archiveOverlay.classList.add("hidden");
  syncTitleOverlayUI();
}

function applyErgonomics() {
  const e = state.ergo || { leftHanded: false, btnSize: "std" };
  document.body.classList.toggle("left-handed", Boolean(e.leftHanded));
  document.body.classList.toggle("btn-compact", e.btnSize === "compact");
  document.body.classList.toggle("btn-large", e.btnSize === "large");
  if (btnPauseLeftHand) btnPauseLeftHand.textContent = `LEFT-HAND: ${e.leftHanded ? "ON" : "OFF"}`;
  if (btnPauseBtnSize) {
    const lbl = e.btnSize === "compact" ? "COMPACT" : e.btnSize === "large" ? "LARGE" : "STD";
    btnPauseBtnSize.textContent = `BTN SIZE: ${lbl}`;
  }
}

function launchFromTitle(mode = "continue", skipIntroCheck = false) {
  audio.unlock();
  // First-time players (and returning players who haven't seen the v2 animated story yet)
  // automatically get the Undertale-style Opening Story before dropping into the Backrooms!
  let introSeen = false;
  try { introSeen = localStorage.getItem(INTRO_SEEN_KEY) === "1"; } catch {}
  if (!skipIntroCheck && !introSeen && mode !== "daily") {
    startOpeningIntro(() => launchFromTitle(mode, true));
    return;
  }
  state.mode = "playing";
  state.tearBoost = 0.65;
  syncTitleOverlayUI();
  audio.playTransition();
  if (mode === "daily") {
    clearAutoResume();
    const daily = getDailySeedInfo();
    state.dailyDate = daily.dateStr;
    const st = updateDailyStreak(state.meta, daily.dateStr);
    saveMeta(state.meta);
    startNewRun(0, daily.seed, true);
    if (state.meta.ranks && state.meta.ranks.starter_tape) openVhsDraft(null, "vending");
    const bonusTxt = st.isNewDay ? ` 🔥 DAY ${st.streak} STREAK BONUS: +${st.bonusTickets} ★ TICKETS!` : ` (🔥 DAY ${st.streak} STREAK ACTIVE)`;
    showSubtitle(`* ⚡ DAILY SEED (${daily.dateStr})!${bonusTxt}`, 5.2, false);
    return;
  }
  if (mode === "new") {
    clearAutoResume();
    state.dailyDate = null;
    startNewRun(0, Math.floor(Math.random() * 1e9), true);
    if (state.meta.ranks && state.meta.ranks.starter_tape) openVhsDraft(null, "vending");
    return;
  }
  // Smart Continue: Auto-Resume exact mid-floor snapshot first, else Checkpoint, else Floor 00!
  if (restoreAutoResume()) return;
  if (state.checkpoint && state.checkpoint.level >= 3) {
    restoreFromCheckpoint();
    return;
  }
  if (state.meta.ranks && state.meta.ranks.starter_tape) openVhsDraft(null, "vending");
}

if (btnTitleContinue) btnTitleContinue.addEventListener("click", () => launchFromTitle("continue"));
if (btnTitleNew) btnTitleNew.addEventListener("click", () => launchFromTitle("new"));
if (btnTitleDaily) btnTitleDaily.addEventListener("click", () => launchFromTitle("daily"));
if (btnTitleShop) btnTitleShop.addEventListener("click", () => { audio.unlock(); openArcadeShop(); syncTitleOverlayUI(); });
if (btnTitleArchive) btnTitleArchive.addEventListener("click", () => { audio.unlock(); openArchive(); });
if (btnTitleIntro) btnTitleIntro.addEventListener("click", () => { audio.unlock(); startOpeningIntro(null); });
if (btnTitleWardrobe) btnTitleWardrobe.addEventListener("click", () => { audio.unlock(); openWardrobe(); });
if (btnPauseWardrobe) btnPauseWardrobe.addEventListener("click", () => { audio.unlock(); openWardrobe(); });
if (btnTitleMutators) btnTitleMutators.addEventListener("click", () => { audio.unlock(); openMutators(); });
if (btnPauseMutators) btnPauseMutators.addEventListener("click", () => { audio.unlock(); openMutators(); });
if (btnMobMutators) btnMobMutators.addEventListener("click", () => { audio.unlock(); openMutators(); });
if (btnMutatorClose) btnMutatorClose.addEventListener("click", () => closeMutators());
if (btnPauseIntro) btnPauseIntro.addEventListener("click", () => { audio.unlock(); setPaused(false); startOpeningIntro(null, 0); });
if (btnWardrobeClose) btnWardrobeClose.addEventListener("click", () => closeWardrobe());
if (btnIntroSkip) btnIntroSkip.addEventListener("click", (e) => { e.stopPropagation(); audio.unlock(); finishOpeningIntro(); });
if (introOverlay) introOverlay.addEventListener("click", () => { audio.unlock(); advanceOpeningIntro(); });

if (btnMinimapHit) btnMinimapHit.addEventListener("click", (e) => { e.stopPropagation(); audio.unlock(); toggleFloorMap(); });
if (btnBezelMap) btnBezelMap.addEventListener("click", () => { audio.unlock(); toggleFloorMap(); });
if (btnPauseMap) btnPauseMap.addEventListener("click", () => { audio.unlock(); openFloorMap(); });
if (tBtnMap) tBtnMap.addEventListener("click", () => { audio.unlock(); toggleFloorMap(); });
if (btnMapClose) btnMapClose.addEventListener("click", () => closeFloorMap());
if (floorMapOverlay) floorMapOverlay.addEventListener("click", (e) => { if (e.target === floorMapOverlay) closeFloorMap(); });

if (btnPauseArchive) btnPauseArchive.addEventListener("click", () => { audio.unlock(); openArchive("secrets"); });
if (btnPauseLog) btnPauseLog.addEventListener("click", () => { audio.unlock(); openArchive("log"); });
if (btnArchiveClose) btnArchiveClose.addEventListener("click", () => closeArchive());
document.querySelectorAll("[data-arch-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.archiveTab = btn.getAttribute("data-arch-tab") || "secrets";
    document.querySelectorAll("[data-arch-tab]").forEach((b) => b.classList.toggle("active", b === btn));
    renderArchiveGrid(archiveGridEl, archiveProgressEl, state.meta, state.archiveTab, state.storyLog);
  });
});

if (btnSummaryShare) {
  btnSummaryShare.addEventListener("click", async () => {
    const txt = buildShareCardText(state);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(txt);
      } else {
        const ta = document.createElement("textarea");
        ta.value = txt;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      btnSummaryShare.textContent = "✓ COPIED SHARE CARD!";
      audio.playPickup(true);
      setTimeout(() => { btnSummaryShare.textContent = "📋 COPY SHARE CARD"; }, 2200);
    } catch {
      btnSummaryShare.textContent = "COPY FAILED — TRY AGAIN";
    }
  });
}

if (btnPauseLeftHand) {
  btnPauseLeftHand.addEventListener("click", () => {
    state.ergo.leftHanded = !state.ergo.leftHanded;
    saveErgo(state.ergo);
    applyErgonomics();
    audio.playPickup(false);
  });
}

if (btnPauseBtnSize) {
  btnPauseBtnSize.addEventListener("click", () => {
    const order = ["std", "large", "compact"];
    const next = order[(order.indexOf(state.ergo.btnSize) + 1) % order.length];
    state.ergo.btnSize = next;
    saveErgo(state.ergo);
    applyErgonomics();
    audio.playPickup(false);
  });
}

if (btnPauseShop) {
  btnPauseShop.addEventListener("click", () => {
    audio.unlock();
    setPaused(false);
    openArcadeShop();
  });
}
if (btnBezelShop) {
  btnBezelShop.addEventListener("click", () => {
    audio.unlock();
    if (state.mode === "title") state.mode = "playing";
    openArcadeShop();
  });
}
if (btnShopClose) {
  btnShopClose.addEventListener("click", () => { closeArcadeShop(); syncTitleOverlayUI(); });
}
if (btnSummaryShop) {
  btnSummaryShop.addEventListener("click", () => {
    audio.unlock();
    openArcadeShop();
  });
}
if (btnSummaryRetry) {
  btnSummaryRetry.addEventListener("click", () => {
    if ((state.gameOverGrace || 0) > 0) return;
    audio.unlock();
    const wasWin = state.mode === "victory";
    state.mode = "playing";
    state.runSummaryOpen = false;
    syncRunSummaryUI();
    if (wasWin || !state.checkpoint) {
      startNewRun(0, null, true);
      if (state.meta.ranks && state.meta.ranks.starter_tape) openVhsDraft(null, "vending");
    } else {
      restoreFromCheckpoint();
    }
  });
}
if (btnSummaryFresh) {
  btnSummaryFresh.addEventListener("click", () => {
    if ((state.gameOverGrace || 0) > 0) return;
    audio.unlock();
    clearAutoResume();
    state.dailyDate = null;
    state.mode = "playing";
    state.runSummaryOpen = false;
    syncRunSummaryUI();
    startNewRun(0, null, true);
    if (state.meta.ranks && state.meta.ranks.starter_tape) openVhsDraft(null, "vending");
  });
}

btnTuner.addEventListener("click", () => toggleTuner());
btnClose.addEventListener("click", () => toggleTuner(false));
btnMute.addEventListener("click", () => {
  audio.unlock();
  audio.setMuted(!audio.muted);
  syncMuteLabels();
});
btnSeed.addEventListener("click", () => {
  audio.unlock();
  state.mode = "playing";
  startNewRun(state.dungeon.floorNum, Math.floor(Math.random() * 1e9));
});

const bindSlider = (id, valId, cb, fmt = (v) => `${Math.round(v * 100)}%`) => {
  const el = document.getElementById(id);
  const out = document.getElementById(valId);
  if (!el || !out) return;
  el.addEventListener("input", () => {
    const v = parseFloat(el.value);
    out.textContent = fmt(v);
    cb(v);
  });
};

bindSlider(
  "opt-level",
  "val-level",
  (v) => {
    audio.unlock();
    tryJumpToLevel(Math.round(v));
  },
  (v) => {
    const maxU = getMaxSelectableLevel();
    const code = `LV${String(Math.round(v)).padStart(2, "0")}`;
    return maxU >= 99 ? `${code} (ALL)` : `${code}/${String(maxU).padStart(2, "0")}`;
  }
);
bindSlider(
  "opt-res",
  "val-res",
  (v) => {
    const preset = RES_PRESETS[Math.round(v)] || RES_PRESETS[1];
    outCanvas.width = preset.w;
    outCanvas.height = preset.h;
    outCtx.imageSmoothingEnabled = false;
  },
  (v) => (RES_PRESETS[Math.round(v)] || RES_PRESETS[1]).label
);
bindSlider("opt-mask", "val-mask", (v) => (crt.params.maskStrength = v));
bindSlider("opt-scan", "val-scan", (v) => (crt.params.scanStrength = v));
bindSlider("opt-blur", "val-blur", (v) => (crt.params.edgeBlur = v));
bindSlider("opt-chroma", "val-chroma", (v) => (crt.params.chroma = v));
bindSlider("opt-glitch", "val-glitch", (v) => (crt.params.glitch = v));
bindSlider("opt-bloom", "val-bloom", (v) => (crt.params.bloom = v));

window.addEventListener("keydown", (e) => {
  audio.unlock();
  if (e.code === "Tab") {
    e.preventDefault();
    toggleTuner();
    return;
  }
  if (state.intro && state.intro.active) {
    if (e.code === "Escape") finishOpeningIntro();
    else if (e.code === "Space" || e.code === "Enter" || e.code === "KeyE") { e.preventDefault(); advanceOpeningIntro(); }
    return;
  }
  if (e.code === "Escape" || e.code === "KeyP") {
    if (state.skills && state.skills.open) { closeSkillTree(); return; }
    if (state.mapOpen) { closeFloorMap(); return; }
    if (state.archiveOpen) { closeArchive(); return; }
    if (state.wardrobeOpen) { closeWardrobe(); return; }
    if (state.mutatorOpen) { closeMutators(); return; }
    if (state.shopOpen) { closeArcadeShop(); syncTitleOverlayUI(); return; }
    if (!tunerPanel.classList.contains("hidden")) {
      toggleTuner(false);
      return;
    }
    if (state.mode === "playing") {
      setPaused(!state.paused);
    }
    return;
  }
  if (e.code === "KeyM" && state.mode === "playing" && !state.paused && !state.dialogPaused && !state.storyCard && !state.vhsDraft && !(state.skills && state.skills.open) && !state.shopOpen && !state.archiveOpen && !state.wardrobeOpen && !state.mutatorOpen) {
    toggleFloorMap();
    return;
  }
  if (e.code === "KeyK" && state.mode === "playing" && !state.paused && !state.dialogPaused && !state.storyCard && !state.vhsDraft && !state.shopOpen && !state.archiveOpen && !state.wardrobeOpen && !state.mutatorOpen) {
    if (state.skills && state.skills.open) closeSkillTree();
    else openSkillTree();
    return;
  }
  if (state.paused || state.mapOpen || state.archiveOpen || state.shopOpen || state.wardrobeOpen || state.mutatorOpen || (state.skills && state.skills.open)) return;
  if (state.dialogPaused && state.subtitle) {
    // Support 1/2/3 keyboard shortcuts for Interactive Dialogue Choices!
    const typingDone = (state.dialogCharPos || 0) >= (state.dialogPlainLen || 0);
    if (typingDone && state.dialogChoices && state.dialogChoices.length > 0) {
      const cIdx = e.code === "Digit1" ? 0 : e.code === "Digit2" ? 1 : e.code === "Digit3" ? 2 : -1;
      if (cIdx >= 0 && state.dialogChoices[cIdx]) {
        e.preventDefault();
        applyDialogueChoice(state.dialogChoices[cIdx]);
        return;
      }
    }
    if (["Space", "Enter", "KeyE", "Escape"].includes(e.code)) {
      e.preventDefault();
      if ((state.subtitleAge || 0) >= 0.16) advanceDialogue();
    }
    return;
  }
  if (state.mode === "title") {
    if (e.code === "Space" || e.code === "Enter") launchFromTitle("continue");
    return;
  }
  if ((state.mode === "gameover" || state.mode === "victory") && (e.code === "Space" || e.code === "Enter" || e.code === "KeyR")) {
    if ((state.gameOverGrace || 0) > 0) return;
    const wasWin = state.mode === "victory";
    state.mode = "playing";
    if (wasWin || !state.checkpoint) startNewRun(0, null, true);
    else restoreFromCheckpoint();
    return;
  }
  if (state.storyCard && (e.code === "Space" || e.code === "Enter" || e.code === "KeyE")) {
    e.preventDefault();
    finishDescentOverlay();
    return;
  }
  if (state.vhsDraft) {
    const idx = e.code === "Digit1" ? 0 : e.code === "Digit2" ? 1 : e.code === "Digit3" ? 2 : -1;
    if (idx >= 0 && state.vhsDraft.choices[idx]) {
      selectVhsMod(state.vhsDraft.choices[idx].id);
    }
    return;
  }
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
    e.preventDefault();
  }
  keys.add(e.code);
  if (e.code === "Enter" && state.subtitleSticky && state.subtitle) {
    dismissSubtitle();
    return;
  }
  if (e.code === "Space" || e.code === "KeyJ") triggerPulse();
  if (e.code === "ShiftLeft" || e.code === "ShiftRight") triggerDash();
  if (e.code === "KeyE") triggerInteract();
  if (e.code === "KeyT") triggerDogTreat();
  if (e.code === "KeyQ") doTapeRewind();
  if (e.code === "KeyG") doDegaussWave(false);
  if (e.code === "KeyC") requestCamcorderSnap(state, audio, getVcrHelpers());
  if (e.code === "BracketLeft") tryJumpToLevel(state.dungeon.floorNum - 1);
  if (e.code === "BracketRight") tryJumpToLevel(state.dungeon.floorNum + 1);
});

window.addEventListener("keyup", (e) => {
  keys.delete(e.code);
});

function tryClickPropAtClientPoint(clientX, clientY) {
  if (state.mode !== "playing" || !state.currentRoom || !state.player) return false;
  const rect = glCanvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return false;
  const room = state.currentRoom;
  const pl = state.player;
  // Convert screen tap/click into room coordinates (handles both 4:3 desktop & portrait mobile!)
  const nx = (clientX - rect.left) / rect.width;
  const ny = (clientY - rect.top) / rect.height;
  let rx, ry;
  if (touchInput.active && rect.height > rect.width && lastPortraitTransform) {
    // Exact inverse of the live portrait CRT camera projection!
    const pt = lastPortraitTransform;
    const px = nx * pt.portW;
    const py = ny * pt.portH;
    if (py < pt.viewTop || py > pt.viewTop + pt.viewH) return false;
    const bufX = pt.camX + (px / pt.portW) * pt.srcW;
    const bufY = pt.srcY + ((py - pt.viewTop) / pt.viewH) * pt.srcH;
    rx = bufX - ROOM_OX;
    ry = bufY - ROOM_OY;
  } else {
    rx = nx * BASE_W - ROOM_OX;
    ry = ny * BASE_H - ROOM_OY;
  }

  // Direct Tap-to-Pet Ruffles (or Pick Up / Put Down scared Ruffles on LV04 Tremors!) — no hotbar hijacking!
  if (state.dog && state.dog.rescued) {
    const dogTargetX = state.dog.carried ? pl.x : state.dog.x;
    const dogTargetY = state.dog.carried ? pl.y - 6 : state.dog.y;
    if (Math.hypot(rx - dogTargetX, ry - dogTargetY) < 28) {
      if (state.dog.scared || state.dog.carried) {
        if (!state.dog.carried && Math.hypot(pl.x - state.dog.x, pl.y - state.dog.y) > 58) {
          audio.playUiDenied();
          spawnPopup(state.dog.x, state.dog.y - 16, "WALK CLOSER TO PICK UP!", "#ffe866");
          return true;
        }
        state.dog.carried = !state.dog.carried;
        state.dog.x = pl.x;
        state.dog.y = pl.y + 4;
        audio.playDogBark(true);
        triggerHaptic("pickup");
        spawnParticles(pl.x, pl.y - 8, ["#ff88c8", "#ffe866", "#ffffff"], 12, 54);
        spawnPopup(pl.x, pl.y - 20, state.dog.carried ? "♥ CARRYING RUFFLES!" : "PUT RUFFLES DOWN", "#ffe888");
        return true;
      }
      if (Math.hypot(pl.x - state.dog.x, pl.y - state.dog.y) < 62) {
        const eqAuraPet = getEquippedAura(state.meta);
        const sakuraBoost = eqAuraPet.id === "sakura" || eqAuraPet.id === "prism";
        pl.sanity = Math.min(100, pl.sanity + (sakuraBoost ? 12 : 6));
        if (sakuraBoost && !state.dog._auraCoinRoom) {
          state.dog._auraCoinRoom = `${room.gx},${room.gy}`;
          awardTokens(1, state.dog.x, state.dog.y);
        }
        state.dog.bubbleText = "♥ RUFF!!";
        state.dog.bubbleTimer = 2.4;
        audio.playDogBark(true);
        triggerHaptic("pickup");
        spawnParticles(state.dog.x, state.dog.y - 8, [eqAuraPet.color || "#ff689c", "#ffe866", "#ffffff"], 14, 58);
        spawnPopup(state.dog.x, state.dog.y - 16, sakuraBoost ? "♥ SAKURA PET! +12 SAN" : "♥ GOOD BOY RUFFLES!", "#ff9cc4");
      } else {
        audio.playDogBark(false);
        spawnPopup(state.dog.x, state.dog.y - 16, "RUFF! (COME PET ME!)", "#ffe89e");
      }
      return true;
    }
  }

  const props = [
    room.vendingMachine, room.slotMachine, room.paIntercom, room.lobbyNote,
    room.megCamp, room.steamValve, room.teslaCoil, room.copier, room.hotelBell,
    room.gary, room.miloCamp, room.miloWalkman, room.fakeExitTv, room.sweepsTerminal, room.payphone,
    room.exitPortal, room.terminal, room.circuitRelay, room.circuitVault,
    room.upgradeGate, room.serviceLift, room.noveltyProp, room.easterEgg, room.savePoint, room.rescueDog,
  ].filter(Boolean);

  for (const pr of props) {
    if (Math.hypot(rx - pr.x, ry - pr.y) < 30) {
      if (Math.hypot(pl.x - pr.x, pl.y - pr.y) < 62) {
        triggerInteract();
      } else {
        audio.playUiDenied();
        triggerHaptic("crank");
        spawnPopup(pr.x, pr.y - 14, "WALK CLOSER!", "#ff9898");
      }
      return true;
    }
  }
  return false;
}

glCanvas.addEventListener("contextmenu", (e) => e.preventDefault());
glCanvas.addEventListener("pointerdown", (e) => {
  if (e.pointerType === "touch") return;
  audio.unlock();
  if (state.paused) return;
  if (e.button === 2) {
    rightMouseHeld = true;
    return;
  }
  if (state.mode === "title") {
    launchFromTitle("continue");
    return;
  }
  if (state.storyCard) {
    finishDescentOverlay();
    return;
  }
  if (state.dialogPaused && state.subtitle) {
    if ((state.subtitleAge || 0) >= 0.16) advanceDialogue();
    return;
  }
  if (state.mode === "gameover" || state.mode === "victory") {
    if ((state.gameOverGrace || 0) > 0) return;
    const wasWin = state.mode === "victory";
    state.mode = "playing";
    if (wasWin || !state.checkpoint) startNewRun(0, null, true);
    else restoreFromCheckpoint();
    return;
  }
  // Clicking directly on a Vending Machine, Slot Machine, Sticky Note, Intercom, NPC, etc. interacts with it (or buzzes "WALK CLOSER!")
  if (tryClickPropAtClientPoint(e.clientX, e.clientY)) return;
  triggerPulse();
});
window.addEventListener("pointerup", (e) => {
  if (e.button === 2) rightMouseHeld = false;
});
window.addEventListener("blur", () => {
  keys.clear();
  rightMouseHeld = false;
  resetTouchState();
});
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    saveAutoResume();
    keys.clear();
    rightMouseHeld = false;
    resetTouchState();
  } else if (audio.started) {
    audio.unlock();
  }
});
window.addEventListener("pagehide", () => {
  saveAutoResume();
  keys.clear();
  rightMouseHeld = false;
  resetTouchState();
});

// Kill iOS Safari pinch-zoom & double-tap zoom completely on the game surface!
for (const evt of ["gesturestart", "gesturechange", "gestureend"]) {
  document.addEventListener(evt, (e) => e.preventDefault(), { passive: false });
}
document.addEventListener("dblclick", (e) => {
  if (!e.target.closest("#pause-overlay, #tuner-panel")) e.preventDefault();
}, { passive: false });
glCanvas.addEventListener("touchstart", (e) => {
  e.preventDefault();
  if (state.paused) return;
  if (state.dialogPaused && state.subtitle) {
    if ((state.subtitleAge || 0) >= 0.16) advanceDialogue();
    return;
  }
  if (!startIfTitleOrAdvanceCard()) {
    // Tapping directly on a Vending Machine, Slot Machine, or knickknack on mobile interacts (or buzzes "WALK CLOSER!")
    const t = e.changedTouches && e.changedTouches[0];
    if (t) tryClickPropAtClientPoint(t.clientX, t.clientY);
  }
}, { passive: false });

// --- Bind Native iOS / Handheld Multi-Touch Controls (Self-Healing, Zero Stuck Stick!) ---
function startIfTitleOrAdvanceCard() {
  audio.unlock();
  if (state.mode === "title") {
    launchFromTitle("continue");
    return true;
  }
  if (state.storyCard) {
    finishDescentOverlay();
    return true;
  }
  if (state.mode === "gameover" || state.mode === "victory") {
    if ((state.gameOverGrace || 0) > 0) return true;
    const wasWin = state.mode === "victory";
    state.mode = "playing";
    if (wasWin || !state.checkpoint) {
      startNewRun(0, null, true);
    } else {
      restoreFromCheckpoint();
    }
    return true;
  }
  return false;
}

function findTouchById(touchList, id) {
  if (id === null || !touchList) return null;
  for (let i = 0; i < touchList.length; i++) {
    if (touchList[i].identifier === id) return touchList[i];
  }
  return null;
}

// Self-healing watchdog: whenever ANY touch ends/cancels/moves anywhere on screen,
// verify our tracked stick & crank fingers are STILL actually touching the glass!
function reconcileActiveTouches(touchList) {
  if (touchInput.stickTouchId !== null && !findTouchById(touchList, touchInput.stickTouchId)) {
    resetStickState();
  }
  if (touchInput.crankTouchId !== null && !findTouchById(touchList, touchInput.crankTouchId)) {
    resetCrankState();
  }
}

window.addEventListener("touchend", (e) => {
  reconcileActiveTouches(e.touches);
  if (!audio.started || (audio.ctx && audio.ctx.state !== "running")) audio.unlock();
}, { passive: true });
window.addEventListener("touchcancel", (e) => reconcileActiveTouches(e.touches), { passive: true });
window.addEventListener("pointerup", () => {
  if (!audio.started || (audio.ctx && audio.ctx.state !== "running")) audio.unlock();
}, { passive: true });
window.addEventListener("click", () => {
  if (!audio.started || (audio.ctx && audio.ctx.state !== "running")) audio.unlock();
}, { capture: true, passive: true });

if (stickZone && stickNub) {
  // Archero / Brawl Stars Dynamic Floating-Origin Thumbpad!
  // Touch ANYWHERE inside the spacious left pad -> ring anchors right under your thumb!
  const anchorStickAt = (clientX, clientY) => {
    const rect = stickZone.getBoundingClientRect();
    const restCx = rect.left + rect.width / 2;
    const restCy = rect.top + rect.height / 2;
    // Clamp floating anchor gently inside the pad so the ring stays cleanly visible
    const offX = Math.max(-28, Math.min(28, clientX - restCx));
    const offY = Math.max(-22, Math.min(22, clientY - restCy));
    stickOriginX = restCx + offX;
    stickOriginY = restCy + offY;
    if (stickRing) stickRing.style.transform = `translate3d(${offX.toFixed(1)}px, ${offY.toFixed(1)}px, 0)`;
    stickNub.style.transform = "translate3d(0, 0, 0)";
    touchInput.stickX = 0;
    touchInput.stickY = 0;
  };

  const updateStickFromXY = (clientX, clientY) => {
    const maxR = 38;
    let dx = clientX - stickOriginX;
    let dy = clientY - stickOriginY;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    const nx = dx / maxR;
    const ny = dy / maxR;
    const mag = Math.hypot(nx, ny);
    // Crisp 12% deadzone with smooth full-speed ramp so micro-thumb drags feel instant!
    if (mag < 0.12) {
      touchInput.stickX = 0;
      touchInput.stickY = 0;
    } else {
      const scaled = Math.min(1, (mag - 0.12) / 0.72);
      touchInput.stickX = (nx / mag) * scaled;
      touchInput.stickY = (ny / mag) * scaled;
    }
    stickNub.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  // Native Touch Events on iOS/Android (prevents double-tap zoom & never drops finger release!)
  stickZone.addEventListener("touchstart", (e) => {
    e.preventDefault();
    startIfTitleOrAdvanceCard();
    reconcileActiveTouches(e.touches);
    if (touchInput.stickTouchId !== null) return;
    const t = e.changedTouches[0];
    if (!t) return;
    touchInput.stickTouchId = t.identifier;
    stickZone.classList.add("active");
    anchorStickAt(t.clientX, t.clientY);
  }, { passive: false });

  window.addEventListener("touchmove", (e) => {
    if (touchInput.stickTouchId === null) return;
    const t = findTouchById(e.touches, touchInput.stickTouchId);
    if (!t) {
      resetStickState();
      return;
    }
    e.preventDefault();
    updateStickFromXY(t.clientX, t.clientY);
  }, { passive: false });

  // Mouse fallback for desktop touch-pad preview mode (strictly non-touch pointers)
  stickZone.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch") return;
    e.preventDefault();
    startIfTitleOrAdvanceCard();
    touchInput.stickPointerId = e.pointerId;
    try { stickZone.setPointerCapture(e.pointerId); } catch {}
    stickZone.classList.add("active");
    anchorStickAt(e.clientX, e.clientY);
  });
  stickZone.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" || e.pointerId !== touchInput.stickPointerId) return;
    e.preventDefault();
    updateStickFromXY(e.clientX, e.clientY);
  });
  const endMouseStick = (e) => {
    if (e.pointerType === "touch") return;
    if (touchInput.stickPointerId !== null && e.pointerId === touchInput.stickPointerId) {
      resetStickState();
    }
  };
  window.addEventListener("pointerup", endMouseStick);
  window.addEventListener("pointercancel", endMouseStick);
  stickZone.addEventListener("lostpointercapture", endMouseStick);
}

const bindTapButton = (el, onPress) => {
  if (!el) return;
  el.addEventListener("touchstart", (e) => {
    e.preventDefault();
    el.classList.add("pressed");
    if (startIfTitleOrAdvanceCard()) return;
    onPress();
  }, { passive: false });
  const endTouch = (e) => {
    e.preventDefault();
    el.classList.remove("pressed");
  };
  el.addEventListener("touchend", endTouch, { passive: false });
  el.addEventListener("touchcancel", endTouch, { passive: false });

  el.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch") return;
    e.preventDefault();
    el.classList.add("pressed");
    if (startIfTitleOrAdvanceCard()) return;
    onPress();
  });
  const releaseMouse = (e) => {
    if (e.pointerType === "touch") return;
    el.classList.remove("pressed");
  };
  el.addEventListener("pointerup", releaseMouse);
  el.addEventListener("pointercancel", releaseMouse);
  el.addEventListener("pointerleave", releaseMouse);
};

bindTapButton(btnTouchPulse, () => triggerPulse());
bindTapButton(btnTouchDash, () => triggerDash());
bindTapButton(btnTouchUse, () => triggerInteract());
bindTapButton(btnTouchTreat, () => triggerDogTreat());

if (btnTouchLight) {
  btnTouchLight.addEventListener("touchstart", (e) => {
    e.preventDefault();
    audio.unlock();
    startIfTitleOrAdvanceCard();
    const t = e.changedTouches[0];
    if (!t) return;
    touchInput.crankTouchId = t.identifier;
    touchInput.cranking = true;
    btnTouchLight.classList.add("pressed");
    if (state.player) state.player.crankSfxCd = 0;
  }, { passive: false });
  btnTouchLight.addEventListener("touchend", (e) => {
    e.preventDefault();
    reconcileActiveTouches(e.touches);
  }, { passive: false });
  btnTouchLight.addEventListener("touchcancel", (e) => {
    e.preventDefault();
    reconcileActiveTouches(e.touches);
  }, { passive: false });

  btnTouchLight.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch") return;
    e.preventDefault();
    startIfTitleOrAdvanceCard();
    touchInput.crankPointerId = e.pointerId;
    touchInput.cranking = true;
    try { btnTouchLight.setPointerCapture(e.pointerId); } catch {}
    btnTouchLight.classList.add("pressed");
  });
  const endMouseCrank = (e) => {
    if (e.pointerType === "touch" || e.pointerId !== touchInput.crankPointerId) return;
    resetCrankState();
  };
  window.addEventListener("pointerup", endMouseCrank);
  window.addEventListener("pointercancel", endMouseCrank);
  btnTouchLight.addEventListener("lostpointercapture", endMouseCrank);
}

if (tBtnPause) {
  tBtnPause.addEventListener("click", () => {
    audio.unlock();
    if (state.mode === "title") state.mode = "playing";
    setPaused(!state.paused);
  });
}
if (tBtnTuner) {
  tBtnTuner.addEventListener("click", () => {
    audio.unlock();
    toggleTuner();
  });
}
if (tBtnLvlPrev) {
  tBtnLvlPrev.addEventListener("click", () => {
    audio.unlock();
    tryJumpToLevel(state.dungeon.floorNum - 1);
  });
}
if (tBtnLvlNext) {
  tBtnLvlNext.addEventListener("click", () => {
    audio.unlock();
    tryJumpToLevel(state.dungeon.floorNum + 1);
  });
}
if (tBtnMute) {
  tBtnMute.addEventListener("click", () => {
    const wasRunning = audio.started && audio.ctx && audio.ctx.state === "running";
    audio.unlock();
    if (!wasRunning && !audio.muted) {
      // First tap while iOS audio was suspended simply wakes sound ON without muting!
      syncMuteLabels();
      return;
    }
    audio.setMuted(!audio.muted);
    syncMuteLabels();
  });
}

if (tBtnRew) {
  tBtnRew.addEventListener("click", () => {
    audio.unlock();
    doTapeRewind();
  });
}
if (btnBezelDegauss) {
  btnBezelDegauss.addEventListener("click", () => {
    audio.unlock();
    doDegaussWave(false);
  });
}
if (mBtnDegauss) {
  mBtnDegauss.addEventListener("click", () => {
    audio.unlock();
    setPaused(false);
    doDegaussWave(false);
  });
}
if (mBtnRew) {
  mBtnRew.addEventListener("click", () => {
    audio.unlock();
    setPaused(false);
    doTapeRewind();
  });
}
const mBtnSnap = document.getElementById("m-btn-snap");
if (mBtnSnap) {
  mBtnSnap.addEventListener("click", () => {
    audio.unlock();
    setPaused(false, true);
    requestCamcorderSnap(state, audio, getVcrHelpers());
  });
}

// Global Tactile VHS / VCR Mechanical UI Foley Router (Tabs, Settings, Eject, Title, Dialogue!)
document.addEventListener("click", (e) => {
  const btn = e.target && e.target.closest ? e.target.closest("button") : null;
  if (!btn) return;
  audio.unlock();
  const id = btn.id || "";
  if (id === "btn-title-continue" || id === "btn-title-daily" || id === "btn-title-new" || id === "btn-descent-continue") {
    audio.playVhsInsert();
  } else if (id === "m-btn-restart" || id === "btn-pause-restart" || id === "crt-dialog-close" || id === "btn-intro-skip") {
    audio.playVhsEject();
  } else if (id === "crt-dialog-next") {
    audio.playVhsTapeClack();
  } else if (
    btn.classList.contains("pm-tab") ||
    btn.classList.contains("arch-tab") ||
    btn.classList.contains("pm-setting-btn") ||
    btn.classList.contains("pause-footer-clean") ||
    (btn.parentElement && btn.parentElement.classList.contains("pause-footer-clean")) ||
    id === "t-btn-lvl-prev" ||
    id === "t-btn-lvl-next" ||
    id === "btn-title-intro" ||
    id === "m-btn-checkpoint" ||
    id === "btn-pause-checkpoint"
  ) {
    if (id !== "m-btn-degauss" && id !== "m-btn-rew" && id !== "btn-pause-restart") {
      audio.playVhsDeckClick();
    }
  }
}, true);

// Auto-activate touch deck on first real touch if in "auto" mode
window.addEventListener("touchstart", () => {
  audio.unlock();
  if (touchInput.mode === "auto" && !touchInput.active) {
    applyTouchMode("auto");
  }
}, { passive: true });

window.__EXT3__ = { state, crt, startNewRun, getLevelConfig, triggerPulse, triggerCrank, triggerInteract, triggerDogTreat, triggerTapeRewind: doTapeRewind, triggerDegaussWave: doDegaussWave, openVhsDraft, openSkillTree, closeSkillTree, openMutators, closeMutators, openWardrobe, closeWardrobe, investSkill: (b) => investSkillBranch(state, b, audio, getVcrHelpers()), getSkillMods: () => getSkillMods(state), snapPhoto: () => requestCamcorderSnap(state, audio, getVcrHelpers()), triggerSweeps: () => triggerSweepsChallenge(state, audio, getAddictionHelpers()), addViewers: (n) => addViewers(state, n, "TEST", state.player?.x || 156, state.player?.y || 108, audio, getAddictionHelpers()), applyTouchMode, startCrawlVent: () => { const r = state.currentRoom; const target = [...state.dungeon.rooms.values()].find(x => x !== r) || r; state.crawlVent = createCrawlVent(r, target, { dx: 1, dy: 0, entrySide: "W" }, state.dungeon.floorNum); audio.setSiloAmbience(true); return state.crawlVent; } };

// Start on iconic Level 00: THE LOBBY!
startNewRun(0);
state.tearBoost = 0;

// Optional URL preview mode for visual verification (?level=0&preview=...&touch=1)
const params = new URLSearchParams(window.location.search);
const lvlParam = params.get("level");
const preview = params.get("preview");
const touchParam = params.get("touch");
applyTouchMode(touchParam === "1" ? "on" : touchParam === "0" ? "off" : "auto");
if (lvlParam !== null) {
  startNewRun(parseInt(lvlParam, 10) || 0, null, false, Boolean(preview));
  state.tearBoost = 0;
}
if (preview) {
  state.mode = "playing";
  if (preview === "dark") {
    const darkRoom = [...state.dungeon.rooms.values()].find((r) => r.isDark) || state.currentRoom;
    darkRoom.isDark = true;
    darkRoom.visited = true;
    state.currentRoom = darkRoom;
    state.player.x = ROOM_W / 2 - 46;
    state.player.y = ROOM_H / 2;
    state.player.dir = "right";
    state.player.battery = 86;
    keys.add("KeyF");
    state.player.cranking = true;
    state.player.flashlightOn = true;
    state.tutorial.active = false;
    showSubtitle("blackout sector — crank flashlight charging...", 10);
  } else if (preview === "stalker") {
    const r = [...state.dungeon.rooms.values()].find((rm) => rm.furniture.length > 0) || state.currentRoom;
    r.visited = true;
    state.currentRoom = r;
    state.dungeon.apex.roomKey = `${r.gx},${r.gy}`;
    state.dungeon.apex.x = ROOM_W / 2 + 54;
    state.dungeon.apex.y = ROOM_H / 2 + 6;
    state.dungeon.apex.announcedInRoom = true;
    state.dungeon.apex.roarVisual = 0.38;
    state.player.x = ROOM_W / 2 - 58;
    state.player.y = ROOM_H / 2 + 10;
    state.player.sanity = 62;
    state.tutorial.active = false;
    state.tearBoost = 0.45;
    showSubtitle(state.dungeon.apex.alert || "!! the bacteria spotted you — run !!", 10, true);
  } else if (preview === "play") {
    state.player.x = ROOM_W / 2 - 20;
    state.player.y = ROOM_H / 2 + 12;
  } else if (preview === "tutorial") {
    resetTutorial();
    state.player.x = ROOM_W / 2;
    state.player.y = ROOM_H / 2 + 14;
  } else if (preview === "pause") {
    state.player.x = ROOM_W / 2;
    state.player.y = ROOM_H / 2 + 14;
    setPaused(true);
  } else if (preview === "silo") {
    const siloRoom = [...state.dungeon.rooms.values()].find((r) => r.mode === "sidescroll") || state.currentRoom;
    siloRoom.visited = true;
    state.currentRoom = siloRoom;
    state.player.x = 65;
    state.player.y = 132;
    state.player.grounded = true;
    state.player.dir = "right";
    state.tutorial.active = false;
    showSubtitle("2D SIDE-VIEW SILO // [A/D] RUN • [W] JUMP & CLIMB LADDERS", 10);
  } else if (preview === "poodle") {
    const pupRoom = [...state.dungeon.rooms.values()].find((r) => r.rescueDog) || state.currentRoom;
    pupRoom.visited = true;
    state.currentRoom = pupRoom;
    if (pupRoom.rescueDog) {
      state.player.x = pupRoom.rescueDog.x + 28;
      state.player.y = pupRoom.rescueDog.y + 4;
      state.player.dir = "left";
    }
    state.tutorial.active = false;
    showSubtitle("a tiny black-and-white miniature poodle is shivering here!\npress [E] to pick up the little runt", 10);
  } else if (preview === "poodle_dark") {
    const darkRoom = [...state.dungeon.rooms.values()].find((r) => r.isDark && r.mode === "topdown") || state.currentRoom;
    darkRoom.isDark = true;
    darkRoom.visited = true;
    state.currentRoom = darkRoom;
    state.player.x = ROOM_W / 2 - 44;
    state.player.y = ROOM_H / 2;
    state.player.dir = "right";
    state.player.battery = 10;
    state.dog.rescued = true;
    state.dog.treats = 2;
    state.dog.assistTimer = 5.4;
    state.dog.x = state.player.x + 30;
    state.dog.y = state.player.y;
    state.dog.dir = "right";
    state.dog.bubbleText = "YIP! LIGHT ON!";
    state.dog.bubbleTimer = 5;
    state.tutorial.active = false;
    showSubtitle("pup grabbed your flashlight! (5s left • [T] costs 1 treat)", 10);
  } else if (preview === "exittv") {
    const exRoom = [...state.dungeon.rooms.values()].find((r) => r.role === "exit") || state.currentRoom;
    exRoom.visited = true;
    state.currentRoom = exRoom;
    state.tapesCollected = 3;
    if (exRoom.exitPortal) {
      exRoom.exitPortal.insertedTapes = 3;
      exRoom.exitPortal.glowPower = 1.2;
      state.player.x = exRoom.exitPortal.x;
      state.player.y = exRoom.exitPortal.y + 34;
      state.player.dir = "up";
    }
    state.tutorial.active = false;
    showSubtitle("ALL 3 VHS TAPES PLUGGED INTO EXIT CRT TV — SIGNAL LOCKED!", 10);
  } else if (preview === "persp") {
    const pRoom = [...state.dungeon.rooms.values()].find((r) => r.prismPad) || state.currentRoom;
    pRoom.visited = true;
    state.currentRoom = pRoom;
    if (pRoom.prismPad) {
      pRoom.prismPad.kind = "iso";
      pRoom.prismPad.active = true;
      state.perspective.isoTarget = 1.0;
      state.perspective.isoBlend = 1.0;
      state.player.x = pRoom.prismPad.x;
      state.player.y = pRoom.prismPad.y + 24;
    }
    state.tutorial.active = false;
    showSubtitle("PERSPECTIVE WARP: 3D ISOMETRIC DIORAMA!", 10);
  } else if (preview === "upgrade") {
    const uRoom = [...state.dungeon.rooms.values()].find((r) => r.upgradePedestal) || state.currentRoom;
    uRoom.visited = true;
    state.currentRoom = uRoom;
    if (uRoom.upgradePedestal) {
      state.player.x = uRoom.upgradePedestal.x - 32;
      state.player.y = uRoom.upgradePedestal.y + 8;
      state.player.dir = "right";
    }
    state.dog.treats = 2;
    state.tutorial.active = false;
    showSubtitle("* Oh! Mysterious dog treats in your pocket — wonder if they'll come in handy.", 10);
  } else if (preview === "vault") {
    const vRoom = [...state.dungeon.rooms.values()].find((r) => r.crackedVault) || state.currentRoom;
    vRoom.visited = true;
    state.currentRoom = vRoom;
    state.player.x = vRoom.crackedVault ? vRoom.crackedVault.x - 36 : ROOM_W / 2 - 30;
    state.player.y = vRoom.crackedVault ? vRoom.crackedVault.y + 4 : ROOM_H / 2;
    state.player.dir = "right";
    state.player.battery = 92;
    state.player.flashlightOn = true;
    state.player.cranking = true;
    keys.add("KeyF");
    if (vRoom.enemies.length === 0) {
      vRoom.enemies.push({ type: "skitter", x: state.player.x + 54, y: state.player.y + 2, vx: 0, vy: 0, hp: 2, maxHp: 2, awake: true, stunTimer: 0, blindTimer: 0.5, hitFlash: 0, actionCd: 1, dashTimer: 0, phase: 0.2 });
    } else {
      vRoom.enemies[0].x = state.player.x + 54;
      vRoom.enemies[0].y = state.player.y + 2;
      vRoom.enemies[0].awake = true;
      vRoom.enemies[0].blindTimer = 0.5;
    }
    state.tutorial.active = false;
    showSubtitle("* Tactical beam blinds small entities! Cracked vault ahead needs the Sonic Amp (LV02)!", 10);
  } else if (preview === "brightoaks" || preview === "brightoaks_kids" || preview === "brightoaks_herd" || preview === "brightoaks_stunts" || preview === "brightoaks_bubba" || preview === "brightoaks_bubba_wet") {
    const boRoom = [...state.dungeon.rooms.values()].find((r) => r.specialRoom === "bright_oaks") || state.currentRoom;
    boRoom.visited = true;
    state.currentRoom = boRoom;
    state.player.x = preview === "brightoaks" ? 64 : 132;
    state.player.y = preview === "brightoaks" ? 140 : 114;
    state.player.dir = "right";
    state.tutorial.active = false;
    if ((preview === "brightoaks_bubba" || preview === "brightoaks_bubba_wet") && boRoom.brightOaks && boRoom.brightOaks.neighbors) {
      const nb = boRoom.brightOaks.neighbors;
      const bg = nb.blondGuy;
      state.player.x = 132;
      state.player.y = 118;
      bg.x = 186;
      bg.y = 122;
      bg.peeTargetX = state.player.x;
      bg.peeTargetY = state.player.y;
      if (preview === "brightoaks_bubba") {
        bg.phase = "peeing";
        bg.timer = 3.0;
        bg.bubble = "I GOTTA PEE!";
        bg.bubbleTimer = 5.0;
      } else {
        bg.phase = "crying";
        bg.timer = 2.0;
        bg.wetPants = true;
        bg.bubble = "WAAAH!!";
        bg.bubbleTimer = 5.0;
      }
      // Also activate white-streak guy & dog bubbles simultaneously to verify ZERO overlap!
      nb.streakGuy.bubble = "PhD IN LIFE.";
      nb.streakGuy.bubbleTimer = 5.0;
      nb.streakGuy.dogBubble = "♥ GOOD BOY!";
      nb.streakGuy.dogBubbleTimer = 5.0;
      showSubtitle(
        preview === "brightoaks_bubba"
          ? "Bubba steps onto the open lawn and pees right toward your direction!"
          : "Bubba jumps back startled, wets his pants visibly in the grass, and runs inside crying!",
        10,
        false
      );
    } else if (preview === "brightoaks_stunts" && boRoom.brightOaks && boRoom.brightOaks.neighbors) {
      const nb = boRoom.brightOaks.neighbors;
      nb.fatGuy.lanternTimer = 4.0;
      nb.fatGuy.bubble = "GREEN LANTERN'S LIGHT!!";
      nb.fatGuy.bubbleTimer = 5.0;
      nb.fireBoy.duelTimer = 3.5;
      nb.fireBoy.slamImpact = 0.85;
      nb.fireBoy.bubble = "THE HEART OF THE CARDS!!";
      nb.fireBoy.bubbleTimer = 5.0;
      nb.streakGuy.guitarTimer = 4.5;
      nb.streakGuy.bubble = "♪ ROOFTOP SOLO!! ♫";
      nb.streakGuy.bubbleTimer = 5.0;
      nb.streakGuy.notes = [
        { x: 36, y: 128, vy: -8, vx: -4, sym: "♪", col: "#ffe848", age: 0.2, life: 2 },
        { x: 58, y: 124, vy: -8, vx: 4, sym: "♫", col: "#5ceeff", age: 0.3, life: 2 },
        { x: 46, y: 118, vy: -8, vx: 0, sym: "♪", col: "#ff74c4", age: 0.4, life: 2 },
      ];
      showSubtitle("BRIGHT OAKS STUNTS: Green Lantern Float • Yu-Gi-Oh Card Slam • Rooftop Guitar • Route 399!", 10, false);
    } else if ((preview === "brightoaks_kids" || preview === "brightoaks_herd") && boRoom.brightOaks) {
      const bo = boRoom.brightOaks;
      bo.phase = preview === "brightoaks_herd" ? "herding" : "kids";
      bo.timer = preview === "brightoaks_herd" ? 2.4 : 7.4;
      bo.herdCx = bo.cx;
      bo.herdCy = bo.cy;
      bo.kids = [];
      const quips = preview === "brightoaks_herd"
        ? ["WAAAH!!", "NOOO!!", "MOMMY!!", "GET AWAY!!", "MY BIBLE!!", "WAAAH!!", "HELP!!"]
        : ["HAVE YOU READ THIS?", "EXCUSE ME!", "WAIT UP!", "LOOK!", "HEY!", "HOLD ON!", "HI!!"];
      for (let i = 0; i < 7; i++) {
        const ang = (i / 7) * Math.PI * 2;
        const r = preview === "brightoaks_herd" ? 20 + (i % 2) * 8 : 34 + (i % 3) * 11;
        bo.kids.push({
          x: state.player.x + Math.cos(ang) * r,
          y: state.player.y + Math.sin(ang) * r,
          vx: 0,
          vy: 0,
          orbitAngle: ang,
          orbitDir: i % 2 === 0 ? 1 : -1,
          swoopPhase: i * 1.35,
          peelTimer: 0,
          crying: preview === "brightoaks_herd",
          shirt: ["#4ca8ff", "#ff6888", "#68e88c", "#ffbe48", "#c278ff", "#5ceeff", "#ff8248"][i],
          bubble: quips[i],
          phase: i * 1.1,
          carried: false,
        });
      }
      if (preview === "brightoaks_herd") {
        bo.goats = [];
        for (let i = 0; i < 5; i++) {
          const ang = (i / 5) * Math.PI * 2;
          bo.goats.push({
            x: bo.cx + Math.cos(ang) * 58,
            y: bo.cy + Math.sin(ang) * 44,
            ang,
            color: i % 2 === 0 ? "#f4efe6" : "#b89674",
          });
        }
        showSubtitle("BRIGHT OAKS BOULEVARD — The goats are herding the crying kids together while all 3 neighbors watch!", 10, false);
      } else {
        showSubtitle("BRIGHT OAKS BOULEVARD — SAFE ROOM\n7 kids holding Bibles are buzzing around you like bees!", 10, false);
      }
    } else {
      if (boRoom.brightOaks && boRoom.brightOaks.neighbors) {
        boRoom.brightOaks.neighbors.streakGuy.bubble = "PhD IN LIFE.";
        boRoom.brightOaks.neighbors.streakGuy.bubbleTimer = 6.0;
        boRoom.brightOaks.neighbors.streakGuy.dogBubble = "♥ GOOD BOY!";
        boRoom.brightOaks.neighbors.streakGuy.dogBubbleTimer = 6.0;
        boRoom.brightOaks.neighbors.fireBoy.bearFartTimer = 1.25;
        boRoom.brightOaks.neighbors.fireBoy.bearBubble = "BRAAAP!! 💨";
        boRoom.brightOaks.neighbors.fireBoy.bearBubbleTimer = 6.0;
      }
      showSubtitle("BRIGHT OAKS BOULEVARD — Walk onto Route 399 and head DOWN for the Exit TV!", 10, false);
    }
  } else if (preview === "anime") {
    const anRoom = [...state.dungeon.rooms.values()].find((r) => r.specialRoom === "anime_shrine") || state.currentRoom;
    anRoom.visited = true;
    state.currentRoom = anRoom;
    state.player.x = ROOM_W / 2 - 44;
    state.player.y = 136;
    state.player.dir = "right";
    state.tutorial.active = false;
    showSubtitle("SECRET ANIME DEN // EVA-01 — Neon waifu scrolls, Evangelion Unit-01 cutout & orange LCL Fanta!", 10, false);
  } else if (preview === "navarre") {
    const nbRoom = [...state.dungeon.rooms.values()].find((r) => r.specialRoom === "navarre_beach") || state.currentRoom;
    nbRoom.visited = true;
    state.currentRoom = nbRoom;
    state.dog.rescued = true;
    state.player.x = ROOM_W / 2 + 12;
    state.player.y = ROOM_H / 2;
    state.dog.x = state.player.x - 18;
    state.dog.y = state.player.y + 4;
    state.tutorial.active = false;
    showSubtitle("NAVARRE BEACH, FL\nWhite sugar sand, wooden pier, clear emerald water — swim under the bridge to reach the Exit TV!", 10, true);
  } else if (preview === "cave") {
    const cRoom = [...state.dungeon.rooms.values()].find((r) => r.mode === "topdown" && r.role !== "start") || state.currentRoom;
    cRoom.visited = true;
    cRoom.isDark = false;
    state.currentRoom = cRoom;
    state.dog.rescued = true;
    state.player.x = ROOM_W / 2;
    state.player.y = ROOM_H / 2 + 12;
    state.dog.x = state.player.x - 20;
    state.dog.y = state.player.y + 4;
    state.tutorial.active = false;
    showSubtitle("FLOOR 08 // CAVE SYSTEMS — Organic rocky cavern floor & walls!", 10, true);
  } else if (preview === "overdrive") {
    const startR = state.currentRoom;
    startR.visited = true;
    state.tokens = 9;
    state.combo = { count: 4, timer: 4.5 };
    state.vhsMods = { rewind_buffer: true, static_pinball: true, clown_cartridge: true };
    state.dog.rescued = true;
    state.dog.x = state.player.x - 24;
    state.dog.y = state.player.y + 8;
    state.player.battery = 100;
    state.player.flashlightOn = true;
    if (startR.ghostSwitch) startR.ghostSwitch.reveal = 0.85;
    if (startR.phantomMural) startR.phantomMural.reveal = 0.95;
    startR.toys = startR.toys || [];
    if (startR.toys.length === 0) {
      startR.toys.push({ kind: "duck", x: state.player.x + 36, y: state.player.y + 12, vx: 0, vy: 0, honkCd: 0, lureTimer: 4 });
    }
    state.popups.push({ x: state.player.x + 18, y: state.player.y - 18, text: "STRIKE!!", color: "#ffe848", age: 0.15, life: 1.5 });
    state.popups.push({ x: state.player.x - 24, y: state.player.y - 10, text: "♥ PET!", color: "#ff74b8", age: 0.2, life: 1.5 });
    state.tutorial.active = false;
    showSubtitle("SIGNAL OVERDRIVE: Almond-Matic Vending, Chair Bowling, Rubber Ducks, UV Secrets & VHS Mods!", 10, false);
  } else if (preview === "draft") {
    state.tutorial.active = false;
    openVhsDraft(1, "floor");
  } else if (preview === "shop") {
    state.tutorial.active = false;
    state.meta.tickets = Math.max(state.meta.tickets || 0, 48);
    openArcadeShop();
  } else if (preview === "fever") {
    const startR = state.currentRoom;
    startR.visited = true;
    state.tokens = 12;
    state.meta.tickets = Math.max(state.meta.tickets || 0, 36);
    state.combo = { count: 9, timer: 4.8 };
    state.feverTimer = 6.8;
    state.vhsMods = { rewind_buffer: true, static_pinball: true, clown_cartridge: true, carpet_skates: true };
    state.activeFusions = getActiveFusions(state.vhsMods);
    startR.staticImp = {
      x: state.player.x + 48, y: state.player.y - 10, vx: 0, vy: 0,
      hp: 3, maxHp: 3, timer: 8.4, active: true, escaped: false, defeated: false,
      dropCd: 1.0, giggleCd: 2.0, hitFlash: 0, phase: 0,
    };
    state.popups.push({ x: state.player.x, y: state.player.y - 20, text: "⚡ FEVER OVERDRIVE!! ⚡", color: "#ff5ce8", age: 0.12, life: 1.8 });
    state.tutorial.active = false;
    showSubtitle("FEVER OVERDRIVE + CRT-777 SLOT CABINET + GOLDEN STATIC IMP + FLOOR DARES!", 10, false);
  } else if (preview === "showcase") {
    const r = [...state.dungeon.rooms.values()].find((rm) => rm.easterEgg && rm.enemies.length > 0)
      || [...state.dungeon.rooms.values()].find((rm) => rm.easterEgg)
      || state.currentRoom;
    r.visited = true;
    state.currentRoom = r;
    state.player.x = ROOM_W / 2 - 26;
    state.player.y = ROOM_H / 2 + 8;
    state.player.dir = "down";
    state.tutorial.active = false;
    showSubtitle(`${state.dungeon.levelConfig.code} ${state.dungeon.levelConfig.name} — ${state.dungeon.levelConfig.rule.label}`, 10);
  } else if (preview === "title") {
    state.mode = "title";
    state.tutorial.active = false;
  } else if (preview === "map") {
    for (const r of state.dungeon.rooms.values()) r.visited = true;
    state.tutorial.active = false;
    openFloorMap();
  } else if (preview === "archive") {
    recordArchive("secrets", "bright_oaks");
    recordArchive("secrets", "anime_shrine");
    recordArchive("secrets", "bear_fart");
    recordArchive("secrets", "poodle_rescue");
    state.tutorial.active = false;
    openArchive();
  } else if (preview === "boss") {
    startNewRun(5, null, false, true);
    state.mode = "playing";
    const exRoom = [...state.dungeon.rooms.values()].find((r) => r.role === "exit") || state.currentRoom;
    exRoom.visited = true;
    state.currentRoom = exRoom;
    state.tapesCollected = 3;
    if (exRoom.exitPortal) {
      exRoom.exitPortal.insertedTapes = 3;
      exRoom.exitPortal.bossWave = { floor: 5, title: "LV05 CLIMAX: HOTEL AMBUSH", timer: 9.4, maxTimer: 14, spawnCd: 1.5, orbCd: 2.0 };
      state.player.x = exRoom.exitPortal.x - 42;
      state.player.y = exRoom.exitPortal.y + 38;
    }
    state.dog.rescued = true;
    state.dog.x = state.player.x - 20;
    state.dog.y = state.player.y + 4;
    state.tutorial.active = false;
    showSubtitle("!! LV05 TERROR HOTEL AMBUSH !!\nHold out while the Exit CRT locks its signal!", 10, false, "voidwarden");
  } else if (preview === "poodle_hat") {
    const anRoom = [...state.dungeon.rooms.values()].find((r) => r.specialRoom === "anime_shrine") || state.currentRoom;
    anRoom.visited = true;
    state.currentRoom = anRoom;
    state.dog.rescued = true;
    state.player.x = 122;
    state.player.y = 136;
    state.dog.x = 98;
    state.dog.y = 138;
    state.dog.dir = "right";
    state.dog.bubbleText = "KAWAII! ★";
    state.dog.bubbleTimer = 6;
    state.tutorial.active = false;
    showSubtitle("* Your miniature poodle put on an EVA-01 horn headband inside the Secret Anime Den!", 10, false, "poodle");
  } else if (preview === "intro" || preview === "intro_pup") {
    state.mode = "title";
    state.tutorial.active = false;
    const idx = preview === "intro_pup" ? 4 : 0;
    startOpeningIntro(null, idx);
    state.intro.charPos = INTRO_SLIDES[idx].text.length;
    syncIntroSlideUI();
  } else if (preview === "storylog") {
    state.tutorial.active = false;
    logStoryEntry("VHS TRACK 01: \"Wait—did you just walk through Bright Oaks Boulevard?!\"", "hazmat");
    logStoryEntry("* MILO'S LOG #01: Ruffles bolted straight down into Floor 03. Keep any peanut-butter treats you find!", "poodle");
    logStoryEntry("* The Hoodie Kid's pet bear stares straight into your soul and rips a massive BRAAAP!!", "bear");
    openArchive("log");
  } else if (preview === "gary") {
    const gRoom = [...state.dungeon.rooms.values()].find((r) => r.gary) || state.currentRoom;
    gRoom.visited = true;
    state.currentRoom = gRoom;
    state.player.x = gRoom.gary ? gRoom.gary.x + 28 : 80;
    state.player.y = gRoom.gary ? gRoom.gary.y + 8 : 60;
    state.player.dir = "left";
    state.runStats.score = 4250;
    state.tutorial.active = false;
    showSubtitle("* GARY FROM FACILITIES: \"Welcome to Floor 00. I've been on my 15-minute break since 1996. Wanna make a deal?\"", 10, false, "gary");
  } else if (preview === "wardrobe") {
    state.tutorial.active = false;
    state.meta.tickets = Math.max(state.meta.tickets || 0, 45);
    recordArchive("secrets", "anime_shrine");
    openWardrobe();
  } else if (preview === "flashback") {
    state.tutorial.active = false;
    state.intro = { active: true, slides: FLASHBACK_TAPES.lv10, isFlashback: true, slideIdx: 0, charPos: FLASHBACK_TAPES.lv10[0].text.length, blipCd: 0, onComplete: null };
    if (introOverlay) introOverlay.classList.remove("hidden");
    syncIntroSlideUI();
  } else if (preview === "jukebox") {
    const boRoom = [...state.dungeon.rooms.values()].find((r) => r.specialRoom === "bright_oaks") || state.currentRoom;
    boRoom.visited = true;
    state.currentRoom = boRoom;
    state.meta.equippedSkin = "eva01";
    state.player.x = 132;
    state.player.y = 166;
    state.player.dir = "down";
    state.runStats.score = 8800;
    spawnConfettiBurst(24);
    state.tutorial.active = false;
    showSubtitle("* EVA-01 Suit equipped! Evening fireflies & Retro Jukebox spinning on Bright Oaks Blvd!", 10, false, "eva01");
  } else if (preview === "dialog_pause") {
    const eggRoom = [...state.dungeon.rooms.values()].find((r) => r.easterEgg || r.gary) || state.currentRoom;
    eggRoom.visited = true;
    state.currentRoom = eggRoom;
    state.tutorial.active = false;
    showSubtitle("* EASTER EGG INSPECTED!\n  Action is safely paused while you read—enemies, Big Bads, and sanity drain freeze until you tap or press [E]!", 6.5, true, "gary");
  } else if (preview === "puzzle_lv05") {
    const pRoom = [...state.dungeon.rooms.values()].find((r) => r.pressurePuzzle || r.circuitVault || r.upgradeGate) || state.currentRoom;
    pRoom.visited = true;
    state.currentRoom = pRoom;
    if (pRoom.pressurePuzzle) {
      state.player.x = pRoom.pressurePuzzle.plateX - 42;
      state.player.y = pRoom.pressurePuzzle.plateY;
      state.player.dir = "right";
    }
    state.tutorial.active = false;
    showSubtitle("* PHASE 3 PUZZLES (LV05): Shove rolling chairs onto Pressure Plates, shine [F] into Optical Eyes, & flip Multi-Room Circuit Relays!", 6.5, true, "hazmat");
  } else if (preview === "anime_eva") {
    const anRoom = [...state.dungeon.rooms.values()].find((r) => r.specialRoom === "anime_shrine") || state.currentRoom;
    anRoom.visited = true;
    state.currentRoom = anRoom;
    state.player.x = anRoom.animeShrine ? anRoom.animeShrine.shrineX : 156;
    state.player.y = anRoom.animeShrine ? anRoom.animeShrine.shrineY + 26 : 120;
    state.player.dir = "up";
    state.meta.equippedSkin = "eva01";
    state.tutorial.active = false;
    showSubtitle("* OBNOXIOUS ANIME DEN // EVA-01!\n  8-bit 'Cruel Angel's Thesis' blasts automatically inside this room—tap EVA-01 for the 8-bit sync fanfare!", 9.5, true, "eva01");
  } else if (preview === "meg_camp") {
    const cRoom = [...state.dungeon.rooms.values()].find((r) => r.megCamp) || state.currentRoom;
    cRoom.visited = true;
    state.currentRoom = cRoom;
    state.player.x = cRoom.megCamp ? cRoom.megCamp.x + 28 : 80;
    state.player.y = cRoom.megCamp ? cRoom.megCamp.y : 140;
    state.player.dir = "left";
    state.tapeWayfinderDir = "E";
    state.tutorial.active = false;
    showSubtitle("* LV01 HABITABLE ZONE: M.E.G. Breakroom Camp, smashable Supply Crates & VHS Signal Compass!", 6.5, true, "hazmat");
  } else if (preview === "steam_valve") {
    const vRoom = [...state.dungeon.rooms.values()].find((r) => r.steamValve) || state.currentRoom;
    vRoom.visited = true;
    state.currentRoom = vRoom;
    if (vRoom.steamValve) {
      vRoom.steamValve.blastTimer = 0.5;
      state.player.x = vRoom.steamValve.x + 28;
      state.player.y = vRoom.steamValve.y + 8;
    }
    state.tutorial.active = false;
    showSubtitle("* LV02 PIPE DREAMS: Pressurized Red Brass Steam Valves blast monsters across the room + smashable Copper Kegs!", 6.5, true, "hazmat");
  } else if (preview === "tesla_paw") {
    const tRoom = [...state.dungeon.rooms.values()].find((r) => r.teslaCoil) || state.currentRoom;
    tRoom.visited = true;
    state.currentRoom = tRoom;
    if (tRoom.teslaCoil) {
      tRoom.teslaCoil.arcTimer = 0.55;
      state.player.x = tRoom.teslaCoil.x - 32;
      state.player.y = tRoom.teslaCoil.y + 8;
    }
    state.tutorial.active = false;
    showSubtitle("* LV03 ELECTRICAL STATION: Tesla Arc Coils stun every entity in the room + Ruffles's glowing pawprint trail!", 6.5, true, "poodle");
  } else if (preview === "copier_rain") {
    const cRoom = [...state.dungeon.rooms.values()].find((r) => r.copier) || state.currentRoom;
    cRoom.visited = true;
    state.currentRoom = cRoom;
    if (cRoom.copier) {
      cRoom.copier.scanTimer = 0.45;
      state.player.x = cRoom.copier.x + 28;
      state.player.y = cRoom.copier.y;
    }
    state.tutorial.active = false;
    showSubtitle("* LV04 ABANDONED OFFICE: Animated rainy skyscraper windows + Haunted Photocopier printing Arcade Tickets!", 6.5, true, "hazmat");
  } else if (preview === "hotel_bell") {
    const hRoom = [...state.dungeon.rooms.values()].find((r) => r.hotelBell) || state.currentRoom;
    hRoom.visited = true;
    state.currentRoom = hRoom;
    if (hRoom.hotelBell) {
      hRoom.hotelBell.ringTimer = 0.65;
      state.player.x = hRoom.hotelBell.x + 28;
      state.player.y = hRoom.hotelBell.y;
    }
    state.tutorial.active = false;
    showSubtitle("* LV05 TERROR HOTEL: Swaying crystal chandelier pools, Velvet Hatboxes & Brass Concierge Service Bell!", 6.5, true, "hazmat");
  } else if (preview === "broadcaster_dialog") {
    state.tutorial.active = false;
    const beats = getBroadcasterIntroScene();
    startDialogue([beats[2]]);
    state.dialogCharPos = state.dialogPlainLen;
    syncDialogUI();
  } else if (preview === "milo_camp") {
    const mRoom = [...state.dungeon.rooms.values()].find((r) => r.miloCamp) || state.currentRoom;
    mRoom.visited = true;
    state.currentRoom = mRoom;
    state.dog.rescued = true;
    if (mRoom.miloCamp) {
      state.player.x = mRoom.miloCamp.x - 26;
      state.player.y = mRoom.miloCamp.y + 10;
      state.dog.x = state.player.x - 16;
      state.dog.y = state.player.y + 4;
    }
    state.tutorial.active = false;
    const beats = getMiloReunionScene(true, 1);
    startDialogue([beats[3]]);
    state.dialogCharPos = state.dialogPlainLen;
    syncDialogUI();
  } else if (preview === "fake_tv") {
    const fRoom = [...state.dungeon.rooms.values()].find((r) => r.fakeExitTv) || state.currentRoom;
    fRoom.visited = true;
    state.currentRoom = fRoom;
    if (fRoom.fakeExitTv) {
      fRoom.fakeExitTv.triggered = true;
      state.player.x = fRoom.fakeExitTv.x;
      state.player.y = fRoom.fakeExitTv.y + 34;
    }
    state.tutorial.active = false;
    const beats = getFakeTvTrapScene();
    startDialogue([beats[1]]);
    state.dialogCharPos = state.dialogPlainLen;
    syncDialogUI();
  } else if (preview === "milo_tragedy") {
    state.tutorial.active = false;
    const descent = getFloorDescent(5, state.storyFlags);
    state.storyCard = {
      heading: descent.heading,
      text: descent.text,
      descent,
      gradeInfo: { grade: "S", color: "#ffe848", bonusTickets: 12, bonusScore: 1200, title: "FLAWLESS BROADCAST!" },
      timer: 999,
      maxTimer: 999,
      nextLevel: 6,
    };
    syncDescentUI();
  } else if (preview === "pause") {
    state.tutorial.active = false;
    setPaused(true);
  }
}

applyErgonomics();
syncTitleOverlayUI();

let lastTs = performance.now();
function loop(now) {
  const dt = Math.max(0, Math.min(0.05, (now - lastTs) / 1000));
  lastTs = now;
  update(dt);
  render(now / 1000);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
