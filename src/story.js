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
  fatGuy: { name: "BRIGHTON OAKS NEIGHBOR", badge: "● CUL-DE-SAC", theme: "milo", accent: "#ff9e68" },
  fireBoy: { name: "HOODIE KID", badge: "● DUEL", theme: "tape", accent: "#6cb8ff" },
  bear: { name: "PET BEAR", badge: "● TOOT", theme: "gary", accent: "#92ff68" },
  streakGuy: { name: "WHITE-STREAK GUY", badge: "● CHILL", theme: "tape", accent: "#78d2ff" },
  blondGuy: { name: "BUBBA", badge: "● ALERT", theme: "gary", accent: "#ffe868" },
  goldenDog: { name: "GOLDEN RETRIEVER", badge: "♥ WOOF", theme: "poodle", accent: "#ffd468" },
  brightoaks: { name: "BRIGHTON OAKS BLVD", badge: "● 1994", theme: "milo", accent: "#74ff9e" },
  bacteria: { name: "THE BACTERIA", badge: "⚠ STATIC", theme: "broadcaster", accent: "#ff3e28" },
  mimic: { name: "THE MIMIC", badge: "⚠ WARP", theme: "broadcaster", accent: "#ffaa28" },
  partyhost: { name: "PARTYGOER =)", badge: "⚠ FUN", theme: "broadcaster", accent: "#ffe048" },
  voidwarden: { name: "SIGNAL LOCKDOWN", badge: "⚠ JAM", theme: "broadcaster", accent: "#5ceeff" },
  slots: { name: "CRT-777 SLOTS", badge: "★ JACKPOT", theme: "milo", accent: "#ff88dc" },
  vending: { name: "ALMOND-MATIC 9000", badge: "● VEND", theme: "tape", accent: "#5ceeff" },
};

