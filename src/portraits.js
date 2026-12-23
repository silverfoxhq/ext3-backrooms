// Deltarune-Style Pixel Character Portraits for #crt-dialog!
// Auto-detects the speaking character (or uses explicit speaker ID) and draws
// a crisp 40x40 retro CRT portrait beside the dialog text.

export function detectSpeaker(text) {
  const s = String(text || "");
  if (!s) return null;
  if (/GARY FROM FACILITIES|Facilities asked|unopened Async Trauma/i.test(s)) return "gary";
  if (/Neighbor:|GREEN LANTERN/i.test(s)) return "fatGuy";
  if (/Hoodie Kid|HEART OF THE CARDS|Duel Disk/i.test(s)) return "fireBoy";
  if (/pet bear|BRAAAP|pffft-eee|PFFFRRRBT/i.test(s)) return "bear";
  if (/White-Streak|bowl of cereal|PhD in life|rooftop solo/i.test(s)) return "streakGuy";
  if (/Blond Guy|Bubba|wets his pants/i.test(s)) return "blondGuy";
  if (/golden retriever|tail is wagging/i.test(s)) return "goldenDog";
  if (/miniature poodle|little runt|PUP ZOOM|ZOOMIES|good dog|pup returned|Bark Megaphone/i.test(s)) return "poodle";
  if (/☎|PAYPHONE|MARCO'S PIZZA|WRONG NUMBER|TELEMARKETER|VCR REPAIR/i.test(s)) return "payphone";
  if (/ANIME DEN|EVA-01|waifu|Fanta|LCL|katana|Hazmat-senpai|Evangelion/i.test(s)) return "eva01";
  if (/THE MIMIC|WARPED TAPE|CRACKLE|STATIC\]/i.test(s)) return "mimic";
  if (/PARTYGOER/i.test(s)) return "partyhost";
  if (/VOID STALKER/i.test(s)) return "voidwarden";
  if (/BACTERIA|BIG BAD/i.test(s)) return "bacteria";
  if (/CRT-777|JACKPOT|SLOTS/i.test(s)) return "slots";
  if (/ALMOND-MATIC/i.test(s)) return "vending";
  if (/BRIGHT OAKS|Bibles|goats/i.test(s)) return "brightoaks";
  return "hazmat";
}

