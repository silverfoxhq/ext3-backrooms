// BACKROOMED — Graphic-Novel Illustrated Opening Prologue (Hades × 1994 VHS Key-Art)
// Renders 4 cohesive illustrated cutscene panels with live Ken Burns motion, animated dust/static,
// prismatic VHS glitch flashes, and bold angular ink-panel framing.

export const INTRO_SEEN_KEY = "backroomed_intro_seen_v5";

export const INTRO_SLIDES = [
  {
    id: "bedroom_1994",
    img: "./assets/intro/slide1.jpg",
    tag: "CHAPTER I // NOV 14, 1994 — 11:58 PM",
    text: "Rain on the screen door. Warm dust on the picture tube. Your best friend MILO (green flannel, yellow Walkman) twisted the dial past Channel 99—and the snow whispered his name back.",
    pan: { sx: -14, sy: -6, ex: 14, ey: 4, z0: 1.03, z1: 1.11 },
  },
  {
    id: "vortex_pull",
    img: "./assets/intro/slide2.jpg?v=ruffles2",
    tag: "CHAPTER II // DEAD AIR HAS TEETH",
    text: "The glass bowed inward and bit. Ribbons of magnetic tape whipped out of the cabinet—yanking MILO and his curly chocolate-and-white poodle RUFFLES straight into the yellow hum.",
    pan: { sx: 10, sy: -8, ex: -12, ey: 8, z0: 1.04, z1: 1.13 },
  },
  {
    id: "into_the_light",
    img: "./assets/intro/slide3.jpg?v=ruffles2",
    tag: "CHAPTER III // YOU DOVE IN AFTER THEM",
    text: "YOU didn't call the cops. Who'd believe a hungry TV? You pulled on your yellow rain parka & goggles, taped a hand-crank flashlight to your wrist, and jumped in after Milo and Ruffles.",
    pan: { sx: -16, sy: 4, ex: 14, ey: -4, z0: 1.03, z1: 1.11 },
  },
  {
    id: "title_slam",
    img: "./assets/intro/slide4.jpg?v=ruffles2",
    tag: "CH-EXT3 // 99 FLOORS OF RERUNS",
    text: "Find Ruffles. Rescue your best friend Milo. Plug 3 stolen VHS Reels into every Exit TV until Channel EXT3 bleeds out.\n\nWELCOME TO BACKROOMED.",
    pan: { sx: 0, sy: 8, ex: 0, ey: -8, z0: 1.02, z1: 1.10 },
  },
];

// Preload all 4 illustrated graphic-novel panels asynchronously
const slideImgs = INTRO_SLIDES.map((s) => {
  const im = new Image();
  im.decoding = "async";
  im.src = s.img;
  return im;
});

