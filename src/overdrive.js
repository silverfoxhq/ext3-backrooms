// EXT3 // SIGNAL OVERDRIVE — VHS Bootleg Mod Deck, Whimsical Room Gadgets,
// Interactive Payphone Calls, Almond-Matic Vending Loot, & Hidden Phantom Murals.

export const VHS_MODS = [
  { id: "rewind_buffer", code: "<< REW", name: "TIME ECHO", color: "#5ceeff", tag: "ECHO", desc: "Dashing leaves a ghost that fires a 2nd Pulse & saves you once per floor." },
  { id: "static_pinball", code: "PINBALL", name: "CHAIR BOWLING", color: "#ffbe48", tag: "PHYSICS", desc: "Pulsed furniture bounces fast and crushes monsters for bonus coins." },
  { id: "ghost_channel", code: "CH-00", name: "PHASE STEAL", color: "#c87cff", tag: "DASH", desc: "Dashing through a monster refills +30% Light and stuns it." },
  { id: "fast_forward", code: ">> FF", name: "FAST-FORWARD", color: "#68ff9e", tag: "SPEED", desc: "Keep moving to ramp up to +30% faster running speed." },
  { id: "clown_cartridge", code: "HONK!", name: "DECOY DUCK", color: "#ffea48", tag: "DECOY", desc: "Every 5th Pulse tosses a brief squeaky duck to distract monsters." },
  { id: "phosphor_magnet", code: "MAG-99", name: "LOOT MAGNET", color: "#ff72b6", tag: "STACKS", stackable: true, maxLevel: 3, desc: "Pulls coins, treats, and batteries toward you from farther away." },
  { id: "carpet_skates", code: "GLIDE", name: "CARPET SKATES", color: "#74f2ff", tag: "SPEED", desc: "Dash twice as often and walk at full speed through water." },
  { id: "sanity_overclock", code: "MAX-HZ", name: "HIGH FOCUS", color: "#ff7c48", tag: "POWER", desc: "Above 70% Sanity, your Pulse hits harder and reaches wider." },
  { id: "prism_beam", code: "PRISM-X", name: "BURNING BEAM", color: "#fff082", tag: "LIGHT", desc: "Longer flashlight beam that burns blinded small monsters." },
  { id: "lucky_coin", code: "777-CRT", name: "LUCKY COINS", color: "#ffd84d", tag: "LOOT", desc: "Double coin drops — every 15 coins heals +1 Heart!" },
  { id: "bass_drop", code: "SUB-80", name: "ECHO BLAST", color: "#ff6692", tag: "PULSE", desc: "Every Pulse fires a second shockwave right after." },
  { id: "bubble_shield", code: "ORB-01", name: "SAFETY BUBBLE", color: "#66f6ff", tag: "SHIELD", desc: "Blocks 1 free hit on every floor." },
  { id: "vampire_crt", code: "DRAIN", name: "STATIC HEAL", color: "#ff4878", tag: "HEAL", desc: "Every 4 defeated monsters restores +1 Heart." },
  { id: "super_bounce", code: "BOING!", name: "POWER BOUNCE", color: "#68ffa8", tag: "PAD", desc: "Bounce pads launch you harder and smash monsters on impact." },
  { id: "payphone_vip", code: "1-800", name: "LUCKY PHONES", color: "#ffd466", tag: "LOOT", desc: "Payphones pay double coins + bonus ★ Tickets." },
  { id: "imp_radar", code: "IMP-99", name: "IMP HUNTER", color: "#ff88f2", tag: "LOOT", desc: "Golden Imps stay longer and drop double ★ Tickets." },
  { id: "duck_army", code: "QUACK+", name: "BONK DUCKS", color: "#ffea48", tag: "DECOY", desc: "Rubber Ducks lure monsters longer and bonk them for 1 DMG." },
  { id: "chrono_frame", code: "SLOW-MO", name: "SLOW MOTION", color: "#8ce8ff", tag: "TIME", desc: "Dashing slows nearby monsters by 40% for 1.8 seconds." },
];

