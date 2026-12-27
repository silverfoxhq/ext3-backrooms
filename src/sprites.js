// Hand-drawn Wax-Crayon & Risograph Chromatic Sprite Bakery
// Pre-bakes 3 "boil" animation frames per sprite using sketchy colored-pencil
// hatching, vermilion/cobalt chromatic split rims, and tactile tooth grain.

// 3x Supersampled High-Fidelity Illustrated Sprite Bakery + Procedural Crayon Fallbacks
import {
  buildHDAlmondWater,
  buildHDApexBacteria,
  buildHDApexMimic,
  buildHDApexPartyhost,
  buildHDApexVoidWarden,
  buildHDBattery,
  buildHDDogTreat,
  buildHDDuller,
  buildHDExitTV,
  buildHDFaceling,
  buildHDFurniture,
  buildHDHeartUp,
  buildHDHound,
  buildHDPhantom,
  buildHDPlayer,
  buildHDPlayerSwim,
  buildHDPoodle,
  buildHDPoodleRunt,
  buildHDSkitter,
  buildHDSmudge,
  buildHDTape,
  buildHDTerminal,
  buildHDWatcher,
  buildHDWretch,
} from "./hdSprites.js";

function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function createCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function crayonEllipse(ctx, cx, cy, rx, ry, color, rng, density = 1.0, angle = -0.35, alpha = 0.72) {
  const area = Math.PI * rx * ry;
  const strokes = Math.max(12, Math.floor(area * 0.52 * density));
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  for (let i = 0; i < strokes; i++) {
    const r = Math.sqrt(rng()) * (0.94 + rng() * 0.16);
    const th = rng() * Math.PI * 2;
    const x = cx + Math.cos(th) * rx * r;
    const y = cy + Math.sin(th) * ry * r;
    const len = 2.0 + rng() * Math.max(2.4, Math.min(rx, ry) * 0.55);
    const a = angle + (rng() - 0.5) * 0.75;
    ctx.globalAlpha = alpha * (0.42 + rng() * 0.58);
    ctx.lineWidth = 0.85 + rng() * 1.15;
    ctx.beginPath();
    ctx.moveTo(x - Math.cos(a) * len * 0.5, y - Math.sin(a) * len * 0.5);
    ctx.lineTo(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5);
    ctx.stroke();
  }
  ctx.restore();
}

function crayonOutline(ctx, cx, cy, rx, ry, color, rng, count = 20, offsetX = 0, offsetY = 0, alpha = 0.75) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  for (let i = 0; i < count; i++) {
    const a0 = (i / count) * Math.PI * 2 + (rng() - 0.5) * 0.25;
    const a1 = a0 + 0.35 + rng() * 0.35;
    const j0 = 0.94 + rng() * 0.18;
    const j1 = 0.94 + rng() * 0.18;
    ctx.globalAlpha = alpha * (0.45 + rng() * 0.55);
    ctx.lineWidth = 0.8 + rng() * 0.95;
    ctx.beginPath();
    ctx.moveTo(cx + offsetX + Math.cos(a0) * rx * j0, cy + offsetY + Math.sin(a0) * ry * j0);
    ctx.lineTo(cx + offsetX + Math.cos(a1) * rx * j1, cy + offsetY + Math.sin(a1) * ry * j1);
    ctx.stroke();
  }
  ctx.restore();
}

function crayonRect(ctx, x, y, w, h, color, rng, density = 1.0, alpha = 0.78) {
  const count = Math.max(10, Math.floor(w * h * 0.4 * density));
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  for (let i = 0; i < count; i++) {
    const px = x + rng() * w;
    const py = y + rng() * h;
    const len = 2 + rng() * 4.2;
    const a = -0.3 + (rng() - 0.5) * 0.7;
    ctx.globalAlpha = alpha * (0.45 + rng() * 0.55);
    ctx.lineWidth = 0.9 + rng() * 1.1;
    ctx.beginPath();
    ctx.moveTo(px - Math.cos(a) * len * 0.5, py - Math.sin(a) * len * 0.5);
    ctx.lineTo(px + Math.cos(a) * len * 0.5, py + Math.sin(a) * len * 0.5);
    ctx.stroke();
  }
  ctx.restore();
}

// Main Character: Iconic Backrooms Async Hazmat Suit (retaining our vibrant crayon-glitch palette!)
function buildPlayerFrame(seed, dir = "down") {
  const c = createCanvas(36, 40);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);

  // Chromatic grounded shadow
  crayonEllipse(ctx, 18, 36, 10, 3.0, "#126dff", rng, 1.0, 0.05, 0.55);

  // Heavy dark rubber hazmat boots
  crayonRect(ctx, 11.5, 31, 5, 5.5, "#1d1a28", rng, 1.4, 0.96);
  crayonRect(ctx, 19.5, 31, 5, 5.5, "#1d1a28", rng, 1.4, 0.96);
  ctx.fillStyle = "#ff4018";
  ctx.fillRect(11.5, 30.5, 5, 1.3); // taped boot cuff
  ctx.fillRect(19.5, 30.5, 5, 1.3);

  // Hazmat air-tank backpack peeking on back/side
  if (dir === "left" || dir === "right") {
    const bx = dir === "left" ? 21.5 : 8.5;
    crayonRect(ctx, bx, 18, 5.5, 10.5, "#2b3952", rng, 1.4, 0.95);
    ctx.fillStyle = "#3ceeff";
    ctx.fillRect(bx + 1.2, 19.5, 3, 2.2); // oxygen gauge
  }

  // Hazmat suit torso & baggy trousers (golden-yellow suit with vermilion/cobalt chromatic edge!)
  crayonOutline(ctx, 18, 25, 8.6, 8.4, "#ff3b14", rng, 16, -1.2, 0.4, 0.72);
  crayonOutline(ctx, 18, 25, 8.6, 8.4, "#1684ff", rng, 16, 1.2, 0.2, 0.72);
  crayonEllipse(ctx, 18, 25, 7.6, 8.0, "#ffd62e", rng, 1.55, -0.3, 0.95);
  crayonEllipse(ctx, 17, 24, 5.5, 5.8, "#ffe96b", rng, 1.1, -0.2, 0.72);

  // Dark waist seal & chest harness straps + Async orange chest stripe
  ctx.fillStyle = "#22202e";
  ctx.fillRect(11.5, 27, 13, 2);
  ctx.fillRect(14, 19, 1.8, 8);
  ctx.fillRect(20.2, 19, 1.8, 8);
  ctx.fillStyle = "#ff4218";
  ctx.fillRect(15.8, 21.5, 4.4, 2.2); // Async badge patch

  // Hazmat sleeves & dark charcoal insulated gloves
  crayonEllipse(ctx, 9.2, 23.5, 2.8, 4.4, "#ffca24", rng, 1.3, -0.5, 0.92);
  crayonEllipse(ctx, 26.8, 23.5, 2.8, 4.4, "#ffca24", rng, 1.3, 0.5, 0.92);
  ctx.fillStyle = "#1b1926";
  ctx.fillRect(7.5, 26.5, 3.6, 3.2);
  ctx.fillRect(25, 26.5, 3.6, 3.2);

  // Rounded Hazmat Hood with chromatic vermilion/cobalt outline glow!
  crayonOutline(ctx, 18, 13.0, 9.6, 8.6, "#1784ff", rng, 18, 1.4, 0.5, 0.78);
  crayonOutline(ctx, 18, 13.0, 9.4, 8.4, "#ff3814", rng, 16, -1.3, -0.4, 0.76);
  crayonEllipse(ctx, 18, 13.0, 8.8, 7.8, "#ffd936", rng, 1.6, -0.3, 0.96);
  crayonEllipse(ctx, 16.5, 8.8, 4.8, 2.4, "#fff294", rng, 1.0, -0.2, 0.65);

  if (dir !== "up") {
    // Dark reflective glass hazmat visor!
    const vxOff = dir === "left" ? -2.4 : dir === "right" ? 2.4 : 0;
    const vw = dir === "down" ? 11.4 : 9.4;
    const vx = 18 - vw / 2 + vxOff;
    ctx.fillStyle = "#262838"; // rubber visor gasket
    ctx.fillRect(vx - 1.2, 9.2, vw + 2.4, 8.6);
    ctx.fillStyle = "#0b1424"; // deep tinted visor glass
    ctx.fillRect(vx, 10.2, vw, 6.6);
    // Crisp cyan glass sheen across visor
    ctx.fillStyle = "rgba(88, 236, 255, 0.45)";
    ctx.fillRect(vx + 1.2, 11.0, vw - 3.6, 1.6);
    ctx.fillStyle = "#e8fcff";
    ctx.fillRect(vx + 1.6, 11.2, 3.2, 1.1);
    // Subtle glowing eyes behind visor glass
    ctx.fillStyle = "#ffe87a";
    ctx.fillRect(Math.round(vx + vw * 0.28), 13.4, 1.7, 1.7);
    ctx.fillRect(Math.round(vx + vw * 0.64), 13.4, 1.7, 1.7);
    // Chin respirator canister
    ctx.fillStyle = "#2a2d3d";
    ctx.fillRect(16 + vxOff * 0.6, 17.5, 4, 2.6);
    ctx.fillStyle = "#48f2ff";
    ctx.fillRect(17 + vxOff * 0.6, 18.2, 2, 1.2);
  } else {
    // Back view: pressurized oxygen cylinder pack + twin hoses!
    crayonRect(ctx, 12.5, 17.5, 11, 11, "#2a354a", rng, 1.4, 0.96);
    ctx.fillStyle = "#7a8ea8";
    ctx.fillRect(14, 18.5, 3, 9);
    ctx.fillRect(19, 18.5, 3, 9);
    ctx.fillStyle = "#ff4218";
    ctx.fillRect(14, 20, 8, 1.8);
    ctx.fillStyle = "#42f2ff";
    ctx.fillRect(16.8, 23.2, 2.4, 2.4);
  }

  return c;
}

