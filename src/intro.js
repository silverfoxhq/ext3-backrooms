// EXT3 // BACKROOMS 99 — Undertale-Style Animated CRT Opening Story Sequence!
// 6 warm sepia-amber pixel-art storyboard panels with typewriter narration,
// gentle music-box chimes, tap-to-advance, and instant Skip.

export const INTRO_SEEN_KEY = "ext3_intro_seen_v1";

export const INTRO_SLIDES = [
  {
    id: "culdesac_1994",
    tag: "BRIGHT OAKS BLVD // NOV 1994",
    text: "Long ago—well, November 1994—a neighborhood kid plugged a blank VHS tape into Channel EXT3... and accidentally tuned into the space behind the walls.",
  },
  {
    id: "yellow_hall",
    tag: "LEVEL 00 // THE LOBBY",
    text: "They called it the Backrooms. Ninety-nine tangled floors of buzzing fluorescent lights, wet carpet, flooded pools, and quiet streets that shouldn't exist.",
  },
  {
    id: "static_shadow",
    tag: "SIGNAL WARNING // STAY SHARP",
    text: "Most things down here just want to be left alone. Some things—tall, wire-thin, humming in red static—never stop listening.",
  },
  {
    id: "three_tapes",
    tag: "HOW TO ESCAPE EACH FLOOR",
    text: "Every floor traps your signal until you recover THREE missing VHS tapes and feed them back into its glowing Exit CRT TV.",
  },
  {
    id: "small_friend",
    tag: "LOST ON FLOOR 03",
    text: "You aren't the first person to fall through. Somewhere deeper in the archive, a very small friend is still waiting for someone kind...",
  },
  {
    id: "title_slam",
    tag: "CHANNEL EXT3 // SIGNAL LOCKED",
    text: "Grab your hand-crank flashlight. Trust the Almond Water. Keep moving when the static screams.\n\nEXT3 // BACKROOMS 99 — PRESS PLAY.",
  },
];

