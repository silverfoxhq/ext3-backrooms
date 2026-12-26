// EXT3 // BACKROOMS 99 — 3-BRANCH DIRECT STAT SKILL TREE
// Balanced, fully wired progression across 3 distinct tracks:
//   1. SPEED (Move Speed, Dash Cooldown/Reach, Water Glide, Dash Reset on KO)
//   2. LIGHT (Beam Width & Reach [Visual + Gameplay!], Crank Speed, Blind Shatter +1 DMG, Auto-Degauss)
//   3. PULSE (Blast Radius & Knockback, Fast << REW, +1 Base Damage, Max Heart + Dedicated Double Echo)

export const SKILL_BRANCHES = [
  {
    id: "speed",
    code: "TRK-A",
    name: "SPEED",
    icon: ">>",
    color: "#3fb2aa",
    shortStat: "MOVE & DASH",
    tiers: [
      { name: "SPRINT TAPE", short: "+18% Move Speed" },
      { name: "QUICK DASH", short: "-30% Dash CD • Longer Dash" },
      { name: "HYDRO GLIDE", short: "+28% Speed • No Water Slow" },
      { name: "HYPER REEL", short: "+38% Speed • Dash Reset on KO" },
    ],
  },
  {
    id: "light",
    code: "TRK-B",
    name: "LIGHT",
    icon: "☀",
    color: "#e5b63c",
    shortStat: "BEAM WIDTH & BLIND",
    tiers: [
      { name: "WIDE LENS", short: "+38% Beam Width • +28% Reach" },
      { name: "TURBO CRANK", short: "2x Crank Speed • Slow Drain" },
      { name: "SUNBEAM", short: "+75% Cone • Blinded Take +1 DMG" },
      { name: "FLOODLIGHT", short: "2.1x Cone • Degauss at 80% Light" },
    ],
  },
  {
    id: "pulse",
    code: "TRK-C",
    name: "PULSE",
    icon: "◎",
    color: "#cf3147",
    shortStat: "BLAST SIZE & POWER",
    tiers: [
      { name: "WIDE PULSE", short: "+26% Blast Size • +25% Knockback" },
      { name: "TWIN SPOOL", short: "2x Faster << REW • +38% Size" },
      { name: "HEAVY BASS", short: "+1 Base Pulse Damage" },
      { name: "MASTER AMP", short: "+1 Max Heart • Bonus Echo Wave" },
    ],
  },
];

export function createSkillTreeState() {
  return {
    points: 0,
    ranks: { speed: 0, light: 0, pulse: 0 },
    open: false,
  };
}

export function ensureSkillTree(state) {
  if (!state.skills) state.skills = createSkillTreeState();
  if (!state.skills.ranks) state.skills.ranks = { speed: 0, light: 0, pulse: 0 };
  return state.skills;
}

export function getTotalSkillInvestment(state) {
  const sk = ensureSkillTree(state);
  return (sk.ranks.speed || 0) + (sk.ranks.light || 0) + (sk.ranks.pulse || 0) + (sk.points || 0);
}