export function drawDialogPortrait(canvas, speaker, time = 0) {
  if (!canvas || !speaker) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  // Retro dark CRT frame backdrop
  ctx.fillStyle = "#0e0c1d";
  ctx.fillRect(0, 0, W, H);
  // Subtle scanlines on portrait
  ctx.fillStyle = "rgba(255,255,255,0.04)";
  for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);

  const bob = Math.sin(time * 7) * 0.9;
  const talkOpen = Math.sin(time * 16) > 0.1;

  ctx.save();
  ctx.translate(W / 2, H / 2 + 2 + bob);

  if (speaker === "gary") {
    // Gary from Facilities: crooked yellow hard hat + coffee thermos grin!
    ctx.fillStyle = "#3a4c6e";
    ctx.fillRect(-13, 6, 26, 12);
    ctx.fillStyle = "#f4cfb4";
    ctx.fillRect(-9, -9, 18, 16);
    // Crooked yellow hard hat!
    ctx.save();
    ctx.rotate(-0.14);
    ctx.fillStyle = "#ffe238";
    ctx.fillRect(-11, -15, 22, 7);
    ctx.fillRect(-13, -9, 26, 2.5);
    ctx.restore();
    ctx.fillStyle = "#181d26";
    ctx.fillRect(-5.5, -3.5, 2.8, 2.5);
    ctx.fillRect(2.7, -3.5, 2.8, 2.5);
    ctx.fillStyle = "#6e4226"; // bushy mustache
    ctx.fillRect(-6, 1, 12, 2.5);
  } else if (speaker === "fatGuy") {
    // Big wide Black guy portrait
    ctx.fillStyle = "#c83842";
    ctx.fillRect(-14, 6, 28, 12);
    ctx.fillStyle = "#4d2b18";
    ctx.fillRect(-10, -11, 20, 18);
    ctx.fillStyle = "#161214";
    ctx.fillRect(-10, -13, 20, 4);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-6.5, -5, 4, 3);
    ctx.fillRect(2.5, -5, 4, 3);
    ctx.fillStyle = "#121014";
    ctx.fillRect(-5, -4.5, 2, 2);
    ctx.fillRect(4, -4.5, 2, 2);
    ctx.fillStyle = "#f2d8c8";
    ctx.fillRect(-4, 1.5, 8, talkOpen ? 3 : 1.8);
  } else if (speaker === "fireBoy") {
    // Hoodie Kid with medium brown hair
    ctx.fillStyle = "#3c6cb8";
    ctx.fillRect(-12, 6, 24, 12);
    ctx.fillStyle = "#eef4ff";
    ctx.fillRect(-3.5, 8, 1.8, 6);
    ctx.fillRect(1.8, 8, 1.8, 6);
    ctx.fillStyle = "#6c4424";
    ctx.fillRect(-11, -13, 22, 18);
    ctx.fillStyle = "#f4cfb4";
    ctx.fillRect(-8, -8, 16, 14);
    ctx.fillStyle = "#141820";
    ctx.fillRect(-5, -4, 2.5, 2.5);
    ctx.fillRect(2.5, -4, 2.5, 2.5);
    ctx.fillStyle = "#6e3830";
    ctx.fillRect(-3, 2, 6, talkOpen ? 2.5 : 1.5);
  } else if (speaker === "bear") {
    // Chunky brown farting pet bear!
    ctx.fillStyle = "#5a341c";
    ctx.beginPath(); ctx.arc(-9, -11, 4.5, 0, Math.PI * 2); ctx.arc(9, -11, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#6e4226";
    ctx.fillRect(-13, 6, 26, 12);
    ctx.fillStyle = "#e03848";
    ctx.fillRect(-11, 5, 22, 3);
    ctx.fillStyle = "#7a4a2a";
    ctx.fillRect(-11, -11, 22, 17);
    ctx.fillStyle = "#cfa476";
    ctx.fillRect(-6, -2, 12, 7.5);
    ctx.fillStyle = "#181210";
    ctx.fillRect(-2.5, -1.5, 5, 3);
    ctx.fillRect(-7, -6.5, 2.5, 2.5);
    ctx.fillRect(4.5, -6.5, 2.5, 2.5);
    // Little green stink swirl beside bear!
    ctx.fillStyle = "#8cff58";
    ctx.beginPath(); ctx.arc(13, 4, 3, 0, Math.PI * 2); ctx.fill();
  } else if (speaker === "streakGuy") {
    // White-streak black hair + bright blue eyes!
    ctx.fillStyle = "#242838";
    ctx.fillRect(-12, 7, 24, 11);
    ctx.fillStyle = "#f4cfb4";
    ctx.fillRect(-9, -10, 18, 17);
    ctx.fillStyle = "#14141c";
    ctx.fillRect(-10, -14, 20, 7);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-3.5, -14, 5.5, 7); // iconic white streak!
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-6.5, -4, 4.5, 3.2);
    ctx.fillRect(2, -4, 4.5, 3.2);
    ctx.fillStyle = "#22a8ff";
    ctx.fillRect(-5.2, -3.5, 2.6, 2.4);
    ctx.fillRect(3.2, -3.5, 2.6, 2.4);
    ctx.fillStyle = "#5c3228";
    ctx.fillRect(-3, 2.5, 6, talkOpen ? 2.5 : 1.5);
  } else if (speaker === "blondGuy") {
    // Bubba: bright blond hair + green polo!
    ctx.fillStyle = "#3a8c58";
    ctx.fillRect(-12, 7, 24, 11);
    ctx.fillStyle = "#f4cfb4";
    ctx.fillRect(-9, -10, 18, 17);
    ctx.fillStyle = "#f5d448";
    ctx.fillRect(-10, -14, 20, 7);
    ctx.fillStyle = "#ffe87a";
    ctx.fillRect(-6, -13, 10, 3);
    ctx.fillStyle = "#182028";
    ctx.fillRect(-5.5, -4, 2.8, 2.8);
    ctx.fillRect(2.7, -4, 2.8, 2.8);
    ctx.fillStyle = "#7a2c30";
    ctx.fillRect(-3, 2, 6, talkOpen ? 3 : 1.6);
  } else if (speaker === "goldenDog") {
    ctx.fillStyle = "#cc8420";
    ctx.fillRect(-12, -6, 5, 11);
    ctx.fillRect(7, -6, 5, 11);
    ctx.fillStyle = "#f4c252";
    ctx.fillRect(-9, -10, 18, 17);
    ctx.fillStyle = "#181414";
    ctx.fillRect(-5.5, -4, 2.6, 2.6);
    ctx.fillRect(2.9, -4, 2.6, 2.6);
    ctx.fillRect(-2.5, 0.5, 5, 3);
    ctx.fillStyle = "#ff789c";
    ctx.fillRect(-2, 4, 4, talkOpen ? 4.5 : 3);
  } else if (speaker === "poodle") {
    // Black-and-white miniature poodle companion!
    ctx.fillStyle = "#1c1c24";
    ctx.beginPath(); ctx.arc(-10, -2, 5.5, 0, Math.PI * 2); ctx.arc(10, -2, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f4f6ff";
    ctx.beginPath(); ctx.arc(0, -10, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-8, -8, 16, 15);
    ctx.fillStyle = "#181822";
    ctx.fillRect(-5, -4, 2.5, 2.5);
    ctx.fillRect(2.5, -4, 2.5, 2.5);
    ctx.fillRect(-2, 0.5, 4, 2.5);
    ctx.fillStyle = "#ff6898";
    ctx.fillRect(-1.5, 4, 3, talkOpen ? 3.5 : 2);
  } else if (speaker === "eva01") {
    // Purple-and-lime Evangelion Unit-01 portrait!
    ctx.fillStyle = "#6c2cd8";
    ctx.fillRect(-10, -10, 20, 22);
    ctx.beginPath(); ctx.moveTo(-3, -10); ctx.lineTo(0, -19); ctx.lineTo(3, -10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#48ff68";
    ctx.fillRect(-1.5, -14, 3, 5);
    ctx.fillRect(-7, 5, 14, 3);
    ctx.fillStyle = "#fff468";
    ctx.fillRect(-7, -3, 5, 3);
    ctx.fillRect(2, -3, 5, 3);
  } else if (speaker === "payphone") {
    ctx.fillStyle = "#2b425c";
    ctx.fillRect(-10, -12, 20, 24);
    ctx.fillStyle = "#d8e4f0";
    ctx.fillRect(-7, -9, 14, 12);
    ctx.fillStyle = "#ffe866";
    ctx.beginPath(); ctx.arc(0, -3, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#14161e";
    ctx.fillRect(-13, -10, 4, 16);
  } else if (speaker === "bacteria" || speaker === "mimic" || speaker === "partyhost" || speaker === "voidwarden") {
    const col = speaker === "partyhost" ? "#ffe048" : speaker === "mimic" ? "#ffaa22" : speaker === "voidwarden" ? "#38f6ff" : "#ff3624";
    ctx.fillStyle = "#08060c";
    ctx.fillRect(-12, -13, 24, 26);
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.strokeRect(-11, -12, 22, 24);
    ctx.fillStyle = col;
    if (speaker === "partyhost") {
      ctx.font = "bold 14px monospace";
      ctx.textAlign = "center";
      ctx.fillText("=)", 0, 5);
    } else {
      ctx.fillRect(-6, -4, 4, 4);
      ctx.fillRect(2, -4, 4, 4);
      ctx.fillRect(-5, 4, 10, talkOpen ? 4 : 2);
    }
  } else if (speaker === "slots" || speaker === "vending") {
    ctx.fillStyle = speaker === "slots" ? "#3a163e" : "#18283e";
    ctx.fillRect(-11, -13, 22, 26);
    ctx.strokeStyle = speaker === "slots" ? "#ff88dc" : "#5ceeff";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-11, -13, 22, 26);
    ctx.fillStyle = "#ffe848";
    ctx.font = "bold 10px monospace";
    ctx.textAlign = "center";
    ctx.fillText(speaker === "slots" ? "777" : "A-M", 0, 3);
  } else if (speaker === "brightoaks") {
    ctx.fillStyle = "#0e7a3b";
    ctx.fillRect(-15, -9, 30, 14);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(-14, -8, 28, 12);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 7px monospace";
    ctx.textAlign = "center";
    ctx.fillText("BO", 0, 1);
  } else {
    // Yellow Hazmat Suit Wanderer (default!)
    ctx.fillStyle = "#f2c629";
    ctx.fillRect(-11, -12, 22, 24);
    ctx.fillStyle = "#d49818";
    ctx.fillRect(-11, 5, 22, 7);
    ctx.fillStyle = "#161a24";
    ctx.fillRect(-8, -7, 16, 10);
    // Glowing cyan visor eyes!
    ctx.fillStyle = "#68f4ff";
    ctx.fillRect(-5, -3.5, 3, 3.2);
    ctx.fillRect(2, -3.5, 3, 3.2);
  }

  ctx.restore();
}
