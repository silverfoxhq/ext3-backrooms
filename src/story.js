// EXT3 // BACKROOMS 99 — COMPLETE NARRATIVE ENGINE ("THE BROADCASTER SAGA")
// Overarching Villain: THE BROADCASTER (CH-00), a charismatic 1994 TV-host signal entity
// stealing memories onto VHS reels.
// Hero's Journey:
//   Act I  (LV00-03): Trace Milo into Channel EXT3 -> Rescue Ruffles on Floor 03
//   Act II (LV04-06): Reunite with Milo on Floor 04 -> Broadcaster ambushes LV05 Terror Hotel,
//                     snatches Milo into Static Vault, blows power grid -> Crash into LV06 Lights Out
//   Act III(LV07-15): Floodgate breach into LV07 -> Gary jams repeater on LV10 -> Push deeper
//   Act IV (LV16-20): Storm the Master Deck on LV20, rescue Milo, shatter the 99-channel lock
//   Epilogue (LV99):  Eject the True Broadcast Core & wake up back on Bright Oaks Blvd.

export const SPEAKER_META = {
  broadcaster: {
    name: "THE BROADCASTER // CH-00",
    badge: "● ON AIR",
    theme: "broadcaster",
    accent: "#ff3e68",
  },
  milo: {
    name: "MILO // SIGNAL TECH #04",
    badge: "● LIVE",
    theme: "milo",
    accent: "#ffd862",
  },
  poodle: {
    name: "RUFFLES ♥",
    badge: "♥ GOOD BOY",
    theme: "poodle",
    accent: "#ff88c2",
  },
  gary: {
    name: "GARY // FACILITIES",
    badge: "● BREAK",
    theme: "gary",
    accent: "#ffe048",
  },
  tape: {
    name: "VHS MEMORY REEL",
    badge: "▶ PLAY",
    theme: "tape",
    accent: "#62f4ff",
  },
  hazmat: {
    name: "EXT3 // FIELD LOG",
    badge: "● REC",
    theme: "hazmat",
    accent: "#7cf6ff",
  },
  eva01: {
    name: "ANIME DEN // EVA-01",
    badge: "● SYNC",
    theme: "eva01",
    accent: "#b874ff",
  },
  payphone: {
    name: "1994 ROTARY PAYPHONE",
    badge: "☎ LINE",
    theme: "tape",
    accent: "#ffe674",
  },
  fatGuy: { name: "BRIGHT OAKS NEIGHBOR", badge: "● CUL-DE-SAC", theme: "milo", accent: "#ff9e68" },
  fireBoy: { name: "HOODIE KID", badge: "● DUEL", theme: "tape", accent: "#6cb8ff" },
  bear: { name: "PET BEAR", badge: "● TOOT", theme: "gary", accent: "#92ff68" },
  streakGuy: { name: "WHITE-STREAK GUY", badge: "● CHILL", theme: "tape", accent: "#78d2ff" },
  blondGuy: { name: "BUBBA", badge: "● ALERT", theme: "gary", accent: "#ffe868" },
  goldenDog: { name: "GOLDEN RETRIEVER", badge: "♥ WOOF", theme: "poodle", accent: "#ffd468" },
  brightoaks: { name: "BRIGHT OAKS BLVD", badge: "● 1994", theme: "milo", accent: "#74ff9e" },
  bacteria: { name: "THE BACTERIA", badge: "⚠ STATIC", theme: "broadcaster", accent: "#ff3e28" },
  mimic: { name: "THE MIMIC", badge: "⚠ WARP", theme: "broadcaster", accent: "#ffaa28" },
  partyhost: { name: "PARTYGOER =)", badge: "⚠ FUN", theme: "broadcaster", accent: "#ffe048" },
  voidwarden: { name: "SIGNAL LOCKDOWN", badge: "⚠ JAM", theme: "broadcaster", accent: "#5ceeff" },
  slots: { name: "CRT-777 SLOTS", badge: "★ JACKPOT", theme: "milo", accent: "#ff88dc" },
  vending: { name: "ALMOND-MATIC 9000", badge: "● VEND", theme: "tape", accent: "#5ceeff" },
};

