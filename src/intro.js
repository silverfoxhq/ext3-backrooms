// EXT3 // BACKROOMS 99 — Hades × Undertale-Style Illustrated HD Opening Prologue!
// High-resolution (768x384) dramatic chiaroscuro ink-and-glow storyboard panels with
// parallax depth, volumetric lighting, animated atmosphere, and crisp short captions.

export const INTRO_SEEN_KEY = "ext3_intro_seen_v3";

export const INTRO_SLIDES = [
  {
    id: "culdesac_1994",
    tag: "CHAPTER I // BRIGHT OAKS BLVD, 1994",
    text: "November 1994. Your friend Milo slid a blank tape into Channel EXT3... and woke up what lives behind the static.",
  },
  {
    id: "broadcaster_rise",
    tag: "CHAPTER II // THE BROADCASTER (CH-00)",
    text: "A grinning television god reached through the glass and dragged Milo—and his little poodle Biscuit—into the dead broadcast.",
  },
  {
    id: "infinite_descent",
    tag: "CHAPTER III // 99 FLOORS BELOW",
    text: "Ninety-nine shifting floors of buzzing yellow halls, drowned towers, and stolen memories. You grabbed a Hazmat Suit and jumped in.",
  },
  {
    id: "light_and_reels",
    tag: "CHAPTER IV // STAY IN THE LIGHT",
    text: "Crank your flashlight to burn back the dark. Recover 3 Memory Reels per floor to shatter CH-00's signal lock.",
  },
  {
    id: "title_slam",
    tag: "CHANNEL EXT3 // SIGNAL LIVE",
    text: "Find Biscuit. Save Milo. Unplug the Master Deck on Floor 20.\n\nEXT3 // BACKROOMS 99",
  },
];

function drawScanlineVignette(ctx, W, H, time) {
  // Subtle theatrical vignette + faint analog film grain & CRT scanlines
  const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, H * 0.25, W * 0.5, H * 0.5, W * 0.68);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(0.75, "rgba(4,2,6,0.34)");
  vig.addColorStop(1, "rgba(2,1,4,0.84)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
  for (let y = 0; y < H; y += 3) {
    ctx.fillRect(0, y, W, 1);
  }

  // Subtle gilded corner frame accents (Hades/Undertale storybook border)
  ctx.strokeStyle = "rgba(235, 206, 134, 0.42)";
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, W - 20, H - 20);
  // Subtle animated VHS tracking glint
  const glintY = ((time * 42) % (H + 60)) - 30;
  ctx.fillStyle = "rgba(255, 232, 168, 0.04)";
  ctx.fillRect(0, glintY, W, 16);
}