export function getSkillMods(state) {
  const r = (state && state.skills && state.skills.ranks) || { speed: 0, light: 0, pulse: 0 };
  const sp = r.speed || 0;
  const lt = r.light || 0;
  const pu = r.pulse || 0;

  return {
    // SPEED branch
    moveSpeedMul: sp === 0 ? 1.0 : sp === 1 ? 1.18 : sp === 2 ? 1.22 : sp === 3 ? 1.28 : 1.38,
    dashCdMul: sp >= 2 ? 0.70 : 1.0,
    dashDurBonus: sp >= 2 ? 0.045 : 0,
    noWaterSlow: sp >= 3,
    dashResetOnKo: sp >= 4,

    // LIGHT branch (now wired to BOTH visuals AND gameplay hitboxes + blind shatter!)
    beamWidthMul: lt === 0 ? 1.0 : lt === 1 ? 1.38 : lt === 2 ? 1.45 : lt === 3 ? 1.75 : 2.10,
    beamReachMul: lt === 0 ? 1.0 : lt === 1 ? 1.28 : lt === 2 ? 1.34 : lt === 3 ? 1.62 : 1.85,
    crankSpeedMul: lt >= 2 ? 2.0 : 1.0,
    batteryDrainMul: lt >= 2 ? 0.66 : 1.0,
    blindBonusSec: lt >= 3 ? 1.5 : 0,
    blindShatterDmg: lt >= 3 ? 1 : 0,
    degaussThreshold: lt >= 4 ? 80 : 95,

    // PULSE branch (rebalanced so Lv2 boosts utility/knockback and Lv3 unlocks +1 DMG!)
    pulseRadiusMul: pu === 0 ? 1.0 : pu === 1 ? 1.26 : pu === 2 ? 1.38 : pu === 3 ? 1.48 : 1.58,
    pulseKnockMul: pu >= 1 ? 1.25 : 1.0,
    rewSpeedMul: pu >= 2 ? 2.0 : 1.0,
    pulseBonusDmg: pu >= 3 ? 1 : 0,
    doubleEchoWave: pu >= 4,
  };
}

export function grantSkillPoint(state, count = 1, audio = null, helpers = null) {
  const sk = ensureSkillTree(state);
  const total = getTotalSkillInvestment(state);
  if (total >= 12) {
    // Maxed Skill Tree -> award generous Arcade Tickets & Tokens instead of wasting drops!
    if (helpers && helpers.awardTickets) helpers.awardTickets(12);
    if (helpers && helpers.awardTokens) helpers.awardTokens(5);
    if (helpers && helpers.spawnPopup && state.player) {
      helpers.spawnPopup(state.player.x, state.player.y - 20, "SKILLS MAXED! +12★ +5¢", "#ffe848");
    }
    return false;
  }
  const actual = Math.min(count, 12 - total);
  sk.points += actual;
  if (audio && audio.playPickup) audio.playPickup(true);
  if (helpers && helpers.spawnPopup && state.player) {
    const isTouch = typeof document !== "undefined" && document.body && document.body.classList.contains("touch-mode");
    helpers.spawnPopup(state.player.x, state.player.y - 20, isTouch ? `+${actual} SKILL PT! TAP ▲` : `+${actual} SKILL PT! [K]`, "#ffe848");
  }
  if (helpers && helpers.syncSkillBadges) helpers.syncSkillBadges();
  return true;
}

export function investSkillBranch(state, branchId, audio = null, helpers = null) {
  const sk = ensureSkillTree(state);
  const branch = SKILL_BRANCHES.find((b) => b.id === branchId);
  if (!branch) return false;
  const cur = sk.ranks[branchId] || 0;
  if (cur >= 4 || sk.points <= 0) {
    if (audio && audio.playUiDenied) audio.playUiDenied();
    return false;
  }
  sk.points -= 1;
  sk.ranks[branchId] = cur + 1;
  const tier = branch.tiers[cur];

  // Immediate capstone / tactile feel perks!
  if (branchId === "pulse" && sk.ranks.pulse === 4 && state.player) {
    // Allow up to 8 Max Hearts so hazmat_armor + PULSE Lv4 never collide!
    state.maxHp = Math.min(8, (state.maxHp || 3) + 1);
    state.player.maxHp = state.maxHp;
    state.player.hp = Math.min(state.maxHp, state.player.hp + 1);
  }
  if (branchId === "light" && state.player) {
    state.player.battery = Math.min(100, state.player.battery + 35);
  }
  if (branchId === "speed" && state.player) {
    state.player.dashCd = 0;
  }

  if (audio && audio.playVhsInsert) audio.playVhsInsert();
  if (helpers && helpers.triggerHaptic) helpers.triggerHaptic("pickup");
  if (helpers && helpers.spawnPopup && state.player) {
    helpers.spawnPopup(state.player.x, state.player.y - 18, `${branch.name} LV${sk.ranks[branchId]}: ${tier.name}!`, branch.color);
  }
  if (helpers && helpers.syncSkillBadges) helpers.syncSkillBadges();
  return true;
}