// Named Stolen Memory VHS Tapes per floor — short, vivid, mysterious!
export const FLOOR_TAPE_LORE = {
  0: [
    { title: "BRIGHT OAKS (NOV '94)", snippet: "Bikes spinning on an empty cul-de-sac. Then the garage TV turns {cyan}electric blue{/} and swallows the lens." },
    { title: "MILO'S WALKMAN MIX", snippet: "Sharpie on the spine: {gold}\"IF YOU CAME AFTER ME—DON'T TRUST THE SMILE ON THE SCREEN.\"{/}" },
    { title: "LOBBY SIGNAL KEY", snippet: "Warm plastic humming in your palm. {gold}Three reels{/} in the Exit TV will crack this floor wide open." },
  ],
  1: [
    { title: "GARY'S SAFETY TAPE ('89)", snippet: "Gary: {gold}\"Rule four: if the concrete starts humming in C-minor, drop your clipboard and run.\"{/}" },
    { title: "MISSING: RUFFLES", snippet: "Shaky home video—a tiny curly chocolate-and-white poodle chasing a rolling tape straight into a yellow doorway..." },
    { title: "STEAM VENT MEMO", snippet: "Milo's whisper: {cyan}\"Found a hatch to Floor 02. I can hear Ruffles's collar bell down in the pipes!\"{/}" },
  ],
  2: [
    { title: "BOILER OUTTAKE #09", snippet: "Through hissing steam, a silky voice chuckles: {red}\"Folks at home love a good climbing montage.\"{/}" },
    { title: "GARY'S RECEIPT", snippet: "Stamped {gold}FACILITIES{/}. Scribbled in pen: \"Left my Spring Boots down here. Too hot for slacks.\"" },
    { title: "COLLAR BELL STATIC", snippet: "Tiny frantic barks crackle through the snow! {pink}Ruffles is right below you on Floor 03!{/}" },
  ],
  3: [
    { title: "RUFFLES AT THE PARK ('93)", snippet: "Sun, green grass, one tiny blur tackling a tennis ball. {red}The Broadcaster stole even this.{/}" },
    { title: "MILO'S NOTE // BAY 3", snippet: "Milo: {gold}\"Dropped my peanut-butter treats trying to lure him back. Meet me on Floor 04!\"{/}" },
    { title: "BREAKER OVERRIDE", snippet: "Blue sparks snap across the casing. Feed it to the Exit TV and get out of here." },
  ],
  4: [
    { title: "14TH FLOOR RAIN", snippet: "Endless twilight glass in pouring rain. Somewhere down the hall, Milo's tapping Morse on a pipe." },
    { title: "LATE-NIGHT PROMO", snippet: "A static host winks on screen: {red}\"Up next—a free stay at the TERROR HOTEL! No checkout required.\"{/}" },
    { title: "MASTER DECK SKETCH", snippet: "Ballpoint on the sleeve: {cyan}\"FLOOR 20 = MASTER DECK. Break it and EVERY tape ejects at once.\"{/}" },
  ],
  5: [
    { title: "BALLROOM 1929?", snippet: "Crackling jazz playing backward. CH-00 stitched this hotel out of ten haunted midnight movies." },
    { title: "GUESTBOOK: ROOM 04", snippet: "Milo's name is inked on page one—{red}written before either of you got here.{/}" },
    { title: "VELVET OVERRIDE", snippet: "The cassette burns hot in your glove. {shake}{red}Something is watching from inside the Exit TV...{/}{/}" },
  ],
  6: [
    { title: "DEAD AIR", snippet: "Heavy breathing. A Walkman spinning in pitch dark. {pink}Ruffles presses tight against your boot.{/}" },
    { title: "CH-00 OUTTAKE #44", snippet: "{red}\"Relax, kid! Milo's safe and sound... wound nice and tight on Master Reel #20.\"{/}" },
    { title: "FLOODGATE KEY", snippet: "Ocean pressure groans behind the black wall. Three reels will blow the dam clean open." },
  ],
  7: [
    { title: "NAVARRE BEACH '94", snippet: "White sand, emerald tide, concrete bridge. {cyan}It spliced your best summer right into the flood.{/}" },
    { title: "BOTTLE SIGNAL", snippet: "Milo through static: {gold}\"I hear Ruffles barking through the scanlines! Don't stop—Floor 20!\"{/}" },
    { title: "TIDE BREAKER", snippet: "Salt crystals glint on the tape reels. Plug it in and drain the channel." },
  ],
};