// Monster 1: Mold Clump / Smudge (Lore-accurate damp charcoal-mold body, outlined in signature crayon colors!)
function buildSmudgeFrame(seed, awake = false) {
  const c = createCanvas(40, 42);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);

  // Signature chromatic crayon rim outline ONLY on the silhouette edge!
  crayonOutline(ctx, 20, 23, 13.6, 13.8, "#ff3b14", rng, 18, -1.6, 0.5, 0.78);
  crayonOutline(ctx, 20, 23, 13.6, 13.8, "#18b4ff", rng, 18, 1.6, -0.5, 0.78);

  // Lore-accurate muted Backrooms damp mold / wet carpet-soot body
  crayonEllipse(ctx, 20, 37, 12, 3.2, "#121116", rng, 1.0, 0.02, 0.55);
  crayonEllipse(ctx, 11.5, 11, 3.4, 4.4, "#2f302a", rng, 1.3, -0.2, 0.92);
  crayonEllipse(ctx, 28.5, 11, 3.4, 4.4, "#2f302a", rng, 1.3, 0.2, 0.92);
  crayonEllipse(ctx, 20, 23, 12.4, 12.8, "#292a26", rng, 1.5, -0.35, 0.96);
  crayonEllipse(ctx, 19, 25, 9.6, 8.6, "#3f4238", rng, 1.3, -0.2, 0.92);
  crayonEllipse(ctx, 20, 15.5, 7.2, 4.6, "#696b5e", rng, 1.3, 0, 0.90); // pale dusty face mask

  if (!awake) {
    ctx.fillStyle = "#121016";
    ctx.fillRect(14, 15, 4, 1.4);
    ctx.fillRect(22, 15, 4, 1.4);
  } else {
    ctx.fillStyle = "#09080c";
    ctx.fillRect(13.5, 13.5, 4.5, 3.4);
    ctx.fillRect(22, 13.5, 4.5, 3.4);
    ctx.fillStyle = "#f2eed6";
    ctx.fillRect(15, 14.4, 1.8, 1.8);
    ctx.fillRect(23.2, 14.4, 1.8, 1.8);
  }
  ctx.fillStyle = "#181414";
  ctx.fillRect(17, 18.5, 6, 1.6);
  return c;
}

// Monster 2: Shadow Wretch / Faceling Phantom (Lore-accurate hollow ash-smoke cloak, outlined in cyan/magenta!)
function buildPhantomFrame(seed) {
  const c = createCanvas(34, 44);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);

  // Chromatic outline halo only
  crayonOutline(ctx, 17, 23, 8.4, 14.2, "#18d4ff", rng, 18, 1.5, 0, 0.78);
  crayonOutline(ctx, 17, 23, 8.4, 14.2, "#ff2a78", rng, 16, -1.5, 0, 0.72);

  // Lore-accurate tattered shadow-ash cloak & pale faceless head (Faceling!)
  crayonEllipse(ctx, 17, 39, 8.0, 2.8, "#0e0d14", rng, 0.9, 0, 0.52);
  crayonEllipse(ctx, 17, 25, 7.2, 12.6, "#1c1d24", rng, 1.4, -1.45, 0.94);
  crayonEllipse(ctx, 17, 23, 5.4, 10.0, "#2f313b", rng, 1.2, -1.5, 0.86);
  crayonEllipse(ctx, 17, 11, 6.4, 6.0, "#b8b3a6", rng, 1.35, -0.2, 0.92); // eerie pale Faceling skin!
  crayonOutline(ctx, 17, 11, 6.9, 6.5, "#36d8ff", rng, 14, 1.1, 0, 0.72);

  // Subtle blurred static across blank Faceling face
  ctx.fillStyle = "rgba(24, 20, 32, 0.55)";
  ctx.fillRect(11, 10.5, 12, 1.4);
  ctx.fillRect(12.5, 12.5, 9, 1.2);
  return c;
}

// Monster 3: Deathmoth / Skin-Crawler Skitter (Lore-accurate pale bone/chitin body, outlined in scarlet/amber!)
function buildSkitterFrame(seed) {
  const c = createCanvas(36, 32);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);

  // Dark obsidian jointed crawler legs with thin crimson outline highlight
  const legDirs = [-1, 1];
  for (const side of legDirs) {
    for (let i = 0; i < 3; i++) {
      const y0 = 15 + i * 3;
      const jitter = (rng() - 0.5) * 4;
      ctx.strokeStyle = "#ff3848";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(18 + side * 5, y0);
      ctx.lineTo(18 + side * 12, y0 - 4 + jitter);
      ctx.lineTo(18 + side * 15, y0 + 5 + jitter);
      ctx.stroke();

      ctx.strokeStyle = "#221e1a";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(18 + side * 5, y0);
      ctx.lineTo(18 + side * 12, y0 - 4 + jitter);
      ctx.lineTo(18 + side * 15, y0 + 5 + jitter);
      ctx.stroke();
    }
  }
  // Signature vibrant crayon outline only
  crayonOutline(ctx, 18, 17, 9.2, 6.9, "#ff3b14", rng, 14, -1.1, 0.6, 0.78);
  crayonOutline(ctx, 18, 17, 9.2, 6.9, "#ffe042", rng, 14, 1.1, -0.6, 0.74);
  // Lore-accurate dusty chitin / bone-gray thorax
  crayonEllipse(ctx, 18, 17, 8.2, 5.8, "#3a352e", rng, 1.5, 0, 0.96);
  crayonEllipse(ctx, 18, 16.5, 5.8, 3.8, "#6e6556", rng, 1.2, 0, 0.88);

  // Cluster of pale insectoid eyes
  const eyes = [[14, 15], [17.5, 14], [21, 15], [16, 18], [19.5, 18]];
  for (const [ex, ey] of eyes) {
    ctx.fillStyle = "#fff5d4";
    ctx.fillRect(ex, ey, 1.8, 1.8);
  }
  return c;
}