export function drawIntroScene(canvas, slideIdx, time = 0) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = true;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const idx = Math.max(0, Math.min(INTRO_SLIDES.length - 1, slideIdx));
  const slide = INTRO_SLIDES[idx];
  const im = slideImgs[idx];

  // Deep obsidian comic-ink base
  ctx.fillStyle = "#08070e";
  ctx.fillRect(0, 0, W, H);

  if (im && im.complete && im.naturalWidth > 0) {
    // Smooth cinematic Ken Burns slow camera pan & zoom!
    const t = 0.5 - 0.5 * Math.cos(Math.min(1, (time % 14) / 14) * Math.PI);
    const p = slide.pan;
    const zoom = p.z0 + (p.z1 - p.z0) * t;
    const ox = p.sx + (p.ex - p.sx) * t;
    const oy = p.sy + (p.ey - p.sy) * t;

    const scale = Math.max(W / im.naturalWidth, H / im.naturalHeight) * zoom;
    const dw = im.naturalWidth * scale;
    const dh = im.naturalHeight * scale;
    const dx = (W - dw) * 0.5 + ox;
    const dy = (H - dh) * 0.5 + oy;

    ctx.save();
    ctx.drawImage(im, dx, dy, dw, dh);

    // Subtle live ambient motion layered OVER the graphic-novel illustration!
    if (idx === 0 || idx === 3) {
      // Shimmering gray-white TV static glints + electric dust motes
      for (let i = 0; i < 24; i++) {
        const px = ((i * 97 + time * 18) % W);
        const py = ((i * 53 + Math.sin(time * 1.4 + i) * 18) % H);
        const a = 0.18 + 0.25 * Math.sin(time * 3.5 + i);
        ctx.fillStyle = i % 3 === 0 ? `rgba(116, 244, 255, ${a.toFixed(2)})` : `rgba(255, 232, 178, ${a.toFixed(2)})`;
        ctx.fillRect(px, py, 2.2, 2.2);
      }
    } else if (idx === 1) {
      // Prismatic VHS glitch-ribbon shimmer pulse
      const pulse = Math.sin(time * 7) > 0.78 ? 0.26 : 0.06;
      const g = ctx.createLinearGradient(0, H * 0.35, W, H * 0.65);
      g.addColorStop(0, `rgba(68, 238, 255, ${pulse})`);
      g.addColorStop(0.5, `rgba(255, 68, 128, ${pulse * 0.8})`);
      g.addColorStop(1, `rgba(255, 198, 56, ${pulse})`);
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
    } else if (idx === 2) {
      // Floating golden dust motes drifting across the flashlight beam
      for (let i = 0; i < 28; i++) {
        const px = W * 0.32 + ((i * 47 + time * 16) % (W * 0.52));
        const py = H * 0.22 + ((i * 31 + Math.sin(time * 2 + i) * 14) % (H * 0.55));
        ctx.fillStyle = `rgba(255, 232, 148, ${(0.25 + 0.35 * Math.sin(time * 4 + i)).toFixed(2)})`;
        ctx.fillRect(px, py, 2.5, 2.5);
      }
    }
    ctx.restore();
  }

  // Dramatic chiaroscuro bottom shadow gradient for crisp legibility
  const vig = ctx.createRadialGradient(W * 0.5, H * 0.46, H * 0.28, W * 0.5, H * 0.5, W * 0.68);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(0.76, "rgba(6,4,14,0.28)");
  vig.addColorStop(1, "rgba(4,2,10,0.82)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // Subtle authentic CRT scanlines + slow rolling sync bar
  ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
  for (let y = 0; y < H; y += 3) {
    ctx.fillRect(0, y, W, 1);
  }
  const barY = ((time * 48) % (H + 40)) - 20;
  ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
  ctx.fillRect(0, barY, W, 12);

  // Iconic bold slanted BACKROOMED comic-ink title emblem on final key-art panel!
  if (idx === 3) {
    ctx.save();
    ctx.translate(W * 0.5, H * 0.22);
    ctx.rotate(-0.025);
    ctx.font = "700 44px 'Silkscreen', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // Bold crimson & cyan chromatic comic-ink drop shadows
    ctx.fillStyle = "#ff3248";
    ctx.fillText("BACKROOMED", 4, 4);
    ctx.fillStyle = "#3ceeff";
    ctx.fillText("BACKROOMED", -3, -2);
    ctx.fillStyle = "#08070f";
    ctx.fillText("BACKROOMED", 2, 2);
    ctx.fillStyle = "#f7ead0";
    ctx.fillText("BACKROOMED", 0, 0);
    ctx.restore();
  }

  // Sharp angular graphic-novel ink corner slashes (Hades × Darkest Dungeon border!)
  ctx.strokeStyle = "rgba(244, 214, 138, 0.72)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(10, 34); ctx.lineTo(10, 10); ctx.lineTo(42, 10);
  ctx.moveTo(W - 42, 10); ctx.lineTo(W - 10, 10); ctx.lineTo(W - 10, 34);
  ctx.moveTo(10, H - 34); ctx.lineTo(10, H - 10); ctx.lineTo(42, H - 10);
  ctx.moveTo(W - 42, H - 10); ctx.lineTo(W - 10, H - 10); ctx.lineTo(W - 10, H - 34);
  ctx.stroke();
}