export function getTapeLore(floorNum, tapeIndex) {
  const bank = FLOOR_TAPE_LORE[floorNum];
  if (bank && bank[tapeIndex % bank.length]) {
    return bank[tapeIndex % bank.length];
  }
  const generic = [
    {
      title: `STOLEN REEL // LV${String(floorNum).padStart(2, "0")}-${tapeIndex + 1}`,
      snippet: `A warm 1994 memory trapped in magnetic snow. Feed all {gold}3 Reels{/} into the Exit CRT to break The Broadcaster's lock!`,
    },
    {
      title: `MILO'S SIGNAL ECHO #${floorNum * 3 + tapeIndex + 1}`,
      snippet: `Milo's voice flickers between frames: {cyan}"You're getting closer to the Master Deck. Don't let CH-00 rewrite you!"{/}`,
    },
    {
      title: `CH-00 CARRIER KEY // ${floorNum}`,
      snippet: `The Broadcaster's own frequency code—stolen right out from under its nose. {gold}Plug it into the Exit TV!{/}`,
    },
  ];
  return generic[tapeIndex % generic.length];
}

// ===== MULTI-BEAT STORY SCENES & INTERACTIVE CHOICES =====

// Fired on LV01 after grabbing your first VHS Tape — The Broadcaster hijacks your feed!
export function getBroadcasterIntroScene() {
  return [
    {
      speaker: "broadcaster",
      mood: "sinister",
      tear: 0.72,
      shake: 3.0,
      text: "{wave}KSSSHH—{/} Oh, {gold}hello{/} bright yellow raincoat! We're live on {cyan}Channel EXT3{/}!",
    },
    {
      speaker: "broadcaster",
      mood: "normal",
      text: "Your friend {gold}Milo{/} was a great guest. Cried a little. Left his best memories all over my shelves.",
    },
    {
      speaker: "broadcaster",
      mood: "sinister",
      text: "Grab {gold}3 tapes{/} for the Exit TV if you want him back. Smile, kid—the red light's on.",
      choices: [
        {
          id: "defy_intro",
          label: "1. \"Give him back. I'm pulling your plug.\"",
          tag: "+DEFIANCE • +5★",
          effect: "defy_intro",
        },
        {
          id: "probe_intro",
          label: "2. \"What did you do to Milo?\"",
          tag: "+SYNC • FULL LIGHT",
          effect: "probe_intro",
        },
        {
          id: "silent_intro",
          label: "3. (Say nothing. Crank the flashlight.)",
          tag: "+3¢ • +SPEED",
          effect: "silent_intro",
        },
      ],
    },
  ];
}

// Fired when you rescue Ruffles on Floor 03!
export function getBiscuitRescueScene() {
  return [
    {
      speaker: "poodle",
      mood: "happy",
      text: "A shivering puff of curly chocolate-and-white fur slams into your shin! His brass tag says {pink}'RUFFLES — CALL MILO'{/}.",
    },
    {
      speaker: "poodle",
      mood: "happy",
      text: "{wave}*YIP! YIP!*{/} Tail going 90 mph—he smells those peanut-butter treats! Tap {gold}[T]{/} anytime for {cyan}Poodle Light + Zoomies{/}.",
    },
    {
      speaker: "broadcaster",
      mood: "sinister",
      tear: 0.65,
      text: "Aww, a dog! Ratings gold. Don't get cozy, kid—Milo's waiting up on {cyan}Floor 04{/}.",
      choices: [
        {
          id: "promise_biscuit",
          label: "1. Pet Ruffles: \"C'mon buddy. Let's get Milo.\"",
          tag: "+DEFIANCE • +2 TREATS",
          effect: "promise_biscuit",
        },
        {
          id: "track_scent",
          label: "2. Let Ruffles sniff out hidden loot.",
          tag: "+SYNC • +4¢ +8★",
          effect: "track_scent",
        },
      ],
    },
  ];
}

// Fired when you find MILO ALIVE at his Signal Camp on Floor 04!
export function getMiloReunionScene(hasBiscuit, defiance = 0) {
  return [
    {
      speaker: "milo",
      mood: "shocked",
      text: "{shake}WHOA—WAIT! DON'T PULSE—IT'S ME! MILO!{/}\nYou actually jumped through the TV after me?!",
    },
    {
      speaker: "milo",
      mood: "happy",
      text: hasBiscuit
        ? "{pink}RUFFLES!!{/} Oh man, you found him!! Look at that little idiot—I thought I lost him for good!"
        : "Wait—did you see Ruffles down on Floor 03?! Little curly chocolate-and-white poodle, zero survival instincts...",
    },
    {
      speaker: "milo",
      mood: "normal",
      text: "Listen—every floor here is a stolen 1994 tape. {red}CH-00{/} doesn't want us dead. It wants us trapped in reruns forever.",
    },
    {
      speaker: "milo",
      mood: "normal",
      text: defiance > 0
        ? "Heard you mouth off to {red}The Broadcaster{/} on the intercom. Nice. Smash the {gold}Master Deck on Floor 20{/} and we all go home—starting at the {cyan}Floor 05 Hotel{/}!"
        : "Smash the {gold}Master Deck on Floor 20{/} and every tape ejects—us, Ruffles, even Gary. Meet me at the {cyan}Floor 05 Exit TV{/}!",
      choices: [
        {
          id: "milo_truth",
          label: "1. \"Why did it pick Bright Oaks Blvd?\"",
          tag: "LORE + FULL HEAL",
          effect: "milo_truth",
        },
        {
          id: "milo_gear",
          label: "2. \"Got anything for the Terror Hotel?\"",
          tag: "+6¢ • +12★ • +2 TREATS",
          effect: "milo_gear",
        },
        {
          id: "milo_promise",
          label: "3. \"Stick close. Nobody gets left behind.\"",
          tag: "+DEFIANCE • +1 MAX HEART",
          effect: "milo_promise",
        },
      ],
    },
  ];
}

