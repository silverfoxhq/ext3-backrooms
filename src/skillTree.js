// EXT3 // BACKROOMS 99 — 3-BRANCH DIRECT STAT SKILL TREE
// Clean, tangible progression across 3 unmistakable branches:
//   1. SPEED (Mobility, Dash Cooldown, Water Glide, Dash-Reset on KO)
//   2. LIGHT (Flashlight Width, Beam Reach, Crank Speed, Floodlight)
//   3. PULSE (Blast Radius, Pulse Damage, Knockback, Fast << REW, Max Heart)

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
      { name: "QUICK DASH", short: "-32% Dash CD • Longer Dash" },
      { name: "HYDRO GLIDE", short: "+30% Speed • No Water Slow" },
      { name: "HYPER REEL", short: "+42% Speed • Dash Resets on KO" },
    ],
  },
  {
    id: "light",
    code: "TRK-B",
    name: "LIGHT",
    icon: "☀",
    color: "#e5b63c",
    shortStat: "BEAM WIDTH & REACH",
    tiers: [
      { name: "WIDE LENS", short: "+38% Beam Width • +28% Reach" },
      { name: "TURBO CRANK", short: "2x Crank Speed • Slow Drain" },
      { name: "SUNBEAM", short: "+75% Width & Reach • Long Blind" },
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
      { name: "WIDE PULSE", short: "+30% Blast Size • +25% Knockback" },
      { name: "HEAVY BASS", short: "+1 Base Pulse Damage" },
      { name: "TWIN ECHO", short: "+50% Size • 2x Faster << REW" },
      { name: "MASTER AMP", short: "+1 Max Heart • Double Echo Wave" },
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

export function getSkillMods(state) {
  const r = (state && state.skills && state.skills.ranks) || { speed: 0, light: 0, pulse: 0 };
  const sp = r.speed || 0;
  const lt = r.light || 0;
  const pu = r.pulse || 0;

  return {
    // SPEED branch
    moveSpeedMul: sp === 0 ? 1.0 : sp === 1 ? 1.18 : sp === 2 ? 1.22 : sp === 3 ? 1.30 : 1.42,
    dashCdMul: sp >= 2 ? 0.68 : 1.0,
    dashDurBonus: sp >= 2 ? 0.045 : 0,
    noWaterSlow: sp >= 3,
    dashResetOnKo: sp >= 4,

    // LIGHT branch
    beamWidthMul: lt === 0 ? 1.0 : lt === 1 ? 1.38 : lt === 2 ? 1.45 : lt === 3 ? 1.75 : 2.10,
    beamReachMul: lt === 0 ? 1.0 : lt === 1 ? 1.28 : lt === 2 ? 1.34 : lt === 3 ? 1.62 : 1.85,
    crankSpeedMul: lt >= 2 ? 1.85 : 1.0,
    batteryDrainMul: lt >= 2 ? 0.68 : 1.0,
    blindBonusSec: lt >= 3 ? 1.4 : 0,
    degaussThreshold: lt >= 4 ? 80 : 95,

    // PULSE branch
    pulseRadiusMul: pu === 0 ? 1.0 : pu === 1 ? 1.30 : pu === 2 ? 1.35 : pu === 3 ? 1.50 : 1.65,
    pulseKnockMul: pu >= 1 ? 1.26 : 1.0,
    pulseBonusDmg: pu >= 2 ? 1 : 0,
    rewSpeedMul: pu >= 3 ? 1.85 : 1.0,
    doubleEchoWave: pu >= 4,
  };
}

export function grantSkillPoint(state, count = 1, audio = null, helpers = null) {
  const sk = ensureSkillTree(state);
  const totalRanks = (sk.ranks.speed || 0) + (sk.ranks.light || 0) + (sk.ranks.pulse || 0);
  if (totalRanks + sk.points >= 12) return false; // All 12 nodes maxed!
  sk.points += count;
  if (audio && audio.playPickup) audio.playPickup(true);
  if (helpers && helpers.spawnPopup && state.player) {
    helpers.spawnPopup(state.player.x, state.player.y - 20, `+${count} SKILL POINT!`, "#ffe848");
  }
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

  // Immediate capstone / instant feel perks!
  if (branchId === "pulse" && sk.ranks.pulse === 4 && state.player) {
    state.maxHp = Math.min(6, (state.maxHp || 3) + 1);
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
  return true;
}