// Monster 4: Backrooms Smiler! (Lore-accurate pitch-black void with chilling white eyes & glowing smile, outlined in cyan/red!)
function buildWatcherFrame(seed) {
  const c = createCanvas(36, 38);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);

  crayonEllipse(ctx, 18, 33, 8.5, 2.4, "#0d0b12", rng, 0.9, 0, 0.55);
  // Signature vibrant crayon outline rim only
  crayonOutline(ctx, 18, 17, 10.8, 10.8, "#ff3b14", rng, 16, -1.3, 0, 0.78);
  crayonOutline(ctx, 18, 17, 10.8, 10.8, "#36f2ff", rng, 16, 1.3, 0, 0.82);

  // Authentic Backrooms Smiler pitch-black shadow mass
  crayonEllipse(ctx, 18, 17, 9.8, 9.8, "#0a090f", rng, 1.6, -0.2, 0.98);
  crayonEllipse(ctx, 18, 17, 7.8, 7.8, "#14121c", rng, 1.2, 0, 0.92);

  // Iconic luminous white Smiler eyes
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(14, 14, 2.1, 0, Math.PI * 2);
  ctx.arc(22, 14, 2.1, 0, Math.PI * 2);
  ctx.fill();

  // Iconic wide glowing jagged Backrooms Smiler grin!
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(18, 17.5, 5.5, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  for (let tx = 13.5; tx <= 21.5; tx += 2) {
    ctx.fillRect(tx, 20.5, 1.2, 2.2);
  }
  return c;
}

// Shifting Living Furniture Sprites — bold, unmistakable real-world silhouettes!
function buildFurnitureFrame(seed, style) {
  const c = createCanvas(30, 32);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);

  // Clean grounded dark floor shadow (distinct from monster red chase rings!)
  ctx.fillStyle = "rgba(12, 10, 20, 0.36)";
  ctx.fillRect(4, 24, 22, 5);

  if (style === "armchair") {
    // Vintage burgundy & gold armchair with unmistakable high backrest + two armrests!
    ctx.fillStyle = "#5c1426";
    ctx.fillRect(5, 5, 20, 19);
    crayonRect(ctx, 6, 5, 18, 9, "#b82e4c", rng, 1.5, 0.96); // high backrest
    crayonRect(ctx, 7, 14, 16, 8, "#f0b848", rng, 1.4, 0.95); // gold seat cushion
    // Two distinct rounded armrests
    ctx.fillStyle = "#8a1e38";
    ctx.fillRect(3, 12, 5, 12);
    ctx.fillRect(22, 12, 5, 12);
    // Wooden feet
    ctx.fillStyle = "#3a1e10";
    ctx.fillRect(5, 24, 3, 4);
    ctx.fillRect(22, 24, 3, 4);
  } else if (style === "desk") {
    // Classic Backrooms Office Desk with wooden tabletop, metal legs, PC monitor & chair!
    ctx.fillStyle = "#4d3622";
    ctx.fillRect(3, 12, 24, 14);
    // Wooden desktop top
    crayonRect(ctx, 3, 11, 24, 8, "#d4a66a", rng, 1.5, 0.96);
    ctx.fillStyle = "#f0cb92";
    ctx.fillRect(4, 11, 22, 2);
    // Drawer front & handles on right side
    ctx.fillStyle = "#7a5330";
    ctx.fillRect(17, 19, 9, 6);
    ctx.fillStyle = "#ffe099";
    ctx.fillRect(20, 21, 3, 1);
    ctx.fillRect(20, 23.5, 3, 1);
    // Left desk leg
    ctx.fillStyle = "#3c3a42";
    ctx.fillRect(4, 19, 3, 8);
    // Retro beige office CRT monitor sitting on top of the desk!
    ctx.fillStyle = "#e0d8c0";
    ctx.fillRect(7, 4, 12, 9);
    ctx.fillStyle = "#22384a";
    ctx.fillRect(8.5, 5.5, 9, 6);
    ctx.fillStyle = "#52f4ff";
    ctx.fillRect(9.5, 6.5, 5, 1.5);
    ctx.fillRect(9.5, 9, 7, 1);
  } else if (style === "arcade") {
    // Unmistakable Upright Arcade Cabinet with marquee, glowing screen, joystick & coin door!
    ctx.fillStyle = "#1a0e38";
    ctx.fillRect(6, 2, 18, 26);
    ctx.strokeStyle = "#ff38b8";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(6.5, 2.5, 17, 25);
    // Glowing top marquee banner
    ctx.fillStyle = "#ffe842";
    ctx.fillRect(8, 4, 14, 3);
    // CRT screen
    crayonRect(ctx, 8, 8, 14, 8, "#38f2ff", rng, 1.4, 0.95);
    // Control deck with joystick & buttons
    ctx.fillStyle = "#3a1e6e";
    ctx.fillRect(7, 16, 16, 4);
    ctx.fillStyle = "#ff2b4a";
    ctx.fillRect(10, 15, 2, 3); // joystick
    ctx.fillStyle = "#ffe842";
    ctx.fillRect(15, 17, 2, 2);
    ctx.fillRect(18, 17, 2, 2);
    // Red glowing coin-slot door
    ctx.fillStyle = "#100822";
    ctx.fillRect(10, 21, 10, 5);
    ctx.fillStyle = "#ff4d24";
    ctx.fillRect(12, 22.5, 2, 2);
    ctx.fillRect(16, 22.5, 2, 2);
  } else if (style === "block") {
    // Playplace Giant Toy Alphabet Block ("A")
    ctx.fillStyle = "#d92b3a";
    ctx.fillRect(4, 6, 22, 20);
    ctx.fillStyle = "#ffe23b";
    ctx.fillRect(4, 6, 22, 6);
    ctx.strokeStyle = "#187eff";
    ctx.lineWidth = 1.6;
    ctx.strokeRect(4.5, 6.5, 21, 19);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 11px monospace";
    ctx.textAlign = "center";
    ctx.fillText("A", 15, 22);
  } else if (style === "crate") {
    // Heavy Industrial Wooden Shipping Crate with diagonal cross-brace
    ctx.fillStyle = "#6e4c2e";
    ctx.fillRect(4, 7, 22, 19);
    crayonRect(ctx, 5, 8, 20, 17, "#b8824c", rng, 1.4, 0.92);
    ctx.strokeStyle = "#3a2414";
    ctx.lineWidth = 2;
    ctx.strokeRect(5, 8, 20, 17);
    ctx.beginPath();
    ctx.moveTo(5, 8);
    ctx.lineTo(25, 25);
    ctx.moveTo(25, 8);
    ctx.lineTo(5, 25);
    ctx.stroke();
  } else {
    // Pastel Poolrooms Slatted Wooden/Ceramic Locker Bench with legs!
    ctx.fillStyle = "#6e4e5e";
    ctx.fillRect(4, 18, 3, 9);
    ctx.fillRect(23, 18, 3, 9);
    ctx.fillStyle = "#f2a6bd";
    ctx.fillRect(2, 11, 26, 9);
    ctx.fillStyle = "#9cf0d6";
    ctx.fillRect(3, 11, 24, 3);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(3, 15, 24, 2);
    ctx.strokeStyle = "#7a4e62";
    ctx.lineWidth = 1;
    ctx.strokeRect(2.5, 11.5, 25, 8);
  }
  return c;
}

function buildTapeFrame(seed) {
  const c = createCanvas(26, 22);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);

  crayonEllipse(ctx, 13, 18, 9, 2.5, "#32e8ff", rng, 0.9, 0, 0.48);
  crayonRect(ctx, 3, 4, 19, 12, "#ff3b14", rng, 0.9, 0.65);
  crayonRect(ctx, 5, 5, 19, 12, "#1994ff", rng, 0.9, 0.65);
  crayonRect(ctx, 4, 4.5, 18, 11.5, "#191529", rng, 1.35, 0.92);
  crayonRect(ctx, 6.5, 6.5, 13, 4.2, "#ffd14a", rng, 1.4, 0.92);
  ctx.fillStyle = "#62f4ff";
  ctx.fillRect(8, 12, 3, 2.5);
  ctx.fillRect(15, 12, 3, 2.5);
  return c;
}

function buildTerminalFrame(seed) {
  const c = createCanvas(30, 32);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);

  crayonRect(ctx, 8, 21, 14, 8, "#d49eb2", rng, 1.1, 0.88);
  crayonRect(ctx, 9, 22, 12, 6, "#88d6c2", rng, 0.7, 0.55);
  crayonRect(ctx, 4, 5, 22, 17, "#242033", rng, 1.3, 0.94);
  crayonOutline(ctx, 15, 13, 12, 9, "#ff481c", rng, 12, -1, 0, 0.55);
  crayonOutline(ctx, 15, 13, 12, 9, "#24b4ff", rng, 12, 1, 0, 0.55);
  crayonRect(ctx, 7, 8, 16, 11, "#3ee4ff", rng, 1.3, 0.92);
  ctx.fillStyle = "#ffaa33";
  ctx.fillRect(8.5, 9.5, 5, 1.5);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(8.5, 13.5, 11, 1.5);
  ctx.fillRect(8.5, 16, 7, 1.5);
  return c;
}

