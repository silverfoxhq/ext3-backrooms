// EXT3 // BACKROOMS 99 — FLOORS 00–10 ARCHITECTURAL SHADING, LIGHTING & LIVED-IN NOVELTY PROPS!
// Gives every single one of the first 11 floors (LV00–LV10) unmistakable atmosphere, grounded 2.5D
// wall ambient occlusion, directional light pools, and recognizable zero-clutter lived-in storytelling props!

import { ROOM_COLS, ROOM_ROWS, TILE, TILE_SIZE } from "./dungeon.js";
import { getRealImage } from "./realMedia.js";

function roomHash(room, salt = 0) {
  let h = ((room.gx * 73856093) ^ (room.gy * 19349663) ^ (salt * 83492791)) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function isOpenFloor(room, c, r) {
  if (!room.grid || r < 1 || r >= ROOM_ROWS - 1 || c < 1 || c >= ROOM_COLS - 1) return false;
  const t = room.grid[r][c];
  return t === TILE.FLOOR;
}

// 1) UNIVERSAL 2.5D ARCHITECTURAL WALL AMBIENT OCCLUSION + DIRECTIONAL FLOOR LIGHTING!
export function drawArchitecturalShading(ctx, room, cfg, time, ROOM_OX, ROOM_OY, ROOM_W, ROOM_H) {
  if (room.specialRoom) return;
  const fl = cfg ? cfg.num : 0;
  ctx.save();

  // Grounded 2.5D perimeter Wall Ambient Occlusion (gives every room immediate moody Option #1 contrast!)
  const topAO = ctx.createLinearGradient(0, ROOM_OY, 0, ROOM_OY + 28);
  topAO.addColorStop(0, "rgba(3, 4, 12, 0.62)");
  topAO.addColorStop(1, "rgba(3, 4, 12, 0)");
  ctx.fillStyle = topAO;
  ctx.fillRect(ROOM_OX, ROOM_OY, ROOM_W, 28);

  const botAO = ctx.createLinearGradient(0, ROOM_OY + ROOM_H - 22, 0, ROOM_OY + ROOM_H);
  botAO.addColorStop(0, "rgba(3, 4, 12, 0)");
  botAO.addColorStop(1, "rgba(3, 4, 12, 0.52)");
  ctx.fillStyle = botAO;
  ctx.fillRect(ROOM_OX, ROOM_OY + ROOM_H - 22, ROOM_W, 22);

  const leftAO = ctx.createLinearGradient(ROOM_OX, 0, ROOM_OX + 22, 0);
  leftAO.addColorStop(0, "rgba(3, 4, 12, 0.48)");
  leftAO.addColorStop(1, "rgba(3, 4, 12, 0)");
  ctx.fillStyle = leftAO;
  ctx.fillRect(ROOM_OX, ROOM_OY, 22, ROOM_H);

  const rightAO = ctx.createLinearGradient(ROOM_OX + ROOM_W - 22, 0, ROOM_OX + ROOM_W, 0);
  rightAO.addColorStop(0, "rgba(3, 4, 12, 0)");
  rightAO.addColorStop(1, "rgba(3, 4, 12, 0.48)");
  ctx.fillStyle = rightAO;
  ctx.fillRect(ROOM_OX + ROOM_W - 22, ROOM_OY, 22, ROOM_H);

  // Subtle Dreamcore Iridescent Ceiling Light Reflections (pink/mint/cyan shimmer from reference video!)
  if (fl === 3 || fl === 6 || fl === 8 || (fl === 0 && (room.gx + room.gy) % 2 === 0)) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const drift = Math.sin(time * 0.9 + room.gx) * 8;
    const irid = ctx.createLinearGradient(ROOM_OX + 36 + drift, ROOM_OY + 16, ROOM_OX + ROOM_W - 36 + drift, ROOM_OY + 76);
    irid.addColorStop(0, "rgba(255, 132, 206, 0.08)");
    irid.addColorStop(0.38, "rgba(116, 255, 224, 0.09)");
    irid.addColorStop(0.72, "rgba(92, 198, 255, 0.09)");
    irid.addColorStop(1, "rgba(255, 168, 86, 0.06)");
    ctx.fillStyle = irid;
    ctx.fillRect(ROOM_OX + 24, ROOM_OY + 12, ROOM_W - 48, 52);
    ctx.restore();
  }

  // Per-floor signature volumetric lighting & surface reflections (LV00–LV10+)!
  if (fl === 0) {
    // LV00 THE LOBBY: Slanted volumetric overhead fluorescent ceiling pools + warm diagonal shafts!
    const flk = Math.sin(time * 24 + room.gx * 5) > 0.92 ? 0.42 : 1.0;
    for (const [lx, ly] of [
      [ROOM_OX + 80, ROOM_OY + 54],
      [ROOM_OX + ROOM_W - 80, ROOM_OY + 54],
      [ROOM_OX + 80, ROOM_OY + ROOM_H - 54],
      [ROOM_OX + ROOM_W - 80, ROOM_OY + ROOM_H - 54],
    ]) {
      const lg = ctx.createRadialGradient(lx, ly, 4, lx, ly, 58);
      lg.addColorStop(0, `rgba(255, 248, 186, ${0.22 * flk})`);
      lg.addColorStop(0.6, `rgba(255, 234, 138, ${0.09 * flk})`);
      lg.addColorStop(1, "rgba(255, 234, 138, 0)");
      ctx.fillStyle = lg;
      ctx.fillRect(lx - 58, ly - 58, 116, 116);
    }
    // Diagonal volumetric dust beam slanting across the damp yellow carpet
    const beamG = ctx.createLinearGradient(ROOM_OX + 40, ROOM_OY, ROOM_OX + 170, ROOM_OY + ROOM_H);
    beamG.addColorStop(0, `rgba(255, 250, 196, ${0.14 * flk})`);
    beamG.addColorStop(1, "rgba(255, 250, 196, 0)");
    ctx.fillStyle = beamG;
    ctx.beginPath();
    ctx.moveTo(ROOM_OX + 58, ROOM_OY);
    ctx.lineTo(ROOM_OX + 132, ROOM_OY);
    ctx.lineTo(ROOM_OX + 206, ROOM_OY + ROOM_H);
    ctx.lineTo(ROOM_OX + 114, ROOM_OY + ROOM_H);
    ctx.closePath();
    ctx.fill();
  } else if (fl === 1) {
    // LV01 HABITABLE ZONE: Cold industrial skylight bars + concrete moisture sheen!
    for (const sx of [ROOM_OX + 76, ROOM_OX + ROOM_W - 76]) {
      const sg = ctx.createRadialGradient(sx, ROOM_OY + 64, 6, sx, ROOM_OY + 64, 72);
      sg.addColorStop(0, "rgba(206, 232, 255, 0.16)");
      sg.addColorStop(1, "rgba(206, 232, 255, 0)");
      ctx.fillStyle = sg;
      ctx.fillRect(sx - 72, ROOM_OY, 144, 140);
    }
  } else if (fl === 2) {
    // LV02 PIPE DREAMS: Pulsing boiler-room ember furnace glow + hot pipe specular glint!
    const pulse = 0.78 + 0.22 * Math.sin(time * 2.8 + room.gx);
    const fg = ctx.createRadialGradient(ROOM_OX + ROOM_W / 2, ROOM_OY + ROOM_H - 18, 8, ROOM_OX + ROOM_W / 2, ROOM_OY + ROOM_H - 18, 142);
    fg.addColorStop(0, `rgba(255, 128, 42, ${0.26 * pulse})`);
    fg.addColorStop(0.55, `rgba(255, 86, 24, ${0.09 * pulse})`);
    fg.addColorStop(1, "rgba(255, 86, 24, 0)");
    ctx.fillStyle = fg;
    ctx.fillRect(ROOM_OX, ROOM_OY + ROOM_H - 150, ROOM_W, 150);
  } else if (fl === 3) {
    // LV03 ELECTRICAL STATION: High-voltage cyan arc sheen + floor conduit reflections!
    const arc = 0.72 + 0.28 * Math.sin(time * 9.5 + room.gy * 3);
    const eg = ctx.createRadialGradient(ROOM_OX + ROOM_W / 2, ROOM_OY + ROOM_H / 2, 12, ROOM_OX + ROOM_W / 2, ROOM_OY + ROOM_H / 2, 152);
    eg.addColorStop(0, `rgba(82, 232, 255, ${0.18 * arc})`);
    eg.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = eg;
    ctx.fillRect(ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);
  } else if (fl === 4) {
    // LV04 ABANDONED OFFICE: Cool overcast rain-window slants across cubicle carpet!
    const og = ctx.createLinearGradient(ROOM_OX, ROOM_OY, ROOM_OX + ROOM_W, ROOM_OY + ROOM_H);
    og.addColorStop(0, "rgba(186, 226, 255, 0.16)");
    og.addColorStop(0.5, "rgba(186, 226, 255, 0.03)");
    og.addColorStop(1, "rgba(16, 24, 38, 0.16)");
    ctx.fillStyle = og;
    ctx.fillRect(ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);
  } else if (fl === 5) {
    // LV05 TERROR HOTEL: Rich golden chandelier centerpiece pool + dramatic mahogany corner shadows!
    const flk = 0.85 + 0.15 * Math.sin(time * 6.5 + room.gx);
    const hg = ctx.createRadialGradient(ROOM_OX + ROOM_W / 2, ROOM_OY + ROOM_H / 2, 10, ROOM_OX + ROOM_W / 2, ROOM_OY + ROOM_H / 2, 138);
    hg.addColorStop(0, `rgba(255, 206, 102, ${0.24 * flk})`);
    hg.addColorStop(0.65, `rgba(196, 112, 42, ${0.08 * flk})`);
    hg.addColorStop(1, "rgba(24, 8, 12, 0.22)");
    ctx.fillStyle = hg;
    ctx.fillRect(ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);
  } else if (fl === 7) {
    // LV07 THALASSOPHOBIA: Shimmering moonlit aquatic caustic bands!
    for (let i = 0; i < 5; i++) {
      const y = ROOM_OY + 22 + i * 42 + Math.sin(time * 1.4 + i) * 6;
      const cg = ctx.createLinearGradient(ROOM_OX, y, ROOM_OX + ROOM_W, y);
      cg.addColorStop(0, "rgba(116, 244, 255, 0)");
      cg.addColorStop(0.5, "rgba(116, 244, 255, 0.14)");
      cg.addColorStop(1, "rgba(116, 244, 255, 0)");
      ctx.fillStyle = cg;
      ctx.fillRect(ROOM_OX + 8, Math.round(y), ROOM_W - 16, 7);
    }
  } else if (fl === 10) {
    // LV10 BUMPER CROP: Warm golden sunset diagonal god-rays across the wheat field!
    ctx.fillStyle = "rgba(255, 226, 118, 0.15)";
    for (let r = 0; r < 3; r++) {
      const rx = ROOM_OX + 28 + r * 98 + Math.sin(time * 0.4 + r) * 5;
      ctx.beginPath();
      ctx.moveTo(rx, ROOM_OY);
      ctx.lineTo(rx + 46, ROOM_OY);
      ctx.lineTo(rx - 18, ROOM_OY + ROOM_H);
      ctx.lineTo(rx - 62, ROOM_OY + ROOM_H);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    // LV11+ Universal dramatic center highlight & subtle depth vignette!
    const vg = ctx.createRadialGradient(ROOM_OX + ROOM_W / 2, ROOM_OY + ROOM_H / 2, 16, ROOM_OX + ROOM_W / 2, ROOM_OY + ROOM_H / 2, 165);
    vg.addColorStop(0, "rgba(255, 248, 220, 0.10)");
    vg.addColorStop(1, "rgba(6, 5, 14, 0.22)");
    ctx.fillStyle = vg;
    ctx.fillRect(ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);
  }

  ctx.restore();
}

// 2) FLOORS 00–10 HAND-CRAFTED LIVED-IN NOVELTY PROPS (Zero-Clutter Perimeter Storytelling!)
export function drawFloorNoveltyProps(ctx, room, cfg, time, ROOM_OX, ROOM_OY, ROOM_W, ROOM_H) {
  if (room.specialRoom || !cfg) return;
  const fl = cfg.num;
  const h = roomHash(room, fl + 17);
  ctx.save();

  // HYPER-REALISTIC MIXED-MEDIA INTRUSION: Occasional peeling Backrooms wallpaper & exposed-wire concrete tear!
  const realPatch = getRealImage("crumblingPatch");
  if (realPatch && (h % 2 === 0)) {
    const px = ROOM_OX + (h % 4 === 0 ? 46 : ROOM_W - 86);
    const py = ROOM_OY + (h % 3 === 0 ? 34 : ROOM_H - 64);
    ctx.save();
    ctx.globalAlpha = 0.86;
    ctx.imageSmoothingEnabled = true;
    // Soft grounded shadow under the torn real-world intrusion
    ctx.fillStyle = "rgba(4, 6, 12, 0.42)";
    ctx.beginPath();
    ctx.ellipse(px + 20, py + 21, 19, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(realPatch, px, py, 40, 40);
    ctx.restore();
  }

  // Option #1 Architectural Floor Cables snaking toward the Exit CRT TV (grounds the TV in the room!)
  if (room.exitPortal) {
    const tx = ROOM_OX + room.exitPortal.x;
    const ty = ROOM_OY + room.exitPortal.y + 8;
    ctx.save();
    ctx.strokeStyle = "#0a0d14";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(ROOM_OX + 18, ty + 24);
    ctx.quadraticCurveTo(tx - 58, ty + 28, tx - 14, ty);
    ctx.moveTo(ROOM_OX + ROOM_W - 18, ty + 18);
    ctx.quadraticCurveTo(tx + 54, ty + 26, tx + 14, ty);
    ctx.stroke();
    ctx.strokeStyle = "#2d3d52";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(ROOM_OX + 18, ty + 23);
    ctx.quadraticCurveTo(tx - 58, ty + 27, tx - 14, ty - 1);
    ctx.stroke();
    ctx.restore();
  }

  if (fl > 10) {
    ctx.restore();
    return;
  }

  if (fl === 0) {
    // LV00 THE LOBBY: Wet Floor A-Frame Cone + Damp Carpet Puddle & Drip Ring + Flickering EXIT Sign!
    const px = ROOM_OX + (h % 2 === 0 ? 52 : ROOM_W - 56);
    const py = ROOM_OY + ROOM_H - 36;
    // Damp puddle + ceiling drip concentric ripple
    ctx.fillStyle = "rgba(104, 96, 48, 0.42)";
    ctx.beginPath(); ctx.ellipse(px + 14, py + 4, 15, 7, 0, 0, Math.PI * 2); ctx.fill();
    const dripR = ((time * 18 + (h % 10)) % 14);
    ctx.strokeStyle = `rgba(232, 236, 186, ${Math.max(0, 0.55 - dripR / 26)})`;
    ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.ellipse(px + 14, py + 4, dripR, dripR * 0.48, 0, 0, Math.PI * 2); ctx.stroke();
    // Recognizable yellow "WET FLOOR" A-frame cone!
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.fillRect(px - 5, py + 4, 10, 3);
    ctx.fillStyle = "#ffe238";
    ctx.beginPath(); ctx.moveTo(px, py - 8); ctx.lineTo(px - 6, py + 5); ctx.lineTo(px + 6, py + 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#181410";
    ctx.fillRect(px - 1, py - 3, 2, 4);
    ctx.fillRect(px - 1, py + 2.2, 2, 1.4);

    // Wall-mounted glowing retro green EXIT ↗ sign cleanly on inner top wall clear of HUD!
    const ex = ROOM_OX + (h % 2 === 0 ? 106 : ROOM_W - 106);
    const ey = ROOM_OY + 8;
    const flk = Math.sin(time * 19 + h) > 0.9 ? 0.38 : 1.0;
    ctx.fillStyle = "#162018";
    ctx.fillRect(ex - 14, ey - 5, 28, 9);
    ctx.strokeStyle = `rgba(92, 255, 146, ${0.72 * flk})`;
    ctx.lineWidth = 0.9;
    ctx.strokeRect(ex - 13.5, ey - 4.5, 27, 8);
    ctx.fillStyle = `rgba(116, 255, 158, ${0.95 * flk})`;
    ctx.font = "bold 5.5px monospace";
    ctx.textAlign = "center";
    ctx.fillText("EXIT ↗", ex, ey + 1.5);
  } else if (fl === 1) {
    // LV01 HABITABLE ZONE: Stenciled Bay Markings + Orange Traffic Cone + Tripod Work Floodlight + Pallet!
    ctx.fillStyle = "rgba(232, 188, 58, 0.24)";
    ctx.font = "bold 8px monospace";
    ctx.textAlign = "center";
    ctx.fillText(`BAY-0${1 + (h % 9)}`, ROOM_OX + ROOM_W / 2, ROOM_OY + ROOM_H - 12);
    // Warm tripod work floodlight in bottom-right safe corner!
    const fx = ROOM_OX + ROOM_W - 28;
    const fy = ROOM_OY + ROOM_H - 28;
    const lg = ctx.createRadialGradient(fx - 12, fy - 12, 3, fx - 12, fy - 12, 44);
    lg.addColorStop(0, "rgba(255, 224, 128, 0.34)");
    lg.addColorStop(1, "rgba(255, 224, 128, 0)");
    ctx.fillStyle = lg;
    ctx.fillRect(fx - 56, fy - 56, 88, 88);
    ctx.strokeStyle = "#3a404a";
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(fx, fy - 10); ctx.lineTo(fx - 5, fy + 4); ctx.moveTo(fx, fy - 10); ctx.lineTo(fx + 5, fy + 4); ctx.stroke();
    ctx.fillStyle = "#ffe866";
    ctx.fillRect(fx - 5, fy - 14, 10, 5);
    // Orange traffic cone on opposite bottom corner
    const cx = ROOM_OX + 28;
    const cy = ROOM_OY + ROOM_H - 26;
    ctx.fillStyle = "#ff6824";
    ctx.fillRect(cx - 5, cy + 2, 10, 3);
    ctx.beginPath(); ctx.moveTo(cx, cy - 8); ctx.lineTo(cx - 4, cy + 2); ctx.lineTo(cx + 4, cy + 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(cx - 2.2, cy - 3, 4.4, 2);
  } else if (fl === 2) {
    // LV02 PIPE DREAMS: Wall Brass Pressure Gauge + Glowing Furnace Drainage Grates with Steam!
    const gx = ROOM_OX + ROOM_W / 2 + (h % 2 === 0 ? -52 : 52);
    const gy = ROOM_OY + ROOM_H - 30;
    // Slatted iron furnace grate glowing warm ember orange underneath!
    ctx.fillStyle = "#1c120e";
    ctx.fillRect(gx - 15, gy - 8, 30, 14);
    const glow = 0.65 + 0.35 * Math.sin(time * 3.6 + h);
    ctx.fillStyle = `rgba(255, 118, 34, ${0.42 * glow})`;
    for (let sx = -12; sx <= 10; sx += 5) {
      ctx.fillRect(gx + sx, gy - 6, 3, 10);
    }
    // Rising wispy steam puff
    const stY = gy - 8 - ((time * 14 + (h % 12)) % 18);
    ctx.fillStyle = `rgba(255, 238, 220, ${0.26 * (1 - ((gy - 8 - stY) / 18))})`;
    ctx.beginPath(); ctx.arc(gx + Math.sin(time * 3) * 3, stY, 4.5, 0, Math.PI * 2); ctx.fill();

    // Wall-mounted round Brass Pressure Gauge with trembling red needle!
    const bx = ROOM_OX + 82;
    const by = ROOM_OY - 11;
    ctx.fillStyle = "#d49438";
    ctx.beginPath(); ctx.arc(bx, by, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff4dc";
    ctx.beginPath(); ctx.arc(bx, by, 4.2, 0, Math.PI * 2); ctx.fill();
    const ang = -1.2 + Math.sin(time * 8.5 + h) * 0.45;
    ctx.strokeStyle = "#e02828";
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(ang) * 3.6, by + Math.sin(ang) * 3.6); ctx.stroke();
  } else if (fl === 3) {
    // LV03 ELECTRICAL STATION: Snaking High-Voltage Floor Cables + Blinking Substation Server Rack!
    ctx.strokeStyle = "#181d28";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ROOM_OX + 18, ROOM_OY + 22);
    ctx.quadraticCurveTo(ROOM_OX + 52, ROOM_OY + 38, ROOM_OX + 28, ROOM_OY + 72);
    ctx.stroke();
    ctx.strokeStyle = "#ffe248";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Blinking Blue Server / Breaker Cabinet tucked against upper-right wall!
    const sx = ROOM_OX + ROOM_W - 44;
    const sy = ROOM_OY + 12;
    ctx.fillStyle = "#1a283c";
    ctx.fillRect(sx - 10, sy - 10, 20, 18);
    ctx.strokeStyle = "#48d8ff";
    ctx.lineWidth = 0.9;
    ctx.strokeRect(sx - 9.5, sy - 9.5, 19, 17);
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        const on = ((Math.floor(time * 5 + row * 3 + col * 7 + h)) % 4) !== 0;
        ctx.fillStyle = on ? (col === 3 ? "#ff4e68" : col % 2 === 0 ? "#52ff9a" : "#5ceeff") : "#0c1420";
        ctx.fillRect(sx - 7 + col * 4, sy - 6 + row * 4, 2.2, 2);
      }
    }
  } else if (fl === 4) {
    // LV04 ABANDONED OFFICE: Potted Ficus Plant + Bubbling Blue Water Cooler + Glowing 1994 Green CRT!
    // Potted office ficus plant in bottom-left corner
    const px = ROOM_OX + 24;
    const py = ROOM_OY + ROOM_H - 22;
    ctx.fillStyle = "#8a4a2a";
    ctx.fillRect(px - 5, py - 2, 10, 8);
    ctx.fillStyle = "#2c7a48";
    ctx.beginPath(); ctx.arc(px, py - 7, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#48b068";
    ctx.beginPath(); ctx.arc(px - 3, py - 9, 4, 0, Math.PI * 2); ctx.arc(px + 3, py - 6, 3.5, 0, Math.PI * 2); ctx.fill();

    // Bubbling 5-gallon Blue Water Cooler on opposite corner!
    const wx = ROOM_OX + ROOM_W - 26;
    const wy = ROOM_OY + ROOM_H - 24;
    ctx.fillStyle = "#dce6ec";
    ctx.fillRect(wx - 5, wy - 4, 10, 12);
    ctx.fillStyle = "#52d8ff";
    ctx.fillRect(wx - 4, wy - 12, 8, 8);
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    const bubY = wy - 5 - ((time * 9 + h) % 6);
    ctx.fillRect(wx - 1, Math.round(bubY), 2, 2);
  } else if (fl === 5) {
    // LV05 TERROR HOTEL: Ornate Crimson-and-Gold Woven Hallway Runner Rug + Flickering Victorian Wall Sconces!
    ctx.fillStyle = "rgba(138, 18, 42, 0.52)";
    ctx.fillRect(ROOM_OX + ROOM_W / 2 - 22, ROOM_OY + 12, 44, ROOM_H - 24);
    ctx.strokeStyle = "rgba(255, 212, 92, 0.48)";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(ROOM_OX + ROOM_W / 2 - 19, ROOM_OY + 15, 38, ROOM_H - 30);
    // Warm flickering Victorian Wall Sconces on top wall!
    for (const sx of [ROOM_OX + 62, ROOM_OX + ROOM_W - 62]) {
      const sy = ROOM_OY - 10;
      const flk = 0.78 + 0.22 * Math.sin(time * 9 + sx);
      const sg = ctx.createRadialGradient(sx, sy + 6, 2, sx, sy + 6, 28);
      sg.addColorStop(0, `rgba(255, 214, 102, ${0.38 * flk})`);
      sg.addColorStop(1, "rgba(255, 180, 60, 0)");
      ctx.fillStyle = sg;
      ctx.fillRect(sx - 28, sy - 22, 56, 56);
      ctx.fillStyle = "#d8a442";
      ctx.fillRect(sx - 2, sy - 2, 4, 5);
      ctx.fillStyle = "#fff4a8";
      ctx.beginPath(); ctx.arc(sx, sy - 4, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (fl === 6) {
    // LV06 LIGHTS OUT: Faint Glow-in-the-Dark Floor Arrows + Cracked Lime Glowstick on Floor!
    const gx = ROOM_OX + 52 + (h % 3) * 80;
    const gy = ROOM_OY + ROOM_H - 34;
    const pulse = 0.65 + 0.35 * Math.sin(time * 4.5 + h);
    const gg = ctx.createRadialGradient(gx, gy, 2, gx, gy, 24);
    gg.addColorStop(0, `rgba(114, 255, 148, ${0.42 * pulse})`);
    gg.addColorStop(1, "rgba(114, 255, 148, 0)");
    ctx.fillStyle = gg;
    ctx.fillRect(gx - 24, gy - 24, 48, 48);
    ctx.fillStyle = "#88ff9e";
    ctx.fillRect(gx - 5, gy - 1.5, 10, 3);
    // Subtle phosphorescent directional arrow on floor!
    ctx.fillStyle = `rgba(114, 255, 168, ${0.22 * pulse})`;
    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    ctx.fillText("→", ROOM_OX + ROOM_W / 2, ROOM_OY + ROOM_H / 2 + 28);
  } else if (fl === 7) {
    // LV07 THALASSOPHOBIA: Bobbing Orange-and-White Life Preserver Ring + Sunken Glowing Porthole!
    const lx = ROOM_OX + 46 + (h % 3) * 86;
    const ly = ROOM_OY + 46 + Math.sin(time * 2.2 + h) * 3;
    ctx.strokeStyle = "#ff5a2e";
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(lx, ly, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3.5;
    ctx.setLineDash([4, 6]);
    ctx.beginPath(); ctx.arc(lx, ly, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    // Coiled nautical rope on pier corner
    const rx = ROOM_OX + ROOM_W - 30;
    const ry = ROOM_OY + ROOM_H - 26;
    ctx.strokeStyle = "#d4b274";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(rx, ry, 5, 0, Math.PI * 2); ctx.arc(rx, ry, 2.5, 0, Math.PI * 2); ctx.stroke();
  } else if (fl === 8) {
    // LV08 CAVE SYSTEMS: Bioluminescent Cyan-Emerald Mushroom Cluster + Explorer Campfire Ring + Quartz Crystal!
    const mx = ROOM_OX + 30;
    const my = ROOM_OY + ROOM_H - 28;
    const mg = ctx.createRadialGradient(mx, my - 4, 2, mx, my - 4, 28);
    mg.addColorStop(0, "rgba(88, 255, 186, 0.36)");
    mg.addColorStop(1, "rgba(88, 255, 186, 0)");
    ctx.fillStyle = mg;
    ctx.fillRect(mx - 28, my - 32, 56, 56);
    for (const [ox, oy, r] of [[-5, 2, 4], [2, -2, 5], [7, 3, 3.2]]) {
      ctx.fillStyle = "#c8f2dc";
      ctx.fillRect(mx + ox - 1, my + oy, 2, 5);
      ctx.fillStyle = "#4cffb2";
      ctx.beginPath(); ctx.arc(mx + ox, my + oy, r, Math.PI, 0); ctx.fill();
    }
    // Warm crackling abandoned explorer campfire on opposite corner!
    const cx = ROOM_OX + ROOM_W - 34;
    const cy = ROOM_OY + ROOM_H - 26;
    const flk = 0.78 + 0.22 * Math.sin(time * 12 + h);
    const cg = ctx.createRadialGradient(cx, cy - 2, 2, cx, cy - 2, 34);
    cg.addColorStop(0, `rgba(255, 152, 56, ${0.42 * flk})`);
    cg.addColorStop(1, "rgba(255, 120, 30, 0)");
    ctx.fillStyle = cg;
    ctx.fillRect(cx - 34, cy - 36, 68, 68);
    ctx.fillStyle = "#5c646c";
    for (let a = 0; a < 6; a++) {
      ctx.fillRect(cx + Math.cos(a * 1.05) * 6 - 1.5, cy + Math.sin(a * 1.05) * 4 - 1, 3, 2.5);
    }
    ctx.fillStyle = "#ff7828";
    ctx.beginPath(); ctx.moveTo(cx, cy - 8 * flk); ctx.lineTo(cx - 4, cy); ctx.lineTo(cx + 4, cy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffe858";
    ctx.beginPath(); ctx.moveTo(cx, cy - 5 * flk); ctx.lineTo(cx - 2, cy); ctx.lineTo(cx + 2, cy); ctx.closePath(); ctx.fill();
  } else if (fl === 9) {
    // LV09 DARKENED SUBURBS: Midnight Glowing Streetlamp + Orbiting Moths + Tilted #1994 Mailbox + Chalk Hopscotch!
    const lx = ROOM_OX + ROOM_W - 32;
    const ly = ROOM_OY + 36;
    const lg = ctx.createRadialGradient(lx, ly + 8, 4, lx, ly + 8, 52);
    lg.addColorStop(0, "rgba(255, 214, 118, 0.36)");
    lg.addColorStop(1, "rgba(255, 190, 80, 0)");
    ctx.fillStyle = lg;
    ctx.fillRect(lx - 52, ly - 44, 104, 104);
    ctx.fillStyle = "#2c3442";
    ctx.fillRect(lx - 1.5, ly - 16, 3, 24);
    ctx.fillStyle = "#fff2a8";
    ctx.beginPath(); ctx.arc(lx, ly - 16, 4.5, 0, Math.PI * 2); ctx.fill();
    // Tiny fluttering moths orbiting the streetlamp!
    for (let m = 0; m < 3; m++) {
      const ma = time * (3.2 + m) + m * 2.1;
      ctx.fillStyle = "#fff6dc";
      ctx.fillRect(lx + Math.cos(ma) * (8 + m * 3), ly - 14 + Math.sin(ma * 1.5) * 5, 1.8, 1.4);
    }
    // Chalk hopscotch squares on the wet midnight asphalt!
    const hx = ROOM_OX + 44;
    const hy = ROOM_OY + ROOM_H - 34;
    ctx.strokeStyle = "rgba(232, 242, 255, 0.28)";
    ctx.lineWidth = 0.9;
    for (let sq = 0; sq < 4; sq++) {
      ctx.strokeRect(hx + sq * 10, hy, 9, 9);
    }
  } else if (fl === 10) {
    // LV10 BUMPER CROP: Swaying Flannel Scarecrow + Stacked Golden Hay Bales (clear of corner palms!)
    const sx = ROOM_OX + 66;
    const sy = ROOM_OY + ROOM_H - 36;
    const sway = Math.sin(time * 2.1 + h) * 1.8;
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.beginPath(); ctx.ellipse(sx, sy + 6, 9, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    // Wooden post & arms
    ctx.fillStyle = "#6e4624";
    ctx.fillRect(sx - 1.5, sy - 16, 3, 22);
    ctx.fillRect(sx - 10 + sway * 0.5, sy - 11, 20, 2.5);
    // Red flannel shirt & straw hat!
    ctx.fillStyle = "#c83838";
    ctx.fillRect(sx - 5 + sway * 0.4, sy - 12, 10, 10);
    ctx.fillStyle = "#e8c474";
    ctx.beginPath(); ctx.arc(sx + sway * 0.7, sy - 16, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#d4a038";
    ctx.fillRect(sx - 7 + sway * 0.8, sy - 19, 14, 2.5);
    ctx.fillRect(sx - 4 + sway * 0.8, sy - 23, 8, 4.5);

    // Golden Hay Bale on opposite open side
    const bx = ROOM_OX + ROOM_W - 66;
    const by = ROOM_OY + ROOM_H - 34;
    ctx.fillStyle = "#d8a836";
    ctx.fillRect(bx - 10, by - 5, 20, 11);
    ctx.strokeStyle = "#8a5c18";
    ctx.lineWidth = 1;
    ctx.strokeRect(bx - 9.5, by - 4.5, 19, 10);
    ctx.fillStyle = "#ffe268";
    ctx.fillRect(bx - 8, by - 3, 16, 2);
  }

  ctx.restore();
}