export function pickDraftMods(ownedMap, rng = Math.random, count = 3) {
  const pool = VHS_MODS.filter((m) => {
    if (!ownedMap || !ownedMap[m.id]) return true;
    if (m.stackable) {
      const curLv = typeof ownedMap[m.id] === "number" ? ownedMap[m.id] : 1;
      return curLv < (m.maxLevel || 3);
    }
    return false;
  });
  const src = pool.length >= count ? [...pool] : [...VHS_MODS];
  const picks = [];
  while (picks.length < count && src.length > 0) {
    const idx = Math.floor(rng() * src.length);
    picks.push(src.splice(idx, 1)[0]);
  }
  return picks;
}

export const PAYPHONE_CALLS = [
  {
    caller: "MARCO'S PIZZA (EXT. 00)",
    lines: "\"Look, I've looped Bright Oaks Boulevard six times. Five empty bikes riding themselves in the cul-de-sac and the pepperoni's getting cold. Keep the change—I'm quitting.\"",
    reward: "tokens",
    amount: 5,
  },
  {
    caller: "BUILDING MAINTENANCE",
    lines: "\"Fluorescent Tube #4,108,229 is humming in B-flat again. Do NOT stare into the ballast. Feel free to bowl a swivel chair into anything tall—Facilities signed the waiver.\"",
    reward: "hint_tape",
    amount: 3,
  },
  {
    caller: "WRONG NUMBER (NOV '94)",
    lines: "\"Mom, did you record Jeopardy? Wait—why does our kitchen sound like an empty mall at 3 AM? Hang on, the coin slot's spitting quarters back at me—\"",
    reward: "tokens",
    amount: 6,
  },
  {
    caller: "STRAY EXPLORER // 'TOBY'",
    lines: "\"Psst! Sweep your crank beam slow over blank floor tiles. Somebody drew invisible chalk switches in UV ink—hold the light on 'em till the floor clicks.\"",
    reward: "sanity",
    amount: 24,
  },
  {
    caller: "THE POODLE DISPATCH",
    lines: "\"Urgent bulletin: if a curly chocolate-and-white tornado wearing a red star tag finds you, tap [E] to scratch his ears. Peer-reviewed cure for 83% of liminal dread.\"",
    reward: "treat",
    amount: 1,
  },
  {
    caller: "FRONT DESK (FLOOR 05)",
    lines: "\"Good morning! Your 1929 wake-up call is here, and your refrigerator just vaulted a wet-floor sign in Corridor 4. Please tip the bellhop.\"",
    reward: "tokens",
    amount: 4,
  },
  {
    caller: "VCR REPAIR HOTLINE",
    lines: "\"Tall static fella breathing down your neck? Toss a squeaky rubber duck. Apex predators from beyond the veil still have the focus of a moth near a porch bulb.\"",
    reward: "battery",
    amount: 100,
  },
  {
    caller: "COLD CALL FROM DEAD AIR",
    lines: "\"Hi! We've been trying to reach you about your yellow parka's extended warranty. Relax—no pitch today, just three brass quarters and a deep breath.\"",
    reward: "sanity_tokens",
    amount: 3,
  },
];

export const VENDING_OUTCOMES = [
  {
    id: "almond_fizz",
    label: "ALMOND FIZZ DELUXE",
    receipt: "* CLUNK-HISS! Condensation beads on an ice-cold Almond Fizz. Tastes like 1994 rain. (+1 HEART & +40 SANITY)",
  },
  {
    id: "rubber_duck",
    label: "TACTICAL RUBBER DUCK",
    receipt: "* SQUEAK! A dead-eyed yellow rubber duck waddles out of the chute. Every monster in the room forgets its own name.",
  },
  {
    id: "mystery_treat",
    label: "MYSTERY CRUNCH PACK",
    receipt: "* WHIRR-PLOP! A Ziploc of peanut-butter bones tumbles out of slot B-4. Ruffles would commit crimes for these.",
  },
  {
    id: "heart_shake",
    label: "GOLD PHOSPHOR SHAKE",
    receipt: "* JACKPOT! A glowing Gold Phosphor Shake rattles down the chute. Warm as a sunlit hallway. (+1 MAX HEART & FULL HEAL)",
  },
  {
    id: "overcharge_cell",
    label: "TURBO CRANK CELL",
    receipt: "* BZZT! Military-surplus 1994 dynamo cell drops into your glove! Flashlight maxed & +6s Signal Overdrive.",
  },
  {
    id: "bootleg_tape",
    label: "BOOTLEG VHS MYSTERY BOX",
    receipt: "* KA-CHUNK! A warm, unlabelled Bootleg VHS slaps the metal tray—SPLICE IT NOW!",
  },
];

