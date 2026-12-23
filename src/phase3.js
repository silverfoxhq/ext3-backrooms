// EXT3 // BACKROOMS 99 — PHASE 3: METROIDVANIA PUZZLES, GADGET GATES & DEEP-FLOOR COMPLEXITY!
// - Multi-Room Circuit Relay Vaults (LV03+): flip 2-3 color-coded relays across rooms to crack a Vault!
// - Photo-Sensor Light Eyes (LV04+): shine your Crank Flashlight straight into the eye to unlock a cache!
// - Weighted Chair Pressure Plates (LV05+): Pulse a rolling chair onto the floor plate to pop a lockbox!
// - Metroidvania Upgrade Gates (LV01+ teasers -> LV04/LV08/LV12/LV15 unlocks): "Come back with X!"

export const RELAY_COLORS = [
  { id: "cyan", name: "CYAN", hex: "#5ceeff" },
  { id: "gold", name: "GOLD", hex: "#ffe848" },
  { id: "magenta", name: "MAGENTA", hex: "#ff68d8" },
];

export const UPGRADE_GATE_DEFS = {
  uv_seal: {
    id: "uv_seal",
    reqUpgrade: "uv_lens",
    reqAltUpgrade: null,
    badge: "UV SEAL",
    color: "#c878ff",
    reqLabel: "UV PHANTOM LENS (LV04)",
    hint: "* PHANTOM INK LOCK — Shimmering ultraviolet runes seal this cache.\n  Unlock the UV Phantom Lens on Floor 04, then come back (or unlock later floors' UV Seals) to crack it open!",
    openText: "* UV PHANTOM SEAL DISSOLVED!! Hidden ultraviolet runes flash bright violet and the archive cache pops open! (+15 ★, +6¢ & +1 Heart!)",
    tickets: 15,
    tokens: 6,
    score: 900,
    draft: false,
  },
  grip_cage: {
    id: "grip_cage",
    reqUpgrade: "grip_cleats",
    reqAltUpgrade: null,
    badge: "SLIP-LOCK",
    color: "#68ffb0",
    reqLabel: "ALL-TERRAIN CLEATS (LV08)",
    hint: "* OIL-SLICK VAULT FLOOR — Your boots spin out on the hyper-slick maintenance grating!\n  Come back with the All-Terrain Cleats from Floor 08 to reach the prize inside!",
    openText: "* ALL-TERRAIN CLEATS LOCKED IN!! You stride effortlessly across the slick grating and raid the Vault! (+18 ★, +6¢ & Full Sanity!)",
    tickets: 18,
    tokens: 6,
    score: 1100,
    draft: false,
  },
  phase_shutter: {
    id: "phase_shutter",
    reqUpgrade: "phase_cloak",
    reqAltUpgrade: "chrono_coil",
    badge: "PHASE GATE",
    color: "#5ceeff",
    reqLabel: "PHASE CLOAK (LV12) or CHRONO COIL (LV15)",
    hint: "* LASER MOTION SHUTTER — The security steel door slams shut the millisecond its motion eye sees you!\n  Return with the Phase Cloak (LV12) or Chrono Coil (LV15) to slip past undetected!",
    openText: "* SECURITY SHUTTER BYPASSED!! You phase straight past the motion eye into the VIP Archive Stash! (+24 ★, +8¢ & Bootleg VHS Draft!)",
    tickets: 24,
    tokens: 8,
    score: 1500,
    draft: true,
  },
};

export function pickUpgradeGateForFloor(floorNum) {
  // Tease UV Seal early on LV01 & LV03 so players feel that Animal Well "I can't open this yet!" thrill,
  // then escalate to Grip Cage & Phase Shutter as floors deepen!
  if (floorNum === 1 || floorNum === 3 || floorNum === 4 || floorNum === 6) return UPGRADE_GATE_DEFS.uv_seal;
  if (floorNum === 5 || floorNum === 8 || floorNum === 9 || floorNum === 11) return UPGRADE_GATE_DEFS.grip_cage;
  if (floorNum >= 10) {
    const list = [UPGRADE_GATE_DEFS.uv_seal, UPGRADE_GATE_DEFS.grip_cage, UPGRADE_GATE_DEFS.phase_shutter];
    return list[floorNum % list.length];
  }
  return null;
}

export function isUpgradeGateSatisfied(gate, upgrades) {
  if (!gate || !upgrades) return false;
  if (gate.reqUpgrade && upgrades[gate.reqUpgrade]) return true;
  if (gate.reqAltUpgrade && upgrades[gate.reqAltUpgrade]) return true;
  return false;
}