// Draws crisp Undertale-style warm sepia-amber + phosphor-accent pixel storyboard art!
export function drawIntroScene(canvas, slideIdx, time = 0) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  // Warm Undertale sepia-parchment / dark amber CRT backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#1c130c");
  bg.addColorStop(0.65, "#2b1d12");
  bg.addColorStop(1, "#120b07");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const slide = INTRO_SLIDES[slideIdx] || INTRO_SLIDES[0];
  const pulse = 0.72 + 0.28 * Math.sin(time * 3.2);

  if (slide.id === "culdesac_1994") {
    // 1994 Bright Oaks suburban cul-de-sac at dusk + glowing garage CRT!
    ctx.fillStyle = "#3a2818";
    ctx.fillRect(0, H - 56, W, 56);
    // Dusk stars
    ctx.fillStyle = "#ffd98c";
    for (let i = 0; i < 16; i++) {
      ctx.fillRect((i * 47 + 19) % W, 12 + ((i * 23) % 52), 2, 2);
    }
    // Silhouetted suburban houses along the cul-de-sac
    for (const [hx, hw, hh] of [[34, 72, 48], [148, 86, 56], [274, 76, 50]]) {
      ctx.fillStyle = "#5c3e24";
      ctx.fillRect(hx, H - 56 - hh, hw, hh);
      ctx.fillStyle = "#3e2715";
      ctx.beginPath();
      ctx.moveTo(hx - 10, H - 56 - hh);
      ctx.lineTo(hx + hw / 2, H - 56 - hh - 26);
      ctx.lineTo(hx + hw + 10, H - 56 - hh);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffca64";
      ctx.fillRect(hx + 12, H - 56 - hh + 14, 14, 12);
      ctx.fillRect(hx + hw - 26, H - 56 - hh + 14, 14, 12);
    }
    // Center house open garage glowing eerie cyan-gold from Channel EXT3 TV!
    const g = ctx.createRadialGradient(191, H - 70, 4, 191, H - 70, 56);
    g.addColorStop(0, `rgba(116, 246, 255, ${0.75 * pulse})`);
    g.addColorStop(0.55, `rgba(255, 206, 92, ${0.28 * pulse})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(120, H - 130, 142, 110);
    ctx.fillStyle = "#8cf8ff";
    ctx.fillRect(181, H - 76, 20, 14);
    ctx.fillStyle = "#18100a";
    ctx.font = "bold 7px monospace";
    ctx.textAlign = "center";
    ctx.fillText("EXT3", 191, H - 66);
    // Tiny riderless bicycle rolling past on the cul-de-sac road!
    const bx = ((time * 28) % (W + 40)) - 20;
    ctx.strokeStyle = "#ffd98c";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(bx - 7, H - 24, 5, 0, Math.PI * 2);
    ctx.arc(bx + 7, H - 24, 5, 0, Math.PI * 2);
    ctx.moveTo(bx - 7, H - 24); ctx.lineTo(bx, H - 32); ctx.lineTo(bx + 7, H - 24);
    ctx.stroke();
  } else if (slide.id === "yellow_hall") {
    // 1-point perspective infinite mono-yellow Backrooms hallway + yellow hazmat wanderer!
    const vx = W / 2;
    const vy = H / 2 - 6;
    ctx.fillStyle = "#7a5e28";
    ctx.fillRect(0, 0, W, H);
    // Perspective corridor ceiling & damp carpet floor
    ctx.fillStyle = "#523d18";
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(vx + 56, vy - 28); ctx.lineTo(vx - 56, vy - 28); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#684d1e";
    ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(W, H); ctx.lineTo(vx + 56, vy + 36); ctx.lineTo(vx - 56, vy + 36); ctx.closePath(); ctx.fill();
    // Distant dark doorway vanishing point
    ctx.fillStyle = "#1c1308";
    ctx.fillRect(vx - 56, vy - 28, 112, 64);
    // Buzzing overhead fluorescent ceiling panels!
    const fl = Math.sin(time * 22) > 0.85 ? 0.45 : 1;
    ctx.fillStyle = `rgba(255, 246, 186, ${0.9 * fl})`;
    ctx.fillRect(vx - 44, 14, 88, 10);
    ctx.fillRect(vx - 26, 40, 52, 6);
    // Yellow Hazmat Suit Wanderer standing small in the hall
    const px = vx;
    const py = H - 46 + Math.sin(time * 4) * 1.5;
    ctx.fillStyle = "#f2c629";
    ctx.fillRect(px - 10, py - 24, 20, 26);
    ctx.fillStyle = "#161a24";
    ctx.fillRect(px - 7, py - 20, 14, 9);
    ctx.fillStyle = "#68f4ff";
    ctx.fillRect(px - 4, py - 17, 2.5, 3);
    ctx.fillRect(px + 1.5, py - 17, 2.5, 3);
  } else if (slide.id === "static_shadow") {
    // Dramatic silhouette of towering wire-thin Bacteria + flickering red/cyan scanlines + flashlight cone!
    ctx.fillStyle = "#140b0e";
    ctx.fillRect(0, 0, W, H);
    // Flashlight beam from left explorer!
    const beam = ctx.createLinearGradient(82, H - 62, 290, H - 80);
    beam.addColorStop(0, "rgba(255, 242, 168, 0.58)");
    beam.addColorStop(1, "rgba(255, 224, 118, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(82, H - 62); ctx.lineTo(310, 26); ctx.lineTo(310, H - 16);
    ctx.closePath(); ctx.fill();
    // Small yellow hazmat wanderer on left
    ctx.fillStyle = "#f2c629";
    ctx.fillRect(62, H - 82, 18, 28);
    ctx.fillStyle = "#181d26";
    ctx.fillRect(68, H - 77, 10, 8);
    // Towering wire-thin Bacteria silhouette on right with chromatic glitch echo!
    const jx = Math.sin(time * 28) * 2.2;
    const drawBact = (ox, col) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(272 + ox, H - 20); ctx.lineTo(262 + ox, 76); ctx.lineTo(250 + ox, 34);
      ctx.moveTo(272 + ox, H - 20); ctx.lineTo(286 + ox, 82); ctx.lineTo(298 + ox, 36);
      ctx.moveTo(262 + ox, 76); ctx.lineTo(222 + ox, 94);
      ctx.moveTo(286 + ox, 82); ctx.lineTo(324 + ox, 102);
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(274 + ox, 44, 14, 0, Math.PI * 2); ctx.fill();
    };
    drawBact(-3 + jx, "rgba(255, 42, 32, 0.55)");
    drawBact(3 - jx, "rgba(56, 232, 255, 0.50)");
    drawBact(0, "#0a070c");
    // Glowing crimson eyes
    ctx.fillStyle = "#ff3b28";
    ctx.fillRect(267, 40, 4, 4);
    ctx.fillRect(277, 40, 4, 4);
  } else if (slide.id === "three_tapes") {
    // Glowing Trinitron Exit CRT TV in center + 3 golden VHS cassettes orbiting into the VCR slot!
    const cx = W / 2;
    const cy = H / 2 + 12;
    const g = ctx.createRadialGradient(cx, cy - 10, 6, cx, cy - 10, 86);
    g.addColorStop(0, `rgba(104, 246, 255, ${0.65 * pulse})`);
    g.addColorStop(0.55, `rgba(255, 224, 92, ${0.28 * pulse})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(cx - 90, cy - 96, 180, 180);
    // Retro Trinitron TV + VCR
    ctx.fillStyle = "#3a322c";
    ctx.fillRect(cx - 38, cy - 42, 76, 56);
    ctx.fillStyle = "#6cf6ff";
    ctx.fillRect(cx - 30, cy - 34, 60, 40);
    ctx.fillStyle = "#1a1412";
    ctx.fillRect(cx - 42, cy + 16, 84, 16); // VCR deck
    ctx.fillStyle = "#ffe848";
    ctx.fillRect(cx - 24, cy + 22, 34, 4); // Glowing tape slot
    // 3 orbiting VHS cassettes!
    for (let i = 0; i < 3; i++) {
      const a = time * 1.4 + i * ((Math.PI * 2) / 3);
      const tx = cx + Math.cos(a) * 104;
      const ty = cy - 8 + Math.sin(a) * 34;
      ctx.fillStyle = "#221a16";
      ctx.fillRect(Math.round(tx - 16), Math.round(ty - 10), 32, 20);
      ctx.strokeStyle = "#ffe248";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(Math.round(tx - 15.5), Math.round(ty - 9.5), 31, 19);
      ctx.fillStyle = "#ffe866";
      ctx.fillRect(Math.round(tx - 10), Math.round(ty - 5), 6, 6);
      ctx.fillRect(Math.round(tx + 4), Math.round(ty - 5), 6, 6);
    }
  } else if (slide.id === "small_friend") {
    // Heartwarming sepia panel: tiny shivering black-and-white miniature poodle beside a glowing dog biscuit!
    const cx = W / 2;
    const cy = H / 2 + 18;
    const g = ctx.createRadialGradient(cx, cy - 8, 6, cx, cy - 8, 74);
    g.addColorStop(0, `rgba(255, 224, 146, ${0.58 * pulse})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(cx - 76, cy - 82, 152, 152);
    // Warm spotlight floor pool
    ctx.fillStyle = "rgba(255, 222, 138, 0.16)";
    ctx.beginPath(); ctx.ellipse(cx, cy + 14, 62, 16, 0, 0, Math.PI * 2); ctx.fill();
    // Cute black-and-white miniature poodle (gently shivering!)
    const sh = Math.sin(time * 24) * 1.1;
    const px = cx - 12 + sh;
    const py = cy;
    ctx.fillStyle = "#181822";
    ctx.beginPath(); ctx.arc(px - 10, py - 14, 6, 0, Math.PI * 2); ctx.arc(px + 10, py - 14, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f4f6ff";
    ctx.fillRect(px - 11, py - 10, 22, 18);
    ctx.beginPath(); ctx.arc(px, py - 20, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#181822";
    ctx.fillRect(px - 5, py - 22, 2.8, 2.8);
    ctx.fillRect(px + 2.2, py - 22, 2.8, 2.8);
    ctx.fillRect(px - 2, py - 17, 4, 2.6);
    ctx.fillStyle = "#ff78a8";
    ctx.fillRect(px - 1.5, py - 13.5, 3, 2.5);
    // Floating golden heart & glowing bone treat right beside him!
    const bob = Math.sin(time * 4) * 2.5;
    ctx.fillStyle = "#ffe48c";
    ctx.fillRect(cx + 22, cy - 2 + bob, 16, 6);
    ctx.beginPath();
    ctx.arc(cx + 22, cy - 2 + bob, 4, 0, Math.PI * 2);
    ctx.arc(cx + 22, cy + 4 + bob, 4, 0, Math.PI * 2);
    ctx.arc(cx + 38, cy - 2 + bob, 4, 0, Math.PI * 2);
    ctx.arc(cx + 38, cy + 4 + bob, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ff78a8";
    ctx.font = "bold 12px monospace";
    ctx.textAlign = "center";
    ctx.fillText("♥", px, py - 35 + bob);
  } else {
    // Final Title Slam: Glowing EXT3 // BACKROOMS 99 phosphor rays!
    const cx = W / 2;
    const cy = H / 2;
    const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 148);
    g.addColorStop(0, `rgba(104, 246, 255, ${0.42 * pulse})`);
    g.addColorStop(0.5, `rgba(255, 206, 72, ${0.22 * pulse})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center";
    ctx.font = "bold 24px monospace";
    ctx.fillStyle = "#ff3b14";
    ctx.fillText("EXT3 // BACKROOMS 99", cx - 2, cy + 4);
    ctx.fillStyle = "#24dcff";
    ctx.fillText("EXT3 // BACKROOMS 99", cx + 2, cy + 4);
    ctx.fillStyle = "#fff8e6";
    ctx.fillText("EXT3 // BACKROOMS 99", cx, cy + 4);
    ctx.font = "bold 9px monospace";
    ctx.fillStyle = "#ffd978";
    ctx.fillText("TAPE INSERTED • SIGNAL LOCKED • PRESS PLAY", cx, cy + 28);
  }

  // Subtle retro CRT vignette + scanlines on every storybook frame
  ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
  for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
  ctx.strokeStyle = "rgba(255, 214, 128, 0.45)";
  ctx.lineWidth = 2;
  ctx.strokeRect(2, 2, W - 4, H - 4);
}