// Fired on Floor 05 right before the Terror Hotel Climax Ambush!
export function getHotelAmbushIntroScene() {
  return [
    {
      speaker: "milo",
      mood: "normal",
      text: "Third tape's in! Jamming my Walkman into the VCR—hold 'em off for {gold}14 seconds{/} and we're out of this hotel!",
    },
    {
      speaker: "broadcaster",
      mood: "sinister",
      tear: 0.9,
      shake: 5.0,
      text: "{shake}{red}AWW, LOOK AT THE TWO OF YOU!{/}{/}\nChecking out early? Not on my watch. {red}ROLL CAMERAS!!{/}",
    },
  ];
}

// Fired on Floor 06 Start Room when you inspect Milo's Cracked Walkman after the LV05 Tragedy!
export function getMiloWalkmanScene() {
  return [
    {
      speaker: "tape",
      mood: "normal",
      text: "Milo's cracked yellow Walkman lies in the dark. One tiny red {red}PLAY{/} light blinks back at you.",
    },
    {
      speaker: "milo",
      mood: "sad",
      tear: 0.55,
      text: "{wave}*KSSHH—* \"Hey... if this recorded, I'm still awake. It couldn't erase me—just locked me on {gold}Reel #20{/}.\"{/}",
    },
    {
      speaker: "milo",
      mood: "normal",
      text: "\"Keep {pink}Ruffles{/} safe. Don't quit in the dark. Get to {gold}Floor 20{/} and pull the plug.\"",
    },
    {
      speaker: "poodle",
      mood: "happy",
      text: "{pink}Ruffles{/} lets out a fierce little bark into the pitch black! Clipping Milo's Walkman on gives {cyan}+35% Crank Speed & Full Sanity!{/}",
    },
  ];
}

// Fired when the player falls for a FAKE EXIT TV ("Broadcaster Hijack Twist"!)
export function getFakeTvTrapScene() {
  return [
    {
      speaker: "broadcaster",
      mood: "sinister",
      tear: 0.95,
      shake: 5.5,
      text: "{shake}{red}WRONG CHANNEL, KID!!{/}{/}\nYou really thought I'd hand you the real Exit TV gift-wrapped?",
    },
    {
      speaker: "broadcaster",
      mood: "sinister",
      text: "Time for a {red}COMMERCIAL BREAK{/}! Pick your prize:",
      choices: [
        {
          id: "fake_tv_smash",
          label: "1. Smash the decoy TV right in its glass face.",
          tag: "+DEFIANCE • +14★ • +6¢",
          effect: "fake_tv_smash",
        },
        {
          id: "fake_tv_hijack",
          label: "2. Hijack its antenna to map the whole floor.",
          tag: "+SYNC • REVEALS MAP + FULL LIGHT",
          effect: "fake_tv_hijack",
        },
      ],
    },
  ];
}

