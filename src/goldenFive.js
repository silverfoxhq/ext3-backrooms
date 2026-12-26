// EXT3 // BACKROOMS 99 — "THE GOLDEN FIVE" (Floors 00–05 Masterpiece Polish Pack!)
// Bespoke interactive landmarks, smashable themed props, funny PA/Copier lore,
// Biscuit's Floor 03 pawprint trail, VHS Signal Compass, and Balatro-style Floor Clear Grades!

export const CRATE_STYLES = {
  0: { name: "CARD BOX", body: "#c49a56", lid: "#e2bc76", tape: "#ffe848", shard: ["#e2bc76", "#c49a56", "#ffe848"] },
  1: { name: "M.E.G. CRATE", body: "#5b6d54", lid: "#7d9674", tape: "#ffd648", shard: ["#7d9674", "#ffd648", "#c8d6c2"] },
  2: { name: "COPPER KEG", body: "#9c522c", lid: "#d47a42", tape: "#5ceeff", shard: ["#d47a42", "#ff9848", "#ffe866"] },
  3: { name: "CAPACITOR BOX", body: "#3c5472", lid: "#5a7ca2", tape: "#5ceeff", shard: ["#5ceeff", "#9ceeff", "#ffe848"] },
  4: { name: "FILE BANKER", body: "#d2d8de", lid: "#eef4fa", tape: "#ff6892", shard: ["#eef4fa", "#a8c4d8", "#ffe866"] },
  5: { name: "VELVET HATBOX", body: "#8c223c", lid: "#bd3456", tape: "#ffe266", shard: ["#bd3456", "#ffe266", "#ff92b8"] },
  6: { name: "FUSE BOX", body: "#262c38", lid: "#3e485c", tape: "#74ff9e", shard: ["#74ff9e", "#ffe848", "#687892"] },
  7: { name: "DRIFTWOOD CHEST", body: "#5c4a38", lid: "#846c54", tape: "#62f4ff", shard: ["#846c54", "#62f4ff", "#ffe296"] },
  8: { name: "GEODE CRATE", body: "#3e4a44", lid: "#5e7268", tape: "#52ffba", shard: ["#52ffba", "#88ffd4", "#a8c2b6"] },
  9: { name: "MOVING BOX", body: "#a6845a", lid: "#c8a476", tape: "#ff88c2", shard: ["#c8a476", "#ff88c2", "#ffe87a"] },
  10: { name: "APPLE BUSHEL", body: "#b87432", lid: "#dc9a50", tape: "#ff5454", shard: ["#dc9a50", "#ff5454", "#ffe268"] },
};

export const LOBBY_PA_LINES = [
  "* [PA INTERCOM] \"Attention wanderers: The carpet is damp by municipal ordinance. Please stop leaving towels.\"",
  "* [PA INTERCOM] \"Courtesy reminder: Do not make eye contact with the Bacteria, do not name it, and do not offer it your lunch.\"",
  "* [PA INTERCOM] \"Lost & Found: One yellow parka, three warm cassettes, and an eleven-pound curly poodle demanding peanut butter.\"",
  "* [PA INTERCOM] \"Management congratulates Floor 00 on 11,420 consecutive days of humming at an unblinking 60 Hertz.\"",
];

export const COPIER_MEMOS = [
  "* [PHOTOCOPIER PRINTS] \"MEMO #404: Gravity in Cubicle Sector B is optional on Tuesdays. Initial and return to HR.\"",
  "* [PHOTOCOPIER PRINTS] \"EMPLOYEE OF THE MONTH: THE BACTERIA (Zero sick days. Never leaves Corridor 4.)\"",
  "* [PHOTOCOPIER PRINTS] \"IT NOTICE: Whoever printed 800 copies of 'BUBBA WAS HERE' at 3 AM, please order more cyan toner.\"",
  "* [PHOTOCOPIER PRINTS] \"SAFETY BULLETIN: If an office chair rolls toward you on its own, hit [SPACE] and establish seniority.\"",
];

export function computeFloorGrade({ elapsedSec = 90, damageTaken = 0, maxCombo = 0, cratesBroken = 0, secretsFound = 0 }) {
  let pts = 100;
  if (elapsedSec <= 55) pts += 25;
  else if (elapsedSec <= 95) pts += 12;
  else if (elapsedSec > 180) pts -= 15;

  if (damageTaken === 0) pts += 30; // No-hit perfection!
  else pts -= Math.min(35, damageTaken * 12);

  pts += Math.min(25, maxCombo * 4);
  pts += Math.min(15, cratesBroken * 2);
  pts += Math.min(20, secretsFound * 8);

  if (pts >= 150) {
    return { grade: "S+", color: "#ff5ce8", bonusTickets: 18, bonusScore: 2000, title: "SIGNAL LEGEND!!" };
  }
  if (pts >= 128) {
    return { grade: "S", color: "#ffe848", bonusTickets: 12, bonusScore: 1200, title: "FLAWLESS BROADCAST!" };
  }
  if (pts >= 102) {
    return { grade: "A", color: "#5ceeff", bonusTickets: 8, bonusScore: 700, title: "CLEAN TRANSMISSION" };
  }
  return { grade: "B", color: "#74ff9e", bonusTickets: 5, bonusScore: 350, title: "SIGNAL SURVIVED" };
}