export const PHANTOM_MURALS = [
  { glyph: "cat", caption: "CHALK CAT: \"BOWL A SWIVEL CHAIR. TRUST THE PHYSICS.\"" },
  { glyph: "arrow_tape", caption: "UV CHALK: \"THE MAGNETIC HUM GETS WARMER NEAR THE REEL...\"" },
  { glyph: "smiley", caption: "SCRATCHED IN PEN: \"NOT A PARTYGOER, JUST BAD AT DRAWING FACES :)\"" },
  { glyph: "duck", caption: "UV DOODLE: \"ONE SQUEAKY DUCK BEATS A TEN-FOOT SHADOW.\"" },
  { glyph: "paw", caption: "TINY PAWPRINTS: \"RUFFLES WAS HERE. ELEVEN POUNDS OF MENACE.\"" },
  { glyph: "tv", caption: "PHOSPHOR SKETCH: \"PULSE + ROLLING CHAIR = CLEAN STRIKE.\"" },
  { glyph: "crown", caption: "HIDDEN MARK: \"HOLD LIGHT ON GHOST SWITCHES TILL THEY SING.\"" },
  { glyph: "spiral", caption: "WALL GRAFFITI: \"WAIT... WHICH TURN WAS BRIGHT OAKS BLVD?\"" },
];

export function getComboRank(streak) {
  if (streak >= 8) return { mult: 5, label: "FEVER x5!!", color: "#ff5ce8" };
  if (streak >= 5) return { mult: 4, label: "MAX SIGNAL x4", color: "#5ceeff" };
  if (streak >= 3) return { mult: 3, label: "GROOVE x3", color: "#ffe848" };
  if (streak >= 2) return { mult: 2, label: "SYNC x2", color: "#74ff9e" };
  return { mult: 1, label: "", color: "#ffffff" };
}

// ===== PERSISTENT ARCADE TICKET META-PROGRESSION SHOP =====
export const META_STORAGE_KEY = "ext3_meta_v1";

// Clear Open-Loop Progression Milestones (gives players a reason to push to LV03, LV07, LV10, LV20, LV70, LV99!)
export const RUN_MILESTONES = [
  { floor: 3,  title: "RESCUE RUFFLES",       reward: 20, tag: "LV03", hint: "Find the shaking box in Electrical Station" },
  { floor: 4,  title: "SURVIVE GRABOIDS",     reward: 25, tag: "LV04", hint: "Blow open the Exit Nest in Perfection Valley" },
  { floor: 7,  title: "REACH NAVARRE BEACH",  reward: 35, tag: "LV07", hint: "Swim under the bridge on Cloud Terrace" },
  { floor: 10, title: "CONQUER PASTEL STACKS",reward: 50, tag: "LV10", hint: "Unlocks Midnight Stealth Suit + big ★ payout" },
  { floor: 20, title: "RESCUE MILO",          reward: 100, tag: "LV20", hint: "Shatter the Master Deck & open all 99 floors" },
  { floor: 40, title: "DEEP SIGNAL ARCADE",   reward: 150, tag: "LV40", hint: "Endurance milestone — master the dark sectors" },
  { floor: 70, title: "SUB-STATIC ABYSS",     reward: 250, tag: "LV70", hint: "Legendary depth — elite ★ bonus!" },
  { floor: 99, title: "EJECT THE TRUE CORE",  reward: 500, tag: "LV99", hint: "Switch Channel EXT3 off forever" },
];