// Interactive Gary Merchant Conversation!
export function getGaryDialogueScene(state, gary) {
  const fl = state.dungeon ? state.dungeon.floorNum : 0;
  const deal = gary.deal;
  let intro = `Floor ${String(fl).padStart(2, "0")}. I've been on my fifteen-minute break since 1996. Management hasn't noticed.`;
  if (fl >= 6 && fl <= 9) {
    intro = "Heard what {red}CH-00{/} pulled at the Hotel. Stay breathing 'til {gold}Floor 10{/}—I've got a signal jammer with its name on it.";
  } else if (state.dog && state.dog.rescued) {
    intro = "Hey—that's {pink}Ruffles{/}! Little guy stole my ham sandwich right out of the breakroom last Tuesday.";
  }
  return [
    {
      speaker: "gary",
      mood: "normal",
      text: intro,
      choices: [
        {
          id: "gary_trade",
          label: `1. ${deal.label}`,
          tag: "TRADE",
          effect: "gary_trade",
        },
        {
          id: "gary_lore",
          label: "2. \"What's The Broadcaster's deal, Gary?\"",
          tag: "LORE + FREE COFFEE",
          effect: "gary_lore",
        },
        {
          id: "gary_leave",
          label: "3. \"See you next floor, Gary.\"",
          tag: "CLOSE",
          effect: "none",
        },
      ],
    },
  ];
}

// ===== NOVEL FLOOR DESCENT CUTSCENES (PUNCHY, CINEMATIC, ZERO FILLER!) =====
export const FLOOR_DESCENTS = {
  0: {
    anim: "sinkhole_drop",
    tag: "BREACH 00 → 01 // THE FLOOR GIVES WAY",
    heading: "LOBBY LOCK SHATTERED!",
    speaker: "broadcaster",
    text: "The yellow carpet rips open into jagged blue static right under your boots.\n\n{red}CH-00:{/} \"Watch that first step, kid—welcome to Concrete Storage!\"",
    nextHook: "NEXT: LV01 HABITABLE ZONE",
  },
  1: {
    anim: "pipe_chute",
    tag: "BREACH 01 → 02 // BLOWN HATCH",
    heading: "STEAM CHUTE DROP!",
    speaker: "tape",
    text: "The Exit VCR spits sparks and blows a rusted floor grate clean off its hinges. You drop straight into a roaring copper pipe.\n\n{gold}MILO'S TAPE:{/} \"Collar bells below the pipes. Hang tight, Ruffles!\"",
    nextHook: "NEXT: LV02 PIPE DREAMS",
  },
  2: {
    anim: "distress_bark",
    tag: "BREACH 02 → 03 // BARK IN THE STATIC",
    heading: "HIGH-VOLTAGE DIVE!",
    speaker: "poodle",
    text: "Through the snowy glass comes a tiny, unmistakable {pink}*YIP! YIP!*{/}—echoing off blue transformers one floor down.\n\nYou don't hesitate. You dive straight through the screen.",
    nextHook: "NEXT: LV03 ELECTRICAL STATION — RESCUE RUFFLES!",
  },
  3: {
    anim: "rain_trace",
    tag: "BREACH 03 → 04 // ON THE SCENT",
    heading: "UP THE RAIN STAIRWELL!",
    speaker: "poodle",
    text: "{pink}Ruffles{/} sniffs the spinning reels, barks twice, and bolts for a glass stairwell dripping with twilight rain.\n\n{cyan}SIGNAL LOCKED:{/} Milo's live radio is pinging from the 14th floor!",
    nextHook: "NEXT: LV04 ABANDONED OFFICE — FIND MILO!",
  },
  4: {
    anim: "velvet_invite",
    tag: "BREACH 04 → 05 // CHECK-IN TIME",
    heading: "CHANNEL HIJACKED!",
    speaker: "broadcaster",
    text: "Warped 1920s jazz oozes out of the speaker. A gold luggage tag prints from the VCR slot with BOTH your names on it.\n\n{gold}MILO:{/} \"It's a trap... but that Hotel jumps straight toward Floor 20. Ready?\"",
    nextHook: "NEXT: LV05 TERROR HOTEL — BALLROOM AMBUSH!",
  },
  5: {
    anim: "milo_tragedy",
    tag: "!! SIGNAL SEVERED // HOTEL TRAGEDY !!",
    heading: "MILO TAKEN — BLACKOUT!",
    speaker: "broadcaster",
    text: "A blood-red rewind bar rips across the Ballroom. Static coils around Milo and yanks him straight into the glass—{shake}{red}\"SAVED TO REEL #20!!\"{/}{/}\n\nThe chandeliers shatter. The floor drops into pitch dark. Only {pink}Ruffles{/} and Milo's cracked Walkman fall with you.",
    nextHook: "NEXT: LV06 LIGHTS OUT — FIND MILO'S WALKMAN.",
  },
  6: {
    anim: "floodgate_sweep",
    tag: "BREACH 06 → 07 // DAM BLOWN",
    heading: "BLACKOUT BROKEN!",
    speaker: "tape",
    text: "Overloading the Exit TV blows a rusted hydro-wall wide open! Moonlit turquoise surf roars straight through the CRT glass.\n\nYou grab {pink}Ruffles{/} tight as the tide pulls you toward a familiar slice of {cyan}Navarre Beach{/}.",
    nextHook: "NEXT: LV07 THALASSOPHOBIA",
  },
  10: {
    anim: "gary_jammer",
    tag: "BREACH 10 → 11 // GARY'S JAMMER",
    heading: "HALFWAY SIGNAL BREACH!",
    speaker: "gary",
    text: "{gold}GARY{/} jams his brass master key right into CH-00's wheat-field repeater—showering the sky in gold sparks!\n\n\"Go get your kid back! I'll hold the hallway open. Don't forget to clock me out.\"",
    nextHook: "NEXT: LV11 — TEN FLOORS TO THE MASTER DECK!",
  },
  15: {
    anim: "core_breach",
    tag: "BREACH 15 → 16 // MASK CRACKED",
    heading: "FINAL ACT!",
    speaker: "broadcaster",
    text: "{red}THE BROADCASTER'S{/} smile finally fractures into jagged red snow: {shake}\"STOP BREAKING MY ARCHIVE! Outside this glass, people grow up and forget!\"{/}\n\nGravity flips sideways. Five floors left.",
    nextHook: "NEXT: LV16–LV20 — FINAL PUSH FOR MILO!",
  },
  20: {
    anim: "master_shatter",
    tag: "★ MASTER DECK SHATTERED // MILO FREED ★",
    heading: "FLOOR 20 CONQUERED!",
    speaker: "milo",
    text: "The Master Deck blows in blinding cyan-gold phosphor! Static unspools like confetti—and {gold}Milo{/} tumbles straight into {pink}Ruffles's{/} frantic leaps!\n\n{gold}MILO:{/} \"WE DID IT! All 99 channels are open—and CH-00's last {red}True Core{/} ran down to {gold}Floor 99{/}!\"",
    nextHook: "ALL 99 FLOORS OPEN — DIVE TO LV99!",
  },
};