export function drawIntroScene(canvas, slideIdx, time = 0) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = true;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const slide = INTRO_SLIDES[slideIdx] || INTRO_SLIDES[0];
  const pulse = 0.78 + 0.22 * Math.sin(time * 2.8);

  if (slide.id === "culdesac_1994") {
    // DRAMATIC DUSK SUBURBIA: Deep violet-amber twilight sky, crisp inked silhouettes, volumetric porch glow, drifting leaves!
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#0d0919");
    sky.addColorStop(0.45, "#2b1628");
    sky.addColorStop(0.78, "#7e3b24");
    sky.addColorStop(1, "#160d0b");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Painted twilight crescent moon + soft halo
    const moonG = ctx.createRadialGradient(W * 0.18, H * 0.22, 6, W * 0.18, H * 0.22, 78);
    moonG.addColorStop(0, "rgba(255, 236, 178, 0.55)");
    moonG.addColorStop(1, "rgba(255, 210, 120, 0)");
    ctx.fillStyle = moonG;
    ctx.fillRect(W * 0.18 - 80, H * 0.22 - 80, 160, 160);
    ctx.fillStyle = "#fff1c2";
    ctx.beginPath();
    ctx.arc(W * 0.18, H * 0.22, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#170d1f";
    ctx.beginPath();
    ctx.arc(W * 0.18 + 7, H * 0.22 - 4, 16, 0, Math.PI * 2);
    ctx.fill();

    // Twinkling stars & high painted dusk clouds
    for (let i = 0; i < 34; i++) {
      const a = 0.35 + 0.65 * Math.sin(time * 2.1 + i * 1.9);
      ctx.fillStyle = `rgba(255, 236, 188, ${a.toFixed(2)})`;
      ctx.fillRect((i * 89 + 23) % W, 14 + ((i * 37) % 110), i % 4 === 0 ? 2.5 : 1.5, i % 4 === 0 ? 2.5 : 1.5);
    }

    // Distant pine tree line silhouette
    ctx.fillStyle = "#140c16";
    ctx.beginPath();
    ctx.moveTo(0, H * 0.72);
    for (let x = 0; x <= W; x += 28) {
      const th = 22 + ((x * 17) % 34);
      ctx.lineTo(x + 14, H * 0.72 - th);
      ctx.lineTo(x + 28, H * 0.72);
    }
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Cul-de-sac asphalt road curve + wet twilight sheen
    const road = ctx.createLinearGradient(0, H * 0.72, 0, H);
    road.addColorStop(0, "#1d141b");
    road.addColorStop(1, "#0b080d");
    ctx.fillStyle = road;
    ctx.fillRect(0, H * 0.72, W, H * 0.28);

    // Center hero suburban house (House #14 — Bright Oaks Blvd) with ink architectural detail!
    const hx = W * 0.36;
    const hy = H * 0.36;
    const hw = W * 0.34;
    const hh = H * 0.38;
    ctx.fillStyle = "#1a1117";
    ctx.fillRect(hx, hy, hw, hh);
    // Steep pitched roof + chimney
    ctx.fillStyle = "#0e080d";
    ctx.beginPath();
    ctx.moveTo(hx - 28, hy + 4);
    ctx.lineTo(hx + hw * 0.5, hy - 68);
    ctx.lineTo(hx + hw + 28, hy + 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#f2b866";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(hx - 26, hy + 4);
    ctx.lineTo(hx + hw * 0.5, hy - 66);
    ctx.lineTo(hx + hw + 26, hy + 4);
    ctx.stroke();

    // Warm golden upstairs window
    ctx.fillStyle = "#ffca58";
    ctx.fillRect(hx + 28, hy + 24, 34, 32);
    ctx.strokeStyle = "#1b1012";
    ctx.lineWidth = 3;
    ctx.strokeRect(hx + 28, hy + 24, 34, 32);
    ctx.beginPath();
    ctx.moveTo(hx + 45, hy + 24); ctx.lineTo(hx + 45, hy + 56);
    ctx.moveTo(hx + 28, hy + 40); ctx.lineTo(hx + 62, hy + 40);
    ctx.stroke();

    // EERIE CYAN-MAGENTA CHANNEL EXT3 TELEVISION GLOW POURING OUT OF THE GARAGE!
    const gx = hx + hw * 0.65;
    const gy = hy + hh - 34;
    const tvGlow = ctx.createRadialGradient(gx, gy, 8, gx, gy, 155);
    tvGlow.addColorStop(0, `rgba(92, 244, 255, ${(0.88 * pulse).toFixed(2)})`);
    tvGlow.addColorStop(0.38, `rgba(116, 178, 255, ${(0.34 * pulse).toFixed(2)})`);
    tvGlow.addColorStop(0.7, `rgba(255, 62, 118, ${(0.14 * pulse).toFixed(2)})`);
    tvGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = tvGlow;
    ctx.fillRect(gx - 160, gy - 140, 320, 260);

    // Open garage frame + glowing CRT silhouette inside
    ctx.fillStyle = "#08121f";
    ctx.fillRect(hx + hw * 0.42, hy + hh - 74, hw * 0.46, 74);
    ctx.fillStyle = "#92fbff";
    ctx.fillRect(gx - 22, gy - 14, 44, 30);
    ctx.fillStyle = "#091826";
    ctx.font = "bold 13px 'Silkscreen', monospace";
    ctx.textAlign = "center";
    ctx.fillText("EXT3", gx, gy + 5);

    // Glowing Street Sign on left ("BRIGHT OAKS BLVD")
    ctx.fillStyle = "#0c080c";
    ctx.fillRect(W * 0.14, H * 0.48, 5, H * 0.28);
    ctx.fillStyle = "#166844";
    ctx.fillRect(W * 0.08, H * 0.46, 108, 22);
    ctx.strokeStyle = "#e8f8e8";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(W * 0.08, H * 0.46, 108, 22);
    ctx.fillStyle = "#f2fff4";
    ctx.font = "bold 9px monospace";
    ctx.fillText("BRIGHT OAKS BLVD", W * 0.08 + 54, H * 0.46 + 14);

    // Drifting autumn leaves across the twilight road
    for (let i = 0; i < 16; i++) {
      const lx = ((i * 67 + time * (34 + (i % 3) * 14)) % (W + 40)) - 20;
      const ly = H * 0.22 + ((i * 53 + Math.sin(time * 2 + i) * 28 + time * 16) % (H * 0.68));
      ctx.fillStyle = i % 2 === 0 ? "#e87834" : "#f2be48";
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(time * 2.2 + i);
      ctx.fillRect(-3.5, -1.8, 7, 3.6);
      ctx.restore();
    }
  } else if (slide.id === "broadcaster_rise") {
    // HADES-STYLE DRAMATIC CHIAROSCURO VILLAIN PORTRAIT: THE BROADCASTER (CH-00)!
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.42, 20, W * 0.5, H * 0.45, W * 0.6);
    bg.addColorStop(0, "#4e0a1d");
    bg.addColorStop(0.55, "#19040b");
    bg.addColorStop(1, "#070204");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Radiating crimson & gold broadcast signal rings behind him
    ctx.save();
    for (let r = 1; r <= 6; r++) {
      const rad = ((r * 52 + time * 32) % 310);
      ctx.strokeStyle = r % 2 === 0 ? `rgba(255, 58, 98, ${(0.28 * (1 - rad / 310)).toFixed(2)})` : `rgba(255, 212, 102, ${(0.18 * (1 - rad / 310)).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(W * 0.5, H * 0.44, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Tangled curling magnetic VHS tape tendrils sweeping across the frame
    ctx.strokeStyle = "#180b12";
    ctx.lineWidth = 6;
    for (let t = 0; t < 8; t++) {
      const side = t % 2 === 0 ? -1 : 1;
      const sy = H * 0.55 + (t >> 1) * 32;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + side * 42, sy);
      ctx.bezierCurveTo(
        W * 0.5 + side * 150, sy - 40 + Math.sin(time * 2.5 + t) * 24,
        W * 0.5 + side * 240, sy + 50 + Math.cos(time * 2 + t) * 20,
        W * 0.5 + side * 380, sy - 10
      );
      ctx.stroke();
      ctx.strokeStyle = t % 3 === 0 ? "rgba(255, 68, 104, 0.35)" : "rgba(110, 240, 255, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.strokeStyle = "#180b12";
      ctx.lineWidth = 6;
    }

    // Broadcaster's broad ink-black suit shoulders + crimson rim highlight
    const bx = W * 0.5;
    const by = H * 0.44 + Math.sin(time * 2.1) * 5;
    ctx.fillStyle = "#090408";
    ctx.beginPath();
    ctx.moveTo(bx - 150, H + 10);
    ctx.quadraticCurveTo(bx - 120, by + 76, bx - 52, by + 62);
    ctx.lineTo(bx + 52, by + 62);
    ctx.quadraticCurveTo(bx + 120, by + 76, bx + 150, H + 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#ff4468";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Suit lapel & glowing gold tie
    ctx.fillStyle = "#e5b63c";
    ctx.beginPath();
    ctx.moveTo(bx - 10, by + 68);
    ctx.lineTo(bx + 10, by + 68);
    ctx.lineTo(bx + 16, by + 150);
    ctx.lineTo(bx, by + 170);
    ctx.lineTo(bx - 16, by + 150);
    ctx.closePath();
    ctx.fill();

    // Rabbit-ear antennas cracking with cyan/crimson voltage!
    ctx.strokeStyle = "#ede2c4";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(bx - 22, by - 58); ctx.lineTo(bx - 88, by - 134);
    ctx.moveTo(bx + 22, by - 58); ctx.lineTo(bx + 88, by - 134);
    ctx.stroke();
    ctx.fillStyle = "#ff4868";
    ctx.beginPath();
    ctx.arc(bx - 88, by - 134, 6, 0, Math.PI * 2);
    ctx.arc(bx + 88, by - 134, 6, 0, Math.PI * 2);
    ctx.fill();

    // Towering Vintage CRT Television Head!
    ctx.fillStyle = "#18131a";
    ctx.fillRect(bx - 86, by - 64, 172, 126);
    ctx.strokeStyle = "#f25874";
    ctx.lineWidth = 3.5;
    ctx.strokeRect(bx - 86, by - 64, 172, 126);

    // Glowing Blood-Red Phosphor Face Screen
    const faceG = ctx.createRadialGradient(bx, by, 10, bx, by, 96);
    faceG.addColorStop(0, "#4c081a");
    faceG.addColorStop(1, "#120207");
    ctx.fillStyle = faceG;
    ctx.fillRect(bx - 70, by - 50, 140, 98);

    // Menacing glowing slanted eyes + live oscilloscope grin!
    ctx.fillStyle = "#ff3e64";
    ctx.shadowColor = "#ff2a55";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(bx - 48, by - 26); ctx.lineTo(bx - 14, by - 14); ctx.lineTo(bx - 46, by - 6); ctx.closePath();
    ctx.moveTo(bx + 48, by - 26); ctx.lineTo(bx + 14, by - 14); ctx.lineTo(bx + 46, by - 6); ctx.closePath();
    ctx.fill();

    // Oscilloscope jagged smiling waveform
    ctx.strokeStyle = "#ffe866";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = -52; x <= 52; x += 4) {
      const smile = 16 + (1 - (x / 52) * (x / 52)) * 18;
      const wave = Math.sin(x * 0.45 + time * 14) * 5;
      if (x === -52) ctx.moveTo(bx + x, by + smile + wave);
      else ctx.lineTo(bx + x, by + smile + wave);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Small glowing "ON AIR // CH-00" stamp
    ctx.fillStyle = "#cf1f3c";
    ctx.fillRect(bx + 26, by - 46, 40, 12);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 7.5px monospace";
    ctx.textAlign = "center";
    ctx.fillText("ON AIR", bx + 46, by - 37);
  } else if (slide.id === "infinite_descent") {
    // DRAMATIC PERSPECTIVE TUNNEL OF INFINITE YELLOW BACKROOMS HALLS + FALLING SILHOUETTE!
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.5, 16, W * 0.5, H * 0.5, W * 0.65);
    bg.addColorStop(0, "#fff2a8");
    bg.addColorStop(0.28, "#b89638");
    bg.addColorStop(0.72, "#4a3814");
    bg.addColorStop(1, "#120d06");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Animated receding architectural corridors (Vanishing Point!)
    const cx = W * 0.5;
    const cy = H * 0.48;
    for (let i = 10; i >= 1; i--) {
      const depth = ((i - (time * 1.4) % 1) / 10);
      const scale = Math.pow(depth, 1.55);
      const rw = W * 0.96 * scale;
      const rh = H * 0.96 * scale;
      ctx.strokeStyle = `rgba(38, 28, 10, ${(0.25 + scale * 0.65).toFixed(2)})`;
      ctx.lineWidth = 1.5 + scale * 3;
      ctx.strokeRect(cx - rw / 2, cy - rh / 2, rw, rh);

      // Glowing fluorescent ceiling panel per corridor ring!
      ctx.fillStyle = `rgba(255, 250, 210, ${(0.3 + scale * 0.65).toFixed(2)})`;
      ctx.fillRect(cx - rw * 0.16, cy - rh / 2 + 2, rw * 0.32, Math.max(2, rh * 0.05));
    }

    // Perspective corner beams
    ctx.strokeStyle = "rgba(28, 20, 8, 0.72)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(cx, cy);
    ctx.moveTo(W, 0); ctx.lineTo(cx, cy);
    ctx.moveTo(0, H); ctx.lineTo(cx, cy);
    ctx.moveTo(W, H); ctx.lineTo(cx, cy);
    ctx.stroke();

    // Falling Hazmat Hero Silhouette + Tumbling VHS Cassettes!
    const fy = cy + Math.sin(time * 3.4) * 10;
    ctx.save();
    ctx.translate(cx, fy);
    ctx.rotate(Math.sin(time * 2.1) * 0.14);
    ctx.fillStyle = "#110d08";
    ctx.strokeStyle = "#ffe858";
    ctx.lineWidth = 2.5;
    // Suit body
    ctx.beginPath();
    ctx.roundRect(-18, -14, 36, 44, 10);
    ctx.fill();
    ctx.stroke();
    // Helmet & cyan visor glint
    ctx.beginPath();
    ctx.arc(0, -28, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#7cf6ff";
    ctx.fillRect(-10, -33, 20, 9);
    ctx.restore();

    // 3 Spinning VHS Cassettes tumbling around the plunge
    for (let k = 0; k < 3; k++) {
      const ang = time * 1.4 + k * 2.094;
      const tx = cx + Math.cos(ang) * 140;
      const ty = cy + Math.sin(ang) * 82;
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(ang * 1.5);
      ctx.fillStyle = "#16141a";
      ctx.fillRect(-18, -11, 36, 22);
      ctx.strokeStyle = k === 0 ? "#ffe848" : k === 1 ? "#5ceeff" : "#ff5278";
      ctx.lineWidth = 2;
      ctx.strokeRect(-18, -11, 36, 22);
      ctx.fillStyle = "#ece0c0";
      ctx.fillRect(-13, 1, 26, 7);
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(-7, -4, 3.2, 0, Math.PI * 2);
      ctx.arc(7, -4, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (slide.id === "light_and_reels") {
    // HEROIC CHIAROSCURO STANDOFF: Hazmat Explorer's blazing Flashlight Beam slicing dark Backrooms!
    ctx.fillStyle = "#09080e";
    ctx.fillRect(0, 0, W, H);

    // Dramatic diagonal volumetric flashlight cone from left hero across entire frame!
    const lx = W * 0.23;
    const ly = H * 0.56;
    const beam = ctx.createLinearGradient(lx, ly, W * 0.92, H * 0.36);
    beam.addColorStop(0, "rgba(255, 248, 198, 0.95)");
    beam.addColorStop(0.35, "rgba(255, 218, 96, 0.45)");
    beam.addColorStop(0.75, "rgba(92, 238, 255, 0.18)");
    beam.addColorStop(1, "rgba(92, 238, 255, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(lx, ly - 8);
    ctx.lineTo(W, H * 0.08);
    ctx.lineTo(W, H * 0.88);
    ctx.lineTo(lx, ly + 8);
    ctx.closePath();
    ctx.fill();

    // Floor horizon
    ctx.fillStyle = "#161218";
    ctx.fillRect(0, H * 0.78, W, H * 0.22);

    // Tall terrifying Bacteria wire-monster silhouette recoiling in the beam on the right!
    const mx = W * 0.74;
    const my = H * 0.52 + Math.sin(time * 6) * 4;
    ctx.strokeStyle = "#0b070e";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    for (const [x1, y1, x2, y2] of [
      [mx, my - 52, mx - 24, my + 98],
      [mx, my - 52, mx + 22, my + 98],
      [mx - 10, my - 28, mx - 76, my - 68],
      [mx + 10, my - 28, mx + 68, my - 74],
      [mx - 4, my - 56, mx - 18, my - 102],
      [mx + 4, my - 56, mx + 16, my - 98],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 62, 104, 0.55)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = "#0b070e";
      ctx.lineWidth = 8;
    }

    // Heroic Hazmat Explorer silhouette on left with golden rim-light + tiny Biscuit silhouette beside them!
    const px = W * 0.17;
    const py = H * 0.56;
    ctx.fillStyle = "#14100b";
    ctx.strokeStyle = "#ffe666";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(px - 22, py - 14, 44, 96, 12);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px, py - 34, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Glowing cyan visor
    ctx.fillStyle = "#7cf6ff";
    ctx.fillRect(px + 2, py - 42, 18, 12);

    // Adorable glowing silhouette of Biscuit the Poodle right behind the hero's boots!
    const dx = px - 56;
    const dy = H * 0.74;
    ctx.fillStyle = "#fff5e4";
    ctx.beginPath();
    ctx.arc(dx, dy - 14, 11, 0, Math.PI * 2);
    ctx.arc(dx - 10, dy - 4, 10, 0, Math.PI * 2);
    ctx.arc(dx + 8, dy - 22, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffe248";
    ctx.fillRect(dx + 5, dy - 31, 7, 4); // little yellow bow!

    // Floating dust motes glittering inside the beam
    for (let i = 0; i < 26; i++) {
      const mx2 = lx + 20 + ((i * 53 + time * 18) % (W - lx - 30));
      const my2 = H * 0.22 + ((i * 41 + Math.sin(time * 2 + i) * 18) % (H * 0.54));
      ctx.fillStyle = `rgba(255, 248, 198, ${(0.35 + 0.55 * Math.sin(time * 4 + i)).toFixed(2)})`;
      ctx.fillRect(mx2, my2, 2.5, 2.5);
    }
  } else {
    // CHAPTER V: DRAMATIC HADES × TRINITRON TITLE SLAM!
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 24, W * 0.5, H * 0.5, W * 0.65);
    bg.addColorStop(0, "#3a2210");
    bg.addColorStop(0.5, "#150c14");
    bg.addColorStop(1, "#07050a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // VHS 3-color cinema ribbons slashing dramatically behind the title crest
    ctx.fillStyle = "#cf3147";
    ctx.fillRect(0, H * 0.26, W, 10);
    ctx.fillStyle = "#e5b63c";
    ctx.fillRect(0, H * 0.26 + 12, W, 10);
    ctx.fillStyle = "#3fb2aa";
    ctx.fillRect(0, H * 0.26 + 24, W, 10);

    // Central glowing Trinitron emblem + bold title typography
    const cx = W * 0.5;
    const cy = H * 0.50;
    ctx.fillStyle = "#0e0c12";
    ctx.fillRect(cx - 246, cy - 68, 492, 136);
    ctx.strokeStyle = "#ede2c4";
    ctx.lineWidth = 3;
    ctx.strokeRect(cx - 246, cy - 68, 492, 136);

    ctx.textAlign = "center";
    ctx.font = "bold 46px 'Silkscreen', monospace";
    ctx.fillStyle = "rgba(255, 58, 92, 0.85)";
    ctx.fillText("EXT3", cx - 3, cy - 6);
    ctx.fillStyle = "rgba(72, 240, 255, 0.85)";
    ctx.fillText("EXT3", cx + 3, cy - 6);
    ctx.fillStyle = "#fff5d6";
    ctx.fillText("EXT3", cx, cy - 6);

    ctx.font = "bold 20px 'Silkscreen', monospace";
    ctx.fillStyle = "#e5b63c";
    ctx.fillText("BACKROOMS 99", cx, cy + 32);

    ctx.font = "bold 12px monospace";
    ctx.fillStyle = `rgba(140, 248, 255, ${(0.65 + 0.35 * Math.sin(time * 5)).toFixed(2)})`;
    ctx.fillText("▶ PRESS PLAY TO ENTER CHANNEL EXT3", cx, cy + 56);
  }

  drawScanlineVignette(ctx, W, H, time);
}