export function getNextMilestone(bestFloor = 0) {
  return RUN_MILESTONES.find((m) => bestFloor < m.floor) || RUN_MILESTONES[RUN_MILESTONES.length - 1];
}

// ===== CHALLENGE TAPE MUTATORS (Hades Pact of Punishment Style Bonus ★ Runs!) =====
export const CHALLENGE_MUTATORS = [
  {
    id: "blackout_tape",
    name: "BLACKOUT TAPE",
    icon: "☾",
    color: "#7cf6ff",
    bonusPct: 50,
    desc: "Every room is shrouded in deep darkness — rely on your Crank Light!",
  },
  {
    id: "double_stalkers",
    name: "DOUBLE STALKERS",
    icon: "☠",
    color: "#ff4c68",
    bonusPct: 60,
    desc: "A second relentless Big Bad hunts every floor starting on LV00.",
  },
  {
    id: "glass_run",
    name: "2-HEART GLASS RUN",
    icon: "♥",
    color: "#ff72c8",
    bonusPct: 75,
    desc: "Max Hearts locked to 2 — razor-thin survival for massive ★ payouts.",
  },
  {
    id: "turbo_horrors",
    name: "OVERCLOCKED FOES",
    icon: "⚡",
    color: "#ffe248",
    bonusPct: 40,
    desc: "Monsters move 28% faster & Elite Glitch-Crowned foes appear on LV02+.",
  },
];

export function getMutatorBonusPct(activeMap) {
  if (!activeMap) return 0;
  let total = 0;
  for (const m of CHALLENGE_MUTATORS) {
    if (activeMap[m.id]) total += m.bonusPct;
  }
  return total;
}

export function getMutatorTicketMult(activeMap) {
  return 1 + getMutatorBonusPct(activeMap) / 100;
}

export const META_UPGRADES = [
  {
    id: "hazmat_armor",
    name: "EXTRA HEART",
    icon: "♥",
    color: "#ff5268",
    maxRank: 3,
    baseCost: 22,
    stepCost: 22,
    desc: "+1 Starting Heart every run.",
  },
  {
    id: "pocket_quarters",
    name: "STARTING COINS",
    icon: "¢",
    color: "#ffd84d",
    maxRank: 3,
    baseCost: 14,
    stepCost: 14,
    desc: "Start every run with +3 Coins for machines.",
  },
  {
    id: "turbo_cap",
    name: "QUICK RECHARGE",
    icon: "⚡",
    color: "#5ceeff",
    maxRank: 3,
    baseCost: 20,
    stepCost: 18,
    desc: "Pulse & Dash recharge 14% faster.",
  },
  {
    id: "luck_777",
    name: "LUCKY TICKETS",
    icon: "★",
    color: "#ff88dc",
    maxRank: 3,
    baseCost: 16,
    stepCost: 16,
    desc: "+30% more ★ Tickets earned per run.",
  },
  {
    id: "magnet_coil",
    name: "LOOT MAGNET",
    icon: "◎",
    color: "#74ff9e",
    maxRank: 4,
    baseCost: 12,
    stepCost: 12,
    desc: "Pulls nearby items toward you smoothly.",
  },
  {
    id: "good_boy_vip",
    name: "RUFFLES BOND",
    icon: "🐾",
    color: "#ff9b54",
    maxRank: 2,
    baseCost: 18,
    stepCost: 18,
    desc: "Longer Ruffles Zoomies & bigger pet bonuses.",
  },
];

export function getMetaCost(upg, currentRank) {
  return upg.baseCost + currentRank * upg.stepCost;
}