export function getFloorDescent(completedLevel, storyFlags = {}) {
  if (FLOOR_DESCENTS[completedLevel]) {
    return FLOOR_DESCENTS[completedLevel];
  }
  if (completedLevel >= 99) {
    const defiant = (storyFlags.defiance || 0) >= 2;
    return {
      anim: "true_ending",
      tag: "★ CHANNEL EXT3 EJECTED // TRUE ENDING ★",
      heading: defiant ? "SIGNAL DEFIED — WELCOME HOME (1994)" : "TAPE EJECTED — CHANNEL EXT3 OFF",
      speaker: "milo",
      text: defiant
        ? "You rip the True Core cassette clean out of Channel EXT3! The living room carpet feels warm and dry under your sneakers again. Milo laughs in disbelief while Ruffles leaps onto the couch—and outside the window, Bright Oaks Blvd glows peacefully at dusk."
        : "The 99th reel gently winds to a stop. Every stolen memory returns to its rightful shelf. Milo, Gary, and Ruffles step back into a quiet November evening in 1994—and the living room TV finally clicks off.",
      nextHook: "THANK YOU FOR PLAYING EXT3 // BACKROOMS 99 ★",
    };
  }
  const storyLine = getTransitionStory(completedLevel);
  const anims = ["vhs_warp", "sinkhole_drop", "pipe_chute", "rain_trace", "core_breach"];
  return {
    anim: anims[completedLevel % anims.length],
    tag: `BREACH ${String(completedLevel).padStart(2, "0")} → ${String(completedLevel + 1).padStart(2, "0")} // SIGNAL OVERRIDE`,
    heading: `FLOOR ${String(completedLevel).padStart(2, "0")} SIGNAL LOCK BROKEN!`,
    speaker: completedLevel >= 6 && completedLevel < 20 ? "milo" : "tape",
    text: storyLine,
    nextHook: completedLevel < 20
      ? `DEST: FLOOR 20 MASTER DECK (${20 - completedLevel - 1} floors remaining)`
      : `DEST: FLOOR 99 TRUE BROADCAST CORE (${99 - completedLevel - 1} floors remaining)`,
  };
}