function buildPalmFrame(seed) {
  const c = createCanvas(36, 40);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);

  crayonEllipse(ctx, 18, 34, 12, 4, "#fff29e", rng, 0.85, 0, 0.45);
  crayonRect(ctx, 11, 25, 14, 10, "#f2a6bd", rng, 1.3, 0.92);
  crayonRect(ctx, 12, 26, 12, 3, "#96e0c6", rng, 1.1, 0.8);

  const fronds = [
    [-11, -12], [-14, -4], [-8, -17], [0, -19], [9, -16], [14, -5], [11, -12],
  ];
  fronds.forEach(([dx, dy], idx) => {
    const col = idx % 3 === 0 ? "#189642" : idx % 3 === 1 ? "#2cd158" : "#0b5e4a";
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.moveTo(18, 25);
    ctx.quadraticCurveTo(18 + dx * 0.55, 25 + dy * 0.9, 18 + dx, 25 + dy);
    ctx.stroke();

    ctx.strokeStyle = "#d8ff42";
    ctx.lineWidth = 1.0;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(18, 24);
    ctx.quadraticCurveTo(18 + dx * 0.5, 24 + dy * 0.85, 18 + dx * 0.85, 24 + dy * 0.85);
    ctx.stroke();
    ctx.restore();
  });
  return c;
}

function buildCoralFrame(seed) {
  const c = createCanvas(30, 30);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);

  crayonEllipse(ctx, 15, 23, 10, 4, "#24f0ff", rng, 0.8, 0, 0.4);
  crayonEllipse(ctx, 10, 16, 4.5, 8, "#8c42ff", rng, 1.3, -0.3, 0.85);
  crayonEllipse(ctx, 18, 14, 4.5, 9, "#24e8ff", rng, 1.3, 0.25, 0.85);
  crayonEllipse(ctx, 15, 19, 5, 5, "#ff4298", rng, 1.2, 0, 0.82);
  crayonEllipse(ctx, 22, 19, 3, 5, "#54ff74", rng, 1.1, 0.4, 0.85);
  return c;
}

// KANE PARSONS BACKROOMS "BACTERIA" — Towering spindly pitch-black wire-frame entity!
// Tall knotted black-hyphae legs, lanky reaching wire arms, crooked spine, and the
// iconic warped hollow wire-loop head with subtle VHS chromatic edge bleed.
function buildApexFrame(seed) {
  const c = createCanvas(64, 78);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);

  // Subtle dark floor smudge under spindly feet
  crayonEllipse(ctx, 32, 72, 16, 3.8, "#0a060f", rng, 1.1, 0, 0.72);
  crayonEllipse(ctx, 32, 73, 12, 2.2, "#ff2418", rng, 0.5, 0, 0.25);

  // Helper to stroke jagged tangled black wire with subtle VHS red/cyan chromatic fringe
  const wireStroke = (pts, thickness = 2.6, wobble = 2.2) => {
    const passes = [
      { ox: -1.4, oy: 0, col: "#ff2618", w: thickness * 0.75, a: 0.42 },
      { ox: 1.4, oy: 0, col: "#1cd8ff", w: thickness * 0.75, a: 0.38 },
      { ox: 0, oy: 0, col: "#07050a", w: thickness, a: 0.98 },
      { ox: 0.4, oy: -0.3, col: "#14101c", w: Math.max(1, thickness * 0.45), a: 0.9 },
    ];
    for (const p of passes) {
      ctx.save();
      ctx.strokeStyle = p.col;
      ctx.lineWidth = p.w;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.globalAlpha = p.a;
      ctx.beginPath();
      pts.forEach(([x, y], idx) => {
        const jx = x + p.ox + (idx === 0 ? 0 : (rng() - 0.5) * wobble);
        const jy = y + p.oy + (idx === 0 ? 0 : (rng() - 0.5) * wobble);
        if (idx === 0) ctx.moveTo(jx, jy);
        else ctx.lineTo(jx, jy);
      });
      ctx.stroke();
      ctx.restore();
    }
  };

  // Long, crooked spindly legs (Kane Parsons uneven tall stalker stance!)
  wireStroke([[28, 43], [22, 55], [24, 64], [19, 73]], 3.0, 2.4);
  wireStroke([[35, 43], [42, 54], [39, 64], [45, 73]], 3.0, 2.4);
  // Secondary tangled wire strands around legs
  wireStroke([[29, 45], [25, 57], [21, 71]], 1.5, 3.0);
  wireStroke([[34, 45], [38, 56], [42, 70]], 1.5, 3.0);

  // Tall, emaciated knotted wire spine / ribcage (NOT bulky — eerie & wiry!)
  wireStroke([[31, 45], [29, 36], [33, 27], [32, 19]], 4.2, 2.2);
  wireStroke([[27, 42], [35, 35], [28, 28], [35, 22]], 2.2, 2.8);
  wireStroke([[36, 42], [27, 34], [36, 26], [28, 21]], 2.0, 2.8);
  // Sparse ragged dark wire fibers jutting off ribs
  for (let i = 0; i < 6; i++) {
    const ry = 23 + i * 3.8;
    const dir = i % 2 === 0 ? -1 : 1;
    wireStroke([[32, ry], [32 + dir * (6 + rng() * 5), ry - 2 + (rng() - 0.5) * 4]], 1.4, 2.0);
  }

  // Long, lanky reaching wire arms + crooked multi-twig fingers!
  wireStroke([[28, 25], [16, 29], [10, 42], [6, 54]], 2.8, 2.6);
  wireStroke([[10, 42], [4, 49]], 1.4, 2.0);
  wireStroke([[10, 42], [11, 55]], 1.4, 2.0);

  wireStroke([[36, 25], [48, 28], [54, 41], [58, 53]], 2.8, 2.6);
  wireStroke([[54, 41], [60, 48]], 1.4, 2.0);
  wireStroke([[54, 41], [53, 55]], 1.4, 2.0);

  // ICONIC KANE PARSONS BACTERIA HEAD:
  // Warped hollow black wire-loop crown leaning forward, jagged protruding wire antennae
  wireStroke([[32, 20], [23, 14], [24, 6], [32, 3], [40, 7], [41, 14], [32, 20]], 3.2, 2.2);
  wireStroke([[32, 20], [26, 12], [31, 5], [38, 12], [32, 20]], 2.0, 2.5);
  // Jagged erratic black tendrils branching from head
  wireStroke([[24, 9], [16, 5]], 1.6, 2.0);
  wireStroke([[40, 9], [48, 6]], 1.6, 2.0);
  wireStroke([[32, 4], [30, 1]], 1.5, 1.5);
  wireStroke([[25, 14], [18, 16]], 1.5, 2.0);
  wireStroke([[39, 14], [46, 16]], 1.5, 2.0);

  // Faint eerie pixelated static glint deep inside the hollow head loop
  ctx.fillStyle = "rgba(255, 240, 205, 0.72)";
  ctx.fillRect(Math.round(30 + (rng() - 0.5) * 3), Math.round(10 + (rng() - 0.5) * 2), 2, 2);
  ctx.fillStyle = "rgba(255, 58, 36, 0.65)";
  ctx.fillRect(Math.round(33 + (rng() - 0.5) * 3), Math.round(11 + (rng() - 0.5) * 2), 2, 1.5);
  return c;
}

