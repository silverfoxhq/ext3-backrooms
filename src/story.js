// EXT3 // BACKROOMS 99 — COMPLETE NARRATIVE ENGINE ("THE BROADCASTER SAGA")
// Overarching Villain: THE BROADCASTER (CH-00), a charismatic 1994 TV-host signal entity
// stealing memories onto VHS reels.
// Hero's Journey:
//   Act I  (LV00-03): Trace Milo into Channel EXT3 -> Rescue Biscuit on Floor 03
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
    name: "BISCUIT ♥",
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

// Named Stolen Memory VHS Tapes per floor — gives EVERY tape pickup a story reason!
export const FLOOR_TAPE_LORE = {
  0: [
    { title: "BRIGHT OAKS CUL-DE-SAC (NOV '94)", snippet: "A home video of bikes on Bright Oaks Blvd... then the garage TV turns {cyan}electric blue{/} and swallows the camera." },
    { title: "MILO'S WALKMAN MIX #1", snippet: "Handwritten on the spine in Sharpie: {gold}\"IF YOU FOLLOWED ME IN—DO NOT LISTEN TO THE TV HOST.\"{/}" },
    { title: "CARRIER LOCK // LOBBY FREQ", snippet: "Static hums inside the plastic shell. Feeding {gold}3 Memory Reels{/} into the Exit TV overloads the floor's broadcast lock!" },
  ],
  1: [
    { title: "FACILITIES ORIENTATION (1989)", snippet: "Gary's voice on tape: {gold}\"Rule 4: If a concrete bay starts humming in C-minor, drop your clipboard and sprint.\"{/}" },
    { title: "MISSING POSTER // BISCUIT", snippet: "A shaky camcorder clip of a tiny black-and-white poodle chasing a rolling cassette right into a yellow doorway..." },
    { title: "PIPE-SHAFT BLUEPRINT REEL", snippet: "Milo's hurried whisper: {cyan}\"Found a steam vent down to Floor 02. Biscuit's collar bell is echoing below!\"{/}" },
  ],
  2: [
    { title: "BOILER ROOM RECORDING #09", snippet: "Through hissing steam, a silky TV voice chuckles: {red}\"Viewers love a climbing montage, don't they?\"{/}" },
    { title: "GARY'S SPRING-BOOT RECEIPT", snippet: "Stamped {gold}ASYNC FACILITIES{/}. Margin note: \"Left my Sonic Amp down here too. Too hot for slacks.\"" },
    { title: "HIGH-VOLTAGE DISTRESS BARK", snippet: "Faint frantic yips crackle through the magnetic tape! {pink}Biscuit is trapped one floor down in the Electrical Station!{/}" },
  ],
  3: [
    { title: "BISCUIT'S FAVORITE PARK (1993)", snippet: "Sunlight, green grass, and a tiny black-and-white blur tackling a tennis ball. {red}The Broadcaster stole this memory too.{/}" },
    { title: "GENERATOR ROOM LOG // MILO", snippet: "Milo: {gold}\"I dropped my whole pocket of peanut-butter treats trying to lure Biscuit back. Head up to Floor 04—I'm setting up a signal camp!\"{/}" },
    { title: "SUBSTATION OVERRIDE REEL", snippet: "Blue arcs dance across the label. Plug this into the Exit CRT to punch out of the Electrical Station!" },
  ],
  4: [
    { title: "RAIN ON 14TH FLOOR GLASS", snippet: "Endless twilight skyscrapers in pouring rain. You can almost hear Milo tapping Morse code on a distant radiator." },
    { title: "UNLISTED COMMERCIAL // CH-00", snippet: "A smiling static silhouette bows on screen: {red}\"Next up on Channel EXT3: A complimentary stay at the TERROR HOTEL!\"{/}" },
    { title: "MILO'S MASTER-DECK MAP", snippet: "Sketched on the cassette sleeve: {cyan}\"FLOOR 20 = THE MASTER DECK. Smash it and EVERY tape ejects at once!\"{/}" },
  ],
  5: [
    { title: "GRAND BALLROOM — 1929?", snippet: "Crackling gramophone jazz plays backward. The Broadcaster built this hotel out of ten different haunted late-night movies." },
    { title: "CHECK-IN LEDGER: SUBJECT 04", snippet: "Milo's name is already inked onto the velvet guestbook—{red}before either of you even arrived.{/}" },
    { title: "VELVET TRAP // OVERRIDE REEL", snippet: "The tape shell is burning hot. {shake}{red}Something is waiting inside the Exit TV...{/}{/}" },
  ],
  6: [
    { title: "DEAD AIR // ZERO VOLTS", snippet: "Only heavy breathing and Milo's cracked Walkman spinning in pitch darkness. {pink}Biscuit presses close against your boot.{/}" },
    { title: "BROADCASTER OUTTAKE #44", snippet: "{red}\"Don't cry, Viewer #09! Your friend Milo is safe and sound... coiled neatly on Master Reel #20!\"{/}" },
    { title: "FLOODGATE PRESSURE KEY", snippet: "A rusted hydro-valve hums behind the pitch-black wall. Three reels will blow the dam wide open!" },
  ],
  7: [
    { title: "NAVARRE BEACH SUMMER '94", snippet: "White sand, emerald water, concrete bridge... {cyan}The Broadcaster spliced your favorite beach trip into the floodwaters.{/}" },
    { title: "MILO'S BOTTLE TRANSMISSION", snippet: "Faint through underwater static: {gold}\"I'm still here! I can hear Biscuit barking through the scanlines—keep going to Floor 20!\"{/}" },
    { title: "TIDE-BREAKER REEL", snippet: "Salt crystals sparkle along the VHS rollers. Plug it in to drain the channel!" },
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

// Fired on LV00 after grabbing your very first VHS Tape — The Broadcaster introduces itself!
export function getBroadcasterIntroScene() {
  return [
    {
      speaker: "broadcaster",
      mood: "sinister",
      tear: 0.72,
      shake: 3.0,
      text: "{wave}KSSSHH—{/} Well, well! Look who stepped through the glass in a {gold}bright yellow hazmat suit{/}!",
    },
    {
      speaker: "broadcaster",
      mood: "normal",
      text: "Welcome to {cyan}CHANNEL EXT3{/}, Viewer #09! I am {red}THE BROADCASTER{/}. Your friend {gold}Milo{/} was SUCH a wonderful guest—he left his memories all over my shelves!",
    },
    {
      speaker: "broadcaster",
      mood: "sinister",
      text: "Go ahead—collect {gold}3 VHS Tapes{/} and plug them into my Exit TV. Let's see how you feel about my little broadcast...",
      choices: [
        {
          id: "defy_intro",
          label: "1. \"Give Milo back. I'm unplugging you.\"",
          tag: "+DEFIANCE • +5★",
          effect: "defy_intro",
        },
        {
          id: "probe_intro",
          label: "2. \"What ARE these tapes? Where is he?\"",
          tag: "+SYNC • FULL LIGHT",
          effect: "probe_intro",
        },
        {
          id: "silent_intro",
          label: "3. (Say nothing. Crank your flashlight.)",
          tag: "+3¢ • +SPEED",
          effect: "silent_intro",
        },
      ],
    },
  ];
}

// Fired when you rescue Biscuit on Floor 03!
export function getBiscuitRescueScene() {
  return [
    {
      speaker: "poodle",
      mood: "happy",
      text: "A tiny shivering black-and-white miniature poodle bolts straight into your arms! His brass collar tag reads: {pink}'BISCUIT — CALL MILO'{/}!",
    },
    {
      speaker: "poodle",
      mood: "happy",
      text: "{wave}*YIP! YIP!*{/} He immediately sniffs your hazmat pockets—THAT'S what those peanut-butter treats are for! Press {gold}[T]{/} anytime for {cyan}Poodle Flashlight + Zoomies{/}!",
    },
    {
      speaker: "broadcaster",
      mood: "sinister",
      tear: 0.65,
      text: "Oh, how ADORABLE—a stray mascot for the ratings! Don't get too attached, Viewer #09. Milo is just one floor up in the {cyan}Abandoned Office{/}...",
      choices: [
        {
          id: "promise_biscuit",
          label: "1. Pet Biscuit: \"We're getting Milo back together.\"",
          tag: "+DEFIANCE • +2 TREATS",
          effect: "promise_biscuit",
        },
        {
          id: "track_scent",
          label: "2. Let Biscuit sniff the static for hidden caches.",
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
      text: "{shake}WAIT—STOP! DON'T PULSE—IT'S ME! MILO!!{/}\nYou actually came through the TV after me?!",
    },
    {
      speaker: "milo",
      mood: "happy",
      text: hasBiscuit
        ? "{pink}BISCUIT!!{/} Oh my gosh, buddy!! You found him in the Electrical Station?! Come here, you little runt!"
        : "Wait—if you're here, did you see a tiny black-and-white poodle on Floor 03?! Biscuit bolted right after me...",
    },
    {
      speaker: "milo",
      mood: "normal",
      text: "Listen closely—I cracked {red}The Broadcaster's{/} signal. Every floor is a spliced VHS memory. It's not trying to let us out—it's recording us so we become part of the rerun.",
    },
    {
      speaker: "milo",
      mood: "normal",
      text: defiance > 0
        ? "Haha, I heard you mouth off to {red}CH-00{/} over the intercom! Good. The only way out is smashing the {gold}MASTER DECK on Floor 20{/}. I'm coming with you—starting at the {cyan}Floor 05 Hotel{/}!"
        : "The only way to free everyone—even Gary—is smashing the {gold}MASTER DECK on Floor 20{/}. Meet me at the {cyan}Floor 05 Exit TV{/} and we'll override it together!",
      choices: [
        {
          id: "milo_truth",
          label: "1. \"Why did Channel EXT3 pick Bright Oaks Blvd?\"",
          tag: "LORE + FULL HEAL",
          effect: "milo_truth",
        },
        {
          id: "milo_gear",
          label: "2. \"Got any supplies for the Terror Hotel?\"",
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
      text: "That's the third tape! Plugging my Walkman bypass into the VCR now—just hold off the static for {gold}14 seconds{/} and we punch straight past the Hotel!",
    },
    {
      speaker: "broadcaster",
      mood: "sinister",
      tear: 0.9,
      shake: 5.0,
      text: "{shake}{red}OH, WHAT A HEARTWARMING REUNION!!{/}{/}\nDid you REALLY think I'd let two guests check out of my {gold}TERROR HOTEL{/} for free?! {red}ROLL CAMERAS!!{/}",
    },
  ];
}

// Fired on Floor 06 Start Room when you inspect Milo's Cracked Walkman after the LV05 Tragedy!
export function getMiloWalkmanScene() {
  return [
    {
      speaker: "tape",
      mood: "normal",
      text: "You pick up {gold}Milo's cracked yellow Walkman{/} from the pitch-black floor. A tiny red {red}PLAY{/} LED blinks in the dark...",
    },
    {
      speaker: "milo",
      mood: "sad",
      tear: 0.55,
      text: "{wave}*KSSHH—* \"...if this recorded... I'm still awake inside Reel #20! It couldn't erase me—it just locked me in the {gold}Master Deck{/}!\"{/}",
    },
    {
      speaker: "milo",
      mood: "normal",
      text: "\"Take care of {pink}Biscuit{/}. Don't stop at the blackout. Break through to {gold}Floor 20{/} and pull the plug on {red}CH-00{/}!\"",
    },
    {
      speaker: "poodle",
      mood: "happy",
      text: "{pink}Biscuit{/} lets out a fierce little bark into the dark! You clip Milo's Walkman to your suit—{cyan}Crank Flashlight recharges 35% faster & +100% Sanity!{/}",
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
      text: "{shake}{red}BAHAHAHA!! WRONG CHANNEL, VIEWER #09!!{/}{/}\nDid you REALLY think I'd leave the real Exit TV sitting right there?!",
    },
    {
      speaker: "broadcaster",
      mood: "sinister",
      text: "Welcome to a {red}SPECIAL COMMERCIAL BREAK{/}! Smash this decoy tube with {gold}[SPACE]{/} or choose how to play my game:",
      choices: [
        {
          id: "fake_tv_smash",
          label: "1. Smash the decoy TV right in its face!",
          tag: "+DEFIANCE • +14★ • +6¢",
          effect: "fake_tv_smash",
        },
        {
          id: "fake_tv_hijack",
          label: "2. Rewire its antenna to reveal the REAL Exit!",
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
  let intro = `Welcome to Floor ${String(fl).padStart(2, "0")}. I've been on my 15-minute break since 1996.`;
  if (fl >= 6 && fl <= 9) {
    intro = "I heard what {red}The Broadcaster{/} did to Milo at the Hotel. Listen—stay alive 'til {gold}Floor 10{/}. I've got a Facilities Jammer waiting.";
  } else if (state.dog && state.dog.rescued) {
    intro = "Whoa—you actually found Milo's dog {pink}Biscuit{/}?! He used to steal my ham sandwich right out of the breakroom.";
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
          label: "2. \"What do you know about The Broadcaster?\"",
          tag: "LORE + FREE COFFEE",
          effect: "gary_lore",
        },
        {
          id: "gary_leave",
          label: "3. \"Catch you next floor, Gary.\"",
          tag: "CLOSE",
          effect: "none",
        },
      ],
    },
  ];
}

// ===== NOVEL FLOOR DESCENT CUTSCENES (REPLACES GENERIC TRANSITIONS!) =====
// Each floor clear has a distinct physical/narrative WAY you fall or break into the next level!
export const FLOOR_DESCENTS = {
  0: {
    anim: "sinkhole_drop",
    tag: "BREACH 00 → 01 // THE CARPET GIVES WAY",
    heading: "FLOOR 00 OVERRIDDEN — NOCLIP PLUNGE!",
    speaker: "broadcaster",
    text: "All 3 Memory Reels surge inside the Trinitron! The damp yellow carpet splits open into a jagged static sinkhole beneath your boots.\n\n{red}THE BROADCASTER:{/} \"Oh! Watch that first step, Viewer #09—down into the concrete storage bays you go!\"",
    nextHook: "NEXT: LV01 HABITABLE ZONE — Follow Milo's signal & hunt for Gary's Spring Boots.",
  },
  1: {
    anim: "pipe_chute",
    tag: "BREACH 01 → 02 // PRESSURE HATCH BLOWN",
    heading: "FLOOR 01 OVERRIDDEN — STEAM CHUTE DROP!",
    speaker: "tape",
    text: "The Exit VCR spits sparks and blows the rusted maintenance grate right out of the floor! You slide headfirst down a roaring copper steam pipe.\n\n{gold}MILO'S TAPE #02:{/} \"I can hear collar bells echoing below the pipes. Hang tight, Biscuit!\"",
    nextHook: "NEXT: LV02 PIPE DREAMS — Climb vertical Silo shafts & grab the Sonic Amp.",
  },
  2: {
    anim: "distress_bark",
    tag: "BREACH 02 → 03 // DISTRESS BARK ON STATIC",
    heading: "FLOOR 02 OVERRIDDEN — HIGH-VOLTAGE DIVE!",
    speaker: "poodle",
    text: "Through the television snow comes a tiny, unmistakable {pink}*YIP! YIP!*{/}—echoing off blue electrical transformers one level below!\n\nYou leap straight through the crackling phosphor screen toward the sound.",
    nextHook: "NEXT: LV03 ELECTRICAL STATION — Follow the golden pawprints & RESCUE BISCUIT!",
  },
  3: {
    anim: "rain_trace",
    tag: "BREACH 03 → 04 // BISCUIT CATCHES THE SCENT",
    heading: "FLOOR 03 OVERRIDDEN — UP THE RAIN STAIRWELL!",
    speaker: "poodle",
    text: "{pink}Biscuit{/} sniffs the spinning VHS reels, barks twice, and darts toward a glass elevator shaft dripping with twilight rain.\n\n{cyan}SIGNAL TRACE LOCKED:{/} Milo's live radio beacon is broadcasting from the 14th floor of the Abandoned Office!",
    nextHook: "NEXT: LV04 ABANDONED OFFICE — Find MILO'S LIVE SIGNAL CAMP!",
  },
  4: {
    anim: "velvet_invite",
    tag: "BREACH 04 → 05 // AN UNWANTED INVITATION",
    heading: "FLOOR 04 OVERRIDDEN — CHANNEL HIJACKED!",
    speaker: "broadcaster",
    text: "The Exit TV flashes crimson velvet and plays warped 1920s jazz. A golden luggage tag prints out of the VCR slot with BOTH your name and Milo's.\n\n{gold}MILO:{/} \"It's a trap... but the Hotel's main relay jumps us straight toward Floor 20. Ready?\"",
    nextHook: "NEXT: LV05 TERROR HOTEL — Survive The Broadcaster's Ballroom Ambush!",
  },
  5: {
    anim: "milo_tragedy",
    tag: "!! SIGNAL SEVERED // TRAGEDY AT THE HOTEL !!",
    heading: "MILO OVERWRITTEN — POWER GRID COLLAPSE!",
    speaker: "broadcaster",
    text: "A blinding crimson rewind bar tears across the Ballroom! {red}THE BROADCASTER{/} coils static around Milo and yanks him straight into the Trinitron glass—{shake}{red}\"STORED ON MASTER REEL #20!!\"{/}{/}\n\nThe chandeliers explode. The floor collapses into pitch blackness. Only {pink}Biscuit{/} and Milo's cracked Walkman fall beside you...",
    nextHook: "NEXT: LV06 LIGHTS OUT — Total Blackout. Find Milo's Walkman. Get him back.",
  },
  6: {
    anim: "floodgate_sweep",
    tag: "BREACH 06 → 07 // HYDRO-WALL SHATTERED",
    heading: "BLACKOUT BROKEN — FLOODGATE BREACH!",
    speaker: "tape",
    text: "Overloading the Floor 06 Exit TV detonates a rusted subterranean dam! A roaring wall of moonlit turquoise seawater bursts through the CRT bezel.\n\nYou grab {pink}Biscuit{/} tight as the tide sweeps you straight into endless ocean halls—and a glimpse of {cyan}Navarre Beach{/}!",
    nextHook: "NEXT: LV07 THALASSOPHOBIA — Cross the moonlit piers toward Milo's distant echo.",
  },
  10: {
    anim: "gary_jammer",
    tag: "BREACH 10 → 11 // GARY'S SIGNAL JAMMER",
    heading: "HALFWAY BREACH — REPEATER JAMMED!",
    speaker: "gary",
    text: "{gold}GARY FROM FACILITIES{/} slams his brass master key straight into the Broadcaster's Wheat-Field Repeater, showering the sky in gold sparks!\n\n\"Go get your kid back, pal! I'll hold the hallway static open—don't forget to clock me out!\"",
    nextHook: "NEXT: LV11 CONCRETE JUNGLE — Ten floors left to the Master Deck!",
  },
  15: {
    anim: "core_breach",
    tag: "BREACH 15 → 16 // BROADCAST SHIELD CRACKED",
    heading: "ORBITAL RELAY SHATTERED — FINAL ACT!",
    speaker: "broadcaster",
    text: "{red}THE BROADCASTER'S{/} smile finally cracks into jagged red scanlines: {shake}\"STOP BREAKING MY ARCHIVE!! Outside this glass, everyone grows up and forgets!\"{/}\n\nGravity twists sideways as the floor beneath you folds into the Final Act.",
    nextHook: "NEXT: LV16–LV20 — Five channels left to the Master Deck & Milo!",
  },
  20: {
    anim: "master_shatter",
    tag: "★ MASTER DECK SHATTERED // MILO RESCUED ★",
    heading: "FLOOR 20 CONQUERED — ALL 99 CHANNELS OPEN!",
    speaker: "milo",
    text: "The Master Deck explodes in blinding cyan-gold phosphor! Static unspools like confetti—and {gold}Milo{/} tumbles straight out into {pink}Biscuit's{/} frantic leaps!\n\n{gold}MILO:{/} \"WE DID IT!! All 99 channels are unlocked—and the Broadcaster's last {red}True Core{/} fled down to {gold}Floor 99{/}!\"",
    nextHook: "ALL FLOORS 00–99 UNLOCKED! Dive to LV99 for the True Eject Ending!",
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
        ? "You rip the True Core cassette clean out of Channel EXT3! The living room carpet feels warm and dry under your sneakers again. Milo laughs in disbelief while Biscuit leaps onto the couch—and outside the window, Bright Oaks Blvd glows peacefully at dusk."
        : "The 99th reel gently winds to a stop. Every stolen memory returns to its rightful shelf. Milo, Gary, and Biscuit step back into a quiet November evening in 1994—and the living room TV finally clicks off.",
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
  "VHS TRACK 04 [PAWPRINTS ON SPINE]: \"Biscuit found you first! Thank goodness—follow his nose up to Floor 04, I'm holding out in the Abandoned Office!\"",
  "VHS TRACK 05 [1994-11-08 02:14 AM]: \"Every 3 Memory Reels we jam into an Exit TV burns through a layer of CH-00's signal. Meet me at the Hotel!\"",
  "VHS TRACK 06 [SIGNAL SEVERED]: \"The Broadcaster took Milo into Master Reel #20 and blew the power grid. Keep Biscuit close in the dark.\"",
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
  "* MILO'S LOG #01: {red}The Broadcaster{/} calls itself 'CH-00'. It builds these floors out of stolen 1994 home videos—and my dog {pink}Biscuit{/} bolted into Floor 03!",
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
  "* POODLE CARE GUIDE: \"Once rescued, press [E] near {pink}Biscuit{/} to pet him!\n  Restores Sanity and sometimes he digs up shiny Brass Tokens!\"",
  "* FINAL STICKY NOTE (MILO): \"Smash the {gold}Master Deck on Floor 20{/} to break CH-00's grip—and tell Biscuit he's the best boy in all 99 floors.\"",
];

export const POODLE_RESCUE_STORY =
  "* A tiny black-and-white miniature poodle (his collar tag says 'BISCUIT') bolts straight into your arms!\n* He immediately sniffs your hazmat pockets. Oh—THAT'S what those mysterious treats are for! [T]";

export const MYSTERIOUS_TREAT_LINES = [
  "* You found a {gold}Mysterious Dog Treat{/}.\n  Smells faintly of peanut butter. Someone left a trail of these...",
  "* Another {gold}Mysterious Dog Treat{/}.\n  Milo's handwriting on the bag: {pink}'FOR BISCUIT — DO NOT EAT, GARY.'{/}",
  "* {gold}Mysterious Dog Treat{/} acquired.\n  Your hazmat pocket now rattles like a very specific maraca.",
  "* {gold}Mysterious Dog Treat{/}.\n  Oddly gourmet. Definitely meant for a very good boy on Floor 03.",
];

export function getTransitionStory(completedLevel) {
  if (completedLevel >= 99) {
    return "TAPE EJECTED // CHANNEL EXT3 OFF\nThe living room carpet feels dry under your sneakers again. Milo laughs as Biscuit jumps onto the couch and falls straight asleep.";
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