// Named Stolen Memory VHS Tapes per floor — razor-sharp, atmospheric, unforgettable!
export const FLOOR_TAPE_LORE = {
  0: [
    { title: "BRIGHTON OAKS (NOV '94)", snippet: "Five empty bikes circling a quiet cul-de-sac at dusk. Then the garage CRT blooms {cyan}electric cobalt{/} and drinks Milo and Ruffles whole." },
    { title: "MILO'S WALKMAN MIX", snippet: "Blue Sharpie chewed into the label: {gold}\"IF YOU FOLLOWED ME IN—DO NOT SHAKE HANDS WITH THE TELEVISION.\"{/}" },
    { title: "LOBBY SIGNAL KEY", snippet: "Warm cassette casing, faintly vibrating like a live throat. {gold}Three reels{/} in the Exit TV will pry this ceiling apart." },
  ],
  1: [
    { title: "GARY'S ORIENTATION ('89)", snippet: "Gary on grainy camcorder: {gold}\"Section 4B: if the concrete starts humming a lullaby, drop your wrench. The wrench belongs to the floor now.\"{/}" },
    { title: "MISSING: RUFFLES", snippet: "Handheld snow—a tiny curly chocolate-and-white tornado barking at a rolling cassette, vanishing headfirst into a yellow doorway..." },
    { title: "STEAM VENT MEMO", snippet: "Milo, whispering over rain: {cyan}\"Pried a maintenance grate to Floor 02. I swear I heard Ruffles's red star tag clinking in the pipes.\"{/}" },
  ],
  2: [
    { title: "BOILER OUTTAKE #09", snippet: "Behind roaring steam, a velvet talk-show voice purrs: {red}\"Folks at home adore a little sweat on the brow. Keep climbing, sweetheart.\"{/}" },
    { title: "GARY'S WORK ORDER", snippet: "Stamped {gold}FACILITIES — DENIED{/}. Margin note: \"Left my Spring Boots by Boiler 3. Too humid for business casual.\"" },
    { title: "COLLAR BELL STATIC", snippet: "High, indignant barking cuts right through the white noise! {pink}Ruffles is pacing the breakers one floor down on LV03.{/}" },
  ],
  3: [
    { title: "RUFFLES AT THE PARK ('93)", snippet: "Late-July sunlight, dandelion fluff, one eleven-pound curly missile obliterating a tennis ball. {red}It even archived the dog.{/}" },
    { title: "MILO'S NOTE // BAY 3", snippet: "Milo's scrawl: {gold}\"Spilled my peanut-butter treats trying to lure Ruffles off the transformer. Headed up to Floor 04—bring batteries.\"{/}" },
    { title: "BREAKER OVERRIDE", snippet: "Ozone stings your nose as pale blue arcs kiss the spool. Jam it into the Exit TV before the grid wakes up." },
  ],
  4: [
    { title: "POOL PILLAR WARNING", snippet: "Red hiragana painted across damp concrete: {red}\"Do not go past here alone.\"{/} Good thing eleven pounds of curls refuses to leave your boot." },
    { title: "CHLORINE PROMO", snippet: "A smiling static host waves beside a pink pool ring: {red}\"Up next—an indoor meadow where the skylights never blink!\"{/}" },
    { title: "MASTER DECK SKETCH", snippet: "Crammed onto the sleeve in ballpoint: {cyan}\"FLOOR 20 = MASTER DECK. Break the capstan and EVERY stolen tape spits out at once.\"{/}" },
  ],
  5: [
    { title: "ATRIUM TURF ('94)", snippet: "Lush summer grass sprouting across white concrete beneath humming skylights. Crouch low—even the shadows walk right past." },
    { title: "MILO'S SKYLIGHT NOTE", snippet: "Milo's signature sits dry on a leaf—{red}inked six hours before either of you touched the dial.{/}" },
    { title: "OVERGROWN OVERRIDE", snippet: "The cassette burns warm in your glove. {shake}{red}Something behind the Exit TV just adjusted its tie...{/}{/}" },
  ],
  6: [
    { title: "CLOUD LEDGE", snippet: "Orange-and-lime hotel carpet ending with zero railing above blue fog. {pink}Ruffles leans tight against your boot as the crosswind howls.{/}" },
    { title: "CH-00 OUTTAKE #44", snippet: "{red}\"Mind the drop, kiddo! Milo's safe and sound... spooled tight onto Master Reel #20, commercial-free.\"{/}" },
    { title: "TERRACE KEY", snippet: "High-altitude wind whistles through the tape spools. Three reels will drop you straight into the 2AM mall dome." },
  ],
  7: [
    { title: "DEAD MALL // 2:00 AM", snippet: "Midnight beneath a blue glass roof. Glossy tiles echo every footstep while motorized escalators grind on for nobody." },
    { title: "STOREFRONT SIGNAL", snippet: "Milo bleeding through the scanlines: {gold}\"Was that Ruffles?! I heard him bark past the escalators! Keep pushing—Floor 20!\"{/}" },
    { title: "DISCO PRISM KEY", snippet: "Silver reflections dance across the cassette teeth. Feed it to the glass and move on." },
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
      snippet: `Someone's warm 1994 evening folded into magnetic snow. Feed {gold}3 Reels{/} to the Exit CRT to crack CH-00's signal lock.`,
    },
    {
      title: `MILO'S SIGNAL ECHO #${floorNum * 3 + tapeIndex + 1}`,
      snippet: `Milo's voice bleeds between two commercials: {cyan}"The Master Deck's rattling! Don't let CH-00 edit you into the reruns!"{/}`,
    },
    {
      title: `CH-00 CARRIER KEY // ${floorNum}`,
      snippet: `The Broadcaster's own frequency code—lifted right out of its broadcast booth. {gold}Jam it into the Exit TV.{/}`,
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
      text: "{wave}KSSSHH—{/} Well, well—check the monitor, folks! We've got a live studio walk-on in a {gold}very{/} loud yellow parka!",
    },
    {
      speaker: "broadcaster",
      mood: "normal",
      text: "Your pal {gold}Milo{/} was a sweetheart. Terrible posture, tremendous nostalgia. Shed half his childhood all over my damp carpet.",
    },
    {
      speaker: "broadcaster",
      mood: "sinister",
      text: "Feed {gold}3 tapes{/} into the Exit TV if you want a reunion special. Chin up, kid—the tally light's red and we don't do retakes.",
      choices: [
        {
          id: "defy_intro",
          label: "1. \"Keep talking. I'm coming for your power cord.\"",
          tag: "+DEFIANCE • +5★",
          effect: "defy_intro",
        },
        {
          id: "probe_intro",
          label: "2. \"Where is Milo? What is this place?\"",
          tag: "+SYNC • FULL LIGHT",
          effect: "probe_intro",
        },
        {
          id: "silent_intro",
          label: "3. (Say nothing. Crank the flashlight louder.)",
          tag: "+3¢ • +SPEED",
          effect: "silent_intro",
        },
      ],
    },
  ];
}