// Almond Water Bottle (Sanity restore — Escape the Backrooms icon!)
function buildAlmondWaterFrame(seed) {
  const c = createCanvas(22, 26);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);

  crayonEllipse(ctx, 11, 22, 7.5, 2.2, "#32e8ff", rng, 0.9, 0, 0.5);
  // Bottle cap
  crayonRect(ctx, 8, 3, 6, 3.5, "#ff4824", rng, 1.4, 0.95);
  // Bottle neck & glass body (luminous aqua-teal crayon!)
  crayonRect(ctx, 7.5, 6, 7, 3, "#a8f6ff", rng, 1.3, 0.92);
  crayonRect(ctx, 5.5, 9, 11, 12.5, "#42d8f5", rng, 1.4, 0.94);
  crayonOutline(ctx, 11, 15, 6.2, 6.8, "#187aff", rng, 10, 1, 0, 0.62);
  // Warm cream/amber "ALMOND" label band
  crayonRect(ctx, 6, 12.5, 10, 5.5, "#ffe494", rng, 1.5, 0.95);
  ctx.fillStyle = "#c94218";
  ctx.fillRect(8, 14.5, 6, 1.6);
  // Glass specular highlight
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(7, 10, 1.6, 9);
  return c;
}

// Flashlight Battery Pack (Restores Crank Flashlight charge!)
function buildBatteryFrame(seed) {
  const c = createCanvas(22, 24);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);

  crayonEllipse(ctx, 11, 20.5, 7, 2, "#ffe23b", rng, 0.8, 0, 0.48);
  // Positive terminal nub
  ctx.fillStyle = "#e8f2ff";
  ctx.fillRect(8.5, 4, 5, 2.5);
  // Battery cylinder: blazing amber top, dark charcoal base
  crayonRect(ctx, 6, 6.5, 10, 5.5, "#ffb824", rng, 1.4, 0.96);
  crayonRect(ctx, 6, 12, 10, 8, "#1c182b", rng, 1.4, 0.96);
  crayonOutline(ctx, 11, 13, 5.8, 7, "#ff3b14", rng, 10, -1, 0, 0.58);
  // Bright lightning bolt icon
  ctx.fillStyle = "#52ff88";
  ctx.fillRect(10.5, 9, 2.5, 3);
  ctx.fillRect(9, 12, 3.5, 2);
  ctx.fillRect(10, 14, 2, 3);
  return c;
}

// Exit CRT TV + VCR Deck (plug 3 VHS Tapes here to light up the tube & escape!)
function buildExitTVFrame(seed, litLevel = 0) {
  const c = createCanvas(48, 52);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);

  // Pedestal shadow
  ctx.fillStyle = "rgba(8, 6, 16, 0.45)";
  ctx.fillRect(6, 44, 36, 6);

  // Rabbit-ear antennas on top of CRT!
  ctx.strokeStyle = "#b8c4d4";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(24, 12);
  ctx.lineTo(13, 2);
  ctx.moveTo(24, 12);
  ctx.lineTo(35, 3);
  ctx.stroke();

  // Heavy retro Trinitron TV shell
  ctx.fillStyle = "#1d1a2b";
  ctx.fillRect(6, 11, 36, 26);
  crayonRect(ctx, 7, 12, 34, 24, "#2d283f", rng, 1.3, 0.92);
  ctx.strokeStyle = litLevel >= 3 ? "#ffe87a" : "#62d8ff";
  ctx.lineWidth = 1.2;
  ctx.strokeRect(6.5, 11.5, 35, 25);

  // Glass CRT screen (gets brighter & more colorful with each inserted VHS tape 0..3!)
  if (litLevel === 0) {
    ctx.fillStyle = "#111620";
    ctx.fillRect(10, 15, 23, 17);
    ctx.fillStyle = "rgba(110, 170, 210, 0.22)";
    ctx.fillRect(12, 17, 19, 2);
  } else if (litLevel < 3) {
    crayonRect(ctx, 10, 15, 23, 17, litLevel === 1 ? "#2498c8" : "#42e4ff", rng, 1.3, 0.9);
    ctx.fillStyle = "#ffe066";
    ctx.fillRect(12, 17, 7, 2);
  } else {
    // ALL 3 TAPES IN: blazing cyan/white/amber phosphor portal glow!
    crayonRect(ctx, 10, 15, 23, 17, "#9cfaff", rng, 1.5, 0.98);
    crayonRect(ctx, 12, 17, 19, 13, "#ffffff", rng, 1.3, 0.92);
    ctx.fillStyle = "#ff42a8";
    ctx.fillRect(10, 22, 23, 2);
  }

  // Right-side rotary channel dials & power LED
  ctx.fillStyle = "#7a8499";
  ctx.fillRect(35, 16, 4, 4);
  ctx.fillRect(35, 22, 4, 4);
  ctx.fillStyle = litLevel >= 3 ? "#52ff78" : "#ff4228";
  ctx.fillRect(36, 29, 2.5, 2.5);

  // Stacked VCR Deck directly beneath the CRT TV!
  ctx.fillStyle = "#14121f";
  ctx.fillRect(6, 37, 36, 10);
  ctx.strokeStyle = "#525870";
  ctx.lineWidth = 1;
  ctx.strokeRect(6.5, 37.5, 35, 9);
  // Wide VCR VHS tape slot!
  ctx.fillStyle = "#06050a";
  ctx.fillRect(10, 39.5, 18, 4);
  ctx.fillStyle = litLevel > 0 ? "#52f4ff" : "#ff9442";
  ctx.fillRect(11, 40.5, 16, 1.5);
  // 3 tiny glowing tape indicator LEDs on VCR front!
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < litLevel ? "#52ff88" : "#3a2c3c";
    ctx.fillRect(31 + i * 3.5, 40.5, 2.5, 2.5);
  }
  return c;
}

// Crunchy Golden Dog Treat Bone pickup (feeds your Level 3 miniature poodle!)
function buildDogTreatFrame(seed) {
  const c = createCanvas(20, 18);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);

  // Soft warm shadow
  ctx.fillStyle = "rgba(18, 10, 24, 0.36)";
  ctx.beginPath();
  ctx.ellipse(10, 14, 6.5, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bone ends (knobs) + shaft in warm biscuit gold with dark outline
  ctx.fillStyle = "#5c3416";
  ctx.fillRect(3, 5, 4, 8);
  ctx.fillRect(13, 5, 4, 8);
  ctx.fillRect(5, 6.5, 10, 5);

  crayonRect(ctx, 4, 6, 3, 2.5, "#ffe494", rng, 1.0, 0.96);
  crayonRect(ctx, 4, 9.5, 3, 2.5, "#f5be58", rng, 1.0, 0.96);
  crayonRect(ctx, 13, 6, 3, 2.5, "#ffe494", rng, 1.0, 0.96);
  crayonRect(ctx, 13, 9.5, 3, 2.5, "#f5be58", rng, 1.0, 0.96);
  crayonRect(ctx, 6, 7.5, 8, 3, "#ffd470", rng, 1.0, 0.96);
  // Crisp highlight sparkle
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(7, 7.5, 4, 1);
  return c;
}

