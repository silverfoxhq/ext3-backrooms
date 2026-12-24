// EXT3 // BACKROOMS 99 — Expressive Dialog Markup Parser + Bespoke Floor Descent Cutscene Renderer!
// Supports inline RPG markup: {gold}...{/}, {red}...{/}, {cyan}...{/}, {pink}...{/}, {mint}...{/},
// {shake}...{/} (per-letter jitter), and {wave}...{/} (floating sine wave).

const TAG_COLORS = {
  gold: "#ffe258",
  red: "#ff4c6a",
  cyan: "#6cf6ff",
  pink: "#ff88c8",
  mint: "#74ffaa",
};

// Strips markup tags to plain text (for Story Log & character counting)
export function stripDialogMarkup(raw) {
  return String(raw || "").replace(/\{(\/?(?:gold|red|cyan|pink|mint|shake|wave)|\/)\}/gi, "");
}

// Renders `charLimit` visible characters of `raw` into `containerEl` with crisp CRT markup spans!
export function renderDialogMarkup(containerEl, raw, charLimit = Infinity) {
  if (!containerEl) return;
  const src = String(raw || "");
  const frag = document.createDocumentFragment();
  const stack = [];
  let visibleCount = 0;
  let i = 0;

  const currentStyle = () => {
    let color = null;
    let shake = false;
    let wave = false;
    for (const tag of stack) {
      if (TAG_COLORS[tag]) color = TAG_COLORS[tag];
      if (tag === "shake") shake = true;
      if (tag === "wave") wave = true;
    }
    return { color, shake, wave };
  };

  while (i < src.length && visibleCount < charLimit) {
    if (src[i] === "{") {
      const closeIdx = src.indexOf("}", i + 1);
      if (closeIdx !== -1 && closeIdx - i <= 10) {
        const tag = src.slice(i + 1, closeIdx).toLowerCase();
        if (tag === "/" || tag.startsWith("/")) {
          if (stack.length > 0) stack.pop();
          i = closeIdx + 1;
          continue;
        }
        if (TAG_COLORS[tag] || tag === "shake" || tag === "wave") {
          stack.push(tag);
          i = closeIdx + 1;
          continue;
        }
      }
    }

    const st = currentStyle();
    if (st.shake || st.wave) {
      // Animated effects wrap each character individually for lively Undertale motion!
      const ch = src[i];
      if (ch === "\n") {
        frag.appendChild(document.createElement("br"));
      } else {
        const sp = document.createElement("span");
        sp.className = st.shake ? "dlg-shake" : "dlg-wave";
        sp.style.setProperty("--ci", String(visibleCount % 16));
        if (st.color) sp.style.color = st.color;
        sp.textContent = ch;
        frag.appendChild(sp);
      }
      visibleCount++;
      i++;
    } else {
      // Batch contiguous plain/colored characters into one fast text node or span!
      let start = i;
      while (i < src.length && visibleCount < charLimit) {
        if (src[i] === "{") {
          const closeIdx = src.indexOf("}", i + 1);
          if (closeIdx !== -1 && closeIdx - i <= 10) {
            const tag = src.slice(i + 1, closeIdx).toLowerCase();
            if (tag === "/" || tag.startsWith("/") || TAG_COLORS[tag] || tag === "shake" || tag === "wave") {
              break;
            }
          }
        }
        i++;
        visibleCount++;
      }
      const chunk = src.slice(start, i);
      if (chunk) {
        if (st.color) {
          const sp = document.createElement("span");
          sp.className = "dlg-accent";
          sp.style.color = st.color;
          sp.textContent = chunk;
          frag.appendChild(sp);
        } else {
          frag.appendChild(document.createTextNode(chunk));
        }
      }
    }
  }

  containerEl.replaceChildren(frag);
}