export const ARCHIVE_TRANSITIONS = [
  "VHS TRACK 01 [MILO'S LOG]: \"If you're seeing this, the living room TV is still tuned to EXT3. Do NOT trust The Broadcaster's smile.\"",
  "VHS TRACK 02 [LABEL: 'DO NOT ERASE']: \"Someone put up forty green EXIT signs on Floor 01, and not a single one agrees on which way 'out' is.\"",
  "VHS TRACK 03 [STATIC BREAK]: \"Gary from Facilities left his Spring Boots and Sonic Amp down in the pipes. Grab 'em—you'll need 'em.\"",
  "VHS TRACK 04 [PAWPRINTS ON SPINE]: \"Ruffles found you first! Thank goodness—follow his nose up to Floor 04, I'm holding out in the Abandoned Office!\"",
  "VHS TRACK 05 [1994-11-08 02:14 AM]: \"Every 3 Memory Reels we jam into an Exit TV burns through a layer of CH-00's signal. Meet me at the Hotel!\"",
  "VHS TRACK 06 [SIGNAL SEVERED]: \"The Broadcaster took Milo into Master Reel #20 and blew the power grid. Keep Ruffles close in the dark.\"",
  "VHS TRACK 07 [LOW BATTERY]: \"Whatever is pacing the blackout halls isn't a person. It's CH-00 replaying stolen voices off rewound tapes.\"",
  "VHS TRACK 08 [SALT WATER ON LENS]: \"Navarre Beach?! White sand, emerald water... The Broadcaster spliced our summer vacation right into the floodwaters.\"",
  "VHS TRACK 09 [ECHOING DRIP]: \"Found a sticky note inside a stalagmite: 'GARY'S GOT A JAMMER ON FLOOR 10. KEEP PUSHING.'\"",
  "VHS TRACK 10 [PORCH LIGHT FLICKER]: \"Every porch light on Floor 09 turns on at once when you blink. Walk straight toward the golden wheat field.\"",
  "VHS TRACK 11 [HALFWAY SIGNAL LOCK]: \"Gary jammed the Harvest Repeater! The tracking bar just turned gold—The Broadcaster is starting to panic!\"",
  "VHS TRACK 12 [ROOFTOP PAYPHONE]: \"The payphones down here still connect to 1994. Marco's Pizza is STILL circling Bright Oaks Blvd looking for house #4.\"",
  "VHS TRACK 13 [CLEAN WHITE ROOM]: \"Floor 12 tried to wipe our colors clean like a freshly erased cassette. Good thing your yellow hazmat suit is loud.\"",
  "VHS TRACK 14 [HALLWAY 13B]: \"Milo's faint voice on the intercom: 'I can feel the reels shaking! Only six floors until the Master Deck!'\"",
  "VHS TRACK 15 [TAPE SPLICE]: \"Your suit's Chrono Coil is syncing with the VCR clock. The Broadcaster's voice is cracking at the edges.\"",
  "VHS TRACK 16 [CORE STABILIZED]: \"Orbital relay breached! The Broadcaster dropped the polite TV-host act completely. Final stretch to Floor 20!\"",
  "VHS TRACK 17 [SIDEWAYS GRAVITY]: \"Left is up, up is beige, and a rubber duck just bounced past at 40 mph. Channel EXT3 is unraveling!\"",
  "VHS TRACK 18 [STEEL DECK]: \"The fluorescent buzz is fading. You can almost hear real November rain tapping on a living room window.\"",
  "VHS TRACK 19 [CRAYON DRAWING]: \"Someone drew a yellow hazmat explorer, Milo, and a tiny poodle on the foam wall: 'ALMOST HOME.'\"",
  "VHS TRACK 20 [DUSTY TRUNK]: \"This is it. Floor 20—The Master Deck. Plug in all three reels, beat The Broadcaster's lockdown, and bring Milo home!\"",
  "VHS TRACK 21 [MASTER TAPE SYNCED ★]: \"MILO IS FREE! All 00–99 Backrooms floors are now unlocked—hunt down CH-00's True Core on Floor 99!\"",
];