// Fired when you open the shaking cardboard box and rescue Ruffles on Floor 03!
export function getBiscuitRescueScene() {
  return [
    {
      speaker: "poodle",
      mood: "happy",
      text: "The cardboard flaps burst open—and eleven pounds of curly chocolate-and-white lightning vaults straight into your yellow parka! His red star collar tag catches your flashlight: {pink}'RUFFLES — CALL MILO.'{/}",
    },
    {
      speaker: "poodle",
      mood: "happy",
      text: "Taped inside the box lid is a torn note in Milo's handwriting: {gold}\"Hid Ruffles here when the lights blew. If you're reading this—THANK GOD. Keep him close. I'm heading up to Floor 04.\"{/}",
    },
    {
      speaker: "poodle",
      mood: "happy",
      text: "{wave}*RUFF! RUFF!*{/} Ruffles circles your boots twice, ears perked! {cyan}Tap directly on Ruffles{/} anytime to pet him (or scoop him up if the ground shakes!), and press {gold}[T]{/} for {cyan}Poodle Light + Zoomies{/}.",
    },
    {
      speaker: "broadcaster",
      mood: "sinister",
      tear: 0.65,
      text: "Aww—man's best friend, boxed up like leftovers! Your buddy {gold}Milo{/} barely slipped out of here in one piece. Follow the dog up to {cyan}Floor 04{/}—just watch your step on the sand.",
      choices: [
        {
          id: "promise_biscuit",
          label: "1. Scratch behind Ruffles's ears: \"Let's go get Milo, buddy.\"",
          tag: "+DEFIANCE • +2 TREATS",
          effect: "promise_biscuit",
        },
        {
          id: "track_scent",
          label: "2. Let Ruffles sniff Milo's flannel scrap inside the box.",
          tag: "+SYNC • +4¢ +8★",
          effect: "track_scent",
        },
      ],
    },
  ];
}