// Draws animated bespoke Floor Descent Cutscenes on the Retina #descent-canvas (384x156)!
export function drawDescentScene(canvas, animId, time = 0) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const pulse = 0.72 + 0.28 * Math.sin(time * 3.8);
  const cx = W / 2;
  const cy = H / 2;

  // Base backdrop per descent type
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  if (animId === "milo_tragedy") {
    bg.addColorStop(0, "#1c040c");
    bg.addColorStop(0.55, "#2c0612");
    bg.addColorStop(1, "#050208");
  } else if (animId === "floodgate_sweep") {
    bg.addColorStop(0, "#06182a");
    bg.addColorStop(0.6, "#0e3c4c");
    bg.addColorStop(1, "#04101a");
  } else if (animId === "master_shatter" || animId === "true_ending") {
    bg.addColorStop(0, "#18142c");
    bg.addColorStop(0.55, "#2c2214");
    bg.addColorStop(1, "#0e0c18");
  } else {
    bg.addColorStop(0, "#14101c");
    bg.addColorStop(0.6, "#1f1826");
    bg.addColorStop(1, "#0b0912");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  if (animId === "sinkhole_drop") {
    // Yellow damp lobby carpet tearing open into a glowing static sinkhole while Hazmat falls in!
    ctx.fillStyle = "#b8a048";
    ctx.fillRect(0, 0, W, 38);
    ctx.fillStyle = "#8a7228";
    ctx.fillRect(0, 34, W, 6);
    // Jagged torn floor pit
    ctx.fillStyle = "#080612";
    ctx.beginPath();
    ctx.moveTo(cx - 88, 34); ctx.lineTo(cx - 56, 46); ctx.lineTo(cx - 24, 36);
    ctx.lineTo(cx + 12, 48); ctx.lineTo(cx + 58, 36); ctx.lineTo(cx + 88, 34);
    ctx.lineTo(cx + 110, H); ctx.lineTo(cx - 110, H); ctx.closePath();
    ctx.fill();
    // Falling speed lines & VHS cyan/gold static rings
    for (let i = 0; i < 16; i++) {
      const lx = cx - 80 + ((i * 23) % 160);
      const ly = ((time * 130 + i * 29) % (H - 36)) + 36;
      ctx.fillStyle = i % 2 === 0 ? "rgba(92,238,255,0.45)" : "rgba(255,226,88,0.42)";
      ctx.fillRect(lx, ly, 2, 16);
    }
    // Tumbling yellow hazmat explorer!
    const fy = cy + 12 + Math.sin(time * 5.5) * 8;
    ctx.save();
    ctx.translate(cx, fy);
    ctx.rotate(Math.sin(time * 3.8) * 0.28);
    ctx.fillStyle = "#f2c629";
    ctx.fillRect(-10, -14, 20, 26);
    ctx.fillStyle = "#161a24";
    ctx.fillRect(-7, -10, 14, 8);
    ctx.fillStyle = "#68f4ff";
    ctx.fillRect(-4, -7, 3, 3);
    ctx.fillRect(1, -7, 3, 3);
    ctx.restore();
  } else if (animId === "pipe_chute") {
    // Diagonal copper steam chute with billowing steam puffs & tumbling hazmat!
    ctx.strokeStyle = "#c86c36";
    ctx.lineWidth = 36;
    ctx.beginPath();
    ctx.moveTo(-20, 24); ctx.lineTo(W + 20, H - 16);
    ctx.stroke();
    ctx.strokeStyle = "#3c1d10";
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(-20, 24); ctx.lineTo(W + 20, H - 16);
    ctx.stroke();
    // Sliding Explorer + white steam puffs!
    const tSlide = (time * 0.55) % 1;
    const sx = -20 + tSlide * (W + 40);
    const sy = 24 + tSlide * (H - 40);
    for (let i = 0; i < 6; i++) {
      const px = sx - 16 - i * 14;
      const py = sy - 6 - i * 5 + Math.sin(time * 8 + i) * 4;
      ctx.fillStyle = `rgba(255, 236, 210, ${0.42 - i * 0.05})`;
      ctx.beginPath(); ctx.arc(px, py, 7 + i * 1.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#f2c629";
    ctx.fillRect(sx - 9, sy - 11, 18, 20);
    ctx.fillStyle = "#5ceeff";
    ctx.fillRect(sx - 3, sy - 7, 7, 5);
  } else if (animId === "distress_bark") {
    // Crackling electric-blue TV static with echoing golden soundwave rings & Biscuit silhouette!
    for (let r = 1; r <= 4; r++) {
      const rr = ((time * 48 + r * 30) % 120) + 12;
      ctx.strokeStyle = `rgba(255, 136, 200, ${Math.max(0.08, 0.72 - rr / 150)})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
    }
    // Electric lightning arcs
    ctx.strokeStyle = "#62f4ff";
    ctx.lineWidth = 2;
    for (let s = 0; s < 2; s++) {
      ctx.beginPath();
      const bx = s === 0 ? 48 : W - 48;
      ctx.moveTo(bx, 8);
      ctx.lineTo(bx + Math.sin(time * 32 + s) * 18, cy);
      ctx.lineTo(bx - Math.cos(time * 28 + s) * 14, H - 8);
      ctx.stroke();
    }
    // Little shivering poodle in center + "YIP!"
    const hop = Math.abs(Math.sin(time * 10)) * -5;
    ctx.fillStyle = "#181824";
    ctx.beginPath(); ctx.arc(cx - 10, cy - 2 + hop, 5.5, 0, Math.PI * 2); ctx.arc(cx + 10, cy - 2 + hop, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f8faff";
    ctx.fillRect(cx - 9, cy - 2 + hop, 18, 16);
    ctx.beginPath(); ctx.arc(cx, cy - 10 + hop, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffe866";
    ctx.font = "bold 10px monospace";
    ctx.textAlign = "center";
    ctx.fillText("♥ YIP! YIP! ♥", cx, cy - 26 + hop);
  } else if (animId === "rain_trace") {
    // Rain-streaked glass elevator rising toward glowing 14th floor beacon!
    ctx.fillStyle = "#10222e";
    ctx.fillRect(42, 10, W - 84, H - 20);
    ctx.strokeStyle = "#76e4e8";
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 10, W - 84, H - 20);
    // Rain streaks sliding down
    ctx.fillStyle = "rgba(156, 240, 255, 0.42)";
    for (let i = 0; i < 24; i++) {
      const rx = 48 + ((i * 37) % (W - 96));
      const ry = 12 + ((time * 110 + i * 29) % (H - 36));
      ctx.fillRect(rx, ry, 1.5, 11);
    }
    // Glowing gold radio beacon waves at top
    const br = 12 + (time * 24) % 44;
    ctx.strokeStyle = "rgba(255, 224, 96, 0.65)";
    ctx.beginPath(); ctx.arc(cx, 38, br, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#ffe466";
    ctx.font = "bold 10px monospace";
    ctx.textAlign = "center";
    ctx.fillText("LIVE BEACON: MILO (FL-04)", cx, 42);
    // Hazmat + Biscuit standing side-by-side looking up!
    ctx.fillStyle = "#f2c629";
    ctx.fillRect(cx - 22, H - 48, 18, 28);
    ctx.fillStyle = "#f8faff";
    ctx.fillRect(cx + 8, H - 34, 14, 14);
    ctx.fillStyle = "#ff78b8";
    ctx.fillText("♥", cx + 15, H - 40);
  } else if (animId === "velvet_invite") {
    // Crimson hotel drapes + glowing golden keycard + Broadcaster red eyes looming above!
    ctx.fillStyle = "#521022";
    ctx.fillRect(0, 0, 56, H);
    ctx.fillRect(W - 56, 0, 56, H);
    // Broadcaster eyes in the dark top
    ctx.fillStyle = `rgba(255, 42, 88, ${0.75 * pulse})`;
    ctx.fillRect(cx - 32, 22, 18, 8);
    ctx.fillRect(cx + 14, 22, 18, 8);
    // Floating Golden Keycard "ROOM 505 — VIP"
    const bob = Math.sin(time * 3.5) * 4;
    ctx.fillStyle = "#ffe066";
    ctx.fillRect(cx - 46, cy - 6 + bob, 92, 48);
    ctx.strokeStyle = "#ff4268";
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 46, cy - 6 + bob, 92, 48);
    ctx.fillStyle = "#240a14";
    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    ctx.fillText("TERROR HOTEL", cx, cy + 12 + bob);
    ctx.fillText("CHECK-IN: 2 GUESTS", cx, cy + 28 + bob);
  } else if (animId === "milo_tragedy") {
    // THE GUT-PUNCH: Crimson VHS Rewind bars dragging Milo into static + cracked Walkman falling!
    for (let y = 0; y < H; y += 8) {
      const shift = Math.sin(time * 24 + y) * 6;
      ctx.fillStyle = y % 16 === 0 ? "rgba(255, 34, 76, 0.24)" : "rgba(18, 4, 12, 0.35)";
      ctx.fillRect(shift, y, W, 4);
    }
    // Giant glitching Broadcaster CRT on top pulling crimson tether cables down to Milo!
    const jx = Math.sin(time * 42) * 3;
    ctx.fillStyle = "#280814";
    ctx.fillRect(cx - 44 + jx, 10, 88, 44);
    ctx.strokeStyle = "#ff2e58";
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 44 + jx, 10, 88, 44);
    ctx.fillStyle = "#ff2e58";
    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    ctx.fillText("<< OVERWRITING <<", cx + jx, 36);
    // Milo's silhouette being pulled up in RGB chromatic static!
    const pull = Math.sin(time * 6) * 4;
    ctx.strokeStyle = "#ff3260";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 18, 54); ctx.lineTo(cx - 6, 88 + pull); ctx.moveTo(cx + 18, 54); ctx.lineTo(cx + 6, 88 + pull); ctx.stroke();
    // RGB ghost trails
    ctx.fillStyle = "rgba(92, 238, 255, 0.52)";
    ctx.fillRect(cx - 11 + jx, 86 + pull, 16, 22);
    ctx.fillStyle = "rgba(255, 42, 82, 0.68)";
    ctx.fillRect(cx - 7 - jx, 86 + pull, 16, 22);
    // Milo's green flannel + jeans + head & messy hair + yellow Walkman headphones!
    ctx.fillStyle = "#2b4270";
    ctx.fillRect(cx - 7, 102 + pull, 5, 11);
    ctx.fillRect(cx, 102 + pull, 5, 11);
    ctx.fillStyle = "#2e6b48";
    ctx.fillRect(cx - 9, 86 + pull, 16, 17);
    ctx.fillStyle = "#f4cfb4";
    ctx.fillRect(cx - 14, 82 + pull, 5, 6); // reaching hand!
    ctx.fillRect(cx + 7, 82 + pull, 5, 6);
    ctx.fillRect(cx - 6, 74 + pull, 10, 11);
    ctx.fillStyle = "#4d2f1a";
    ctx.fillRect(cx - 7, 71 + pull, 12, 5);
    ctx.fillStyle = "#f2c629";
    ctx.fillRect(cx - 6, 85 + pull, 3, 3);
    ctx.fillRect(cx + 1, 85 + pull, 3, 3);
    // Cracked yellow Walkman tumbling below in darkness!
    ctx.fillStyle = "#f2c629";
    ctx.fillRect(cx - 68, H - 30, 16, 12);
    ctx.fillStyle = "#ff3858";
    ctx.fillRect(cx - 64, H - 26, 3, 3);
    ctx.fillStyle = "#ff88c2";
    ctx.font = "bold 8px monospace";
    ctx.fillText("MILO!!", cx + 66, H - 20);
  } else if (animId === "floodgate_sweep") {
    // Roaring turquoise seawater waves sweeping Hazmat & Biscuit out toward Navarre Beach!
    for (let w = 0; w < 3; w++) {
      ctx.fillStyle = w === 0 ? "rgba(32, 168, 196, 0.48)" : w === 1 ? "rgba(68, 224, 238, 0.58)" : "rgba(18, 96, 134, 0.75)";
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 16) {
        const y = 66 + w * 22 + Math.sin(x * 0.045 + time * (4.5 + w) + w) * 11;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    }
    const bob = Math.sin(time * 5) * 6;
    ctx.fillStyle = "#f2c629";
    ctx.fillRect(cx - 18, 62 + bob, 18, 22);
    ctx.fillStyle = "#f8faff";
    ctx.fillRect(cx + 6, 68 + bob, 14, 14);
    ctx.fillStyle = "#d8fbff";
    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    ctx.fillText("FLOODGATE BREACHED → THALASSOPHOBIA", cx, 26);
  } else if (animId === "gary_jammer") {
    // Gary slamming his glowing brass key into the Broadcast Tower with gold lightning!
    ctx.fillStyle = "#3a4c6e";
    ctx.fillRect(cx - 56, cy - 12, 24, 44);
    ctx.fillStyle = "#ffe238";
    ctx.fillRect(cx - 58, cy - 22, 28, 10);
    // Repeater box exploding in gold sparks!
    ctx.fillStyle = "#2b1c36";
    ctx.fillRect(cx + 12, cy - 26, 48, 56);
    ctx.strokeStyle = "#ffe848";
    ctx.lineWidth = 2;
    ctx.strokeRect(cx + 12, cy - 26, 48, 56);
    for (let i = 0; i < 12; i++) {
      const a = time * 4 + i * 0.52;
      const dist = 16 + ((time * 56 + i * 11) % 44);
      ctx.fillStyle = i % 2 === 0 ? "#ffe848" : "#62f4ff";
      ctx.fillRect(cx + 36 + Math.cos(a) * dist, cy + Math.sin(a) * dist, 3, 3);
    }
    ctx.fillStyle = "#ffe866";
    ctx.font = "bold 10px monospace";
    ctx.textAlign = "center";
    ctx.fillText("GARY'S JAMMER: SIGNAL BROKEN!", cx, 22);
  } else if (animId === "master_shatter" || animId === "true_ending") {
    // Golden sunrise phosphor burst + Hazmat, Milo & Biscuit reunited!
    const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 150);
    g.addColorStop(0, `rgba(116, 250, 255, ${0.72 * pulse})`);
    g.addColorStop(0.5, `rgba(255, 224, 88, ${0.42 * pulse})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Trio silhouette reunited!
    ctx.fillStyle = "#f2c629";
    ctx.fillRect(cx - 42, cy - 8, 20, 34); // You
    ctx.fillStyle = "#2e6b48";
    ctx.fillRect(cx + 22, cy - 8, 20, 34); // Milo
    const hop = Math.abs(Math.sin(time * 9)) * -6;
    ctx.fillStyle = "#f8faff";
    ctx.fillRect(cx - 8, cy + 10 + hop, 16, 16); // Biscuit!
    ctx.fillStyle = "#ff78b8";
    ctx.font = "bold 13px monospace";
    ctx.textAlign = "center";
    ctx.fillText("♥", cx, cy - 2 + hop);
    ctx.fillStyle = "#fff8dc";
    ctx.font = "bold 12px monospace";
    ctx.fillText(animId === "true_ending" ? "★ CHANNEL EXT3 EJECTED ★" : "★ MILO RESCUED — 99 FLOORS OPEN ★", cx, 26);
  } else {
    // Classic high-energy VHS Warp Tunnel
    for (let r = 5; r >= 1; r--) {
      const rr = r * 24 + ((time * 36) % 24);
      ctx.strokeStyle = r % 2 === 0 ? "rgba(92,238,255,0.42)" : "rgba(255,214,88,0.34)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rr * 1.4, rr * 0.56, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "#ffe866";
    ctx.font = "bold 11px monospace";
    ctx.textAlign = "center";
    ctx.fillText("▶ TUNING NEXT CHANNEL ◀", cx, cy + 4);
  }

  // CRT scanlines + bezel edge
  ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
  for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
  ctx.strokeStyle = animId === "milo_tragedy" ? "rgba(255, 58, 102, 0.78)" : "rgba(116, 240, 255, 0.55)";
  ctx.lineWidth = 2;
  ctx.strokeRect(2, 2, W - 4, H - 4);
}