// Black & White Miniature Poodle Companion ("Little Runt")
// Mode: "runt" (shivering stray waiting for rescue), "right", "left", "lightRight", "lightLeft"
function buildPoodleFrame(seed, mode = "right") {
  const c = createCanvas(26, 24);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);

  const facingLeft = mode === "left" || mode === "lightLeft";
  const holdingLight = mode === "lightRight" || mode === "lightLeft";
  const isRunt = mode === "runt";

  ctx.save();
  if (facingLeft) {
    ctx.translate(26, 0);
    ctx.scale(-1, 1);
  }

  // Ground shadow
  ctx.fillStyle = "rgba(12, 8, 22, 0.38)";
  ctx.beginPath();
  ctx.ellipse(13, 20.5, isRunt ? 7.5 : 8.5, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  const j = (rng() - 0.5) * 1.1;

  if (isRunt) {
    // Curled-up shivering tiny black-and-white poodle runt on Level 3!
    const shiv = (rng() - 0.5) * 1.4;
    // Curled fluffy white & black back
    crayonRect(ctx, 7 + shiv, 12, 12, 7.5, "#191722", rng, 1.1, 0.95);
    crayonRect(ctx, 9 + shiv, 11.5, 6, 4.5, "#f6f3ee", rng, 1.0, 0.95);
    // Tiny pom-pom tail tucked in
    crayonRect(ctx, 5.5 + shiv, 14, 3, 3, "#ffffff", rng, 0.9, 0.96);
    // Fluffy miniature poodle head + curly topknot + floppy black ear
    crayonRect(ctx, 13.5 + shiv, 8.5, 7, 6.5, "#faf7f2", rng, 1.0, 0.96);
    crayonRect(ctx, 14.5 + shiv, 7, 5, 2.5, "#ffffff", rng, 0.9, 0.96); // poodle curl crown
    crayonRect(ctx, 13 + shiv, 10, 2.6, 4.5, "#16141e", rng, 0.9, 0.96); // floppy black ear
    // Big hopeful dark eyes + tiny nose
    ctx.fillStyle = "#0e0c14";
    ctx.fillRect(17 + shiv, 10.5, 1.6, 1.6);
    ctx.fillRect(19.6 + shiv, 11.8, 1.5, 1.2);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(17.2 + shiv, 10.6, 0.6, 0.6);
    ctx.restore();
    return c;
  }

  // Fluffy pom-pom tail wagging!
  const tailWag = (rng() - 0.5) * 2.2;
  crayonRect(ctx, 3, 9.5 + tailWag, 3.5, 3.5, "#ffffff", rng, 0.9, 0.96);
  ctx.fillStyle = "#171520";
  ctx.fillRect(5.5, 12, 2, 2);

  // Miniature poodle body (parti black-and-white coat with fluffy curls!)
  crayonRect(ctx, 6.5, 11.5 + j * 0.4, 10, 6, "#f7f4ee", rng, 1.1, 0.96);
  // Iconic black saddle patch on back
  crayonRect(ctx, 8, 11.2 + j * 0.4, 6, 4.2, "#191724", rng, 1.0, 0.95);
  // Subtle crayon outline glow so he pops cleanly against dark rooms too!
  ctx.strokeStyle = "rgba(110, 224, 255, 0.35)";
  ctx.lineWidth = 0.8;
  ctx.strokeRect(6.5, 11.5, 10, 6);

  // Trotting little poodle legs with white fluffy cuffs!
  const stride = Math.round((rng() - 0.5) * 2.2);
  ctx.fillStyle = "#191724";
  ctx.fillRect(7.5 + stride, 17, 2.2, 3.5);
  ctx.fillRect(13.5 - stride, 17, 2.2, 3.5);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(7.3 + stride, 18.8, 2.6, 1.6);
  ctx.fillRect(13.3 - stride, 18.8, 2.6, 1.6);

  // Cute fluffy red bandana / collar!
  ctx.fillStyle = "#ff4268";
  ctx.fillRect(14, 11.2, 3.2, 2.2);

  // Poodle head + puffy curly white topknot + floppy black ear!
  crayonRect(ctx, 14, 6.2 + j * 0.5, 7.2, 6.2, "#faf7f2", rng, 1.0, 0.96);
  crayonRect(ctx, 15, 4.6 + j * 0.5, 5.2, 2.8, "#ffffff", rng, 0.9, 0.96); // signature poodle puff
  crayonRect(ctx, 13.5, 7.5 + j * 0.5, 2.8, 5.2, "#16141e", rng, 0.9, 0.96); // floppy black ear
  // Snout, eye & nose
  ctx.fillStyle = "#12101a";
  ctx.fillRect(18, 8.2 + j * 0.5, 1.6, 1.6);
  ctx.fillRect(20.6, 9.6 + j * 0.5, 1.6, 1.4);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(18.2, 8.3 + j * 0.5, 0.6, 0.6);

  // When assisting with a treat: carries your glowing yellow flashlight in his mouth!
  if (holdingLight) {
    ctx.fillStyle = "#ffb824";
    ctx.fillRect(19.5, 10.2, 5.2, 2.6);
    ctx.fillStyle = "#262034";
    ctx.fillRect(20.5, 10.6, 2.2, 1.8);
    ctx.fillStyle = "#fff8b8";
    ctx.fillRect(24.2, 9.6, 1.8, 3.8);
  }

  ctx.restore();
  return c;
}

// Backrooms Entity: HOUND (Crouched 4-legged beast with tangled black hair, outlined in fiery orange!)
function buildHoundFrame(seed) {
  const c = createCanvas(34, 30);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);
  const j = (rng() - 0.5) * 1.6;

  crayonEllipse(ctx, 17, 25, 11, 3.0, "#ff6818", rng, 0.85, 0.05, 0.52);
  // Signature vibrant orange crayon outline
  crayonOutline(ctx, 17, 17, 11.5, 6.8, "#ff7418", rng, 18, -1.0, 0, 0.82);
  crayonOutline(ctx, 17, 17, 11.5, 6.8, "#ffb838", rng, 12, 1.0, 0.4, 0.58);
  // Lore-accurate crouched ash-gray/sepia quadrupedal torso & bent spidery limbs
  crayonEllipse(ctx, 16, 17 + j * 0.4, 9.5, 5.2, "#463f3b", rng, 1.45, -0.1, 0.94);
  ctx.strokeStyle = "#2b2522";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(9, 19); ctx.lineTo(6, 25 + j);
  ctx.moveTo(13, 20); ctx.lineTo(12, 26 - j);
  ctx.moveTo(21, 20); ctx.lineTo(23, 26 + j);
  ctx.moveTo(25, 18); ctx.lineTo(28, 25 - j);
  ctx.stroke();
  // Head + long tangled black hair + glowing pale feral eyes & snapping fangs!
  crayonEllipse(ctx, 23, 14 + j * 0.4, 5.5, 4.6, "#1b181c", rng, 1.5, 0.2, 0.96);
  ctx.strokeStyle = "#121014";
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(19 + i * 1.4, 10);
    ctx.lineTo(17 + i * 1.6 + j, 17.5);
    ctx.stroke();
  }
  ctx.fillStyle = "#fff4c2";
  ctx.fillRect(21.5, 13.5, 2.2, 1.6);
  ctx.fillRect(25.2, 13.5, 2.2, 1.6);
  ctx.fillStyle = "#ff4e32";
  ctx.fillRect(22.5, 16.5, 4.2, 1.3);
  return c;
}

// Backrooms Entity: DULLER (Tall featureless slate mannequin, outlined in ghostly violet!)
function buildDullerFrame(seed) {
  const c = createCanvas(30, 38);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);
  const sway = (rng() - 0.5) * 1.4;

  crayonEllipse(ctx, 15, 34, 7.5, 2.5, "#a852ff", rng, 0.8, 0.05, 0.52);
  // Ghostly violet crayon outline
  crayonOutline(ctx, 15, 19, 6.2, 13.5, "#b664ff", rng, 20, -1.0, 0, 0.82);
  crayonOutline(ctx, 15, 19, 6.2, 13.5, "#68e2ff", rng, 12, 1.0, 0, 0.54);
  // Lore-accurate tall featureless muted slate-gray body & impossibly long thin arms!
  crayonRect(ctx, 11.5, 13, 7, 13, "#6d7078", rng, 1.45, 0.94);
  crayonEllipse(ctx, 15, 8.5, 4.2, 5.0, "#8c9099", rng, 1.4, 0, 0.95); // completely blank head!
  ctx.strokeStyle = "#5c5f68";
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(11.5, 15); ctx.lineTo(7.5 + sway, 27);
  ctx.moveTo(18.5, 15); ctx.lineTo(22.5 - sway, 27);
  ctx.moveTo(13, 26); ctx.lineTo(12.2, 34);
  ctx.moveTo(17, 26); ctx.lineTo(17.8, 34);
  ctx.stroke();
  // Subtle eerie hollow shade where eyes aren't
  ctx.fillStyle = "rgba(32, 30, 44, 0.32)";
  ctx.fillRect(13, 7.5, 4, 2);
  return c;
}

// Backrooms Entity: FACELING (Blank-faced muted vintage suit/trenchcoat humanoid, outlined in magenta!)
function buildFacelingFrame(seed) {
  const c = createCanvas(32, 36);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);
  const step = (rng() - 0.5) * 1.8;

  crayonEllipse(ctx, 16, 32, 8.5, 2.6, "#ff48b0", rng, 0.8, 0.05, 0.50);
  // Vibrant magenta crayon outline
  crayonOutline(ctx, 16, 19, 7.4, 11.5, "#ff4ab8", rng, 18, -1.0, 0, 0.80);
  crayonOutline(ctx, 16, 19, 7.4, 11.5, "#ffe466", rng, 12, 1.0, 0.3, 0.50);
  // Muted beige/taupe trenchcoat & dark trousers (lore-accurate Backrooms Faceling!)
  crayonRect(ctx, 10.5, 14, 11, 12.5, "#877a6a", rng, 1.5, 0.95);
  ctx.fillStyle = "#5a4f44";
  ctx.fillRect(14.8, 15, 2.4, 11); // coat lapel / tie shadow
  ctx.fillStyle = "#3a3532";
  ctx.fillRect(12 + step * 0.4, 26.5, 3, 5.5);
  ctx.fillRect(17 - step * 0.4, 26.5, 3, 5.5);
  // Completely smooth blank skin-tone oval head (ZERO eyes, ZERO mouth!)
  crayonEllipse(ctx, 16, 9, 4.6, 5.2, "#ccb8a0", rng, 1.45, 0, 0.96);
  crayonEllipse(ctx, 15.5, 8.2, 3.0, 3.4, "#decab2", rng, 0.9, 0, 0.65);
  return c;
}