export function loadMeta() {
  const fresh = {
    tickets: 0,
    totalRuns: 0,
    bestFloor: 0,
    bestScore: 0,
    bestCombo: 0,
    totalStrikes: 0,
    totalImps: 0,
    dailyStreak: 0,
    lastDailyDate: "",
    equippedSkin: "classic",
    unlockedSkins: { classic: true },
    equippedAura: "warm",
    unlockedAuras: { warm: true },
    activeMutators: {},
    milestonesClaimed: {},
    ranks: {},
    achievements: {},
    archive: {
      secrets: {},
      mods: {},
      fusions: {},
      eggs: {},
    },
  };
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (!raw) return fresh;
    const p = JSON.parse(raw);
    const arc = p.archive || {};
    return {
      ...fresh,
      ...p,
      unlockedSkins: { classic: true, ...(p.unlockedSkins || {}) },
      unlockedAuras: { warm: true, ...(p.unlockedAuras || {}) },
      activeMutators: { ...(p.activeMutators || {}) },
      milestonesClaimed: { ...(p.milestonesClaimed || {}) },
      ranks: { ...(p.ranks || {}) },
      achievements: { ...(p.achievements || {}) },
      archive: {
        secrets: { ...(arc.secrets || {}) },
        mods: { ...(arc.mods || {}) },
        fusions: { ...(arc.fusions || {}) },
        eggs: { ...(arc.eggs || {}) },
      },
    };
  } catch {
    return fresh;
  }
}

export function saveMeta(meta) {
  try {
    localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta));
  } catch {}
}

// ===== FLOOR BONUS DARES (Bite-Sized Micro-Challenges Every Level!) =====
export const FLOOR_DARES = [
  {
    id: "bowling",
    name: "BOWLING PRO",
    desc: "Score 1 Chair Bowling STRIKE",
    goal: 1,
    tickets: 14,
    tokens: 4,
    bonus: "tokens",
  },
  {
    id: "ghost_cache",
    name: "PHANTOM HUNTER",
    desc: "Reveal 1 Flashlight Ghost Cache",
    goal: 1,
    tickets: 14,
    tokens: 4,
    bonus: "sanity",
  },
  {
    id: "combo_4",
    name: "SIGNAL GROOVE",
    desc: "Hit a x4 Combo Streak",
    goal: 1,
    tickets: 16,
    tokens: 4,
    bonus: "heal",
  },
  {
    id: "payphone",
    name: "CALL CENTER",
    desc: "Answer the Ringing Payphone",
    goal: 1,
    tickets: 12,
    tokens: 3,
    bonus: "tokens",
  },
  {
    id: "slot_pull",
    name: "HIGH ROLLER",
    desc: "Spin a CRT-777 Slot or Almond-Matic",
    goal: 1,
    tickets: 12,
    tokens: 3,
    bonus: "battery",
  },
  {
    id: "zap_3",
    name: "STATIC SWEEPER",
    desc: "Defeat 3 Monsters on this floor",
    goal: 3,
    tickets: 16,
    tokens: 5,
    bonus: "heal",
  },
];

export function pickFloorDare(floorNum, rng = Math.random) {
  // Always give a super fun, easy-to-try dare on Floor 00 (Bowling, Payphone, or Slot Pull!)
  const pool = floorNum === 0 ? FLOOR_DARES.slice(0, 5) : FLOOR_DARES;
  const pick = pool[Math.floor(rng() * pool.length)];
  return { ...pick, progress: 0, done: false };
}

// ===== SECRET TAPE FUSION SYNERGY DUOS =====
export const TAPE_FUSIONS = [
  {
    id: "disco_ducks",
    mods: ["clown_cartridge", "carpet_skates"],
    name: "DISCO DUCKS",
    color: "#ffea48",
    desc: "Rubber Ducks drop slowing rainbow confetti as they bounce & pop shockwaves!",
  },
  {
    id: "phantom_turbo",
    mods: ["ghost_channel", "fast_forward"],
    name: "PHANTOM TURBO",
    color: "#c87cff",
    desc: "Ghost-dashing through any monster ignites +3.5s of FEVER OVERDRIVE!",
  },
  {
    id: "gold_rush",
    mods: ["phosphor_magnet", "lucky_coin"],
    name: "GOLD RUSH",
    color: "#ffd84d",
    desc: "Every Brass Token you grab zaps the nearest monster with a golden bolt!",
  },
  {
    id: "solar_crt",
    mods: ["sanity_overclock", "prism_beam"],
    name: "SOLAR CRT",
    color: "#ff8c48",
    desc: "Above 70% Sanity your Crank Light blasts extra radial stun ripples!",
  },
  {
    id: "time_billiards",
    mods: ["rewind_buffer", "static_pinball"],
    name: "TIME BILLIARDS",
    color: "#5ceeff",
    desc: "Pulsing with an active Time-Echo double-boosts all bowling furniture speed!",
  },
];

