// 2.5D Oblique Liminal Room Renderer (Levels 00..99)
// Renders each level's cohesive theme palette, cracked collapsing floor & open
// pitfalls, shifting living furniture, almond water & batteries, small monsters,
// the towering Apex Stalker, dynamic Darkness + Crank Flashlight cone, and CRT OSD.

import { ROOM_COLS, ROOM_ROWS, TILE, TILE_SIZE } from "./dungeon.js";
import { THEME_FAMILIES } from "./levels.js";
import { getComboRank, VHS_MODS } from "./overdrive.js";
import { getEquippedAura, getEquippedSkin } from "./phase2.js";
import { drawArchitecturalShading, drawFloorNoveltyProps } from "./floorCharacter.js";
import { drawVcrRoomFX } from "./vcrDeck.js";
import { drawRoomAtmosphereOverlay, drawRoomFootprints } from "./atmosphere.js";
import { drawAddictionRoomProps } from "./addictionEngine.js";
import { getSkillMods } from "./skillTree.js";
import { getRealImage, getWaterPattern } from "./realMedia.js";
import { drawCustomFloorPattern, drawCustomLevelOverlay, drawCustomLevelUnderlay } from "./customLevels.js";

export const BASE_W = 384;
export const BASE_H = 288;
export const ROOM_OX = 36;
export const ROOM_OY = 40;
export const ROOM_W = ROOM_COLS * TILE_SIZE; // 312
export const ROOM_H = ROOM_ROWS * TILE_SIZE; // 216

// Offscreen 2x HD canvas for smooth subtractive darkness + crank flashlight beam mask
const DARK_HD = 2;
const darkCanvas = document.createElement("canvas");
darkCanvas.width = BASE_W * DARK_HD;
darkCanvas.height = BASE_H * DARK_HD;
const darkCtx = darkCanvas.getContext("2d");

// Crisp Octopath Traveler HD-2D 1:1 hard-pixel sprite blitter (ZERO blurry/Flash anti-aliasing!)
function spW(sp) { return sp.logicalW || sp.width; }
function spH(sp) { return sp.logicalH || sp.height; }
function drawSp(ctx, sp, x, y) {
  const prevSmooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sp, Math.round(x), Math.round(y), sp.logicalW || sp.width, sp.logicalH || sp.height);
  ctx.imageSmoothingEnabled = prevSmooth;
}

export function renderRoomLayer(ctx, room, time, sprites, state, offsetX = 0, offsetY = 0) {
  if (room.mode === "sidescroll") {
    renderSideScrollSiloLayer(ctx, room, time, sprites, state, offsetX, offsetY);
    return;
  }

  const pal = room.palette;
  const theme = room.theme;
  ctx.save();
  ctx.translate(Math.round(offsetX), Math.round(offsetY));

  ctx.fillStyle = pal.outerBg;
  ctx.fillRect(0, 0, BASE_W, BASE_H);

  // Playful Perspective Warp (3D Isometric Diorama Tilt when Prism Pad is active!)
  const iso = (state && state.perspective && state.drawPlayerInThisRoom) ? (state.perspective.isoBlend || 0) : 0;
  if (iso > 0.01) {
    const cx = BASE_W / 2;
    const cy = BASE_H / 2;
    ctx.translate(cx, cy);
    ctx.scale(1 - iso * 0.06, 1 - iso * 0.16);
    ctx.transform(1, iso * 0.13, -iso * 0.21, 1, 0, 0);
    ctx.translate(-cx, -cy);
  }

  const cfg = state && state.dungeon ? state.dungeon.levelConfig : null;
  const floorStyle = (cfg && cfg.floorStyle) || "carpet";
  const isElectricWater = Boolean(cfg && cfg.electricWater && !room.safeWater);

  // 1. Thick 2.5D Oblique Perimeter Walls + Rich Themed Wall Storytelling Props
  drawWalls(ctx, room, pal, theme, time, floorStyle);
  if (!room.specialRoom) drawWallProps(ctx, room, pal, theme, time);

  // 2. Floor Tiles (or Custom Bright Oaks Blvd / Anime Shrine / Navarre Beach Set-Piece Backdrops!)
  if (room.specialRoom === "bright_oaks") {
    drawBrightOaksFloor(ctx, room, time);
  } else if (room.specialRoom === "anime_shrine") {
    drawAnimeShrineFloor(ctx, room, time);
  } else if (room.specialRoom === "navarre_beach") {
    drawNavarreBeachFloor(ctx, room, time);
  } else {
    drawFloorAndHazards(ctx, room, pal, theme, time, floorStyle, isElectricWater);
    drawRoomDecor(ctx, room, pal, theme, time);
    drawCustomLevelUnderlay(ctx, room, state, time);
    drawArchitecturalShading(ctx, room, cfg, time, ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);
    drawFloorNoveltyProps(ctx, room, cfg, time, ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);
  }

  // 3. Recessed Glowing Doorways (with crisp Octopath doorway wayfinder beacons!)
  drawDoors(ctx, room, pal, theme, time, state);

  // 4. Water Ripples & Interactive Perspective Prism Pad (Isometric 3D / Mini / Giant!)
  if (room.prismPad) {
    drawPrismPad(ctx, room.prismPad, state, time);
  }

  for (const rp of room.ripples) {
    const alpha = Math.max(0, 1 - rp.age / rp.life);
    ctx.save();
    ctx.strokeStyle = theme === THEME_FAMILIES.MOONLIT ? "#7ef8ff" : "#e8ffff";
    ctx.globalAlpha = alpha * 0.65;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(ROOM_OX + rp.x, ROOM_OY + rp.y, rp.r, rp.r * 0.58, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  drawRoomFootprints(ctx, room, state);

  // 5. Y-Sorted Props, Shifting Furniture, Pickups, Monsters, Apex Stalker, Player
  const drawList = [];

  for (let r = 0; r < ROOM_ROWS; r++) {
    for (let c = 0; c < ROOM_COLS; c++) {
      const t = room.grid[r][c];
      const wx = ROOM_OX + c * TILE_SIZE;
      const wy = ROOM_OY + r * TILE_SIZE;
      if (t === TILE.PILLAR) {
        drawList.push({ y: wy + TILE_SIZE, fn: () => drawPillar(ctx, wx, wy, theme, pal) });
      } else if (t === TILE.PIPE) {
        drawList.push({ y: wy + TILE_SIZE, fn: () => drawPipe(ctx, wx, wy, theme) });
      } else if (t === TILE.GLITCH_WALL) {
        drawList.push({ y: wy + TILE_SIZE, fn: () => drawGlitchBlock(ctx, wx, wy, time) });
      } else if (t === TILE.PALM) {
        const sp = sprites.get("palm", time, 5.5);
        drawList.push({ y: wy + TILE_SIZE, fn: () => drawSp(ctx, sp, Math.round(wx - 6), Math.round(wy - 14)) });
      } else if (t === TILE.CORAL) {
        const sp = sprites.get("coral", time, 5.5);
        drawList.push({
          y: wy + TILE_SIZE,
          fn: () => {
            const g = ctx.createRadialGradient(wx + 12, wy + 12, 2, wx + 12, wy + 12, 22);
            g.addColorStop(0, "rgba(72, 232, 255, 0.34)");
            g.addColorStop(1, "rgba(72, 232, 255, 0)");
            ctx.fillStyle = g;
            ctx.fillRect(wx - 10, wy - 10, 44, 44);
            drawSp(ctx, sp, Math.round(wx - 3), Math.round(wy - 5));
          },
        });
      }
    }
  }

  // Shifting Living Furniture — with clear floor track & amber movement arrow!
  for (const f of room.furniture) {
    const sp = sprites.get(`furn_${f.style}`, time, f.moving ? 9 : 4.5);
    drawList.push({
      y: ROOM_OY + f.y + 8,
      fn: () => {
        const fx = ROOM_OX + f.x;
        const fy = ROOM_OY + f.y;
        const shake = f.moving ? Math.sin(time * 36) * 1.0 : 0;
        const isFast = f.bowling && Math.hypot(f.vx || 0, f.vy || 0) > 25;
        // Subtle blue/amber floor slide indicator (glows gold when bowling!)
        ctx.save();
        ctx.strokeStyle = isFast ? "#ffe848" : f.moving ? "rgba(255, 218, 92, 0.85)" : "rgba(130, 215, 255, 0.42)";
        ctx.lineWidth = isFast ? 1.8 : 1;
        ctx.strokeRect(Math.round(fx - 12.5), Math.round(fy - 4.5), 25, 11);
        if (isFast) {
          ctx.translate(Math.round(fx), Math.round(fy));
          ctx.rotate((time * (f.spin || 8)) % (Math.PI * 2));
          drawSp(ctx, sp, Math.round(-spW(sp) / 2), Math.round(-spH(sp) + 10));
        } else {
          drawSp(ctx, sp, Math.round(fx - spW(sp) / 2 + shake), Math.round(fy - spH(sp) + 10));
        }
        ctx.restore();
        // Tiny directional slide cue when moving or about to shift
        if (!isFast && (f.moving || f.shiftTimer < 0.45)) {
          ctx.font = "bold 7px monospace";
          ctx.textAlign = "center";
          ctx.fillStyle = "#ffe87a";
          const arrow = f.axis === "x" ? (f.dir > 0 ? "→" : "←") : (f.dir > 0 ? "↓" : "↑");
          ctx.fillText(arrow, Math.round(fx), Math.round(fy - spH(sp) + 9));
        }
      },
    });
  }

  if (room.terminal) {
    const t = room.terminal;
    const sp = sprites.get("terminal", time, 6);
    drawList.push({
      y: ROOM_OY + t.y + 8,
      fn: () => {
        const gx = ROOM_OX + t.x;
        const gy = ROOM_OY + t.y;
        const glow = ctx.createRadialGradient(gx, gy - 4, 2, gx, gy - 4, 30);
        glow.addColorStop(0, "rgba(68, 236, 255, 0.36)");
        glow.addColorStop(1, "rgba(68, 236, 255, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(gx - 30, gy - 34, 60, 60);
        drawSp(ctx, sp, Math.round(gx - spW(sp) / 2), Math.round(gy - spH(sp) + 8));
        if (state && Math.hypot(state.player.x - t.x, state.player.y - t.y) < 36) {
          ctx.fillStyle = "#ffdd78";
          ctx.font = "bold 8px monospace";
          ctx.textAlign = "center";
          ctx.fillText("[E] READ", Math.round(gx), Math.round(gy - 25 + Math.sin(time * 6) * 1.5));
        }
      },
    });
  }

  if (room.exitPortal) {
    const ep = room.exitPortal;
    drawList.push({
      y: ROOM_OY + ep.y + 8,
      fn: () => drawExitPortal(ctx, ROOM_OX + ep.x, ROOM_OY + ep.y, ep, sprites, state, time),
    });
    // MILESTONE BOSS SET-PIECE PYLONS / RELAY BREAKERS / VOID ANCHORS (LV10, LV20, LV70, LV99!)
    if (ep.bossWave && !ep.bossCleared && ep.bossWave.pylons && ep.bossWave.pylons.length) {
      const bw = ep.bossWave;
      const ex = ROOM_OX + ep.x;
      const ey = ROOM_OY + ep.y - 10;
      // Draw crackling tether beams + Boss Core Eye floating above Exit TV!
      drawList.push({
        y: ROOM_OY + ep.y + 12,
        fn: () => {
          ctx.save();
          for (const py of bw.pylons) {
            if (py.hp <= 0) continue;
            const px = ROOM_OX + py.x;
            const pyy = ROOM_OY + py.y - 8;
            ctx.strokeStyle = py.color || "#ff4c88";
            ctx.lineWidth = 1.6 + Math.sin(time * 18 + py.phase) * 0.6;
            ctx.globalAlpha = 0.72;
            ctx.beginPath();
            ctx.moveTo(px, pyy);
            ctx.lineTo((px + ex) / 2 + Math.sin(time * 24 + py.phase) * 5, (pyy + ey) / 2 + Math.cos(time * 22 + py.phase) * 4);
            ctx.lineTo(ex, ey);
            ctx.stroke();
          }
          // Floating Boss Signal Core hovering over Exit CRT TV
          const bob = Math.sin(time * 5.2) * 3;
          const coreColor = bw.floor >= 70 ? "#b85cff" : bw.floor >= 20 ? "#ff4878" : "#5ceeff";
          const cg = ctx.createRadialGradient(ex, ey - 14 + bob, 2, ex, ey - 14 + bob, 22);
          cg.addColorStop(0, "rgba(255,255,255,0.9)");
          cg.addColorStop(0.45, coreColor);
          cg.addColorStop(1, "rgba(0,0,0,0)");
          ctx.globalAlpha = 0.88;
          ctx.fillStyle = cg;
          ctx.fillRect(ex - 22, ey - 36 + bob, 44, 44);
          ctx.globalAlpha = 1;
          ctx.fillStyle = "#100c1e";
          ctx.fillRect(Math.round(ex - 8), Math.round(ey - 21 + bob), 16, 13);
          ctx.strokeStyle = coreColor;
          ctx.lineWidth = 1.4;
          ctx.strokeRect(Math.round(ex - 8), Math.round(ey - 21 + bob), 16, 13);
          ctx.fillStyle = Math.floor(time * 10) % 2 === 0 ? "#ffe848" : "#ff3b58";
          ctx.fillRect(Math.round(ex - 4), Math.round(ey - 17 + bob), 8, 5);
          ctx.fillStyle = "#080612";
          ctx.fillRect(Math.round(ex - 1.5), Math.round(ey - 16 + bob), 3, 3);
          ctx.restore();
        },
      });
      for (const py of bw.pylons) {
        if (py.hp <= 0) continue;
        drawList.push({
          y: ROOM_OY + py.y + 8,
          fn: () => {
            const px = ROOM_OX + py.x;
            const pyy = ROOM_OY + py.y;
            const pulse = 1 + Math.sin(time * 10 + py.phase) * 0.16;
            const g = ctx.createRadialGradient(px, pyy - 6, 2, px, pyy - 6, 20 * pulse);
            g.addColorStop(0, py.color || "#5ceeff");
            g.addColorStop(1, "rgba(0,0,0,0)");
            ctx.save();
            ctx.globalAlpha = 0.45;
            ctx.fillStyle = g;
            ctx.fillRect(px - 22, pyy - 28, 44, 44);
            ctx.globalAlpha = 1;
            // Base plinth
            ctx.fillStyle = "#0d0b18";
            ctx.fillRect(Math.round(px - 8), Math.round(pyy - 2), 16, 6);
            // Tall pixel pylon crystal / relay coil
            ctx.fillStyle = py.hitFlash > 0 ? "#ffffff" : "#1c1830";
            ctx.fillRect(Math.round(px - 5), Math.round(pyy - 18), 10, 17);
            ctx.strokeStyle = py.hitFlash > 0 ? "#ffffff" : (py.color || "#5ceeff");
            ctx.lineWidth = 1.3;
            ctx.strokeRect(Math.round(px - 5), Math.round(pyy - 18), 10, 17);
            // Glowing core bar inside pylon
            ctx.fillStyle = py.color || "#5ceeff";
            const barH = Math.max(3, Math.round(11 * (py.hp / py.maxHp)));
            ctx.fillRect(Math.round(px - 2.5), Math.round(pyy - 4 - barH), 5, barH);
            // HP pips
            for (let i = 0; i < py.maxHp; i++) {
              ctx.fillStyle = i < py.hp ? "#ffe848" : "rgba(30,22,44,0.85)";
              ctx.fillRect(Math.round(px - (py.maxHp * 4) / 2 + i * 4), Math.round(pyy + 6), 3, 2);
            }
            ctx.font = "bold 5.5px monospace";
            ctx.textAlign = "center";
            ctx.fillStyle = "#fff4a8";
            ctx.fillText("BREAK!", Math.round(px), Math.round(pyy - 21));
            ctx.restore();
          },
        });
      }
    }
  }

  // ROGUELIKE CURSED VHS SHRINE ALTAR (LV02+ risk-reward pact!)
  if (room.cursedShrine) {
    const cs = room.cursedShrine;
    drawList.push({
      y: ROOM_OY + cs.y + 8,
      fn: () => {
        const sx = ROOM_OX + cs.x;
        const sy = ROOM_OY + cs.y;
        const used = Boolean(cs.used);
        ctx.save();
        // Glowing mystic tracking-line sigil mat on floor
        const auraR = used ? 14 : 20 + Math.sin(time * 4.5) * 2.5;
        const ag = ctx.createRadialGradient(sx, sy + 2, 2, sx, sy + 2, auraR);
        ag.addColorStop(0, used ? "rgba(96, 86, 128, 0.28)" : "rgba(255, 48, 124, 0.52)");
        ag.addColorStop(0.6, used ? "rgba(40, 32, 60, 0.1)" : "rgba(164, 52, 255, 0.24)");
        ag.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = ag;
        ctx.fillRect(sx - 24, sy - 22, 48, 48);
        ctx.strokeStyle = used ? "rgba(120,110,148,0.45)" : "rgba(255,88,162,0.75)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(sx, sy + 4, 14, 7.5, 0, 0, Math.PI * 2);
        ctx.stroke();
        // Obsidian pedestal
        ctx.fillStyle = "#161224";
        ctx.fillRect(Math.round(sx - 9), Math.round(sy - 8), 18, 13);
        ctx.strokeStyle = used ? "#524a68" : "#ff4c88";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(Math.round(sx - 9), Math.round(sy - 8), 18, 13);
        ctx.fillStyle = "#261e3c";
        ctx.fillRect(Math.round(sx - 11), Math.round(sy - 10), 22, 3);
        // Levitating crimson cursed VHS tape above the altar!
        if (!used) {
          const bob = Math.sin(time * 4.8) * 2.2;
          ctx.fillStyle = "#100c1a";
          ctx.fillRect(Math.round(sx - 7), Math.round(sy - 20 + bob), 14, 8);
          ctx.strokeStyle = "#ff4c78";
          ctx.lineWidth = 1;
          ctx.strokeRect(Math.round(sx - 7), Math.round(sy - 20 + bob), 14, 8);
          ctx.fillStyle = "#ff3b68";
          ctx.fillRect(Math.round(sx - 5), Math.round(sy - 18 + bob), 10, 3);
          ctx.fillStyle = "#ffe866";
          ctx.fillRect(Math.round(sx - 4), Math.round(sy - 14 + bob), 2, 1.5);
          ctx.fillRect(Math.round(sx + 2), Math.round(sy - 14 + bob), 2, 1.5);
          // Flickering wax candles flanking the altar
          const flk = Math.sin(time * 22) > 0 ? "#ffe848" : "#ff7838";
          ctx.fillStyle = "#e8dcca";
          ctx.fillRect(Math.round(sx - 13), Math.round(sy - 4), 2.5, 6);
          ctx.fillRect(Math.round(sx + 10.5), Math.round(sy - 4), 2.5, 6);
          ctx.fillStyle = flk;
          ctx.fillRect(Math.round(sx - 12.5), Math.round(sy - 7), 1.8, 2.5);
          ctx.fillRect(Math.round(sx + 11), Math.round(sy - 7), 1.8, 2.5);
        }
        if (state && state.player && Math.hypot(state.player.x - cs.x, state.player.y - cs.y) < 46) {
          ctx.font = "bold 7px monospace";
          ctx.textAlign = "center";
          ctx.fillStyle = used ? "#9892b4" : "#ff88c8";
          ctx.fillText(used ? "PACT SEALED" : "[E] CURSED SHRINE", Math.round(sx), Math.round(sy - 25));
        }
        ctx.restore();
      },
    });
  }

  // Level 03 SHAKING MYSTERY CARDBOARD BOX (distinct taped box with air-holes rocking on the floor — Ruffles pops out!)
  if (room.rescueDog && !room.rescueDog.rescued) {
    const rd = room.rescueDog;
    drawList.push({
      y: ROOM_OY + rd.y + 7,
      fn: () => {
        const rx = ROOM_OX + rd.x;
        const ry = ROOM_OY + rd.y;
        const close = state && Math.hypot(state.player.x - rd.x, state.player.y - rd.y) < 50;
        // Distinct rhythmic rocking + hopping tremble so players spot it immediately!
        const burst = Math.sin(time * 2.4) > 0.15 || close;
        const rock = burst ? Math.sin(time * (close ? 26 : 18)) * (close ? 0.16 : 0.10) : 0;
        const hop = burst ? Math.abs(Math.sin(time * (close ? 14 : 9))) * -3.2 : 0;

        // Warm beacon glow around the shaking mystery box
        const glow = ctx.createRadialGradient(rx, ry - 4, 2, rx, ry - 4, 28);
        glow.addColorStop(0, "rgba(255, 224, 138, 0.44)");
        glow.addColorStop(1, "rgba(255, 160, 120, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(rx - 28, ry - 32, 56, 56);

        // Ground shadow
        ctx.fillStyle = "rgba(6, 5, 12, 0.58)";
        ctx.beginPath(); ctx.ellipse(rx, ry + 7, 13, 3.8, 0, 0, Math.PI * 2); ctx.fill();

        ctx.save();
        ctx.translate(Math.round(rx), Math.round(ry + 2 + hop));
        ctx.rotate(rock);
        // 3D-shaded corrugated cardboard box with red FRAGILE band, packing tape & poked air-holes!
        ctx.fillStyle = "#c48d52";
        ctx.strokeStyle = "#09070d";
        ctx.lineWidth = 1.3;
        ctx.fillRect(-12, -16, 24, 19);
        ctx.strokeRect(-12, -16, 24, 19);
        // Top flaps slightly rattling upward!
        const flapLift = burst ? Math.abs(Math.sin(time * 18)) * 2.4 : 0;
        ctx.fillStyle = "#d9a568";
        ctx.beginPath();
        ctx.moveTo(-12, -16); ctx.lineTo(-1, -19.5 - flapLift); ctx.lineTo(-1, -15.5); ctx.lineTo(-12, -15.5); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(12, -16); ctx.lineTo(1, -19.5 - flapLift); ctx.lineTo(1, -15.5); ctx.lineTo(12, -15.5); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Packing tape strip & red FRAGILE/LIVE stripe
        ctx.fillStyle = "#e8d29c";
        ctx.fillRect(-2.5, -16, 5, 19);
        ctx.fillStyle = "#d93448";
        ctx.fillRect(-11, -3, 22, 3.2);
        // Poked breathing air-holes + peeking bright eye when close!
        ctx.fillStyle = "#18100c";
        ctx.beginPath();
        ctx.arc(-6.5, -10.5, 1.8, 0, Math.PI * 2);
        ctx.arc(6.5, -10.5, 1.8, 0, Math.PI * 2);
        ctx.arc(0, -7.2, 1.5, 0, Math.PI * 2);
        ctx.fill();
        if (close) {
          ctx.fillStyle = "#ffe89e";
          ctx.fillRect(-7.2, -11.2, 1.3, 1.3);
          ctx.fillRect(5.8, -11.2, 1.3, 1.3);
        }
        ctx.restore();

        // Motion shake lines beside the box!
        if (burst) {
          ctx.strokeStyle = "#ffe888";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(rx - 16, ry - 12); ctx.lineTo(rx - 19, ry - 15);
          ctx.moveTo(rx + 16, ry - 12); ctx.lineTo(rx + 19, ry - 15);
          ctx.stroke();
        }

        ctx.font = "bold 6.5px monospace";
        ctx.textAlign = "center";
        const label = close ? "[E] OPEN SHAKING BOX!" : "*whimper...* (BOX SHAKING)";
        const tw = Math.ceil(ctx.measureText(label).width) + 8;
        ctx.fillStyle = "rgba(8, 6, 16, 0.84)";
        ctx.fillRect(Math.round(rx - tw / 2), Math.round(ry - 29), tw, 9.5);
        ctx.strokeStyle = close ? "#ffe87a" : "#ff9cc4";
        ctx.lineWidth = 0.8;
        ctx.strokeRect(Math.round(rx - tw / 2) + 0.4, Math.round(ry - 28.6), tw - 0.8, 8.7);
        ctx.fillStyle = close ? "#ffe87a" : "#ffd2e6";
        ctx.fillText(label, Math.round(rx), Math.round(ry - 22 + Math.sin(time * 6) * 1.0));
      },
    });
  }

  // Level-Specific Optional Novelty Curiosity Prop (unique on every floor 00..25!)
  if (room.noveltyProp) {
    const nv = room.noveltyProp;
    drawList.push({
      y: ROOM_OY + nv.y + 8,
      fn: () => drawNoveltyProp(ctx, ROOM_OX + nv.x, ROOM_OY + nv.y, nv, state, time),
    });
  }

  // Bright Oaks Boulevard Dynamic Entities (Houses, House Fire, Riderless Bikes, 7 Bible Kids, 5 Goats!)
  if (room.brightOaks) {
    pushBrightOaksDrawables(drawList, ctx, room.brightOaks, state, time);
  }

  // Secret Obnoxious Anime / Waifu / Evangelion Shrine Room Entities!
  if (room.animeShrine) {
    pushAnimeShrineDrawables(drawList, ctx, room.animeShrine, state, time);
  }

  // Hidden Whimsical Easter Egg (Rubber Duck, Plush Dino, Sticky Note =), Gramophone, etc.!)
  if (room.easterEgg) {
    const egg = room.easterEgg;
    drawList.push({
      y: ROOM_OY + egg.y + 5,
      fn: () => drawEasterEgg(ctx, ROOM_OX + egg.x, ROOM_OY + egg.y, egg, state, time),
    });
  }

  // Practical Metroidvania-Lite Upgrade Pedestal (Spring Boots / B-Soda Blast / UV Lens!)
  if (room.upgradePedestal && !room.upgradePedestal.collected) {
    const up = room.upgradePedestal;
    drawList.push({
      y: ROOM_OY + up.y + 8,
      fn: () => drawUpgradePedestal(ctx, ROOM_OX + up.x, ROOM_OY + up.y, up, state, time),
    });
  }

  // Reinforced Cracked Vault (Baldi / Animal Well teaser -> shatter with B-Soda Sonic Blast!)
  if (room.crackedVault && !room.crackedVault.broken) {
    const cv = room.crackedVault;
    drawList.push({
      y: ROOM_OY + cv.y + 8,
      fn: () => drawCrackedVault(ctx, ROOM_OX + cv.x, ROOM_OY + cv.y, cv, state, time),
    });
  }

  // Glowing CHECKPOINT SAVE CRT (Level 03, 06, 09...)
  if (room.savePoint) {
    const spPos = room.savePoint;
    drawList.push({
      y: ROOM_OY + spPos.y + 8,
      fn: () => drawSavePointCRT(ctx, ROOM_OX + spPos.x, ROOM_OY + spPos.y, spPos, state, time),
    });
  }

  // PHASE 2 PROPS: Hidden Cracked Secret Wall, Service Elevator, Traveling Merchant Gary, & Evolving Lobby!
  if (room.secretWall) {
    drawSecretWall(ctx, room.secretWall, state, time);
  }
  if (room.serviceLift) {
    drawServiceLift(ctx, room.serviceLift, state, time);
  }
  if (room.isEvolvingLobby) {
    drawEvolvingLobby(ctx, room, state, time);
  }
  if (room.gary) {
    const g = room.gary;
    drawList.push({
      y: ROOM_OY + g.y + 8,
      fn: () => drawGaryMerchant(ctx, ROOM_OX + g.x, ROOM_OY + g.y, g, state, time),
    });
  }

  // PHASE 3 PUZZLES & METROIDVANIA UPGRADE GATES!
  if (room.pressurePuzzle) {
    drawPressurePuzzle(ctx, room.pressurePuzzle, state, time);
  }
  if (room.photoEye) {
    drawPhotoEye(ctx, room.photoEye, state, time);
  }
  if (room.circuitRelay) {
    drawCircuitRelay(ctx, room.circuitRelay, state, time);
  }
  if (room.circuitVault) {
    drawCircuitVault(ctx, room.circuitVault, state, time);
  }
  if (room.upgradeGate) {
    drawUpgradeGate(ctx, room.upgradeGate, state, time);
  }

  // GOLDEN FIVE (LV00–LV05): ATMOSPHERIC LIGHTING, RUFFLES PAWPRINTS, SMASHABLE CRATES & SIGNATURE LANDMARKS!
  if (room.hasRainWindows) {
    drawRainyOfficeWindows(ctx, time);
  }
  if (room.hasChandelier) {
    drawHotelChandelierPool(ctx, time);
  }
  if (room.pawTrailDir && state.dog && !state.dog.rescued) {
    drawBiscuitPawprints(ctx, room.pawTrailDir, time);
  }
  if (room.supplyCrates) {
    for (const cr of room.supplyCrates) {
      if (!cr.broken) drawSupplyCrate(ctx, cr, time);
    }
  }
  if (room.paIntercom) {
    drawLobbyIntercom(ctx, room.paIntercom, state, time);
  }
  if (room.megCamp) {
    drawMegBreakroom(ctx, room.megCamp, state, time);
  }
  if (room.steamValve) {
    drawSteamValve(ctx, room.steamValve, state, time);
  }
  if (room.teslaCoil) {
    drawTeslaCoil(ctx, room.teslaCoil, state, time);
  }
  if (room.copier) {
    drawHauntedCopier(ctx, room.copier, state, time);
  }
  if (room.hotelBell) {
    drawHotelServiceBell(ctx, room.hotelBell, state, time);
  }
  if (room.miloCamp) {
    drawMiloSignalCamp(ctx, room.miloCamp, state, time);
  }
  if (room.miloWalkman) {
    drawMiloWalkmanProp(ctx, room.miloWalkman, state, time);
  }
  if (room.fakeExitTv) {
    drawFakeExitTv(ctx, room.fakeExitTv, state, time);
  }
  drawVcrRoomFX(ctx, room, state, time);
  drawCustomLevelOverlay(ctx, room, state, time);
  drawAddictionRoomProps(ctx, room, state, time);
  drawRoomAtmosphereOverlay(ctx, room, state, time);
  if (state.tapeWayfinderDir && state.tapesCollected < state.totalTapes && room.mode === "topdown") {
    drawTapeCompassArrow(ctx, state.tapeWayfinderDir, time);
  }

  // SIGNAL OVERDRIVE FLOOR GADGETS: Bounce Pads, Confetti, Hidden Ghost Switch & UV Chalk Mural!
  if (room.bouncePads) {
    for (const bp of room.bouncePads) {
      drawBouncePad(ctx, ROOM_OX + bp.x, ROOM_OY + bp.y, bp, time);
    }
  }
  if (room.confetti) {
    for (const cf of room.confetti) {
      const a = Math.max(0, 1 - cf.age / cf.life);
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      const cols = ["#5ceeff", "#ff68c8", "#ffe848", "#74ff9e"];
      for (let k = 0; k < 6; k++) {
        const ang = k * 1.05 + cf.x;
        ctx.fillStyle = cols[k % cols.length];
        ctx.fillRect(Math.round(ROOM_OX + cf.x + Math.cos(ang) * (6 + (k % 3) * 4)), Math.round(ROOM_OY + cf.y + Math.sin(ang) * (5 + (k % 2) * 3)), 3, 2);
      }
      ctx.restore();
    }
  }
  if (room.phantomMural) {
    drawPhantomMural(ctx, ROOM_OX + room.phantomMural.x, ROOM_OY + room.phantomMural.y, room.phantomMural, time);
  }
  if (room.ghostSwitch) {
    drawGhostSwitch(ctx, ROOM_OX + room.ghostSwitch.x, ROOM_OY + room.ghostSwitch.y, room.ghostSwitch, time);
  }

  // CRT-777 BACKROOMS SLOT CABINET
  if (room.slotMachine) {
    const sm = room.slotMachine;
    drawList.push({
      y: ROOM_OY + sm.y + 8,
      fn: () => drawSlotMachine(ctx, ROOM_OX + sm.x, ROOM_OY + sm.y, sm, state, time),
    });
  }

  // ALMOND-MATIC 9000 VENDING MACHINE
  if (room.vendingMachine) {
    const vm = room.vendingMachine;
    drawList.push({
      y: ROOM_OY + vm.y + 8,
      fn: () => drawVendingMachine(ctx, ROOM_OX + vm.x, ROOM_OY + vm.y, vm, state, time),
    });
  }

  // GOLDEN STATIC IMP (Mischievous CRT-Head Treasure Goblin!)
  if (room.staticImp && !room.staticImp.defeated && !room.staticImp.escaped) {
    const imp = room.staticImp;
    drawList.push({
      y: ROOM_OY + imp.y + 7,
      fn: () => drawStaticImp(ctx, ROOM_OX + imp.x, ROOM_OY + imp.y, imp, time),
    });
  }

  // RINGING ROTARY PAYPHONE
  if (room.payphone) {
    const ph = room.payphone;
    drawList.push({
      y: ROOM_OY + ph.y + 8,
      fn: () => drawPayphone(ctx, ROOM_OX + ph.x, ROOM_OY + ph.y, ph, state, time),
    });
  }

  // SQUEAKY RUBBER DUCK TOYS
  if (room.toys) {
    for (const toy of room.toys) {
      drawList.push({
        y: ROOM_OY + toy.y + 5,
        fn: () => drawRubberDuck(ctx, ROOM_OX + toy.x, ROOM_OY + toy.y, toy, time),
      });
    }
  }

  // Pickups: VHS Tapes, Almond Water Bottles, Flashlight Batteries, Heart-Up Medkits, Brass Tokens, Mysterious Treats!
  for (const p of room.pickups) {
    if (p.collected) continue;
    if (p.type === "token") {
      drawList.push({
        y: ROOM_OY + p.y + 5,
        fn: () => {
          const px = ROOM_OX + p.x;
          const py = ROOM_OY + p.y + Math.sin(time * 5.2 + p.x) * 2.2;
          const spinW = Math.max(1.5, Math.abs(Math.cos(time * 4.5 + p.y)) * 4.8);
          const g = ctx.createRadialGradient(px, py - 2, 1, px, py - 2, 15);
          g.addColorStop(0, "rgba(255, 224, 72, 0.56)");
          g.addColorStop(1, "rgba(255, 200, 40, 0)");
          ctx.fillStyle = g;
          ctx.fillRect(px - 15, py - 17, 30, 30);
          ctx.fillStyle = "#b87a14";
          ctx.beginPath(); ctx.ellipse(px, py - 2, spinW + 0.8, 5.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#ffe648";
          ctx.beginPath(); ctx.ellipse(px, py - 2.5, spinW, 4.5, 0, 0, Math.PI * 2); ctx.fill();
          if (spinW > 2.6) {
            ctx.fillStyle = "#fff8c8";
            ctx.fillRect(Math.round(px - 1), Math.round(py - 4.5), 2, 4);
          }
        },
      });
      continue;
    }
    const key =
      p.type === "almond" ? "almondWater" :
      p.type === "battery" ? "battery" :
      p.type === "heartup" ? "heartUp" :
      p.type === "treat" ? "treat" : "tape";
    const sp = sprites.get(key, time, 6.2);
    drawList.push({
      y: ROOM_OY + p.y + 6,
      fn: () => {
        const px = ROOM_OX + p.x;
        const py = ROOM_OY + p.y;
        const bob = Math.sin(time * 4.2 + p.x) * 2.5;
        const glowCol =
          p.type === "almond" ? "rgba(66, 232, 255, 0.48)" :
          p.type === "battery" ? "rgba(255, 224, 68, 0.50)" :
          p.type === "heartup" ? "rgba(255, 64, 96, 0.64)" :
          p.type === "treat" ? "rgba(255, 198, 120, 0.52)" :
          "rgba(255, 198, 72, 0.56)";
        const glow = ctx.createRadialGradient(px, py - 4, 2, px, py - 4, 24);
        glow.addColorStop(0, glowCol);
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(px - 24, py - 28, 48, 48);
        drawSp(ctx, sp, Math.round(px - spW(sp) / 2), Math.round(py - spH(sp) / 2 - 2 + bob));

        // Crisp mini tag so every pickup is instantly recognizable (spoiler-free before Level 03!)
        ctx.font = "bold 6px monospace";
        ctx.textAlign = "center";
        const rescuedPup = !!(state && state.dog && state.dog.rescued);
        const tag =
          p.type === "almond" ? "WATER" :
          p.type === "battery" ? "BATT" :
          p.type === "heartup" ? "+1 HEART" :
          p.type === "treat" ? (rescuedPup ? "TREAT" : "TREAT?") : "VHS";
        ctx.fillStyle = "rgba(8, 6, 16, 0.70)";
        const tw = p.type === "heartup" ? 36 : 30;
        ctx.fillRect(Math.round(px - tw / 2), Math.round(py + 7), tw, 7);
        ctx.fillStyle =
          p.type === "almond" ? "#8cf6ff" :
          p.type === "battery" ? "#ffe866" :
          p.type === "heartup" ? "#ff8298" :
          p.type === "treat" ? "#ffd998" : "#ffcf66";
        ctx.fillText(tag, Math.round(px), Math.round(py + 12.5));
      },
    });
  }

  // Small Fightable Monsters — pulsing crimson CHASE ring + "!" alert + HP pips!
  for (const e of room.enemies) {
    if (e.hp <= 0) continue;
    drawList.push({
      y: ROOM_OY + e.y + 8,
      fn: () => {
        const ex = ROOM_OX + e.x;
        const ey = ROOM_OY + e.y;
        const bob =
          e.type === "phantom" || e.type === "watcher"
            ? Math.sin(time * 4.5 + e.phase) * 3
            : e.type === "skitter"
            ? Math.sin(time * 16 + e.phase) * 1.5
            : Math.abs(Math.sin(time * 5 + e.phase)) * (e.awake ? -3 : 0);
        const key =
          e.type === "smudge" ? (e.awake ? "smudgeAwake" : "smudgeSleep") : e.type;
        const sp = sprites.get(key, time + e.phase, e.awake ? 7.5 : 4.5);

        // Unmistakable red danger ring beneath chasing enemies (or violet-gold Elite ring / pale dazzle ring!)
        if (e.isElite && e.blindTimer <= 0) {
          const ePulse = 12.5 + Math.sin(time * 12 + e.phase) * 2.2;
          ctx.save();
          ctx.strokeStyle = Math.floor(time * 10) % 2 === 0 ? "#ffe848" : "#d85cff";
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.ellipse(ex, ey + 5, ePulse, ePulse * 0.54, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else if (e.blindTimer > 0) {
          const bPulse = 12 + Math.sin(time * 22 + e.phase) * 2.5;
          ctx.save();
          ctx.strokeStyle = "rgba(255, 250, 180, 0.92)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(ex, ey + 5, bPulse, bPulse * 0.56, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else if (e.awake) {
          const rPulse = 10 + Math.sin(time * 10 + e.phase) * 2;
          ctx.save();
          ctx.strokeStyle = "rgba(255, 42, 64, 0.85)";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(ex, ey + 5, rPulse, rPulse * 0.52, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        if (e.hitFlash > 0) ctx.filter = "brightness(2.4) saturate(1.8)";
        else if (e.blindTimer > 0) ctx.filter = "brightness(1.8) contrast(0.9)";
        else if (e.isElite) {
          // Crisp violet/gold chromatic afterimage for Elite Glitch-Crowned enemies!
          ctx.globalAlpha = 0.34;
          const jx = Math.sin(time * 26 + e.phase) * 2.2;
          ctx.filter = "hue-rotate(240deg) saturate(2.2) brightness(1.3)";
          drawSp(ctx, sp, Math.round(ex - spW(sp) / 2 + jx), Math.round(ey - spH(sp) + 10 + bob));
          ctx.globalAlpha = 1;
          ctx.filter = "contrast(1.18) saturate(1.35)";
        }
        drawSp(ctx, sp, Math.round(ex - spW(sp) / 2), Math.round(ey - spH(sp) + 10 + bob));
        ctx.restore();

        // Floating Golden Pixel Crown above Elite Glitch-Crowned Enemies!
        if (e.isElite) {
          const cy = Math.round(ey - spH(sp) + 2 + bob + Math.sin(time * 7 + e.phase) * 1.4);
          ctx.save();
          ctx.fillStyle = "#120a24";
          ctx.fillRect(Math.round(ex - 6), cy - 5, 12, 6);
          ctx.fillStyle = "#ffe848";
          ctx.fillRect(Math.round(ex - 5), cy - 2, 10, 2.5);
          ctx.fillRect(Math.round(ex - 5), cy - 5, 2, 3.5);
          ctx.fillRect(Math.round(ex - 1), cy - 6, 2, 4.5);
          ctx.fillRect(Math.round(ex + 3), cy - 5, 2, 3.5);
          ctx.fillStyle = "#ff48d8";
          ctx.fillRect(Math.round(ex - 1), cy - 2.5, 2, 1.8);
          ctx.restore();
        }

        // Comic flashlight blind recoil bubble or "!" alert + tiny HP bar when damaged!
        if (e.blindTimer > 0) {
          const shout = (Math.floor(e.phase * 10) % 2 === 0) ? "TOO BRIGHT!" : "HISSS!";
          ctx.font = "bold 6.5px monospace";
          ctx.textAlign = "center";
          const sw = ctx.measureText(shout).width + 6;
          ctx.fillStyle = "rgba(10, 8, 22, 0.82)";
          ctx.fillRect(Math.round(ex - sw / 2), Math.round(ey - spH(sp) + bob - 1), Math.round(sw), 8.5);
          ctx.fillStyle = "#fff69a";
          ctx.fillText(shout, Math.round(ex), Math.round(ey - spH(sp) + 5.5 + bob));
        } else if (e.isElite) {
          ctx.font = "bold 5.5px monospace";
          ctx.textAlign = "center";
          ctx.fillStyle = "#ffe866";
          ctx.fillText("★ELITE", Math.round(ex), Math.round(ey - spH(sp) - 5 + bob));
        } else if (e.awake) {
          ctx.font = "bold 8px monospace";
          ctx.textAlign = "center";
          ctx.fillStyle = "#ff3b48";
          ctx.fillText("!", Math.round(ex), Math.round(ey - spH(sp) + 8 + bob));
        } else {
          ctx.font = "bold 6px monospace";
          ctx.textAlign = "center";
          ctx.fillStyle = "#9ad4ff";
          ctx.fillText("zzz", Math.round(ex), Math.round(ey - spH(sp) + 8));
        }
        if (e.hp < e.maxHp || e.isElite) {
          const bw = e.maxHp * 5;
          for (let i = 0; i < e.maxHp; i++) {
            ctx.fillStyle = i < e.hp ? (e.isElite ? "#ffe848" : "#ff3b48") : "rgba(40, 20, 30, 0.7)";
            ctx.fillRect(Math.round(ex - bw / 2 + i * 5), Math.round(ey + 8), 4, 2);
          }
        }
      },
    });
  }

  // TOWERING UNKILLABLE BIG BADS (Bacteria, The Mimic, Partygoer =), Void Stalker!)
  const roomKey = `${room.gx},${room.gy}`;
  const allApexes = (state && state.dungeon && (state.dungeon.apexes || (state.dungeon.apex ? [state.dungeon.apex] : []))) || [];
  for (const ax of allApexes) {
    if (ax.roomKey !== roomKey) continue;
    drawList.push({
      y: ROOM_OY + ax.y + 16,
      fn: () => {
        const sx = ROOM_OX + ax.x;
        const sy = ROOM_OY + ax.y;
        const loom = Math.sin(time * 5.2 + (ax.phase || 0)) * 2.5;
        const sp = sprites.get(ax.spriteKey || "apex", time, 10.5);
        // Signature dread halo around this Big Bad
        const g = ctx.createRadialGradient(sx, sy - 22, 4, sx, sy - 22, 46);
        g.addColorStop(0, "rgba(18, 6, 22, 0.38)");
        g.addColorStop(0.6, ax.auraColor || "rgba(255, 34, 24, 0.18)");
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(sx - 46, sy - 68, 92, 92);

        // Pixelated roar shockwave rings when the Big Bad spots you!
        if (ax.roarVisual > 0) {
          const rt = 1 - ax.roarVisual / 0.7;
          const rr = 12 + rt * 52;
          ctx.save();
          ctx.globalAlpha = (1 - rt) * 0.9;
          ctx.strokeStyle = ax.ringColor || "#ff2b1c";
          ctx.lineWidth = 2;
          drawJaggedRing(ctx, sx, sy - 42, rr, time * 14);
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.2;
          drawJaggedRing(ctx, sx, sy - 42, rr * 0.72, time * 19 + 2);
          ctx.restore();
        }

        ctx.save();
        if (ax.hitFlash > 0) ctx.filter = "brightness(2.2) contrast(1.4)";
        drawSp(ctx, sp, Math.round(sx - spW(sp) / 2), Math.round(sy - spH(sp) + 14 + loom));
        ctx.restore();

        // Crisp floating Big Bad name badge right overhead!
        const tag = ax.name || "THE BACTERIA";
        ctx.font = "bold 6.2px monospace";
        ctx.textAlign = "center";
        const tw = ctx.measureText(tag).width + 8;
        ctx.fillStyle = "rgba(10, 4, 14, 0.82)";
        ctx.fillRect(Math.round(sx - tw / 2), Math.round(sy - spH(sp) + 4 + loom), Math.round(tw), 8.5);
        ctx.fillStyle = ax.ringColor || "#ff4458";
        ctx.fillText(tag, Math.round(sx), Math.round(sy - spH(sp) + 10.2 + loom));
      },
    });
  }

  // Rescued Chocolate-and-White Miniature Poodle Companion (skip ground draw when carried in player's arms!)
  if (state && state.drawPlayerInThisRoom && state.dog && state.dog.rescued && !state.dog.carried) {
    const dog = state.dog;
    const floorNum = state.dungeon ? state.dungeon.floorNum : 0;
    const aura = getEquippedAura(state.meta);
    drawList.push({
      y: ROOM_OY + dog.y + 7,
      fn: () => drawPoodleCompanion(ctx, ROOM_OX + dog.x, ROOM_OY + dog.y, dog, sprites, time, room, floorNum, aura),
    });
  }

  // Player
  if (state && state.drawPlayerInThisRoom) {
    const pl = state.player;
    for (const tr of state.trails) {
      ctx.save();
      ctx.globalAlpha = tr.alpha * 0.52;
      const sp = sprites.get(tr.spriteKey, time, 6);
      drawSp(ctx, sp, Math.round(ROOM_OX + tr.x - spW(sp) / 2 - 2), Math.round(ROOM_OY + tr.y - spH(sp) + 10));
      ctx.restore();
    }

    // << REW (REWIND BUFFER) Cyan Time-Echo Ghost!
    if (state.timeEcho && state.timeEcho.roomKey === `${room.gx},${room.gy}`) {
      const te = state.timeEcho;
      drawList.push({
        y: ROOM_OY + te.y + 7,
        fn: () => {
          const ex = ROOM_OX + te.x;
          const ey = ROOM_OY + te.y;
          ctx.save();
          ctx.strokeStyle = "#5ceeff";
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.ellipse(ex, ey + 4, 10 + Math.sin(time * 8) * 1.5, 4.5, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.globalAlpha = 0.55 + 0.15 * Math.sin(time * 12);
          const sp = sprites.get(te.spriteKey || "playerDown", time, 6);
          drawSp(ctx, sp, Math.round(ex - spW(sp) / 2), Math.round(ey - spH(sp) + 10));
          ctx.font = "bold 5.5px monospace";
          ctx.textAlign = "center";
          ctx.fillStyle = "#8cf8ff";
          ctx.fillText("<< REW", Math.round(ex), Math.round(ey - 22));
          ctx.restore();
        },
      });
    }

    drawList.push({
      y: ROOM_OY + pl.y + 8,
      fn: () => {
        const px = ROOM_OX + pl.x;
        const py = ROOM_OY + pl.y;
        const isSwim = Boolean(pl.inWater && (room.specialRoom === "navarre_beach" || room.floorStyle === "mist_wavepool" || room.floorStyle === "waterpark_tile" || room.floorStyle === "pastel_river" || room.floorStyle === "yellow_rapids" || room.theme === THEME_FAMILIES.POOLROOMS || room.theme === THEME_FAMILIES.MOONLIT));
        const walkBob = isSwim
          ? Math.sin(time * (pl.moving ? 10 : 4.5)) * 1.4
          : (pl.moving ? Math.abs(Math.sin(time * 13)) * -2.8 : Math.sin(time * 3.5) * 0.8);
        const spriteKey = isSwim
          ? (pl.dir === "up" ? "playerSwimUp" : pl.dir === "left" ? "playerSwimLeft" : pl.dir === "right" ? "playerSwimRight" : "playerSwimDown")
          : (pl.dir === "up" ? "playerUp" : pl.dir === "left" ? "playerLeft" : pl.dir === "right" ? "playerRight" : "playerDown");
        const sp = sprites.get(spriteKey, time, isSwim ? (pl.moving ? 7.5 : 3.8) : (pl.moving ? 8.5 : 5.5));

        // Subtle personal lantern aura + live golden Objective Compass Pip orbiting player's feet!
        const aura = ctx.createRadialGradient(px, py - 6, 3, px, py - 6, 36);
        aura.addColorStop(0, "rgba(255, 224, 150, 0.24)");
        aura.addColorStop(1, "rgba(255, 224, 150, 0)");
        ctx.fillStyle = aura;
        ctx.fillRect(px - 36, py - 42, 72, 72);

        const navDir = state.exitWayfinderDir || state.tapeWayfinderDir;
        if (navDir && room.mode !== "sidescroll") {
          const ang =
            navDir === "N" ? -Math.PI / 2 :
            navDir === "S" ? Math.PI / 2 :
            navDir === "W" ? Math.PI : 0;
          const isExitNav = Boolean(state.exitWayfinderDir);
          const pulse = 1 + Math.sin(time * 8) * 1.4;
          const ax = px + Math.cos(ang) * (16 + pulse);
          const ay = py + 3 + Math.sin(ang) * (12 + pulse * 0.7);
          ctx.save();
          ctx.translate(ax, ay);
          ctx.rotate(ang);
          ctx.fillStyle = isExitNav ? "#ffe848" : "#68f6ff";
          ctx.strokeStyle = "#100c18";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(4.2, 0);
          ctx.lineTo(-2.5, -3.2);
          ctx.lineTo(-1.0, 0);
          ctx.lineTo(-2.5, 3.2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Visual water splash ring & wading indicator when standing in water!
        if (state.player.inWater) {
          ctx.strokeStyle = "rgba(130, 248, 255, 0.85)";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(px, py + 5, 11 + Math.sin(time * 9) * 2, 5, 0, 0, Math.PI * 2);
          ctx.stroke();
          const noSlow = Boolean(getSkillMods(state).noWaterSlow || (state.upgrades && state.upgrades.grip_cleats) || (state.vhsMods && state.vhsMods.carpet_skates));
          if (!noSlow) {
            ctx.font = "bold 6.5px monospace";
            ctx.textAlign = "center";
            ctx.fillStyle = "#8cf8ff";
            ctx.fillText("SLOW: WATER", Math.round(px), Math.round(py - 30));
          }
        }

        // Real-time mirrored water reflection when wading in Poolrooms or Navarre Beach water!
        if (state.player.inWater) {
          ctx.save();
          ctx.globalAlpha = 0.26;
          ctx.translate(Math.round(px), Math.round(py + 12));
          ctx.scale(1, -0.52);
          drawSp(ctx, sp, Math.round(-spW(sp) / 2 + Math.sin(time * 8) * 1.1), Math.round(-spH(sp) + 10));
          ctx.restore();
        }

        ctx.save();
        if (pl.invuln > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.45;
        else if (state.cloakTimer > 0) ctx.globalAlpha = 0.36;
        const eqSkin = getEquippedSkin(state.meta);
        if (eqSkin && eqSkin.filter && eqSkin.filter !== "none") ctx.filter = eqSkin.filter;
        const pScale = (state.perspective && state.perspective.playerScale) || 1.0;
        // Smooth living idle animation (gentle breathing + subtle periodic look-around tilt) & crisp walk stride!
        const breathe = pl.moving ? 0 : Math.sin(time * 2.6) * 0.032;
        const idleTilt = pl.moving ? Math.sin(time * 13) * 0.045 : (Math.sin(time * 0.72) > 0.78 ? Math.sin(time * 2.2) * 0.05 : 0);
        const sx = pScale * (1 - breathe * 0.55);
        const sy = pScale * (1 + breathe);
        ctx.translate(Math.round(px), Math.round(py + 10));
        if (Math.abs(idleTilt) > 0.004) ctx.rotate(idleTilt);
        ctx.scale(sx, sy);
        drawSp(ctx, sp, Math.round(-spW(sp) / 2), Math.round(-spH(sp) + walkBob));
        // If carrying scared Ruffles in your arms (LV04 Tremors!), render curly Ruffles nestled safely at chest!
        if (state.dog && state.dog.rescued && state.dog.carried) {
          const rsp = sprites.get("poodleRunt", time, 7);
          const shiverX = state.dog.scared ? Math.sin(time * 34) * 0.9 : 0;
          drawSp(ctx, rsp, Math.round(-spW(rsp) / 2 + shiverX), Math.round(-spH(sp) * 0.62 + walkBob));
        }
        ctx.filter = "none";
        if (state.bubbleShieldReady) {
          ctx.strokeStyle = "rgba(102, 246, 255, 0.85)";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(Math.round(px), Math.round(py - 4 + walkBob), 13 + Math.sin(time * 6) * 1.1, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();

        // Expressive Hazmat Visor Emote bubble (^ ^, O_O, ★ ★, > <)
        if (state.visorEmote && state.visorEmote.mood && state.visorEmote.timer > 0) {
          const emo =
            state.visorEmote.mood === "happy" ? "^ ^" :
            state.visorEmote.mood === "shock" ? "O_O" :
            state.visorEmote.mood === "overdrive" ? "★ ★" : "> <";
          const col =
            state.visorEmote.mood === "happy" ? "#ff88c8" :
            state.visorEmote.mood === "shock" ? "#ff5248" :
            state.visorEmote.mood === "overdrive" ? "#ffe848" : "#ff8848";
          ctx.save();
          ctx.font = "bold 6.2px monospace";
          ctx.textAlign = "center";
          ctx.fillStyle = "rgba(8, 6, 18, 0.78)";
          ctx.fillRect(Math.round(px - 10), Math.round(py - 31 + walkBob), 20, 8);
          ctx.fillStyle = col;
          ctx.fillText(emo, Math.round(px), Math.round(py - 25 + walkBob));
          ctx.restore();
        }

        // Exit CRT TV glowing phosphor cast directly onto the player character!
        if (room.exitPortal && room.exitPortal.insertedTapes > 0) {
          const ep = room.exitPortal;
          const distToTv = Math.hypot(pl.x - ep.x, pl.y - ep.y);
          if (distToTv < 92) {
            const pwr = Math.min(1.4, (ep.insertedTapes / 3) * (1 - distToTv / 96) + (ep.ritualActive ? 0.55 : 0));
            const tvGlow = ctx.createRadialGradient(px, py - 8, 2, px, py - 8, 22 + pwr * 12);
            tvGlow.addColorStop(0, `rgba(128, 248, 255, ${0.46 * pwr})`);
            tvGlow.addColorStop(0.55, `rgba(255, 232, 130, ${0.22 * pwr})`);
            tvGlow.addColorStop(1, "rgba(80, 230, 255, 0)");
            ctx.fillStyle = tvGlow;
            ctx.fillRect(px - 36, py - 42, 72, 72);
          }
        }
      },
    });
  }

  drawList.sort((a, b) => a.y - b.y);
  for (const item of drawList) item.fn();

  // NAVARRE BEACH CAUSEWAY BRIDGE OVERLAY (drawn ABOVE player & swimming poodle so you literally swim UNDER it!)
  if (room.specialRoom === "navarre_beach" && room.navarreBeach) {
    drawNavarreBridgeOver(ctx, room.navarreBeach, time);
  }

  // 6. Watcher Static Orbs, Chromatic Pulse Rings & Crayon Spark Particles
  for (const orb of room.projectiles) {
    const ox = ROOM_OX + orb.x;
    const oy = ROOM_OY + orb.y;
    ctx.fillStyle = "#ff2a88";
    ctx.beginPath();
    ctx.arc(ox - 1, oy, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#3cf4ff";
    ctx.beginPath();
    ctx.arc(ox + 1, oy, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff8dc";
    ctx.beginPath();
    ctx.arc(ox, oy, 2.0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (state && state.drawPlayerInThisRoom) {
    for (const pw of state.pulses) {
      const t = pw.age / pw.life;
      const r = 10 + t * pw.maxR;
      const px = ROOM_OX + pw.x;
      const py = ROOM_OY + pw.y - 4;
      ctx.save();
      ctx.globalAlpha = (1 - t) * 0.92;
      ctx.lineWidth = 2.4 * (1 - t * 0.5);
      ctx.strokeStyle = "#ff3b14";
      drawJaggedRing(ctx, px - 2, py, r, time + 1);
      ctx.strokeStyle = "#18b4ff";
      drawJaggedRing(ctx, px + 2, py, r * 0.96, time + 2);
      ctx.strokeStyle = "#ffe842";
      ctx.lineWidth = 1.4;
      drawJaggedRing(ctx, px, py - 1, r * 0.9, time + 3);
      ctx.restore();
    }

    for (const pt of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - pt.age / pt.life);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(ROOM_OX + pt.x), Math.round(ROOM_OY + pt.y), pt.size, pt.size);
      ctx.restore();
    }
  }

  // 7. Theme-Specific Whimsy Atmosphere (sunbeams, petals, steam jets, fireflies, neon rain, anomaly glaze!)
  drawWhimsyAtmosphere(ctx, room, pal, theme, state, time);

  // PHASE 2 LIVING WEATHER & ANOMALY ATMOSPHERE (Fireflies on Bright Oaks/Suburbs, Neon Rain on Concrete Jungle, VHS Anomaly Glaze!)
  if (state && state.dungeon && state.dungeon.anomaly && state.dungeon.anomaly.tint && !room.isDark) {
    ctx.fillStyle = state.dungeon.anomaly.tint;
    ctx.fillRect(ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);
  }
  if (room.specialRoom === "bright_oaks" || theme === THEME_FAMILIES.SUBURBS) {
    ctx.save();
    for (let f = 0; f < 14; f++) {
      const fx = ROOM_OX + ((f * 53 + Math.sin(time * 0.7 + f * 1.9) * 24 + ROOM_W) % ROOM_W);
      const fy = ROOM_OY + ((f * 37 + Math.cos(time * 0.9 + f * 1.3) * 18 + ROOM_H) % ROOM_H);
      const glow = 0.25 + 0.75 * Math.max(0, Math.sin(time * 3.4 + f * 2.1));
      ctx.fillStyle = `rgba(255, 242, 118, ${glow * 0.85})`;
      ctx.fillRect(Math.round(fx), Math.round(fy), 2, 2);
      ctx.fillStyle = `rgba(255, 224, 72, ${glow * 0.22})`;
      ctx.beginPath(); ctx.arc(fx + 1, fy + 1, 5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  } else if (cfg && (cfg.num === 11 || cfg.floorStyle === "neon_city")) {
    ctx.save();
    ctx.strokeStyle = "rgba(104, 246, 255, 0.36)";
    ctx.lineWidth = 1;
    for (let r = 0; r < 22; r++) {
      const rx = ROOM_OX + ((r * 37 + time * 26) % ROOM_W);
      const ry = ROOM_OY + ((r * 29 + time * 165) % ROOM_H);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 2.5, ry + 7); ctx.stroke();
    }
    ctx.restore();
  }
  // Backrooms Cracking Glass & Static Glitch Shards (replaces party confetti!)
  if (state && state.confettiBurst && state.confettiBurst.length > 0) {
    ctx.save();
    for (const c of state.confettiBurst) {
      const a = Math.max(0, 1 - c.age / c.life);
      ctx.globalAlpha = a * 0.88;
      ctx.save();
      ctx.translate(Math.round(ROOM_OX + c.x), Math.round(ROOM_OY + c.y));
      ctx.rotate((c.rot || 0) + c.age * (c.spin || 6));
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.moveTo(0, -c.size);
      ctx.lineTo(c.size * 0.85, c.size * 0.4);
      ctx.lineTo(-c.size * 0.7, c.size * 0.85);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 0.6;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Subtle living floating dust motes & ceiling light shimmer in every room!
  ctx.save();
  for (let m = 0; m < 10; m++) {
    const mx = ROOM_OX + ((m * 47 + time * (5 + (m % 3) * 2.5)) % ROOM_W);
    const my = ROOM_OY + ((m * 31 + Math.sin(time * 0.9 + m * 2.1) * 18 + ROOM_H) % ROOM_H);
    ctx.fillStyle = m % 2 === 0 ? "rgba(255, 248, 210, 0.24)" : "rgba(130, 238, 255, 0.20)";
    ctx.fillRect(Math.round(mx), Math.round(my), 1.5, 1.5);
  }
  ctx.restore();

  // 8. Ambient Lighting + Dynamic Darkness & Crank Flashlight Cone!
  drawLightingAndFlashlight(ctx, room, pal, theme, state, time);

  // 8b. OCTOPATH TRAVELER HD-2D VOLUMETRIC LIGHT SHAFTS + CRISP TOP/BOTTOM TILT-SHIFT DEPTH FRAMING!
  if (!room.specialRoom && room.mode === "topdown") {
    ctx.save();
    ctx.beginPath(); ctx.rect(ROOM_OX, ROOM_OY, ROOM_W, ROOM_H); ctx.clip();
    const beamA = room.isDark ? 0.035 : 0.065;
    const bx1 = ROOM_OX + 52 + Math.sin(time * 0.25) * 6;
    const bx2 = ROOM_OX + 196 + Math.cos(time * 0.22) * 6;
    const beamG = ctx.createLinearGradient(0, ROOM_OY, 0, ROOM_OY + ROOM_H);
    beamG.addColorStop(0, `rgba(255, 244, 206, ${(beamA * 1.4).toFixed(3)})`);
    beamG.addColorStop(0.6, `rgba(182, 232, 255, ${(beamA * 0.55).toFixed(3)})`);
    beamG.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = beamG;
    ctx.beginPath(); ctx.moveTo(bx1, ROOM_OY); ctx.lineTo(bx1 + 42, ROOM_OY); ctx.lineTo(bx1 + 78, ROOM_OY + ROOM_H); ctx.lineTo(bx1 + 18, ROOM_OY + ROOM_H); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(bx2, ROOM_OY); ctx.lineTo(bx2 + 38, ROOM_OY); ctx.lineTo(bx2 + 72, ROOM_OY + ROOM_H); ctx.lineTo(bx2 + 16, ROOM_OY + ROOM_H); ctx.closePath(); ctx.fill();
    const topBand = ctx.createLinearGradient(0, ROOM_OY, 0, ROOM_OY + 22);
    topBand.addColorStop(0, "rgba(6, 5, 14, 0.34)"); topBand.addColorStop(1, "rgba(6, 5, 14, 0)");
    ctx.fillStyle = topBand; ctx.fillRect(ROOM_OX, ROOM_OY, ROOM_W, 22);
    const botBand = ctx.createLinearGradient(0, ROOM_OY + ROOM_H, 0, ROOM_OY + ROOM_H - 22);
    botBand.addColorStop(0, "rgba(6, 5, 14, 0.40)"); botBand.addColorStop(1, "rgba(6, 5, 14, 0)");
    ctx.fillStyle = botBand; ctx.fillRect(ROOM_OX, ROOM_OY + ROOM_H - 22, ROOM_W, 22);
    ctx.restore();
  }

  // 8c. CRYSTAL-CLEAR 1-LINE OBJECTIVE BAR + IN-ROOM VHS TAPE BEACON (So new players NEVER wonder what to do!)
  if (state && state.mode === "playing" && state.drawPlayerInThisRoom && !state.paused && !state.dialogPaused) {
    for (const pk of room.pickups || []) {
      if (!pk.collected && pk.type === "tape") {
        const tx = Math.round(ROOM_OX + pk.x);
        const ty = Math.round(ROOM_OY + pk.y - 20 + Math.sin(time * 7.5) * 2.5);
        ctx.save();
        ctx.font = "bold 6.2px monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(10, 8, 18, 0.90)";
        ctx.fillRect(tx - 24, ty - 7, 48, 9);
        ctx.strokeStyle = "#ffe848"; ctx.lineWidth = 0.9;
        ctx.strokeRect(tx - 23.5, ty - 6.5, 47, 8);
        ctx.fillStyle = "#ffe848";
        ctx.fillText("▼ VHS TAPE!", tx, ty - 0.5);
        ctx.restore();
      }
    }

    const hasTapeHere = (room.pickups || []).some((p) => !p.collected && p.type === "tape");
    const needTapes = (state.totalTapes || 3) - (state.tapesCollected || 0);
    const fl = state.dungeon ? state.dungeon.floorNum : 0;
    const isTremors = fl === 4 && state.dungeon && !state.dungeon.tremorsNestBlown;
    const tntGot = (state.dungeon && state.dungeon.tremorsBombsCollected) || 0;
    const tntNeed = (state.dungeon && state.dungeon.tremorsBombsNeeded) || 3;

    let goalTxt = "";
    let goalCol = "#ffe848";
    if (room.exitPortal && needTapes <= 0) {
      goalTxt = isTremors && tntGot < tntNeed
        ? `GOAL: FIND ${tntNeed - tntGot} MORE TNT TO BLOW EXIT NEST!`
        : isTremors
        ? "GOAL: TAP EXIT NEST TO PLANT 3 TNT!"
        : `GOAL: WALK TO EXIT TV & PLUG VHS (${room.exitPortal.insertedTapes || 0}/${state.totalTapes || 3})`;
      goalCol = "#7cf6ff";
    } else if (hasTapeHere) {
      goalTxt = `GOAL: GRAB THE VHS TAPE IN THIS ROOM! (${state.tapesCollected}/${state.totalTapes})`;
      goalCol = "#ffe848";
    } else if (needTapes > 0) {
      const dirArrow = state.tapeWayfinderDir === "N" ? "▲ UP" : state.tapeWayfinderDir === "S" ? "▼ DOWN" : state.tapeWayfinderDir === "W" ? "◄ LEFT" : state.tapeWayfinderDir === "E" ? "► RIGHT" : "";
      goalTxt = dirArrow
        ? `GOAL: FIND VHS (${state.tapesCollected}/${state.totalTapes}) • GO ${dirArrow}`
        : `GOAL: FIND ${needTapes} VHS TAPE${needTapes > 1 ? "S" : ""} → EXIT TV`;
      goalCol = "#ffe848";
    } else {
      const dirArrow = state.exitWayfinderDir === "N" ? "▲ UP" : state.exitWayfinderDir === "S" ? "▼ DOWN" : state.exitWayfinderDir === "W" ? "◄ LEFT" : state.exitWayfinderDir === "E" ? "► RIGHT" : "";
      goalTxt = dirArrow
        ? `GOAL: PLUG 3 TAPES INTO EXIT TV • GO ${dirArrow}`
        : "GOAL: HEAD TO THE EXIT TV & PLUG IN 3 TAPES!";
      goalCol = "#7cf6ff";
    }

    if (goalTxt) {
      ctx.save();
      ctx.font = "bold 6.1px monospace";
      ctx.textAlign = "center";
      const gw = Math.min(ROOM_W - 16, Math.ceil(ctx.measureText(goalTxt).width) + 12);
      const gx = Math.round(ROOM_OX + ROOM_W * 0.5);
      const gy = ROOM_OY + 3;
      ctx.fillStyle = "rgba(8, 7, 16, 0.86)";
      ctx.fillRect(Math.round(gx - gw / 2), gy, gw, 10.5);
      ctx.strokeStyle = goalCol;
      ctx.lineWidth = 0.9;
      ctx.strokeRect(Math.round(gx - gw / 2) + 0.5, gy + 0.5, gw - 1, 9.5);
      ctx.fillStyle = goalCol;
      ctx.fillText(goalTxt, gx, gy + 7.4);
      ctx.restore();
    }
  }

  // 9. Crisp Floating Comic Pop-Up Text (STRIKE!, BONK!, +3¢, ♥ PET!, PHANTOM CACHE!!) above lighting!
  if (state && state.popups && state.popups.length > 0) {
    ctx.save();
    ctx.font = "bold 7.2px monospace";
    ctx.textAlign = "center";
    for (const pp of state.popups) {
      const a = Math.max(0, 1 - pp.age / pp.life);
      ctx.globalAlpha = Math.min(1, a * 1.45);
      const tx = Math.round(ROOM_OX + pp.x);
      const ty = Math.round(ROOM_OY + pp.y);
      const tw = Math.ceil(ctx.measureText(pp.text).width) + 6;
      ctx.fillStyle = "rgba(8, 6, 18, 0.86)";
      ctx.fillRect(Math.round(tx - tw / 2), ty - 7, tw, 9.5);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, tx, ty);
    }
    ctx.restore();
  }

  // 10. GOTY QoL: Pulsing Golden EXIT TV Wayfinder Chevron on the shortest-path doorway once all 3 VHS Tapes are collected!
  if (state && state.exitWayfinderDir && room.mode !== "sidescroll") {
    const wd = state.exitWayfinderDir;
    const pulse = 0.65 + 0.35 * Math.sin(time * 7);
    const bob = Math.sin(time * 7) * 2.5;
    let wx = ROOM_OX + ROOM_W / 2;
    let wy = ROOM_OY + ROOM_H / 2;
    let arrow = "▲ EXIT TV";
    if (wd === "N") { wy = ROOM_OY + 12 + bob; arrow = "▲ EXIT TV"; }
    else if (wd === "S") {
      if (room.specialRoom === "bright_oaks") wx = ROOM_OX + ROOM_W - 22;
      wy = ROOM_OY + ROOM_H - 10 - bob;
      arrow = "▼ EXIT TV";
    }
    else if (wd === "W") { wx = ROOM_OX + 28 + bob; arrow = "◄ EXIT TV"; }
    else if (wd === "E") { wx = ROOM_OX + ROOM_W - 28 - bob; arrow = "EXIT TV ►"; }
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.font = "bold 6.4px monospace";
    ctx.textAlign = "center";
    const tw = Math.ceil(ctx.measureText(arrow).width) + 8;
    ctx.fillStyle = "rgba(10, 8, 20, 0.88)";
    ctx.fillRect(Math.round(wx - tw / 2), Math.round(wy - 6.5), tw, 9.5);
    ctx.strokeStyle = "#ffe848";
    ctx.lineWidth = 0.9;
    ctx.strokeRect(Math.round(wx - tw / 2) + 0.4, Math.round(wy - 6.1), tw - 0.8, 8.7);
    ctx.fillStyle = "#ffe848";
    ctx.fillText(arrow, Math.round(wx), Math.round(wy + 0.5));
    ctx.restore();
  }

  // 10b. MILESTONE MINI-BOSS CLIMAX LOCKDOWN BAR (LV05, LV10, LV15, LV20, LV70, LV99!)
  if (room.exitPortal && room.exitPortal.bossWave && !room.exitPortal.bossCleared) {
    const bw = room.exitPortal.bossWave;
    const hasPylons = bw.pylons && bw.pylons.length > 0;
    const alivePylons = hasPylons ? bw.pylons.filter((p) => p.hp > 0).length : 0;
    const pct = hasPylons
      ? Math.max(0, Math.min(1, 1 - alivePylons / bw.pylons.length))
      : Math.max(0, Math.min(1, 1 - bw.timer / Math.max(1, bw.maxTimer)));
    const bx = ROOM_OX + ROOM_W / 2;
    const by = ROOM_OY + 12;
    ctx.save();
    ctx.fillStyle = "rgba(18, 4, 14, 0.92)";
    ctx.fillRect(bx - 116, by - 6, 232, 24);
    ctx.strokeStyle = Math.floor(time * 8) % 2 === 0 ? "#ff3b52" : "#ffe848";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(bx - 115.5, by - 5.5, 231, 23);
    ctx.font = "bold 6.1px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe866";
    const statusText = hasPylons
      ? `${bw.title} • BREAK ${alivePylons}/${bw.pylons.length} [SPACE/F] • ${Math.max(0, bw.timer).toFixed(0)}s`
      : `${bw.title} — ${Math.max(0, bw.timer).toFixed(1)}s`;
    ctx.fillText(statusText, bx, by + 2.5);
    ctx.fillStyle = "rgba(255, 58, 82, 0.28)";
    ctx.fillRect(bx - 102, by + 7, 204, 6);
    ctx.fillStyle = pct > 0.65 ? "#74ff9e" : "#ff4268";
    ctx.fillRect(bx - 102, by + 7, Math.round(204 * pct), 6);
    ctx.restore();
  }

  ctx.restore();
}


function drawLightingAndFlashlight(ctx, room, pal, theme, state, time) {
  // Subtle fluorescent flicker bar in bright lit rooms
  if (!room.isDark && (theme === THEME_FAMILIES.LOBBY || theme === THEME_FAMILIES.OFFICE || theme === THEME_FAMILIES.POOLROOMS)) {
    const flick = Math.sin(time * 31) > 0.95 ? 0.02 : 0.11;
    ctx.fillStyle = `rgba(255, 250, 214, ${flick})`;
    ctx.fillRect(ROOM_OX + 76, ROOM_OY + 58, 160, 100);
  }
  ctx.fillStyle = pal.ambient;
  ctx.fillRect(ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);

  if (!state || !state.drawPlayerInThisRoom) return;
  const pl = state.player;
  const px = ROOM_OX + pl.x;
  const py = ROOM_OY + pl.y - 6;

  // Determine how dark this room is (dark rooms / Lights Out require Crank Flashlight!)
  const baseDark = room.isDark
    ? (theme === THEME_FAMILIES.LIGHTS_OUT ? 0.93 : 0.84)
    : (pal.darkness || 0);

  // Progressive Dynamo Crank Flashlight brightness scales smoothly with charge (0..100%)
  const charge = Math.max(0, Math.min(1, pl.battery / 100));
  const intensity = Math.pow(charge, 0.85);
  const lowFlicker = charge > 0.02 && charge < 0.22 && Math.sin(time * 34) > 0.45 ? 0.55 : 1.0;
  const beamStrength = intensity * lowFlicker;
  const beamOn = beamStrength > 0.03;
  const aimAngle =
    pl.dir === "up" ? -Math.PI / 2 :
    pl.dir === "down" ? Math.PI / 2 :
    pl.dir === "left" ? Math.PI : 0;

  if (baseDark > 0.05) {
    darkCtx.setTransform(DARK_HD, 0, 0, DARK_HD, 0, 0);
    darkCtx.globalCompositeOperation = "source-over";
    darkCtx.clearRect(0, 0, BASE_W, BASE_H);
    darkCtx.fillStyle = `rgba(4, 4, 12, ${baseDark})`;
    darkCtx.fillRect(0, 0, BASE_W, BASE_H);

    // Cut holes in the darkness using destination-out
    darkCtx.globalCompositeOperation = "destination-out";

    // Faint personal aura around Wanderer so you always see your own feet
    const selfR = room.isDark ? 38 + beamStrength * 14 : 68;
    const selfG = darkCtx.createRadialGradient(px, py, 6, px, py, selfR);
    selfG.addColorStop(0, "rgba(255,255,255,0.95)");
    selfG.addColorStop(0.65, "rgba(255,255,255,0.35)");
    selfG.addColorStop(1, "rgba(255,255,255,0)");
    darkCtx.fillStyle = selfG;
    darkCtx.beginPath();
    darkCtx.arc(px, py, selfR, 0, Math.PI * 2);
    darkCtx.fill();

    // Progressive Crank Flashlight Directional Cone (scales cleanly with LIGHT skill tree + UV Lens!)
    if (beamOn) {
      const hasUV = !!(state.upgrades && state.upgrades.uv_lens);
      const skm = getSkillMods(state);
      const len = (46 + beamStrength * 138) * (hasUV ? 1.24 : 1.0) * (skm.beamReachMul || 1.0);
      const spread = Math.min(1.18, (0.26 + beamStrength * 0.22) * (hasUV ? 1.15 : 1.0) * (skm.beamWidthMul || 1.0));
      const beamG = darkCtx.createRadialGradient(px, py, 6, px, py, len);
      beamG.addColorStop(0, `rgba(255,255,255,${Math.min(1, 0.35 + beamStrength * 0.72)})`);
      beamG.addColorStop(0.68, `rgba(255,255,255,${beamStrength * 0.94})`);
      beamG.addColorStop(1, "rgba(255,255,255,0)");
      darkCtx.fillStyle = beamG;
      darkCtx.beginPath();
      darkCtx.moveTo(px, py);
      darkCtx.arc(px, py, len, aimAngle - spread, aimAngle + spread);
      darkCtx.closePath();
      darkCtx.fill();
    }

    // Miniature Poodle Companion: ALWAYS glows softly in pitch-dark rooms, and shines a huge beam on Treat!
    if (state.dog && state.dog.rescued) {
      const dx = ROOM_OX + state.dog.x;
      const dy = ROOM_OY + state.dog.y - 4;
      const baseGlowR = state.dog.assistTimer > 0 ? 58 : 44;
      const auraG = darkCtx.createRadialGradient(dx, dy, 4, dx, dy, baseGlowR);
      auraG.addColorStop(0, "rgba(255,255,255,0.96)");
      auraG.addColorStop(0.65, "rgba(255,255,255,0.52)");
      auraG.addColorStop(1, "rgba(255,255,255,0)");
      darkCtx.fillStyle = auraG;
      darkCtx.beginPath();
      darkCtx.arc(dx, dy, baseGlowR, 0, Math.PI * 2);
      darkCtx.fill();

      if (state.dog.assistTimer > 0) {
        const dLen = 152;
        const dSpread = 0.44;
        const dg = darkCtx.createRadialGradient(dx, dy, 6, dx, dy, dLen);
        dg.addColorStop(0, "rgba(255,255,255,0.98)");
        dg.addColorStop(0.7, "rgba(255,255,255,0.90)");
        dg.addColorStop(1, "rgba(255,255,255,0)");
        darkCtx.fillStyle = dg;
        darkCtx.beginPath();
        darkCtx.moveTo(dx, dy);
        darkCtx.arc(dx, dy, dLen, aimAngle - dSpread, aimAngle + dSpread);
        darkCtx.closePath();
        darkCtx.fill();
      }
    }

    // Exit CRT TV punches a glowing phosphor window through dark rooms!
    if (room.exitPortal) {
      const ex = ROOM_OX + room.exitPortal.x;
      const ey = ROOM_OY + room.exitPortal.y;
      const er = 48 + (room.exitPortal.insertedTapes || 0) * 30;
      const eg = darkCtx.createRadialGradient(ex, ey, 6, ex, ey, er);
      eg.addColorStop(0, "rgba(255,255,255,0.96)");
      eg.addColorStop(1, "rgba(255,255,255,0)");
      darkCtx.fillStyle = eg;
      darkCtx.beginPath();
      darkCtx.arc(ex, ey, er, 0, Math.PI * 2);
      darkCtx.fill();
    }

    // Milo's Cracked Walkman glows warm gold in LV06 pitch blackout!
    if (room.miloWalkman) {
      const wx = ROOM_OX + room.miloWalkman.x;
      const wy = ROOM_OY + room.miloWalkman.y;
      const wg = darkCtx.createRadialGradient(wx, wy, 4, wx, wy, 46);
      wg.addColorStop(0, "rgba(255,255,255,0.94)");
      wg.addColorStop(1, "rgba(255,255,255,0)");
      darkCtx.fillStyle = wg;
      darkCtx.beginPath();
      darkCtx.arc(wx, wy, 46, 0, Math.PI * 2);
      darkCtx.fill();
    }

    // Cursed VHS Shrine punches an eerie crimson-violet glow through dark rooms!
    if (room.cursedShrine && !room.cursedShrine.used) {
      const sx = ROOM_OX + room.cursedShrine.x;
      const sy = ROOM_OY + room.cursedShrine.y;
      const sg = darkCtx.createRadialGradient(sx, sy, 4, sx, sy, 44);
      sg.addColorStop(0, "rgba(255,255,255,0.92)");
      sg.addColorStop(1, "rgba(255,255,255,0)");
      darkCtx.fillStyle = sg;
      darkCtx.beginPath();
      darkCtx.arc(sx, sy, 44, 0, Math.PI * 2);
      darkCtx.fill();
    }

    // Lived-in Floor Light Sources punch atmospheric light pockets through LV06/LV08 darkness!
    const curFl = (state && state.dungeon && state.dungeon.levelConfig) ? state.dungeon.levelConfig.num : -1;
    if (curFl === 8 && !room.specialRoom) {
      // Glowing emerald cave mushrooms (bottom-left) + crackling explorer campfire (bottom-right)!
      for (const [lx, ly, lr] of [
        [ROOM_OX + 30, ROOM_OY + ROOM_H - 28, 38],
        [ROOM_OX + ROOM_W - 34, ROOM_OY + ROOM_H - 26, 48],
      ]) {
        const cg = darkCtx.createRadialGradient(lx, ly, 4, lx, ly, lr);
        cg.addColorStop(0, "rgba(255,255,255,0.92)");
        cg.addColorStop(1, "rgba(255,255,255,0)");
        darkCtx.fillStyle = cg;
        darkCtx.beginPath();
        darkCtx.arc(lx, ly, lr, 0, Math.PI * 2);
        darkCtx.fill();
      }
    } else if (curFl === 6 && !room.specialRoom) {
      let h6 = ((room.gx * 73856093) ^ (room.gy * 19349663) ^ (23 * 83492791)) >>> 0;
      h6 ^= h6 >>> 13;
      h6 = Math.imul(h6, 1274126177) >>> 0;
      h6 = (h6 ^ (h6 >>> 16)) >>> 0;
      const lx = ROOM_OX + 52 + (h6 % 3) * 80;
      const ly = ROOM_OY + ROOM_H - 34;
      const gg = darkCtx.createRadialGradient(lx, ly, 3, lx, ly, 32);
      gg.addColorStop(0, "rgba(255,255,255,0.86)");
      gg.addColorStop(1, "rgba(255,255,255,0)");
      darkCtx.fillStyle = gg;
      darkCtx.beginPath();
      darkCtx.arc(lx, ly, 32, 0, Math.PI * 2);
      darkCtx.fill();
    }

    // Active Chromatic Pulses flash the dark room open briefly!
    for (const pw of state.pulses) {
      const r = 34 + (pw.age / pw.life) * 85;
      const pg = darkCtx.createRadialGradient(ROOM_OX + pw.x, ROOM_OY + pw.y, 4, ROOM_OX + pw.x, ROOM_OY + pw.y, r);
      pg.addColorStop(0, "rgba(255,255,255,0.9)");
      pg.addColorStop(1, "rgba(255,255,255,0)");
      darkCtx.fillStyle = pg;
      darkCtx.beginPath();
      darkCtx.arc(ROOM_OX + pw.x, ROOM_OY + pw.y, r, 0, Math.PI * 2);
      darkCtx.fill();
    }

    // Subtle doorway beacons so exits remain faintly findable
    const midX = ROOM_OX + ROOM_W / 2;
    const midY = ROOM_OY + ROOM_H / 2;
    const punchDoor = (dx, dy) => {
      const dg = darkCtx.createRadialGradient(dx, dy, 2, dx, dy, 34);
      dg.addColorStop(0, "rgba(255,255,255,0.68)");
      dg.addColorStop(1, "rgba(255,255,255,0)");
      darkCtx.fillStyle = dg;
      darkCtx.beginPath();
      darkCtx.arc(dx, dy, 34, 0, Math.PI * 2);
      darkCtx.fill();
    };
    if (room.doors.N) punchDoor(midX, ROOM_OY);
    if (room.doors.S) punchDoor(midX, ROOM_OY + ROOM_H);
    if (room.doors.W) punchDoor(ROOM_OX, midY);
    if (room.doors.E) punchDoor(ROOM_OX + ROOM_W, midY);

    ctx.drawImage(darkCanvas, 0, 0, BASE_W, BASE_H);
  }

  // Visible warm flashlight cone haze scaling smoothly with LIGHT skill tree + crank brightness!
  if (beamOn) {
    const hasUV = !!(state.upgrades && state.upgrades.uv_lens);
    const skm = getSkillMods(state);
    const len = (42 + beamStrength * 116) * (hasUV ? 1.24 : 1.0) * (skm.beamReachMul || 1.0);
    const spread = Math.min(1.15, (0.25 + beamStrength * 0.2) * (hasUV ? 1.15 : 1.0) * (skm.beamWidthMul || 1.0));
    const cone = ctx.createRadialGradient(px, py, 4, px, py, len);
    if (hasUV) {
      cone.addColorStop(0, `rgba(198, 246, 255, ${0.34 * beamStrength})`);
      cone.addColorStop(0.55, `rgba(176, 128, 255, ${0.18 * beamStrength})`);
      cone.addColorStop(1, "rgba(150, 110, 255, 0)");
    } else {
      cone.addColorStop(0, `rgba(255, 248, 198, ${0.28 * beamStrength})`);
      cone.addColorStop(0.65, `rgba(255, 236, 160, ${0.13 * beamStrength})`);
      cone.addColorStop(1, "rgba(255, 236, 160, 0)");
    }
    ctx.save();
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.arc(px, py, len, aimAngle - spread, aimAngle + spread);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Visible warm golden-cyan flashlight cone carried by the miniature poodle!
  if (state.dog && state.dog.rescued && state.dog.assistTimer > 0) {
    const dx = ROOM_OX + state.dog.x;
    const dy = ROOM_OY + state.dog.y - 4;
    const dLen = 136;
    const dSpread = 0.42;
    const dCone = ctx.createRadialGradient(dx, dy, 4, dx, dy, dLen);
    dCone.addColorStop(0, "rgba(255, 248, 190, 0.36)");
    dCone.addColorStop(0.6, "rgba(140, 244, 255, 0.14)");
    dCone.addColorStop(1, "rgba(255, 236, 160, 0)");
    ctx.save();
    ctx.fillStyle = dCone;
    ctx.beginPath();
    ctx.moveTo(dx, dy);
    ctx.arc(dx, dy, dLen, aimAngle - dSpread, aimAngle + dSpread);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawPoodleCompanion(ctx, dx, dy, dog, sprites, time, room = null, floorNum = 0, aura = null) {
  const holding = dog.assistTimer > 0;
  const key = holding
    ? (dog.dir === "left" ? "poodleLightLeft" : "poodleLightRight")
    : (dog.dir === "left" ? "poodleLeft" : "poodleRight");
  const sp = sprites.get(key, time, dog.moving ? 9.5 : 5.5);
  const hop = dog.inWater
    ? Math.sin(time * 9) * 1.4
    : (dog.moving ? Math.abs(Math.sin(time * 15)) * -2.6 : Math.sin(time * 4) * 0.5);

  // Colored Ruffles Aura Upgrade Halo + Crisp Orbiting Pixel Sparkles!
  const auraId = aura ? aura.id : "warm";
  const isSolar = auraId === "solar" || auraId === "prism";
  const gR = (holding ? 30 : 20) * (isSolar ? 1.38 : 1.0);
  const hue = (time * 95) % 360;
  const auraCol = aura && aura.rainbow
    ? `hsla(${hue.toFixed(0)}, 95%, 72%, 0.56)`
    : (aura && aura.ring) || "rgba(255, 232, 168, 0.34)";
  const g = ctx.createRadialGradient(dx, dy - 6, 2, dx, dy - 6, gR);
  g.addColorStop(0, auraCol);
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(dx - gR, dy - 6 - gR, gR * 2, gR * 2);

  if (auraId !== "warm") {
    const ringCol = aura && aura.rainbow ? `hsl(${hue.toFixed(0)}, 95%, 74%)` : aura.color;
    ctx.save();
    ctx.strokeStyle = ringCol;
    ctx.globalAlpha = 0.62 + 0.25 * Math.sin(time * 5);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(dx, dy + 4, 11 + Math.sin(time * 4) * 1.2, 4.2, 0, 0, Math.PI * 2);
    ctx.stroke();
    // 3 crisp pixel aura sparkles orbiting Ruffles!
    ctx.fillStyle = ringCol;
    for (let k = 0; k < 3; k++) {
      const a = time * 2.6 + k * 2.094;
      const sx = Math.round(dx + Math.cos(a) * 12);
      const sy = Math.round(dy - 5 + Math.sin(a * 1.4) * 5);
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.restore();
  }

  if (dog.inWater) {
    // Adorable doggy-paddle swimming pose: clip lower body under animated water ripples + paddling white paws!
    ctx.save();
    ctx.beginPath();
    ctx.rect(dx - 16, dy - 26, 32, 26);
    ctx.clip();
    drawSp(ctx, sp, Math.round(dx - spW(sp) / 2), Math.round(dy - spH(sp) + 14 + hop));
    ctx.restore();
    // Animated doggy-paddle front paws splashing foam!
    const padL = Math.sin(time * 16) * 2.2;
    const padR = Math.sin(time * 16 + Math.PI) * 2.2;
    const dirSign = dog.dir === "left" ? -1 : 1;
    ctx.fillStyle = "#f5f2eb";
    ctx.strokeStyle = "#08070f";
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.ellipse(dx + dirSign * 4.5, dy + 0.5 + padL * 0.7, 2.3, 1.5, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(dx + dirSign * 8.2, dy + 1.0 + padR * 0.7, 2.1, 1.4, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Splash droplets + expanding ripple ring
    ctx.fillStyle = "rgba(220, 254, 255, 0.92)";
    ctx.fillRect(Math.round(dx + dirSign * 9 + padL), Math.round(dy - 2 - Math.abs(padL)), 1.5, 1.5);
    ctx.fillRect(Math.round(dx + dirSign * 3 - padR), Math.round(dy - 1.5 - Math.abs(padR)), 1.5, 1.5);
    ctx.strokeStyle = "rgba(186, 252, 255, 0.88)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(dx, dy + 1.5, 9.5 + Math.sin(time * 10) * 1.8, 3.8, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    const shiver = dog.scared ? Math.sin(time * 42) * 1.6 : 0;
    drawSp(ctx, sp, Math.round(dx - spW(sp) / 2 + shiver), Math.round(dy - spH(sp) + 9 + hop));
    // Visible shivering panic cue when a Tremors Graboid is in the room!
    if (dog.scared) {
      ctx.save();
      ctx.strokeStyle = "#ff5c72";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(dx - 11, dy - 12); ctx.lineTo(dx - 14, dy - 14);
      ctx.moveTo(dx + 11, dy - 12); ctx.lineTo(dx + 14, dy - 14);
      ctx.stroke();
      ctx.font = "bold 5.8px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(18, 4, 8, 0.88)";
      ctx.fillRect(Math.round(dx - 34), Math.round(dy - 31), 68, 9);
      ctx.fillStyle = Math.floor(time * 8) % 2 === 0 ? "#ffe866" : "#ff687c";
      ctx.fillText("TAP RUFFLES: PICK UP!", Math.round(dx), Math.round(dy - 24.5));
      ctx.restore();
    }
  }

  // Adorable Floor-Themed Pixel Hat / Accessory perched right on the Poodle's head!
  const hx = Math.round(dx + (dog.dir === "left" ? -2.5 : 2.5));
  const hy = Math.round(dy - 14.5 + hop + (dog.inWater ? 4 : 0));
  const spec = room && room.specialRoom;
  const th = room && room.theme;
  if (spec === "navarre_beach") {
    ctx.fillStyle = "#101624";
    ctx.fillRect(hx - 4, hy + 2.5, 3.2, 2.2);
    ctx.fillRect(hx + 0.8, hy + 2.5, 3.2, 2.2);
    ctx.fillStyle = "#5cf0e0";
    ctx.fillRect(hx - 3.5, hy + 2.8, 1.5, 1);
    ctx.fillRect(hx + 1.3, hy + 2.8, 1.5, 1);
  } else if (spec === "anime_shrine") {
    ctx.fillStyle = "#7c36ee";
    ctx.fillRect(hx - 4, hy - 1, 8, 2.4);
    ctx.beginPath(); ctx.moveTo(hx - 1.5, hy - 1); ctx.lineTo(hx, hy - 5.5); ctx.lineTo(hx + 1.5, hy - 1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#48ff68";
    ctx.fillRect(hx - 0.8, hy - 3.5, 1.6, 2.5);
  } else if (spec === "bright_oaks") {
    ctx.fillStyle = "#e03848";
    ctx.fillRect(hx - 3.5, hy - 2.5, 7, 3);
    ctx.fillRect(hx + (dog.dir === "left" ? -5.5 : 1.5), hy - 0.5, 4, 1.4);
  } else if (th === THEME_FAMILIES.ARCADE || th === THEME_FAMILIES.PLAYPLACE) {
    ctx.fillStyle = "#ff5ce8";
    ctx.beginPath(); ctx.moveTo(hx - 3.5, hy + 0.5); ctx.lineTo(hx, hy - 6); ctx.lineTo(hx + 3.5, hy + 0.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffe848";
    ctx.fillRect(hx - 1, hy - 7, 2, 2);
  } else if (th === THEME_FAMILIES.PIPES || (room && room.mode === "sidescroll")) {
    ctx.fillStyle = "#ffe238";
    ctx.fillRect(hx - 4, hy - 3, 8, 3.2);
    ctx.fillRect(hx - 5, hy - 0.5, 10, 1.4);
  } else if (th === THEME_FAMILIES.HOTEL) {
    ctx.fillStyle = "#b81d38";
    ctx.fillRect(hx - 3.5, hy - 3, 7, 3.5);
    ctx.fillStyle = "#ffe266";
    ctx.fillRect(hx - 3.5, hy - 0.4, 7, 1);
  } else if (th === THEME_FAMILIES.MEADOW || th === THEME_FAMILIES.COURTYARD) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(hx - 2.5, hy - 3, 5, 3);
    ctx.fillStyle = "#ffe238";
    ctx.fillRect(hx - 1, hy - 2.2, 2, 1.5);
  } else if (th === THEME_FAMILIES.MOONLIT || floorNum >= 15) {
    ctx.fillStyle = "#5ceeff";
    ctx.fillRect(hx - 4, hy + 2, 8, 2.2);
  }

  if (dog.bubbleTimer > 0 && dog.bubbleText) {
    ctx.save();
    ctx.font = "bold 6.5px monospace";
    ctx.textAlign = "center";
    const w = ctx.measureText(dog.bubbleText).width + 8;
    const bx = Math.round(dx - w / 2 + (dog.dir === "right" ? 6 : -6));
    const by = Math.round(dy - 29);
    ctx.fillStyle = "rgba(8, 6, 18, 0.86)";
    ctx.fillRect(bx, by, Math.round(w), 9);
    ctx.strokeStyle = holding ? "#ffe866" : "#8cf6ff";
    ctx.lineWidth = 0.8;
    ctx.strokeRect(bx + 0.5, by + 0.5, Math.round(w) - 1, 8);
    ctx.fillStyle = holding ? "#fff4a8" : "#c8f8ff";
    ctx.fillText(dog.bubbleText, Math.round(bx + w / 2), by + 6.5);
    ctx.restore();
  }
}

// 50x High-Fidelity 2D Side-Scroller Cylindrical Silo Shaft Renderer!
// Features curved concrete cylinder depth, riveted ring girders, recessed barred
// maintenance alcoves, 3D-shaded industrial pipes with gauges & valve wheels,
// sagging catenary cables, volumetric skylight rays, caged bulkhead lamps,
// truss-braced catwalks with guardrails, shadowed 3D ladders, dripping water
// droplets, and live lamp reflections across the flooded lower basin!
function renderSideScrollSiloLayer(ctx, room, time, sprites, state, offsetX = 0, offsetY = 0) {
  const pal = room.palette;
  const cfg = state && state.dungeon && state.dungeon.levelConfig;
  const lvlCode = (cfg && cfg.code) || "LV02";
  const lvlName = (cfg && cfg.name) || "VERTICAL SHAFT";
  const style = room.siloStyle || "pipe_silo";
  ctx.save();
  ctx.translate(Math.round(offsetX), Math.round(offsetY));

  // Outer themed architectural framing around the 2D side-view viewport
  ctx.fillStyle = pal.outerBg || "#080a10";
  ctx.fillRect(0, 0, BASE_W, BASE_H);

  const frameGrad = ctx.createLinearGradient(0, 8, 0, BASE_H - 8);
  frameGrad.addColorStop(0, pal.wallFace || "#242b38");
  frameGrad.addColorStop(0.5, pal.wallDark || "#151922");
  frameGrad.addColorStop(1, pal.outerBg || "#0d1018");
  ctx.fillStyle = frameGrad;
  ctx.fillRect(10, 8, BASE_W - 20, BASE_H - 16);

  // Border rivets / trim dots matching level palette
  ctx.fillStyle = pal.wallTrim || "#3c4658";
  ctx.globalAlpha = 0.45;
  for (let rx = 18; rx < BASE_W - 14; rx += 18) {
    ctx.fillRect(rx, 12, 2, 2);
    ctx.fillRect(rx, BASE_H - 14, 2, 2);
  }
  for (let ry = 22; ry < BASE_H - 18; ry += 18) {
    ctx.fillRect(14, ry, 2, 2);
    ctx.fillRect(BASE_W - 16, ry, 2, 2);
  }
  ctx.globalAlpha = 1;

  // Clip all interior shaft art cleanly inside ROOM_OX..ROOM_W × ROOM_OY..ROOM_H
  ctx.save();
  ctx.beginPath();
  ctx.rect(ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);
  ctx.clip();

  // 1. BIOME-MATCHED 2D SIDE-VIEW BACKDROP (6 DISTINCT PLATFORMER ARCHITECTURES!)
  if (style === "warehouse_racks") {
    // Warehouse / Lobby / Office / Carrier Racking Bay!
    const bg = ctx.createLinearGradient(0, ROOM_OY, 0, ROOM_OY + ROOM_H);
    bg.addColorStop(0, pal.wallFace);
    bg.addColorStop(0.55, pal.wallDark);
    bg.addColorStop(1, pal.outerBg);
    ctx.fillStyle = bg;
    ctx.fillRect(ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);
    // Vertical pallet-rack steel uprights & horizontal shelf crossbars in background
    ctx.fillStyle = "rgba(18, 22, 32, 0.35)";
    for (let x = ROOM_OX + 22; x < ROOM_OX + ROOM_W; x += 52) {
      ctx.fillRect(x, ROOM_OY, 5, ROOM_H);
      ctx.fillStyle = "rgba(255, 224, 120, 0.14)";
      ctx.fillRect(x + 1, ROOM_OY, 1.5, ROOM_H);
      ctx.fillStyle = "rgba(18, 22, 32, 0.35)";
    }
    // Overhead buzzing fluorescent light troughs!
    for (let lx = ROOM_OX + 26; lx < ROOM_OX + ROOM_W - 26; lx += 82) {
      ctx.fillStyle = "#fff8d6";
      ctx.fillRect(lx, ROOM_OY + 6, 46, 3.5);
      const lg = ctx.createLinearGradient(0, ROOM_OY + 8, 0, ROOM_OY + 92);
      lg.addColorStop(0, "rgba(255, 248, 200, 0.22)");
      lg.addColorStop(1, "rgba(255, 248, 200, 0)");
      ctx.fillStyle = lg;
      ctx.fillRect(lx - 12, ROOM_OY + 9, 70, 84);
    }
    // Stacked background storage crates & sector stencil
    ctx.fillStyle = "rgba(140, 102, 56, 0.34)";
    ctx.fillRect(ROOM_OX + 36, ROOM_OY + 116, 28, 22);
    ctx.fillRect(ROOM_OX + 232, ROOM_OY + 112, 34, 26);
    ctx.strokeStyle = "rgba(240, 202, 122, 0.28)";
    ctx.strokeRect(ROOM_OX + 36.5, ROOM_OY + 116.5, 27, 21);
    ctx.strokeRect(ROOM_OX + 232.5, ROOM_OY + 112.5, 33, 25);
  } else if (style === "hotel_atrium") {
    // Terror Hotel / Apartments / Attic Multi-Story Grand Atrium!
    const bg = ctx.createLinearGradient(0, ROOM_OY, 0, ROOM_OY + ROOM_H);
    bg.addColorStop(0, pal.wallFace);
    bg.addColorStop(0.6, pal.wallDark);
    bg.addColorStop(1, "#180b10");
    ctx.fillStyle = bg;
    ctx.fillRect(ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);
    // Damask vertical wallpaper stripes + gilded molding bands
    ctx.fillStyle = "rgba(255, 214, 130, 0.08)";
    for (let x = ROOM_OX + 8; x < ROOM_OX + ROOM_W; x += 16) {
      ctx.fillRect(x, ROOM_OY, 5, ROOM_H);
    }
    ctx.fillStyle = "rgba(242, 198, 102, 0.26)";
    ctx.fillRect(ROOM_OX, ROOM_OY + 42, ROOM_W, 2);
    ctx.fillRect(ROOM_OX, ROOM_OY + 102, ROOM_W, 2);
    ctx.fillRect(ROOM_OX, ROOM_OY + 158, ROOM_W, 2);
    // Twin hanging golden chandeliers with warm radial glow!
    for (const cx of [ROOM_OX + 84, ROOM_OX + ROOM_W - 84]) {
      const cy = ROOM_OY + 28;
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 52);
      g.addColorStop(0, "rgba(255, 232, 148, 0.45)");
      g.addColorStop(1, "rgba(255, 192, 82, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(cx - 52, cy - 28, 104, 80);
      ctx.fillStyle = "#d9a43c";
      ctx.fillRect(cx - 1, ROOM_OY, 2, 22);
      ctx.fillRect(cx - 14, cy - 4, 28, 3);
      ctx.fillStyle = "#fff6c4";
      ctx.fillRect(cx - 12, cy - 7, 3, 4);
      ctx.fillRect(cx - 1.5, cy - 8, 3, 5);
      ctx.fillRect(cx + 9, cy - 7, 3, 4);
    }
  } else if (style === "aquatic_tower") {
    // Poolrooms / Thalassophobia / Paradise Tile Diving Tower & Waterfalls!
    const bg = ctx.createLinearGradient(0, ROOM_OY, 0, ROOM_OY + ROOM_H);
    bg.addColorStop(0, pal.wallTop || "#76d4dc");
    bg.addColorStop(0.5, pal.wallFace || "#3e8b9c");
    bg.addColorStop(1, pal.waterDeep || "#113b4d");
    ctx.fillStyle = bg;
    ctx.fillRect(ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);
    // Crisp ceramic subway-tile wall grid
    ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = 0.8;
    for (let x = ROOM_OX; x < ROOM_OX + ROOM_W; x += 18) {
      ctx.beginPath(); ctx.moveTo(x, ROOM_OY); ctx.lineTo(x, ROOM_OY + ROOM_H); ctx.stroke();
    }
    for (let y = ROOM_OY; y < ROOM_OY + ROOM_H; y += 14) {
      ctx.beginPath(); ctx.moveTo(ROOM_OX, y); ctx.lineTo(ROOM_OX + ROOM_W, y); ctx.stroke();
    }
    // Animated cascading waterfall ribbons shimmering down the back tile wall!
    for (const wx of [ROOM_OX + 72, ROOM_OX + ROOM_W - 88]) {
      ctx.fillStyle = "rgba(176, 252, 255, 0.24)";
      ctx.fillRect(wx, ROOM_OY + 12, 18, ROOM_H - 28);
      ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
      for (let k = 0; k < 7; k++) {
        const fy = ROOM_OY + 14 + ((time * 52 + k * 28) % (ROOM_H - 36));
        ctx.fillRect(wx + 3 + (k % 3) * 4, fy, 2.5, 10);
      }
    }
  } else if (style === "cavern_shaft") {
    // Lights Out / Cave Systems / Altered Topography Subterranean Mine Shaft!
    const bg = ctx.createLinearGradient(0, ROOM_OY, 0, ROOM_OY + ROOM_H);
    bg.addColorStop(0, "#12161b");
    bg.addColorStop(0.5, pal.wallDark || "#1b2024");
    bg.addColorStop(1, "#07090d");
    ctx.fillStyle = bg;
    ctx.fillRect(ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);
    // Hanging jagged ceiling stalactites
    ctx.fillStyle = "#2b333a";
    for (let sx = ROOM_OX + 12; sx < ROOM_OX + ROOM_W - 12; sx += 26) {
      const sh = 14 + ((sx * 7) % 18);
      ctx.beginPath();
      ctx.moveTo(sx, ROOM_OY);
      ctx.lineTo(sx + 14, ROOM_OY);
      ctx.lineTo(sx + 7, ROOM_OY + sh);
      ctx.closePath();
      ctx.fill();
    }
    // Heavy timber mine-shaft vertical beams + bioluminescent glowing crystal clusters!
    ctx.fillStyle = "#4d321c";
    ctx.fillRect(ROOM_OX + 16, ROOM_OY, 8, ROOM_H);
    ctx.fillRect(ROOM_OX + ROOM_W - 24, ROOM_OY, 8, ROOM_H);
    for (const [cx, cy, col] of [[68, 66, "#6cffb4"], [242, 74, "#b878ff"], [156, 134, "#5ceeff"]]) {
      const g = ctx.createRadialGradient(ROOM_OX + cx, ROOM_OY + cy, 2, ROOM_OX + cx, ROOM_OY + cy, 34);
      g.addColorStop(0, col + "66");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(ROOM_OX + cx - 34, ROOM_OY + cy - 34, 68, 68);
      ctx.fillStyle = col;
      ctx.fillRect(ROOM_OX + cx - 3, ROOM_OY + cy - 6, 3, 10);
      ctx.fillRect(ROOM_OX + cx + 1, ROOM_OY + cy - 3, 3, 7);
    }
  } else if (style === "whimsy_climb") {
    // Barn Rafters (LV10) / Fire-Escape (LV09/11) / Matrix Grid (LV12) / Sci-Fi (LV15) / Jungle Gym (LV18)!
    const bg = ctx.createLinearGradient(0, ROOM_OY, 0, ROOM_OY + ROOM_H);
    bg.addColorStop(0, pal.wallTop || "#3b4264");
    bg.addColorStop(0.55, pal.wallFace || "#252a45");
    bg.addColorStop(1, pal.wallDark || "#121526");
    ctx.fillStyle = bg;
    ctx.fillRect(ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);
    // Bold geometric accent stripes/grid matching the level's trim color
    ctx.strokeStyle = pal.wallTrim || "#3cf2ff";
    ctx.globalAlpha = 0.24;
    ctx.lineWidth = 1.2;
    for (let x = ROOM_OX + 20; x < ROOM_OX + ROOM_W; x += 28) {
      ctx.beginPath(); ctx.moveTo(x, ROOM_OY); ctx.lineTo(x, ROOM_OY + ROOM_H); ctx.stroke();
    }
    for (let y = ROOM_OY + 24; y < ROOM_OY + ROOM_H; y += 28) {
      ctx.beginPath(); ctx.moveTo(ROOM_OX, y); ctx.lineTo(ROOM_OX + ROOM_W, y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // Glowing skylight / neon arches across upper wall
    const glowCol = pal.doorGlow || "#ffe87a";
    for (const ax of [ROOM_OX + 78, ROOM_OX + ROOM_W - 78]) {
      const ag = ctx.createRadialGradient(ax, ROOM_OY + 32, 3, ax, ROOM_OY + 32, 48);
      ag.addColorStop(0, glowCol + "55");
      ag.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = ag;
      ctx.fillRect(ax - 48, ROOM_OY, 96, 80);
    }
  } else {
    // Default PIPE SILO (LV02 Pipe Dreams / LV03 Electrical Station): 50x Curved 3D Concrete Cylinder!
    const cylGrad = ctx.createLinearGradient(ROOM_OX, 0, ROOM_OX + ROOM_W, 0);
    cylGrad.addColorStop(0.00, "#0b0f17");
    cylGrad.addColorStop(0.14, "#1d2432");
    cylGrad.addColorStop(0.36, "#2e3748");
    cylGrad.addColorStop(0.50, "#384356");
    cylGrad.addColorStop(0.64, "#2d3646");
    cylGrad.addColorStop(0.86, "#1b212e");
    cylGrad.addColorStop(1.00, "#0a0d15");
    ctx.fillStyle = cylGrad;
    ctx.fillRect(ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);
  }

  // Stenciled level code & room name watermark in the shaft center (unique per level!)
  ctx.save();
  ctx.font = "bold 18px monospace";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255, 232, 168, 0.16)";
  ctx.fillText(lvlCode, ROOM_OX + ROOM_W / 2, ROOM_OY + 76);
  ctx.font = "bold 6px monospace";
  ctx.fillStyle = "rgba(232, 240, 255, 0.24)";
  ctx.fillText(lvlName.slice(0, 24), ROOM_OX + ROOM_W / 2, ROOM_OY + 85);
  ctx.restore();

  // Pipe-Silo specific heavy industrial background hardware (ONLY in pipe_silo so other levels stay super distinct!)
  if (style === "pipe_silo") {

  // Subtle depth vertical vignette (brighter skylight top, moody damp bottom)
  const vShade = ctx.createLinearGradient(0, ROOM_OY, 0, ROOM_OY + ROOM_H);
  vShade.addColorStop(0, "rgba(255, 232, 178, 0.08)");
  vShade.addColorStop(0.45, "rgba(0, 0, 0, 0)");
  vShade.addColorStop(1, "rgba(4, 10, 18, 0.48)");
  ctx.fillStyle = vShade;
  ctx.fillRect(ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);

  // 2. CONCRETE FORMWORK SEAMS, TIE-BOLTS & WEATHERED WATER/RUST STREAKS
  for (let y = ROOM_OY + 24; y < ROOM_OY + ROOM_H; y += 26) {
    ctx.fillStyle = "rgba(8, 10, 16, 0.45)";
    ctx.fillRect(ROOM_OX, y, ROOM_W, 1.5);
    ctx.fillStyle = "rgba(160, 182, 212, 0.10)";
    ctx.fillRect(ROOM_OX, y + 1.5, ROOM_W, 1);
    // Concrete tie-rod bolt dimples along each pour seam
    ctx.fillStyle = "rgba(10, 13, 20, 0.55)";
    for (let bx = ROOM_OX + 16; bx < ROOM_OX + ROOM_W; bx += 32) {
      ctx.fillRect(bx, y + 6, 2, 2);
    }
  }
  // Vertical cylindrical concrete segment joints + rust/moisture drip streaks
  const ribXs = [36, 84, 132, 180, 228, 276];
  for (let i = 0; i < ribXs.length; i++) {
    const rx = ROOM_OX + ribXs[i];
    ctx.fillStyle = "rgba(8, 11, 18, 0.38)";
    ctx.fillRect(rx, ROOM_OY, 3, ROOM_H);
    ctx.fillStyle = "rgba(155, 178, 210, 0.11)";
    ctx.fillRect(rx + 3, ROOM_OY, 1.5, ROOM_H);
    // Subtle vertical rust/damp stain weeping down from upper seams
    const stainGrad = ctx.createLinearGradient(0, ROOM_OY + 20, 0, ROOM_OY + 110 + (i % 3) * 28);
    stainGrad.addColorStop(0, i % 2 === 0 ? "rgba(138, 72, 36, 0.24)" : "rgba(18, 34, 42, 0.28)");
    stainGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = stainGrad;
    ctx.fillRect(rx - 3, ROOM_OY + 20, 8, 95 + (i % 3) * 28);
  }

  // 3. WEAKENED STENCILED INDUSTRIAL SILO SECTOR MARKINGS ON CONCRETE WALL!
  ctx.save();
  ctx.fillStyle = "rgba(232, 184, 72, 0.16)";
  ctx.fillRect(ROOM_OX + 124, ROOM_OY + 54, 64, 3);
  ctx.fillRect(ROOM_OX + 124, ROOM_OY + 88, 64, 2);
  ctx.font = "bold 20px monospace";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(242, 206, 114, 0.16)";
  ctx.fillText(lvlCode, ROOM_OX + ROOM_W / 2, ROOM_OY + 77);
  ctx.font = "bold 6px monospace";
  ctx.fillStyle = "rgba(220, 232, 250, 0.22)";
  ctx.fillText("SILO SHAFT // SECTOR-09", ROOM_OX + ROOM_W / 2, ROOM_OY + 85);
  ctx.restore();

  // 4. DEEP RECESSED ARCHED VENTILATION & MAINTENANCE ALCOVES (PARALLAX DEPTH!)
  const drawRecessedBay = (bx, by, bw, bh, glowColor) => {
    ctx.fillStyle = "#080b12";
    ctx.fillRect(bx, by, bw, bh);
    // Distant deep glow behind vent bars
    const bg = ctx.createRadialGradient(bx + bw / 2, by + bh * 0.45, 2, bx + bw / 2, by + bh * 0.45, bw * 0.75);
    bg.addColorStop(0, glowColor);
    bg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = bg;
    ctx.fillRect(bx, by, bw, bh);
    // Slowly spinning exhaust fan blades inside dark alcove!
    ctx.save();
    ctx.translate(bx + bw / 2, by + bh / 2);
    ctx.rotate(time * 0.9 + bx * 0.05);
    ctx.fillStyle = "rgba(24, 32, 46, 0.78)";
    for (let b = 0; b < 4; b++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillRect(-2, -bh * 0.42, 4, bh * 0.42);
    }
    ctx.restore();
    // Heavy steel security grate bars
    ctx.fillStyle = "#1b2230";
    for (let gx = bx + 4; gx < bx + bw; gx += 5) ctx.fillRect(gx, by, 1.5, bh);
    ctx.fillRect(bx, by + bh / 2, bw, 1.5);
    // Beveled concrete frame around alcove
    ctx.strokeStyle = "#48566e";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
  };
  drawRecessedBay(ROOM_OX + 44, ROOM_OY + 58, 34, 28, "rgba(48, 178, 210, 0.22)");
  drawRecessedBay(ROOM_OX + ROOM_W - 78, ROOM_OY + 58, 34, 28, "rgba(255, 168, 72, 0.20)");
  drawRecessedBay(ROOM_OX + 138, ROOM_OY + 112, 36, 26, "rgba(56, 198, 220, 0.18)");

  // 5. 3D-SHADED HEAVY INDUSTRIAL PIPES, FLANGES, RED VALVES & PRESSURE GAUGES!
  const drawVertPipe = (px, py0, py1, pw, baseCol, hiCol, shCol) => {
    ctx.fillStyle = "rgba(5, 7, 12, 0.46)";
    ctx.fillRect(px + 3, py0, pw, py1 - py0); // cast shadow
    ctx.fillStyle = baseCol;
    ctx.fillRect(px, py0, pw, py1 - py0);
    ctx.fillStyle = hiCol;
    ctx.fillRect(px + 1.5, py0, Math.max(1.5, pw * 0.26), py1 - py0);
    ctx.fillStyle = shCol;
    ctx.fillRect(px + pw - Math.max(2, pw * 0.3), py0, Math.max(2, pw * 0.3), py1 - py0);
    // Bolted flange joints every 34px
    for (let fy = py0 + 18; fy < py1 - 12; fy += 34) {
      ctx.fillStyle = shCol;
      ctx.fillRect(px - 2, fy, pw + 4, 4);
      ctx.fillStyle = hiCol;
      ctx.fillRect(px - 2, fy, pw + 4, 1.2);
    }
  };
  const drawHorizPipe = (px0, px1, py, ph, baseCol, hiCol, shCol) => {
    ctx.fillStyle = "rgba(5, 7, 12, 0.42)";
    ctx.fillRect(px0, py + 3, px1 - px0, ph);
    ctx.fillStyle = baseCol;
    ctx.fillRect(px0, py, px1 - px0, ph);
    ctx.fillStyle = hiCol;
    ctx.fillRect(px0, py + 1, px1 - px0, Math.max(1.5, ph * 0.28));
    ctx.fillStyle = shCol;
    ctx.fillRect(px0, py + ph - 2, px1 - px0, 2);
  };
  drawVertPipe(ROOM_OX + 14, ROOM_OY, ROOM_OY + ROOM_H - 18, 9, "#7d4a30", "#c27a52", "#3b1f12");
  drawVertPipe(ROOM_OX + 26, ROOM_OY, ROOM_OY + ROOM_H - 18, 5, "#3b6e68", "#6fb8ae", "#193632");
  drawVertPipe(ROOM_OX + ROOM_W - 24, ROOM_OY, ROOM_OY + ROOM_H - 18, 9, "#7d4a30", "#c27a52", "#3b1f12");
  drawVertPipe(ROOM_OX + ROOM_W - 33, ROOM_OY, ROOM_OY + ROOM_H - 18, 5, "#4c5b70", "#8da2bd", "#222936");
  drawHorizPipe(ROOM_OX, ROOM_OX + ROOM_W, ROOM_OY + 16, 6, "#455366", "#8399b5", "#1c222e");
  drawHorizPipe(ROOM_OX, ROOM_OX + ROOM_W, ROOM_OY + 164, 7, "#6b4330", "#b07454", "#2e1a10");

  // Red industrial valve wheels & ticking pressure gauges!
  const drawValve = (vx, vy) => {
    ctx.strokeStyle = "#d93628";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(vx, vy, 5.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#ff7864";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(vx - 5, vy); ctx.lineTo(vx + 5, vy);
    ctx.moveTo(vx, vy - 5); ctx.lineTo(vx, vy + 5);
    ctx.stroke();
  };
  drawValve(ROOM_OX + 18.5, ROOM_OY + 118);
  drawValve(ROOM_OX + ROOM_W - 19.5, ROOM_OY + 118);

  const drawGauge = (gx, gy, speed) => {
    ctx.fillStyle = "#222834";
    ctx.beginPath(); ctx.arc(gx, gy, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f2eedc";
    ctx.beginPath(); ctx.arc(gx, gy, 4.2, 0, Math.PI * 2); ctx.fill();
    const ang = -2.2 + (Math.sin(time * speed + gx) * 0.5 + 0.5) * 2.0;
    ctx.strokeStyle = "#e02b24";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + Math.cos(ang) * 3.4, gy + Math.sin(ang) * 3.4);
    ctx.stroke();
  };
  drawGauge(ROOM_OX + 102, ROOM_OY + 167, 1.8);
  drawGauge(ROOM_OX + ROOM_W - 102, ROOM_OY + 167, 2.3);

  // Sagging overhead catenary cables across upper shaft
  ctx.strokeStyle = "rgba(14, 18, 28, 0.72)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(ROOM_OX + 20, ROOM_OY + 22);
  ctx.quadraticCurveTo(ROOM_OX + 115, ROOM_OY + 46, ROOM_OX + 200, ROOM_OY + 22);
  ctx.moveTo(ROOM_OX + 120, ROOM_OY + 22);
  ctx.quadraticCurveTo(ROOM_OX + 220, ROOM_OY + 44, ROOM_OX + ROOM_W - 20, ROOM_OY + 22);
  ctx.stroke();

  // 6. VOLUMETRIC SKYLIGHT SHAFTS & CAGED INDUSTRIAL BULKHEAD LAMPS!
  const lampFlick = Math.sin(time * 27) > 0.95 ? 0.42 : 0.92;
  const shaftBeam = ctx.createLinearGradient(ROOM_OX + 110, ROOM_OY, ROOM_OX + 180, ROOM_OY + ROOM_H);
  shaftBeam.addColorStop(0, "rgba(255, 238, 178, 0.16)");
  shaftBeam.addColorStop(0.65, "rgba(182, 232, 255, 0.06)");
  shaftBeam.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = shaftBeam;
  ctx.beginPath();
  ctx.moveTo(ROOM_OX + 120, ROOM_OY);
  ctx.lineTo(ROOM_OX + 192, ROOM_OY);
  ctx.lineTo(ROOM_OX + 242, ROOM_OY + ROOM_H);
  ctx.lineTo(ROOM_OX + 82, ROOM_OY + ROOM_H);
  ctx.closePath();
  ctx.fill();

  const drawCagedLamp = (lx, ly, warmth = "amber") => {
    const rad = warmth === "amber" ? 56 : 44;
    const lg = ctx.createRadialGradient(lx, ly + 2, 2, lx, ly + 4, rad);
    if (warmth === "amber") {
      lg.addColorStop(0, `rgba(255, 236, 152, ${0.46 * lampFlick})`);
      lg.addColorStop(0.45, `rgba(255, 184, 84, ${0.18 * lampFlick})`);
      lg.addColorStop(1, "rgba(255, 160, 64, 0)");
    } else {
      lg.addColorStop(0, "rgba(128, 248, 255, 0.34)");
      lg.addColorStop(0.5, "rgba(56, 198, 232, 0.12)");
      lg.addColorStop(1, "rgba(56, 198, 232, 0)");
    }
    ctx.fillStyle = lg;
    ctx.fillRect(lx - rad, ly - rad, rad * 2, rad * 2);
    // Steel housing + glowing bulb + wire cage bars
    ctx.fillStyle = "#2b3444";
    ctx.fillRect(lx - 6, ly - 3, 12, 7);
    ctx.fillStyle = warmth === "amber" ? "#fff6c2" : "#b8fcff";
    ctx.fillRect(lx - 4, ly - 1.5, 8, 4);
    ctx.fillStyle = "rgba(26, 32, 44, 0.65)";
    ctx.fillRect(lx - 2, ly - 2, 1, 5);
    ctx.fillRect(lx + 1.5, ly - 2, 1, 5);
  };
  drawCagedLamp(ROOM_OX + 68, ROOM_OY + 32, "amber");
  drawCagedLamp(ROOM_OX + ROOM_W - 68, ROOM_OY + 32, "amber");
  drawCagedLamp(ROOM_OX + 72, ROOM_OY + 122, "amber");
  drawCagedLamp(ROOM_OX + ROOM_W - 72, ROOM_OY + 122, "cyan");

  // 7. ANIMATED PRESSURIZED STEAM JETS & DRIPPING WATER DROPLETS!
  const steamPulse = Math.max(0, Math.sin(time * 2.1));
  if (steamPulse > 0.15) {
    for (let i = 0; i < 6; i++) {
      const t = ((time * 0.9 + i * 0.18) % 1);
      const sx = ROOM_OX + 22 + t * 44;
      const sy = ROOM_OY + 116 - t * 20 + Math.sin(time * 6 + i) * 2.5;
      ctx.fillStyle = `rgba(224, 242, 255, ${(1 - t) * 0.24 * steamPulse})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.5 + t * 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Dripping droplets falling from upper center bridge into the flooded lower basin!
  for (let d = 0; d < 2; d++) {
    const dropPhase = (time * 0.72 + d * 0.5) % 1;
    const dx = ROOM_OX + 118 + d * 76;
    const dy = ROOM_OY + 104 + dropPhase * 88;
    if (dropPhase < 0.92) {
      ctx.fillStyle = "rgba(164, 248, 255, 0.78)";
      ctx.fillRect(dx, dy, 1.5, 4);
    } else {
      const rr = (dropPhase - 0.92) * 140;
      ctx.strokeStyle = `rgba(182, 252, 255, ${(1 - dropPhase) * 8})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(dx, ROOM_OY + ROOM_H - 22, rr, rr * 0.35, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  } // end pipe_silo industrial backdrop block

  // 8. SUBMARINE-STYLE STEEL BULKHEAD AIRLOCK DOORS & ILLUMINATED HATCHES!
  const groundY = ROOM_H - 22;
  const drawBulkheadDoor = (x, y, w, h, label, orient = "side") => {
    const p = 0.78 + 0.22 * Math.sin(time * 3.6);
    // Warm portal spill light into the silo
    const gx = x + w / 2;
    const gy = y + h / 2;
    const g = ctx.createRadialGradient(gx, gy, 3, gx, gy, 36);
    g.addColorStop(0, `rgba(255, 224, 128, ${0.42 * p})`);
    g.addColorStop(1, "rgba(255, 190, 84, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(gx - 36, gy - 36, 72, 72);

    // Heavy riveted bulkhead door casing
    ctx.fillStyle = "#2b3444";
    ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
    ctx.strokeStyle = "#7a8ea8";
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 2.5, y - 2.5, w + 5, h + 5);

    // Luminous amber doorway interior
    const dGrad = ctx.createLinearGradient(x, y, x, y + h);
    dGrad.addColorStop(0, "#fff2b2");
    dGrad.addColorStop(0.55, "#ffb848");
    dGrad.addColorStop(1, "#3b2310");
    ctx.fillStyle = dGrad;
    ctx.fillRect(x, y, w, h);

    // Glowing green status LED above bulkhead!
    ctx.fillStyle = "#4cff8e";
    ctx.fillRect(Math.round(gx - 2), Math.round(y - 6), 4, 2.5);

    if (label) {
      ctx.font = "bold 5.8px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(8, 10, 18, 0.78)";
      ctx.fillRect(Math.round(gx - 15), Math.round(orient === "top" ? y + h + 2 : y - 14), 30, 7.5);
      ctx.fillStyle = "#ffe894";
      ctx.fillText(label, Math.round(gx), Math.round(orient === "top" ? y + h + 8 : y - 8));
    }
  };
  if (room.doors.W) drawBulkheadDoor(ROOM_OX - 2, ROOM_OY + groundY - 32, 10, 32, "EXIT");
  if (room.doors.E) drawBulkheadDoor(ROOM_OX + ROOM_W - 8, ROOM_OY + groundY - 32, 10, 32, "EXIT");
  if (room.doors.N) drawBulkheadDoor(ROOM_OX + 140, ROOM_OY, 32, 9, "HATCH", "top");
  if (room.doors.S) drawBulkheadDoor(ROOM_OX + ROOM_W / 2 - 16, ROOM_OY + groundY - 1, 32, 9, "[S] OUT");

  // 9. 50x DETAILED 3D STEEL TRUSS CATWALKS WITH SAFETY GUARDRAILS!
  for (const plat of room.platforms || []) {
    const px = ROOM_OX + plat.x;
    const py = ROOM_OY + plat.y;

    if (!plat.solidFloor) {
      // Industrial safety guardrail posts & dual cable rails behind the player!
      ctx.strokeStyle = "rgba(130, 152, 182, 0.52)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px + 2, py - 10); ctx.lineTo(px + plat.w - 2, py - 10);
      ctx.moveTo(px + 2, py - 5);  ctx.lineTo(px + plat.w - 2, py - 5);
      ctx.stroke();
      ctx.fillStyle = "rgba(110, 130, 158, 0.68)";
      for (let gx = px + 3; gx <= px + plat.w - 3; gx += 22) {
        ctx.fillRect(gx, py - 10, 1.5, 10);
      }

      // Cast drop shadow beneath catwalk truss
      ctx.fillStyle = "rgba(4, 6, 12, 0.45)";
      ctx.fillRect(px + 2, py + plat.h, plat.w - 4, 5);

      // Platform body colored to match this level's architectural biome!
      const platFill =
        style === "hotel_atrium" ? "#5e222e" :
        style === "aquatic_tower" ? "#286e80" :
        style === "cavern_shaft" ? "#453326" :
        style === "warehouse_racks" ? "#3b4452" :
        style === "whimsy_climb" ? (pal.wallFace || "#3c3456") : "#263040";
      const platTop =
        style === "hotel_atrium" ? "#f0c864" :
        style === "aquatic_tower" ? "#aef6ff" :
        style === "cavern_shaft" ? "#9e8568" :
        style === "whimsy_climb" ? (pal.wallTrim || "#7cf6ff") : "#a8bedb";
      ctx.fillStyle = platFill;
      ctx.fillRect(px, py, plat.w, plat.h);
      ctx.strokeStyle = style === "hotel_atrium" ? "#d9a23c" : style === "aquatic_tower" ? "#72dce8" : "#536580";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let tx = px + 2; tx < px + plat.w - 6; tx += 10) {
        ctx.moveTo(tx, py + plat.h - 1);
        ctx.lineTo(tx + 5, py + 2);
        ctx.lineTo(tx + 10, py + plat.h - 1);
      }
      ctx.stroke();

      // Metallic / trimmed top deck + crisp bevel highlight
      ctx.fillStyle = platTop;
      ctx.fillRect(px, py, plat.w, 2);
      ctx.fillStyle = "#3a485e";
      for (let dx = px + 3; dx < px + plat.w - 3; dx += 6) {
        ctx.fillRect(dx, py + 0.5, 2, 1);
      }
      // Subtle weathered industrial caution stripe trim on outer ends
      ctx.fillStyle = plat.springVault ? "#68f4ff" : "#e8b43c";
      ctx.fillRect(px + 1, py + 2, 8, 2);
      ctx.fillRect(px + plat.w - 9, py + 2, 8, 2);
      ctx.fillStyle = "#161b24";
      ctx.fillRect(px, py + plat.h - 1.5, plat.w, 1.5);

      // Animal Well style teaser badge for the Spring Boots Secret Loft!
      if (plat.springVault) {
        const hasBoots = !!(state && state.upgrades && state.upgrades.spring_boots);
        const tag = hasBoots ? "DOUBLE-JUMP VAULT!" : "NEED SPRING BOOTS";
        ctx.font = "bold 5.6px monospace";
        ctx.textAlign = "center";
        const tw = ctx.measureText(tag).width + 8;
        ctx.fillStyle = "rgba(8, 10, 20, 0.80)";
        ctx.fillRect(Math.round(px + plat.w / 2 - tw / 2), Math.round(py + plat.h + 2), Math.round(tw), 8);
        ctx.fillStyle = hasBoots ? "#88ffbe" : "#8ef0ff";
        ctx.fillText(tag, Math.round(px + plat.w / 2), Math.round(py + plat.h + 8));
      }
    } else {
      // Heavy Reinforced Concrete & Steel Grate Bottom Silo Floor!
      const flGrad = ctx.createLinearGradient(0, py, 0, py + plat.h);
      flGrad.addColorStop(0, "#4b596e");
      flGrad.addColorStop(0.2, "#2c3444");
      flGrad.addColorStop(1, "#141822");
      ctx.fillStyle = flGrad;
      ctx.fillRect(px, py, plat.w, plat.h);
      ctx.fillStyle = "#9ab2cf";
      ctx.fillRect(px, py, plat.w, 1.8);
      // Yellow/black industrial hazard curb flanking the flooded basin
      for (let hx = px + 4; hx < px + plat.w - 6; hx += 10) {
        ctx.fillStyle = "#e2ad36";
        ctx.fillRect(hx, py + 2.5, 5, 2.5);
      }
    }
  }

  // 10. HYPER-REALISTIC FLOODED SILO BASIN (REAL OPTICAL CAUSTICS + IRIDESCENT REFLECTIONS!)
  if (room.waterZone) {
    const wz = room.waterZone;
    const wx = ROOM_OX + wz.x;
    const wy = ROOM_OY + wz.y;
    const wGrad = ctx.createLinearGradient(0, wy, 0, wy + wz.h);
    wGrad.addColorStop(0, "rgba(42, 148, 168, 0.90)");
    wGrad.addColorStop(0.4, "rgba(20, 88, 112, 0.94)");
    wGrad.addColorStop(1, "rgba(8, 36, 52, 0.98)");
    ctx.fillStyle = wGrad;
    ctx.fillRect(wx, wy, wz.w, wz.h);

    // Mixed-media hyper-realistic optical water caustics scrolling seamlessly inside the pixel Silo basin!
    const wPat = getWaterPattern(ctx);
    if (wPat) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(wx, wy, wz.w, wz.h);
      ctx.clip();
      ctx.imageSmoothingEnabled = true;
      ctx.globalAlpha = 0.72;
      ctx.translate(wx + ((time * 9) % 128), wy + Math.sin(time * 1.3) * 4);
      ctx.scale(0.55, 0.42);
      ctx.fillStyle = wPat;
      ctx.fillRect(-256, -64, wz.w * 2.5 + 256, wz.h * 3 + 128);
      ctx.restore();
    }

    // Shimmering vertical reflections of warm overhead lights + dreamcore iridescent rainbow sheen!
    for (let i = 0; i < 8; i++) {
      const ry = wy + 3 + i * 2.5;
      const sway = Math.sin(time * 4.2 + i * 0.9) * 5;
      ctx.fillStyle = `rgba(255, 198, 226, ${0.26 - i * 0.026})`;
      ctx.fillRect(wx + wz.w * 0.25 - 12 + sway, ry, 24 - i, 1.4);
      ctx.fillStyle = `rgba(128, 248, 255, ${0.30 - i * 0.03})`;
      ctx.fillRect(wx + wz.w * 0.72 - 14 - sway, ry, 26 - i, 1.4);
    }

    // Bright animated surface meniscus & wave crests
    ctx.fillStyle = "rgba(216, 255, 255, 0.82)";
    ctx.fillRect(wx, wy, wz.w, 1.4);
    ctx.fillStyle = "rgba(180, 252, 255, 0.55)";
    for (let x = wx + 3; x < wx + wz.w - 6; x += 14) {
      const wave = Math.sin(time * 4.5 + x * 0.14) * 1.2;
      ctx.fillRect(x, wy + 2 + wave, 8, 1.2);
    }
    ctx.font = "bold 5.8px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(206, 252, 255, 0.85)";
    ctx.fillText("FLOODED BASIN (SLOW)", Math.round(wx + wz.w / 2), Math.round(wy + 16));
  }

  // 11. 3D SHADOWED INDUSTRIAL LADDERS WITH WALL BRACKETS & METALLIC RUNGS!
  for (const lad of room.ladders || []) {
    const lx = ROOM_OX + lad.x;
    const yTop = ROOM_OY + lad.yTop;
    const yBot = ROOM_OY + lad.yBot;

    // Offset wall cast shadow behind ladder!
    ctx.fillStyle = "rgba(6, 8, 14, 0.48)";
    ctx.fillRect(lx + 4.5, yTop + 1, 2.5, yBot - yTop);
    ctx.fillRect(lx + lad.w - 2.5, yTop + 1, 2.5, yBot - yTop);

    // Wall-mounting steel stand-off brackets every 24px
    ctx.fillStyle = "#48566b";
    for (let by = yTop + 10; by < yBot - 6; by += 24) {
      ctx.fillRect(lx, by, lad.w, 2);
    }

    // Thick rounded golden-steel side rails with highlight & shade!
    ctx.fillStyle = "#946422";
    ctx.fillRect(lx + 2, yTop, 3, yBot - yTop);
    ctx.fillRect(lx + lad.w - 5, yTop, 3, yBot - yTop);
    ctx.fillStyle = "#ffd66b";
    ctx.fillRect(lx + 2.5, yTop, 1.3, yBot - yTop);
    ctx.fillRect(lx + lad.w - 4.5, yTop, 1.3, yBot - yTop);

    // Rounded metallic rungs with crisp specular sheen + underside shadow!
    for (let ry = yTop + 5; ry < yBot - 2; ry += 8) {
      ctx.fillStyle = "rgba(8, 10, 16, 0.55)";
      ctx.fillRect(lx + 4.5, ry + 2, lad.w - 9, 1.4);
      ctx.fillStyle = "#c98f32";
      ctx.fillRect(lx + 4.5, ry, lad.w - 9, 2.2);
      ctx.fillStyle = "#fff5cc";
      ctx.fillRect(lx + 5, ry, lad.w - 10, 1);
    }
  }

  // Water Ripples in Silo trench
  for (const rp of room.ripples) {
    const alpha = Math.max(0, 1 - rp.age / rp.life);
    ctx.save();
    ctx.strokeStyle = "#d8ffff";
    ctx.globalAlpha = alpha * 0.8;
    ctx.beginPath();
    ctx.ellipse(ROOM_OX + rp.x, ROOM_OY + rp.y, rp.r, rp.r * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  drawRoomFootprints(ctx, room, state);

  // Pickups perched on upper Silo lofts (VHS Tape, Almond Water, Battery, Dog Treat!)
  for (const p of room.pickups) {
    if (p.collected) continue;
    const key =
      p.type === "almond" ? "almondWater" :
      p.type === "battery" ? "battery" :
      p.type === "treat" ? "treat" : "tape";
    const sp = sprites.get(key, time, 6.2);
    const px = ROOM_OX + p.x;
    const py = ROOM_OY + p.y;
    const bob = Math.sin(time * 4.5 + p.x) * 2.2;
    const g = ctx.createRadialGradient(px, py - 2, 2, px, py - 2, 24);
    g.addColorStop(0, p.type === "tape" ? "rgba(255, 224, 92, 0.65)" : "rgba(100, 242, 255, 0.50)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(px - 24, py - 26, 48, 48);
    drawSp(ctx, sp, Math.round(px - spW(sp) / 2), Math.round(py - spH(sp) / 2 + bob));
    ctx.font = "bold 6px monospace";
    ctx.textAlign = "center";
    const rescuedPup = !!(state && state.dog && state.dog.rescued);
    const sTag = p.type === "almond" ? "WATER" : p.type === "battery" ? "BATT" : p.type === "treat" ? (rescuedPup ? "TREAT" : "TREAT?") : "VHS";
    ctx.fillStyle = "rgba(8, 10, 18, 0.72)";
    ctx.fillRect(Math.round(px - 15), Math.round(py + 7), 30, 7);
    ctx.fillStyle = p.type === "tape" ? "#ffe066" : p.type === "treat" ? "#ffd998" : "#9cf8ff";
    ctx.fillText(sTag, Math.round(px), Math.round(py + 12.5));
  }

  // Patrolling Silo Enemies
  for (const e of room.enemies) {
    if (e.hp <= 0) continue;
    const ex = ROOM_OX + e.x;
    const ey = ROOM_OY + e.y;
    const key = e.type === "smudge" ? "smudgeAwake" : e.type;
    const sp = sprites.get(key, time + e.phase, 7.5);
    ctx.save();
    if (e.hitFlash > 0) ctx.filter = "brightness(2.4)";
    else if (e.blindTimer > 0) ctx.filter = "brightness(1.8)";
    drawSp(ctx, sp, Math.round(ex - spW(sp) / 2), Math.round(ey - spH(sp) + 10));
    ctx.restore();
    ctx.font = "bold 7px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = e.blindTimer > 0 ? "#fff69a" : "#ff4458";
    ctx.fillText(e.blindTimer > 0 ? "HISSS!" : "!", Math.round(ex), Math.round(ey - spH(sp) + 8));
  }

  // Rescued Poodle Companion in Side-View Silo!
  if (state && state.drawPlayerInThisRoom && state.dog && state.dog.rescued) {
    drawPoodleCompanion(ctx, ROOM_OX + state.dog.x, ROOM_OY + state.dog.y, state.dog, sprites, time);
  }

  // Player (Hazmat Suit!) in Side-View Silo!
  if (state && state.drawPlayerInThisRoom) {
    const pl = state.player;
    const px = ROOM_OX + pl.x;
    const py = ROOM_OY + pl.y;
    for (const tr of state.trails) {
      ctx.save();
      ctx.globalAlpha = tr.alpha * 0.52;
      const tsp = sprites.get(tr.spriteKey, time, 6);
      drawSp(ctx, tsp, Math.round(ROOM_OX + tr.x - spW(tsp) / 2), Math.round(ROOM_OY + tr.y - spH(tsp) + 9));
      ctx.restore();
    }
    const spriteKey = pl.onLadder ? "playerUp" : (pl.dir === "left" ? "playerLeft" : "playerRight");
    const sp = sprites.get(spriteKey, time, pl.moving ? 9 : 5);
    const bob = pl.grounded && pl.moving ? Math.abs(Math.sin(time * 14)) * -2.2 : 0;

    // Warm personal hazmat helmet headlamp aura inside the industrial shaft!
    const aura = ctx.createRadialGradient(px, py - 10, 3, px, py - 10, 44);
    aura.addColorStop(0, "rgba(255, 232, 162, 0.24)");
    aura.addColorStop(1, "rgba(255, 224, 150, 0)");
    ctx.fillStyle = aura;
    ctx.fillRect(px - 44, py - 54, 88, 88);

    if (pl.inWater) {
      const noSlow = Boolean(getSkillMods(state).noWaterSlow || (state.upgrades && state.upgrades.grip_cleats) || (state.vhsMods && state.vhsMods.carpet_skates));
      if (!noSlow) {
        ctx.font = "bold 6.5px monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#8cf8ff";
        ctx.fillText("SLOW: WATER", Math.round(px), Math.round(py - 28));
      }
    }

    ctx.save();
    if (pl.invuln > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.45;
    drawSp(ctx, sp, Math.round(px - spW(sp) / 2), Math.round(py - spH(sp) + 9 + bob));
    ctx.restore();

    for (const pw of state.pulses) {
      const t = pw.age / pw.life;
      const r = 10 + t * pw.maxR;
      ctx.save();
      ctx.globalAlpha = (1 - t) * 0.9;
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#3cf2ff";
      drawJaggedRing(ctx, ROOM_OX + pw.x, ROOM_OY + pw.y - 4, r, time + 2);
      ctx.restore();
    }
    for (const pt of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - pt.age / pt.life);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(ROOM_OX + pt.x), Math.round(ROOM_OY + pt.y), pt.size, pt.size);
      ctx.restore();
    }
  }

  // 12. FLOATING SILO DUST MOTES & FOREGROUND ATMOSPHERIC DEPTH!
  for (let i = 0; i < 16; i++) {
    const mx = ROOM_OX + ((i * 37.3 + Math.sin(time * 0.7 + i) * 14) % ROOM_W);
    const my = ROOM_OY + (((i * 23.7 + time * 7) % (ROOM_H - 24)) + ROOM_H - 24) % (ROOM_H - 24);
    const tw = 0.35 + 0.65 * Math.sin(time * 3.4 + i * 2.1);
    ctx.fillStyle = `rgba(255, 240, 188, ${0.38 * tw})`;
    ctx.fillRect(mx, my, 1.5, 1.5);
  }

  ctx.restore(); // end interior silo clip

  // Crisp beveled inner metallic viewport rim
  ctx.strokeStyle = "#6c7e99";
  ctx.lineWidth = 1.4;
  ctx.strokeRect(ROOM_OX - 1.5, ROOM_OY - 1.5, ROOM_W + 3, ROOM_H + 3);
  ctx.strokeStyle = "rgba(0, 0, 0, 0.72)";
  ctx.lineWidth = 1;
  ctx.strokeRect(ROOM_OX + 0.5, ROOM_OY + 0.5, ROOM_W - 1, ROOM_H - 1);

  ctx.restore();
}


function drawJaggedRing(ctx, cx, cy, r, seed) {
  const segs = 22;
  ctx.beginPath();
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const jag = Math.sin(a * 7 + seed * 9) * 2.4 + Math.cos(a * 11 - seed * 5) * 1.4;
    const x = cx + Math.cos(a) * (r + jag);
    const y = cy + Math.sin(a) * (r + jag) * 0.78;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();
}

function drawWalls(ctx, room, pal, theme, time, floorStyle = "carpet") {
  // ORGANIC ROCKY CAVERN WALLS for Cave Systems (LV08), Altered Topography (LV16), Ruins (LV22) — NOT boxy office walls!
  if (floorStyle === "rocky_cave") {
    ctx.fillStyle = pal.wallDark || "#141a16";
    ctx.fillRect(8, 6, BASE_W - 16, BASE_H - 12);
    // Layered organic rounded rock boulders ringing all 4 cavern edges!
    const drawRockBand = (x0, y0, x1, y1, count, rad) => {
      for (let i = 0; i <= count; i++) {
        const t = i / count;
        const rx = x0 + (x1 - x0) * t;
        const ry = y0 + (y1 - y0) * t;
        const jx = Math.sin(i * 4.7) * 4;
        const jy = Math.cos(i * 3.9) * 4;
        const r = rad + (i % 3) * 3.5;
        ctx.fillStyle = i % 2 === 0 ? (pal.wallFace || "#2f3831") : (pal.wallTop || "#4d594e");
        ctx.beginPath();
        ctx.ellipse(rx + jx, ry + jy, r * 1.15, r * 0.85, (i % 5) * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(130, 224, 160, 0.16)"; // damp cavern moss sheen
        ctx.beginPath();
        ctx.ellipse(rx + jx - 2, ry + jy - 2, r * 0.55, r * 0.38, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    drawRockBand(18, 22, BASE_W - 18, 22, 18, 12);
    drawRockBand(18, BASE_H - 18, BASE_W - 18, BASE_H - 18, 18, 12);
    drawRockBand(20, 26, 20, BASE_H - 22, 13, 12);
    drawRockBand(BASE_W - 20, 26, BASE_W - 20, BASE_H - 22, 13, 12);
    // Soft glowing cavern moss/crystal light pools tucked into rock ledges
    for (const [cx, cy] of [[68, 28], [192, 26], [312, 28]]) {
      const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, 24);
      g.addColorStop(0, "rgba(134, 244, 178, 0.34)");
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(cx - 24, cy - 18, 48, 42);
    }
    return;
  }

  // 3D beveled perimeter cornice & shaded oblique wall faces
  ctx.fillStyle = pal.wallTop;
  ctx.fillRect(10, 8, BASE_W - 20, 12);
  ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
  ctx.fillRect(12, 9, BASE_W - 24, 2);

  // Shaded vertical top wall face (subtle top highlight -> deep baseboard gradient!)
  ctx.fillStyle = pal.wallFace;
  ctx.fillRect(18, 18, BASE_W - 36, ROOM_OY - 18);
  const wShade = ctx.createLinearGradient(0, 18, 0, ROOM_OY);
  wShade.addColorStop(0, "rgba(255, 255, 255, 0.14)");
  wShade.addColorStop(0.55, "rgba(0, 0, 0, 0)");
  wShade.addColorStop(1, "rgba(10, 8, 18, 0.34)");
  ctx.fillStyle = wShade;
  ctx.fillRect(18, 18, BASE_W - 36, ROOM_OY - 18);

  // Left & Right 3D angled side walls with inner depth shadow
  ctx.fillStyle = pal.wallFace;
  ctx.fillRect(10, 18, ROOM_OX - 10, BASE_H - 36);
  ctx.fillRect(ROOM_OX + ROOM_W, 18, BASE_W - (ROOM_OX + ROOM_W) - 10, BASE_H - 36);
  ctx.fillStyle = "rgba(12, 10, 22, 0.24)";
  ctx.fillRect(10, 18, 8, BASE_H - 36);
  ctx.fillRect(BASE_W - 18, 18, 8, BASE_H - 36);

  ctx.fillStyle = pal.wallDark;
  ctx.fillRect(10, ROOM_OY + ROOM_H, BASE_W - 20, BASE_H - (ROOM_OY + ROOM_H) - 8);
  ctx.fillStyle = pal.wallTop;
  ctx.fillRect(14, ROOM_OY + ROOM_H + 10, BASE_W - 28, 12);
  ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
  ctx.fillRect(14, ROOM_OY + ROOM_H + 10, BASE_W - 28, 1.5);

  // Classic Backrooms Level 0 vertical yellow wallpaper stripes!
  if (theme === THEME_FAMILIES.LOBBY || theme === THEME_FAMILIES.HOTEL) {
    ctx.fillStyle = "rgba(72, 52, 18, 0.14)";
    for (let x = ROOM_OX; x < ROOM_OX + ROOM_W; x += 8) {
      ctx.fillRect(x, 18, 2, ROOM_OY - 18);
    }
  } else {
    ctx.strokeStyle = pal.grout;
    ctx.lineWidth = 1;
    for (let x = ROOM_OX; x <= ROOM_OX + ROOM_W; x += 12) {
      ctx.beginPath();
      ctx.moveTo(x, 18);
      ctx.lineTo(x, ROOM_OY);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(ROOM_OX, 29);
    ctx.lineTo(ROOM_OX + ROOM_W, 29);
    ctx.stroke();
  }

  if (theme === THEME_FAMILIES.COURTYARD) {
    for (let x = ROOM_OX; x < ROOM_OX + ROOM_W; x += 12) {
      const idx = Math.floor((x - ROOM_OX) / 12);
      ctx.fillStyle = idx % 2 === 0 ? "#f7ece2" : "#df5f74";
      ctx.fillRect(x, 20, 12, 9);
      ctx.fillStyle = idx % 2 === 1 ? "#f7ece2" : "#87c9b8";
      ctx.fillRect(x, 29, 12, 8);
    }
  }

  // Baseboard trim with sculpted upper molding highlight & deep floor contact shadow
  ctx.fillStyle = pal.wallTrim;
  ctx.fillRect(ROOM_OX - 2, ROOM_OY - 4.5, ROOM_W + 4, 4.5);
  ctx.fillRect(ROOM_OX - 4, ROOM_OY - 4, 4, ROOM_H + 6);
  ctx.fillRect(ROOM_OX + ROOM_W, ROOM_OY - 4, 4, ROOM_H + 6);
  ctx.fillStyle = "rgba(255, 252, 232, 0.24)";
  ctx.fillRect(ROOM_OX - 2, ROOM_OY - 4.5, ROOM_W + 4, 1);
  ctx.fillStyle = "rgba(6, 5, 14, 0.45)";
  ctx.fillRect(ROOM_OX, ROOM_OY, ROOM_W, 2);

  // Subtle architectural pilasters & recessed glowing ceiling fixture strips!
  for (const px of [ROOM_OX + 58, ROOM_OX + ROOM_W - 58]) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
    ctx.fillRect(px - 3, 18, 6, ROOM_OY - 22);
    ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
    ctx.fillRect(px - 2.2, 18, 1.4, ROOM_OY - 22);
  }
  const topFixtureFlk = Math.sin(time * 21 + room.gx * 3.1) > 0.94 ? 0.45 : 1.0;
  for (const fx of [ROOM_OX + 94, ROOM_OX + ROOM_W - 126]) {
    ctx.fillStyle = `rgba(255, 248, 206, ${0.42 * topFixtureFlk})`;
    ctx.fillRect(fx, 11.5, 32, 3.2);
    const hg = ctx.createRadialGradient(fx + 16, 16, 2, fx + 16, 24, 34);
    hg.addColorStop(0, `rgba(255, 246, 198, ${0.24 * topFixtureFlk})`);
    hg.addColorStop(1, "rgba(255, 246, 198, 0)");
    ctx.fillStyle = hg;
    ctx.fillRect(fx - 18, 12, 68, 36);
  }

  // Ceiling vents on Lobby / Poolrooms / Office / Pipes
  if (theme === THEME_FAMILIES.LOBBY || theme === THEME_FAMILIES.POOLROOMS || theme === THEME_FAMILIES.OFFICE || theme === THEME_FAMILIES.PIPES) {
    for (const vx of [ROOM_OX + 42, ROOM_OX + ROOM_W - 64]) {
      ctx.fillStyle = "rgba(38, 42, 34, 0.52)";
      ctx.fillRect(vx, 21, 22, 10);
      ctx.fillStyle = pal.wallFace;
      for (let gx = vx + 2; gx < vx + 21; gx += 4) ctx.fillRect(gx, 22, 1, 8);
    }
  }

  if (theme === THEME_FAMILIES.MOONLIT) {
    const shimmer = 0.55 + 0.45 * Math.sin(time * 2.2);
    ctx.fillStyle = `rgba(116, 232, 255, ${0.18 + shimmer * 0.14})`;
    ctx.fillRect(ROOM_OX, 18, ROOM_W, 4);
    ctx.fillStyle = "rgba(225, 245, 255, 0.72)";
    ctx.beginPath();
    ctx.arc(ROOM_OX + ROOM_W - 44, 24, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFloorAndHazards(ctx, room, pal, theme, time, floorStyle = "carpet", isElectricWater = false) {
  for (let r = 0; r < ROOM_ROWS; r++) {
    for (let c = 0; c < ROOM_COLS; c++) {
      const t = room.grid[r][c];
      const x = ROOM_OX + c * TILE_SIZE;
      const y = ROOM_OY + r * TILE_SIZE;

      if (t === TILE.PITFALL) {
        // Unmistakable deep pitfall chasm with jagged broken-floor edge + yellow/red hazard trim!
        ctx.fillStyle = "#040208";
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        // Broken beveled drop-off wall visible on top edge (3D depth!)
        ctx.fillStyle = pal.wallDark;
        ctx.fillRect(x, y, TILE_SIZE, 5);
        ctx.fillStyle = "#160a20";
        ctx.fillRect(x + 2, y + 5, TILE_SIZE - 4, 4);
        // Caution dashed rim so pitfalls are 100% readable in 2D!
        ctx.strokeStyle = "#ff4d5a";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
        // Subtle "DROP" depth arrows inside the black pit
        const sw = Math.sin(time * 3.5 + c + r) * 1.5;
        ctx.fillStyle = "rgba(255, 86, 118, 0.42)";
        ctx.fillRect(x + 7, y + 12 + sw, 10, 1.5);
        ctx.fillRect(x + 9, y + 15 + sw, 6, 1.5);
        ctx.fillRect(x + 11, y + 18 + sw, 2, 1.5);
      } else if (t === TILE.WATER || t === TILE.CORAL) {
        ctx.fillStyle = pal.waterBase;
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

        // HYPER-REALISTIC MIXED-MEDIA WATER INTRUSION: Real photographic optical caustics + iridescent sheen!
        const wPat = getWaterPattern(ctx);
        if (wPat) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.clip();
          ctx.imageSmoothingEnabled = true;
          ctx.globalAlpha = theme === THEME_FAMILIES.MOONLIT ? 0.68 : 0.86;
          const scrollX = (time * 7.5) % 128;
          const scrollY = (time * 4.8) % 128;
          ctx.translate(ROOM_OX + scrollX, ROOM_OY + scrollY);
          ctx.scale(0.5, 0.5);
          ctx.fillStyle = wPat;
          ctx.fillRect((x - ROOM_OX - scrollX) * 2 - 4, (y - ROOM_OY - scrollY) * 2 - 4, TILE_SIZE * 2 + 8, TILE_SIZE * 2 + 8);
          ctx.restore();
        }

        if (r === 0 || room.grid[r - 1][c] === TILE.FLOOR) {
          ctx.fillStyle = "rgba(6, 18, 28, 0.55)";
          ctx.fillRect(x, y, TILE_SIZE, 3);
          ctx.fillStyle = "rgba(218, 255, 255, 0.62)";
          ctx.fillRect(x, y, TILE_SIZE, 1);
        }
        const wx0 = c * TILE_SIZE;
        const wy0 = r * TILE_SIZE;
        const s1 = Math.sin(time * 2.1 + wx0 * 0.09 + wy0 * 0.06);
        const s2 = Math.cos(time * 1.7 - wx0 * 0.07 + wy0 * 0.11);
        // Subtle dreamcore pink-mint iridescent ceiling reflection glints on wet water!
        if (s1 * s2 > 0.44) {
          ctx.fillStyle = ((c + r) % 2 === 0) ? "rgba(255, 188, 232, 0.72)" : "rgba(164, 255, 236, 0.78)";
          ctx.fillRect(Math.round(x + 8 + s1 * 7), Math.round(y + 8 + s2 * 7), 3, 1.5);
        }
        // Level 07 Thalassophobia: Electrified ocean water crackling sparks!
        if (isElectricWater) {
          const zPhase = Math.sin(time * 18 + c * 3.1 + r * 5.7);
          if (zPhase > 0.38) {
            ctx.strokeStyle = zPhase > 0.72 ? "#fff688" : "#62f8ff";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(x + 3, y + 6 + (c % 3) * 3);
            ctx.lineTo(x + 11, y + 12);
            ctx.lineTo(x + 15, y + 7);
            ctx.lineTo(x + 21, y + 17);
            ctx.stroke();
          }
        }
      } else if (t === TILE.DEEP_VOID) {
        ctx.fillStyle = "#162c2b";
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        const swirl = Math.sin(time * 3.8 + c + r);
        ctx.fillStyle = "#264744";
        ctx.fillRect(x + 2, y + 3 + swirl * 2, TILE_SIZE - 4, 8);
        ctx.fillStyle = "rgba(182, 214, 206, 0.36)";
        ctx.fillRect(x + 4 + swirl * 3, y + 8, 12, 2);
        ctx.strokeStyle = pal.wallTop;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 0.5, y + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
      } else {
        // Walkable floor (or CRACKED collapsing tile!)
        if (theme === THEME_FAMILIES.COURTYARD || theme === THEME_FAMILIES.PLAYPLACE) {
          const check = (r + c) % 2;
          ctx.fillStyle = check === 0 ? ((r + c) % 4 === 0 ? pal.floorC : pal.floorA) : pal.floorB;
        } else if (theme === THEME_FAMILIES.POOLROOMS) {
          const isRim = r === 0 || r === ROOM_ROWS - 1 || c === 0 || c === ROOM_COLS - 1;
          ctx.fillStyle = isRim ? pal.wallTop : ((r + c) % 2 === 0 ? pal.floorA : pal.floorB);
        } else {
          ctx.fillStyle = (r + c) % 2 === 0 ? pal.floorA : pal.floorB;
        }
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

        // Bespoke Per-Level Floor Material Textures (LV00..LV25 + 11 Custom Reference Levels LV04–LV14!)
        if (drawCustomFloorPattern(ctx, x, y, r, c, floorStyle, pal, time)) {
          // Drawn bespoke custom level floor!
        } else if (floorStyle === "rocky_cave") {
          // Organic dark slate cave floor pebbles & damp mineral fissures (zero boxy grid!)
          ctx.fillStyle = (r * 3 + c * 5) % 3 === 0 ? "rgba(18, 24, 20, 0.32)" : "rgba(128, 166, 138, 0.12)";
          ctx.beginPath();
          ctx.ellipse(x + 11 + ((c * 7) % 5) - 2, y + 12 + ((r * 5) % 5) - 2, 9.5, 6.8, (r + c) * 0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(10, 14, 12, 0.35)";
          ctx.fillRect(x + ((c * 9 + r * 3) % 16) + 3, y + ((r * 7 + c * 4) % 15) + 3, 3, 2);
        } else if (floorStyle === "pier_planks" || floorStyle === "wood_planks" || floorStyle === "cedar_attic") {
          // Wooden plank seams & iron nail heads!
          ctx.fillStyle = "rgba(22, 12, 6, 0.28)";
          ctx.fillRect(x, y + 7, TILE_SIZE, 1);
          ctx.fillRect(x, y + 15, TILE_SIZE, 1);
          ctx.fillRect(x + ((r % 2) * 11 + 4), y, 1, 8);
          ctx.fillRect(x + (((r + 1) % 2) * 11 + 6), y + 8, 1, 8);
          ctx.fillStyle = "rgba(255, 232, 180, 0.14)";
          ctx.fillRect(x + 2, y + 2, 2, 1.5);
          ctx.fillRect(x + 18, y + 10, 2, 1.5);
        } else if (floorStyle === "steel_grate" || floorStyle === "carrier_steel" || floorStyle === "scifi_deck") {
          // Industrial diamond-plate / starship deck mesh & rivets!
          ctx.strokeStyle = pal.grout;
          ctx.lineWidth = 0.9;
          ctx.strokeRect(x + 0.5, y + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
          ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
          ctx.fillRect(x + 3, y + 3, 2, 2);
          ctx.fillRect(x + TILE_SIZE - 5, y + 3, 2, 2);
          ctx.fillRect(x + 3, y + TILE_SIZE - 5, 2, 2);
          ctx.fillRect(x + TILE_SIZE - 5, y + TILE_SIZE - 5, 2, 2);
          if (floorStyle === "scifi_deck" && (r === 4 || c === 6)) {
            ctx.fillStyle = "rgba(72, 246, 255, 0.22)";
            ctx.fillRect(x + 2, y + 11, TILE_SIZE - 4, 2);
          }
        } else if (floorStyle === "hotel_plush") {
          // 1920s diamond brocade carpet weave
          ctx.strokeStyle = "rgba(248, 206, 108, 0.20)";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(x + 12, y + 3); ctx.lineTo(x + 21, y + 12); ctx.lineTo(x + 12, y + 21); ctx.lineTo(x + 3, y + 12);
          ctx.closePath(); ctx.stroke();
        } else if (floorStyle === "moon_crater") {
          // Dusty lunar regolith craters!
          if ((r * 7 + c * 11) % 3 === 0) {
            ctx.strokeStyle = "rgba(28, 32, 48, 0.42)";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(x + 12, y + 12, 6.5, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = "rgba(220, 234, 255, 0.12)";
            ctx.beginPath();
            ctx.arc(x + 11, y + 11, 5.2, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (floorStyle === "asphalt" || floorStyle === "neon_city") {
          // Granular wet asphalt & dashed yellow road line
          ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
          ctx.fillRect(x + ((c * 5) % 16) + 2, y + ((r * 9) % 16) + 2, 2, 2);
          if (r === 4 && c % 2 === 0) {
            ctx.fillStyle = floorStyle === "neon_city" ? "rgba(72, 246, 255, 0.42)" : "rgba(255, 214, 78, 0.48)";
            ctx.fillRect(x + 4, y + 11, 14, 2.5);
          }
        } else if (floorStyle === "playmat") {
          // Bright interlocking foam playmat tiles
          const pCols = ["#ff5c8a", "#4cc4ff", "#ffe252", "#5ee88c"];
          ctx.fillStyle = pCols[(r + c) % pCols.length] + "33";
          ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.strokeStyle = "rgba(255,255,255,0.22)";
          ctx.strokeRect(x + 1.5, y + 1.5, TILE_SIZE - 3, TILE_SIZE - 3);
        } else if (theme === THEME_FAMILIES.LOBBY) {
          // Damp carpet speckle & subtle stained square seam
          ctx.fillStyle = "rgba(76, 62, 18, 0.14)";
          ctx.fillRect(x + ((c * 7 + r * 3) % 16) + 2, y + ((r * 11 + c * 5) % 16) + 2, 3, 2);
        } else if (theme === THEME_FAMILIES.ARCADE && (r + c) % 2 === 0) {
          // Neon arcade carpet geometric confetti
          ctx.fillStyle = "#ff38b8";
          ctx.fillRect(x + 6, y + 7, 2, 2);
          ctx.fillStyle = "#36f2ff";
          ctx.fillRect(x + 15, y + 14, 2, 2);
          ctx.fillStyle = "#ffe842";
          ctx.fillRect(x + 14, y + 6, 2, 1);
        } else {
          // Crisp 3D ceramic/stone tile specular top-left bevel + recessed grout seam!
          ctx.fillStyle = "rgba(255, 255, 255, 0.11)";
          ctx.fillRect(x + 1, y + 1, TILE_SIZE - 2, 1);
          ctx.fillRect(x + 1, y + 1, 1, TILE_SIZE - 2);
          ctx.strokeStyle = pal.grout;
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
        }

        // Cracked Collapsing Tile warning fractures!
        if (t === TILE.CRACKED) {
          const cKey = `${r},${c}`;
          const active = room.cracks.has(cKey);
          const j = active ? Math.sin(time * 55) * 1.6 : 0;
          ctx.save();
          ctx.fillStyle = active ? "rgba(255, 58, 36, 0.28)" : "rgba(20, 12, 24, 0.14)";
          ctx.fillRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
          ctx.strokeStyle = active ? "#ff3b14" : "#1c1022";
          ctx.lineWidth = active ? 2.0 : 1.4;
          ctx.beginPath();
          ctx.moveTo(x + 3 + j, y + 4);
          ctx.lineTo(x + 11 + j, y + 12);
          ctx.lineTo(x + 20 + j, y + 7);
          ctx.moveTo(x + 11 + j, y + 12);
          ctx.lineTo(x + 15 + j, y + 21);
          ctx.moveTo(x + 11 + j, y + 12);
          ctx.lineTo(x + 5 + j, y + 19);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }

  const topShad = ctx.createLinearGradient(0, ROOM_OY, 0, ROOM_OY + 18);
  topShad.addColorStop(0, "rgba(14, 10, 24, 0.42)");
  topShad.addColorStop(1, "rgba(14, 10, 24, 0)");
  ctx.fillStyle = topShad;
  ctx.fillRect(ROOM_OX, ROOM_OY, ROOM_W, 18);

  // Soft overhead architectural ceiling light pools + atmospheric corner vignette for rich depth!
  const midX = ROOM_OX + ROOM_W / 2;
  const midY = ROOM_OY + ROOM_H / 2;
  const poolG = ctx.createRadialGradient(midX, midY, 18, midX, midY, 190);
  poolG.addColorStop(0, "rgba(255, 250, 224, 0.11)");
  poolG.addColorStop(0.65, "rgba(0, 0, 0, 0)");
  poolG.addColorStop(1, "rgba(8, 6, 16, 0.28)");
  ctx.fillStyle = poolG;
  ctx.fillRect(ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);
}

function drawDoors(ctx, room, pal, theme, time, state = null) {
  const midX = ROOM_OX + ROOM_W / 2;
  const midY = ROOM_OY + ROOM_H / 2;
  const pulse = 0.82 + 0.18 * Math.sin(time * 3.1);
  const wayDir = state ? (state.exitWayfinderDir || state.tapeWayfinderDir) : null;
  const wayIsExit = Boolean(state && state.exitWayfinderDir);

  const drawArch = (x, y, w, h, glowX, glowY, glowR, orientation) => {
    const lockedLabel = room.lockedDoors && room.lockedDoors[orientation];
    if (lockedLabel) {
      // Barricaded "DO NOT ENTER" doorway (e.g. Anime Den locked on Floor 00 until Floor 01+!)
      ctx.fillStyle = "#18141c";
      ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
      ctx.fillStyle = "#5c3c22";
      ctx.fillRect(x + 1, y + 2, w - 2, h - 4);
      // Red & yellow hazard plank cross
      ctx.strokeStyle = "#d92e3c";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 3); ctx.lineTo(x + w - 2, y + h - 3);
      ctx.moveTo(x + w - 2, y + 3); ctx.lineTo(x + 2, y + h - 3);
      ctx.stroke();
      // Crisp "DO NOT ENTER" warning sign right in front of the door!
      const sx = orientation === "W" ? x + w + 24 : orientation === "E" ? x - 24 : x + w * 0.5;
      const sy = orientation === "N" ? y + h + 9 : orientation === "S" ? y - 9 : y + h * 0.5;
      ctx.fillStyle = "#c81e2c";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.1;
      ctx.fillRect(Math.round(sx - 23), Math.round(sy - 5.5), 46, 11);
      ctx.strokeRect(Math.round(sx - 23), Math.round(sy - 5.5), 46, 11);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 5.2px monospace";
      ctx.textAlign = "center";
      ctx.fillText("DO NOT ENTER", Math.round(sx), Math.round(sy + 2));
      return;
    }
    const isVent = Boolean(room.crawlVents && room.crawlVents[orientation]);
    const g = ctx.createRadialGradient(glowX, glowY, 3, glowX, glowY, glowR);
    if (isVent) {
      g.addColorStop(0, `rgba(76, 240, 255, ${0.58 * pulse})`);
      g.addColorStop(0.55, `rgba(245, 188, 52, ${0.22 * pulse})`);
      g.addColorStop(1, "rgba(76, 240, 255, 0)");
    } else {
      g.addColorStop(0, `rgba(255, 214, 118, ${0.52 * pulse})`);
      g.addColorStop(0.55, `rgba(255, 186, 98, ${0.2 * pulse})`);
      g.addColorStop(1, "rgba(255, 206, 112, 0)");
    }
    ctx.fillStyle = g;
    ctx.fillRect(glowX - glowR, glowY - glowR, glowR * 2, glowR * 2);

    if (isVent) {
      // Unmistakable Ribbed Industrial Metal Crawl-Vent Duct Opening!
      ctx.fillStyle = "#070810";
      ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
      ctx.fillStyle = "#2d3b50";
      ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
      ctx.fillStyle = "#0c111a";
      ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
      // Ribbed steel louver slats
      ctx.fillStyle = "#48607e";
      if (orientation === "N" || orientation === "S") {
        for (let ly = y + 4; ly < y + h - 3; ly += 4) ctx.fillRect(x + 3, ly, w - 6, 1.8);
      } else {
        for (let lx = x + 4; lx < x + w - 3; lx += 4) ctx.fillRect(lx, y + 3, 1.8, h - 6);
      }
      // Glowing cyan/amber VENT stencil badge
      ctx.fillStyle = "#4cf2ff";
      ctx.globalAlpha = 0.85 * pulse;
      if (orientation === "N") ctx.fillRect(x + 5, y + h - 3, w - 10, 2.5);
      else if (orientation === "S") ctx.fillRect(x + 5, y + 1, w - 10, 2.5);
      else if (orientation === "W") ctx.fillRect(x + w - 3, y + 5, 2.5, h - 10);
      else ctx.fillRect(x + 1, y + 5, 2.5, h - 10);
      ctx.globalAlpha = 1;
      ctx.font = "bold 5.5px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#9efaff";
      if (orientation === "N") ctx.fillText("VENT", x + w / 2, y + h + 6);
      else if (orientation === "S") ctx.fillText("VENT", x + w / 2, y - 2);
      else if (orientation === "W") ctx.fillText("VENT", x + w + 11, y + h / 2 + 2);
      else ctx.fillText("VENT", x - 11, y + h / 2 + 2);
      return;
    }

    ctx.fillStyle = pal.wallTrim;
    ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
    ctx.fillStyle = pal.wallDark;
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2);

    const grad =
      orientation === "N" ? ctx.createLinearGradient(x, y + h, x, y) :
      orientation === "S" ? ctx.createLinearGradient(x, y, x, y + h) :
      orientation === "W" ? ctx.createLinearGradient(x + w, y, x, y) :
      ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, pal.doorGlow);
    grad.addColorStop(0.48, theme === THEME_FAMILIES.MOONLIT ? "#ff9b38" : pal.wallFace);
    grad.addColorStop(1, pal.doorInner);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = "#fff6cf";
    ctx.globalAlpha = 0.78 * pulse;
    if (orientation === "N") ctx.fillRect(x + 4, y + h - 4, w - 8, 4);
    else if (orientation === "S") ctx.fillRect(x + 4, y, w - 8, 4);
    else if (orientation === "W") ctx.fillRect(x + w - 4, y + 4, 4, h - 8);
    else ctx.fillRect(x, y + 4, 4, h - 8);
    ctx.globalAlpha = 1;

    // UNMISTAKABLE BOUNCING DOORWAY WAYFINDER BADGE pointing straight to the next VHS Tape or Exit TV!
    if (wayDir && orientation === wayDir && !lockedLabel) {
      const bounce = Math.sin(time * 7.2) * 2.2;
      const badgeCol = wayIsExit ? "#7cf6ff" : "#ffe848";
      const badgeTxt =
        orientation === "N" ? (wayIsExit ? "▲ EXIT TV" : "▲ VHS TAPE") :
        orientation === "S" ? (wayIsExit ? "▼ EXIT TV" : "▼ VHS TAPE") :
        orientation === "W" ? (wayIsExit ? "◄ EXIT" : "◄ TAPE") :
        (wayIsExit ? "EXIT ►" : "TAPE ►");
      ctx.save();
      ctx.font = "bold 6.2px monospace";
      ctx.textAlign = "center";
      const tw = Math.ceil(ctx.measureText(badgeTxt).width) + 8;
      let bx = x + w * 0.5;
      let by = y + h * 0.5;
      if (orientation === "N") { by = ROOM_OY + 22 + bounce; }
      else if (orientation === "S") { by = ROOM_OY + ROOM_H - 22 - bounce; }
      else if (orientation === "W") { bx = ROOM_OX + tw * 0.5 + 4 + bounce; }
      else { bx = ROOM_OX + ROOM_W - tw * 0.5 - 4 - bounce; }
      ctx.fillStyle = "rgba(8, 7, 16, 0.92)";
      ctx.fillRect(Math.round(bx - tw / 2), Math.round(by - 5.5), tw, 10);
      ctx.strokeStyle = badgeCol;
      ctx.lineWidth = 1.0;
      ctx.strokeRect(Math.round(bx - tw / 2) + 0.5, Math.round(by - 5) + 0.5, tw - 1, 9);
      ctx.fillStyle = badgeCol;
      ctx.fillText(badgeTxt, Math.round(bx), Math.round(by + 1.8));
      ctx.restore();
    }
  };

  if (room.doors.N) drawArch(midX - 18, 16, 36, 24, midX, ROOM_OY + 8, 44, "N");
  if (room.doors.S) {
    if (room.specialRoom === "bright_oaks") {
      const hwyCx = ROOM_OX + ROOM_W - 22;
      drawArch(hwyCx - 18, ROOM_OY + ROOM_H, 36, 20, hwyCx, ROOM_OY + ROOM_H - 8, 42, "S");
    } else {
      drawArch(midX - 18, ROOM_OY + ROOM_H, 36, 20, midX, ROOM_OY + ROOM_H - 8, 42, "S");
    }
  }
  if (room.doors.W) drawArch(12, midY - 18, 24, 36, ROOM_OX + 8, midY, 42, "W");
  if (room.doors.E) drawArch(ROOM_OX + ROOM_W, midY - 18, 24, 36, ROOM_OX + ROOM_W - 8, midY, 42, "E");
}

function drawPillar(ctx, x, y, theme, pal) {
  const h = ((Math.round(x) * 7 + Math.round(y) * 13) >>> 0) % 4;
  const fStyle = pal && pal.furnitureStyle;

  // Grounded 3D cast shadow
  ctx.fillStyle = "rgba(6, 5, 14, 0.58)";
  ctx.beginPath();
  ctx.ellipse(x + 12, y + 21, 11.5, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // LV04 TREMORS DESERT: Rugged cracked desert sandstone boulders & rusted desert fenders!
  if (fStyle === "boulder") {
    const bg = ctx.createLinearGradient(x + 2, y - 4, x + 22, y + 21);
    bg.addColorStop(0, "#d9a973");
    bg.addColorStop(0.55, "#9c6c42");
    bg.addColorStop(1, "#4e321e");
    ctx.fillStyle = bg;
    ctx.strokeStyle = "#0a0705";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(x + 3, y + 18); ctx.lineTo(x + 1, y + 9); ctx.lineTo(x + 6, y + 1);
    ctx.lineTo(x + 15, y - 1); ctx.lineTo(x + 22, y + 5); ctx.lineTo(x + 23, y + 15); ctx.lineTo(x + 17, y + 20);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#3a2214"; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(x + 9, y + 4); ctx.lineTo(x + 13, y + 10); ctx.lineTo(x + 11, y + 16); ctx.stroke();
    return;
  }

  // LV01 HABITABLE ZONE (Rainy Concrete Station/Depot): Recognizable Slatted Train-Station Benches, Crates & Oil Drums!
  if (theme === THEME_FAMILIES.OFFICE) {
    if (h === 0 || h === 2) {
      // Slatted wooden train-station / bus-stop bench with cast-iron armrests & damp rain highlight!
      ctx.fillStyle = "#1c222e"; ctx.strokeStyle = "#07080d"; ctx.lineWidth = 1.0;
      ctx.fillRect(x + 2, y + 11, 2.5, 10); ctx.fillRect(x + 19.5, y + 11, 2.5, 10);
      for (let py = y + 1; py <= y + 9; py += 3.6) {
        const g = ctx.createLinearGradient(0, py, 0, py + 2.8);
        g.addColorStop(0, "#ba7c48"); g.addColorStop(1, "#5c341a");
        ctx.fillStyle = g;
        ctx.fillRect(x + 2, py, 20, 2.8); ctx.strokeRect(x + 2, py, 20, 2.8);
        ctx.fillStyle = "rgba(196, 232, 255, 0.35)";
        ctx.fillRect(x + 3, py + 0.5, 18, 0.7);
      }
      ctx.fillStyle = "#a86b3a";
      ctx.fillRect(x + 1.5, y + 12.2, 21, 4.4); ctx.strokeRect(x + 1.5, y + 12.2, 21, 4.4);
      ctx.fillStyle = "#242c38";
      ctx.fillRect(x + 1, y + 8.5, 2.2, 8.5); ctx.fillRect(x + 20.8, y + 8.5, 2.2, 8.5);
      return;
    }
    if (h === 1) {
      // Riveted blue-steel 55-gallon industrial oil drum with puddle sheen
      const dg = ctx.createLinearGradient(x + 4, 0, x + 20, 0);
      dg.addColorStop(0, "#1c3858"); dg.addColorStop(0.35, "#4a82b4"); dg.addColorStop(0.85, "#1d3a58"); dg.addColorStop(1, "#0d1b2c");
      ctx.fillStyle = dg; ctx.strokeStyle = "#07080d"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(x + 4, y - 3, 16, 23, 2.5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#6ca4d2";
      ctx.beginPath(); ctx.ellipse(x + 12, y - 2, 7.6, 2.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#e6b83c"; ctx.fillRect(x + 4.5, y + 6, 15, 3.2);
      return;
    }
    // Stenciled wooden warehouse crate
    const cg = ctx.createLinearGradient(x + 2, y - 2, x + 22, y + 20);
    cg.addColorStop(0, "#c89054"); cg.addColorStop(1, "#5c381c");
    ctx.fillStyle = cg; ctx.strokeStyle = "#0a0705"; ctx.lineWidth = 1.2;
    ctx.fillRect(x + 2, y - 1, 20, 21); ctx.strokeRect(x + 2, y - 1, 20, 21);
    ctx.strokeStyle = "#3a2210"; ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 4, y + 1, 16, 17);
    ctx.beginPath(); ctx.moveTo(x + 4, y + 1); ctx.lineTo(x + 20, y + 18); ctx.stroke();
    return;
  }

  // LV00 LOBBY: Recognizable 3D-Shaded Office Filing Cabinets, Water Coolers, Desks & Drywall Columns!
  if (theme === THEME_FAMILIES.LOBBY) {
    if (h === 0) {
      // 3-drawer metal office filing cabinet
      const cg = ctx.createLinearGradient(x + 4, y - 6, x + 20, y + 20);
      cg.addColorStop(0, "#96a2b0"); cg.addColorStop(0.7, "#5e6876"); cg.addColorStop(1, "#2f3640");
      ctx.fillStyle = cg; ctx.strokeStyle = "#08090f"; ctx.lineWidth = 1.2;
      ctx.fillRect(x + 4, y - 6, 16, 26); ctx.strokeRect(x + 4, y - 6, 16, 26);
      for (let dy = y - 4; dy <= y + 11; dy += 7.5) {
        ctx.strokeRect(x + 6, dy, 12, 6);
        ctx.fillStyle = "#e8d290"; ctx.fillRect(x + 9.5, dy + 2.2, 5, 1.5);
      }
      return;
    }
    if (h === 1) {
      // Classic 1994 Office Water Cooler with translucent blue water jug & red/blue taps!
      ctx.fillStyle = "#dcd6c4"; ctx.strokeStyle = "#08090f"; ctx.lineWidth = 1.15;
      ctx.fillRect(x + 5, y + 4, 14, 16); ctx.strokeRect(x + 5, y + 4, 14, 16);
      ctx.fillStyle = "#b5ae9c"; ctx.fillRect(x + 13, y + 4.5, 5.5, 15);
      // Blue 5-gallon water jug on top!
      const wg = ctx.createLinearGradient(x + 6, y - 8, x + 18, y + 4);
      wg.addColorStop(0, "#8cf6ff"); wg.addColorStop(0.55, "#3ab0d8"); wg.addColorStop(1, "#185c82");
      ctx.fillStyle = wg;
      ctx.beginPath(); ctx.roundRect(x + 6.2, y - 7.5, 11.6, 11.5, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ff4458"; ctx.fillRect(x + 8.5, y + 7.5, 2.2, 2.2);
      ctx.fillStyle = "#48b8ff"; ctx.fillRect(x + 13.0, y + 7.5, 2.2, 2.2);
      return;
    }
    if (h === 2) {
      // Potted Lobby Ficus Plant in terracotta planter!
      ctx.fillStyle = "#a65632"; ctx.strokeStyle = "#08070d"; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(x + 6, y + 10); ctx.lineTo(x + 18, y + 10); ctx.lineTo(x + 16, y + 20); ctx.lineTo(x + 8, y + 20); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#2b6e3c";
      ctx.beginPath(); ctx.arc(x + 12, y + 3, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#48a454";
      ctx.beginPath(); ctx.arc(x + 9.5, y + 1, 4.2, 0, Math.PI * 2); ctx.arc(x + 14.5, y + 2.5, 3.8, 0, Math.PI * 2); ctx.fill();
      return;
    }
    // Architectural yellow-wallpaper Backrooms drywall column with molding
    ctx.fillStyle = "#080710"; ctx.fillRect(x + 2, y - 10, 20, 30);
    ctx.fillStyle = pal.wallFace; ctx.fillRect(x + 3.5, y - 8.5, 17, 27);
    ctx.fillStyle = "rgba(12, 9, 22, 0.56)"; ctx.fillRect(x + 14, y - 8.5, 6.5, 27);
    ctx.fillStyle = pal.wallTop; ctx.fillRect(x + 3.5, y - 8.5, 17, 4);
    ctx.fillStyle = pal.wallTrim; ctx.fillRect(x + 3.5, y + 15.5, 17, 3);
    return;
  }

  // POOLROOMS & WATERPARK: Ceramic Pool Columns with Chrome Ladders, Lifeguard Ring Stands & Pool Loungers (ZERO office props!)
  if (theme === THEME_FAMILIES.POOLROOMS || theme === THEME_FAMILIES.COURTYARD) {
    if (h === 1) {
      // White ceramic post with hanging red-and-white Lifeguard Life Preserver Ring!
      ctx.fillStyle = "#dceef2"; ctx.strokeStyle = "#0a161c"; ctx.lineWidth = 1.15;
      ctx.fillRect(x + 9.5, y - 8, 5, 28); ctx.strokeRect(x + 9.5, y - 8, 5, 28);
      ctx.strokeStyle = "#f2384c"; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(x + 12, y + 5, 6.2, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.arc(x + 12, y + 5, 6.2, -0.3, 0.3); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + 12, y + 5, 6.2, Math.PI - 0.3, Math.PI + 0.3); ctx.stroke();
      return;
    }
    // Clean tiled poolroom pillar with chrome hand-rail bars
    ctx.fillStyle = "#c8e6e8"; ctx.strokeStyle = "#0a1a20"; ctx.lineWidth = 1.25;
    ctx.fillRect(x + 3, y - 10, 18, 30); ctx.strokeRect(x + 3, y - 10, 18, 30);
    ctx.fillStyle = "#76a8b2"; ctx.fillRect(x + 14, y - 9.5, 6.5, 29);
    ctx.strokeStyle = "rgba(22, 68, 80, 0.35)"; ctx.lineWidth = 0.7;
    for (let gy = y - 4; gy < y + 19; gy += 6) {
      ctx.beginPath(); ctx.moveTo(x + 3.5, gy); ctx.lineTo(x + 20.5, gy); ctx.stroke();
    }
    ctx.strokeStyle = "#e8f8ff"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x + 5.5, y + 2); ctx.lineTo(x + 5.5, y + 18); ctx.stroke();
    return;
  }

  // HOTEL: Ornate crimson-and-brass lamp pedestal
  if (theme === THEME_FAMILIES.HOTEL) {
    ctx.fillStyle = "#4c1c24"; ctx.strokeStyle = "#09050c"; ctx.lineWidth = 1.2;
    ctx.fillRect(x + 4, y + 2, 16, 18); ctx.strokeRect(x + 4, y + 2, 16, 18);
    ctx.fillStyle = "#e8b848"; ctx.fillRect(x + 10.5, y - 3, 3, 6);
    ctx.fillStyle = "#ffe89e";
    ctx.beginPath(); ctx.moveTo(x + 6, y - 3); ctx.lineTo(x + 18, y - 3); ctx.lineTo(x + 15, y - 10); ctx.lineTo(x + 9, y - 10); ctx.closePath();
    ctx.fill(); ctx.stroke();
    return;
  }

  // Default Industrial Transformer / Conduit Tower (Pipe Dreams, Electrical Station, etc.)
  ctx.fillStyle = "#070810";
  ctx.fillRect(x + 1, y - 11, 22, 32);
  ctx.fillStyle = "#222b3e";
  ctx.fillRect(x + 2.5, y - 9.5, 19, 29);
  ctx.fillStyle = "#0b0d17";
  ctx.fillRect(x + 13.5, y - 9.5, 8, 29);
  ctx.fillStyle = h % 2 === 0 ? "#48eeff" : "#ffaa32";
  ctx.fillRect(x + 2.5, y - 9.5, 2.0, 29);
  ctx.fillStyle = "#070810";
  for (let vy = y + 5; vy <= y + 15; vy += 4) ctx.fillRect(x + 6, vy, 13, 1.8);
  ctx.fillStyle = h % 2 === 0 ? "#48eeff" : "#ffbe3b";
  ctx.fillRect(x + 6, y - 5, 6, 2.5);
  ctx.fillStyle = "#ff3b52";
  ctx.fillRect(x + 15, y - 5, 3, 2.5);
}

function drawPipe(ctx, x, y, theme) {
  const isRust = theme === THEME_FAMILIES.PIPES;
  // Sharp angular cast shadow
  ctx.fillStyle = "rgba(6, 5, 14, 0.72)";
  ctx.beginPath();
  ctx.moveTo(x + 2, y + 19);
  ctx.lineTo(x + 23, y + 19);
  ctx.lineTo(x + 27, y + 25);
  ctx.lineTo(x + 5, y + 25);
  ctx.closePath();
  ctx.fill();

  // Bold Angular Ink & Cel-Shaded Industrial Conduit Pillar (sharp bevels, pure ink shadow half, hot rim light!)
  ctx.fillStyle = "#070810";
  ctx.fillRect(x + 2, y - 9, 20, 30);
  ctx.fillStyle = isRust ? "#7d3e26" : "#25344a";
  ctx.fillRect(x + 3.5, y - 7.5, 17, 27);
  // Stark comic-ink shadow side
  ctx.fillStyle = "#0b0c15";
  ctx.fillRect(x + 13.5, y - 7.5, 7, 27);
  // Crisp rim highlight slash
  ctx.fillStyle = isRust ? "#ff9e52" : "#52eeff";
  ctx.fillRect(x + 3.5, y - 7.5, 2.2, 27);
  // Angular bolted flange collar
  ctx.fillStyle = "#070810";
  ctx.fillRect(x + 1, y + 7, 22, 6);
  ctx.fillStyle = isRust ? "#a85a36" : "#3a506d";
  ctx.fillRect(x + 2.5, y + 8.2, 19, 3.4);
  // Glowing amber/cyan diagnostic gauge
  ctx.fillStyle = "#080b12";
  ctx.fillRect(x + 7.5, y - 3, 9, 5.5);
  ctx.fillStyle = isRust ? "#ffbe3b" : "#52f0ff";
  ctx.fillRect(x + 9, y - 1.5, 5.5, 2.4);
}

function drawGlitchBlock(ctx, x, y, time) {
  const jitter = Math.sin(time * 24 + x) * 1.2;
  ctx.fillStyle = "rgba(255, 58, 24, 0.72)";
  ctx.fillRect(x + 1 + jitter, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
  ctx.fillStyle = "rgba(24, 178, 255, 0.72)";
  ctx.fillRect(x + 3 - jitter, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
  ctx.fillStyle = "#171126";
  ctx.fillRect(x + 3, y + 3, TILE_SIZE - 6, TILE_SIZE - 6);

  const cols = ["#ff4418", "#ff26a8", "#3cf2ff", "#ffe63b"];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = cols[(i + Math.floor(time * 10)) % cols.length];
    ctx.fillRect(x + 5, y + 5 + i * 4, TILE_SIZE - 10, 2);
  }
}

function drawExitPortal(ctx, x, y, ep, sprites, state, time) {
  const inserted = ep.insertedTapes || 0;
  const total = state ? state.totalTapes : 3;
  const held = state ? state.tapesCollected : 0;
  const ritual = !!ep.ritualActive;
  const pulse = 0.8 + 0.2 * Math.sin(time * (ritual ? 12 : 4.5));

  // Floor phosphor glow spilling out from the CRT screen onto the character standing in front!
  const glowR = 26 + inserted * 18 + (ritual ? 26 : 0);
  const g = ctx.createRadialGradient(x, y + 6, 4, x, y + 18, glowR);
  if (inserted >= total || ritual) {
    g.addColorStop(0, `rgba(148, 252, 255, ${0.88 * pulse})`);
    g.addColorStop(0.45, `rgba(255, 224, 118, ${0.46 * pulse})`);
    g.addColorStop(1, "rgba(68, 232, 255, 0)");
  } else if (inserted > 0) {
    g.addColorStop(0, `rgba(68, 232, 255, ${0.56 * pulse})`);
    g.addColorStop(1, "rgba(68, 232, 255, 0)");
  } else {
    g.addColorStop(0, "rgba(255, 148, 72, 0.34)");
    g.addColorStop(1, "rgba(255, 72, 118, 0)");
  }
  ctx.fillStyle = g;
  ctx.fillRect(x - glowR, y - glowR + 10, glowR * 2, glowR * 2);

  // Volumetric trapezoid CRT light beam shining forward onto the floor & player!
  if (inserted > 0) {
    ctx.save();
    const beamH = 26 + inserted * 14 + (ritual ? 18 : 0);
    const beamGrad = ctx.createLinearGradient(x, y + 2, x, y + 8 + beamH);
    beamGrad.addColorStop(0, inserted >= total ? `rgba(170, 255, 255, ${0.65 * pulse})` : `rgba(82, 236, 255, ${0.38 * pulse})`);
    beamGrad.addColorStop(1, "rgba(82, 236, 255, 0)");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(x - 12, y + 2);
    ctx.lineTo(x + 12, y + 2);
    ctx.lineTo(x + 24 + inserted * 8, y + 8 + beamH);
    ctx.lineTo(x - 24 - inserted * 8, y + 8 + beamH);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Draw the HYPER-REALISTIC 1994 CRT TV PHOTOGRAPH with authentic LIVE GRAY-WHITE STATIC SNOW!
  const realTv = getRealImage("crtTv");
  if (realTv) {
    ctx.save();
    // Grounded elliptical shadow + eerie cool-silver TV static phosphor spill onto the floor!
    ctx.fillStyle = "rgba(4, 5, 11, 0.78)";
    ctx.beginPath();
    ctx.ellipse(Math.round(x), Math.round(y + 13), 24, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cool silver-white CRT snow aura (warms/brightens with prismatic sparks when tapes are plugged in!)
    const aura = ctx.createRadialGradient(x, y - 8, 5, x, y - 4, 42);
    aura.addColorStop(0, ritual ? "rgba(235, 248, 255, 0.62)" : `rgba(208, 222, 232, ${0.24 + inserted * 0.08})`);
    aura.addColorStop(0.55, ritual ? "rgba(104, 218, 255, 0.22)" : "rgba(130, 148, 166, 0.10)");
    aura.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = aura;
    ctx.fillRect(Math.round(x - 44), Math.round(y - 50), 88, 88);

    // Composite hyper-realistic 1994 Trinitron casing smoothly!
    const drawW = 48;
    const drawH = Math.round(drawW * (realTv.height / realTv.width));
    const dx = Math.round(x - drawW / 2);
    const dy = Math.round(y - drawH + 15);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(realTv, dx, dy, drawW, drawH);

    // Replace flat blue screen with AUTHENTIC LIVE GRAY-WHITE TV STATIC SNOW (Signalis / 1994 CRT real TV look!)
    const scrX = dx + 6;
    const scrY = dy + Math.round(drawH * 0.37);
    const scrW = drawW - 12;
    const scrH = Math.round(drawH * 0.44);
    ctx.fillStyle = "#181b20";
    ctx.fillRect(scrX, scrY, scrW, scrH);

    // Crisp animated gray/white/charcoal television snow grain!
    const tick = Math.floor(time * 24);
    const brightBoost = inserted * 18 + (ritual ? 42 : 0);
    for (let gy = 0; gy < scrH; gy += 2) {
      for (let gx = 0; gx < scrW; gx += 2) {
        const n = (((gx * 73 + gy * 139 + tick * 293) ^ (gx * gy * 17)) >>> 0) & 255;
        const v = Math.min(255, Math.max(22, Math.round(n * 0.88 + brightBoost)));
        ctx.fillStyle = `rgb(${v},${v + (v < 248 ? 3 : 0)},${v + (v < 245 ? 6 : 0)})`;
        ctx.fillRect(scrX + gx, scrY + gy, 2, 1.8);
      }
    }
    // Live rolling analog horizontal white sync bar + diagonal glass glare slash!
    const barY = scrY + Math.floor(((time * (ritual ? 48 : 20)) % Math.max(4, scrH - 3)));
    ctx.fillStyle = ritual ? "rgba(130, 248, 255, 0.72)" : "rgba(255, 255, 255, 0.42)";
    ctx.fillRect(scrX, barY, scrW, 2);
    // Subtle curved glass reflection gleam on top-left corner of tube
    ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
    ctx.beginPath();
    ctx.moveTo(scrX + 2, scrY + 1);
    ctx.lineTo(scrX + 12, scrY + 1);
    ctx.lineTo(scrX + 4, scrY + scrH - 2);
    ctx.lineTo(scrX + 1, scrY + scrH - 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    const tvKey = `exitTV${Math.min(3, inserted)}`;
    const sp = sprites.get(tvKey, time, ritual ? 11 : 6.5);
    drawSp(ctx, sp, Math.round(x - spW(sp) / 2), Math.round(y - spH(sp) + 16));
  }

  // Clear floating VHS prompt directly above the Exit CRT TV!
  ctx.font = "bold 7px monospace";
  ctx.textAlign = "center";
  let label = "";
  let col = "#ff9cb4";
  if (ep.bossWave && !ep.bossCleared) {
    label = "CLIMAX LOCKDOWN — SURVIVE!!";
    col = "#ff6878";
  } else if (ritual) {
    label = "VHS SIGNAL LOCKED — WARPING!";
    col = "#9cfaff";
  } else if (inserted < held && inserted < total) {
    label = `[E] PLUG VHS TAPE (${inserted + 1}/${total})`;
    col = "#ffe866";
  } else if (held >= total) {
    label = "[E] PLUG VHS TAPES INTO VCR";
    col = "#ffe866";
  } else {
    label = `EXIT TV: NEED ${total - held} MORE VHS`;
    col = "#ff9cb4";
  }
  const tw = ctx.measureText(label).width + 10;
  const ly = Math.round(y - 38 + Math.sin(time * 5) * 1.4);
  ctx.fillStyle = "rgba(8, 6, 16, 0.78)";
  ctx.fillRect(Math.round(x - tw / 2), ly - 7.5, Math.round(tw), 10);
  ctx.fillStyle = col;
  ctx.fillText(label, Math.round(x), ly);
}

// CRT OSD: EXT3, Level Name (00..99), Room Hazard Tag, Sanity, Crank Battery, Stalker Radar
export function renderCRTOSD(ctx, state, time) {
  const room = state.currentRoom;
  const cfg = state.dungeon.levelConfig;
  const pl = state.player;
  const roomKey = `${room.gx},${room.gy}`;
  const apexList = state.dungeon.apexes || (state.dungeon.apex ? [state.dungeon.apex] : []);
  const apexInRoom = apexList.find((a) => a.roomKey === roomKey);

  ctx.save();
  // Top-left amber CRT Input Channel + Level Title (cleanly spaced clear of right score pill!)
  ctx.fillStyle = "rgba(8, 6, 16, 0.76)";
  ctx.fillRect(18, 10, 212, 24);

  ctx.font = "bold 9px monospace";
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(255, 76, 48, 0.65)";
  ctx.fillText("BACKROOMED", 23, 21);
  ctx.fillStyle = "#ffd052";
  ctx.fillText("BACKROOMED", 22, 20);

  ctx.font = "bold 7.5px monospace";
  ctx.fillStyle = "#ffe8ab";
  ctx.fillText(`// ${cfg.code} ${cfg.name.slice(0, 14)}`, 86, 20);

  // Second line: room ID + hazard warning (flashes red if Apex Stalker is here!)
  ctx.font = "bold 6.8px monospace";
  if (apexInRoom) {
    ctx.fillStyle = Math.floor(time * 8) % 2 === 0 ? "#ff3b28" : "#ffe266";
    ctx.fillText(`${room.id} // !! ${apexInRoom.name || "BIG BAD"} - RUN !!`, 22, 31);
  } else {
    ctx.fillStyle = room.isDark ? "#66e8ff" : "#d8c4ff";
    const anShort = state.dungeon && state.dungeon.anomaly ? ` • ${state.dungeon.anomaly.code.replace(/^[^\w]+/, "")}` : "";
    ctx.fillText(`${room.id} // ${room.hazardTag}${room.isDark ? " [HOLD F]" : anShort}`.slice(0, 34), 22, 31);
  }

  // Blinking REC dot neatly inside top-left card right edge (zero overlap with score pill!)
  if (Math.floor(time * 2) % 2 === 0) {
    ctx.fillStyle = "#ff3b28";
    ctx.fillRect(212, 14, 4.5, 4.5);
  }

  // Bottom Survival HUD: Hearts + Clear 3-VHS Objective Slots + Sanity + Crank Light + Poodle Treats!
  ctx.fillStyle = "rgba(8, 6, 16, 0.72)";
  ctx.fillRect(16, BASE_H - 35, BASE_W - 32, 25);

  // Hearts
  for (let i = 0; i < pl.maxHp; i++) {
    const hx = 21 + i * 10;
    const hy = BASE_H - 30;
    const filled = i < pl.hp;
    ctx.fillStyle = filled ? "#ff3e24" : "rgba(255, 90, 90, 0.24)";
    ctx.fillRect(hx, hy, 7.5, 6.5);
    if (filled) {
      ctx.fillStyle = "#ffe666";
      ctx.fillRect(hx + 2, hy + 2, 2, 2);
    }
  }

  // Unmistakable 3-VHS Cassette Objective Indicator (shifts cleanly right when player has 4-8 Max Hearts!)
  const allTapes = state.tapesCollected >= state.totalTapes;
  const vhsX = 55 + Math.max(0, (pl.maxHp || 3) - 3) * 11;
  ctx.font = "bold 7.5px monospace";
  ctx.fillStyle = allTapes ? (Math.floor(time * 5) % 2 === 0 ? "#ffe866" : "#7cf6ff") : "#7cf6ff";
  ctx.fillText(allTapes ? "GOAL: EXIT TV!" : "VHS GOAL:", vhsX, BASE_H - 24);
  const slotStartX = vhsX + (allTapes ? 68 : 46);
  for (let i = 0; i < state.totalTapes; i++) {
    const got = i < state.tapesCollected;
    const sx = slotStartX + i * 11;
    const sy = BASE_H - 30;
    ctx.fillStyle = got ? "#ffe248" : "rgba(82, 118, 138, 0.45)";
    ctx.fillRect(sx, sy, 8.5, 6.5);
    ctx.fillStyle = got ? "#141022" : "rgba(18, 22, 34, 0.7)";
    ctx.fillRect(sx + 1.5, sy + 2, 2, 2);
    ctx.fillRect(sx + 5, sy + 2, 2, 2);
  }

  // Live Unspent Skill Point Indicator on Desktop HUD (far right, zero overlap with VHS GOAL or badges!)
  if (state.skills && state.skills.points > 0) {
    const blink = Math.floor(time * 4) % 2 === 0;
    ctx.save();
    ctx.textAlign = "right";
    ctx.font = "bold 7px monospace";
    ctx.fillStyle = blink ? "#ffe848" : "#7cf6ff";
    ctx.fillText(`▲ +${state.skills.points} SKILL [K]`, BASE_W - 14, BASE_H - 24);
    ctx.restore();
  }

  // Spoiler-Free Mysterious Treats / Rescued Poodle Zoomies & Practical Upgrade Badges!
  const dog = state.dog;
  const upgs = state.upgrades || {};
  const badgeList = [];
  if (upgs.spring_boots) badgeList.push("BOOTS");
  if (upgs.sonic_soda) badgeList.push("AMP");
  if (upgs.uv_lens) badgeList.push("UV");
  const badgeStr = badgeList.length ? `  [${badgeList.join(" ")}]` : "";

  if (dog && (dog.rescued || dog.treats > 0)) {
    const dxChip = Math.max(172, slotStartX + state.totalTapes * 11 + 6);
    ctx.font = "bold 7.2px monospace";
    if (!dog.rescued) {
      ctx.fillStyle = "#ffd998";
      ctx.fillText(`MYST. TREATS:${dog.treats}${badgeStr}`, dxChip, BASE_H - 24);
    } else if (dog.assistTimer > 0) {
      ctx.fillStyle = "#9cfaff";
      ctx.fillText(`PUP ZOOM:${dog.assistTimer.toFixed(1)}s  TREATS:${dog.treats}`, dxChip, BASE_H - 24);
    } else if (dog.cooldown > 0) {
      ctx.fillStyle = "#ffba66";
      ctx.fillText(`PUP REST:${Math.ceil(dog.cooldown)}s  TREATS:${dog.treats}`, dxChip, BASE_H - 24);
    } else {
      ctx.fillStyle = dog.treats > 0 ? "#a8ffba" : "#ffd2a8";
      ctx.fillText(`PUP READY [T]  TREATS:${dog.treats}`, dxChip, BASE_H - 24);
    }
  } else if (badgeStr) {
    ctx.font = "bold 7.2px monospace";
    ctx.fillStyle = "#a8ffcf";
    ctx.fillText(`GEAR:${badgeStr.trim()}`, 172, BASE_H - 24);
  } else {
    ctx.font = "bold 7px monospace";
    ctx.fillStyle = "rgba(210, 232, 255, 0.72)";
    ctx.fillText("PLUG 3 VHS INTO EXIT CRT TV", 172, BASE_H - 24);
  }

  // Sanity Bar (Almond Water!)
  const sanPct = Math.max(0, Math.min(1, pl.sanity / 100));
  ctx.font = "bold 7.5px monospace";
  ctx.fillStyle = sanPct < 0.3 ? "#ff4268" : "#78f0ff";
  ctx.fillText("SAN", 21, BASE_H - 13);
  ctx.fillStyle = "rgba(42, 68, 86, 0.6)";
  ctx.fillRect(41, BASE_H - 19, 48, 6);
  ctx.fillStyle = sanPct < 0.3 ? "#ff3b48" : "#3ce8ff";
  ctx.fillRect(41, BASE_H - 19, Math.round(48 * sanPct), 6);

  // Progressive Crank Flashlight Charge Bar (Hold F -> charges 2s, release -> dims!)
  const batPct = Math.max(0, Math.min(1, pl.battery / 100));
  ctx.fillStyle = pl.cranking ? "#9effb8" : "#ffd154";
  ctx.fillText(pl.cranking ? "CRK+" : "LITE", 98, BASE_H - 13);
  ctx.fillStyle = "rgba(68, 56, 26, 0.6)";
  ctx.fillRect(122, BASE_H - 19, 48, 6);
  ctx.fillStyle = pl.cranking ? "#7eff8e" : (batPct < 0.22 ? "#ff4824" : "#ffe248");
  ctx.fillRect(122, BASE_H - 19, Math.round(48 * batPct), 6);

  ctx.fillStyle = "rgba(255, 232, 168, 0.85)";
  ctx.font = "bold 6.8px monospace";
  const hasDog = !!(dog && dog.rescued);
  const rightHint =
    room.mode === "sidescroll"
      ? (upgs.spring_boots ? "[W/SHIFT] 2xJUMP  [E] USE" : "[W/SHIFT] JUMP  [E] USE")
      : hasDog
      ? "[F] LIGHT  [SPACE] PULSE  [T] PUP"
      : "[F] LIGHT  [SPACE] PULSE  [E] USE";
  ctx.fillText(rightHint, 178, BASE_H - 13);

  // Top-right Minimap (with blinking red Apex Stalker sonar dot!)
  drawMinimap(ctx, state, time);

  // Signal Overdrive HUD Strip: Brass Arcade Tokens + Ticket Bank + Active Combo/FEVER + Floor Dare + Bootleg VHS Mod Badges!
  ctx.save();
  // Electric Neon Rim Glow during FEVER OVERDRIVE!
  if (state.feverTimer > 0) {
    const fCol = Math.floor(time * 12) % 2 === 0 ? "#ff5ce8" : "#5ceeff";
    ctx.strokeStyle = fCol;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(10, 8, BASE_W - 20, BASE_H - 16);
    ctx.fillStyle = "rgba(18, 6, 30, 0.88)";
    ctx.fillRect(BASE_W / 2 - 64, 11, 128, 12);
    ctx.strokeStyle = "#ffe848";
    ctx.lineWidth = 1;
    ctx.strokeRect(BASE_W / 2 - 64, 11, 128, 12);
    ctx.font = "bold 7.2px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe848";
    ctx.fillText(`⚡ FEVER OVERDRIVE ${state.feverTimer.toFixed(1)}s ⚡`, BASE_W / 2, 19.5);
  }

  const comboRank = state.combo ? getComboRank(state.combo.count) : { mult: 1, label: "" };
  ctx.font = "bold 6.8px monospace";
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(8, 6, 18, 0.78)";
  ctx.fillRect(BASE_W - 154, 10, 56, 24);
  ctx.fillStyle = "#ffd84d";
  ctx.fillText(`¢${state.tokens || 0} ★${(state.meta && state.meta.tickets) || 0}`, BASE_W - 101, 20);
  // Live Arcade Score tucked cleanly inside the unified top-right telemetry box!
  const scoreVal = (state.runStats && state.runStats.score) || 0;
  ctx.font = "bold 5.8px monospace";
  ctx.fillStyle = comboRank.mult >= 2 ? comboRank.color : "#8cf6ff";
  ctx.fillText(comboRank.mult >= 2 ? `x${comboRank.mult} ${scoreVal}` : `SCR ${scoreVal}`, BASE_W - 101, 30.5);
  const ownedCodes = VHS_MODS.filter((m) => state.vhsMods && state.vhsMods[m.id]).slice(0, 4);
  if (ownedCodes.length > 0) {
    ctx.textAlign = "left";
    ctx.font = "bold 5.8px monospace";
    let bx = 18;
    for (const m of ownedCodes) {
      const bw = ctx.measureText(m.code).width + 6;
      ctx.fillStyle = "rgba(8, 6, 18, 0.80)";
      ctx.fillRect(bx, 37, bw, 8.5);
      ctx.strokeStyle = m.color;
      ctx.lineWidth = 0.7;
      ctx.strokeRect(bx + 0.4, 37.4, bw - 0.8, 7.7);
      ctx.fillStyle = m.color;
      ctx.fillText(m.code, bx + 3, 43.4);
      bx += bw + 3;
    }
  }
  // Compact Floor Bonus Dare Pill (only shown when no owned-mod bar crowds it, or tucked neatly top-right!)
  if (state.floorDare && !state.floorDare.done && state.mode === "playing" && state.feverTimer <= 0 && room.specialRoom !== "bright_oaks" && room.specialRoom !== "anime_shrine") {
    const fd = state.floorDare;
    const dareTxt = `★ ${fd.desc} (${fd.progress}/${fd.goal})`;
    ctx.font = "bold 5.6px monospace";
    ctx.textAlign = "center";
    const dw = ctx.measureText(dareTxt).width + 10;
    const dxCenter = ownedCodes.length > 0 ? BASE_W - 104 - dw / 2 : BASE_W / 2;
    ctx.fillStyle = "rgba(10, 8, 22, 0.76)";
    ctx.fillRect(Math.round(dxCenter - dw / 2), 37, Math.round(dw), 8.5);
    ctx.strokeStyle = "rgba(255, 226, 88, 0.44)";
    ctx.lineWidth = 0.7;
    ctx.strokeRect(Math.round(dxCenter - dw / 2) + 0.4, 37.4, Math.round(dw) - 0.8, 7.7);
    ctx.fillStyle = "#ffe878";
    ctx.fillText(dareTxt, Math.round(dxCenter), 43.4);
  }
  ctx.restore();

  // Low-Health Heartbeat Crimson Edge Pulse (when at 1 HP so players are never blindsided!)
  if (state.mode === "playing" && pl && pl.hp === 1) {
    const beat = 0.14 + 0.14 * Math.abs(Math.sin(time * 5.2));
    ctx.save();
    ctx.strokeStyle = `rgba(255, 42, 68, ${beat * 2.2})`;
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, BASE_W - 6, BASE_H - 6);
    ctx.restore();
  }

  // Golden CRT Achievement Unlocked Toast Banner (tucked cleanly at bottom-center — ZERO overlap with top Ratings/Boss bars!)
  if (state.achievementToast) {
    const at = state.achievementToast;
    const fade = Math.min(1, at.timer * 2.2, (at.maxTimer - at.timer) * 4 + 0.1);
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, fade));
    const bx = BASE_W / 2;
    const by = ROOM_OY + ROOM_H - 36;
    ctx.fillStyle = "rgba(14, 10, 26, 0.94)";
    ctx.fillRect(bx - 108, by, 216, 22);
    ctx.strokeStyle = "#ffe848";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(bx - 107.5, by + 0.5, 215, 21);
    ctx.font = "bold 6.8px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe848";
    ctx.fillText(`★ ACHIEVEMENT: ${at.name} (+${at.tickets} ★)`, bx, by + 9.5);
    ctx.font = "bold 5.6px monospace";
    ctx.fillStyle = "#9cf6ff";
    ctx.fillText(at.desc, bx, by + 18);
    ctx.restore();
  }

  // Progressive One-Step Beginner Tutorial Banner (vanishes cleanly after each action!)
  if (state.mode === "playing" && state.tutorial && state.tutorial.active) {
    drawTutorialBanner(ctx, state.tutorial, time);
  }

  // Subtitles are now rendered in the razor-sharp Retina #crt-dialog overlay (zero WebGL blur!)

  // Title screen is rendered via crisp interactive #title-overlay over the live CRT!
  if (state.mode === "title") {
    // live animated Backrooms attract screen behind #title-overlay
  } else if (state.storyCard) {
    // Rendered crisply in the Retina #descent-overlay!
  } else if (state.mode === "gameover") {
    drawEndOverlay(ctx, "SIGNAL LOST", "PRESS SPACE OR CLICK TO REWIND", time);
  } else if (state.mode === "victory") {
    drawEndOverlay(ctx, "ESCAPED LEVEL 99", "END OF TAPE — PRESS SPACE TO REPLAY", time);
  }

  ctx.restore();
}


function drawMinimap(ctx, state, time) {
  const rooms = state.dungeon.rooms;
  const cur = state.currentRoom;
  const apexKeys = new Set((state.dungeon.apexes || (state.dungeon.apex ? [state.dungeon.apex] : [])).map((a) => a.roomKey));
  const cellW = 10;
  const cellH = 7;
  const cx = BASE_W - 56;
  const cy = 26;

  ctx.save();
  ctx.fillStyle = "rgba(6, 8, 18, 0.74)";
  ctx.fillRect(BASE_W - 94, 10, 74, 34);
  ctx.strokeStyle = "rgba(116, 232, 255, 0.45)";
  ctx.lineWidth = 1;
  ctx.strokeRect(BASE_W - 93.5, 10.5, 73, 33);

  const allTapesReady = state.tapesCollected >= state.totalTapes;
  for (const r of rooms.values()) {
    const neighborVisited =
      rooms.get(`${r.gx + 1},${r.gy}`)?.visited ||
      rooms.get(`${r.gx - 1},${r.gy}`)?.visited ||
      rooms.get(`${r.gx},${r.gy + 1}`)?.visited ||
      rooms.get(`${r.gx},${r.gy - 1}`)?.visited;
    // QoL Compass: once all 3 VHS tapes are collected, always reveal the Exit CRT TV room on the minimap!
    const revealExit = allTapesReady && r.role === "exit";
    if (!r.visited && !neighborVisited && !revealExit) continue;

    let dx = r.gx - cur.gx;
    let dy = r.gy - cur.gy;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 2) {
      if (!revealExit) continue;
      dx = Math.max(-3, Math.min(3, dx));
      dy = Math.max(-2, Math.min(2, dy));
    }

    const rx = cx + dx * (cellW + 2) - cellW / 2;
    const ry = cy + dy * (cellH + 2) - cellH / 2;
    const key = `${r.gx},${r.gy}`;

    if (r === cur) {
      ctx.fillStyle = Math.floor(time * 5) % 2 === 0 ? "#fff4c2" : "#ffba42";
    } else if (revealExit) {
      ctx.fillStyle = Math.floor(time * 7) % 2 === 0 ? "#ffe848" : "#7cf6ff";
    } else if (!r.visited) {
      ctx.fillStyle = "rgba(110, 150, 185, 0.34)";
    } else if (r.role === "exit") {
      ctx.fillStyle = "#ffaa33";
    } else if (r.upgradePedestal && !r.upgradePedestal.collected) {
      ctx.fillStyle = Math.floor(time * 5) % 2 === 0 ? "#ff68e8" : "#ffe866";
    } else if (r.specialRoom === "anime_shrine") {
      ctx.fillStyle = Math.floor(time * 5) % 2 === 0 ? "#ff68e8" : "#48ff68";
    } else if (r.specialRoom) {
      ctx.fillStyle = "#48f29e";
    } else if (r.pickups && r.pickups.some((p) => p.type === "tape" && !p.collected)) {
      ctx.fillStyle = Math.floor(time * 4) % 2 === 0 ? "#ffe866" : "#ffaa33";
    } else if (r.rescueDog && !r.rescueDog.rescued) {
      ctx.fillStyle = Math.floor(time * 5) % 2 === 0 ? "#ff82b8" : "#ffffff";
    } else if (r.role === "tape" && r.pickups.some((p) => p.type === "tape" && !p.collected)) {
      ctx.fillStyle = "#3ceeff";
    } else if (r.mode === "sidescroll") {
      ctx.fillStyle = "#76e8a4";
    } else {
      ctx.fillStyle = "rgba(226, 174, 198, 0.72)";
    }
    ctx.fillRect(Math.round(rx), Math.round(ry), cellW, cellH);

    // Blinking crimson dot if the giant Apex Stalker is in this room!
    if (apexKeys.has(key) && Math.floor(time * 7) % 2 === 0) {
      ctx.fillStyle = "#ff2438";
      ctx.fillRect(Math.round(rx + 3), Math.round(ry + 1.5), 4, 4);
    }
  }
  ctx.restore();
}


function drawTutorialBanner(ctx, tut, time) {
  const step = tut.steps[tut.stepIdx];
  if (!step) return;

  const isDoneFlash = tut.completeFlash > 0;
  const titleText = isDoneFlash ? `✓  ${step.doneLabel}` : step.prompt;
  const subText = isDoneFlash ? "NEXT TIP..." : step.hint;

  ctx.save();
  const boxW = 236;
  const boxH = 22;
  const bx = Math.round((BASE_W - boxW) / 2);
  // Tucked cleanly at bottom of room so top-wall machines, terminal, & EXIT signs stay 100% unobstructed!
  const by = ROOM_OY + ROOM_H - 25;

  ctx.fillStyle = "rgba(8, 7, 18, 0.84)";
  ctx.fillRect(bx, by, boxW, boxH);
  const pulse = 0.65 + 0.35 * Math.sin(time * 5.2);
  ctx.strokeStyle = isDoneFlash
    ? "rgba(88, 255, 146, 0.95)"
    : `rgba(104, 242, 255, ${0.55 + 0.35 * pulse})`;
  ctx.lineWidth = 1.1;
  ctx.strokeRect(bx + 0.5, by + 0.5, boxW - 1, boxH - 1);

  ctx.font = "bold 6.2px monospace";
  ctx.textAlign = "left";
  ctx.fillStyle = isDoneFlash ? "#74ff9e" : "#ffca48";
  ctx.fillText(`${tut.stepIdx + 1}/${tut.steps.length}`, bx + 5, by + 9.5);

  ctx.textAlign = "center";
  ctx.font = "bold 7.6px monospace";
  ctx.fillStyle = isDoneFlash ? "#82ffaa" : "#ffffff";
  ctx.fillText(titleText, BASE_W / 2, by + 10);

  ctx.font = "bold 6.2px monospace";
  ctx.fillStyle = isDoneFlash ? "#b8ffd0" : "#8ef0ff";
  ctx.fillText(subText, BASE_W / 2, by + 18.5);
  ctx.restore();
}


function drawTitleOverlay(ctx, time) {
  ctx.fillStyle = "rgba(8, 6, 16, 0.56)";
  ctx.fillRect(0, 0, BASE_W, BASE_H);

  ctx.textAlign = "center";
  ctx.font = "bold 20px monospace";
  ctx.fillStyle = "#ff3e14";
  ctx.fillText("EXT3 // BACKROOMS 99", BASE_W / 2 - 2, 108);
  ctx.fillStyle = "#18b8ff";
  ctx.fillText("EXT3 // BACKROOMS 99", BASE_W / 2 + 2, 108);
  ctx.fillStyle = "#fff5e4";
  ctx.fillText("EXT3 // BACKROOMS 99", BASE_W / 2, 108);

  ctx.font = "bold 8.5px monospace";
  ctx.fillStyle = "#ffd778";
  ctx.fillText("LEVEL 00 THE LOBBY  →  LEVEL 99 THRESHOLD", BASE_W / 2, 129);

  ctx.fillStyle = "#a2f2ff";
  ctx.fillText("ALMOND WATER (SANITY) • HOLD [F] TO CRANK LIGHT", BASE_W / 2, 154);
  ctx.fillStyle = "#ff9cb4";
  ctx.fillText("FIGHT SMALL ENTITIES  •  RUN FROM THE BACTERIA", BASE_W / 2, 168);

  if (Math.floor(time * 2.4) % 2 === 0) {
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 10px monospace";
    ctx.fillText("[ PRESS ANY KEY OR CLICK TO ENTER LEVEL 00 ]", BASE_W / 2, 206);
  }
}

function drawStoryCardOverlay(ctx, card, time) {
  ctx.fillStyle = "rgba(5, 6, 14, 0.88)";
  ctx.fillRect(0, 0, BASE_W, BASE_H);

  // Subtle VHS horizontal scan band
  ctx.fillStyle = "rgba(82, 236, 255, 0.08)";
  ctx.fillRect(28, 76, BASE_W - 56, 134);
  ctx.strokeStyle = "rgba(110, 240, 255, 0.65)";
  ctx.lineWidth = 1.4;
  ctx.strokeRect(28.5, 76.5, BASE_W - 57, 133);

  ctx.textAlign = "center";
  ctx.font = "bold 9px monospace";
  ctx.fillStyle = "#ffca48";
  ctx.fillText(card.heading, BASE_W / 2, 98);

  // Balatro-style Floor Clear Grade Stamp (S+ / S / A / B) + Bonus Arcade Tickets!
  if (card.gradeInfo) {
    const gi = card.gradeInfo;
    const gx = BASE_W - 64;
    const gy = 104;
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(-0.14 + Math.sin(time * 4) * 0.03);
    ctx.fillStyle = "rgba(12, 8, 24, 0.92)";
    ctx.fillRect(-24, -18, 48, 34);
    ctx.strokeStyle = gi.color;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(-24, -18, 48, 34);
    ctx.font = "bold 17px monospace";
    ctx.fillStyle = gi.color;
    ctx.fillText(gi.grade, 0, 2);
    ctx.font = "bold 5.6px monospace";
    ctx.fillStyle = "#fff8dc";
    ctx.fillText(`+${gi.bonusTickets}★`, 0, 12);
    ctx.restore();
  }

  const lines = card.text.split("\n");
  ctx.font = "bold 8.5px monospace";
  lines.forEach((line, i) => {
    const y = 132 + i * 16;
    ctx.fillStyle = "rgba(255, 72, 180, 0.55)";
    ctx.fillText(line, BASE_W / 2 - 1, y);
    ctx.fillStyle = "#f2fbff";
    ctx.fillText(line, BASE_W / 2, y);
  });

  if (Math.floor(time * 2.5) % 2 === 0) {
    ctx.font = "bold 8px monospace";
    ctx.fillStyle = "#7cf6ff";
    ctx.fillText("[ PRESS SPACE OR CLICK TO CONTINUE ]", BASE_W / 2, 194);
  }
}

function drawEndOverlay(ctx, title, sub, time) {
  ctx.fillStyle = "rgba(12, 4, 12, 0.74)";
  ctx.fillRect(0, 0, BASE_W, BASE_H);
  ctx.textAlign = "center";
  ctx.font = "bold 20px monospace";
  ctx.fillStyle = "#ff3b28";
  ctx.fillText(title, BASE_W / 2 - 1, 126);
  ctx.fillStyle = "#fff0f4";
  ctx.fillText(title, BASE_W / 2, 126);
  if (Math.floor(time * 2.5) % 2 === 0) {
    ctx.font = "bold 9px monospace";
    ctx.fillStyle = "#ffd778";
    ctx.fillText(sub, BASE_W / 2, 156);
  }
}

function wrapTextLines(ctx, text, maxW) {
  const out = [];
  for (const para of String(text || "").split("\n")) {
    const words = para.split(/\s+/).filter(Boolean);
    let line = "";
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxW && line) {
        out.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) out.push(line);
  }
  return out;
}

// Native Full-Screen Vertical Portrait CRT OSD (for edge-to-edge iPhone portrait!)
// Docks compact HUD cleanly below the notch & top micro-bar, and lifts subtitles
// comfortably above the semi-transparent bottom-left/bottom-right thumb controls.
export function renderPortraitCRTOSD(ctx, state, time, W, H, layout = null) {
  const room = state.currentRoom;
  const cfg = state.dungeon.levelConfig;
  const pl = state.player;
  const roomKey = `${room.gx},${room.gy}`;
  const apexList = state.dungeon.apexes || (state.dungeon.apex ? [state.dungeon.apex] : []);
  const apexInRoom = apexList.find((a) => a.roomKey === roomKey);
  const topY = layout ? layout.hudTopY : 18;
  const viewTop = layout ? layout.viewTop : topY + 41;
  const deckTopY = layout ? layout.deckTopY : H - 88;

  ctx.save();

  // 1. Compact Top HUD Strip (Left: Level + Hearts + VHS + Sanity + Light, Right: Minimap)
  const mapW = 54;
  const mapH = 34;
  const leftW = W - mapW - 14;
  ctx.fillStyle = "rgba(8, 6, 16, 0.70)";
  ctx.fillRect(5, topY, leftW, 38);
  ctx.strokeStyle = "rgba(255, 202, 72, 0.28)";
  ctx.lineWidth = 0.8;
  ctx.strokeRect(5.5, topY + 0.5, leftW - 1, 37);

  // Channel + Level Title
  ctx.textAlign = "left";
  ctx.font = "bold 8px monospace";
  ctx.fillStyle = "#ffca42";
  ctx.fillText("EXT3", 9, topY + 9);
  ctx.fillStyle = "#ffe8ab";
  ctx.fillText(`${cfg.code} ${cfg.name.slice(0, 12)}`, 33, topY + 9);

  // Room Hazard / Bacteria Warning
  ctx.font = "bold 6.2px monospace";
  if (apexInRoom) {
    ctx.fillStyle = Math.floor(time * 8) % 2 === 0 ? "#ff3b28" : "#ffe266";
    ctx.fillText(`!! ${apexInRoom.name || "BIG BAD"} — RUN !!`, 9, topY + 17.5);
  } else {
    ctx.fillStyle = room.isDark ? "#66e8ff" : "#d8c4ff";
    ctx.fillText(`${room.id} // ${room.hazardTag.slice(0, 19)}`, 9, topY + 17.5);
  }

  // Hearts + 3 VHS Cassette Goal Slots
  for (let i = 0; i < pl.maxHp; i++) {
    const hx = 9 + i * 8;
    const hy = topY + 21;
    const filled = i < pl.hp;
    ctx.fillStyle = filled ? "#ff3e24" : "rgba(255, 90, 90, 0.24)";
    ctx.fillRect(hx, hy, 6, 5.5);
    if (filled) {
      ctx.fillStyle = "#ffe666";
      ctx.fillRect(hx + 1.5, hy + 1.5, 1.5, 1.5);
    }
  }
  const allTapes = state.tapesCollected >= state.totalTapes;
  const vhsPortX = 36 + Math.max(0, (pl.maxHp || 3) - 3) * 8;
  ctx.font = "bold 6.2px monospace";
  ctx.fillStyle = allTapes ? (Math.floor(time * 5) % 2 === 0 ? "#ffe866" : "#7cf6ff") : "#7cf6ff";
  ctx.fillText(allTapes ? "EXIT!" : "VHS:", vhsPortX, topY + 26);
  const slotX = vhsPortX + (allTapes ? 23 : 19);
  for (let i = 0; i < state.totalTapes; i++) {
    const got = i < state.tapesCollected;
    const sx = slotX + i * 9;
    ctx.fillStyle = got ? "#ffe248" : "rgba(82, 118, 138, 0.45)";
    ctx.fillRect(sx, topY + 21, 7, 5.5);
    ctx.fillStyle = got ? "#141022" : "rgba(18, 22, 34, 0.7)";
    ctx.fillRect(sx + 1, topY + 22.8, 1.6, 1.6);
    ctx.fillRect(sx + 4.2, topY + 22.8, 1.6, 1.6);
  }

  // Compact Sanity & Crank Light Bars
  const sanPct = Math.max(0, Math.min(1, pl.sanity / 100));
  const batPct = Math.max(0, Math.min(1, pl.battery / 100));
  ctx.font = "bold 6px monospace";
  ctx.fillStyle = sanPct < 0.3 ? "#ff4268" : "#78f0ff";
  ctx.fillText("SAN", 9, topY + 34.5);
  ctx.fillStyle = "rgba(42, 68, 86, 0.65)";
  ctx.fillRect(25, topY + 30, 38, 4.5);
  ctx.fillStyle = sanPct < 0.3 ? "#ff3b48" : "#3ce8ff";
  ctx.fillRect(25, topY + 30, Math.round(38 * sanPct), 4.5);

  ctx.fillStyle = pl.cranking ? "#9effb8" : "#ffd154";
  ctx.fillText(pl.cranking ? "CRK" : "LIT", 68, topY + 34.5);
  ctx.fillStyle = "rgba(68, 56, 26, 0.65)";
  ctx.fillRect(85, topY + 30, 38, 4.5);
  ctx.fillStyle = pl.cranking ? "#7eff8e" : (batPct < 0.22 ? "#ff4824" : "#ffe248");
  ctx.fillRect(85, topY + 30, Math.round(38 * batPct), 4.5);

  // Brass Tokens & Active Signal Combo pill in Portrait HUD!
  ctx.font = "bold 6.2px monospace";
  ctx.textAlign = "right";
  ctx.fillStyle = "#ffd84d";
  ctx.fillText(`${state.tokens || 0}¢`, 5 + leftW - 4, topY + 26);
  const pRank = state.combo ? getComboRank(state.combo.count) : { mult: 1 };
  if (pRank.mult >= 2) {
    ctx.fillStyle = pRank.color;
    ctx.fillText(`x${pRank.mult}`, 5 + leftW - 4, topY + 17.5);
  }
  ctx.textAlign = "left";

  // 2. Compact Top-Right Minimap
  const mx = W - mapW - 5;
  const my = topY;
  ctx.fillStyle = "rgba(6, 8, 18, 0.74)";
  ctx.fillRect(mx, my, mapW, mapH);
  ctx.strokeStyle = "rgba(116, 232, 255, 0.45)";
  ctx.lineWidth = 0.8;
  ctx.strokeRect(mx + 0.5, my + 0.5, mapW - 1, mapH - 1);

  const rooms = state.dungeon.rooms;
  const apexKeys = new Set((state.dungeon.apexes || (state.dungeon.apex ? [state.dungeon.apex] : [])).map((a) => a.roomKey));
  const cellW = 7;
  const cellH = 5;
  const mcx = mx + mapW / 2;
  const mcy = my + mapH / 2;
  const allTapesPort = state.tapesCollected >= state.totalTapes;
  for (const r of rooms.values()) {
    const neighborVisited =
      rooms.get(`${r.gx + 1},${r.gy}`)?.visited ||
      rooms.get(`${r.gx - 1},${r.gy}`)?.visited ||
      rooms.get(`${r.gx},${r.gy + 1}`)?.visited ||
      rooms.get(`${r.gx},${r.gy - 1}`)?.visited;
    const revealExit = allTapesPort && r.role === "exit";
    if (!r.visited && !neighborVisited && !revealExit) continue;
    let dx = r.gx - room.gx;
    let dy = r.gy - room.gy;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 2) {
      if (!revealExit) continue;
      dx = Math.max(-3, Math.min(3, dx));
      dy = Math.max(-2, Math.min(2, dy));
    }
    const rx = mcx + dx * (cellW + 1.5) - cellW / 2;
    const ry = mcy + dy * (cellH + 1.5) - cellH / 2;
    const key = `${r.gx},${r.gy}`;
    if (r === room) ctx.fillStyle = Math.floor(time * 5) % 2 === 0 ? "#fff4c2" : "#ffba42";
    else if (revealExit) ctx.fillStyle = Math.floor(time * 7) % 2 === 0 ? "#ffe848" : "#7cf6ff";
    else if (!r.visited) ctx.fillStyle = "rgba(110, 150, 185, 0.34)";
    else if (r.role === "exit") ctx.fillStyle = "#ffaa33";
    else if (r.upgradePedestal && !r.upgradePedestal.collected) ctx.fillStyle = Math.floor(time * 5) % 2 === 0 ? "#ff68e8" : "#ffe866";
    else if (r.specialRoom) ctx.fillStyle = "#48f29e";
    else if (r.rescueDog && !r.rescueDog.rescued) ctx.fillStyle = Math.floor(time * 5) % 2 === 0 ? "#ff82b8" : "#ffffff";
    else if (r.pickups && r.pickups.some((p) => p.type === "tape" && !p.collected)) ctx.fillStyle = "#3ceeff";
    else if (r.mode === "sidescroll") ctx.fillStyle = "#76e8a4";
    else ctx.fillStyle = "rgba(226, 174, 198, 0.72)";
    ctx.fillRect(Math.round(rx), Math.round(ry), cellW, cellH);
    if (apexKeys.has(key) && Math.floor(time * 7) % 2 === 0) {
      ctx.fillStyle = "#ff2438";
      ctx.fillRect(Math.round(rx + 2), Math.round(ry + 1), 3, 3);
    }
  }

  // 2b. Compact Gear / Mysterious Treat / Poodle Zoomies Pill Strip (when unlocked or carrying treats)
  const pUp = state.upgrades || {};
  const pBadges = [];
  if (pUp.spring_boots) pBadges.push("BOOTS");
  if (pUp.sonic_soda) pBadges.push("AMP");
  if (pUp.uv_lens) pBadges.push("UV");
  const pDog = state.dog;
  let stripText = "";
  let stripCol = "#ffd998";
  if (pDog && pDog.rescued) {
    if (pDog.assistTimer > 0) {
      stripText = `PUP ZOOM ${pDog.assistTimer.toFixed(0)}s • TREATS:${pDog.treats}`;
      stripCol = "#9cfaff";
    } else {
      stripText = `PUP READY • TREATS:${pDog.treats}`;
      stripCol = "#a8ffba";
    }
  } else if (pDog && pDog.treats > 0) {
    stripText = `MYST. TREATS:${pDog.treats}`;
  }
  if (pBadges.length) {
    stripText = stripText ? `${stripText} • [${pBadges.join(" ")}]` : `GEAR: [${pBadges.join(" ")}]`;
  }
  const tutOffsetY = stripText ? 12 : 0;
  if (stripText) {
    ctx.fillStyle = "rgba(8, 6, 18, 0.72)";
    ctx.fillRect(5, topY + 40, W - 10, 10);
    ctx.font = "bold 5.8px monospace";
    ctx.textAlign = "left";
    ctx.fillStyle = stripCol;
    ctx.fillText(stripText.slice(0, 34), 9, topY + 47);
  }

  // 3. Progressive Tutorial Banner (sits cleanly at top edge of game viewport!)
  if (state.mode === "playing" && state.tutorial && state.tutorial.active) {
    const tut = state.tutorial;
    const step = tut.steps[tut.stepIdx];
    if (step) {
      const isDone = tut.completeFlash > 0;
      const bw = W - 12;
      const bx = 6;
      const by = viewTop + 4;
      ctx.fillStyle = "rgba(8, 7, 18, 0.80)";
      ctx.fillRect(bx, by, bw, 25);
      ctx.strokeStyle = isDone ? "rgba(88, 255, 146, 0.95)" : "rgba(104, 242, 255, 0.78)";
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, 24);
      ctx.textAlign = "center";
      ctx.font = "bold 6.8px monospace";
      ctx.fillStyle = isDone ? "#82ffaa" : "#ffffff";
      ctx.fillText(isDone ? `✓ ${step.doneLabel}` : step.prompt, W / 2, by + 11);
      ctx.font = "bold 5.8px monospace";
      ctx.fillStyle = isDone ? "#b8ffd0" : "#8ef0ff";
      ctx.fillText((isDone ? "NEXT TIP..." : step.hint).slice(0, 36), W / 2, by + 20);
    }
  }

  // Subtitles are now rendered in the razor-sharp Retina #crt-dialog overlay above the controls!

  // 5. Portrait-Centered Overlays (Title uses #title-overlay over live CRT!)
  if (state.mode === "title") {
    // #title-overlay renders interactive menu above live CRT
  } else if (state.storyCard) {
    // Rendered crisply in the Retina #descent-overlay!
  } else if (state.mode === "gameover" || state.mode === "victory") {
    const title = state.mode === "gameover" ? "SIGNAL LOST" : "ESCAPED LV99";
    const sub = state.mode === "gameover" ? "TAP TO REWIND" : "END OF TAPE — TAP TO REPLAY";
    ctx.fillStyle = "rgba(12, 4, 12, 0.76)";
    ctx.fillRect(0, 0, W, H);
    const cy = Math.round(H * 0.42);
    ctx.textAlign = "center";
    ctx.font = "bold 16px monospace";
    ctx.fillStyle = "#ff3b28";
    ctx.fillText(title, W / 2 - 1, cy);
    ctx.fillStyle = "#fff0f4";
    ctx.fillText(title, W / 2, cy);
    if (Math.floor(time * 2.5) % 2 === 0) {
      ctx.font = "bold 8px monospace";
      ctx.fillStyle = "#ffd778";
      ctx.fillText(sub, W / 2, cy + 26);
    }
  }

  ctx.restore();
}



// ============================================================================
// 10x DIGITAL FIDELITY: THEMED WALL PROPS, FLOOR DECOR, EASTER EGGS,
// PERSPECTIVE PRISMS & ALIVE WHIMSY ATMOSPHERE!
// ============================================================================
function drawWallProps(ctx, room, pal, theme, time) {
  const props = room.decor && room.decor.wallProps;
  if (!props) return;
  for (const p of props) {
    const x = ROOM_OX + p.x;
    const y = 21;
    if (p.kind === "exit_sign") {
      // Glowing retro green/red EXIT box sign!
      ctx.fillStyle = "#16241c";
      ctx.fillRect(x - 11, y - 2, 22, 9);
      ctx.strokeStyle = "#48ff94";
      ctx.lineWidth = 0.8;
      ctx.strokeRect(x - 10.5, y - 1.5, 21, 8);
      ctx.font = "bold 6px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#7effb2";
      ctx.fillText("EXIT", x, y + 4.5);
      const g = ctx.createRadialGradient(x, y + 3, 2, x, y + 6, 20);
      g.addColorStop(0, "rgba(72, 255, 148, 0.24)");
      g.addColorStop(1, "rgba(72, 255, 148, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - 20, y - 10, 40, 34);
    } else if (p.kind === "painting") {
      // Crooked framed 1920s oil painting
      ctx.save();
      ctx.translate(x, y + 4);
      ctx.rotate(0.05);
      ctx.fillStyle = "#e8c468";
      ctx.fillRect(-10, -6, 20, 12);
      ctx.fillStyle = "#2b3d54";
      ctx.fillRect(-8, -4, 16, 8);
      ctx.fillStyle = "#d99e62";
      ctx.fillRect(-8, 1, 16, 3);
      ctx.fillStyle = "#fff1a8";
      ctx.fillRect(3, -3, 2, 2);
      ctx.restore();
    } else if (p.kind === "sconce" || p.kind === "barn_lantern") {
      const fl = 0.82 + 0.18 * Math.sin(time * 7 + x);
      const g = ctx.createRadialGradient(x, y + 4, 1, x, y + 5, 22);
      g.addColorStop(0, `rgba(255, 222, 130, ${0.42 * fl})`);
      g.addColorStop(1, "rgba(255, 190, 90, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - 22, y - 12, 44, 38);
      ctx.fillStyle = "#8a6228";
      ctx.fillRect(x - 2, y + 1, 4, 7);
      ctx.fillStyle = "#fff4b8";
      ctx.fillRect(x - 3, y - 1, 6, 4);
    } else if (p.kind === "room_num") {
      ctx.fillStyle = "#e6be64";
      ctx.fillRect(x - 9, y, 18, 8);
      ctx.fillStyle = "#281018";
      ctx.font = "bold 6px monospace";
      ctx.textAlign = "center";
      ctx.fillText(String(p.num), x, y + 6);
    } else if (p.kind === "neon_bar" || p.kind === "marquee") {
      const col = Math.floor(time * 2 + x) % 2 === 0 ? "#ff38c8" : "#3cf4ff";
      const g = ctx.createRadialGradient(x, y + 4, 2, x, y + 5, 24);
      g.addColorStop(0, col === "#ff38c8" ? "rgba(255,56,200,0.34)" : "rgba(60,244,255,0.34)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - 24, y - 12, 48, 36);
      ctx.fillStyle = col;
      ctx.fillRect(x - 12, y + 2, 24, 2.5);
      if (p.kind === "marquee") {
        ctx.font = "bold 5.5px monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#fff8d8";
        ctx.fillText("PIZZA!", x, y + 10);
      }
    } else if (p.kind === "breaker" || p.kind === "gauge") {
      ctx.fillStyle = "#2d323a";
      ctx.fillRect(x - 7, y - 1, 14, 12);
      ctx.strokeStyle = "#828e9e";
      ctx.lineWidth = 0.8;
      ctx.strokeRect(x - 6.5, y - 0.5, 13, 11);
      ctx.fillStyle = Math.floor(time * 4 + x) % 2 === 0 ? "#ff4238" : "#48ff88";
      ctx.fillRect(x - 4, y + 2, 2.5, 2.5);
      ctx.fillStyle = "#ffe066";
      ctx.fillRect(x + 1, y + 2, 3.5, 5);
    } else if (p.kind === "rain_window" || p.kind === "sun_window") {
      const isSun = p.kind === "sun_window";
      const realRain = !isSun ? getRealImage("rainWindow") : null;
      // Crisp 32-bit pixel window casing
      ctx.fillStyle = "#0a0d14";
      ctx.fillRect(x - 16, y - 4, 32, 17);
      ctx.fillStyle = "#2b3646";
      ctx.fillRect(x - 15, y - 3, 30, 15);
      if (realRain) {
        // HYPER-REALISTIC MIDNIGHT RAIN-STREAKED WINDOW PHOTOGRAPH!
        ctx.save();
        ctx.beginPath();
        ctx.rect(x - 13, y - 1, 26, 11);
        ctx.clip();
        ctx.imageSmoothingEnabled = true;
        const driftY = Math.sin(time * 0.7 + x) * 2;
        ctx.drawImage(realRain, x - 14, y - 4 + driftY, 28, 18);
        // Live animated glistening raindrops streaking over the photo glass!
        ctx.fillStyle = "rgba(196, 244, 255, 0.72)";
        for (let r = 0; r < 6; r++) {
          const ry = y - 1 + ((time * 26 + r * 3.1 + x) % 10);
          ctx.fillRect(x - 11 + r * 4.4, ry, 1, 2.5);
        }
        ctx.restore();
        // Subtle neon-rain spill glow onto wall below window
        const rGlow = ctx.createRadialGradient(x, y + 6, 2, x, y + 12, 22);
        rGlow.addColorStop(0, "rgba(104, 208, 255, 0.24)");
        rGlow.addColorStop(1, "rgba(104, 208, 255, 0)");
        ctx.fillStyle = rGlow;
        ctx.fillRect(x - 22, y - 4, 44, 34);
      } else {
        ctx.fillStyle = isSun ? "#ffe896" : "#224a78";
        ctx.fillRect(x - 13, y - 1, 26, 11);
        ctx.fillStyle = isSun ? "rgba(255, 255, 230, 0.7)" : "rgba(148, 224, 255, 0.55)";
        if (!isSun) {
          for (let r = 0; r < 5; r++) {
            const ry = (y + ((time * 24 + r * 3.7 + x) % 8));
            ctx.fillRect(x - 10 + r * 4.5, ry, 1, 2.5);
          }
        } else {
          ctx.fillRect(x - 13, y + 4, 26, 1);
          ctx.fillRect(x, y - 1, 1, 11);
        }
      }
    } else if (p.kind === "abc_banner" || p.kind === "crayon_sun") {
      const cols = ["#ff5278", "#ffe248", "#48e8ff", "#7eff8e"];
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = cols[i];
        ctx.beginPath();
        ctx.moveTo(x - 14 + i * 7, y);
        ctx.lineTo(x - 7 + i * 7, y);
        ctx.lineTo(x - 10.5 + i * 7, y + 7);
        ctx.closePath();
        ctx.fill();
      }
    } else if (p.kind === "clock" || p.kind === "pool_clock") {
      ctx.fillStyle = "#f4f2eb";
      ctx.beginPath();
      ctx.arc(x, y + 4, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#2b2832";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y + 4);
      ctx.lineTo(x + Math.cos(time * 0.5) * 3.5, y + 4 + Math.sin(time * 0.5) * 3.5);
      ctx.stroke();
    } else if (p.kind === "tile_arch") {
      ctx.fillStyle = "rgba(18, 34, 48, 0.35)";
      ctx.beginPath();
      ctx.arc(x, y + 5, 8, Math.PI, 0);
      ctx.lineTo(x + 8, y + 12);
      ctx.lineTo(x - 8, y + 12);
      ctx.closePath();
      ctx.fill();
    } else if (p.kind === "bulletin" || p.kind === "sticky_wall") {
      ctx.fillStyle = "#9c6d3b";
      ctx.fillRect(x - 11, y - 1, 22, 11);
      ctx.fillStyle = "#ffe866";
      ctx.fillRect(x - 8, y + 1, 4, 4);
      ctx.fillStyle = "#8cf6ff";
      ctx.fillRect(x - 2, y + 2, 5, 4);
      ctx.fillStyle = "#ff94b8";
      ctx.fillRect(x + 5, y + 1, 4, 4);
    }
  }
}

function drawRoomDecor(ctx, room, pal, theme, time) {
  const decor = room.decor;
  if (!decor) return;

  // Ambient Occlusion wall-floor contact shadow around all 4 edges (instant 3D depth!)
  const aoL = ctx.createLinearGradient(ROOM_OX, 0, ROOM_OX + 10, 0);
  aoL.addColorStop(0, "rgba(10, 8, 18, 0.32)");
  aoL.addColorStop(1, "rgba(10, 8, 18, 0)");
  ctx.fillStyle = aoL;
  ctx.fillRect(ROOM_OX, ROOM_OY, 10, ROOM_H);

  const aoR = ctx.createLinearGradient(ROOM_OX + ROOM_W, 0, ROOM_OX + ROOM_W - 10, 0);
  aoR.addColorStop(0, "rgba(10, 8, 18, 0.32)");
  aoR.addColorStop(1, "rgba(10, 8, 18, 0)");
  ctx.fillStyle = aoR;
  ctx.fillRect(ROOM_OX + ROOM_W - 10, ROOM_OY, 10, ROOM_H);

  const aoB = ctx.createLinearGradient(0, ROOM_OY + ROOM_H, 0, ROOM_OY + ROOM_H - 10);
  aoB.addColorStop(0, "rgba(10, 8, 18, 0.36)");
  aoB.addColorStop(1, "rgba(10, 8, 18, 0)");
  ctx.fillStyle = aoB;
  ctx.fillRect(ROOM_OX, ROOM_OY + ROOM_H - 10, ROOM_W, 10);

  // Rugs, Runners, Mats & Crosswalks
  for (const rug of decor.rugs || []) {
    if (rug.kind === "runner") {
      const rx = ROOM_OX + rug.x;
      const ry = ROOM_OY + rug.y;
      ctx.fillStyle = rug.color;
      ctx.fillRect(rx, ry, rug.w, rug.h);
      ctx.strokeStyle = rug.trim;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(rx + 2.5, ry + 2.5, rug.w - 5, rug.h - 5);
      // Ornate gold diamond motif down the carpet runner
      ctx.fillStyle = "rgba(248, 206, 108, 0.36)";
      for (let dy = ry + 14; dy < ry + rug.h - 14; dy += 22) {
        ctx.beginPath();
        ctx.moveTo(rx + rug.w / 2, dy - 6);
        ctx.lineTo(rx + rug.w / 2 + 8, dy);
        ctx.lineTo(rx + rug.w / 2, dy + 6);
        ctx.lineTo(rx + rug.w / 2 - 8, dy);
        ctx.closePath();
        ctx.fill();
      }
    } else if (rug.kind === "stain") {
      ctx.fillStyle = "rgba(74, 58, 18, 0.22)";
      ctx.beginPath();
      ctx.ellipse(ROOM_OX + rug.x, ROOM_OY + rug.y, rug.w * 0.5, rug.h * 0.5, 0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (rug.kind === "star_mat") {
      const rx = ROOM_OX + rug.x;
      const ry = ROOM_OY + rug.y;
      ctx.fillStyle = "rgba(62, 134, 248, 0.28)";
      ctx.fillRect(rx, ry, rug.w, rug.h);
      ctx.strokeStyle = "rgba(255, 224, 86, 0.65)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rx + 1, ry + 1, rug.w - 2, rug.h - 2);
    } else if (rug.kind === "neon_ring") {
      ctx.strokeStyle = "rgba(255, 56, 200, 0.42)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ROOM_OX + rug.x, ROOM_OY + rug.y, rug.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(60, 244, 255, 0.36)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(ROOM_OX + rug.x, ROOM_OY + rug.y, rug.r - 6, 0, Math.PI * 2);
      ctx.stroke();
    } else if (rug.kind === "crosswalk") {
      ctx.fillStyle = "rgba(235, 242, 255, 0.24)";
      for (let cx = ROOM_OX + 18; cx < ROOM_OX + ROOM_W - 24; cx += 24) {
        ctx.fillRect(cx, ROOM_OY + rug.y + 4, 14, 5);
        ctx.fillRect(cx, ROOM_OY + rug.y + 16, 14, 5);
      }
    }
  }

  // Tactile Scattered Floor Details (swaying wheat, papers, grates, flowers, crayon scribbles!)
  for (const d of decor.details || []) {
    const x = ROOM_OX + d.x;
    const y = ROOM_OY + d.y;
    if (d.kind === "wheat") {
      const sway = Math.sin(time * 2.6 + d.x * 0.08) * 2.2;
      ctx.strokeStyle = "#e8c852";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x - 3, y + 4);
      ctx.lineTo(x - 3 + sway, y - 5);
      ctx.moveTo(x, y + 4);
      ctx.lineTo(x + sway * 1.1, y - 7);
      ctx.moveTo(x + 3, y + 4);
      ctx.lineTo(x + 3 + sway * 0.9, y - 4);
      ctx.stroke();
    } else if (d.kind === "flower") {
      ctx.fillStyle = "#52a848";
      ctx.fillRect(x, y, 1.5, 4);
      ctx.fillStyle = d.seed % 2 === 0 ? "#fff4a8" : "#ff8cb8";
      ctx.fillRect(x - 1.5, y - 2, 4, 3);
    } else if (d.kind === "paper") {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((d.seed % 7 - 3) * 0.16);
      ctx.fillStyle = "rgba(246, 242, 224, 0.78)";
      ctx.fillRect(-4, -3, 8, 6);
      ctx.fillStyle = "rgba(62, 68, 84, 0.45)";
      ctx.fillRect(-2.5, -1, 5, 1);
      ctx.fillRect(-2.5, 1, 3.5, 1);
      ctx.restore();
    } else if (d.kind === "grate") {
      ctx.fillStyle = "rgba(14, 16, 20, 0.56)";
      ctx.fillRect(x - 7, y - 5, 14, 10);
      ctx.fillStyle = "rgba(130, 142, 152, 0.52)";
      for (let gx = x - 5; gx <= x + 5; gx += 3) ctx.fillRect(gx, y - 4, 1, 8);
    } else if (d.kind === "cable") {
      ctx.strokeStyle = "rgba(24, 22, 32, 0.65)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x - 10, y);
      ctx.quadraticCurveTo(x, y + 5, x + 10, y - 2);
      ctx.stroke();
    } else if (d.kind === "crayon_scribble") {
      ctx.strokeStyle = d.seed % 3 === 0 ? "#ff4e88" : d.seed % 3 === 1 ? "#3ceeff" : "#ffe248";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 1.6);
      ctx.stroke();
    } else if (d.kind === "confetti") {
      ctx.fillStyle = d.seed % 2 === 0 ? "#ff42c8" : "#42f4ff";
      ctx.fillRect(x, y, 2.5, 2.5);
      ctx.fillStyle = "#ffe842";
      ctx.fillRect(x + 4, y - 2, 2, 2);
    } else if (d.kind === "tile_glint") {
      const gl = 0.25 + 0.45 * Math.sin(time * 3 + d.seed);
      ctx.fillStyle = `rgba(255, 255, 255, ${gl})`;
      ctx.fillRect(x, y, 3, 1);
      ctx.fillRect(x + 1, y - 1, 1, 3);
    }
  }
}

function drawPrismPad(ctx, pad, state, time) {
  const px = ROOM_OX + pad.x;
  const py = ROOM_OY + pad.y;
  const pulse = 0.7 + 0.3 * Math.sin(time * 5.0);
  const close = state && Math.hypot(state.player.x - pad.x, state.player.y - pad.y) < 38;

  ctx.save();
  const g = ctx.createRadialGradient(px, py, 2, px, py, 24);
  g.addColorStop(0, pad.active ? "rgba(255, 224, 86, 0.58)" : "rgba(72, 236, 255, 0.42)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(px - 24, py - 24, 48, 48);

  // Rotating Escher diamond prism on the floor!
  ctx.translate(px, py);
  ctx.rotate(time * (pad.active ? 1.8 : 0.7));
  ctx.strokeStyle = pad.active ? "#ffe866" : `rgba(104, 246, 255, ${0.7 + 0.3 * pulse})`;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-9, -9, 18, 18);
  ctx.strokeStyle = "#ff42b8";
  ctx.lineWidth = 1;
  ctx.strokeRect(-5.5, -5.5, 11, 11);
  ctx.restore();

  const tag =
    pad.kind === "iso" ? (pad.active ? "[E] FLAT VIEW" : "[E] 3D TILT") :
    pad.kind === "tiny" ? (pad.active ? "[E] NORMAL" : "[E] TINY MODE") :
    (pad.active ? "[E] NORMAL" : "[E] GIANT MODE");
  ctx.font = "bold 6.2px monospace";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(8, 6, 18, 0.78)";
  ctx.fillRect(Math.round(px - 28), Math.round(py - 21), 56, 8.5);
  ctx.fillStyle = close ? "#ffe866" : "#9cfaff";
  ctx.fillText(tag, Math.round(px), Math.round(py - 14.5));
}

function drawEasterEgg(ctx, ex, ey, egg, state, time) {
  const bob = Math.sin(time * 3.8 + ex) * 1.5;
  const close = state && Math.hypot(state.player.x - egg.x, state.player.y - egg.y) < 38;

  // Faint whimsical golden twinkle
  if (!egg.found) {
    const sp = 0.45 + 0.55 * Math.sin(time * 6 + ex);
    ctx.fillStyle = `rgba(255, 240, 148, ${0.42 * sp})`;
    ctx.beginPath();
    ctx.arc(ex, ey - 3, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(Math.round(ex), Math.round(ey + bob));
  if (egg.id === "rubber_duck") {
    ctx.fillStyle = "#ffe036";
    ctx.beginPath();
    ctx.ellipse(0, 1, 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(3, -3.5, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ff6820";
    ctx.fillRect(5.5, -4, 3, 1.8);
    ctx.fillStyle = "#121018";
    ctx.fillRect(3.5, -4.5, 1.2, 1.2);
  } else if (egg.id === "plush_dino") {
    ctx.fillStyle = "#52d878";
    ctx.fillRect(-4, -5, 7, 9);
    ctx.fillRect(1, -8, 5, 4);
    ctx.fillStyle = "#ffe866";
    ctx.fillRect(-6, -4, 2, 2);
    ctx.fillRect(-6, -1, 2, 2);
    ctx.fillStyle = "#121018";
    ctx.fillRect(4, -7, 1.2, 1.2);
  } else if (egg.id === "gramophone") {
    ctx.fillStyle = "#6e3e1e";
    ctx.fillRect(-6, 0, 12, 6);
    ctx.fillStyle = "#f0c858";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(7, -8);
    ctx.lineTo(1, -10);
    ctx.closePath();
    ctx.fill();
  } else if (egg.id === "party_note") {
    ctx.fillStyle = "#ffe854";
    ctx.fillRect(-5, -5, 10, 10);
    ctx.fillStyle = "#14101c";
    ctx.font = "bold 7px monospace";
    ctx.textAlign = "center";
    ctx.fillText("=)", 0, 2);
  } else if (egg.id === "paper_boat") {
    ctx.fillStyle = "#f4f6ff";
    ctx.beginPath();
    ctx.moveTo(-7, 1);
    ctx.lineTo(7, 1);
    ctx.lineTo(4, 5);
    ctx.lineTo(-4, 5);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-4, 1);
    ctx.lineTo(0, -6);
    ctx.lineTo(4, 1);
    ctx.closePath();
    ctx.fill();
  } else {
    // Squeaky bone / chalk door / arcade sticker
    ctx.fillStyle = egg.id === "squeaky_bone" ? "#ff58b8" : "#7cf6ff";
    ctx.fillRect(-5, -4, 10, 8);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1;
    ctx.strokeRect(-5, -4, 10, 8);
  }
  ctx.restore();

  if (close) {
    ctx.font = "bold 6.2px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(8, 6, 16, 0.82)";
    ctx.fillRect(Math.round(ex - 26), Math.round(ey - 19), 52, 8.5);
    ctx.fillStyle = egg.found ? "#a8f6ff" : "#ffe866";
    ctx.fillText(egg.found ? "SECRET ✓" : "[E] SECRET", Math.round(ex), Math.round(ey - 12.5));
  }
}

function drawWhimsyAtmosphere(ctx, room, pal, theme, state, time) {
  const cfg = state && state.dungeon ? state.dungeon.levelConfig : null;
  const whimsy = (cfg && cfg.whimsy) || "dust_motes";
  const ruleId = cfg && cfg.rule ? cfg.rule.id : "";

  ctx.save();
  // 1. Diagonal golden sunbeams on Lobby / Meadow / Courtyard!
  if (whimsy === "dust_sunbeams" || whimsy === "wheat_pollen" || whimsy === "petals") {
    const beamGrad = ctx.createLinearGradient(ROOM_OX + 40, ROOM_OY, ROOM_OX + 170, ROOM_OY + ROOM_H);
    beamGrad.addColorStop(0, "rgba(255, 246, 196, 0.13)");
    beamGrad.addColorStop(1, "rgba(255, 246, 196, 0)");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(ROOM_OX + 44, ROOM_OY);
    ctx.lineTo(ROOM_OX + 104, ROOM_OY);
    ctx.lineTo(ROOM_OX + 190, ROOM_OY + ROOM_H);
    ctx.lineTo(ROOM_OX + 120, ROOM_OY + ROOM_H);
    ctx.closePath();
    ctx.fill();
  }

  // 2. Floating Theme-Specific Whimsy Motes (dust, bubbles, petals, stars, fireflies, sparks!)
  const count = 14;
  for (let i = 0; i < count; i++) {
    const seed = i * 47.3 + (room.decor ? room.decor.seed * 0.01 : 0);
    let px = ROOM_OX + ((Math.sin(seed) * 0.5 + 0.5) * ROOM_W + Math.sin(time * 0.6 + i) * 14 + ROOM_W) % ROOM_W;
    let py = ROOM_OY + (((i * 29 + time * (whimsy === "bubbles" || whimsy === "void_embers" ? -14 : 10)) % ROOM_H) + ROOM_H) % ROOM_H;
    const tw = 0.45 + 0.55 * Math.sin(time * 4.2 + i * 1.9);

    if (whimsy === "bubbles") {
      ctx.strokeStyle = `rgba(196, 255, 252, ${0.42 * tw})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(px, py, 1.8 + (i % 2), 0, Math.PI * 2);
      ctx.stroke();
    } else if (whimsy === "petals") {
      ctx.fillStyle = i % 2 === 0 ? `rgba(255, 176, 206, ${0.65 * tw})` : `rgba(176, 255, 224, ${0.6 * tw})`;
      ctx.fillRect(px, py, 2.5, 1.5);
    } else if (whimsy === "crayon_stars") {
      ctx.fillStyle = i % 3 === 0 ? "#ffe866" : i % 3 === 1 ? "#ff6ca8" : "#6cf6ff";
      ctx.globalAlpha = 0.55 * tw;
      ctx.fillRect(px - 1.5, py, 3, 1);
      ctx.fillRect(px, py - 1.5, 1, 3);
      ctx.globalAlpha = 1;
    } else if (whimsy === "neon_sparks" || whimsy === "electric_sparks") {
      ctx.fillStyle = whimsy === "electric_sparks" ? `rgba(98, 244, 255, ${0.85 * tw})` : (i % 2 === 0 ? `rgba(255, 68, 214, ${0.75 * tw})` : `rgba(72, 246, 255, ${0.75 * tw})`);
      ctx.fillRect(px, py, 2, 2);
    } else if (whimsy === "fireflies" || whimsy === "gold_motes" || whimsy === "wheat_pollen") {
      ctx.fillStyle = `rgba(255, 236, 132, ${0.68 * tw})`;
      ctx.fillRect(px, py, 2, 2);
    } else if (whimsy === "void_embers") {
      ctx.fillStyle = i % 2 === 0 ? `rgba(255, 58, 72, ${0.65 * tw})` : `rgba(72, 236, 255, ${0.55 * tw})`;
      ctx.fillRect(px, py, 1.8, 1.8);
    } else {
      ctx.fillStyle = `rgba(255, 248, 214, ${0.38 * tw})`;
      ctx.fillRect(px, py, 1.6, 1.6);
    }
  }

  // 3. Pipe Dreams Pressurized Wall Steam Jets!
  for (const v of room.steamVents || []) {
    const burst = Math.max(0, Math.sin(time * 2.1 + v.phase));
    if (burst > 0.25) {
      for (let k = 0; k < 4; k++) {
        const sx = ROOM_OX + v.x + Math.sin(time * 5 + k) * 4;
        const sy = ROOM_OY + v.y + k * 9 + ((time * 26) % 10);
        ctx.fillStyle = `rgba(226, 242, 255, ${(0.22 - k * 0.04) * burst})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 4 + k * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 4. Level 97 (THE LIGHTHOUSE) — Rotating Golden Lighthouse Searchlight Sweep!
  if (ruleId === "lighthouse") {
    const lx = ROOM_OX + ROOM_W / 2;
    const ly = ROOM_OY + 16;
    const angle = time * 0.72;
    const beam = ctx.createRadialGradient(lx, ly, 4, lx, ly, 240);
    beam.addColorStop(0, "rgba(255, 244, 168, 0.38)");
    beam.addColorStop(0.6, "rgba(255, 224, 118, 0.16)");
    beam.addColorStop(1, "rgba(255, 210, 90, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.arc(lx, ly, 240, angle - 0.22, angle + 0.22);
    ctx.closePath();
    ctx.fill();
  }

  // 5. Level 94 (MOTION) — Authentic Day / Night Stop-Motion Cycle!
  if (ruleId === "motion" && state && state.motionNightBlend > 0.02) {
    ctx.fillStyle = `rgba(10, 8, 28, ${state.motionNightBlend * 0.56})`;
    ctx.fillRect(ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);
  }

  ctx.restore();
}

function drawUpgradePedestal(ctx, ux, uy, up, state, time) {
  const pulse = 0.72 + 0.28 * Math.sin(time * 5.2);
  const bob = Math.sin(time * 4.4) * 2.5;
  const close = state && Math.hypot(state.player.x - up.x, state.player.y - up.y) < 42;

  ctx.save();
  // Radiant holographic plinth glow
  const g = ctx.createRadialGradient(ux, uy - 4, 2, ux, uy - 4, 30);
  g.addColorStop(0, `rgba(122, 246, 255, ${0.58 * pulse})`);
  g.addColorStop(0.55, `rgba(255, 86, 214, ${0.28 * pulse})`);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(ux - 30, uy - 34, 60, 60);

  // Heavy retro Async laboratory plinth base
  ctx.fillStyle = "#1b2234";
  ctx.fillRect(Math.round(ux - 11), Math.round(uy + 2), 22, 7);
  ctx.fillStyle = "#485878";
  ctx.fillRect(Math.round(ux - 9), Math.round(uy), 18, 3);
  ctx.fillStyle = "#8ef6ff";
  ctx.fillRect(Math.round(ux - 7), Math.round(uy + 1), 14, 1.5);

  // Floating practical artifact icon above plinth!
  const iy = Math.round(uy - 10 + bob);
  if (up.id === "spring_boots") {
    // Coiled golden-cyan Spring Boots!
    ctx.strokeStyle = "#8ef6ff";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(ux - 4, iy + 5); ctx.lineTo(ux + 4, iy + 3); ctx.lineTo(ux - 4, iy + 1); ctx.lineTo(ux + 4, iy - 1);
    ctx.stroke();
    ctx.fillStyle = "#ffe248";
    ctx.fillRect(Math.round(ux - 6), iy - 6, 12, 6);
    ctx.fillStyle = "#ff4e88";
    ctx.fillRect(Math.round(ux - 6), iy - 2, 12, 2);
  } else if (up.id === "sonic_soda") {
    // Fizzy cyan/red B-Soda pressurized canister!
    ctx.fillStyle = "#2ce8ff";
    ctx.fillRect(Math.round(ux - 5), iy - 7, 10, 13);
    ctx.fillStyle = "#ff3b68";
    ctx.fillRect(Math.round(ux - 5), iy - 2, 10, 4);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(Math.round(ux - 4), iy - 8, 8, 2);
  } else {
    // UV Phantom Lens crystal prism!
    ctx.fillStyle = "#b878ff";
    ctx.beginPath();
    ctx.moveTo(ux, iy - 8);
    ctx.lineTo(ux + 7, iy);
    ctx.lineTo(ux, iy + 7);
    ctx.lineTo(ux - 7, iy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#9cfaff";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Clear floating name & prompt badge
  ctx.font = "bold 6.2px monospace";
  ctx.textAlign = "center";
  const label = close ? `[E] GET ${up.name}` : up.name;
  const tw = ctx.measureText(label).width + 8;
  ctx.fillStyle = "rgba(8, 6, 20, 0.86)";
  ctx.fillRect(Math.round(ux - tw / 2), Math.round(uy - 28), Math.round(tw), 9);
  ctx.strokeStyle = close ? "#ffe866" : "#7cf6ff";
  ctx.lineWidth = 0.9;
  ctx.strokeRect(Math.round(ux - tw / 2) + 0.5, Math.round(uy - 28) + 0.5, Math.round(tw) - 1, 8);
  ctx.fillStyle = close ? "#ffe866" : "#b8faff";
  ctx.fillText(label, Math.round(ux), Math.round(uy - 21.5));
  ctx.restore();
}

function drawCrackedVault(ctx, vx, vy, cv, state, time) {
  const hasSoda = !!(state && state.upgrades && state.upgrades.sonic_soda);
  const close = state && Math.hypot(state.player.x - cv.x, state.player.y - cv.y) < 52;
  const shimmer = 0.55 + 0.45 * Math.sin(time * 4.5);

  ctx.save();
  // Reinforced riveted steel vault cube
  ctx.fillStyle = "rgba(6, 8, 16, 0.45)";
  ctx.fillRect(Math.round(vx - 11), Math.round(vy + 4), 22, 6);
  ctx.fillStyle = "#2b3244";
  ctx.fillRect(Math.round(vx - 11), Math.round(vy - 12), 22, 18);
  ctx.strokeStyle = "#6e809e";
  ctx.lineWidth = 1.2;
  ctx.strokeRect(Math.round(vx - 10.5), Math.round(vy - 11.5), 21, 17);

  // Corner steel rivets
  ctx.fillStyle = "#9cb0cc";
  ctx.fillRect(Math.round(vx - 9), Math.round(vy - 10), 2, 2);
  ctx.fillRect(Math.round(vx + 7), Math.round(vy - 10), 2, 2);
  ctx.fillRect(Math.round(vx - 9), Math.round(vy + 2), 2, 2);
  ctx.fillRect(Math.round(vx + 7), Math.round(vy + 2), 2, 2);

  // Glowing golden-cyan fracture crack running across the front face!
  ctx.strokeStyle = hasSoda
    ? `rgba(108, 255, 198, ${0.7 + 0.3 * shimmer})`
    : `rgba(255, 196, 82, ${0.55 + 0.4 * shimmer})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(vx - 6, vy - 9);
  ctx.lineTo(vx - 1, vy - 4);
  ctx.lineTo(vx + 3, vy - 6);
  ctx.lineTo(vx + 6, vy + 2);
  ctx.stroke();

  if (close || hasSoda) {
    const label = hasSoda ? "[SPACE] SMASH VAULT!" : "CRACKED VAULT [LV02 AMP]";
    ctx.font = "bold 5.8px monospace";
    ctx.textAlign = "center";
    const tw = ctx.measureText(label).width + 8;
    ctx.fillStyle = "rgba(8, 6, 18, 0.86)";
    ctx.fillRect(Math.round(vx - tw / 2), Math.round(vy - 24), Math.round(tw), 8.5);
    ctx.fillStyle = hasSoda ? "#8effbe" : "#ffbe7a";
    ctx.fillText(label, Math.round(vx), Math.round(vy - 17.8));
  }
  ctx.restore();
}

function drawSavePointCRT(ctx, sx, sy, spPos, state, time) {
  const pulse = 0.72 + 0.28 * Math.sin(time * 4.8);
  const close = state && Math.hypot(state.player.x - spPos.x, state.player.y - spPos.y) < 48;
  ctx.save();
  // Warm emerald checkpoint sanctuary glow!
  const g = ctx.createRadialGradient(sx, sy - 4, 2, sx, sy - 4, 30);
  g.addColorStop(0, `rgba(92, 255, 168, ${0.52 * pulse})`);
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(sx - 30, sy - 34, 60, 60);

  // Retro green-screen Checkpoint Monitor + floppy/VHS slot
  ctx.fillStyle = "#1b2824";
  ctx.fillRect(Math.round(sx - 10), Math.round(sy - 13), 20, 16);
  ctx.strokeStyle = "#6cffb4";
  ctx.lineWidth = 1.2;
  ctx.strokeRect(Math.round(sx - 9.5), Math.round(sy - 12.5), 19, 15);
  ctx.fillStyle = `rgba(98, 255, 174, ${0.75 + 0.25 * pulse})`;
  ctx.fillRect(Math.round(sx - 7), Math.round(sy - 10), 14, 9);
  ctx.fillStyle = "#0e2218";
  ctx.fillRect(Math.round(sx - 5), Math.round(sy - 7), 10, 1.5);
  ctx.fillRect(Math.round(sx - 5), Math.round(sy - 4.5), 7, 1.5);

  const label = close ? "[E] SAVE & HEAL" : "CHECKPOINT";
  ctx.font = "bold 6px monospace";
  ctx.textAlign = "center";
  const tw = ctx.measureText(label).width + 8;
  ctx.fillStyle = "rgba(6, 16, 12, 0.86)";
  ctx.fillRect(Math.round(sx - tw / 2), Math.round(sy - 25), Math.round(tw), 8.5);
  ctx.fillStyle = close ? "#ffe866" : "#8effbe";
  ctx.fillText(label, Math.round(sx), Math.round(sy - 18.8));
  ctx.restore();
}

// ============================================================================
// LEVEL 00 MANDATORY EASTER EGG: BRIGHT OAKS BOULEVARD CUL-DE-SAC!
// ============================================================================
function getBrightOaksSkin(room) {
  const fl = (room.brightOaks && typeof room.brightOaks.floorNum === "number") ? room.brightOaks.floorNum : 0;
  const pal = room.palette || {};
  const skins = {
    0: { lawn: "#2b4d2e", tuft: "#345e36", island: "#3b6b3e", sidewalk: "#c8c4b8", asphalt: "#363842", hwy: "#242730", divider: "#ffd648", signBg: "#0e7a3b", signTxt: "BRIGHTON OAKS BLVD", houseWall: "#d4cbb8", roofA: "#5a3d36", roofB: "#3a495c", weather: "fireflies" },
    1: { lawn: "#3c424a", tuft: "#4d5560", island: "#4b525c", sidewalk: "#9ca2aa", asphalt: "#2b2f36", hwy: "#1e2228", divider: "#ffe248", signBg: "#344658", signTxt: "BAY 01 // BRIGHTON OAKS", houseWall: "#b4bac2", roofA: "#464d56", roofB: "#2f3640", weather: "dust" },
    2: { lawn: "#4c261c", tuft: "#683524", island: "#5e2d1e", sidewalk: "#8e7b6a", asphalt: "#2c1e1a", hwy: "#1e1412", divider: "#ff8c38", signBg: "#8a3216", signTxt: "PIPE 02 // BRIGHTON OAKS", houseWall: "#c6a488", roofA: "#6e2c1c", roofB: "#4c2418", weather: "embers" },
    3: { lawn: "#162642", tuft: "#223b62", island: "#1d3254", sidewalk: "#84a4c4", asphalt: "#141c2c", hwy: "#0d1320", divider: "#5ceeff", signBg: "#125078", signTxt: "GRID 03 // BRIGHTON OAKS", houseWall: "#9cb6cc", roofA: "#1e3a5c", roofB: "#24304c", weather: "sparks" },
    4: { lawn: "#7a5c32", tuft: "#8e6d3e", island: "#846438", sidewalk: "#cbb998", asphalt: "#362b22", hwy: "#241d18", divider: "#ffaa48", signBg: "#7a441c", signTxt: "VALLEY 04 // BRIGHTON OAKS", houseWall: "#d4bfa0", roofA: "#6c3c24", roofB: "#4e3424", weather: "dust" },
    5: { lawn: "#225052", tuft: "#2e686a", island: "#285c5e", sidewalk: "#c2d4d2", asphalt: "#1c363c", hwy: "#14282e", divider: "#ff9cc4", signBg: "#1a5662", signTxt: "POOL 05 // BRIGHTON OAKS", houseWall: "#d2dcd6", roofA: "#3c5864", roofB: "#2a424c", weather: "fireflies" },
    6: { lawn: "#2c4c28", tuft: "#3e6a36", island: "#345c2e", sidewalk: "#c6ccc2", asphalt: "#262c26", hwy: "#1c221c", divider: "#d8ffb8", signBg: "#2e542a", signTxt: "LAWN 06 // BRIGHTON OAKS", houseWall: "#d4d8ce", roofA: "#424a42", roofB: "#303830", weather: "fireflies" },
    8: { lawn: "#1c2a3a", tuft: "#283c52", island: "#223244", sidewalk: "#8494a4", asphalt: "#141c26", hwy: "#0d141c", divider: "#7ec8ee", signBg: "#183854", signTxt: "MALL 08 // BRIGHTON OAKS", houseWall: "#9caab8", roofA: "#2a3c4e", roofB: "#1e2e3e", weather: "fog" },
    9: { lawn: "#1c3248", tuft: "#284462", island: "#223c56", sidewalk: "#9cb0ba", asphalt: "#162434", hwy: "#101a28", divider: "#ffe868", signBg: "#244868", signTxt: "WAVE 09 // BRIGHTON OAKS", houseWall: "#b0c2cc", roofA: "#2e465c", roofB: "#203448", weather: "fog" },
    10: { lawn: "#74b8a2", tuft: "#8cd0ba", island: "#82c6b0", sidewalk: "#f4d2e4", asphalt: "#3a3248", hwy: "#282236", divider: "#ffb4e8", signBg: "#8a4270", signTxt: "PASTEL 10 // BRIGHTON OAKS", houseWall: "#f2dce8", roofA: "#7c4264", roofB: "#4e6c64", weather: "fireflies" },
  };
  if (skins[fl]) return skins[fl];
  return {
    lawn: pal.floorA || "#2b4d2e",
    tuft: pal.floorB || "#345e36",
    island: pal.wallTop || "#3b6b3e",
    sidewalk: pal.wallTrim || "#c8c4b8",
    asphalt: pal.wallDark || "#2d303c",
    hwy: pal.outerBg || "#1c1f28",
    divider: pal.doorGlow || "#ffd648",
    signBg: pal.wallFace || "#0e7a3b",
    signTxt: `LV${String(fl).padStart(2, "0")} // BRIGHTON OAKS`,
    houseWall: pal.wallTop || "#d4cbb8",
    roofA: pal.wallDark || "#4c3834",
    roofB: pal.wallFace || "#3a495c",
    weather: fl % 3 === 0 ? "rain" : fl % 2 === 0 ? "embers" : "fireflies",
  };
}

function drawBrightOaksFloor(ctx, room, time) {
  const ox = ROOM_OX;
  const oy = ROOM_OY;
  const skin = getBrightOaksSkin(room);
  // Floor-reskinned Bright Oaks lawns!
  ctx.fillStyle = skin.lawn;
  ctx.fillRect(ox, oy, ROOM_W, ROOM_H);
  ctx.fillStyle = skin.tuft;
  for (let i = 0; i < 24; i++) {
    ctx.fillRect(ox + ((i * 41) % (ROOM_W - 8)), oy + ((i * 29) % (ROOM_H - 8)), 6, 3);
  }

  // Bright Oaks Blvd Cul-de-Sac centered cleanly left of Route 399!
  const bo = room.brightOaks;
  const cx = ox + (bo ? bo.cx : 132);
  const cy = oy + (bo ? bo.cy : 112);

  // Concrete sidewalk apron & cul-de-sac street connecting straight into Route 399 on the right!
  ctx.fillStyle = skin.sidewalk;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 92, 62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(ox, cy - 20, ROOM_W - 44, 40);

  // EMPTY HIGHWAY "ROUTE 399" running vertically along the RIGHT SIDE right next to the right wall!
  const hwyX = ox + ROOM_W - 44;
  const hwyW = 44;
  const hwyCx = hwyX + hwyW / 2;
  ctx.fillStyle = skin.sidewalk; // highway concrete shoulder curb
  ctx.fillRect(hwyX - 4, oy, hwyW + 4, ROOM_H);
  ctx.fillStyle = skin.hwy; // dark empty highway asphalt (or crimson hotel runner on LV05!)
  ctx.fillRect(hwyX, oy, hwyW, ROOM_H);
  // Crisp white highway shoulder lines
  ctx.fillStyle = "rgba(244, 246, 250, 0.78)";
  ctx.fillRect(hwyX + 2.5, oy, 1.5, ROOM_H);
  ctx.fillRect(ox + ROOM_W - 4, oy, 1.5, ROOM_H);
  // Solid double highway divider lines down empty Route 399
  ctx.fillStyle = skin.divider;
  ctx.fillRect(hwyCx - 2, oy, 1.4, ROOM_H);
  ctx.fillRect(hwyCx + 0.8, oy, 1.4, ROOM_H);

  // Sweeping ghostly 1994 headlight beams racing down Route 399 when honked!
  if (bo && bo.hwySign && bo.hwySign.headlightTimer > 0) {
    const p = 1 - bo.hwySign.headlightTimer / 2.2;
    const beamY = oy + p * (ROOM_H + 60) - 30;
    const hg = ctx.createLinearGradient(0, beamY - 28, 0, beamY + 46);
    hg.addColorStop(0, "rgba(255, 246, 178, 0)");
    hg.addColorStop(0.5, "rgba(255, 246, 178, 0.45)");
    hg.addColorStop(1, "rgba(255, 246, 178, 0)");
    ctx.fillStyle = hg;
    ctx.fillRect(hwyX + 4, beamY - 28, hwyW - 8, 74);
  }

  // Clean south-bound highway road cue leading straight DOWN Route 399 into the Exit CRT TV Room!
  if (room.doors && room.doors.S) {
    const pulse = 0.78 + 0.22 * Math.sin(time * 5);
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = "rgba(8, 10, 18, 0.90)";
    ctx.fillRect(Math.round(hwyCx - 19), oy + ROOM_H - 36, 38, 11);
    ctx.strokeStyle = "#ffe848";
    ctx.lineWidth = 0.8;
    ctx.strokeRect(Math.round(hwyCx - 18.6), oy + ROOM_H - 35.6, 37.2, 10.2);
    ctx.font = "bold 5.4px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe848";
    ctx.fillText("▼ EXIT TV", Math.round(hwyCx), oy + ROOM_H - 28.5);
    ctx.restore();
  }

  // Subtle neon pink-purple shimmer hint on whichever doorway hides the Secret Anime / Eva-01 Room!
  if (room.animeDoorDir) {
    const ad = room.animeDoorDir;
    const ax = ad === "W" ? ox + 10 : ad === "E" ? ox + ROOM_W - 10 : ox + ROOM_W / 2;
    const ay = ad === "N" ? oy + 10 : ad === "S" ? oy + ROOM_H - 10 : oy + ROOM_H / 2;
    const g = ctx.createRadialGradient(ax, ay, 2, ax, ay, 22);
    g.addColorStop(0, "rgba(255, 88, 224, 0.48)");
    g.addColorStop(0.6, "rgba(72, 255, 104, 0.18)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(ax - 22, ay - 22, 44, 44);
  }

  // Cul-de-sac asphalt & T-junction feeding into Route 399
  ctx.fillStyle = skin.asphalt;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 84, 54, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(ox, cy - 14, ROOM_W - 42, 28);

  // Inner grassy cul-de-sac island
  ctx.fillStyle = skin.island;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 29, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = skin.sidewalk;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Dashed centerline ring around the cul-de-sac
  ctx.save();
  ctx.strokeStyle = skin.divider;
  ctx.globalAlpha = 0.58;
  ctx.lineWidth = 1.2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.ellipse(cx, cy, 56, 36, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Per-floor atmospheric weather overlay on Bright Oaks Hub!
  ctx.save();
  if (skin.weather === "rain") {
    ctx.strokeStyle = "rgba(170, 220, 255, 0.36)";
    ctx.lineWidth = 0.9;
    for (let i = 0; i < 18; i++) {
      const rx = ox + ((i * 53 + time * 44) % ROOM_W);
      const ry = oy + ((i * 37 + time * 135) % ROOM_H);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 10); ctx.stroke();
    }
  } else if (skin.weather === "embers" || skin.weather === "spores" || skin.weather === "sparks") {
    const col = skin.weather === "embers" ? "#ff9238" : skin.weather === "spores" ? "#4cffb2" : "#62f4ff";
    ctx.fillStyle = col;
    for (let i = 0; i < 14; i++) {
      const px = ox + ((i * 61 + Math.sin(time * 2 + i) * 14 + ROOM_W) % ROOM_W);
      const py = oy + ((ROOM_H - ((i * 31 + time * 24) % ROOM_H)) % ROOM_H);
      ctx.globalAlpha = 0.45 + 0.4 * Math.sin(time * 6 + i);
      ctx.fillRect(px, py, 2, 2);
    }
  } else if (skin.weather === "sunbeams") {
    ctx.fillStyle = "rgba(255, 232, 128, 0.14)";
    for (let r = 0; r < 3; r++) {
      const rx = ox + 36 + r * 92;
      ctx.beginPath(); ctx.moveTo(rx, oy); ctx.lineTo(rx + 42, oy); ctx.lineTo(rx - 18, oy + ROOM_H); ctx.lineTo(rx - 58, oy + ROOM_H); ctx.closePath(); ctx.fill();
    }
  } else if (skin.weather === "fog") {
    ctx.fillStyle = "rgba(186, 206, 240, 0.08)";
    for (let f = 0; f < 3; f++) {
      const fy = oy + 26 + f * 66 + Math.sin(time * 0.8 + f) * 8;
      ctx.fillRect(ox, fy, ROOM_W, 24);
    }
  }
  ctx.restore();
}

function pushBrightOaksDrawables(drawList, ctx, bo, state, time) {
  const drawHouse = (hx, hy, roofCol, wallCol, isBurning = false) => {
    const x = ROOM_OX + hx;
    const y = ROOM_OY + hy;
    // Soft grounded lawn shadow
    ctx.fillStyle = "rgba(6, 10, 8, 0.48)";
    ctx.beginPath();
    ctx.ellipse(x, y + 10, 26, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Sculpted clapboard siding with bottom foundation shading
    const wG = ctx.createLinearGradient(x - 22, y - 14, x - 22, y + 10);
    wG.addColorStop(0, wallCol);
    wG.addColorStop(1, "#8d8272");
    ctx.fillStyle = wG;
    ctx.strokeStyle = "#1a1618";
    ctx.lineWidth = 1.1;
    ctx.fillRect(x - 22, y - 14, 44, 24);
    ctx.strokeRect(x - 22, y - 14, 44, 24);
    // Horizontal clapboard grooves
    ctx.fillStyle = "rgba(18, 14, 20, 0.14)";
    for (let sy = y - 10; sy < y + 9; sy += 4) ctx.fillRect(x - 21.5, sy, 43, 1);
    // Pitched shingled suburban roof with eaves & chimney
    ctx.fillStyle = "#5c3b34";
    ctx.fillRect(x + 10, y - 27, 6, 10);
    const rG = ctx.createLinearGradient(x, y - 29, x, y - 13);
    rG.addColorStop(0, roofCol);
    rG.addColorStop(1, "#1e161c");
    ctx.fillStyle = rG;
    ctx.beginPath();
    ctx.moveTo(x - 27, y - 13.5);
    ctx.lineTo(x, y - 29);
    ctx.lineTo(x + 27, y - 13.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 242, 210, 0.25)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x - 25, y - 14); ctx.lineTo(x, y - 28); ctx.lineTo(x + 25, y - 14);
    ctx.stroke();
    // Warm lit/burning paned windows + paneled front door & porch stoop!
    const winCol = isBurning ? "#ff8e28" : "#ffe28a";
    for (const wx of [x - 17, x + 8]) {
      ctx.fillStyle = "#1c1822";
      ctx.fillRect(wx - 1, y - 9, 11, 10);
      ctx.fillStyle = winCol;
      ctx.fillRect(wx, y - 8, 9, 8);
      // Window mullions
      ctx.fillStyle = "#2b2430";
      ctx.fillRect(wx + 4, y - 8, 1, 8);
      ctx.fillRect(wx, y - 4.5, 9, 1);
    }
    ctx.fillStyle = "#4d2f1e";
    ctx.fillRect(x - 4.5, y - 4, 9, 14);
    ctx.strokeStyle = "#f2e8d4";
    ctx.lineWidth = 0.8;
    ctx.strokeRect(x - 4.5, y - 4, 9, 14);
    ctx.fillStyle = "#ffe866";
    ctx.fillRect(x + 2, y + 2.5, 1.5, 1.5); // brass doorknob
    // Concrete porch step
    ctx.fillStyle = "#c8c2b4";
    ctx.fillRect(x - 6, y + 9.5, 12, 2.5);
  };

  // 2D Anti-Overlap Speech Bubble Placer: guarantees bubbles NEVER overlap each other or cover characters!
  const placedBubbles = [];
  const drawBubble = (bx, by, txt, col = "#fff8c8") => {
    if (!txt) return;
    ctx.save();
    ctx.font = "bold 6.2px monospace";
    ctx.textAlign = "center";
    const tw = Math.ceil(ctx.measureText(txt).width) + 10;
    const bh = 11;
    const clampedX = Math.max(ROOM_OX + tw / 2 + 4, Math.min(ROOM_OX + ROOM_W - tw / 2 - 4, bx));
    let clampedY = Math.max(ROOM_OY + 16, by);
    for (let tries = 0; tries < 6; tries++) {
      const left = clampedX - tw / 2 - 2;
      const right = clampedX + tw / 2 + 2;
      const top = clampedY - bh - 1;
      const bottom = clampedY + 1;
      const hit = placedBubbles.find((r) => !(right < r.left || left > r.right || bottom < r.top || top > r.bottom));
      if (!hit) break;
      clampedY = Math.max(ROOM_OY + 14, hit.top - 2);
    }
    placedBubbles.push({ left: clampedX - tw / 2 - 2, right: clampedX + tw / 2 + 2, top: clampedY - bh - 1, bottom: clampedY + 1 });
    ctx.fillStyle = "rgba(6, 5, 16, 0.94)";
    ctx.fillRect(Math.round(clampedX - tw / 2), Math.round(clampedY - 10), tw, bh);
    ctx.strokeStyle = col;
    ctx.lineWidth = 0.8;
    ctx.strokeRect(Math.round(clampedX - tw / 2) + 0.4, Math.round(clampedY - 9.6), tw - 0.8, bh - 0.8);
    ctx.fillStyle = col;
    ctx.fillText(txt, Math.round(clampedX), Math.round(clampedY - 2.2));
    ctx.restore();
  };

  // Pre-compute the SINGLE closest interactive Bright Oaks target so ONLY ONE [E] hover prompt appears at a time!
  let closestInteract = null;
  if (state && state.player) {
    const px = state.player.x;
    const py = state.player.y;
    const nbTmp = bo.neighbors || {};
    const cands = [{ k: "fire", d: Math.hypot(px - bo.fire.x, py - bo.fire.y) }];
    if (bo.jukebox) cands.push({ k: "jukebox", d: Math.hypot(px - bo.jukebox.x, py - bo.jukebox.y) });
    if (bo.mailbox) cands.push({ k: "mailbox", d: Math.hypot(px - bo.mailbox.x, py - bo.mailbox.y) });
    if (bo.hwySign) cands.push({ k: "hwySign", d: Math.hypot(px - bo.hwySign.x, py - bo.hwySign.y) });
    const bestFl = (state && state.meta && state.meta.bestFloor) || 0;
    const curFlBo = (state && state.dungeon && state.dungeon.floorNum) || 0;
    const hubReach = Math.max(bestFl, curFlBo);
    if (bo.mirror) cands.push({ k: "mirror", d: Math.hypot(px - bo.mirror.x, py - bo.mirror.y) });
    if (bo.doghouse && (hubReach >= 3 || (state && state.dog && state.dog.rescued))) cands.push({ k: "doghouse", d: Math.hypot(px - bo.doghouse.x, py - bo.doghouse.y) });
    if (bo.surfRack && hubReach >= 7) cands.push({ k: "surfRack", d: Math.hypot(px - bo.surfRack.x, py - bo.surfRack.y) });
    if (bo.trophyCase && hubReach >= 10) cands.push({ k: "trophyCase", d: Math.hypot(px - bo.trophyCase.x, py - bo.trophyCase.y) });
    if (nbTmp.fatGuy) cands.push({ k: "fatGuy", d: Math.hypot(px - nbTmp.fatGuy.x, py - nbTmp.fatGuy.y) });
    if (nbTmp.fireBoy) cands.push({ k: "fireBoy", d: Math.hypot(px - nbTmp.fireBoy.x, py - nbTmp.fireBoy.y) });
    if (nbTmp.fireBoy && typeof nbTmp.fireBoy.bearX === "number") {
      cands.push({ k: "fireBear", d: Math.hypot(px - nbTmp.fireBoy.bearX, py - nbTmp.fireBoy.bearY) });
    }
    if (nbTmp.streakGuy && nbTmp.streakGuy.insideTimer <= 0 && nbTmp.streakGuy.guitarTimer <= 0) {
      cands.push({ k: "streakGuy", d: Math.hypot(px - nbTmp.streakGuy.x, py - nbTmp.streakGuy.y) });
    }
    if (nbTmp.streakGuy && typeof nbTmp.streakGuy.dogX === "number") {
      cands.push({ k: "streakDog", d: Math.hypot(px - nbTmp.streakGuy.dogX, py - nbTmp.streakGuy.dogY) });
    }
    if (nbTmp.blondGuy && nbTmp.blondGuy.phase === "idle") {
      cands.push({ k: "blondGuy", d: Math.min(Math.hypot(px - nbTmp.blondGuy.x, py - nbTmp.blondGuy.y), Math.hypot(px - nbTmp.blondGuy.dogX, py - nbTmp.blondGuy.dogY)) });
    }
    cands.sort((a, b) => a.d - b.d);
    if (cands[0] && cands[0].d < 46) closestInteract = cands[0].k;
  }

  // White mom with long BLACK hair — clearly recognizable as a person peeking from behind the left side of the upper-left house!
  drawList.push({
    y: ROOM_OY + 46, // sorted BEHIND the upper-left house (y=52)!
    fn: () => {
      const lx = ROOM_OX + 27; // shifted left of the roof peak so she clearly reads as a person peeking, not a chimney!
      const ly = ROOM_OY + 15;
      const peek = Math.sin(time * 1.9) * 0.6;
      // Rounded silhouette of long JET-BLACK hair (contrasts sharply against brown roof & green grass!)
      ctx.fillStyle = "#0e1018";
      ctx.beginPath();
      ctx.arc(lx, ly - 5 + peek, 7.2, Math.PI, 0);
      ctx.lineTo(lx + 7.5, ly + 4 + peek);
      ctx.lineTo(lx - 7.5, ly + 4 + peek);
      ctx.closePath();
      ctx.fill();
      // Subtle highlight sheen on her black hair
      ctx.fillStyle = "#283044";
      ctx.fillRect(Math.round(lx - 4.5), Math.round(ly - 10 + peek), 3.5, 1.5);
      // Fair skin forehead & upper face peeking out clearly
      ctx.fillStyle = "#f7d5bc";
      ctx.fillRect(Math.round(lx - 4.5), Math.round(ly - 6.8 + peek), 9, 6.2);
      // Black bangs swooping cleanly across forehead
      ctx.fillStyle = "#0e1018";
      ctx.fillRect(Math.round(lx - 5), Math.round(ly - 8.8 + peek), 10, 2.4);
      // Expressive peeking eyes looking out over the roof!
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(Math.round(lx - 3.3), Math.round(ly - 4.5 + peek), 2.4, 2);
      ctx.fillRect(Math.round(lx + 0.9), Math.round(ly - 4.5 + peek), 2.4, 2);
      ctx.fillStyle = "#182438";
      ctx.fillRect(Math.round(lx - 2.4), Math.round(ly - 4.1 + peek), 1.2, 1.4);
      ctx.fillRect(Math.round(lx + 1.7), Math.round(ly - 4.1 + peek), 1.2, 1.4);
      // Tiny peeking fingers gripping the roofline so she's unmistakably a person!
      ctx.fillStyle = "#f7d5bc";
      ctx.fillRect(Math.round(lx - 7.5), Math.round(ly - 1 + peek), 2.4, 2.2);
      ctx.fillRect(Math.round(lx + 5.2), Math.round(ly - 1 + peek), 2.4, 2.2);
    },
  });

  const boSkin = getBrightOaksSkin({ brightOaks: bo, palette: state && state.currentRoom ? state.currentRoom.palette : null });
  // 4 Suburban Houses ringing Bright Oaks Boulevard (reskinned per floor!)
  const houses = [
    { x: 42, y: 42, roof: boSkin.roofA, wall: boSkin.houseWall, burn: false },
    { x: 218, y: 42, roof: boSkin.roofA, wall: boSkin.houseWall, burn: true },
    { x: 46, y: 176, roof: boSkin.roofB, wall: boSkin.houseWall, burn: false },
    { x: 214, y: 176, roof: boSkin.roofB, wall: boSkin.houseWall, burn: false },
  ];
  for (const h of houses) {
    drawList.push({ y: ROOM_OY + h.y + 10, fn: () => drawHouse(h.x, h.y, h.roof, h.wall, h.burn) });
  }

  // EVOLVING BRIGHT OAKS HUB TROPHIES & FULL-LENGTH WARDROBE MIRROR!
  const hubBestFloor = Math.max((state && state.meta && state.meta.bestFloor) || 0, (state && state.dungeon && state.dungeon.floorNum) || 0);
  // 1. Always-Available Standing Wardrobe Mirror (swap Suit Colors & Ruffles Auras right inside the hub!)
  if (bo.mirror) {
    const mr = bo.mirror;
    drawList.push({
      y: ROOM_OY + mr.y + 6,
      fn: () => {
        const mx = ROOM_OX + mr.x;
        const my = ROOM_OY + mr.y;
        const close = closestInteract === "mirror";
        const eqSkin = getEquippedSkin(state && state.meta);
        ctx.fillStyle = "rgba(0,0,0,0.36)";
        ctx.beginPath(); ctx.ellipse(mx, my + 5, 8, 2.8, 0, 0, Math.PI * 2); ctx.fill();
        // Ornate silver/gold standing frame
        ctx.fillStyle = close ? "#ffe866" : "#b8c6dc";
        ctx.fillRect(mx - 6, my - 15, 12, 19);
        // Glass reflecting player's equipped suit color + shimmer!
        ctx.fillStyle = "#1c283e";
        ctx.fillRect(mx - 4.5, my - 13.5, 9, 15.5);
        ctx.fillStyle = eqSkin.color || "#ffd62e";
        ctx.globalAlpha = 0.72;
        ctx.fillRect(mx - 2.5, my - 8, 5, 7);
        ctx.globalAlpha = 1;
        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.fillRect(mx - 3.5, my - 12, 2, 5);
        if (close) drawBubble(mx, my - 19, "[E] SUITS & AURAS", "#ffe848");
      },
    });
  }
  // 2. LV03+ PERMANENT TROPHY: Ruffles's Red-Roofed Doghouse!
  if (bo.doghouse && (hubBestFloor >= 3 || (state && state.dog && state.dog.rescued))) {
    const dh = bo.doghouse;
    drawList.push({
      y: ROOM_OY + dh.y + 8,
      fn: () => {
        const dx = ROOM_OX + dh.x;
        const dy = ROOM_OY + dh.y;
        const close = closestInteract === "doghouse";
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        ctx.beginPath(); ctx.ellipse(dx, dy + 6, 11, 3.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#e8d6b8";
        ctx.fillRect(dx - 9, dy - 5, 18, 11);
        ctx.fillStyle = "#1c1218";
        ctx.beginPath();
        ctx.arc(dx, dy + 2, 4.2, Math.PI, 0);
        ctx.lineTo(dx + 4.2, dy + 6);
        ctx.lineTo(dx - 4.2, dy + 6);
        ctx.closePath();
        ctx.fill();
        // Crisp red roof
        ctx.fillStyle = close ? "#ff5a6e" : "#c83244";
        ctx.beginPath();
        ctx.moveTo(dx - 11, dy - 4);
        ctx.lineTo(dx, dy - 13);
        ctx.lineTo(dx + 11, dy - 4);
        ctx.closePath();
        ctx.fill();
        // Golden bone sign
        ctx.fillStyle = "#ffe866";
        ctx.fillRect(dx - 3, dy - 7, 6, 2);
        if (close || !dh.used) {
          drawBubble(dx, dy - 17, close ? (dh.used ? "RUFFLES'S PAD" : "[E] DOGHOUSE +TREAT") : "🐾 LV03", close ? "#ffe848" : "#ffa872");
        }
      },
    });
  }
  // 3. LV07+ PERMANENT TROPHY: Navarre Beach Surfboard & Golden VHS Rack!
  if (bo.surfRack && hubBestFloor >= 7) {
    const sr = bo.surfRack;
    drawList.push({
      y: ROOM_OY + sr.y + 6,
      fn: () => {
        const sx = ROOM_OX + sr.x;
        const sy = ROOM_OY + sr.y;
        const close = closestInteract === "surfRack";
        ctx.fillStyle = "rgba(0,0,0,0.36)";
        ctx.beginPath(); ctx.ellipse(sx, sy + 5, 10, 3, 0, 0, Math.PI * 2); ctx.fill();
        // Bright turquoise Navarre surfboard planted upright in sand bucket
        ctx.fillStyle = "#3ce8ff";
        ctx.beginPath();
        ctx.ellipse(sx - 3, sy - 6, 4.2, 11.5, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffe848";
        ctx.fillRect(sx - 4, sy - 11, 2, 10);
        // Stacked golden VHS trophy cassettes right beside it
        ctx.fillStyle = "#ffd644";
        ctx.fillRect(sx + 3, sy - 5, 8, 9);
        ctx.fillStyle = "#181426";
        ctx.fillRect(sx + 4, sy - 3, 6, 2);
        ctx.fillRect(sx + 4, sy + 1, 6, 2);
        if (close || !sr.used) {
          drawBubble(sx, sy - 20, close ? (sr.used ? "NAVARRE RACK" : "[E] BEACH BOOST") : "🌊 LV07", close ? "#ffe848" : "#5ceeff");
        }
      },
    });
  }
  // 4. LV10+ PERMANENT TROPHY: Golden Milestone Trophy Pedestal!
  if (bo.trophyCase && hubBestFloor >= 10) {
    const tc = bo.trophyCase;
    drawList.push({
      y: ROOM_OY + tc.y + 8,
      fn: () => {
        const tx = ROOM_OX + tc.x;
        const ty = ROOM_OY + tc.y;
        const close = closestInteract === "trophyCase";
        const g = ctx.createRadialGradient(tx, ty - 4, 2, tx, ty - 4, 18);
        g.addColorStop(0, "rgba(255, 226, 72, 0.45)");
        g.addColorStop(1, "rgba(255, 226, 72, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(tx - 18, ty - 22, 36, 36);
        ctx.fillStyle = "#221a34";
        ctx.fillRect(tx - 9, ty - 5, 18, 10);
        ctx.strokeStyle = "#ffe248";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(tx - 9, ty - 5, 18, 10);
        // Gleaming golden CRT cup trophy on top + milestone star pips (10 / 20 / 70 / 99)
        ctx.fillStyle = "#ffe848";
        ctx.fillRect(tx - 4, ty - 13, 8, 6);
        ctx.fillRect(tx - 2, ty - 7, 4, 2);
        ctx.fillStyle = "#5ceeff";
        ctx.fillRect(tx - 2.5, ty - 11.5, 5, 3);
        const stars = (hubBestFloor >= 10 ? 1 : 0) + (hubBestFloor >= 20 ? 1 : 0) + (hubBestFloor >= 70 ? 1 : 0) + (hubBestFloor >= 99 ? 1 : 0);
        for (let i = 0; i < stars; i++) {
          ctx.fillStyle = "#ffe866";
          ctx.fillRect(tx - 6 + i * 3.8, ty - 2, 2.2, 2.2);
        }
        if (close || !tc.used) {
          drawBubble(tx, ty - 18, close ? (tc.used ? "TROPHY CASE" : "[E] BLESSING +♥") : "★ TROPHIES", close ? "#ffe848" : "#ffe866");
        }
      },
    });
  }

  // MILO'S #1994 CUL-DE-SAC MAILBOX (Center Island Care Package!)
  if (bo.mailbox) {
    const mb = bo.mailbox;
    drawList.push({
      y: ROOM_OY + mb.y + 6,
      fn: () => {
        const mx = ROOM_OX + mb.x;
        const my = ROOM_OY + mb.y;
        const close = closestInteract === "mailbox";
        if (!mb.opened) {
          const mg = ctx.createRadialGradient(mx, my - 4, 2, mx, my - 4, 20);
          mg.addColorStop(0, "rgba(255, 232, 92, 0.42)");
          mg.addColorStop(1, "rgba(255, 232, 92, 0)");
          ctx.fillStyle = mg;
          ctx.fillRect(mx - 20, my - 24, 40, 40);
        }
        ctx.fillStyle = "rgba(0,0,0,0.38)";
        ctx.beginPath(); ctx.ellipse(mx, my + 5, 7, 2.5, 0, 0, Math.PI * 2); ctx.fill();
        // Wooden post + rounded 1994 mailbox + red mail flag!
        ctx.fillStyle = "#6e4c2e";
        ctx.fillRect(mx - 1.5, my - 4, 3, 9);
        ctx.fillStyle = "#2b4268";
        ctx.strokeStyle = close ? "#ffe848" : "#dce6f4";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(mx - 6, my - 11, 12, 7.5, [4, 4, 1, 1]);
        ctx.fill();
        ctx.stroke();
        // Little red flag (UP when care package ready, DOWN when collected!)
        ctx.fillStyle = mb.opened ? "#6c7484" : "#ff3b52";
        if (mb.opened) ctx.fillRect(mx + 6, my - 8, 4, 1.5);
        else ctx.fillRect(mx + 6, my - 14, 2, 6);
        if (close || !mb.opened) {
          drawBubble(mx, my - 16, close ? (mb.opened ? "[E] MAILBOX" : "[E] OPEN MAIL!") : "MAIL ★", close ? "#ffe848" : "#9cf6ff");
        }
      },
    });
  }

  // WALL-MOUNTED SIGNS (drawn cleanly on top so NOTHING clips them!)
  drawList.push({
    y: ROOM_OY + 999,
    fn: () => {
      // 1. Floor-Reskinned "BRIGHT OAKS BLVD" mounted flush against the BACK-LEFT WALL!
      const sx = ROOM_OX + 114;
      const sy = ROOM_OY + 9;
      ctx.fillStyle = "rgba(4, 10, 6, 0.88)";
      ctx.fillRect(sx - 64, sy - 7, 130, 16);
      ctx.fillStyle = boSkin.signBg;
      ctx.fillRect(sx - 65, sy - 8, 130, 15);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(sx - 64, sy - 7, 128, 13);
      ctx.font = "bold 7.6px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(boSkin.signTxt, sx, sy + 2.2);

      // 2. Interactive "ROUTE 399" highway shield sign on the RIGHT-MIDDLE!
      const hx = ROOM_OX + ROOM_W - 21;
      const hy = ROOM_OY + ROOM_H / 2;
      const closeHwy = closestInteract === "hwySign";
      ctx.fillStyle = "#adb6c4";
      ctx.fillRect(hx - 1.2, hy + 8, 2.4, 14);
      ctx.fillStyle = "rgba(4, 6, 10, 0.78)";
      ctx.fillRect(hx - 18, hy - 11, 37, 21);
      ctx.fillStyle = closeHwy ? "#fff8c4" : "#f8fafc";
      ctx.fillRect(hx - 19, hy - 12, 37, 20);
      ctx.strokeStyle = closeHwy ? "#ffaa24" : "#161a22";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(hx - 18, hy - 11, 35, 18);
      ctx.fillStyle = "#161a22";
      ctx.font = "bold 5.2px monospace";
      ctx.textAlign = "center";
      ctx.fillText("ROUTE", hx, hy - 4.5);
      ctx.font = "bold 9.2px monospace";
      ctx.fillText("399", hx, hy + 5);
      if (closeHwy) {
        drawBubble(hx - 14, hy - 15, "[E] CHECK HWY 399", "#ffe848");
      }
    },
  });

  const nb = bo.neighbors || {};

  // NEIGHBOR 1 (Upper-Left House): Big wide Black guy — "I'll cut you!" / "Hey, hey, hey!" / GREEN LANTERN FLOAT!
  const fg = nb.fatGuy || { x: 42, y: 58, lanternTimer: 0, bubble: "", bubbleTimer: 0 };
  drawList.push({
    y: ROOM_OY + fg.y + (fg.lanternTimer > 0 ? 40 : 4),
    fn: () => {
      const isGL = fg.lanternTimer > 0;
      const x = ROOM_OX + fg.x;
      const floatLift = isGL ? 14 + Math.sin(time * 6) * 2.5 : 0;
      const y = ROOM_OY + fg.y - floatLift;
      const bob = isGL ? 0 : Math.sin(time * 2.4) * 0.6;
      const close = closestInteract === "fatGuy";

      // Ground shadow stays on ground while floating!
      ctx.fillStyle = isGL ? "rgba(32, 255, 128, 0.38)" : "rgba(8, 10, 12, 0.42)";
      ctx.fillRect(x - 12, ROOM_OY + fg.y + 5, 24, 4);

      // Blazing Emerald Green Lantern Aura when floating!
      if (isGL) {
        const g = ctx.createRadialGradient(x, y - 6, 4, x, y - 6, 32);
        g.addColorStop(0, "rgba(72, 255, 138, 0.78)");
        g.addColorStop(0.55, "rgba(22, 212, 92, 0.34)");
        g.addColorStop(1, "rgba(0, 200, 80, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(x - 32, y - 38, 64, 64);
      }

      // Legs & sneakers
      ctx.fillStyle = "#2b3648";
      ctx.fillRect(x - 7, y + 1, 5, 5);
      ctx.fillRect(x + 2, y + 1, 5, 5);
      // Big wide/flat sturdy torso (glowing green lantern emblem when floating!)
      ctx.fillStyle = isGL ? "#169c46" : "#c83842";
      ctx.fillRect(Math.round(x - 11), Math.round(y - 10 + bob), 22, 12);
      ctx.fillStyle = isGL ? "#3eff88" : "#e2545e";
      ctx.fillRect(Math.round(x - 9), Math.round(y - 8 + bob), 18, 4);
      if (isGL) {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(x, y - 4, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#0e7a34";
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(x, y - 4, 2, 0, Math.PI * 2); ctx.stroke();
      }
      // Wide arms — right arm raised with GLOWING GREEN RING in Green Lantern mode!
      ctx.fillStyle = "#4d2b18";
      ctx.fillRect(Math.round(x - 14), Math.round(y - 9 + bob), 3.5, 8);
      if (isGL) {
        ctx.fillRect(Math.round(x + 10.5), Math.round(y - 15), 3.5, 10);
        // Blazing Green Power Ring on his raised fist!
        ctx.fillStyle = "#3eff88";
        ctx.beginPath(); ctx.arc(x + 12.2, y - 16, 4.2 + Math.sin(time * 24) * 1.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(x + 12.2, y - 16, 1.8, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillRect(Math.round(x + 10.5), Math.round(y - 9 + bob), 3.5, 8);
      }
      // Head (rich dark brown skin + short fade)
      ctx.fillStyle = "#4d2b18";
      ctx.fillRect(Math.round(x - 5.5), Math.round(y - 18 + bob), 11, 8.5);
      ctx.fillStyle = "#161214";
      ctx.fillRect(Math.round(x - 5.5), Math.round(y - 19 + bob), 11, 2.5);
      // Green Lantern Domino Face Mask when floating!
      if (isGL) {
        ctx.fillStyle = "#22d462";
        ctx.fillRect(Math.round(x - 5.2), Math.round(y - 15.8), 10.4, 3.2);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(Math.round(x - 3.6), Math.round(y - 15), 2.2, 1.5);
        ctx.fillRect(Math.round(x + 1.4), Math.round(y - 15), 2.2, 1.5);
      } else {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(Math.round(x - 3.5), Math.round(y - 15 + bob), 2, 1.8);
        ctx.fillRect(Math.round(x + 1.5), Math.round(y - 15 + bob), 2, 1.8);
        ctx.fillStyle = "#121014";
        ctx.fillRect(Math.round(x - 2.8), Math.round(y - 14.8 + bob), 1, 1.2);
        ctx.fillRect(Math.round(x + 2.2), Math.round(y - 14.8 + bob), 1, 1.2);
      }
      ctx.fillStyle = "#f2d8c8";
      ctx.fillRect(Math.round(x - 2), Math.round(y - 12 + bob), 4, 1.3);

      if (fg.bubbleTimer > 0) drawBubble(x, y - 24, fg.bubble, isGL ? "#68ff9e" : "#ffe866");
      else if (close) drawBubble(x, y - 24, "[E] TALK", "#7cf6ff");
    },
  });

  // WHITE MOM ON THE SIDE OF THE FIRE HOUSE WITH A COLORFUL PARROT ON HER SHOULDER!
  drawList.push({
    y: ROOM_OY + 54,
    fn: () => {
      const mx = ROOM_OX + 247;
      const my = ROOM_OY + 46;
      const bob = Math.sin(time * 2.5 + 0.8) * 0.5;
      ctx.fillStyle = "rgba(8, 10, 12, 0.36)";
      ctx.fillRect(mx - 5, my + 5, 10, 3);
      // Skirt / pants & lavender suburban blouse
      ctx.fillStyle = "#3a4c6e";
      ctx.fillRect(mx - 4, my + 1, 8, 5);
      ctx.fillStyle = "#b874d8";
      ctx.fillRect(Math.round(mx - 5), Math.round(my - 7 + bob), 10, 9);
      // Fair skin head + warm brown shoulder-length hair
      ctx.fillStyle = "#7a4c28";
      ctx.fillRect(Math.round(mx - 5.2), Math.round(my - 15.5 + bob), 10.4, 9);
      ctx.fillStyle = "#f4cfb4";
      ctx.fillRect(Math.round(mx - 3.6), Math.round(my - 14 + bob), 7.2, 6.5);
      ctx.fillStyle = "#1a1820";
      ctx.fillRect(Math.round(mx - 2.2), Math.round(my - 11.8 + bob), 1.3, 1.3);
      ctx.fillRect(Math.round(mx + 0.9), Math.round(my - 11.8 + bob), 1.3, 1.3);

      // COLORFUL TROPICAL PARROT PERCHED RIGHT ON HER SHOULDER!
      const px = mx + 6.5;
      const py = my - 8.5 + bob + Math.sin(time * 8) * 0.7;
      ctx.fillStyle = "#22d458"; // bright emerald parrot body
      ctx.fillRect(Math.round(px - 2.2), Math.round(py - 2.5), 4.4, 5.2);
      ctx.fillStyle = "#ff3b48"; // crimson head crest
      ctx.fillRect(Math.round(px - 2), Math.round(py - 5), 4, 2.8);
      ctx.fillStyle = "#ffe848"; // bright yellow curved beak + wing flash
      ctx.fillRect(Math.round(px + 1.8), Math.round(py - 4.2), 2.4, 1.8);
      ctx.fillRect(Math.round(px - 1.5), Math.round(py - 1), 2.2, 2.4);
      ctx.fillStyle = "#22a8ff"; // blue tail feathers
      ctx.fillRect(Math.round(px - 1.6), Math.round(py + 2.4), 2.4, 3);
    },
  });

  // NEIGHBOR 2 (Fire House Front Yard): Short White Boy in Hoodie with Medium Brown Hair -> YU-GI-OH DUELIST CARD SLAM!
  const fb = nb.fireBoy || { x: 196, y: 62, duelTimer: 0, slamImpact: 0, bubble: "", bubbleTimer: 0 };
  drawList.push({
    y: ROOM_OY + fb.y + 6,
    fn: () => {
      const isDuel = fb.duelTimer > 0;
      const x = ROOM_OX + fb.x;
      const y = ROOM_OY + fb.y;
      const bob = isDuel ? 0 : Math.sin(time * 3.1 + 0.5) * 0.5;
      const close = closestInteract === "fireBoy";

      // Ground Card-Slam Shockwave & Glowing Duel Card on the ground!
      if (isDuel) {
        const imp = Math.max(0, Math.min(1, fb.slamImpact || 0));
        if (imp > 0.05) {
          const r = Math.max(2, 8 + (1 - imp) * 30);
          ctx.strokeStyle = `rgba(255, 232, 72, ${imp})`;
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(x + 9, y + 5, r, r * 0.55, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = `rgba(92, 238, 255, ${imp * 0.85})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.ellipse(x + 9, y + 5, r * 0.7, r * 0.38, 0, 0, Math.PI * 2); ctx.stroke();
        }
        // Slammed glowing Yu-Gi-Oh card flat on the ground!
        ctx.fillStyle = "#ffe848";
        ctx.fillRect(Math.round(x + 6), Math.round(y + 2), 7, 5);
        ctx.fillStyle = "#5ceeff";
        ctx.fillRect(Math.round(x + 7.2), Math.round(y + 3), 4.6, 3);
      }

      ctx.fillStyle = "rgba(8, 10, 12, 0.38)";
      ctx.fillRect(x - 6, y + 4, 12, 3);
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      if (isDuel) ctx.rotate(0.24); // Dramatic anime swinging duelist stance!
      // Short build legs & sneakers
      ctx.fillStyle = "#222a38";
      ctx.fillRect(isDuel ? -5 : -3.5, 0, 2.8, 4.5);
      ctx.fillRect(isDuel ? 2 : 0.8, 0, 2.8, 4.5);
      // Cozy slate-blue HOODIE with kangaroo pocket & white drawstrings!
      ctx.fillStyle = "#3c6cb8";
      ctx.fillRect(-5, Math.round(-7.5 + bob), 10, 8.5);
      ctx.fillStyle = "#2b4f8c";
      ctx.fillRect(-3.5, Math.round(-3.5 + bob), 7, 3.5);
      ctx.fillStyle = "#eef4ff";
      ctx.fillRect(-1.8, Math.round(-6.8 + bob), 1, 2.5);
      ctx.fillRect(0.8, Math.round(-6.8 + bob), 1, 2.5);
      // Yu-Gi-Oh SILVER-CYAN DUEL DISK strapped to his outstretched arm!!
      if (isDuel) {
        ctx.fillStyle = "#3c6cb8";
        ctx.fillRect(4, -6, 6, 3);
        ctx.fillStyle = "#d8e4f0";
        ctx.fillRect(5, -7, 8, 5);
        ctx.fillStyle = "#3ceeff";
        ctx.fillRect(6, -6, 6, 1.5);
        ctx.fillStyle = "#ff4278";
        ctx.fillRect(8, -4, 3, 1.5);
      }
      // Fair skin face + MEDIUM-LENGTH BROWN HAIR!
      ctx.fillStyle = "#f4cfb4";
      ctx.fillRect(-4, Math.round(-14.5 + bob), 8, 7);
      ctx.fillStyle = "#6c4424"; // medium brown hair down to ears/collar
      ctx.fillRect(-4.8, Math.round(-16.5 + bob), 9.6, 3.8);
      ctx.fillRect(-5.2, Math.round(-14 + bob), 2, 5.5);
      ctx.fillRect(3.2, Math.round(-14 + bob), 2, 5.5);
      // Eyes
      ctx.fillStyle = "#141820";
      ctx.fillRect(-2.4, Math.round(-11.8 + bob), 1.4, 1.4);
      ctx.fillRect(1, Math.round(-11.8 + bob), 1.4, 1.4);
      ctx.restore();

      if (fb.bubbleTimer > 0) drawBubble(x, y - 23, fb.bubble, isDuel ? "#ffe848" : "#fff8c8");
      else if (close) drawBubble(x, y - 23, "[E] TALK", "#7cf6ff");
    },
  });

  // HOODIE KID'S CHUNKY PET BEAR right next to him at the fire house (ONLY farts with 3 distinct fart sounds!)
  if (typeof fb.bearX === "number") {
    drawList.push({
      y: ROOM_OY + fb.bearY + 6,
      fn: () => {
        const bx = ROOM_OX + fb.bearX;
        const by = ROOM_OY + fb.bearY;
        const farting = (fb.bearFartTimer || 0) > 0;
        const wiggle = farting ? Math.sin(time * 42) * 1.4 : 0;
        const bob = farting ? -1.4 : Math.sin(time * 2.2 + 1.5) * 0.4;
        const closeBear = closestInteract === "fireBear";

        // Animated green comic fart cloud puffing right behind the bear!
        if (farting) {
          const p = Math.min(1, fb.bearFartTimer / 1.45);
          const puffX = bx + 11 + (1 - p) * 10;
          const puffY = by - 1 - (1 - p) * 6;
          ctx.save();
          ctx.globalAlpha = Math.min(0.88, p * 1.15);
          ctx.fillStyle = "#8cff58";
          ctx.beginPath();
          ctx.arc(puffX, puffY, Math.max(2, 4.5 + (1 - p) * 3.5), 0, Math.PI * 2);
          ctx.arc(puffX + 4, puffY - 3, Math.max(1.5, 3.2 + (1 - p) * 2.5), 0, Math.PI * 2);
          ctx.arc(puffX - 2, puffY - 4, Math.max(1.5, 2.8 + (1 - p) * 2), 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#d8ff88";
          ctx.beginPath();
          ctx.arc(puffX + 1, puffY - 1.5, 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Ground shadow
        ctx.fillStyle = "rgba(8, 10, 12, 0.40)";
        ctx.fillRect(Math.round(bx - 8), Math.round(by + 4), 16, 3.5);

        // Stubby bear paws
        ctx.fillStyle = "#4c2c18";
        ctx.fillRect(Math.round(bx - 6.5 + wiggle), Math.round(by + 1), 3.5, 4);
        ctx.fillRect(Math.round(bx + 3 + wiggle), Math.round(by + 1), 3.5, 4);

        // Chunky furry brown bear body + lighter tan belly + cute red collar!
        ctx.fillStyle = "#6e4226";
        ctx.fillRect(Math.round(bx - 7.5 + wiggle), Math.round(by - 8 + bob), 15, 10);
        ctx.fillStyle = "#b88a5e";
        ctx.fillRect(Math.round(bx - 4 + wiggle), Math.round(by - 5.5 + bob), 8, 6.5);
        ctx.fillStyle = "#e03848"; // pet collar!
        ctx.fillRect(Math.round(bx - 6 + wiggle), Math.round(by - 8.5 + bob), 12, 1.8);
        ctx.fillStyle = "#ffe848"; // tiny gold collar tag
        ctx.fillRect(Math.round(bx - 1 + wiggle), Math.round(by - 7.4 + bob), 2, 2);

        // Round furry bear head + iconic round bear ears + tan snout & black button nose!
        ctx.fillStyle = "#5a341c";
        ctx.beginPath();
        ctx.arc(bx - 5 + wiggle, by - 14.5 + bob, 2.5, 0, Math.PI * 2);
        ctx.arc(bx + 5 + wiggle, by - 14.5 + bob, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#7a4a2a";
        ctx.fillRect(Math.round(bx - 6 + wiggle), Math.round(by - 15 + bob), 12, 7.5);
        ctx.fillStyle = "#cfa476"; // snout
        ctx.fillRect(Math.round(bx - 3 + wiggle), Math.round(by - 11 + bob), 6, 3.5);
        ctx.fillStyle = "#181210"; // nose & beady eyes
        ctx.fillRect(Math.round(bx - 1.2 + wiggle), Math.round(by - 10.8 + bob), 2.4, 1.5);
        ctx.fillRect(Math.round(bx - 3.8 + wiggle), Math.round(by - 13.2 + bob), 1.4, 1.4);
        ctx.fillRect(Math.round(bx + 2.4 + wiggle), Math.round(by - 13.2 + bob), 1.4, 1.4);

        // Place the bear's bubble cleanly below his paws so it NEVER covers Mom with Parrot or the Hoodie Kid!
        if (fb.bearBubbleTimer > 0) drawBubble(bx + 2, by + 18, fb.bearBubble, "#a8ff78");
        else if (closeBear) drawBubble(bx + 2, by + 18, "[E] PET BEAR", "#7cf6ff");
      },
    });
  }

  // NEIGHBOR 3 (Lower-Left House): White Guy with Blue Eyes & White Streak in Black Hair
  // -> Walks inside for 5s -> Comes back with Bowl of Cereal -> "PhD in life" -> LEAPS ON ROOF WITH GUITAR + MUSIC NOTES!
  const sg = nb.streakGuy || { x: 50, y: 152, insideTimer: 0, hasCereal: false, guitarTimer: 0, notes: [], bubble: "", bubbleTimer: 0 };
  if (sg.insideTimer > 0) {
    drawList.push({
      y: ROOM_OY + 190,
      fn: () => drawBubble(ROOM_OX + 46, ROOM_OY + 158, `GETTING CEREAL (${Math.ceil(sg.insideTimer)}s)...`, "#ffe87a"),
    });
  } else {
    const onRoof = sg.guitarTimer > 0;
    const drawX = onRoof ? 46 : sg.x;
    const drawY = onRoof ? 151 : sg.y;
    drawList.push({
      y: ROOM_OY + (onRoof ? 196 : drawY + 6), // sorted ABOVE house roof when shredding on the roof!
      fn: () => {
        const x = ROOM_OX + drawX;
        const y = ROOM_OY + drawY;
        const bob = onRoof ? Math.abs(Math.sin(time * 14)) * -2.2 : Math.sin(time * 2.8 + 1.2) * 0.6;
        const close = !onRoof && closestInteract === "streakGuy";

        ctx.fillStyle = "rgba(8, 10, 12, 0.38)";
        ctx.fillRect(x - 6, y + 5, 12, 3);
        // Jeans & dark hoodie/jacket
        ctx.fillStyle = "#283a56";
        ctx.fillRect(x - 4, y + 1, 3, 5);
        ctx.fillRect(x + 1, y + 1, 3, 5);
        ctx.fillStyle = "#242838";
        ctx.fillRect(Math.round(x - 5.5), Math.round(y - 8 + bob), 11, 10);
        ctx.fillStyle = "#d8e4f0";
        ctx.fillRect(Math.round(x - 2), Math.round(y - 7 + bob), 4, 8);
        // Head (fair skin)
        ctx.fillStyle = "#f4cfb4";
        ctx.fillRect(Math.round(x - 4.5), Math.round(y - 16 + bob), 9, 8);
        // Black hair with unmistakable WHITE STREAK!
        ctx.fillStyle = "#14141c";
        ctx.fillRect(Math.round(x - 5), Math.round(y - 18.5 + bob), 10, 3.8);
        ctx.fillRect(Math.round(x - 5), Math.round(y - 16 + bob), 1.6, 3);
        ctx.fillRect(Math.round(x + 3.4), Math.round(y - 16 + bob), 1.6, 3);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(Math.round(x - 2), Math.round(y - 18.5 + bob), 3, 3.8);
        // Bright vivid BLUE eyes!
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(Math.round(x - 3.2), Math.round(y - 13.5 + bob), 2.4, 2);
        ctx.fillRect(Math.round(x + 0.8), Math.round(y - 13.5 + bob), 2.4, 2);
        ctx.fillStyle = "#22a8ff";
        ctx.fillRect(Math.round(x - 2.6), Math.round(y - 13.3 + bob), 1.6, 1.6);
        ctx.fillRect(Math.round(x + 1.4), Math.round(y - 13.3 + bob), 1.6, 1.6);

        // Holding a GUITAR while jamming on the roof!
        if (onRoof) {
          ctx.save();
          ctx.translate(Math.round(x), Math.round(y - 3 + bob));
          ctx.rotate(-0.35 + Math.sin(time * 18) * 0.08);
          ctx.fillStyle = "#d86428"; // guitar body
          ctx.beginPath(); ctx.ellipse(-3, 1, 5, 3.6, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#3a2214";
          ctx.beginPath(); ctx.arc(-3, 1, 1.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#e8c488"; // guitar neck
          ctx.fillRect(1, -0.8, 10, 2.2);
          ctx.restore();
        } else if (sg.hasCereal) {
          // Holding a fresh BOWL OF CEREAL & spoon!
          ctx.fillStyle = "#f8fafc";
          ctx.beginPath(); ctx.arc(x + 7, y - 2 + bob, 4, 0, Math.PI); ctx.fill();
          ctx.fillStyle = "#ffe28a";
          ctx.fillRect(Math.round(x + 4), Math.round(y - 3 + bob), 6, 1.8);
          ctx.strokeStyle = "#c8d4e0";
          ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.moveTo(x + 8, y - 3 + bob); ctx.lineTo(x + 11, y - 7 + bob); ctx.stroke();
        }

        // Animated floating musical notes (♪ ♫) rising off the roof!
        if (sg.notes && sg.notes.length > 0) {
          ctx.font = "bold 9px monospace";
          ctx.textAlign = "center";
          for (const n of sg.notes) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - n.age / n.life);
            ctx.fillStyle = n.col;
            ctx.fillText(n.sym, Math.round(ROOM_OX + n.x), Math.round(ROOM_OY + n.y));
            ctx.restore();
          }
        }

        if (sg.bubbleTimer > 0) drawBubble(x - 4, y - 26, sg.bubble, onRoof ? "#ffe848" : "#fff8c8");
        else if (close) drawBubble(x - 4, y - 26, "[E] TALK", "#7cf6ff");
      },
    });
  }

  // White-Streak Guy's adorable pettable GOLDEN RETRIEVER always waiting happily in his front yard!
  drawList.push({
    y: ROOM_OY + (sg.dogY || 156) + 6,
    fn: () => {
      const dx = ROOM_OX + (sg.dogX || 78);
      const dy = ROOM_OY + (sg.dogY || 156);
      const petExcited = sg.dogBubbleTimer > 0;
      const wag = Math.sin(time * (petExcited ? 28 : 16)) * (petExcited ? 3.5 : 2.5);
      const hop = petExcited ? Math.abs(Math.sin(time * 14)) * -2 : 0;
      const closeDog = closestInteract === "streakDog";
      ctx.fillStyle = "rgba(8, 10, 12, 0.34)";
      ctx.fillRect(dx - 7, dy + 3, 14, 3);
      // Wagging golden tail
      ctx.strokeStyle = "#e8a838";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(dx + 5, dy - 1 + hop);
      ctx.lineTo(dx + 9, dy - 5 + wag + hop);
      ctx.stroke();
      // Golden body & legs
      ctx.fillStyle = "#e8a838";
      ctx.fillRect(dx - 6, Math.round(dy - 3 + hop), 12, 6);
      ctx.fillStyle = "#d49024";
      ctx.fillRect(dx - 5, Math.round(dy + 2 + hop), 2.2, 3.5);
      ctx.fillRect(dx + 3, Math.round(dy + 2 + hop), 2.2, 3.5);
      // Fluffy golden head, floppy ear, black nose & happy pink tongue!
      ctx.fillStyle = "#f4c252";
      ctx.fillRect(dx - 9.5, Math.round(dy - 7 + hop), 6.5, 5.5);
      ctx.fillStyle = "#cc8420";
      ctx.fillRect(dx - 5, Math.round(dy - 6 + hop), 2.5, 4);
      ctx.fillStyle = "#181414";
      ctx.fillRect(dx - 10, Math.round(dy - 4.5 + hop), 1.8, 1.5);
      ctx.fillRect(dx - 7.8, Math.round(dy - 6 + hop), 1.2, 1.2);
      ctx.fillStyle = "#ff789c";
      ctx.fillRect(dx - 9.2, Math.round(dy - 2.8 + hop), 1.5, 1.8);

      // Place dog's bubble cleanly to the right & well clear of White-Streak Guy!
      if (sg.dogBubbleTimer > 0) drawBubble(dx + 14, dy - 16, sg.dogBubble, "#ff9ce8");
      else if (closeDog) drawBubble(dx + 14, dy - 16, "[E] PET DOG", "#7cf6ff");
    },
  });

  // NEIGHBOR 4 (Lower-Right House): Blond Guy ("Bubba") + Happy Wagging Golden Retriever!
  const bg = nb.blondGuy || { x: 204, y: 152, dogX: 228, dogY: 156, phase: "idle", timer: 0, wetPants: false, bubble: "", bubbleTimer: 0 };
  drawList.push({
    y: ROOM_OY + bg.y + 6,
    fn: () => {
      const x = ROOM_OX + bg.x;
      const y = ROOM_OY + bg.y;
      const isRun = bg.phase === "running_in";
      const isCry = bg.phase === "crying" || isRun;
      const isStartled = bg.phase === "reveal" || bg.startled;
      const bob = isRun
        ? Math.abs(Math.sin(time * 28)) * -2.8
        : isCry
          ? Math.abs(Math.sin(time * 22)) * -1.8
          : isStartled
            ? -2.2
            : Math.sin(time * 2.6 + 2.4) * 0.6;
      const close = bg.phase === "idle" && closestInteract === "blondGuy";

      if (bg.phase === "inside") {
        drawBubble(ROOM_OX + 214, ROOM_OY + 150, `INSIDE (${Math.ceil(bg.timer)}s)...`, "#ffe87a");
      } else {
        ctx.fillStyle = "rgba(8, 10, 12, 0.38)";
        ctx.fillRect(x - 6, y + 5, 12, 3);

        // Clearly visible golden pee stream aimed RIGHT TOWARD THE PLAYER'S DIRECTION during "peeing", or bright growing puddle when wet!
        if (bg.phase === "peeing") {
          const tx = ROOM_OX + (bg.peeTargetX ?? (bg.x - 24));
          const ty = ROOM_OY + (bg.peeTargetY ?? bg.y);
          const pdx = tx - x;
          const pdy = ty - y;
          const pd = Math.hypot(pdx, pdy) || 1;
          const reach = Math.min(24, Math.max(15, pd * 0.48));
          const endX = x + (pdx / pd) * reach;
          const endY = y + 5 + (pdy / pd) * reach * 0.5;
          const midArcX = (x + endX) * 0.5;
          const midArcY = Math.min(y, endY) - 2.5 + Math.sin(time * 18) * 0.8;
          // Bright shimmering golden puddle on the open grass!
          ctx.fillStyle = "rgba(246, 224, 48, 0.86)";
          ctx.beginPath();
          ctx.ellipse(endX, endY, Math.max(2, 6.2 + Math.sin(time * 10) * 1.1), 3.0, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(255, 250, 160, 0.9)";
          ctx.lineWidth = 0.9;
          ctx.stroke();
          // High-contrast golden arc stream!
          ctx.strokeStyle = "#fff468";
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(x + (pdx >= 0 ? 3 : -3), y + 0.5);
          ctx.quadraticCurveTo(midArcX, midArcY, endX, endY);
          ctx.stroke();
        } else if (bg.wetPants && !isRun) {
          // Big unmistakable golden puddle around his feet while he stands crying in the open grass!
          ctx.fillStyle = "rgba(246, 224, 44, 0.88)";
          ctx.beginPath(); ctx.ellipse(x, y + 6, 9.5, 3.6, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "rgba(255, 250, 168, 0.85)";
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }

        // Khakis: unmistakably DARK SOAKED brown-olive wet pants with glistening drips when bg.wetPants is true!
        const stride = isRun ? Math.sin(time * 28) * 2.2 : 0;
        ctx.fillStyle = bg.wetPants ? "#2e240e" : "#c8b288";
        ctx.fillRect(Math.round(x - 4.2), Math.round(y + 0.5 + stride), 3.4, 5.8);
        ctx.fillRect(Math.round(x + 0.8), Math.round(y + 0.5 - stride), 3.4, 5.8);
        if (bg.wetPants) {
          // Dark soaked crotch/thigh patch + bright yellow-cyan wet drip shine so it reads INSTANTLY!
          ctx.fillStyle = "#1c1506";
          ctx.fillRect(Math.round(x - 4.6), Math.round(y - 0.5), 9.2, 4.2);
          ctx.fillStyle = "#ffe858";
          ctx.fillRect(Math.round(x - 1.5), Math.round(y + 2 + ((time * 12) % 3)), 1.4, 2);
          ctx.fillRect(Math.round(x + 1.2), Math.round(y + 1 + ((time * 10 + 1.5) % 3)), 1.4, 2);
        }
        // Forest-green polo
        ctx.fillStyle = "#3a8c58";
        ctx.fillRect(Math.round(x - 5.5), Math.round(y - 8 + bob), 11, 9.5);
        // Head (fair skin + bright BLOND hair!)
        ctx.fillStyle = "#f4cfb4";
        ctx.fillRect(Math.round(x - 4.5), Math.round(y - 16 + bob), 9, 8);
        ctx.fillStyle = "#f5d448";
        ctx.fillRect(Math.round(x - 5), Math.round(y - 18.8 + bob), 10, 4);
        ctx.fillStyle = "#ffe87a";
        ctx.fillRect(Math.round(x - 3), Math.round(y - 18.5 + bob), 5, 2);

        if (isStartled) {
          // Wide startled eyes + surprised "O" mouth!
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(Math.round(x - 3.6), Math.round(y - 14 + bob), 2.8, 2.5);
          ctx.fillRect(Math.round(x + 0.8), Math.round(y - 14 + bob), 2.8, 2.5);
          ctx.fillStyle = "#141820";
          ctx.fillRect(Math.round(x - 2.6), Math.round(y - 13.3 + bob), 1.1, 1.2);
          ctx.fillRect(Math.round(x + 1.6), Math.round(y - 13.3 + bob), 1.1, 1.2);
          ctx.fillStyle = "#7a1c28";
          ctx.fillRect(Math.round(x - 1.1), Math.round(y - 10.2 + bob), 2.2, 2.2);
        } else {
          ctx.fillStyle = "#182028";
          ctx.fillRect(Math.round(x - 2.6), Math.round(y - 13 + bob), 1.4, 1.4);
          ctx.fillRect(Math.round(x + 1.2), Math.round(y - 13 + bob), 1.4, 1.4);
        }

        // Animated streaming blue tears when crying OR sprinting back inside!
        if (isCry) {
          const tf = (time * 18) % 5;
          ctx.fillStyle = "#5ceeff";
          ctx.fillRect(Math.round(x - 3.4), Math.round(y - 12 + bob), 1.6, 3.2 + tf * 0.5);
          ctx.fillRect(Math.round(x + 1.8), Math.round(y - 12 + bob), 1.6, 3.2 + tf * 0.5);
          ctx.fillStyle = "#a82438";
          ctx.fillRect(Math.round(x - 1.5), Math.round(y - 10 + bob), 3, 2);
        }

        // Iconic bold "!" exclamation mark right above his head when startled & revealing "I'm Bubba."!
        if (bg.phase === "reveal") {
          ctx.fillStyle = "#120a18";
          ctx.fillRect(Math.round(x - 4), Math.round(y - 36), 8, 11);
          ctx.font = "bold 9px monospace";
          ctx.textAlign = "center";
          ctx.fillStyle = "#ff4258";
          ctx.fillText("!", Math.round(x), Math.round(y - 27.5));
        }

        if (bg.bubbleTimer > 0) {
          drawBubble(x, y - (bg.phase === "reveal" ? 39 : 25), bg.bubble, bg.phase === "reveal" ? "#ffe848" : isCry ? "#7cf6ff" : "#fff8c8");
        } else if (close) {
          drawBubble(x, y - 25, "[E] TALK", "#7cf6ff");
        }
      }

      // His adorable wagging GOLDEN RETRIEVER always waiting faithfully right next to the house!
      const dx = ROOM_OX + bg.dogX;
      const dy = ROOM_OY + bg.dogY;
      const wag = Math.sin(time * 16) * 2.5;
      ctx.fillStyle = "rgba(8, 10, 12, 0.34)";
      ctx.fillRect(dx - 7, dy + 3, 14, 3);
      // Wagging golden tail
      ctx.strokeStyle = "#e8a838";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(dx + 5, dy - 1);
      ctx.lineTo(dx + 9, dy - 5 + wag);
      ctx.stroke();
      // Golden body & legs
      ctx.fillStyle = "#e8a838";
      ctx.fillRect(dx - 6, dy - 3, 12, 6);
      ctx.fillStyle = "#d49024";
      ctx.fillRect(dx - 5, dy + 2, 2.2, 3.5);
      ctx.fillRect(dx + 3, dy + 2, 2.2, 3.5);
      // Fluffy golden head, floppy ear, black nose & happy pink tongue!
      ctx.fillStyle = "#f4c252";
      ctx.fillRect(dx - 9.5, dy - 7, 6.5, 5.5);
      ctx.fillStyle = "#cc8420";
      ctx.fillRect(dx - 5, dy - 6, 2.5, 4);
      ctx.fillStyle = "#181414";
      ctx.fillRect(dx - 10, dy - 4.5, 1.8, 1.5);
      ctx.fillRect(dx - 7.8, dy - 6, 1.2, 1.2);
      ctx.fillStyle = "#ff789c";
      ctx.fillRect(dx - 9.2, dy - 2.8, 1.5, 1.8);
    },
  });

  // RETRO VCR JUKEBOX right between the two lower houses on Bright Oaks Blvd (remix the track!)
  if (bo.jukebox) {
    const jb = bo.jukebox;
    drawList.push({
      y: ROOM_OY + jb.y + 8,
      fn: () => {
        const jx = ROOM_OX + jb.x;
        const jy = ROOM_OY + jb.y;
        const closeJb = closestInteract === "jukebox";
        ctx.fillStyle = "rgba(8, 10, 14, 0.42)";
        ctx.fillRect(jx - 9, jy + 4, 18, 4);
        // Glowing neon retro jukebox arch!
        ctx.fillStyle = "#481c46";
        ctx.fillRect(jx - 8, jy - 12, 16, 17);
        ctx.beginPath(); ctx.arc(jx, jy - 12, 8, Math.PI, 0); ctx.fill();
        ctx.strokeStyle = Math.floor(time * 4) % 2 === 0 ? "#ff68d8" : "#5ceeff";
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(jx, jy - 12, 7.2, Math.PI, 0); ctx.lineTo(jx + 7.2, jy + 4); ctx.lineTo(jx - 7.2, jy + 4); ctx.closePath(); ctx.stroke();
        // Bouncing mini equalizer bars!
        const eqCols = ["#5ceeff", "#ffe848", "#ff68d8", "#74ff9e"];
        for (let i = 0; i < 4; i++) {
          const h = 2 + Math.abs(Math.sin(time * 9 + i * 1.4)) * 6;
          ctx.fillStyle = eqCols[i];
          ctx.fillRect(jx - 5.5 + i * 3, Math.round(jy - 3 - h), 2, Math.round(h));
        }
        if (closeJb) drawBubble(jx, jy - 23, "[E] REMIX MUSIC ♪", "#ffe848");
      },
    });
  }

  // Roaring interactive yard fire in front of the upper-right house!
  drawList.push({
    y: ROOM_OY + bo.fire.y + 8,
    fn: () => {
      const fx = ROOM_OX + bo.fire.x;
      const fy = ROOM_OY + bo.fire.y;
      const fl = Math.sin(time * 16) * 2.2;
      const g = ctx.createRadialGradient(fx, fy - 4, 2, fx, fy - 4, 34);
      g.addColorStop(0, "rgba(255, 198, 56, 0.72)");
      g.addColorStop(0.5, "rgba(255, 82, 24, 0.34)");
      g.addColorStop(1, "rgba(255, 50, 10, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(fx - 34, fy - 38, 68, 68);
      // Animated multi-layered flame tongues!
      ctx.fillStyle = "#ff4218";
      ctx.beginPath();
      ctx.moveTo(fx - 10, fy + 4); ctx.lineTo(fx - 3, fy - 14 + fl); ctx.lineTo(fx + 2, fy - 6);
      ctx.lineTo(fx + 6, fy - 16 - fl); ctx.lineTo(fx + 10, fy + 4);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffe648";
      ctx.beginPath();
      ctx.moveTo(fx - 5, fy + 4); ctx.lineTo(fx, fy - 9 - fl * 0.6); ctx.lineTo(fx + 5, fy + 4);
      ctx.closePath(); ctx.fill();
      // No static "YARD FIRE" label cluttering the fire! Only show [E] when closest target or countdown when kids are running!
      const close = closestInteract === "fire";
      const label = bo.phase === "kids" ? `GOATS IN ${Math.ceil(bo.timer)}s!` : (bo.phase === "idle" && close ? "[E] POKE FIRE" : "");
      if (label) drawBubble(fx, fy - 20, label, "#ffe866");
    },
  });

  // 5 Autonomous Riderless Bicycles cruising around Bright Oaks Blvd (jiggle & swerve when bumped!)
  for (const b of bo.bikes) {
    const bx = bo.cx + Math.cos(b.angle) * b.rx + (b.ox || 0);
    const by = bo.cy + Math.sin(b.angle) * b.ry + (b.oy || 0);
    const facingLeft = Math.sin(b.angle) * b.speed > 0;
    const jig = b.jiggle > 0 ? Math.sin(time * 58) * b.jiggle * 0.42 : 0;
    const jigY = b.jiggle > 0 ? Math.abs(Math.sin(time * 42)) * -2.6 * b.jiggle : 0;
    drawList.push({
      y: ROOM_OY + by + 5,
      fn: () => {
        const x = ROOM_OX + bx;
        const y = ROOM_OY + by + jigY;
        ctx.save();
        ctx.translate(Math.round(x), Math.round(y));
        if (jig) ctx.rotate(jig);
        if (facingLeft) ctx.scale(-1, 1);
        // Two spinning wheels + bike frame + empty handlebars (NO rider!)
        ctx.strokeStyle = "#181a22";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(-5, 2, 3.4, 0, Math.PI * 2);
        ctx.arc(5, 2, 3.4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-5, 2); ctx.lineTo(-1, -3); ctx.lineTo(4, -3); ctx.lineTo(5, 2);
        ctx.moveTo(-1, -3); ctx.lineTo(1, 2);
        ctx.moveTo(4, -3); ctx.lineTo(4, -6); ctx.lineTo(6, -6);
        ctx.stroke();
        ctx.restore();
      },
    });
  }

  // 7 Bible-holding kids running across the street, buzzing around you, & CRYING when the goats herd them!
  for (const k of bo.kids) {
    drawList.push({
      y: ROOM_OY + k.y + 6,
      fn: () => {
        const x = ROOM_OX + k.x;
        const y = ROOM_OY + k.y;
        const bounce = Math.abs(Math.sin(time * (k.crying ? 24 : 16) + k.phase)) * -3;
        ctx.fillStyle = "rgba(8, 8, 12, 0.35)";
        ctx.fillRect(x - 4, y + 4, 8, 2.5);
        ctx.fillStyle = k.shirt;
        ctx.fillRect(Math.round(x - 3.5), Math.round(y - 4 + bounce), 7, 7);
        ctx.fillStyle = "#f2ccb0";
        ctx.beginPath(); ctx.arc(x, y - 7 + bounce, 3.2, 0, Math.PI * 2); ctx.fill();
        // Streaming cartoon tears & open crying mouth when goats arrive!
        if (k.crying) {
          const tearFall = (time * 18 + k.phase * 3) % 5;
          ctx.fillStyle = "#5ceeff";
          ctx.fillRect(Math.round(x - 3.2), Math.round(y - 7.5 + bounce), 1.5, 2.5 + tearFall * 0.5);
          ctx.fillRect(Math.round(x + 1.8), Math.round(y - 7.5 + bounce), 1.5, 2.5 + tearFall * 0.5);
          ctx.fillRect(Math.round(x - 4.5), Math.round(y - 5 + tearFall + bounce), 1.3, 1.3);
          ctx.fillRect(Math.round(x + 3.2), Math.round(y - 5 + tearFall + bounce), 1.3, 1.3);
          ctx.fillStyle = "#a82438";
          ctx.fillRect(Math.round(x - 1.2), Math.round(y - 5.6 + bounce), 2.4, 1.6);
        }
        // Little black Bible with tiny gold cross held out in front!
        ctx.fillStyle = "#14121a";
        ctx.fillRect(Math.round(x + 3), Math.round(y - 3 + bounce), 4.5, 5.5);
        ctx.fillStyle = "#ffe248";
        ctx.fillRect(Math.round(x + 4.8), Math.round(y - 2 + bounce), 1, 3.2);
        ctx.fillRect(Math.round(x + 4), Math.round(y - 1 + bounce), 2.6, 1);
        if (k.bubble) {
          ctx.font = "bold 5.2px monospace";
          ctx.textAlign = "center";
          ctx.fillStyle = "rgba(8, 6, 16, 0.82)";
          const tw = ctx.measureText(k.bubble).width + 6;
          ctx.fillRect(Math.round(x - tw / 2), Math.round(y - 19 + bounce), Math.round(tw), 7);
          ctx.fillStyle = k.crying ? "#7cf6ff" : "#fff8c8";
          ctx.fillText(k.bubble, Math.round(x), Math.round(y - 13.8 + bounce));
        }
      },
    });
  }

  // Herd of 5 Goats charging in after 10s to haul the kids away!
  for (const g of bo.goats) {
    drawList.push({
      y: ROOM_OY + g.y + 8,
      fn: () => {
        const x = ROOM_OX + g.x;
        const y = ROOM_OY + g.y;
        const hop = Math.abs(Math.sin(time * 18 + g.y)) * -3.5;
        ctx.fillStyle = g.color;
        ctx.fillRect(Math.round(x - 8), Math.round(y - 6 + hop), 14, 8); // goat torso
        ctx.fillRect(Math.round(x + 4), Math.round(y - 10 + hop), 6, 6); // goat head
        ctx.fillStyle = "#3a322c";
        ctx.fillRect(Math.round(x - 7), Math.round(y + 2 + hop), 2, 5);
        ctx.fillRect(Math.round(x + 3), Math.round(y + 2 + hop), 2, 5);
        // Curved horns & goatee
        ctx.strokeStyle = "#6e6254";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x + 6, y - 10 + hop); ctx.lineTo(x + 3, y - 14 + hop);
        ctx.moveTo(x + 8, y - 10 + hop); ctx.lineTo(x + 6, y - 14 + hop);
        ctx.stroke();
        ctx.font = "bold 5.5px monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#ffffff";
        ctx.fillText("BAAH!", Math.round(x + 4), Math.round(y - 16 + hop));
      },
    });
  }
}

// ============================================================================
// SECRET ANIME / WAIFU / EVANGELION SHRINE ROOM (Connected to Bright Oaks Blvd!)
// Obnoxious neon waifu wall scrolls, giant purple-and-lime Eva-01 cutout,
// NERV warning ring, katana rack, orange LCL Fanta cooler, & falling sakura!
// ============================================================================
function drawAnimeShrineFloor(ctx, room, time) {
  const ox = ROOM_OX;
  const oy = ROOM_OY;
  const fl = (room.animeShrine && typeof room.animeShrine.floorNum === "number") ? room.animeShrine.floorNum : 0;
  // Floor-themed Eva Unit color accent (Unit-01 Violet/Lime, Unit-02 Crimson/Gold, Unit-00 Ice-Blue/Cyan!)
  const unitMode = fl % 3;
  const tileA = unitMode === 1 ? "#122038" : unitMode === 2 ? "#32101a" : "#201036";
  const tileB = unitMode === 1 ? "#182a48" : unitMode === 2 ? "#421422" : "#291445";
  const borderA = unitMode === 1 ? "#5ceeff" : unitMode === 2 ? "#ff4e68" : "#48ff68";
  const borderB = unitMode === 1 ? "#ffe866" : unitMode === 2 ? "#ffe248" : "#ff8828";
  for (let r = 0; r < ROOM_ROWS; r++) {
    for (let c = 0; c < ROOM_COLS; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? tileA : tileB;
      ctx.fillRect(ox + c * TILE_SIZE, oy + r * TILE_SIZE, TILE_SIZE, TILE_SIZE);
    }
  }
  ctx.strokeStyle = borderA;
  ctx.lineWidth = 2;
  ctx.strokeRect(ox + 6, oy + 6, ROOM_W - 12, ROOM_H - 12);
  ctx.strokeStyle = borderB;
  ctx.lineWidth = 1;
  ctx.strokeRect(ox + 10, oy + 10, ROOM_W - 20, ROOM_H - 20);

  // Obnoxious manga corner speedlines radiating inward!
  ctx.save();
  ctx.strokeStyle = "rgba(255, 160, 240, 0.14)";
  ctx.lineWidth = 1;
  const rcx = ox + ROOM_W / 2;
  const rcy = oy + ROOM_H / 2;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + time * 0.08;
    ctx.beginPath();
    ctx.moveTo(rcx + Math.cos(a) * 105, rcy + Math.sin(a) * 74);
    ctx.lineTo(rcx + Math.cos(a) * 165, rcy + Math.sin(a) * 120);
    ctx.stroke();
  }
  ctx.restore();

  // Giant Red NERV-Style Warning Ring + "EVA-01 // SYNC 400%" Floor Decal!
  ctx.save();
  ctx.strokeStyle = "rgba(255, 48, 72, 0.55)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(rcx, oy + 114, 62, 42, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(72, 255, 104, 0.45)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(rcx, oy + 114, 54, 35, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = "bold 7.5px monospace";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255, 72, 92, 0.65)";
  ctx.fillText("NERV // UNIT-01", rcx, oy + 148);
  ctx.restore();

  // 3 OBNOXIOUS GLOWING WAIFU WALL SCROLLS hung along the top wall!
  const scrolls = [
    { x: ox + 58, bg: "#ff72c8", hair: "#ff48b0", eyes: "#5ceeff", tag: "SENPAI ♥", suit: "#ffffff" },
    { x: ox + 156, bg: "#52b8ff", hair: "#9ce8ff", eyes: "#ff3858", tag: "EVA-00", suit: "#eef6ff" },
    { x: ox + 254, bg: "#ff5a38", hair: "#ff7828", eyes: "#48d8ff", tag: "BAKA!!", suit: "#e02432" },
  ];
  for (const sc of scrolls) {
    const sy = oy + 10;
    // Wooden scroll rods
    ctx.fillStyle = "#e8c468";
    ctx.fillRect(sc.x - 24, sy - 2, 48, 2.5);
    ctx.fillRect(sc.x - 24, sy + 27, 48, 2.5);
    // Poster fabric
    ctx.fillStyle = sc.bg;
    ctx.fillRect(sc.x - 21, sy, 42, 27);
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fillRect(sc.x - 19, sy + 2, 38, 12);
    // Anime girl portrait: big hair + cute face + huge sparkly anime eyes + plugsuit/school uniform!
    ctx.fillStyle = sc.hair;
    ctx.fillRect(sc.x - 10, sy + 3, 20, 15);
    ctx.fillStyle = "#ffe2cc";
    ctx.fillRect(sc.x - 6, sy + 7, 12, 9);
    // Giant sparkly anime eyes!
    ctx.fillStyle = sc.eyes;
    ctx.fillRect(sc.x - 5, sy + 9.5, 3.6, 3.6);
    ctx.fillRect(sc.x + 1.4, sy + 9.5, 3.6, 3.6);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(sc.x - 4.4, sy + 10, 1.5, 1.5);
    ctx.fillRect(sc.x + 2, sy + 10, 1.5, 1.5);
    // Blush + outfit collar
    ctx.fillStyle = "#ff88a8";
    ctx.fillRect(sc.x - 5.5, sy + 13.5, 2, 1.2);
    ctx.fillRect(sc.x + 3.5, sy + 13.5, 2, 1.2);
    ctx.fillStyle = sc.suit;
    ctx.fillRect(sc.x - 7, sy + 16, 14, 5);
    // Loud neon banner text on scroll!
    ctx.fillStyle = "rgba(10, 6, 20, 0.86)";
    ctx.fillRect(sc.x - 20, sy + 20, 40, 6.8);
    ctx.font = "bold 5.2px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe866";
    ctx.fillText(sc.tag, sc.x, sy + 25.2);
  }

  // Shiny Decorative Mall-Ninja Katana Rack on the left floor/wall!
  const kx = ox + 26;
  const ky = oy + 82;
  ctx.fillStyle = "#2b1628";
  ctx.fillRect(kx - 4, ky - 2, 8, 28);
  for (let i = 0; i < 3; i++) {
    const by = ky + 2 + i * 8;
    ctx.fillStyle = "#e8f2ff";
    ctx.fillRect(kx - 2, by, 24, 2);
    ctx.fillStyle = i === 0 ? "#ff48b0" : i === 1 ? "#48ff68" : "#ffe848";
    ctx.fillRect(kx - 10, by - 0.5, 8, 3);
  }
  ctx.font = "bold 4.8px monospace";
  ctx.textAlign = "left";
  ctx.fillStyle = "#ff9ce8";
  ctx.fillText("KATANAS", kx - 10, ky + 32);
}

function pushAnimeShrineDrawables(drawList, ctx, sh, state, time) {
  // 1. GIANT EVANGELION UNIT-01 CARDBOARD CUTOUT SHRINE (Centerpiece!)
  drawList.push({
    y: ROOM_OY + sh.shrineY + 12,
    fn: () => {
      const x = ROOM_OX + sh.shrineX;
      const y = ROOM_OY + sh.shrineY;
      const pulse = 0.72 + 0.28 * Math.sin(time * 5.2);
      const close = state && Math.hypot(state.player.x - sh.shrineX, state.player.y - sh.shrineY) < 56;

      // Glowing Eva-01 purple & neon-lime shrine aura!
      const g = ctx.createRadialGradient(x, y - 6, 4, x, y - 6, 44);
      g.addColorStop(0, `rgba(72, 255, 104, ${0.44 * pulse})`);
      g.addColorStop(0.55, `rgba(186, 68, 255, ${0.32 * pulse})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - 44, y - 50, 88, 88);

      // Pedestal shadow + cardboard standee base
      ctx.fillStyle = "rgba(8, 4, 18, 0.52)";
      ctx.fillRect(x - 20, y + 6, 40, 6);
      ctx.fillStyle = "#2d1448";
      ctx.fillRect(x - 18, y + 2, 36, 7);
      ctx.strokeStyle = "#48ff68";
      ctx.lineWidth = 1;
      ctx.strokeRect(x - 17.5, y + 2.5, 35, 6);

      // Tall Purple-and-Lime Eva-01 Shoulder Pylons!
      ctx.fillStyle = "#6c2cd8";
      ctx.fillRect(x - 20, y - 28, 7, 26);
      ctx.fillRect(x + 13, y - 28, 7, 26);
      ctx.fillStyle = "#48ff68";
      ctx.fillRect(x - 19, y - 25, 5, 4);
      ctx.fillRect(x + 14, y - 25, 5, 4);
      ctx.fillStyle = "#ff8828";
      ctx.fillRect(x - 19, y - 16, 5, 3);
      ctx.fillRect(x + 14, y - 16, 5, 3);

      // Eva-01 Purple Torso + Lime Chest Core Stripes!
      ctx.fillStyle = "#7c36ee";
      ctx.fillRect(x - 13, y - 16, 26, 20);
      ctx.fillStyle = "#48ff68";
      ctx.fillRect(x - 9, y - 13, 18, 3);
      ctx.fillRect(x - 6, y - 7, 12, 3);
      ctx.fillStyle = "#ff2e4c"; // glowing red S2 core gem
      ctx.beginPath(); ctx.arc(x, y - 10, 2.8, 0, Math.PI * 2); ctx.fill();

      // Iconic Eva-01 Horned Mecha Head + Glowing Yellow/Green Eyes!
      ctx.fillStyle = "#6c2cd8";
      ctx.fillRect(x - 7, y - 29, 14, 13);
      // Signature towering central forehead horn!
      ctx.fillStyle = "#7c36ee";
      ctx.beginPath();
      ctx.moveTo(x - 2.5, y - 28); ctx.lineTo(x, y - 40); ctx.lineTo(x + 2.5, y - 28);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#48ff68";
      ctx.fillRect(x - 1, y - 34, 2, 6);
      // Glowing slit mecha eyes + neon green jaw trim!
      ctx.fillStyle = "#fff468";
      ctx.fillRect(x - 5.2, y - 24, 3.6, 2.2);
      ctx.fillRect(x + 1.6, y - 24, 3.6, 2.2);
      ctx.fillStyle = "#48ff68";
      ctx.fillRect(x - 5, y - 18.5, 10, 2.2);

      // Sparkle stars around the obnoxious shrine!
      for (let i = 0; i < 4; i++) {
        const ang = time * 2.2 + i * 1.57;
        const sx = x + Math.cos(ang) * 26;
        const sy = y - 16 + Math.sin(ang) * 14;
        ctx.fillStyle = i % 2 === 0 ? "#ffe848" : "#ff68e8";
        ctx.fillRect(Math.round(sx - 1), Math.round(sy - 3), 2, 6);
        ctx.fillRect(Math.round(sx - 3), Math.round(sy - 1), 6, 2);
      }

      const tag = close ? "[E] INSPECT EVA-01 SHRINE" : "★ EVA-01 ANIME SHRINE ★";
      ctx.font = "bold 5.8px monospace";
      ctx.textAlign = "center";
      const tw = Math.ceil(ctx.measureText(tag).width) + 8;
      ctx.fillStyle = "rgba(8, 4, 20, 0.90)";
      ctx.fillRect(Math.round(x - tw / 2), Math.round(y - 51), tw, 9.5);
      ctx.strokeStyle = close ? "#ffe848" : "#ff68e8";
      ctx.lineWidth = 0.8;
      ctx.strokeRect(Math.round(x - tw / 2) + 0.4, Math.round(y - 50.6), tw - 0.8, 8.7);
      ctx.fillStyle = close ? "#ffe848" : "#ff9ce8";
      ctx.fillText(tag, Math.round(x), Math.round(y - 44.2));
    },
  });

  // 2. ORANGE LCL / FANTA WATER COOLER!
  if (sh.coolers) {
    const cl = sh.coolers;
    drawList.push({
      y: ROOM_OY + cl.y + 8,
      fn: () => {
        const x = ROOM_OX + cl.x;
        const y = ROOM_OY + cl.y;
        const close = state && Math.hypot(state.player.x - cl.x, state.player.y - cl.y) < 44;
        ctx.fillStyle = "rgba(8, 4, 18, 0.42)";
        ctx.fillRect(x - 8, y + 4, 16, 4);
        // White dispenser base
        ctx.fillStyle = "#e8eef6";
        ctx.fillRect(x - 6, y - 6, 12, 12);
        ctx.fillStyle = "#ff4258";
        ctx.fillRect(x - 3, y - 2, 2, 3);
        ctx.fillStyle = "#3ceeff";
        ctx.fillRect(x + 1, y - 2, 2, 3);
        // Translucent bubbling ORANGE LCL / FANTA jug on top!
        ctx.fillStyle = cl.drank ? "rgba(255, 164, 56, 0.42)" : "rgba(255, 138, 24, 0.92)";
        ctx.fillRect(x - 5.5, y - 16, 11, 10);
        ctx.strokeStyle = "#fff4d8";
        ctx.lineWidth = 0.9;
        ctx.strokeRect(x - 5.5, y - 16, 11, 10);
        if (!cl.drank) {
          ctx.fillStyle = "#ffe896";
          const by = y - 8 - ((time * 12) % 6);
          ctx.fillRect(x - 2, by, 1.8, 1.8);
          ctx.fillRect(x + 1.5, y - 11 - ((time * 9) % 4), 1.5, 1.5);
        }
        const tag = close ? (cl.drank ? "[E] EMPTY LCL" : "[E] DRINK LCL") : "LCL COOLER";
        ctx.font = "bold 5.4px monospace";
        ctx.textAlign = "center";
        const tw = Math.ceil(ctx.measureText(tag).width) + 6;
        ctx.fillStyle = "rgba(8, 4, 20, 0.88)";
        ctx.fillRect(Math.round(x - tw / 2), Math.round(y - 26), tw, 8.5);
        ctx.fillStyle = close ? "#ffe848" : "#ffa848";
        ctx.fillText(tag, Math.round(x), Math.round(y - 19.8));
      },
    });
  }

  // 2b. INTERACTIVE MALL-NINJA KATANA RACK ("STUDY THE BLADE" -> +3 Empowered Pulses!)
  if (sh.katanaRack) {
    const kr = sh.katanaRack;
    drawList.push({
      y: ROOM_OY + kr.y + 8,
      fn: () => {
        const x = ROOM_OX + kr.x;
        const y = ROOM_OY + kr.y;
        const close = state && Math.hypot(state.player.x - kr.x, state.player.y - kr.y) < 42;
        if (!kr.sharpened) {
          const kg = ctx.createRadialGradient(x, y, 2, x, y, 22);
          kg.addColorStop(0, "rgba(255, 104, 232, 0.36)");
          kg.addColorStop(1, "rgba(255, 104, 232, 0)");
          ctx.fillStyle = kg;
          ctx.fillRect(x - 22, y - 22, 44, 44);
        }
        if (close || !kr.sharpened) {
          const tag = close ? (kr.sharpened ? "[E] BLADE READY" : "[E] STUDY BLADE!") : "BLADE ★";
          ctx.font = "bold 5.2px monospace";
          ctx.textAlign = "center";
          const tw = Math.ceil(ctx.measureText(tag).width) + 6;
          ctx.fillStyle = "rgba(8, 4, 20, 0.88)";
          ctx.fillRect(Math.round(x - tw / 2), Math.round(y - 22), tw, 8.5);
          ctx.fillStyle = close ? "#ffe848" : "#ff88e8";
          ctx.fillText(tag, Math.round(x), Math.round(y - 16));
        }
      },
    });
  }

  // 2c. NEON ANIME GACHAPON CAPSULE MACHINE (1st Spin FREE per floor, then 2¢!)
  if (sh.gachapon) {
    const gp = sh.gachapon;
    drawList.push({
      y: ROOM_OY + gp.y + 8,
      fn: () => {
        const x = ROOM_OX + gp.x;
        const y = ROOM_OY + gp.y;
        const close = state && Math.hypot(state.player.x - gp.x, state.player.y - gp.y) < 44;
        ctx.fillStyle = "rgba(8, 4, 18, 0.45)";
        ctx.fillRect(x - 9, y + 4, 18, 4);
        // Pastel pink base + glowing glass dome full of colorful anime capsules!
        ctx.fillStyle = "#ff4ca8";
        ctx.strokeStyle = close ? "#ffe848" : "#fff4fa";
        ctx.lineWidth = 1;
        ctx.fillRect(x - 8, y - 5, 16, 11);
        ctx.strokeRect(x - 8, y - 5, 16, 11);
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.arc(x, y + 1, 2.2, 0, Math.PI * 2); ctx.fill(); // crank knob
        ctx.fillStyle = "rgba(180, 248, 255, 0.35)";
        ctx.beginPath(); ctx.arc(x, y - 11, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Tiny colorful capsules inside dome!
        for (const [ox2, oy2, col] of [[-3, -10, "#ffe848"], [2, -9, "#48ff68"], [0, -14, "#ff68d8"], [-2, -13, "#5ceeff"], [3, -13, "#ff9238"]]) {
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(x + ox2, y + oy2, 2.1, 0, Math.PI * 2); ctx.fill();
        }
        const tag = close ? (gp.freeUsed ? "[E] GACHA 2¢" : "[E] FREE GACHA!") : (gp.freeUsed ? "GACHA 2¢" : "FREE GACHA ★");
        ctx.font = "bold 5.2px monospace";
        ctx.textAlign = "center";
        const tw = Math.ceil(ctx.measureText(tag).width) + 6;
        ctx.fillStyle = "rgba(8, 4, 20, 0.90)";
        ctx.fillRect(Math.round(x - tw / 2), Math.round(y - 28), tw, 8.5);
        ctx.fillStyle = close ? "#ffe848" : "#74ff9e";
        ctx.fillText(tag, Math.round(x), Math.round(y - 22));
      },
    });
  }

  // 2d. Interactive Waifu Scroll hover indicator when player walks up to top-wall scrolls!
  if (sh.scrolls && state && state.player) {
    for (const sc of sh.scrolls) {
      if (Math.hypot(state.player.x - sc.x, state.player.y - sc.y) < 38) {
        drawList.push({
          y: ROOM_OY + 995,
          fn: () => {
            const x = ROOM_OX + sc.x;
            const y = ROOM_OY + sc.y + 8;
            const tag = `[E] ${sc.tag}`;
            ctx.font = "bold 5.2px monospace";
            ctx.textAlign = "center";
            const tw = Math.ceil(ctx.measureText(tag).width) + 6;
            ctx.fillStyle = "rgba(8, 4, 20, 0.90)";
            ctx.fillRect(Math.round(x - tw / 2), Math.round(y), tw, 8.5);
            ctx.fillStyle = "#ffe848";
            ctx.fillText(tag, Math.round(x), Math.round(y + 6.2));
          },
        });
        break;
      }
    }
  }

  // 3. Drifting Pink Cherry Blossom (Sakura) Petals floating across the entire Anime Den!
  drawList.push({
    y: ROOM_OY + 998,
    fn: () => {
      for (const p of sh.petals || []) {
        const px = ROOM_OX + ((p.x + time * p.sp * 0.7 + Math.sin(time * 2 + p.phase) * 14 + ROOM_W * 4) % ROOM_W);
        const py = ROOM_OY + ((p.y + time * p.sp + ROOM_H * 4) % ROOM_H);
        ctx.fillStyle = p.phase % 2 < 1 ? "#ff9ce0" : "#ffd2f2";
        ctx.fillRect(Math.round(px), Math.round(py), 3, 2);
      }
    },
  });
}

// ============================================================================
// LEVEL 07 MANDATORY SET-PIECE: NAVARRE BEACH, FLORIDA!
// White sugar sand, wooden fishing pier, crystal-clear emerald water, & swim-under bridge!
// ============================================================================
function drawNavarreBeachFloor(ctx, room, time) {
  const ox = ROOM_OX;
  const oy = ROOM_OY;
  const nb = room.navarreBeach;

  // Bright Florida white sugar-sand beach!
  ctx.fillStyle = "#f4efe0";
  ctx.fillRect(ox, oy, ROOM_W, ROOM_H);
  ctx.fillStyle = "#e6dec6";
  for (let i = 0; i < 28; i++) {
    ctx.fillRect(ox + ((i * 37) % (ROOM_W - 10)), oy + ((i * 23) % (ROOM_H - 6)), 8, 2);
  }

  // Sparkling crystal-clear Florida Emerald Coast water!
  const wr = nb.waterRect;
  const wGrad = ctx.createLinearGradient(ox + wr.x, oy + wr.y, ox + wr.x + wr.w, oy + wr.y + wr.h);
  wGrad.addColorStop(0, "#5cf0e0");
  wGrad.addColorStop(0.45, "#24c6be");
  wGrad.addColorStop(1, "#128c9c");
  ctx.fillStyle = wGrad;
  ctx.fillRect(ox + wr.x, oy + wr.y, wr.w, wr.h);

  // Shimmering white surf foam & sunlight caustics across the clear emerald water
  ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
  ctx.lineWidth = 2;
  const foamShift = Math.sin(time * 2.4) * 3;
  ctx.beginPath();
  if (nb.verticalBridge) {
    const edgeX = nb.exitDir === "E" ? ox + wr.x + foamShift : ox + wr.x + wr.w + foamShift;
    ctx.moveTo(edgeX, oy); ctx.lineTo(edgeX, oy + ROOM_H);
  } else {
    const edgeY = nb.exitDir === "N" ? oy + wr.y + wr.h + foamShift : oy + wr.y + foamShift;
    ctx.moveTo(ox, edgeY); ctx.lineTo(ox + ROOM_W, edgeY);
  }
  ctx.stroke();

  ctx.fillStyle = "rgba(220, 255, 252, 0.42)";
  for (let i = 0; i < 18; i++) {
    const cx = ox + wr.x + ((i * 43 + time * 10) % Math.max(20, wr.w - 10));
    const cy = oy + wr.y + ((i * 31) % Math.max(20, wr.h - 10));
    ctx.fillRect(cx, cy, 8, 1.5);
  }

  // Wooden Navarre Beach Fishing Pier extending into the emerald water!
  const pr = nb.pierRect;
  ctx.fillStyle = "rgba(10, 48, 56, 0.36)";
  ctx.fillRect(ox + pr.x + 3, oy + pr.y + 4, pr.w, pr.h);
  ctx.fillStyle = "#b88a56";
  ctx.fillRect(ox + pr.x, oy + pr.y, pr.w, pr.h);
  ctx.fillStyle = "#7d5832";
  if (pr.w > pr.h) {
    for (let px = ox + pr.x + 4; px < ox + pr.x + pr.w; px += 6) ctx.fillRect(px, oy + pr.y, 1, pr.h);
  } else {
    for (let py = oy + pr.y + 4; py < oy + pr.y + pr.h; py += 6) ctx.fillRect(ox + pr.x, py, pr.w, 1);
  }
  ctx.strokeStyle = "#e8c492";
  ctx.lineWidth = 1;
  ctx.strokeRect(ox + pr.x + 0.5, oy + pr.y + 0.5, pr.w - 1, pr.h - 1);

  // Coastal Welcome Sign: "NAVARRE BEACH, FL"
  const sx = ox + 58;
  const sy = oy + 16;
  ctx.fillStyle = "#168098";
  ctx.fillRect(sx - 44, sy - 9, 88, 11);
  ctx.strokeStyle = "#fff6cf";
  ctx.lineWidth = 0.9;
  ctx.strokeRect(sx - 43.5, sy - 8.5, 87, 10);
  ctx.font = "bold 6.2px monospace";
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("NAVARRE BEACH, FL", sx, sy - 1.5);
}

function drawNavarreBridgeOver(ctx, nb, time) {
  const br = nb.bridgeRect;
  const x = ROOM_OX + br.x;
  const y = ROOM_OY + br.y;
  ctx.save();
  // Cool bridge shadow cast on the crystal-clear water underneath!
  ctx.fillStyle = "rgba(6, 26, 38, 0.42)";
  ctx.fillRect(x + 4, y + 4, br.w, br.h);

  // Concrete Navarre Beach Causeway Bridge deck spanning OVER the player as they swim underneath!
  ctx.fillStyle = "rgba(214, 222, 232, 0.90)";
  ctx.fillRect(x, y, br.w, br.h);
  ctx.fillStyle = "#8e9aa8";
  if (nb.verticalBridge) {
    ctx.fillRect(x, y, 3, br.h);
    ctx.fillRect(x + br.w - 3, y, 3, br.h);
    // Dashed highway center stripes
    ctx.fillStyle = "#ffe054";
    for (let dy = y + 6; dy < y + br.h - 6; dy += 16) ctx.fillRect(x + br.w / 2 - 1, dy, 2, 8);
  } else {
    ctx.fillRect(x, y, br.w, 3);
    ctx.fillRect(x, y + br.h - 3, br.w, 3);
    ctx.fillStyle = "#ffe054";
    for (let dx = x + 6; dx < x + br.w - 6; dx += 16) ctx.fillRect(dx, y + br.h / 2 - 1, 8, 2);
  }

  // Crisp sign telling the player to swim right underneath!
  const cx = x + br.w / 2;
  const cy = y + br.h / 2;
  const tag = "SWIM UNDER BRIDGE";
  ctx.font = "bold 5.8px monospace";
  ctx.textAlign = "center";
  const tw = ctx.measureText(tag).width + 8;
  ctx.fillStyle = "rgba(8, 24, 34, 0.86)";
  ctx.fillRect(Math.round(cx - tw / 2), Math.round(cy - 5), Math.round(tw), 9);
  ctx.fillStyle = "#9cfaff";
  ctx.fillText(tag, Math.round(cx), Math.round(cy + 1.5));
  ctx.restore();
}

function drawNoveltyProp(ctx, nx, ny, nv, state, time) {
  const pulse = 0.65 + 0.35 * Math.sin(time * 4.5);
  const close = state && Math.hypot(state.player.x - nv.x, state.player.y - nv.y) < 48;
  ctx.save();
  const g = ctx.createRadialGradient(nx, ny - 4, 2, nx, ny - 4, 22);
  g.addColorStop(0, nv.used ? "rgba(128, 232, 255, 0.25)" : `rgba(255, 226, 118, ${0.46 * pulse})`);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(nx - 22, ny - 26, 44, 44);

  // Retro interactive curiosity plinth / object
  ctx.fillStyle = "#222638";
  ctx.fillRect(Math.round(nx - 7), Math.round(ny - 8), 14, 13);
  ctx.strokeStyle = nv.used ? "#7cf6ff" : "#ffe466";
  ctx.lineWidth = 1.2;
  ctx.strokeRect(Math.round(nx - 6.5), Math.round(ny - 7.5), 13, 12);
  ctx.fillStyle = nv.used ? "#8ef6ff" : "#ff88c8";
  ctx.fillRect(Math.round(nx - 4), Math.round(ny - 5), 8, 6);

  const tag = close ? `[E] ${nv.label}` : nv.label;
  ctx.font = "bold 5.6px monospace";
  ctx.textAlign = "center";
  const tw = ctx.measureText(tag).width + 6;
  ctx.fillStyle = "rgba(8, 6, 18, 0.84)";
  ctx.fillRect(Math.round(nx - tw / 2), Math.round(ny - 20), Math.round(tw), 8);
  ctx.fillStyle = close ? "#ffe866" : "#c8f6ff";
  ctx.fillText(tag, Math.round(nx), Math.round(ny - 14));
  ctx.restore();
}

function drawVendingMachine(ctx, vx, vy, vm, state, time) {
  const wob = vm.wobble > 0 ? Math.sin(time * 55) * 2.2 : 0;
  const close = state && Math.hypot(state.player.x - vm.x, state.player.y - vm.y) < 48;
  ctx.save();
  const g = ctx.createRadialGradient(vx, vy - 6, 3, vx, vy - 6, 30);
  g.addColorStop(0, "rgba(76, 232, 255, 0.44)");
  g.addColorStop(0.6, "rgba(255, 88, 178, 0.18)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(vx - 30, vy - 36, 60, 60);

  const x = Math.round(vx + wob);
  const y = Math.round(vy);
  ctx.fillStyle = "rgba(6, 8, 16, 0.45)";
  ctx.fillRect(x - 12, y + 6, 24, 5);
  // Retro teal-navy cabinet
  ctx.fillStyle = "#18283e";
  ctx.fillRect(x - 10, y - 22, 20, 30);
  ctx.strokeStyle = "#5ceeff";
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x - 9.5, y - 21.5, 19, 29);
  // Glowing glass soda display window with colorful drinks!
  ctx.fillStyle = "#0e1d30";
  ctx.fillRect(x - 8, y - 18, 12, 16);
  const canCols = ["#5ceeff", "#ff68a8", "#ffe848", "#74ff9e", "#c87cff", "#ff8248"];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      ctx.fillStyle = canCols[(r * 3 + c) % canCols.length];
      ctx.fillRect(x - 7 + c * 3.8, y - 16.5 + r * 5, 2.6, 3.6);
    }
  }
  // Neon keypad & dispenser flap
  ctx.fillStyle = Math.floor(time * 4) % 2 === 0 ? "#ffe848" : "#ff68a8";
  ctx.fillRect(x + 5.5, y - 14, 3, 4);
  ctx.fillStyle = "#080c16";
  ctx.fillRect(x - 7, y + 1, 14, 5);

  const label = vm.usesLeft <= 0 ? "SOLD OUT" : close ? `[E] VEND ${vm.cost}¢` : `ALMOND-MATIC ${vm.cost}¢`;
  ctx.font = "bold 5.8px monospace";
  ctx.textAlign = "center";
  const tw = ctx.measureText(label).width + 6;
  ctx.fillStyle = "rgba(8, 6, 18, 0.86)";
  ctx.fillRect(Math.round(x - tw / 2), y - 32, Math.round(tw), 8.5);
  ctx.fillStyle = close ? "#ffe848" : "#7cf6ff";
  ctx.fillText(label, x, y - 25.8);
  ctx.restore();
}

function drawPayphone(ctx, px, py, ph, state, time) {
  const ringing = !ph.answered;
  const vib = ringing && Math.sin(time * 3.5) > 0.35 ? Math.sin(time * 52) * 1.4 : 0;
  const close = state && Math.hypot(state.player.x - ph.x, state.player.y - ph.y) < 48;
  ctx.save();
  const x = Math.round(px + vib);
  const y = Math.round(py);

  // Animated sound ring waves while ringing!
  if (ringing) {
    const rPulse = (time * 24) % 18;
    ctx.strokeStyle = `rgba(255, 232, 88, ${1 - rPulse / 18})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(px, py - 8, 6 + rPulse, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Chrome & retro blue payphone kiosk
  ctx.fillStyle = "rgba(8, 8, 16, 0.42)";
  ctx.fillRect(px - 8, py + 4, 16, 4);
  ctx.fillStyle = "#2b425c";
  ctx.fillRect(x - 7, y - 16, 14, 21);
  ctx.fillStyle = "#d8e4f0";
  ctx.fillRect(x - 5, y - 14, 10, 11);
  // Black handset
  ctx.fillStyle = "#14161e";
  ctx.fillRect(x - 8, y - 13, 3, 10);
  // Chrome dial & coin return
  ctx.fillStyle = "#ffe866";
  ctx.beginPath(); ctx.arc(x + 1, y - 8, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#18202c";
  ctx.fillRect(x - 3, y - 1, 6, 4);

  const label = close ? (ringing ? "[E] ANSWER!" : "[E] RECALL") : (ringing ? "RING! RING!" : "PAYPHONE");
  ctx.font = "bold 5.8px monospace";
  ctx.textAlign = "center";
  const tw = ctx.measureText(label).width + 6;
  ctx.fillStyle = "rgba(8, 6, 18, 0.86)";
  ctx.fillRect(Math.round(px - tw / 2), Math.round(py - 26), Math.round(tw), 8.5);
  ctx.fillStyle = ringing ? "#ffe848" : "#9ad8ff";
  ctx.fillText(label, Math.round(px), Math.round(py - 19.8));
  ctx.restore();
}

function drawGhostSwitch(ctx, gx, gy, gs, time) {
  ctx.save();
  if (gs.triggered) {
    ctx.strokeStyle = "rgba(116, 255, 178, 0.45)";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(gx, gy, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    return;
  }
  // Tiny subtle glint when unlit, blooming neon cyan phosphor rune when flashlight hits it!
  const vis = Math.max(0.12 + 0.08 * Math.sin(time * 5 + gx), gs.reveal);
  ctx.globalAlpha = vis;
  if (gs.reveal > 0.05) {
    const g = ctx.createRadialGradient(gx, gy, 1, gx, gy, 18);
    g.addColorStop(0, "rgba(92, 238, 255, 0.65)");
    g.addColorStop(1, "rgba(92, 238, 255, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(gx - 18, gy - 18, 36, 36);
  }
  ctx.strokeStyle = "#5ceeff";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(gx, gy, 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.15, gs.reveal));
  ctx.stroke();
  ctx.fillStyle = "#ffe866";
  ctx.fillRect(Math.round(gx - 1.5), Math.round(gy - 1.5), 3, 3);
  if (gs.reveal > 0.12) {
    ctx.font = "bold 5.5px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#8cf8ff";
    ctx.fillText(`HOLD LIGHT ${Math.round(gs.reveal * 100)}%`, Math.round(gx), Math.round(gy - 12));
  }
  ctx.restore();
}

function drawPhantomMural(ctx, mx, my, pm, time) {
  if (pm.reveal <= 0.04) return;
  ctx.save();
  ctx.globalAlpha = Math.min(0.92, pm.reveal);
  ctx.strokeStyle = "#c87cff";
  ctx.fillStyle = "#e0b8ff";
  ctx.lineWidth = 1.2;
  // Whimsical glowing UV chalk doodle!
  ctx.beginPath();
  if (pm.glyph === "cat") {
    ctx.arc(mx, my, 6, 0, Math.PI * 2);
    ctx.moveTo(mx - 5, my - 4); ctx.lineTo(mx - 6, my - 9); ctx.lineTo(mx - 2, my - 6);
    ctx.moveTo(mx + 5, my - 4); ctx.lineTo(mx + 6, my - 9); ctx.lineTo(mx + 2, my - 6);
  } else if (pm.glyph === "crown") {
    ctx.moveTo(mx - 7, my + 3); ctx.lineTo(mx - 7, my - 4); ctx.lineTo(mx - 2, my);
    ctx.lineTo(mx, my - 6); ctx.lineTo(mx + 2, my); ctx.lineTo(mx + 7, my - 4); ctx.lineTo(mx + 7, my + 3); ctx.closePath();
  } else {
    ctx.arc(mx, my, 6 + Math.sin(time * 4) * 0.6, 0, Math.PI * 2);
    ctx.moveTo(mx - 3, my + 1); ctx.lineTo(mx, my + 3); ctx.lineTo(mx + 3, my + 1);
  }
  ctx.stroke();
  ctx.font = "bold 5.5px monospace";
  ctx.textAlign = "center";
  ctx.fillStyle = "#e8c4ff";
  ctx.fillText("UV CHALK", Math.round(mx), Math.round(my + 13));
  ctx.restore();
}

function drawBouncePad(ctx, bx, by, bp, time) {
  ctx.save();
  const s = 1 + (bp.anim || 0) * 0.35;
  ctx.translate(Math.round(bx), Math.round(by));
  ctx.scale(s, s);
  if (bp.kind === "waterslide") {
    ctx.fillStyle = "#165c78";
    ctx.fillRect(-11, -8, 22, 16);
    ctx.fillStyle = Math.floor(time * 5) % 2 === 0 ? "#6cf6ff" : "#b8ffff";
    ctx.fillRect(-9, -6, 18, 12);
    ctx.fillStyle = "#0e3b52";
    ctx.font = "bold 6px monospace";
    ctx.textAlign = "center";
    ctx.fillText("≈≈▶", 0, 2);
  } else if (bp.kind === "trampoline") {
    ctx.fillStyle = "#2b1638";
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = Math.floor(time * 5) % 2 === 0 ? "#ff68d8" : "#ffe848";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#ffe866";
    ctx.font = "bold 5.5px monospace";
    ctx.textAlign = "center";
    ctx.fillText("BOING", 0, 2);
  } else {
    ctx.fillStyle = "#1a2434";
    ctx.fillRect(-10, -8, 20, 16);
    ctx.fillStyle = Math.floor(time * 4) % 2 === 0 ? "#ffe848" : "#5ceeff";
    ctx.fillRect(-8, -6, 16, 12);
    ctx.fillStyle = "#18202c";
    ctx.fillRect(-6, -4, 12, 8);
    ctx.fillStyle = "#5ceeff";
    ctx.font = "bold 6px monospace";
    ctx.textAlign = "center";
    ctx.fillText("▲▲", 0, 2);
  }
  ctx.restore();
}

function drawSecretWall(ctx, sw, state, time) {
  const sx = ROOM_OX + sw.x;
  const sy = ROOM_OY + sw.y;
  ctx.save();
  if (sw.broken) {
    ctx.fillStyle = "#0d091a";
    ctx.fillRect(sx - 12, sy - 10, 24, 14);
    ctx.strokeStyle = "#ffe866";
    ctx.lineWidth = 1;
    ctx.strokeRect(sx - 11.5, sy - 9.5, 23, 13);
    ctx.font = "bold 5px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#74ff9e";
    ctx.fillText("OPEN ✓", sx, sy - 1);
  } else {
    const glint = 0.45 + 0.55 * Math.sin(time * 4.2);
    ctx.strokeStyle = `rgba(255, 236, 132, ${0.42 + glint * 0.48})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(sx - 6, sy - 10); ctx.lineTo(sx - 1, sy - 5); ctx.lineTo(sx + 4, sy - 7); ctx.lineTo(sx + 2, sy + 1);
    ctx.stroke();
    if (state && Math.hypot(state.player.x - sw.x, state.player.y - sw.y) < 42) {
      ctx.font = "bold 5.4px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(8, 6, 18, 0.86)";
      ctx.fillRect(sx - 28, sy + 2, 56, 8);
      ctx.fillStyle = "#ffe866";
      ctx.fillText("CRACKED WALL!", sx, sy + 8);
    }
  }
  ctx.restore();
}

function drawServiceLift(ctx, sl, state, time) {
  const x = ROOM_OX + sl.x;
  const y = ROOM_OY + sl.y;
  const close = state && Math.hypot(state.player.x - sl.x, state.player.y - sl.y) < 44;
  ctx.save();
  ctx.fillStyle = "#483824";
  ctx.fillRect(x - 13, y - 16, 26, 22);
  ctx.fillStyle = sl.used ? "#16121c" : "#b88e42";
  ctx.fillRect(x - 10, y - 13, 9, 17);
  ctx.fillRect(x + 1, y - 13, 9, 17);
  ctx.fillStyle = sl.used ? "#5ceeff" : (Math.floor(time * 4) % 2 === 0 ? "#ffe848" : "#ff6848");
  ctx.fillRect(x + 12, y - 6, 3, 3);
  if (close) {
    ctx.font = "bold 5.6px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(8, 6, 18, 0.88)";
    ctx.fillRect(x - 32, y - 26, 64, 8.5);
    ctx.fillStyle = "#ffe866";
    ctx.fillText(sl.used ? "LIFT EMPTY" : "[E] CALL LIFT", x, y - 20);
  }
  ctx.restore();
}

function drawEvolvingLobby(ctx, room, state, time) {
  const meta = state && state.meta;
  const hasPup = Boolean(meta && meta.archive && meta.archive.secrets && meta.archive.secrets.poodle_rescue);
  const best = (meta && meta.bestFloor) || 0;
  ctx.save();
  // Milo's Evolving Yellow Sticky Note on Lobby Wall!
  if (room.lobbyNote) {
    const nx = ROOM_OX + room.lobbyNote.x;
    const ny = ROOM_OY + room.lobbyNote.y;
    const close = state && Math.hypot(state.player.x - room.lobbyNote.x, state.player.y - room.lobbyNote.y) < 44;
    ctx.fillStyle = "#ffe858";
    ctx.fillRect(nx - 6, ny - 6, 12, 12);
    ctx.fillStyle = "#6e5218";
    ctx.fillRect(nx - 4, ny - 3, 8, 1.4);
    ctx.fillRect(nx - 4, ny, 6, 1.4);
    ctx.fillRect(nx - 4, ny + 3, 7, 1.4);
    if (close) {
      ctx.font = "bold 5.5px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(8, 6, 18, 0.88)";
      ctx.fillRect(nx - 30, ny - 17, 60, 8.5);
      ctx.fillStyle = "#ffe866";
      ctx.fillText("[E] MILO NOTE", nx, ny - 11);
    }
  }
  // Ruffles's Cozy Blue Dog Bed appears permanently in Lobby Room 1 once you've ever rescued him!
  if (hasPup) {
    const bx = ROOM_OX + 42;
    const by = ROOM_OY + ROOM_H - 34;
    ctx.fillStyle = "#2b6eb8";
    ctx.beginPath(); ctx.ellipse(bx, by, 13, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#8cc8ff";
    ctx.beginPath(); ctx.ellipse(bx, by, 8.5, 4.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.font = "bold 4.8px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#d8f4ff";
    ctx.fillText("RUFFLES ♥", bx, by + 13);
  }
  // Earned Milestone Floor Trophies displayed on a mini wall shelf!
  if (best >= 5) {
    const sx = ROOM_OX + ROOM_W - 62;
    const sy = ROOM_OY + 10;
    ctx.fillStyle = "#6b4426";
    ctx.fillRect(sx - 20, sy + 6, 40, 3);
    const medals = [best >= 5 ? "#cd7f32" : null, best >= 10 ? "#d8e4f0" : null, best >= 20 ? "#ffe848" : null].filter(Boolean);
    medals.forEach((col, i) => {
      const tx = sx - 12 + i * 12;
      ctx.fillStyle = col;
      ctx.fillRect(tx - 3, sy, 6, 6);
      ctx.fillRect(tx - 1, sy - 2, 2, 2);
    });
  }
  ctx.restore();
}

function drawGaryMerchant(ctx, gx, gy, g, state, time) {
  const curKey = state && state.currentRoom ? `${state.currentRoom.gx},${state.currentRoom.gy}` : "";
  const apexes = (state && state.dungeon && (state.dungeon.apexes || (state.dungeon.apex ? [state.dungeon.apex] : []))) || [];
  const scared = Boolean(curKey && apexes.some((a) => a && a.roomKey === curKey));
  const shakeX = scared ? Math.sin(time * 42) * 2.1 : 0;
  const bob = scared ? Math.abs(Math.sin(time * 24)) * -1.8 : Math.sin(time * 2.4) * 0.5;
  const close = state && Math.hypot(state.player.x - g.x, state.player.y - g.y) < 48;
  ctx.save();
  // Warm merchant lantern pool (flickers red-amber when Big Bad enters!)
  const gr = ctx.createRadialGradient(gx, gy - 4, 2, gx, gy - 4, 28);
  gr.addColorStop(0, scared ? "rgba(255, 72, 92, 0.42)" : "rgba(255, 224, 112, 0.38)");
  gr.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = gr;
  ctx.fillRect(gx - 28, gy - 32, 56, 56);
  // Overturned blue milk crate seat
  ctx.fillStyle = "#22589c";
  ctx.fillRect(gx - 8, gy + 1, 16, 8);
  ctx.strokeStyle = "#5ca4ff";
  ctx.lineWidth = 0.9;
  ctx.strokeRect(gx - 7.5, gy + 1.5, 15, 7);
  // Gary's coveralls + head + bushy mustache + crooked yellow hard hat!
  const gdx = gx + shakeX;
  ctx.fillStyle = "#3a4c6e";
  ctx.fillRect(gdx - 6, Math.round(gy - 8 + bob), 12, 10);
  ctx.fillStyle = scared ? "#f4dcc8" : "#f4cfb4";
  ctx.fillRect(gdx - 4.5, Math.round(gy - 16 + bob), 9, 8);
  if (scared) {
    // Wide horrified eyes + open screaming mouth + flying blue sweat drops!
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(gdx - 3.4, Math.round(gy - 14.5 + bob), 2.5, 2.5);
    ctx.fillRect(gdx + 0.9, Math.round(gy - 14.5 + bob), 2.5, 2.5);
    ctx.fillStyle = "#10121a";
    ctx.fillRect(gdx - 2.6, Math.round(gy - 13.7 + bob), 1.1, 1.1);
    ctx.fillRect(gdx + 1.5, Math.round(gy - 13.7 + bob), 1.1, 1.1);
    ctx.fillStyle = "#2b0c12";
    ctx.fillRect(gdx - 2.0, Math.round(gy - 10.6 + bob), 4.0, 2.6);
    // Sweat drops flying off temples!
    ctx.fillStyle = "#7cf6ff";
    ctx.fillRect(gdx - 7.5, Math.round(gy - 15 + ((time * 18) % 5)), 1.6, 2.6);
    ctx.fillRect(gdx + 6.2, Math.round(gy - 16 + ((time * 22) % 5)), 1.6, 2.6);
  } else {
    ctx.fillStyle = "#6e4226";
    ctx.fillRect(gdx - 3, Math.round(gy - 10.5 + bob), 6, 1.8);
    ctx.fillStyle = "#181d26";
    ctx.fillRect(gdx - 2.6, Math.round(gy - 13.2 + bob), 1.4, 1.4);
    ctx.fillRect(gdx + 1.2, Math.round(gy - 13.2 + bob), 1.4, 1.4);
  }
  // Crooked yellow hard hat (pops upward slightly in terror when Big Bad is in room!)
  ctx.save();
  ctx.translate(gdx, Math.round(gy - 17 + bob - (scared ? 2.6 : 0)));
  ctx.rotate(scared ? 0.24 : -0.14);
  ctx.fillStyle = "#ffe238";
  ctx.fillRect(-5.5, -3, 11, 3.8);
  ctx.fillRect(-7, 0, 14, 1.5);
  ctx.restore();
  // Steaming facilities coffee thermos beside crate!
  ctx.fillStyle = "#d83848";
  ctx.fillRect(gx + 10, gy + 2, 4, 7);
  ctx.fillStyle = "#e8f2ff";
  ctx.fillRect(gx + 10.5, gy, 3, 2);

  const label = scared
    ? (Math.floor(time * 6) % 2 === 0 ? "GARY: RUN!! IT'S HERE!!" : "GARY: OH NO—HIDE!!")
    : g.traded ? "GARY (DEAL DONE)" : close ? (g.talked ? "[E] ACCEPT DEAL!" : "[E] TALK TO GARY") : "GARY // DEALS";
  ctx.font = "bold 5.8px monospace";
  ctx.textAlign = "center";
  const tw = Math.ceil(ctx.measureText(label).width) + 8;
  ctx.fillStyle = scared ? "rgba(42, 6, 12, 0.94)" : "rgba(8, 6, 18, 0.90)";
  ctx.fillRect(Math.round(gx - tw / 2), Math.round(gy - 31), tw, 9);
  ctx.strokeStyle = scared ? "#ff4458" : close ? "#ffe848" : "#7cf6ff";
  ctx.lineWidth = 0.8;
  ctx.strokeRect(Math.round(gx - tw / 2) + 0.4, Math.round(gy - 30.6), tw - 0.8, 8.2);
  ctx.fillStyle = scared ? "#ffe866" : close ? "#ffe848" : "#9cfaff";
  ctx.fillText(label, Math.round(gx), Math.round(gy - 24.6));
  ctx.restore();
}

function drawRubberDuck(ctx, dx, dy, toy, time) {
  const bob = Math.sin(time * 10 + dx) * 1.4;
  ctx.save();
  if (toy.lureTimer > 0) {
    const r = (time * 28) % 20;
    ctx.strokeStyle = `rgba(255, 234, 72, ${0.85 * (1 - r / 20)})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(dx, dy - 2, 5 + r, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = "rgba(8, 8, 16, 0.35)";
  ctx.fillRect(Math.round(dx - 5), Math.round(dy + 3), 10, 3);
  // Bright yellow squeaky rubber duck!
  ctx.fillStyle = "#ffe838";
  ctx.beginPath(); ctx.ellipse(dx, dy + bob, 6, 4.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(dx + 3, dy - 4 + bob, 3.6, 0, Math.PI * 2); ctx.fill();
  // Orange bill + cute pixel eye
  ctx.fillStyle = "#ff7820";
  ctx.fillRect(Math.round(dx + 6), Math.round(dy - 4.5 + bob), 3.5, 2.2);
  ctx.fillStyle = "#121218";
  ctx.fillRect(Math.round(dx + 4), Math.round(dy - 5.2 + bob), 1.4, 1.4);
  if (toy.lureTimer > 0) {
    ctx.font = "bold 5.4px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe848";
    ctx.fillText("♪ LURE!", Math.round(dx), Math.round(dy - 11 + bob));
  }
  ctx.restore();
}

function drawSlotMachine(ctx, sx, sy, sm, state, time) {
  const close = state && Math.hypot(state.player.x - sm.x, state.player.y - sm.y) < 48;
  const flash = sm.flashTimer > 0 && Math.floor(time * 16) % 2 === 0;
  ctx.save();
  const g = ctx.createRadialGradient(sx, sy - 6, 3, sx, sy - 6, 32);
  g.addColorStop(0, flash ? "rgba(255, 232, 72, 0.78)" : "rgba(255, 92, 232, 0.44)");
  g.addColorStop(0.6, "rgba(255, 212, 72, 0.2)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(sx - 32, sy - 38, 64, 64);

  const x = Math.round(sx + (sm.spinning ? Math.sin(time * 60) * 1.1 : 0));
  const y = Math.round(sy);
  ctx.fillStyle = "rgba(8, 6, 16, 0.48)";
  ctx.fillRect(x - 12, y + 6, 24, 5);
  // Neon magenta-gold retro slot cabinet!
  ctx.fillStyle = "#3a163e";
  ctx.fillRect(x - 11, y - 22, 22, 30);
  ctx.strokeStyle = flash ? "#ffffff" : "#ff88dc";
  ctx.lineWidth = 1.3;
  ctx.strokeRect(x - 10.5, y - 21.5, 21, 29);
  // Top marquee "777"
  ctx.fillStyle = "#ffe848";
  ctx.fillRect(x - 9, y - 20, 18, 5.5);
  ctx.font = "bold 5px monospace";
  ctx.textAlign = "center";
  ctx.fillStyle = "#220a24";
  ctx.fillText("CRT-777", x, y - 15.6);
  // 3 Spinning Reels Window!
  ctx.fillStyle = "#0e101c";
  ctx.fillRect(x - 9, y - 13, 18, 10);
  const reels = sm.reels || ["7", "🦆", "♥"];
  ctx.font = "bold 6.5px monospace";
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = "#1d2236";
    ctx.fillRect(x - 8 + i * 5.6, y - 12, 4.8, 8);
    ctx.fillStyle = reels[i] === "7" ? "#ffe848" : reels[i] === "♥" ? "#ff5272" : "#5ceeff";
    ctx.fillText(reels[i], x - 5.6 + i * 5.6, y - 5.8);
  }
  // Pull-lever arm on right side!
  const leverY = sm.spinning ? y - 4 : y - 14;
  ctx.strokeStyle = "#d8e4f0";
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(x + 11, y - 8); ctx.lineTo(x + 14.5, leverY); ctx.stroke();
  ctx.fillStyle = "#ff3b52";
  ctx.beginPath(); ctx.arc(x + 14.5, leverY, 2.3, 0, Math.PI * 2); ctx.fill();

  const label = sm.spinsLeft <= 0 ? "MAXED" : sm.spinning ? "SPINNING..." : close ? `[E] SPIN ${sm.cost}¢` : `SLOTS ${sm.cost}¢`;
  ctx.font = "bold 5.8px monospace";
  ctx.textAlign = "center";
  const tw = ctx.measureText(label).width + 6;
  ctx.fillStyle = "rgba(8, 6, 18, 0.88)";
  ctx.fillRect(Math.round(x - tw / 2), y - 32, Math.round(tw), 8.5);
  ctx.fillStyle = close ? "#ffe848" : "#ff9ce8";
  ctx.fillText(label, x, y - 25.8);
  ctx.restore();
}

function drawStaticImp(ctx, ix, iy, imp, time) {
  const hop = Math.abs(Math.sin(time * 18 + imp.phase)) * -4.2;
  ctx.save();
  // Golden Treasure Goblin Aura!
  const g = ctx.createRadialGradient(ix, iy - 4, 2, ix, iy - 4, 22);
  g.addColorStop(0, "rgba(255, 226, 68, 0.68)");
  g.addColorStop(0.55, "rgba(255, 92, 232, 0.28)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(ix - 22, iy - 26, 44, 44);

  const x = Math.round(ix);
  const y = Math.round(iy + hop);
  ctx.fillStyle = "rgba(8, 6, 16, 0.4)";
  ctx.fillRect(Math.round(ix - 5), Math.round(iy + 4), 10, 3);
  // Gold sack slung on back!
  ctx.fillStyle = "#d8921c";
  ctx.beginPath(); ctx.arc(x - 5, y - 4, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffe848";
  ctx.fillRect(x - 6, y - 6, 2, 2);
  // Little neon body & CRT TV head with mischievous grinning screen!
  ctx.fillStyle = imp.hitFlash > 0 ? "#ffffff" : "#ff5ce8";
  ctx.fillRect(x - 3, y - 3, 6, 6);
  ctx.fillStyle = "#ffe848";
  ctx.fillRect(x - 5, y - 12, 10, 8);
  ctx.fillStyle = "#101828";
  ctx.fillRect(x - 3.5, y - 10.5, 7, 5);
  ctx.fillStyle = "#5ceeff";
  ctx.fillRect(x - 2.2, y - 9.2, 1.5, 1.5);
  ctx.fillRect(x + 0.8, y - 9.2, 1.5, 1.5);
  ctx.fillRect(x - 1.5, y - 7, 3, 1);

  // Countdown escape tag!
  const tag = `IMP ${Math.ceil(imp.timer)}s!`;
  ctx.font = "bold 5.6px monospace";
  ctx.textAlign = "center";
  const tw = ctx.measureText(tag).width + 6;
  ctx.fillStyle = "rgba(8, 6, 18, 0.86)";
  ctx.fillRect(Math.round(ix - tw / 2), Math.round(iy - 25), Math.round(tw), 8);
  ctx.fillStyle = "#ffe848";
  ctx.fillText(tag, Math.round(ix), Math.round(iy - 19));
  ctx.restore();
}

// --- PHASE 3 RENDERERS: CIRCUIT VAULT, RELAYS, PHOTO EYE, PRESSURE PLATE & UPGRADE GATES ---

function drawCircuitVault(ctx, v, state, time) {
  const x = Math.round(ROOM_OX + v.x);
  const y = Math.round(ROOM_OY + v.y);
  const cp = state.dungeon && state.dungeon.circuitPuzzle;
  const total = cp ? cp.total : 2;
  const active = cp ? cp.activated : 0;
  const ready = active >= total;
  const close = state.player && Math.hypot(state.player.x - v.x, state.player.y - v.y) < 44;

  ctx.save();
  // Ambient glow when unlocked!
  if (ready && !v.opened) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, 26);
    g.addColorStop(0, `rgba(92, 238, 255, ${0.55 + 0.25 * Math.sin(time * 6)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - 26, y - 26, 52, 52);
  }
  // Vault chassis
  ctx.fillStyle = v.opened ? "#18242c" : "#222a3a";
  ctx.fillRect(x - 13, y - 12, 26, 20);
  ctx.strokeStyle = v.opened ? "#4c6274" : ready ? "#ffe848" : "#5ceeff";
  ctx.lineWidth = 1.4;
  ctx.strokeRect(x - 12.5, y - 11.5, 25, 19);

  // Color-coded Relay Diodes across top of vault!
  const cols = (cp && cp.colors) || ["#5ceeff", "#ffe848"];
  for (let i = 0; i < total; i++) {
    const dx = x - ((total - 1) * 7) / 2 + i * 7;
    const lit = i < active || v.opened;
    ctx.fillStyle = lit ? cols[i % cols.length] : "#161a24";
    ctx.fillRect(Math.round(dx - 2), y - 8, 4, 4);
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 0.6;
    ctx.strokeRect(Math.round(dx - 2), y - 8, 4, 4);
  }

  // Vault door seam / opened interior
  ctx.fillStyle = v.opened ? "#0b111a" : ready ? "#5ceeff" : "#3a4458";
  ctx.fillRect(x - 6, y - 1, 12, 7);

  const label = v.opened ? "VAULT OPENED" : ready ? (close ? "[E] OPEN VAULT!" : "VAULT READY!") : `RELAYS ${active}/${total}`;
  ctx.font = "bold 5.6px monospace";
  ctx.textAlign = "center";
  const tw = ctx.measureText(label).width + 6;
  ctx.fillStyle = "rgba(8, 6, 18, 0.88)";
  ctx.fillRect(Math.round(x - tw / 2), y - 23, Math.round(tw), 8);
  ctx.fillStyle = v.opened ? "#88a4b8" : ready ? "#ffe848" : "#7cf6ff";
  ctx.fillText(label, x, y - 17);
  ctx.restore();
}

function drawCircuitRelay(ctx, r, state, time) {
  const x = Math.round(ROOM_OX + r.x);
  const y = Math.round(ROOM_OY + r.y);
  const close = state.player && Math.hypot(state.player.x - r.x, state.player.y - r.y) < 42;
  const pulse = 0.65 + 0.35 * Math.sin(time * 5.2);

  ctx.save();
  const g = ctx.createRadialGradient(x, y - 2, 2, x, y - 2, 20);
  g.addColorStop(0, r.activated ? "rgba(116, 255, 158, 0.52)" : `${r.hex}66`);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - 20, y - 22, 40, 40);

  // Pedestal base + switch lever
  ctx.fillStyle = "#1b2030";
  ctx.fillRect(x - 8, y - 8, 16, 14);
  ctx.strokeStyle = r.activated ? "#74ff9e" : r.hex;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x - 7.5, y - 7.5, 15, 13);

  // Glowing relay crystal/switch
  ctx.fillStyle = r.activated ? "#74ff9e" : r.hex;
  ctx.globalAlpha = r.activated ? 1 : pulse;
  ctx.fillRect(x - 3, y - 12, 6, 7);
  ctx.globalAlpha = 1;

  const label = r.activated ? "RELAY ON ✓" : close ? `[E] FLIP ${r.colorName}` : `${r.colorName} RELAY`;
  ctx.font = "bold 5.4px monospace";
  ctx.textAlign = "center";
  const tw = ctx.measureText(label).width + 6;
  ctx.fillStyle = "rgba(8, 6, 18, 0.88)";
  ctx.fillRect(Math.round(x - tw / 2), y - 23, Math.round(tw), 8);
  ctx.fillStyle = r.activated ? "#74ff9e" : close ? "#ffe848" : r.hex;
  ctx.fillText(label, x, y - 17);
  ctx.restore();
}

function drawPhotoEye(ctx, eye, state, time) {
  const x = Math.round(ROOM_OX + eye.x);
  const y = Math.round(ROOM_OY + eye.y);
  const pct = Math.max(0, Math.min(1, eye.charge || 0));

  ctx.save();
  // Optical sensor housing
  ctx.fillStyle = "#1c1f2e";
  ctx.fillRect(x - 10, y - 10, 20, 16);
  ctx.strokeStyle = eye.solved ? "#74ff9e" : pct > 0.05 ? "#ffe848" : "#68e8ff";
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x - 9.5, y - 9.5, 19, 15);

  // Glowing CRT Eye lens
  ctx.fillStyle = eye.solved ? "#74ff9e" : pct > 0.05 ? "#ffe848" : "#244864";
  ctx.beginPath();
  ctx.arc(x, y - 2, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#0c101c";
  ctx.beginPath();
  ctx.arc(x, y - 2, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Live optical charge meter bar!
  if (!eye.solved && pct > 0.02) {
    ctx.fillStyle = "#101420";
    ctx.fillRect(x - 10, y + 8, 20, 3.5);
    ctx.fillStyle = "#ffe848";
    ctx.fillRect(x - 9.5, y + 8.5, Math.round(19 * pct), 2.5);
  }

  const label = eye.solved ? "EYE OPEN ✓" : pct > 0.05 ? `CHARGING ${Math.round(pct * 100)}%` : "SHINE [F] EYE";
  ctx.font = "bold 5.4px monospace";
  ctx.textAlign = "center";
  const tw = ctx.measureText(label).width + 6;
  ctx.fillStyle = "rgba(8, 6, 18, 0.88)";
  ctx.fillRect(Math.round(x - tw / 2), y - 21, Math.round(tw), 8);
  ctx.fillStyle = eye.solved ? "#74ff9e" : "#ffe866";
  ctx.fillText(label, x, y - 15);
  ctx.restore();
}

function drawPressurePuzzle(ctx, p, state, time) {
  const px = Math.round(ROOM_OX + p.plateX);
  const py = Math.round(ROOM_OY + p.plateY);
  const bx = Math.round(ROOM_OX + p.boxX);
  const by = Math.round(ROOM_OY + p.boxY);

  ctx.save();
  // Wire connecting plate -> lockbox
  ctx.strokeStyle = p.solved ? "#74ff9e" : p.pressed ? "#ffe848" : "rgba(92, 238, 255, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(px + 8, py);
  ctx.lineTo(bx - 8, by);
  ctx.stroke();

  // Floor Pressure Plate
  ctx.fillStyle = p.solved ? "#245c38" : p.pressed ? "#786218" : "#242c40";
  ctx.fillRect(px - 10, py - 10, 20, 20);
  ctx.strokeStyle = p.solved ? "#74ff9e" : p.pressed ? "#ffe848" : "#5ceeff";
  ctx.lineWidth = 1.4;
  ctx.strokeRect(px - 9.5, py - 9.5, 19, 19);
  ctx.fillStyle = p.solved ? "#74ff9e" : "#5ceeff";
  ctx.fillRect(px - 4, py - 4, 8, 8);

  // Connected Sealed Lockbox
  ctx.fillStyle = p.solved ? "#1b2c24" : "#2b2038";
  ctx.fillRect(bx - 9, by - 9, 18, 16);
  ctx.strokeStyle = p.solved ? "#74ff9e" : "#ff68c8";
  ctx.lineWidth = 1.3;
  ctx.strokeRect(bx - 8.5, by - 8.5, 17, 15);
  ctx.fillStyle = p.solved ? "#74ff9e" : "#ffe848";
  ctx.fillRect(bx - 2, by - 2, 4, 4);

  const label = p.solved ? "SOLVED ✓" : "SHOVE CHAIR -> PLATE";
  ctx.font = "bold 5.2px monospace";
  ctx.textAlign = "center";
  const tw = ctx.measureText(label).width + 6;
  ctx.fillStyle = "rgba(8, 6, 18, 0.88)";
  ctx.fillRect(Math.round(px - tw / 2), py - 21, Math.round(tw), 8);
  ctx.fillStyle = p.solved ? "#74ff9e" : "#ffe866";
  ctx.fillText(label, px, py - 15);
  ctx.restore();
}

function drawUpgradeGate(ctx, g, state, time) {
  const x = Math.round(ROOM_OX + g.x);
  const y = Math.round(ROOM_OY + g.y);
  const close = state.player && Math.hypot(state.player.x - g.x, state.player.y - g.y) < 42;
  const hasReq =
    (g.reqUpgrade && state.upgrades && state.upgrades[g.reqUpgrade]) ||
    (g.reqAltUpgrade && state.upgrades && state.upgrades[g.reqAltUpgrade]);

  ctx.save();
  if (!g.opened) {
    const grd = ctx.createRadialGradient(x, y, 2, x, y, 22);
    grd.addColorStop(0, `${g.color}66`);
    grd.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grd;
    ctx.fillRect(x - 22, y - 22, 44, 44);
  }
  ctx.fillStyle = g.opened ? "#181d26" : "#1c162c";
  ctx.fillRect(x - 11, y - 11, 22, 20);
  ctx.strokeStyle = g.opened ? "#546274" : hasReq ? "#ffe848" : g.color;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x - 10.5, y - 10.5, 21, 19);

  // Distinct visual motif per Upgrade Gate type!
  if (!g.opened) {
    ctx.fillStyle = g.color;
    if (g.id === "uv_seal") {
      // Shimmering UV rune diamonds
      const a = 0.55 + 0.45 * Math.sin(time * 5);
      ctx.globalAlpha = a;
      ctx.fillRect(x - 5, y - 4, 3, 3);
      ctx.fillRect(x + 2, y - 4, 3, 3);
      ctx.fillRect(x - 1.5, y + 1, 3, 3);
      ctx.globalAlpha = 1;
    } else if (g.id === "grip_cage") {
      // Oil-slick diagonal stripes
      ctx.fillRect(x - 7, y - 5, 14, 2);
      ctx.fillRect(x - 7, y, 14, 2);
      ctx.fillRect(x - 7, y + 5, 14, 2);
    } else {
      // Flickering laser security bars
      const blink = Math.floor(time * 8) % 2 === 0;
      ctx.fillStyle = blink ? "#ff4268" : "#5ceeff";
      ctx.fillRect(x - 7, y - 6, 2, 12);
      ctx.fillRect(x - 1, y - 6, 2, 12);
      ctx.fillRect(x + 5, y - 6, 2, 12);
    }
  }

  const label = g.opened ? "UNLOCKED ✓" : hasReq ? `[E] OPEN ${g.badge}!` : `🔒 ${g.badge}`;
  ctx.font = "bold 5.4px monospace";
  ctx.textAlign = "center";
  const tw = ctx.measureText(label).width + 6;
  ctx.fillStyle = "rgba(8, 6, 18, 0.88)";
  ctx.fillRect(Math.round(x - tw / 2), y - 22, Math.round(tw), 8);
  ctx.fillStyle = g.opened ? "#88a4b8" : hasReq ? "#ffe848" : g.color;
  ctx.fillText(label, x, y - 16);
  ctx.restore();
}

// --- GOLDEN FIVE (LV00–LV05) RENDERERS: ATMOSPHERIC LIGHTING, CRATES & LANDMARKS ---

function drawRainyOfficeWindows(ctx, time) {
  ctx.save();
  // Floor-to-ceiling twilight glass panels along the top office wall with animated streaming rain!
  const flash = Math.sin(time * 0.7) > 0.97 ? 0.35 : 0;
  for (const wx of [ROOM_OX + 44, ROOM_OX + ROOM_W - 96]) {
    const wy = ROOM_OY + 2;
    ctx.fillStyle = flash > 0 ? "rgba(186, 238, 255, 0.55)" : "rgba(22, 46, 62, 0.72)";
    ctx.fillRect(wx, wy, 52, 16);
    ctx.strokeStyle = "rgba(166, 228, 232, 0.65)";
    ctx.lineWidth = 1;
    ctx.strokeRect(wx + 0.5, wy + 0.5, 51, 15);
    // Streaming raindrops sliding down the glass
    ctx.fillStyle = "rgba(186, 244, 255, 0.68)";
    for (let i = 0; i < 8; i++) {
      const rx = wx + 5 + i * 6;
      const ry = wy + 1 + ((time * (14 + (i % 3) * 5) + i * 7) % 13);
      ctx.fillRect(Math.round(rx), Math.round(ry), 1, 3);
    }
    // Soft moonlight reflection pool on the office floor below window!
    ctx.fillStyle = `rgba(130, 224, 238, ${0.09 + flash * 0.16})`;
    ctx.fillRect(wx + 2, wy + 17, 48, 28);
  }
  ctx.restore();
}

function drawHotelChandelierPool(ctx, time) {
  ctx.save();
  // Swaying 1920s crystal chandelier golden diamond spotlight across the crimson velvet ballroom!
  const cx = ROOM_OX + ROOM_W / 2 + Math.sin(time * 0.95) * 9;
  const cy = ROOM_OY + ROOM_H / 2 + Math.cos(time * 0.65) * 4;
  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 68);
  g.addColorStop(0, "rgba(255, 224, 132, 0.24)");
  g.addColorStop(0.5, "rgba(255, 174, 82, 0.09)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(ROOM_OX, ROOM_OY, ROOM_W, ROOM_H);
  // Subtle twinkling crystal prism glints
  ctx.fillStyle = "rgba(255, 246, 198, 0.52)";
  for (let i = 0; i < 6; i++) {
    const a = time * 0.6 + i * (Math.PI / 3);
    ctx.fillRect(Math.round(cx + Math.cos(a) * 24), Math.round(cy + Math.sin(a) * 14), 2, 2);
  }
  ctx.restore();
}

function drawBiscuitPawprints(ctx, dir, time) {
  // Glowing tiny golden poodle pawprints on Floor 03 leading straight to Ruffles's room!
  ctx.save();
  const cx = ROOM_OX + ROOM_W / 2;
  const cy = ROOM_OY + ROOM_H / 2;
  const dx = dir === "E" ? 1 : dir === "W" ? -1 : 0;
  const dy = dir === "S" ? 1 : dir === "N" ? -1 : 0;
  for (let i = 0; i < 4; i++) {
    const step = 22 + i * 22;
    const perp = (i % 2 === 0 ? 1 : -1) * 4;
    const px = Math.round(cx + dx * step + (dy !== 0 ? perp : 0));
    const py = Math.round(cy + dy * step + (dx !== 0 ? perp : 0));
    const pulse = 0.42 + 0.45 * Math.sin(time * 4.5 - i * 0.7);
    ctx.fillStyle = `rgba(255, 226, 128, ${pulse})`;
    // Tiny paw pad + 3 toe beans!
    ctx.fillRect(px - 2, py - 1, 4, 3);
    ctx.fillRect(px - 3, py - 3, 1.5, 1.5);
    ctx.fillRect(px - 0.5, py - 3.5, 1.5, 1.5);
    ctx.fillRect(px + 2, py - 3, 1.5, 1.5);
  }
  ctx.restore();
}

function drawSupplyCrate(ctx, cr, time) {
  const x = Math.round(ROOM_OX + cr.x);
  const y = Math.round(ROOM_OY + cr.y);
  const st = cr.style || { body: "#c49a56", lid: "#e2bc76", tape: "#ffe848" };
  ctx.save();
  ctx.fillStyle = "rgba(0, 0, 0, 0.34)";
  ctx.fillRect(x - 7, y + 4, 14, 4);
  ctx.fillStyle = st.body;
  ctx.fillRect(x - 7, y - 6, 14, 11);
  ctx.fillStyle = st.lid;
  ctx.fillRect(x - 8, y - 8, 16, 4);
  ctx.fillStyle = st.tape;
  ctx.fillRect(x - 2, y - 8, 4, 13);
  // Subtle golden sparkle glint on rich loot crates so players love smashing them!
  if (cr.loot === "rich" && Math.sin(time * 6 + x) > 0.4) {
    ctx.fillStyle = "#fff8c8";
    ctx.fillRect(x + 4, y - 10, 2, 2);
    ctx.fillRect(x + 3, y - 9, 4, 1);
  }
  ctx.restore();
}

function drawLobbyIntercom(ctx, pa, state, time) {
  const x = Math.round(ROOM_OX + pa.x);
  const y = Math.round(ROOM_OY + pa.y);
  const close = state.player && Math.hypot(state.player.x - pa.x, state.player.y - pa.y) < 42;
  ctx.save();
  ctx.fillStyle = "#2c2824";
  ctx.fillRect(x - 8, y - 7, 16, 12);
  ctx.strokeStyle = close ? "#ffe848" : "#9c9484";
  ctx.lineWidth = 1;
  ctx.strokeRect(x - 7.5, y - 6.5, 15, 11);
  // Speaker grille lines
  ctx.fillStyle = "#58524a";
  for (let i = 0; i < 3; i++) ctx.fillRect(x - 5, y - 4 + i * 3, 10, 1.5);
  // Blinking green live LED
  ctx.fillStyle = Math.floor(time * 3) % 2 === 0 ? "#74ff9e" : "#225836";
  ctx.fillRect(x + 4, y - 5, 2, 2);
  if (close) {
    const label = "[E] PA INTERCOM";
    ctx.font = "bold 5.4px monospace";
    ctx.textAlign = "center";
    const tw = ctx.measureText(label).width + 6;
    ctx.fillStyle = "rgba(8, 6, 18, 0.88)";
    ctx.fillRect(Math.round(x - tw / 2), y - 18, Math.round(tw), 8);
    ctx.fillStyle = "#ffe848";
    ctx.fillText(label, x, y - 12);
  }
  ctx.restore();
}

function drawMegBreakroom(ctx, camp, state, time) {
  const x = Math.round(ROOM_OX + camp.x);
  const y = Math.round(ROOM_OY + camp.y);
  const close = state.player && Math.hypot(state.player.x - camp.x, state.player.y - camp.y) < 46;
  ctx.save();
  // Warm cozy camp lantern glow!
  const g = ctx.createRadialGradient(x, y - 2, 3, x, y - 2, 32);
  g.addColorStop(0, `rgba(255, 210, 96, ${0.46 + 0.14 * Math.sin(time * 5)})`);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - 32, y - 34, 64, 64);

  // Folding M.E.G. supply table + buzzing mini-fridge + steaming espresso thermos!
  ctx.fillStyle = "#485648";
  ctx.fillRect(x - 14, y - 6, 28, 12);
  ctx.strokeStyle = "#d6a438";
  ctx.lineWidth = 1;
  ctx.strokeRect(x - 13.5, y - 5.5, 27, 11);
  // Camp lantern
  ctx.fillStyle = "#ffe866";
  ctx.fillRect(x - 9, y - 12, 5, 6);
  // Espresso coffee pot
  ctx.fillStyle = "#c84628";
  ctx.fillRect(x + 2, y - 11, 7, 6);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x + 4, y - 14 - Math.round((time * 6) % 3), 2, 2);

  const label = camp.used ? "M.E.G. CAMP ✓" : close ? "[E] LUCKY ESPRESSO!" : "M.E.G. BREAKROOM";
  ctx.font = "bold 5.4px monospace";
  ctx.textAlign = "center";
  const tw = ctx.measureText(label).width + 6;
  ctx.fillStyle = "rgba(8, 6, 18, 0.88)";
  ctx.fillRect(Math.round(x - tw / 2), y - 24, Math.round(tw), 8);
  ctx.fillStyle = camp.used ? "#88a4b8" : "#ffe848";
  ctx.fillText(label, x, y - 18);
  ctx.restore();
}

function drawSteamValve(ctx, v, state, time) {
  const x = Math.round(ROOM_OX + v.x);
  const y = Math.round(ROOM_OY + v.y);
  const close = state.player && Math.hypot(state.player.x - v.x, state.player.y - v.y) < 44;
  ctx.save();
  // Active pressurized steam blast cloud!
  if (v.blastTimer > 0) {
    const r = 18 + (1 - v.blastTimer / 0.8) * 58;
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, "rgba(255, 255, 255, 0.85)");
    g.addColorStop(0.6, "rgba(210, 240, 255, 0.42)");
    g.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brass pipe collar + spinning red handwheel!
  ctx.fillStyle = "#b87a38";
  ctx.fillRect(x - 6, y - 6, 12, 12);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(v.blastTimer > 0 ? time * 18 : 0);
  ctx.strokeStyle = v.cooldown > 0 ? "#885048" : "#ff4238";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
  ctx.moveTo(-7, 0); ctx.lineTo(7, 0);
  ctx.moveTo(0, -7); ctx.lineTo(0, 7);
  ctx.stroke();
  ctx.restore();

  const label = v.cooldown > 0 ? `VENT ${Math.ceil(v.cooldown)}s` : close ? "[E] BLAST STEAM!" : "STEAM VALVE";
  ctx.font = "bold 5.4px monospace";
  ctx.textAlign = "center";
  const tw = ctx.measureText(label).width + 6;
  ctx.fillStyle = "rgba(8, 6, 18, 0.88)";
  ctx.fillRect(Math.round(x - tw / 2), y - 20, Math.round(tw), 8);
  ctx.fillStyle = v.cooldown > 0 ? "#a89894" : "#ff9268";
  ctx.fillText(label, x, y - 14);
  ctx.restore();
}

function drawTeslaCoil(ctx, c, state, time) {
  const x = Math.round(ROOM_OX + c.x);
  const y = Math.round(ROOM_OY + c.y);
  const close = state.player && Math.hypot(state.player.x - c.x, state.player.y - c.y) < 46;
  ctx.save();
  // Crackling blue electric aura!
  const g = ctx.createRadialGradient(x, y - 4, 2, x, y - 4, c.arcTimer > 0 ? 52 : 22);
  g.addColorStop(0, c.arcTimer > 0 ? "rgba(116, 246, 255, 0.9)" : "rgba(82, 224, 255, 0.42)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - 52, y - 56, 104, 104);

  // Steel base + copper winding tower + glowing top torus sphere!
  ctx.fillStyle = "#2b3e54";
  ctx.fillRect(x - 8, y + 2, 16, 6);
  ctx.fillStyle = "#d88a38";
  ctx.fillRect(x - 4, y - 9, 8, 11);
  ctx.fillStyle = c.cooldown > 0 ? "#4c7288" : "#7cf6ff";
  ctx.beginPath();
  ctx.arc(x, y - 11, 5, 0, Math.PI * 2);
  ctx.fill();

  // Jagged arcs when active!
  if (c.arcTimer > 0) {
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      const a = time * 14 + i * 1.57;
      ctx.beginPath();
      ctx.moveTo(x, y - 11);
      ctx.lineTo(x + Math.cos(a) * 26, y - 11 + Math.sin(a) * 18);
      ctx.lineTo(x + Math.cos(a + 0.3) * 48, y - 11 + Math.sin(a + 0.3) * 34);
      ctx.stroke();
    }
  }

  const label = c.cooldown > 0 ? `CHARGE ${Math.ceil(c.cooldown)}s` : close ? "[E] ARC ZAP!!" : "TESLA COIL";
  ctx.font = "bold 5.4px monospace";
  ctx.textAlign = "center";
  const tw = ctx.measureText(label).width + 6;
  ctx.fillStyle = "rgba(8, 6, 18, 0.88)";
  ctx.fillRect(Math.round(x - tw / 2), y - 26, Math.round(tw), 8);
  ctx.fillStyle = c.cooldown > 0 ? "#88a4b8" : "#7cf6ff";
  ctx.fillText(label, x, y - 20);
  ctx.restore();
}

function drawHauntedCopier(ctx, cp, state, time) {
  const x = Math.round(ROOM_OX + cp.x);
  const y = Math.round(ROOM_OY + cp.y);
  const close = state.player && Math.hypot(state.player.x - cp.x, state.player.y - cp.y) < 46;
  ctx.save();
  // Beige 90s office photocopier cabinet + paper tray!
  ctx.fillStyle = "#c8d0cc";
  ctx.fillRect(x - 12, y - 10, 24, 18);
  ctx.fillStyle = "#8a9894";
  ctx.fillRect(x - 10, y - 1, 20, 7);
  ctx.fillStyle = "#162428";
  ctx.fillRect(x - 10, y - 9, 20, 6);
  // Bright green scanning light bar sweeping when printing!
  const scanX = cp.scanTimer > 0 ? x - 9 + ((1 - cp.scanTimer / 0.75) * 18) : x - 9 + ((time * 8) % 18);
  ctx.fillStyle = cp.scanTimer > 0 ? "#5eff88" : "rgba(94, 255, 136, 0.45)";
  ctx.fillRect(Math.round(scanX), y - 8, 3, 4);
  // Big green COPY button!
  ctx.fillStyle = cp.printsLeft > 0 ? "#3eff78" : "#667470";
  ctx.fillRect(x + 7, y - 12, 4, 3);

  const label = cp.printsLeft <= 0 ? "OUT OF TONER" : close ? `[E] COPY!! (${cp.printsLeft})` : `COPIER (${cp.printsLeft})`;
  ctx.font = "bold 5.4px monospace";
  ctx.textAlign = "center";
  const tw = ctx.measureText(label).width + 6;
  ctx.fillStyle = "rgba(8, 6, 18, 0.88)";
  ctx.fillRect(Math.round(x - tw / 2), y - 23, Math.round(tw), 8);
  ctx.fillStyle = cp.printsLeft <= 0 ? "#88a4b8" : "#74ff9e";
  ctx.fillText(label, x, y - 17);
  ctx.restore();
}

function drawHotelServiceBell(ctx, hb, state, time) {
  const x = Math.round(ROOM_OX + hb.x);
  const y = Math.round(ROOM_OY + hb.y);
  const close = state.player && Math.hypot(state.player.x - hb.x, state.player.y - hb.y) < 46;
  ctx.save();
  // Mahogany concierge desk + gleaming golden brass service bell!
  ctx.fillStyle = "#54221a";
  ctx.fillRect(x - 14, y - 4, 28, 11);
  ctx.strokeStyle = "#e6b858";
  ctx.lineWidth = 1;
  ctx.strokeRect(x - 13.5, y - 3.5, 27, 10);
  // Brass dome bell
  const bob = hb.ringTimer > 0 ? Math.sin(time * 42) * 1.5 : 0;
  ctx.fillStyle = "#ffd95c";
  ctx.beginPath();
  ctx.arc(x + bob, y - 5, 6, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = "#fff8d6";
  ctx.fillRect(Math.round(x - 1 + bob), y - 12, 2, 2);
  // Floating golden jazz notes on ring!
  if (hb.ringTimer > 0) {
    ctx.font = "bold 8px monospace";
    ctx.fillStyle = "#ffe866";
    ctx.fillText("♪", x - 12, y - 14 - (1 - hb.ringTimer) * 10);
    ctx.fillText("♫", x + 10, y - 16 - (1 - hb.ringTimer) * 12);
  }

  const label = hb.dingsLeft <= 0 ? "BELL QUIET" : close ? `[E] DING BELL! (${hb.dingsLeft})` : `CONCIERGE (${hb.dingsLeft})`;
  ctx.font = "bold 5.4px monospace";
  ctx.textAlign = "center";
  const tw = ctx.measureText(label).width + 6;
  ctx.fillStyle = "rgba(8, 6, 18, 0.88)";
  ctx.fillRect(Math.round(x - tw / 2), y - 24, Math.round(tw), 8);
  ctx.fillStyle = hb.dingsLeft <= 0 ? "#a48878" : "#ffe866";
  ctx.fillText(label, x, y - 18);
  ctx.restore();
}

function drawTapeCompassArrow(ctx, dir, time) {
  // Subtle pulsing golden VHS Signal Compass at the doorway pointing toward nearest VHS tape!
  ctx.save();
  const pulse = 0.55 + 0.45 * Math.sin(time * 6.5);
  const bob = Math.sin(time * 6.5) * 2.5;
  let x = ROOM_OX + ROOM_W / 2;
  let y = ROOM_OY + ROOM_H / 2;
  let txt = "VHS ▲";
  if (dir === "N") { y = ROOM_OY + 18 + bob; txt = "▲ VHS"; }
  else if (dir === "S") { y = ROOM_OY + ROOM_H - 12 - bob; txt = "▼ VHS"; }
  else if (dir === "W") { x = ROOM_OX + 26 + bob; txt = "◄ VHS"; }
  else if (dir === "E") { x = ROOM_OX + ROOM_W - 26 - bob; txt = "VHS ►"; }
  ctx.globalAlpha = pulse;
  ctx.font = "bold 6.2px monospace";
  ctx.textAlign = "center";
  const tw = ctx.measureText(txt).width + 6;
  ctx.fillStyle = "rgba(10, 8, 22, 0.84)";
  ctx.fillRect(Math.round(x - tw / 2), Math.round(y - 6), Math.round(tw), 9);
  ctx.fillStyle = "#ffe848";
  ctx.fillText(txt, Math.round(x), Math.round(y + 1));
  ctx.restore();
}

// ===== STORY SAGA SET-PIECES: MILO'S LV04 SIGNAL CAMP, LV06 CRACKED WALKMAN, & FAKE EXIT TV! =====
function drawMiloSignalCamp(ctx, camp, state, time) {
  ctx.save();
  const x = ROOM_OX + camp.x;
  const y = ROOM_OY + camp.y;
  const close = state.player && Math.hypot(state.player.x - camp.x, state.player.y - camp.y) < 52;
  const pulse = 0.72 + 0.28 * Math.sin(time * 4.2);

  // Warm amber radio-camp lantern glow
  const g = ctx.createRadialGradient(x, y - 4, 3, x, y - 4, 42);
  g.addColorStop(0, `rgba(255, 214, 96, ${0.42 * pulse})`);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - 42, y - 46, 84, 84);

  // Folding metal radio table + cassette deck
  ctx.fillStyle = "#2b303c";
  ctx.fillRect(x - 20, y + 2, 24, 10);
  ctx.strokeStyle = "#8aa0b8";
  ctx.lineWidth = 1;
  ctx.strokeRect(x - 19.5, y + 2.5, 23, 9);
  ctx.fillStyle = "#141824";
  ctx.fillRect(x - 17, y - 4, 16, 7);
  ctx.fillStyle = Math.sin(time * 8) > 0 ? "#62f4ff" : "#ffe248";
  ctx.fillRect(x - 14, y - 2, 4, 2);
  ctx.fillStyle = "#ff4e78";
  ctx.fillRect(x - 6, y - 2, 2, 2);

  // Animated Pixel Milo waving beside his radio desk!
  const bob = Math.sin(time * 5.2) * 1.1;
  const mx = x + 10;
  const my = y + bob;
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath(); ctx.ellipse(mx, y + 12, 8, 3, 0, 0, Math.PI * 2); ctx.fill();
  // Jeans & green flannel
  ctx.fillStyle = "#2b4270";
  ctx.fillRect(mx - 4, my + 4, 3.5, 7);
  ctx.fillRect(mx + 0.5, my + 4, 3.5, 7);
  ctx.fillStyle = "#2e6b48";
  ctx.fillRect(mx - 6, my - 5, 12, 10);
  // Yellow Walkman headphones around neck!
  ctx.fillStyle = "#f2c629";
  ctx.fillRect(mx - 4, my - 5, 2.5, 2.5);
  ctx.fillRect(mx + 1.5, my - 5, 2.5, 2.5);
  // Waving hand!
  const waveY = Math.sin(time * 11) * 2;
  ctx.fillStyle = "#f4cfb4";
  ctx.fillRect(mx + 6, my - 7 + waveY, 3, 4);
  // Head & messy brown hair
  ctx.fillRect(mx - 4.5, my - 13, 9, 8);
  ctx.fillStyle = "#4d2f1a";
  ctx.fillRect(mx - 5.5, my - 15.5, 11, 4);
  ctx.fillStyle = "#181d26";
  ctx.fillRect(mx - 2.5, my - 10, 1.5, 1.8);
  ctx.fillRect(mx + 1, my - 10, 1.5, 1.8);

  const label = camp.talked ? "[E] TALK TO MILO" : close ? "[E] MILO'S LIVE CAMP!" : "★ MILO (SIGNAL CAMP)";
  ctx.font = "bold 5.5px monospace";
  ctx.textAlign = "center";
  const tw = ctx.measureText(label).width + 6;
  ctx.fillStyle = "rgba(8, 6, 18, 0.90)";
  ctx.fillRect(Math.round(x - tw / 2), y - 28, Math.round(tw), 8.5);
  ctx.fillStyle = "#ffe262";
  ctx.fillText(label, x, y - 21.5);
  ctx.restore();
}

function drawMiloWalkmanProp(ctx, wm, state, time) {
  ctx.save();
  const x = ROOM_OX + wm.x;
  const y = ROOM_OY + wm.y;
  const close = state.player && Math.hypot(state.player.x - wm.x, state.player.y - wm.y) < 42;
  const pulse = 0.55 + 0.45 * Math.sin(time * 6);

  // Soft golden spotlight ring so it gleams in pitch-black Floor 06!
  const g = ctx.createRadialGradient(x, y, 2, x, y, 28);
  g.addColorStop(0, `rgba(255, 212, 82, ${0.55 * pulse})`);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - 28, y - 28, 56, 56);

  ctx.fillStyle = "#f2c629";
  ctx.fillRect(x - 6, y - 4, 12, 9);
  ctx.strokeStyle = "#241c12";
  ctx.lineWidth = 1;
  ctx.strokeRect(x - 6, y - 4, 12, 9);
  ctx.fillStyle = Math.sin(time * 9) > 0 ? "#ff3858" : "#5a1220";
  ctx.fillRect(x - 3, y - 2, 2.5, 2.5);
  ctx.fillStyle = "#62f4ff";
  ctx.fillRect(x + 1, y - 1, 3, 4);

  const label = wm.played ? "[E] REPLAY WALKMAN" : close ? "[E] PLAY MILO'S WALKMAN" : "♪ MILO'S WALKMAN";
  ctx.font = "bold 5.4px monospace";
  ctx.textAlign = "center";
  const tw = ctx.measureText(label).width + 6;
  ctx.fillStyle = "rgba(8, 6, 18, 0.90)";
  ctx.fillRect(Math.round(x - tw / 2), y - 16, Math.round(tw), 8);
  ctx.fillStyle = "#ffe262";
  ctx.fillText(label, x, y - 10);
  ctx.restore();
}

function drawFakeExitTv(ctx, tv, state, time) {
  ctx.save();
  const x = ROOM_OX + tv.x;
  const y = ROOM_OY + tv.y;
  const close = state.player && Math.hypot(state.player.x - tv.x, state.player.y - tv.y) < 48;

  if (tv.smashed) {
    // Smashed smoking decoy husk!
    ctx.fillStyle = "#22141c";
    ctx.fillRect(x - 14, y - 8, 28, 16);
    ctx.strokeStyle = "#6e3848";
    ctx.strokeRect(x - 14, y - 8, 28, 16);
    ctx.fillStyle = "rgba(255, 80, 110, 0.55)";
    ctx.font = "bold 5.2px monospace";
    ctx.textAlign = "center";
    ctx.fillText("DECOY SMASHED", x, y - 12);
    ctx.restore();
    return;
  }

  // Looks almost like the real Exit CRT TV—except with an eerie pulsing crimson-magenta tint!
  const jx = Math.sin(time * 28) > 0.86 ? (Math.sin(time * 90) * 1.4) : 0;
  const g = ctx.createRadialGradient(x, y - 2, 4, x, y - 2, 34);
  g.addColorStop(0, "rgba(255, 52, 98, 0.34)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - 34, y - 36, 68, 68);

  // TV Cabinet + VCR
  ctx.fillStyle = "#2a1c2e";
  ctx.fillRect(x - 15 + jx, y - 14, 30, 22);
  ctx.strokeStyle = "#ff4c74";
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x - 15 + jx, y - 14, 30, 22);
  // Screen static (subtle red/cyan eye flicker!)
  ctx.fillStyle = "#120612";
  ctx.fillRect(x - 12 + jx, y - 11, 24, 15);
  ctx.fillStyle = Math.sin(time * 12) > 0.2 ? "#ff3e68" : "#5ceeff";
  ctx.fillRect(x - 7 + jx, y - 6, 4, 3);
  ctx.fillRect(x + 3 + jx, y - 6, 4, 3);
  ctx.fillStyle = "#ff688c";
  ctx.fillRect(x - 6 + jx, y - 1, 12, 2);

  const label = tv.triggered
    ? "[SPACE] SMASH DECOY TV!"
    : close
    ? "[E] EXIT CRT TV?"
    : "EXIT CRT TV?";
  ctx.font = "bold 5.4px monospace";
  ctx.textAlign = "center";
  const tw = ctx.measureText(label).width + 6;
  ctx.fillStyle = "rgba(20, 4, 14, 0.90)";
  ctx.fillRect(Math.round(x - tw / 2), y - 25, Math.round(tw), 8);
  ctx.fillStyle = tv.triggered ? "#ff4c6a" : "#ff88a8";
  ctx.fillText(label, x, y - 19);
  ctx.restore();
}