// Fired when you find YOUR BEST FRIEND MILO alive at his Signal Camp on Floor 04!
export function getMiloReunionScene(hasBiscuit, defiance = 0) {
  return [
    {
      speaker: "milo",
      mood: "shocked",
      text: "{shake}WHOA—EYES! LOWER THE FLASHLIGHT—IT'S ME! MILO!{/}\nWait... YOU actually threw on your yellow rain parka and jumped into my haunted TV after me?! You're out of your mind. I owe you ten pizzas.",
    },
    {
      speaker: "milo",
      mood: "happy",
      text: hasBiscuit
        ? "{pink}RUFFLES!!{/} You found the box I hid him in!! Oh man, look at his little red star tag—he's wagging so hard he's gonna lift off!"
        : "Wait—did you see a shaking cardboard box on Floor 03?! I had to hide Ruffles inside before the monsters cornered the breaker hall...",
    },
    {
      speaker: "milo",
      mood: "normal",
      text: "Listen—I figured out what this place is. Every floor is a dubbed 1994 home video. {red}CH-00{/} doesn't want us dead. It wants us trapped on syndication forever so nobody ever switches it off.",
    },
    {
      speaker: "milo",
      mood: "normal",
      text: defiance > 0
        ? "Caught you mouthing off to {red}The Broadcaster{/} on the intercom. Nearly choked on my Almond Water. Smash the {gold}Master Deck on Floor 20{/} and we break the tape—meet me past this desert on {cyan}Floor 05{/}."
        : "Smash the {gold}Master Deck on Floor 20{/} and every stolen memory ejects at once—you, me, Ruffles, even Gary. Meet me at the {cyan}Floor 05 Exit TV{/}.",
      choices: [
        {
          id: "milo_truth",
          label: "1. \"Why Brighton Oaks? Why our street?\"",
          tag: "LORE + FULL HEAL",
          effect: "milo_truth",
        },
        {
          id: "milo_gear",
          label: "2. \"What've you got for the next floor?\"",
          tag: "+6¢ • +12★ • +2 TREATS",
          effect: "milo_gear",
        },
        {
          id: "milo_promise",
          label: "3. \"Stay on my shoulder, Milo. Nobody gets left in reruns.\"",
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
      text: "Third tape's seated! Jamming my Walkman lead straight into the VCR—buy me {gold}14 seconds{/} and we blow past this ballroom!",
    },
    {
      speaker: "broadcaster",
      mood: "sinister",
      tear: 0.9,
      shake: 5.0,
      text: "{shake}{red}AWW, STOP IT—YOU TWO ARE BREAKING MY HEART!{/}{/}\nSkipping out before the mid-season cliffhanger? Not in my house. {red}KILL THE HOUSE LIGHTS!!{/}",
    },
  ];
}

// Fired on Floor 06 Start Room when you inspect Milo's Cracked Walkman after the LV05 Tragedy!
export function getMiloWalkmanScene() {
  return [
    {
      speaker: "tape",
      mood: "normal",
      text: "Milo's yellow Walkman lies face-down in the dark, casing split. One stubby red {red}PLAY{/} LED blinks like a heartbeat.",
    },
    {
      speaker: "milo",
      mood: "sad",
      tear: 0.55,
      text: "{wave}*KSSHH—* \"Hey... if the mic caught this, I'm still awake. It couldn't wipe me—just spooled me tight onto {gold}Reel #20{/}.\"{/}",
    },
    {
      speaker: "milo",
      mood: "normal",
      text: "\"Watch out for {pink}Ruffles{/}. Don't go quiet in the dark. Make it to {gold}Floor 20{/} and rip the cord out of the wall.\"",
    },
    {
      speaker: "poodle",
      mood: "happy",
      text: "{pink}Ruffles{/} plants all four curly paws and barks dead into the pitch black! Clipping Milo's Walkman to your belt gives {cyan}+35% Crank Speed & Full Sanity!{/}",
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
      text: "{shake}{red}OOOH, SO CLOSE, VIEWER #09!!{/}{/}\nYou really thought I'd leave the real Exit TV sitting out with a bow on it?",
    },
    {
      speaker: "broadcaster",
      mood: "sinister",
      text: "We'll be right back after these {red}BRIEF MESSAGES{/}. Call your shot:",
      choices: [
        {
          id: "fake_tv_smash",
          label: "1. Drive your boot straight through the decoy glass.",
          tag: "+DEFIANCE • +14★ • +6¢",
          effect: "fake_tv_smash",
        },
        {
          id: "fake_tv_hijack",
          label: "2. Twist its rabbit ears backward to map the whole floor.",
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
  let intro = `Floor ${String(fl).padStart(2, "0")}. Technically I've been on my fifteen-minute union break since April of '96. Nobody's sent a memo.`;
  if (fl >= 6 && fl <= 9) {
    intro = "Heard what {red}CH-00{/} pulled in the ballroom. Ugly stunt. Keep your boots moving 'til {gold}Floor 10{/}—I've been wiring a little surprise in my lunchbox.";
  } else if (state.dog && state.dog.rescued) {
    intro = "Well I'll be—that's {pink}Ruffles{/}. Little curly guy lifted half a ham-and-Swiss off my clipboard back on Floor 02. Looked me right in the eye while chewing.";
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
          label: "2. \"What's The Broadcaster's angle, Gary?\"",
          tag: "LORE + FREE COFFEE",
          effect: "gary_lore",
        },
        {
          id: "gary_leave",
          label: "3. \"Catch you two corridors down, Gary.\"",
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
    tag: "BREACH 00 → 01 // THE CARPET GIVES WAY",
    heading: "LOBBY LOCK SHATTERED!",
    speaker: "broadcaster",
    text: "Wet yellow carpet splits like wet cardboard into blinding cobalt snow right beneath your boots.\n\n{red}CH-00:{/} \"Mind the drop, kiddo—welcome to Concrete Storage! Hope you packed rain gear!\"",
    nextHook: "NEXT: LV01 HABITABLE ZONE",
  },
  1: {
    anim: "pipe_chute",
    tag: "BREACH 01 → 02 // BLOWN GRATE",
    heading: "STEAM CHUTE DROP!",
    speaker: "tape",
    text: "The Exit VCR coughs white sparks and kicks a rusted service grate off its bolts. You slide straight into a howling copper throat.\n\n{gold}MILO'S TAPE:{/} \"Red star tag clinking below the boilers. Hang on, Ruffles.\"",
    nextHook: "NEXT: LV02 PIPE DREAMS",
  },
  2: {
    anim: "distress_bark",
    tag: "BREACH 02 → 03 // BARK IN THE SNOW",
    heading: "HIGH-VOLTAGE DIVE!",
    speaker: "poodle",
    text: "Through the humming glass cuts one unmistakable, pint-sized {pink}*YIP! YIP!*{/}—bouncing off blue transformers one floor below.\n\nYou don't check the landing. You jump straight through the picture tube.",
    nextHook: "NEXT: LV03 ELECTRICAL STATION — RESCUE RUFFLES!",
  },
  3: {
    anim: "rain_trace",
    tag: "BREACH 03 → 04 // DO NOT GO ALONE",
    heading: "INTO THE WATERPARK!",
    speaker: "poodle",
    text: "{pink}Ruffles{/} sniffs the warm tape reels, sneezes once, and trots toward a humid indoor waterpark where red Japanese lettering warns: {red}\"Do not go past here alone.\"{/}\n\n{cyan}SIGNAL LOCKED:{/} Milo's jury-rigged radio is pinging across the pool deck!",
    nextHook: "NEXT: LV04 DO NOT GO ALONE — FIND MILO!",
  },
  4: {
    anim: "velvet_invite",
    tag: "BREACH 04 → 05 // LIVING TURF",
    heading: "INTO THE OVERGROWN ATRIUM!",
    speaker: "broadcaster",
    text: "Chlorine air gives way to freshly cut grass inside a stark white concrete gallery. Ceiling skylights hum overhead.\n\n{gold}MILO:{/} \"Stay low in the tall grass—and watch the Exit TV. CH-00's itching for a mid-season ambush.\"",
    nextHook: "NEXT: LV05 OVERGROWN ATRIUM — AMBUSH!",
  },
  5: {
    anim: "milo_tragedy",
    tag: "!! SIGNAL SEVERED // ATRIUM TRAGEDY !!",
    heading: "MILO TAKEN — SKYLINE DROP!",
    speaker: "broadcaster",
    text: "A blood-red REWIND bar saws across the skylights. Static lashes around Milo and drags him backward into the glass—{shake}{red}\"ARCHIVED TO REEL #20!!\"{/}{/}\n\nThe gallery wall vanishes into high-altitude blue fog. Only {pink}Ruffles{/} and Milo's cracked Walkman tumble onto the striped Cloud Terrace with you.",
    nextHook: "NEXT: LV06 CLOUD TERRACE — FIND MILO'S WALKMAN.",
  },
  6: {
    anim: "floodgate_sweep",
    tag: "BREACH 06 → 07 // GLASS DOME",
    heading: "INTO THE 2AM DEAD MALL!",
    speaker: "tape",
    text: "Overdriving the terrace TV drops you straight through a curved blue glass dome onto gleaming midnight checkerboard tile.\n\nEmpty escalators hum below hanging silver disco orbs. {pink}Ruffles{/} barks once—and the echo rolls across ten empty storefronts.",
    nextHook: "NEXT: LV07 DEAD MALL // 2AM",
  },
  10: {
    anim: "gary_jammer",
    tag: "BREACH 10 → 11 // GARY'S JAMMER",
    heading: "2:17 AM ARCADE BREACH!",
    speaker: "gary",
    text: "{gold}GARY{/} jams his brass master key straight into the golden prize cabinet—showering the cosmic Saturn carpet in sparks!\n\n\"Go get your kid back. I'll wedge this playplace door open with a folding chair. Don't tell HR I broke a sweat.\"",
    nextHook: "NEXT: LV11 BALL-PIT LABYRINTH — TEN FLOORS TO MILO!",
  },
  15: {
    anim: "core_breach",
    tag: "BREACH 15 → 16 // MASK CRACKED",
    heading: "FINAL ACT!",
    speaker: "broadcaster",
    text: "{red}THE BROADCASTER'S{/} studio smile finally snaps into jagged crimson snow: {shake}\"STOP BREAKING MY SHELVES! Out there, people get old and forget November!\"{/}\n\nGravity tilts sideways. Five floors left.",
    nextHook: "NEXT: LV16–LV20 — FINAL PUSH FOR MILO!",
  },
  20: {
    anim: "master_shatter",
    tag: "★ MASTER DECK SHATTERED // MILO FREED ★",
    heading: "FLOOR 20 CONQUERED!",
    speaker: "milo",
    text: "The Master Deck detonates in cyan-gold phosphor! Magnetic ribbon unspools like ticker tape—and {gold}Milo{/} skids straight into {pink}Ruffles's{/} airborne tackles!\n\n{gold}MILO:{/} \"WE BROKE THE LOCK! All 99 channels are wide open—and CH-00's last {red}True Core{/} bolted down to {gold}Floor 99{/}!\"",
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
        ? "You rip the True Core cassette straight out of Channel EXT3 with both hands! Warm, dry living-room shag greets your sneakers. Milo laughs till he coughs while Ruffles claims the whole couch—and past the glass, Brighton Oaks Blvd glows quiet and real at dusk."
        : "The 99th reel coasts gently to a click. Every stolen evening settles back onto its shelf. Milo, Gary, and Ruffles step out into a cool November twilight in 1994—and the living-room Trinitron finally goes dark.",
      nextHook: "THANK YOU FOR PLAYING BACKROOMED ★",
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
  "VHS TRACK 01 [MILO'S LOG]: \"If this plays, the living-room TV is still chewing on EXT3. Do NOT trust anything down here that smiles with all its teeth.\"",
  "VHS TRACK 02 [SPINE: 'DO NOT ERASE']: \"Counted forty-two green EXIT signs on Floor 01. Not two of them agree on where north is.\"",
  "VHS TRACK 03 [STATIC BREAK]: \"Gary left his Spring Boots and Sonic Amp down in the boiler halls. Grab 'em—he wasn't using 'em anyway.\"",
  "VHS TRACK 04 [PAWPRINTS ON LABEL]: \"Ruffles found you first! Thank god—follow that stubborn nose up to Floor 04, I'm camped in the rain!\"",
  "VHS TRACK 05 [1994-11-14 02:14 AM]: \"Every three Memory Reels we cram into an Exit TV burns through a layer of CH-00's signal. See you at the Hotel.\"",
  "VHS TRACK 06 [SIGNAL SEVERED]: \"CH-00 wound Milo into Master Reel #20 and killed the grid. Keep Ruffles tight to your heel in the dark.\"",
  "VHS TRACK 07 [LOW BATTERY]: \"Whatever's pacing the blackout hall isn't breathing. It's CH-00 replaying borrowed voices off spliced tape.\"",
  "VHS TRACK 08 [SALT ON THE LENS]: \"Navarre Beach?! White sugar sand, emerald water... The Broadcaster cut our best August straight into the flood.\"",
  "VHS TRACK 09 [ECHOING DRIP]: \"Wet Post-it wedged in a stalagmite: 'GARY'S GOT A JAMMER ON FLOOR 10. KEEP WALKING.'\"",
  "VHS TRACK 10 [PORCH LIGHTS]: \"Every porch light on Floor 09 clicks on the second you blink. Keep your shoulders square toward the wheat field.\"",
  "VHS TRACK 11 [HALFWAY BREACH]: \"Gary shorted the Harvest Repeater! The tracking bar just went gold—CH-00's voice is finally shaking.\"",
  "VHS TRACK 12 [ROOFTOP PAYPHONE]: \"Payphones down here still ring 1994. Marco's Pizza is STILL circling Brighton Oaks looking for House #4.\"",
  "VHS TRACK 13 [BLEACHED ROOM]: \"Floor 12 tried to scrub our colors clean like an erased rental. Good thing yellow hazmat refuses to shut up.\"",
  "VHS TRACK 14 [HALLWAY 13B]: \"Milo's whisper bleeding off the intercom: 'Whole rack's rattling up here! Six floors to the Master Deck!'\"",
  "VHS TRACK 15 [TAPE SPLICE]: \"Your suit's Chrono Coil is locked to the VCR clock. CH-00's late-night patter is starting to skip.\"",
  "VHS TRACK 16 [CORE BREACHED]: \"Orbital relay cracked! The Broadcaster finally dropped the talk-show grin. Five floors to Milo.\"",
  "VHS TRACK 17 [SIDEWAYS GRAVITY]: \"Left is ceiling, ceiling is beige, and a rubber duck just tore past at forty miles an hour. EXT3 is coming unstitched.\"",
  "VHS TRACK 18 [STEEL DECK]: \"The 60-hertz buzz is thinning out. If you hold your breath, you can almost hear real November rain on a windowpane.\"",
  "VHS TRACK 19 [WAX CRAYON]: \"Someone drew a yellow parka, Milo, and a tiny curly poodle on the foam wall: 'ALMOST HOME.'\"",
  "VHS TRACK 20 [DUSTY TRUNK]: \"This is it. Floor 20—The Master Deck. Jam all three reels, outlast CH-00's blackout, and pull Milo out of the glass.\"",
  "VHS TRACK 21 [MASTER TAPE SYNCED ★]: \"MILO IS OUT! All 99 channels just swung open—hunt CH-00's True Core on Floor 99 and kill the signal for good.\"",
];

export const TERMINAL_LOGS = [
  "* MAINTENANCE NOTE (GARY): Three stolen Memory Reels override the Exit TV.\n  Please stop trying to feed ham sandwiches into the cassette slot.",
  "* MILO'S LOG #01: {red}The Broadcaster{/} calls itself 'CH-00'. Builds every floor out of stolen 1994 home movies—and {pink}Ruffles{/} bolted straight down into Floor 03!",
  "* HALLWAY CONDUCT: No running. No yelling. No bowling swivel chairs into interdimensional stalkers.\n  (You plan to violate all three before lunch.)",
  "* POST-IT ON GLASS:\n  \"Flashlight straight into their eyes. Whatever lives in the static hates a clean beam.\"",
  "* FACILITIES MEMO #41: Whoever dropped a squeaky rubber duck in Corridor B—\n  leave it. Even the Bacteria stops mid-sprint to stare at it.",
  "* MILO'S LOG #02: I tried dubbing our home movie of {gold}Brighton Oaks Blvd{/} onto Tape 00.\n  CH-00 swallowed the whole cul-de-sac, five bicycles, and a very rude bear.",
  "* CLIPBOARD ENTRY: \"Inspected carpet. Still wet.\n  Still smells like a middle-school library that flooded in 1989.\"",
  "* ALMOND-MATIC DECAL: \"Accepts Brass Tokens. Dispenses chilled fizz,\n  tactical waterfowl, and unlicensed VHS mods that void your warranty.\"",
  "* SHARPIE ON DRYWALL:\n  \"Can't reach the high Silo catwalk? Grab Gary's {gold}Spring Boots{/} off Floor 01.\"",
  "* MILO'S WARNING: \"Watch for {red}DECOY EXIT TVs{/} bleeding crimson snow! That's CH-00 setting up a camera trap.\"",
  "* INTERCOM STATIC: \"Floors 03, 06, 07, and every third floor down auto-save a Checkpoint.\n  Your tape deck also bookmarks the exact room you're standing in.\"",
  "* PEELING MASKING TAPE:\n  \"Ignore voices calling from the next doorway. The Mimic collects sentences like stray change.\"",
  "* MILO'S LOG #03: \"Sweep your flashlight over blank floor tiles.\n  I chalked invisible {cyan}UV switches{/} all over these rooms—hold the beam till they sing.\"",
  "* TICKET STUB: \"Cash pink ★ Tickets in the Pause or Title Shop.\n  Permanent gear survives every tape wipe.\"",
  "* FOLDED NOTE (BRIGHTON OAKS): \"Heard 8-bit synth leaking through a wall off Brighton Oaks.\n  Cracked the door, met a 6-foot Evangelion standee, quietly shut it again.\"",
  "* PAYPHONE STICKER: \"If a rotary phone is ringing down here, ALWAYS pick up.\n  Half the time 1994 drops quarters straight into the coin return.\"",
  "* MILO'S LOG #04: \"Floors 05, 10, 15, and 20 trip a {red}Broadcaster Lockdown{/}.\n  Don't turtle—keep moving, pulse everything, and outlast the red timer.\"",
  "* DAMP RECIPE CARD: \"Almond Water: 80% cool nostalgia, 15% municipal mystery,\n  5% whatever keeps your head straight under buzzing tubes.\"",
  "* POODLE CARE CARD: \"Once rescued, tap [E] near {pink}Ruffles{/} to give him scritches.\n  Steadies your nerves—and half the time he kicks up stray Brass Tokens.\"",
  "* FINAL POST-IT (MILO): \"Break the {gold}Master Deck on Floor 20{/} to snap CH-00's hold—and tell Ruffles he's the bravest eleven pounds in all 99 floors.\"",
];

export const POODLE_RESCUE_STORY =
  "* Eleven pounds of curly chocolate-and-white fur (red star tag: 'RUFFLES') rockets straight into your arms!\n* He immediately buries his snout in your treat pocket. Ah—THAT'S who those peanut-butter bones were for! [T]";

export const MYSTERIOUS_TREAT_LINES = [
  "* Found a {gold}Mysterious Dog Treat{/}.\n  Warm peanut-butter smell. Somebody left breadcrumbs for a very small friend...",
  "* Another {gold}Mysterious Dog Treat{/}.\n  Milo's handwriting on the Ziploc: {pink}'FOR RUFFLES — HANDS OFF, GARY.'{/}",
  "* {gold}Mysterious Dog Treat{/} pocketed.\n  Your yellow parka now rattles like an off-brand maraca.",
  "* {gold}Mysterious Dog Treat{/}.\n  Suspiciously gourmet. Definitely reserved for a curly legend down on Floor 03.",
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