export const TERMINAL_LOGS = [
  "* MAINTENANCE NOTE (GARY): Three stolen Memory Reels override the Exit TV.\n  Please stop trying to jam peanut-butter sandwiches into the VCR slot.",
  "* MILO'S LOG #01: {red}The Broadcaster{/} calls itself 'CH-00'. It builds these floors out of stolen 1994 home videos—and my dog {pink}Ruffles{/} bolted into Floor 03!",
  "* HALLWAY RULES: No running. No shouting. No bowling rolling chairs into monsters.\n  (You intend to break all three rules immediately.)",
  "* STICKY NOTE ON MONITOR:\n  \"Flashlight straight in their eyes works! They hate bright light—crank hard.\"",
  "* FACILITIES MEMO #41: Whoever dropped a squeaky rubber duck in Corridor B,\n  do NOT remove it. Even the Bacteria stops chasing people to stare at it.",
  "* MILO'S LOG #02: I tried to splice my home movie of {gold}Bright Oaks Blvd{/} onto Tape 00.\n  The Broadcaster hijacked the whole cul-de-sac, five bikes, and a farting bear.",
  "* CLIPBOARD LOG: \"Checked the carpet again. Still damp.\n  Still smells like a library that flooded in 1989.\"",
  "* ALMOND-MATIC MANUAL: \"Takes Brass Arcade Tokens. Dispenses healing fizz,\n  squeaky ducks, and occasionally bootleg VHS tapes that bend physics.\"",
  "* SCRIBBLED IN SHARPIE:\n  \"Can't reach the high Silo loft? Grab Gary's {gold}Spring Boots{/} on Floor 01!\"",
  "* WARNING FROM MILO: \"Watch out for {red}DECOY EXIT TVs{/} with red static! That's The Broadcaster trying to ambush you!\"",
  "* INTERCOM STATIC: \"Floor 03, 06, 07, and every 3rd floor auto-saves a Checkpoint.\n  Your browser tab also auto-saves your exact room!\"",
  "* HANDWRITTEN TAPE LABEL:\n  \"Do not trust voices from the next room. That's the Mimic replaying old tapes.\"",
  "* MILO'S LOG #03: \"Sweep your flashlight across blank floor tiles.\n  I painted invisible {cyan}UV chalk switches{/} in these rooms—light 'em up for hidden caches!\"",
  "* ARCADE TICKET RECEIPT: \"Spend pink ★ Tickets in the Pause/Title Shop!\n  Every upgrade you buy stays unlocked permanently across every future run.\"",
  "* SECRET NOTE (BRIGHT OAKS): \"Heard weird synth music coming through a wall\n  off Bright Oaks Blvd. Opened the door and found a 6-foot Evangelion cutout. Closed it.\"",
  "* PAYPHONE STICKER: \"If a rotary phone is ringing in the Backrooms, ALWAYS answer it.\n  Half the time it's wrong-number quarters from 1994.\"",
  "* MILO'S LOG #04: \"Floors 05, 10, 15, and 20 trigger a {red}Broadcaster Lockdown{/}!\n  Keep moving, pulse everything, and ride out the signal timer!\"",
  "* CRUMPLED RECIPE: \"Almond Water Ingredients: 80% calm nostalgia, 15% mystery,\n  5% whatever keeps you from going feral under fluorescent tubes.\"",
  "* POODLE CARE GUIDE: \"Once rescued, press [E] near {pink}Ruffles{/} to pet him!\n  Restores Sanity and sometimes he digs up shiny Brass Tokens!\"",
  "* FINAL STICKY NOTE (MILO): \"Smash the {gold}Master Deck on Floor 20{/} to break CH-00's grip—and tell Ruffles he's the best boy in all 99 floors.\"",
];

export const POODLE_RESCUE_STORY =
  "* A tiny curly chocolate-and-white poodle (his collar tag says 'RUFFLES') bolts straight into your arms!\n* He immediately sniffs your hazmat pockets. Oh—THAT'S what those mysterious treats are for! [T]";

export const MYSTERIOUS_TREAT_LINES = [
  "* You found a {gold}Mysterious Dog Treat{/}.\n  Smells faintly of peanut butter. Someone left a trail of these...",
  "* Another {gold}Mysterious Dog Treat{/}.\n  Milo's handwriting on the bag: {pink}'FOR RUFFLES — DO NOT EAT, GARY.'{/}",
  "* {gold}Mysterious Dog Treat{/} acquired.\n  Your hazmat pocket now rattles like a very specific maraca.",
  "* {gold}Mysterious Dog Treat{/}.\n  Oddly gourmet. Definitely meant for a very good boy on Floor 03.",
];

export function getTransitionStory(completedLevel) {
  if (completedLevel >= 99) {
    return "TAPE EJECTED // CHANNEL EXT3 OFF\nThe living room carpet feels dry under your sneakers again. Milo laughs as Ruffles jumps onto the couch and falls straight asleep.";
  }
  if (completedLevel < ARCHIVE_TRANSITIONS.length) {
    return ARCHIVE_TRANSITIONS[completedLevel];
  }
  return ARCHIVE_TRANSITIONS[completedLevel % ARCHIVE_TRANSITIONS.length];
}

export function getTerminalStory(levelNum, roomIndex) {
  const idx = (levelNum * 3 + roomIndex) % TERMINAL_LOGS.length;
  return TERMINAL_LOGS[idx];
}