export function getActiveFusions(vhsMods) {
  if (!vhsMods) return [];
  return TAPE_FUSIONS.filter((f) => f.mods.every((id) => Boolean(vhsMods[id])));
}

// ===== CRT-777 BACKROOMS SLOT CABINET OUTCOMES =====
export function rollSlotOutcome(luckRank = 0) {
  const r = Math.random() - luckRank * 0.05;
  if (r < 0.16) {
    return {
      id: "mega_777",
      reels: ["7", "7", "7"],
      label: "7-7-7 MEGA JACKPOT!!",
      color: "#ffe848",
      text: "* DING-DING-DING!! 7-7-7 MEGA JACKPOT!! +8 Tokens, +15 Arcade Tickets, FEVER OVERDRIVE & a FREE Bootleg VHS Draft!!",
    };
  }
  if (r < 0.38) {
    return {
      id: "duck_storm",
      reels: ["🦆", "🦆", "🦆"],
      label: "DUCK STORM!!",
      color: "#ffea48",
      text: "* QUACK-QUACK-QUACK!! Three frantic Squeaky Ducks burst out of the coin tray! Every monster in the room is going feral for them!",
    };
  }
  if (r < 0.58) {
    return {
      id: "imp_heist",
      reels: ["👾", "¢", "👾"],
      label: "STATIC IMP ESCAPED!!",
      color: "#ff68c8",
      text: "* WHOA! A sparkling GOLDEN STATIC IMP popped out of the slot cabinet with a sack of loot — CATCH IT BEFORE IT WARPS OUT!!",
    };
  }
  if (r < 0.78) {
    return {
      id: "heart_jackpot",
      reels: ["♥", "♥", "♥"],
      label: "TRIPLE HEARTS!",
      color: "#ff5272",
      text: "* ♥ ♥ ♥ TRIPLE HEARTS!! Full Health, Full Sanity, +4 Arcade Tickets & a fresh Almond Water!",
    };
  }
  return {
    id: "surge_payout",
    reels: ["⚡", "¢", "⚡"],
    label: "STATIC PAYOUT!",
    color: "#5ceeff",
    text: "* ⚡-¢-⚡ STATIC PAYOUT!! +6 Brass Tokens, +6 Arcade Tickets & 100% Supercharged Crank Light!",
  };
}

// ===== MICRO-ACHIEVEMENTS (Permanent Bonus Tickets & Golden CRT Toasts!) =====
export const ACHIEVEMENTS = {
  first_strike: { name: "ALLEY CAT", desc: "Score your first Chair Bowling STRIKE!", tickets: 10 },
  good_boy: { name: "BEST FRIEND", desc: "Rescue the miniature poodle on Floor 03!", tickets: 15 },
  jackpot_777: { name: "HIGH ROLLER 777", desc: "Hit a 7-7-7 Mega Jackpot on CRT-777!", tickets: 15 },
  fever_ignite: { name: "CHANNEL 99", desc: "Ignite FEVER OVERDRIVE!", tickets: 12 },
  imp_buster: { name: "GOBLIN CATCHER", desc: "Bust a Golden Static Imp!", tickets: 12 },
  tape_fusion: { name: "SIGNAL ALCHEMIST", desc: "Unlock a Secret Tape Fusion duo!", tickets: 15 },
  bright_oaks_fan: { name: "CUL-DE-SAC LOCAL", desc: "Trigger the Bright Oaks Blvd goat rescue!", tickets: 10 },
  floor_05: { name: "HOTEL GUEST", desc: "Reach Floor 05 — Terror Hotel!", tickets: 12 },
  floor_10: { name: "DEEP ARCHIVIST", desc: "Reach Floor 10 — Bumper Crop!", tickets: 18 },
  floor_20: { name: "EXT3 MASTER", desc: "Reach Floor 20 — Master Tape unlocked!", tickets: 30 },
};