// Backrooms Entity: WRETCH / INSANITY (Hunched crimson-ash scarred crawler, outlined in hot glitch-red!)
function buildWretchFrame(seed) {
  const c = createCanvas(34, 34);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);
  const j = (rng() - 0.5) * 2.0;

  crayonEllipse(ctx, 17, 29, 10, 3.0, "#ff2042", rng, 0.9, 0.05, 0.56);
  crayonOutline(ctx, 17, 18, 9.5, 9.5, "#ff2244", rng, 20, -1.2, 0, 0.86);
  crayonOutline(ctx, 17, 18, 9.5, 9.5, "#3ceeff", rng, 10, 1.2, 0.4, 0.55);
  // Hunched gaunt crimson-ash body & stretched ribcage
  crayonEllipse(ctx, 17, 18 + j * 0.4, 7.6, 8.2, "#593036", rng, 1.5, -0.25, 0.95);
  crayonEllipse(ctx, 17, 11 + j * 0.4, 4.8, 4.5, "#784c50", rng, 1.4, 0, 0.95);
  // Clawed arms reaching forward
  ctx.strokeStyle = "#3b1c22";
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(11, 16); ctx.lineTo(6, 23 + j);
  ctx.moveTo(23, 16); ctx.lineTo(28, 23 - j);
  ctx.moveTo(13, 24); ctx.lineTo(11, 30);
  ctx.moveTo(21, 24); ctx.lineTo(23, 30);
  ctx.stroke();
  // Hollow glowing amber-red eyes & jagged shriek mouth
  ctx.fillStyle = "#ffe666";
  ctx.fillRect(14.5, 10, 1.8, 1.8);
  ctx.fillRect(18.2, 10, 1.8, 1.8);
  ctx.fillStyle = "#16070a";
  ctx.fillRect(15, 13.2, 4.2, 2.2);
  return c;
}

// BIG BAD #2 (Debuts LV03 — Backrooms Movie Inspired!): THE MIMIC
// Tall uncanny elongated trench/hazmat silhouette with fractured pale shifting mask, outlined in amber & violet!
function buildApexMimicFrame(seed) {
  const c = createCanvas(64, 78);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);
  const tw = (rng() - 0.5) * 3.2;

  crayonEllipse(ctx, 32, 70, 17, 4.5, "#ff9a24", rng, 0.9, 0.04, 0.55);
  // Signature neon amber & eerie violet crayon outlines
  crayonOutline(ctx, 32, 38, 15, 29, "#ffaa22", rng, 28, -1.6, 0, 0.84);
  crayonOutline(ctx, 32, 38, 15, 29, "#c252ff", rng, 22, 1.6, 0.6, 0.72);

  // Elongated ragged muted olive-charcoal coat & spindly bent legs
  crayonRect(ctx, 22, 24, 20, 30, "#3b3a34", rng, 1.55, 0.96);
  crayonRect(ctx, 25, 26, 14, 24, "#524d42", rng, 1.1, 0.72);
  ctx.strokeStyle = "#22201d";
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.moveTo(25, 53); ctx.lineTo(22 + tw * 0.4, 71);
  ctx.moveTo(39, 53); ctx.lineTo(42 - tw * 0.4, 71);
  // Impossibly long jointed twitching arms reaching out
  ctx.moveTo(22, 28); ctx.lineTo(11 + tw, 44); ctx.lineTo(14 - tw, 60);
  ctx.moveTo(42, 28); ctx.lineTo(53 - tw, 44); ctx.lineTo(50 + tw, 60);
  ctx.stroke();

  // Tilted fractured pale uncanny mimic-mask head with hollow misaligned eyes & wide static mouth!
  ctx.save();
  ctx.translate(32 + tw * 0.5, 16);
  ctx.rotate(tw * 0.08);
  crayonEllipse(ctx, 0, 0, 8.5, 10.5, "#d8cebe", rng, 1.5, 0, 0.96);
  ctx.strokeStyle = "#201b24";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-4, -9); ctx.lineTo(1, -2); ctx.lineTo(-2, 7); // face fracture crack!
  ctx.stroke();
  // Uncanny asymmetrical staring eyes + dark static-mouth slit
  ctx.fillStyle = "#0b0812";
  ctx.fillRect(-4.5, -3.5, 3.2, 2.8);
  ctx.fillRect(1.8, -1.8, 3.4, 3.2);
  ctx.fillStyle = "#fff4b8";
  ctx.fillRect(-3.4, -2.6, 1.2, 1.2);
  ctx.fillRect(2.8, -0.8, 1.2, 1.2);
  ctx.fillStyle = "#160a14";
  ctx.fillRect(-4.5, 3.2, 9.2, 3.4);
  ctx.fillStyle = "#ffaa22";
  ctx.fillRect(-3, 4.4, 6.2, 1.0); // voice-box radio glow inside mouth!
  ctx.restore();
  return c;
}

// BIG BAD #3 (LV05 / LV10 / LV14 / LV18): THE PARTYGOER KING (=)
// Tall leathery mustard figure with crimson "=)" face & floating red balloon, outlined in hot-pink & yellow!
function buildApexPartyhostFrame(seed) {
  const c = createCanvas(64, 78);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);
  const sw = (rng() - 0.5) * 2.6;

  crayonEllipse(ctx, 32, 70, 16, 4.5, "#ff38b8", rng, 0.9, 0.04, 0.54);
  crayonOutline(ctx, 32, 39, 14, 28, "#ff38b8", rng, 26, -1.5, 0, 0.82);
  crayonOutline(ctx, 32, 39, 14, 28, "#ffe838", rng, 20, 1.5, 0.5, 0.72);

  // Tall leathery muted-mustard Backrooms Partygoer body & dangling arms
  crayonRect(ctx, 21, 20, 22, 36, "#9e8836", rng, 1.6, 0.96);
  crayonEllipse(ctx, 32, 17, 10, 9.5, "#b39a40", rng, 1.5, 0, 0.96);
  ctx.strokeStyle = "#7a6826";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(21, 26); ctx.lineTo(12 + sw, 52);
  ctx.moveTo(43, 26); ctx.lineTo(52 - sw, 48);
  ctx.moveTo(26, 56); ctx.lineTo(24, 71);
  ctx.moveTo(38, 56); ctx.lineTo(40, 71);
  ctx.stroke();

  // Iconic hand-drawn blood-red "=)" smiley face!
  ctx.fillStyle = "#b81424";
  ctx.fillRect(27.5, 12.5, 2.6, 4.2);
  ctx.fillRect(34.0, 12.5, 2.6, 4.2);
  ctx.strokeStyle = "#b81424";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(32, 18, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Floating crimson balloon bobbing on string from right hand!
  const by = 11 + sw * 0.8;
  ctx.strokeStyle = "rgba(255, 240, 220, 0.72)";
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(52 - sw, 48); ctx.lineTo(54, by + 7);
  ctx.stroke();
  crayonEllipse(ctx, 54, by, 6.2, 7.5, "#e0283c", rng, 1.3, 0, 0.96);
  ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
  ctx.fillRect(51.5, by - 3.5, 2, 3);
  return c;
}

// BIG BAD #4 (LV06 / LV08 / LV12 / LV15 / LV16): THE VOID STALKER
// Towering horned abyssal ink-void entity with 4 vertical cyan CRT slit eyes, outlined in cyan & blood-red!
function buildApexVoidWardenFrame(seed) {
  const c = createCanvas(64, 78);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);
  const gl = (rng() - 0.5) * 3.0;

  crayonEllipse(ctx, 32, 70, 18, 5, "#38f6ff", rng, 0.9, 0.04, 0.55);
  crayonOutline(ctx, 32, 38, 16, 30, "#38f6ff", rng, 28, -1.8, 0, 0.85);
  crayonOutline(ctx, 32, 38, 16, 30, "#ff2244", rng, 22, 1.8, 0.4, 0.78);

  // Towering abyssal obsidian shrouded silhouette + jagged void horns
  crayonEllipse(ctx, 32, 42, 14, 24, "#0d0b14", rng, 1.7, 0, 0.98);
  crayonEllipse(ctx, 32, 19, 9.5, 11, "#0b0912", rng, 1.6, 0, 0.98);
  ctx.strokeStyle = "#1d1a2c";
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.moveTo(25, 12); ctx.lineTo(15 + gl * 0.5, 3);
  ctx.moveTo(39, 12); ctx.lineTo(49 - gl * 0.5, 3);
  ctx.moveTo(20, 32); ctx.lineTo(8 + gl, 50);
  ctx.moveTo(44, 32); ctx.lineTo(56 - gl, 50);
  ctx.stroke();

  // Four piercing glowing cyan CRT slit eyes + glitch scan tear across torso
  ctx.fillStyle = "#68f8ff";
  ctx.fillRect(26.5, 15, 2.2, 5.2);
  ctx.fillRect(35.3, 15, 2.2, 5.2);
  ctx.fillRect(29.8, 12, 1.8, 3.8);
  ctx.fillRect(32.5, 12, 1.8, 3.8);
  ctx.fillStyle = "#ff2848";
  ctx.fillRect(22 + gl, 36, 20, 2);
  ctx.fillStyle = "#38f6ff";
  ctx.fillRect(24 - gl, 44, 16, 1.5);
  return c;
}

// Glowing First-Aid HEART-UP Medkit (+1 Max Heart & Full Heal!)
function buildHeartUpFrame(seed) {
  const c = createCanvas(26, 26);
  const ctx = c.getContext("2d");
  const rng = makeRng(seed);
  const pulse = (rng() - 0.5) * 1.1;

  crayonOutline(ctx, 13, 13, 9.5 + pulse * 0.4, 9.0 + pulse * 0.4, "#ffe65c", rng, 16, 0, 0, 0.85);
  // Crisp retro white-and-crimson heart med-canister
  crayonRect(ctx, 5.5, 6.5, 15, 13, "#f7f4ee", rng, 1.35, 0.96);
  ctx.strokeStyle = "#ff2e48";
  ctx.lineWidth = 1.4;
  ctx.strokeRect(5.5, 6.5, 15, 13);
  // Bold glowing red heart / med cross emblem in center!
  ctx.fillStyle = "#ff2442";
  ctx.fillRect(11.2, 8.8, 3.6, 8.4);
  ctx.fillRect(8.8, 11.2, 8.4, 3.6);
  ctx.fillStyle = "#ffe866";
  ctx.fillRect(12.2, 12.2, 1.6, 1.6);
  return c;
}

export class SpriteBank {
  constructor() {
    this.frames = {
      playerDown: [0, 1, 2].map((i) => buildHDPlayer(i, "down")),
      playerUp: [0, 1, 2].map((i) => buildHDPlayer(i, "up")),
      playerLeft: [0, 1, 2].map((i) => buildHDPlayer(i, "left")),
      playerRight: [0, 1, 2].map((i) => buildHDPlayer(i, "right")),
      playerSwimDown: [0, 1, 2].map((i) => buildHDPlayerSwim(i, "down")),
      playerSwimUp: [0, 1, 2].map((i) => buildHDPlayerSwim(i, "up")),
      playerSwimLeft: [0, 1, 2].map((i) => buildHDPlayerSwim(i, "left")),
      playerSwimRight: [0, 1, 2].map((i) => buildHDPlayerSwim(i, "right")),
      smudgeSleep: [0, 1, 2].map((i) => buildHDSmudge(i, false)),
      smudgeAwake: [0, 1, 2].map((i) => buildHDSmudge(i, true)),
      phantom: [0, 1, 2].map((i) => buildHDPhantom(i)),
      skitter: [0, 1, 2].map((i) => buildHDSkitter(i)),
      watcher: [0, 1, 2].map((i) => buildHDWatcher(i)),
      smiler: [0, 1, 2].map((i) => buildHDWatcher(i)),
      hound: [0, 1, 2].map((i) => buildHDHound(i)),
      duller: [0, 1, 2].map((i) => buildHDDuller(i)),
      faceling: [0, 1, 2].map((i) => buildHDFaceling(i)),
      wretch: [0, 1, 2].map((i) => buildHDWretch(i)),
      apex: [0, 1, 2].map((i) => buildHDApexBacteria(i)),
      apex_bacteria: [0, 1, 2].map((i) => buildHDApexBacteria(i)),
      apex_mimic: [0, 1, 2].map((i) => buildHDApexMimic(i)),
      apex_partyhost: [0, 1, 2].map((i) => buildHDApexPartyhost(i)),
      apex_voidwarden: [0, 1, 2].map((i) => buildHDApexVoidWarden(i)),
      almondWater: [0, 1, 2].map((i) => buildHDAlmondWater(i)),
      battery: [0, 1, 2].map((i) => buildHDBattery(i)),
      heartUp: [0, 1, 2].map((i) => buildHDHeartUp(i)),
      treat: [0, 1, 2].map((i) => buildHDDogTreat(i)),
      poodleRunt: [0, 1, 2].map((i) => buildHDPoodleRunt(i)),
      poodleRight: [0, 1, 2].map((i) => buildHDPoodle(i, "right")),
      poodleLeft: [0, 1, 2].map((i) => buildHDPoodle(i, "left")),
      poodleLightRight: [0, 1, 2].map((i) => buildHDPoodle(i, "lightRight")),
      poodleLightLeft: [0, 1, 2].map((i) => buildHDPoodle(i, "lightLeft")),
      tape: [0, 1, 2].map((i) => buildHDTape(i)),
      terminal: [0, 1, 2].map((i) => buildHDTerminal(i)),
      exitTV0: [0, 1, 2].map((i) => buildHDExitTV(i, 0)),
      exitTV1: [0, 1, 2].map((i) => buildHDExitTV(i, 1)),
      exitTV2: [0, 1, 2].map((i) => buildHDExitTV(i, 2)),
      exitTV3: [0, 1, 2].map((i) => buildHDExitTV(i, 3)),
      palm: [0, 1, 2].map((i) => buildPalmFrame(1013 + i * 19)),
      coral: [0, 1, 2].map((i) => buildCoralFrame(1117 + i * 23)),
      furn_bench: [0, 1, 2].map((i) => buildHDFurniture(i, "train_bench")),
      furn_train_bench: [0, 1, 2].map((i) => buildHDFurniture(i, "train_bench")),
      furn_chair: [0, 1, 2].map((i) => buildHDFurniture(i, "desk")),
      furn_armchair: [0, 1, 2].map((i) => buildHDFurniture(i, "armchair")),
      furn_desk: [0, 1, 2].map((i) => buildHDFurniture(i, "desk")),
      furn_printer: [0, 1, 2].map((i) => buildHDFurniture(i, "printer")),
      furn_cabinet: [0, 1, 2].map((i) => buildHDFurniture(i, "cabinet")),
      furn_pool_tube: [0, 1, 2].map((i) => buildHDFurniture(i, "pool_tube")),
      furn_pool_lounger: [0, 1, 2].map((i) => buildHDFurniture(i, "pool_lounger")),
      furn_boulder: [0, 1, 2].map((i) => buildHDFurniture(i, "boulder")),
      furn_arcade: [0, 1, 2].map((i) => buildHDFurniture(i, "arcade")),
      furn_block: [0, 1, 2].map((i) => buildHDFurniture(i, "block")),
      furn_crate: [0, 1, 2].map((i) => buildHDFurniture(i, "crate")),
    };
  }

  get(name, time, fps = 6.5) {
    const arr = this.frames[name] || this.frames.furn_bench;
    const idx = Math.floor(time * fps) % arr.length;
    return arr[idx];
  }
}
