// 99-Level Backrooms Wiki (Cluster I) Catalog, Lore-Accurate Rules & Whimsy System
// Inspired by backrooms-wiki.wikidot.com/normal-levels-i (Levels 00..99).
// Every level has its own palette variation, ambient soundscape, musical mode,
// architectural identity, whimsical particle motif, and lore-accurate level rule!

export const THEME_FAMILIES = {
  LOBBY: "lobby",             // Level 00: damp mono-yellow carpet, fluorescent grids, L-partitions
  POOLROOMS: "poolrooms",     // Level 37: Sublimity — luminous ceramic tiles & calming turquoise pools
  COURTYARD: "courtyard",     // Glossy pastel checkers, skylights & uplighted palms
  MOONLIT: "moonlit",         // Level 07/97: Thalassophobia & Lighthouse — deep ocean caustics & amber doors
  PIPES: "pipes",             // Level 02/03: Pipe Dreams & Electrical Station — steam vents & conduits
  HOTEL: "hotel",             // Level 05: Terror Hotel — 1920s crimson damask, chandeliers & shifting armchairs
  LIGHTS_OUT: "lights_out",   // Level 06/08: pitch blackout & subterranean caves
  OFFICE: "office",           // Level 01/04: Habitable Zone & Abandoned Office — cubicles, crates & water coolers
  PLAYPLACE: "playplace",     // Level 18/94: Memories & Motion — childhood crayon playroom & stop-motion hills
  ARCADE: "arcade",           // Level 39/40: Roller Rockin' Pizza & Neon Arcade — 80s star carpet & CRT cabinets
  SUBURBS: "suburbs",         // Level 09/11: Darkened Suburbs & Endless City — twilight asphalt & streetlamps
  MEADOW: "meadow",           // Level 10: Bumper Crop — golden swaying wheat fields, dirt paths & warm sunbeams
  GLITCH_VOID: "glitch_void", // Level 92/99: chromatic static threshold where all memories converge
};

export const LEVEL_RULES = {
  DRIFT: { id: "drift", label: "RULE: FLUORESCENT DRIFT", desc: "L-shaped damp partitions & buzzing light pools" },
  SUPPLY_DROPS: { id: "supply", label: "RULE: SUPPLY CRATES", desc: "Extra almond water & batteries; brief power flickers" },
  STEAM_VENTS: { id: "steam", label: "RULE: HOT STEAM PIPES", desc: "Pressurized steam jets & vertical silo shafts" },
  HIGH_VOLTAGE: { id: "voltage", label: "RULE: HIGH VOLTAGE", desc: "Static arcs charge your crank flashlight 30% faster" },
  QUIET_SANCTUARY: { id: "quiet", label: "RULE: QUIET OFFICE", desc: "Calmer hum cuts ambient sanity drain by 45%" },
  SHIFTING_HOTEL: { id: "shifting", label: "RULE: SHIFTING HALLS", desc: "1920s armchairs glide silently behind your back" },
  TOTAL_BLACKOUT: { id: "blackout", label: "RULE: TOTAL BLACKOUT", desc: "Zero ambient light — rely on crank beam, pulse & pup" },
  DEEP_WATER: { id: "ocean", label: "RULE: THALASSOPHOBIA", desc: "Wide flooded ocean halls — dash across dark channels" },
  SUNLIT_CALM: { id: "sunlit", label: "RULE: SUNLIT WHEAT", desc: "Warm golden breeze gently restores your sanity" },
  SUBLIME_WATERS: { id: "sublime", label: "RULE: SUBLIME WATER", desc: "Warm poolroom water heals sanity while slowing steps" },
  MOTION_CYCLE: { id: "motion", label: "RULE: DAY / NIGHT MOTION", desc: "Sunny stop-motion day flips to eerie silent night!" },
  LIGHTHOUSE_BEAM: { id: "lighthouse", label: "RULE: LIGHTHOUSE SWEEP", desc: "A giant golden searchlight sweeps across the dark sea" },
  MEMORY_SCALE: { id: "scale", label: "RULE: CHILDHOOD SCALE", desc: "Whimsical size-shift prisms & plush secrets abound" },
  NEON_OVERDRIVE: { id: "neon", label: "RULE: ARCADE FEVER", desc: "80s blacklight cabinets boost movement & VHS shimmer" },
  SIGNAL_COLLAPSE: { id: "collapse", label: "RULE: TAPE ROT", desc: "Chromatic static bends perspective near the finale" },
  // LV04 Tremors Parody + 11 Custom Reference Level Rules (LV05–LV15)
  TREMORS_GULCH: { id: "tremors_gulch", label: "RULE: FLOOR IS LAVA // GRABOIDS", desc: "Sand vibrations summon burrowing Graboids! Hop on boulders, pick up scared Ruffles & bomb the Exit Nest (3 TNT)!" },
  BUDDY_WATERPARK: { id: "buddy_waterpark", label: "RULE: DO NOT GO ALONE", desc: "Stay near Ruffles or floating pink pool tubes—bump tubes to send them gliding faster!" },
  INDOOR_LAWN: { id: "indoor_lawn", label: "RULE: LIVING TURF STEALTH", desc: "Tall indoor grass hides you from monsters; ceiling skylights recharge your beam!" },
  SKY_CROSSWIND: { id: "sky_crosswind", label: "RULE: SKYLINE CROSSWIND", desc: "Howling fog gales sweep the unguarded ledge—use pillars or blow monsters off!" },
  DEAD_MALL_2AM: { id: "dead_mall", label: "RULE: 2AM ESCALATOR ATRIUM", desc: "Ride motorized escalator lanes & pulse silver disco orbs for 360° prism blinds!" },
  MIST_WAVEPOOL: { id: "mist_wavepool", label: "RULE: WAVE POOL SURGE", desc: "Tidal waves sweep giant inflatable tubes—pulse tubes into monsters like bumpers!" },
  PASTEL_FOAM: { id: "pastel_foam", label: "RULE: COTTON-CANDY FOAM", desc: "Swirling pink foam slows steps—Pulse or Dash through banks to uncover hidden loot!" },
  ARCADE_1999: { id: "arcade_1999", label: "RULE: 2:17 AM FREE PLAY", desc: "Pulse lit 1999 cabinets for neon laser lanes; watch the folding chair behind you!" },
  BALLPIT_LURK: { id: "ballpit_lurk", label: "RULE: BALL-PIT LABYRINTH", desc: "Shine light on rippling ball-pit lurkers & zip across rooms in yellow play-tubes!" },
  LAZY_RIVER: { id: "lazy_river", label: "RULE: LAZY RIVER CURRENT", desc: "Surf winding pastel river currents & pulse glowing wall aquariums to shock waters!" },
  WATERFALL_CHUTES: { id: "waterfall_chutes", label: "RULE: TRIPLE CHUTE DELUGE", desc: "Bait monsters under giant cyan waterfall chutes; stay dry on rainbow surf stairs!" },
  YELLOW_RAPIDS: { id: "yellow_rapids", label: "RULE: DARK-TUNNEL RAPIDS", desc: "Ride your crimson inflatable raft, hit GREEN tunnel lights & light up blackout arches!" },
};

// Iconic Wikidot Normal Levels I — ALL first 20 levels (LV00..LV19) individually crafted
// with distinct color palettes, architectural layouts, 2D platformer room styles, and entity rosters!
const ICONIC_LEVELS = {
  0: {
    name: "THE LOBBY",
    theme: THEME_FAMILIES.LOBBY,
    rule: LEVEL_RULES.DRIFT,
    whimsy: "dust_sunbeams",
    layoutArchetype: "lobby_maze",
    siloStyle: "warehouse_racks",
    siloLayout: "zigzag_racks",
    entities: ["duller", "skitter", "smudge"],
    whisper: "FLOOR 00 // THE LOBBY\nWet yellow carpet, buzzing lights. Find 3 VHS tapes for the Exit TV.",
  },
  1: {
    name: "HABITABLE ZONE",
    theme: THEME_FAMILIES.OFFICE,
    rule: LEVEL_RULES.SUPPLY_DROPS,
    whimsy: "dust_motes",
    layoutArchetype: "warehouse_bays",
    siloStyle: "warehouse_racks",
    siloLayout: "twin_silo",
    entities: ["hound", "skitter", "smudge"],
    paletteOverride: {
      outerBg: "#0d0f14", wallTop: "#6f7782", wallFace: "#4c535e", wallTrim: "#d6a438", wallDark: "#242830",
      floorA: "#8a9099", floorB: "#767c86", floorC: "#9da3ac", grout: "rgba(26,30,38,0.34)",
      ambient: "rgba(195, 214, 232, 0.08)", furnitureStyle: "train_bench",
    },
    whisper: "FLOOR 01 // HABITABLE ZONE\nConcrete storage bays. Rumor says Gary left his Spring Boots in here.",
  },
  2: {
    name: "PIPE DREAMS",
    theme: THEME_FAMILIES.PIPES,
    rule: LEVEL_RULES.STEAM_VENTS,
    whimsy: "steam_wisps",
    siloHeavy: true,
    layoutArchetype: "pipe_tunnels",
    siloStyle: "pipe_silo",
    siloLayout: "twin_silo",
    entities: ["smiler", "hound", "phantom"],
    paletteOverride: {
      outerBg: "#120a08", wallTop: "#8c4a2e", wallFace: "#592b1a", wallTrim: "#e09c44", wallDark: "#26110a",
      floorA: "#4a4340", floorB: "#3b3432", floorC: "#5c524d", grout: "rgba(18,12,10,0.42)",
      ambient: "rgba(255, 148, 86, 0.09)",
    },
    whisper: "FLOOR 02 // PIPE DREAMS\nHot steam pipes and tall climbing shafts. Keep an eye out for the Sonic Amp upgrade.",
  },
  3: {
    name: "ELECTRICAL STATION",
    theme: THEME_FAMILIES.PIPES,
    rule: LEVEL_RULES.HIGH_VOLTAGE,
    whimsy: "electric_sparks",
    layoutArchetype: "generator_hall",
    siloStyle: "pipe_silo",
    siloLayout: "split_towers",
    entities: ["hound", "smiler", "smudge"],
    paletteOverride: {
      outerBg: "#080d16", wallTop: "#445e7a", wallFace: "#2b3e54", wallTrim: "#52e4ff", wallDark: "#141e2c",
      floorA: "#4e5663", floorB: "#3e4652", floorC: "#5e6878", grout: "rgba(28,198,255,0.22)",
      doorGlow: "#7ef6ff", ambient: "rgba(74, 206, 255, 0.10)",
    },
    whisper: "FLOOR 03 // ELECTRICAL STATION\nCheckpoint saved! High voltage charges your light faster. Someone's whimpering nearby...",
  },
  4: {
    name: "PERFECTION VALLEY",
    theme: THEME_FAMILIES.MEADOW,
    rule: LEVEL_RULES.TREMORS_GULCH,
    whimsy: "dust_motes",
    layoutArchetype: "suburb_lanes",
    siloStyle: "warehouse_racks",
    siloLayout: "zigzag_racks",
    entities: ["hound", "skitter", "wretch"],
    paletteOverride: {
      outerBg: "#1b120a", wallTop: "#c88d58", wallFace: "#945f36", wallTrim: "#e8b468", wallDark: "#3a2212",
      floorA: "#cfa068", floorB: "#be8f58", floorC: "#dcb27c", grout: "rgba(84,48,22,0.22)",
      doorGlow: "#ffaa48", ambient: "rgba(255, 198, 128, 0.10)", furnitureStyle: "boulder",
    },
    whisper: "FLOOR 04 // PERFECTION VALLEY\nThe desert sand listens! Hop across boulders, pick up scared Ruffles when Graboids rumble, & grab 3 Dynamite Bundles to blow open the Exit Nest!",
  },
  5: {
    name: "DO NOT GO ALONE",
    theme: THEME_FAMILIES.POOLROOMS,
    rule: LEVEL_RULES.BUDDY_WATERPARK,
    whimsy: "bubbles",
    layoutArchetype: "courtyard_plaza",
    siloStyle: "aquatic_tower",
    siloLayout: "grand_atrium",
    entities: ["faceling", "duller", "skitter"],
    paletteOverride: {
      outerBg: "#0a1212", wallTop: "#b8ad8e", wallFace: "#7b8a88", wallTrim: "#5282aa", wallDark: "#243436",
      floorA: "#4c7f7c", floorB: "#447372", floorC: "#5c928e", grout: "rgba(18,42,44,0.34)",
      doorGlow: "#ff9cc4", ambient: "rgba(130, 212, 198, 0.10)", furnitureStyle: "pool_lounger",
    },
    whisper: "FLOOR 05 // DO NOT GO ALONE\nRed Japanese lettering on the waterpark pillar warns against walking solo. Stay near Ruffles & bump the lazy-river pink pool tubes!",
  },
  6: {
    name: "OVERGROWN ATRIUM",
    theme: THEME_FAMILIES.OFFICE,
    rule: LEVEL_RULES.INDOOR_LAWN,
    whimsy: "wheat_pollen",
    layoutArchetype: "cubicle_grid",
    siloStyle: "warehouse_racks",
    siloLayout: "grand_atrium",
    entities: ["faceling", "phantom", "hound"],
    paletteOverride: {
      outerBg: "#0d120c", wallTop: "#cfd4c8", wallFace: "#9ea698", wallTrim: "#eef4e4", wallDark: "#384236",
      floorA: "#7c7e74", floorB: "#73766c", floorC: "#487c2e", grout: "rgba(32,38,30,0.22)",
      doorGlow: "#d8ffb8", ambient: "rgba(174, 218, 152, 0.09)", furnitureStyle: "train_bench",
    },
    whisper: "FLOOR 06 // OVERGROWN ATRIUM\nLush emerald grass carpeting a stark white gallery. Crouch in tall turf to hide—stand under ceiling skylights to recharge!",
  },
  7: {
    name: "CLOUD TERRACE",
    theme: THEME_FAMILIES.HOTEL,
    rule: LEVEL_RULES.SKY_CROSSWIND,
    whimsy: "dust_motes",
    layoutArchetype: "chasm_bridges",
    siloStyle: "hotel_atrium",
    siloLayout: "zigzag_racks",
    entities: ["smiler", "wretch", "duller"],
    paletteOverride: {
      outerBg: "#1a2234", wallTop: "#524c48", wallFace: "#2a282c", wallTrim: "#9cb8de", wallDark: "#14161e",
      floorA: "#7fa438", floorB: "#d46428", floorC: "#4e3468", grout: "rgba(18,14,24,0.28)",
      doorGlow: "#b8dcff", ambient: "rgba(148, 186, 232, 0.11)",
    },
    whisper: "FLOOR 07 // CLOUD TERRACE\nStriped hotel carpet opening straight onto a high-altitude fog drop. Duck behind pillars when the skyline crosswind howls!",
  },
  8: {
    name: "DEAD MALL // 2AM",
    theme: THEME_FAMILIES.MOONLIT,
    rule: LEVEL_RULES.DEAD_MALL_2AM,
    whimsy: "neon_sparks",
    layoutArchetype: "courtyard_plaza",
    siloStyle: "hotel_atrium",
    siloLayout: "split_towers",
    entities: ["faceling", "smiler", "phantom"],
    paletteOverride: {
      outerBg: "#080e16", wallTop: "#4e6478", wallFace: "#2b3b4c", wallTrim: "#7ec8ee", wallDark: "#121a24",
      floorA: "#8e9694", floorB: "#2b3844", floorC: "#7a8584", grout: "rgba(120,206,248,0.20)",
      doorGlow: "#9ee8ff", ambient: "rgba(74, 156, 218, 0.11)",
    },
    whisper: "FLOOR 08 // DEAD MALL // 2AM\nMidnight beneath a blue glass dome. Ride the motorized escalators and Pulse silver disco orbs to blind the dark!",
  },
  9: {
    name: "MIST WAVE POOL",
    theme: THEME_FAMILIES.POOLROOMS,
    rule: LEVEL_RULES.MIST_WAVEPOOL,
    whimsy: "steam_wisps",
    layoutArchetype: "ocean_piers",
    siloStyle: "aquatic_tower",
    siloLayout: "split_towers",
    entities: ["hound", "smudge", "wretch"],
    paletteOverride: {
      outerBg: "#0d1418", wallTop: "#5e6864", wallFace: "#3e4846", wallTrim: "#d8e4c8", wallDark: "#1a2224",
      floorA: "#284c7c", floorB: "#224370", floorC: "#38649c", grout: "rgba(180,224,242,0.22)",
      doorGlow: "#ffe868", ambient: "rgba(164, 194, 188, 0.14)", furnitureStyle: "pool_tube",
    },
    whisper: "FLOOR 09 // MIST WAVE POOL\nThick chlorine fog beneath glowing ceiling grids. Ride tidal surges & launch giant inflatable tubes into monsters!",
  },
  10: {
    name: "PASTEL STACKS",
    theme: THEME_FAMILIES.SUBURBS,
    rule: LEVEL_RULES.PASTEL_FOAM,
    whimsy: "petals",
    layoutArchetype: "suburb_lanes",
    siloStyle: "whimsy_climb",
    siloLayout: "zigzag_racks",
    entities: ["faceling", "hound", "phantom"],
    paletteOverride: {
      outerBg: "#282e46", wallTop: "#f4a4d2", wallFace: "#9ce4c8", wallTrim: "#ffffff", wallDark: "#5e4664",
      floorA: "#9ce4c8", floorB: "#f4b2d8", floorC: "#e8fff4", grout: "rgba(255,255,255,0.28)",
      doorGlow: "#ffb4e8", ambient: "rgba(255, 198, 232, 0.11)",
    },
    whisper: "FLOOR 10 // PASTEL STACKS\nPink and mint Victorian houses stacked into the sky. Pulse or Phase-Dash through overflowing cotton-candy foam!",
  },
  11: {
    name: "COSMIC ARCADE '99",
    theme: THEME_FAMILIES.ARCADE,
    rule: LEVEL_RULES.ARCADE_1999,
    whimsy: "neon_sparks",
    layoutArchetype: "scifi_corridor",
    siloStyle: "whimsy_climb",
    siloLayout: "grand_atrium",
    entities: ["duller", "smiler", "phantom"],
    paletteOverride: {
      outerBg: "#09070f", wallTop: "#3c2848", wallFace: "#241830", wallTrim: "#ffb848", wallDark: "#120b18",
      floorA: "#14111d", floorB: "#1a1526", floorC: "#241d34", grout: "rgba(255,108,212,0.20)",
      doorGlow: "#ffe268", ambient: "rgba(255, 168, 86, 0.09)", furnitureStyle: "arcade",
    },
    whisper: "FLOOR 11 // COSMIC ARCADE '99 (AM 2:17)\nSaturn planets on black carpet, twin glowing cabinets—Pulse lit machines for neon lasers & don't turn your back on the chair!",
  },
  12: {
    name: "BALL-PIT LABYRINTH",
    theme: THEME_FAMILIES.PLAYPLACE,
    rule: LEVEL_RULES.BALLPIT_LURK,
    whimsy: "crayon_stars",
    layoutArchetype: "playplace_fort",
    siloStyle: "whimsy_climb",
    siloLayout: "split_towers",
    entities: ["skitter", "hound", "smudge"],
    paletteOverride: {
      outerBg: "#0d0a12", wallTop: "#d4b42c", wallFace: "#2c5ea8", wallTrim: "#d83842", wallDark: "#181422",
      floorA: "#c83842", floorB: "#2e64b8", floorC: "#329656", grout: "rgba(10,8,16,0.34)",
      doorGlow: "#ffe848", ambient: "rgba(255, 206, 92, 0.08)",
    },
    whisper: "FLOOR 12 // BALL-PIT LABYRINTH\nClosed after-hours playplace. Shine your flashlight on moving ball-pit ripples & zip through yellow Play-Tubes!",
  },
  13: {
    name: "PASTEL LAZY RIVER",
    theme: THEME_FAMILIES.COURTYARD,
    rule: LEVEL_RULES.LAZY_RIVER,
    whimsy: "bubbles",
    layoutArchetype: "courtyard_plaza",
    siloStyle: "aquatic_tower",
    siloLayout: "twin_silo",
    entities: ["faceling", "duller", "skitter"],
    paletteOverride: {
      outerBg: "#121a1c", wallTop: "#e6a8ba", wallFace: "#88c2b4", wallTrim: "#ffffff", wallDark: "#38524e",
      floorA: "#d97a7e", floorB: "#84c4b4", floorC: "#f4d2dc", grout: "rgba(255,255,255,0.24)",
      doorGlow: "#7ef6ff", ambient: "rgba(154, 232, 224, 0.11)", furnitureStyle: "pool_tube",
    },
    whisper: "FLOOR 13 // PASTEL LAZY RIVER\nGlossy pink-and-mint tile beneath plastic palms. Ride the winding river current & Pulse the wall aquarium!",
  },
  14: {
    name: "CASCADE CONCOURSE",
    theme: THEME_FAMILIES.POOLROOMS,
    rule: LEVEL_RULES.WATERFALL_CHUTES,
    whimsy: "bubbles",
    layoutArchetype: "ocean_piers",
    siloStyle: "aquatic_tower",
    siloLayout: "zigzag_racks",
    entities: ["smiler", "wretch", "phantom"],
    paletteOverride: {
      outerBg: "#1c121c", wallTop: "#e69eb6", wallFace: "#be7692", wallTrim: "#68e6ff", wallDark: "#4a2438",
      floorA: "#d694ac", floorB: "#c6829c", floorC: "#8ae8f4", grout: "rgba(116,238,255,0.24)",
      doorGlow: "#ff9ce4", ambient: "rgba(255, 152, 214, 0.12)", furnitureStyle: "pool_lounger",
    },
    whisper: "FLOOR 14 // CASCADE CONCOURSE\nPink marble & roaring cyan waterfall chutes. Lure monsters beneath overhead pipes & catch your breath on the rainbow stairs!",
  },
  15: {
    name: "YELLOW RAPIDS",
    theme: THEME_FAMILIES.LOBBY,
    rule: LEVEL_RULES.YELLOW_RAPIDS,
    whimsy: "bubbles",
    layoutArchetype: "pipe_tunnels",
    siloStyle: "pipe_silo",
    siloLayout: "grand_atrium",
    entities: ["hound", "smiler", "wretch"],
    paletteOverride: {
      outerBg: "#14140a", wallTop: "#b8b448", wallFace: "#8c8a2c", wallTrim: "#44ff82", wallDark: "#383612",
      floorA: "#7c7c40", floorB: "#707238", floorC: "#96984e", grout: "rgba(220,248,210,0.24)",
      doorGlow: "#68ff9e", ambient: "rgba(218, 224, 96, 0.10)", furnitureStyle: "pool_tube",
    },
    whisper: "FLOOR 15 // YELLOW RAPIDS\nFlooded lime-yellow Backrooms tunnels! Steer your crimson raft through GREEN signal lights & light up blackout arches!",
  },
  16: {
    name: "ALTERED TOPOGRAPHY",
    theme: THEME_FAMILIES.GLITCH_VOID,
    rule: LEVEL_RULES.MEMORY_SCALE,
    whimsy: "void_embers",
    layoutArchetype: "chasm_bridges",
    siloStyle: "cavern_shaft",
    siloLayout: "grand_atrium",
    entities: ["smudge", "wretch", "duller"],
    paletteOverride: {
      outerBg: "#100c14", wallTop: "#7c5e8a", wallFace: "#523d5e", wallTrim: "#ffb84c", wallDark: "#211629",
      floorA: "#584f63", floorB: "#463e52", floorC: "#6c6178", grout: "rgba(255,186,92,0.24)",
      doorGlow: "#ffca66", ambient: "rgba(196, 132, 255, 0.10)",
    },
    whisper: "level 16 // altered topography\nshifting cliffs & impossible indoor geometry — expect sudden pits & perspective pads",
  },
  17: {
    name: "THE CARRIER",
    theme: THEME_FAMILIES.PIPES,
    rule: LEVEL_RULES.DEEP_WATER,
    whimsy: "steam_wisps",
    siloHeavy: true,
    layoutArchetype: "carrier_deck",
    siloStyle: "warehouse_racks",
    siloLayout: "split_towers",
    entities: ["duller", "skitter", "hound"],
    paletteOverride: {
      outerBg: "#0a0e12", wallTop: "#647686", wallFace: "#42505c", wallTrim: "#f5c43d", wallDark: "#1d242c",
      floorA: "#4b555e", floorB: "#3d464f", floorC: "#5c6770", grout: "rgba(255,212,78,0.24)",
      waterBase: "#245870", waterDeep: "#102c3d", doorGlow: "#ffe27a", ambient: "rgba(148, 198, 224, 0.08)",
    },
    whisper: "level 17 // the carrier\nflooded steel bulkheads aboard a colossal indoor aircraft carrier — mind the deck gaps",
  },
  18: {
    name: "MEMORIES",
    theme: THEME_FAMILIES.PLAYPLACE,
    rule: LEVEL_RULES.MEMORY_SCALE,
    whimsy: "crayon_stars",
    layoutArchetype: "playplace_fort",
    siloStyle: "whimsy_climb",
    siloLayout: "zigzag_racks",
    entities: ["faceling", "phantom", "skitter"],
    whisper: "level 18 // memories\ndrawn in childhood crayon — climb jungle-gym tubes & look for the plush dino!",
  },
  19: {
    name: "ATTIC FLOORBOARDS",
    theme: THEME_FAMILIES.HOTEL,
    rule: LEVEL_RULES.TOTAL_BLACKOUT,
    whimsy: "dust_motes",
    layoutArchetype: "attic_rafters",
    siloStyle: "hotel_atrium",
    siloLayout: "twin_silo",
    entities: ["wretch", "smudge", "hound"],
    paletteOverride: {
      outerBg: "#0f0a06", wallTop: "#7a5332", wallFace: "#52351e", wallTrim: "#d9a25f", wallDark: "#24160b",
      floorA: "#6e4c2e", floorB: "#5b3d24", floorC: "#825b38", grout: "rgba(22,12,6,0.44)",
      doorGlow: "#ffbe6b", ambient: "rgba(255, 178, 92, 0.08)", darkness: 0.64, furnitureStyle: "crate",
    },
    whisper: "level 19 // attic floorboards\ncreaking cedar planks & dusty rafters — brittle boards hide wretches below",
  },
  20: {
    name: "WAREHOUSE 20",
    theme: THEME_FAMILIES.OFFICE,
    rule: LEVEL_RULES.SUPPLY_DROPS,
    whimsy: "dust_motes",
    layoutArchetype: "warehouse_bays",
    siloStyle: "warehouse_racks",
    siloLayout: "zigzag_racks",
    entities: ["hound", "skitter", "duller"],
    paletteOverride: {
      outerBg: "#110f0c", wallTop: "#8a785c", wallFace: "#61533f", wallTrim: "#ffd052", wallDark: "#2b241a",
      floorA: "#7d7466", floorB: "#6b6357", floorC: "#8f8576", grout: "rgba(24,20,14,0.34)",
      doorGlow: "#ffe28a", ambient: "rgba(242, 206, 138, 0.08)", furnitureStyle: "crate",
    },
    whisper: "FLOOR 20 // WAREHOUSE 20\nSky-high timber pallets and supply crates. Watch the shadows between aisles.",
  },
  21: {
    name: "NUMBERED DOORS",
    theme: THEME_FAMILIES.HOTEL,
    rule: LEVEL_RULES.SHIFTING_HOTEL,
    whimsy: "gold_motes",
    layoutArchetype: "apartment_corridor",
    siloStyle: "hotel_atrium",
    siloLayout: "split_towers",
    entities: ["faceling", "duller", "smiler"],
    paletteOverride: {
      outerBg: "#0d0c16", wallTop: "#5a6b8c", wallFace: "#3a4761", wallTrim: "#f5c864", wallDark: "#192030",
      floorA: "#4b5266", floorB: "#3e4456", floorC: "#5c647a", grout: "rgba(245,200,100,0.22)",
      doorGlow: "#ffe08c", ambient: "rgba(130, 168, 240, 0.09)",
    },
    whisper: "FLOOR 21 // NUMBERED DOORS\nCheckpoint saved! Endless brass-plated doors humming down a cobalt hall.",
  },
  22: {
    name: "RUINS LEFT BEHIND",
    theme: THEME_FAMILIES.GLITCH_VOID,
    rule: LEVEL_RULES.SIGNAL_COLLAPSE,
    whimsy: "petals",
    layoutArchetype: "chasm_bridges",
    siloStyle: "cavern_shaft",
    siloLayout: "grand_atrium",
    entities: ["wretch", "smudge", "hound"],
    paletteOverride: {
      outerBg: "#0b100c", wallTop: "#647a62", wallFace: "#445443", wallTrim: "#b2f09c", wallDark: "#1c261c",
      floorA: "#586356", floorB: "#485247", floorC: "#697567", grout: "rgba(140,224,132,0.22)",
      doorGlow: "#c8ffad", ambient: "rgba(148, 232, 146, 0.08)",
    },
    whisper: "FLOOR 22 // RUINS LEFT BEHIND\nCrumbling moss-draped concrete over open drops. Dash carefully across cracks.",
  },
  23: {
    name: "PETRIFIED GARDEN",
    theme: THEME_FAMILIES.MEADOW,
    rule: LEVEL_RULES.SUNLIT_CALM,
    whimsy: "petals",
    layoutArchetype: "wheat_paths",
    siloStyle: "aquatic_tower",
    siloLayout: "zigzag_racks",
    entities: ["phantom", "faceling", "duller"],
    paletteOverride: {
      outerBg: "#0c1410", wallTop: "#5fa87c", wallFace: "#3f7858", wallTrim: "#ffe48c", wallDark: "#1a3626",
      floorA: "#789e68", floorB: "#668a58", floorC: "#8ab079", grout: "rgba(255,232,148,0.22)",
      doorGlow: "#fff4b8", ambient: "rgba(164, 244, 178, 0.10)",
    },
    whisper: "FLOOR 23 // PETRIFIED GARDEN\nOvergrown greenhouse walkways under warm skylights. Sanity steadies here.",
  },
  24: {
    name: "THE MOON",
    theme: THEME_FAMILIES.MOONLIT,
    rule: LEVEL_RULES.MEMORY_SCALE,
    whimsy: "crayon_stars",
    layoutArchetype: "chasm_bridges",
    siloStyle: "whimsy_climb",
    siloLayout: "split_towers",
    entities: ["duller", "smiler", "wretch"],
    paletteOverride: {
      outerBg: "#05060c", wallTop: "#8b94a8", wallFace: "#5c6478", wallTrim: "#8ef4ff", wallDark: "#242836",
      floorA: "#6e7485", floorB: "#5c6272", floorC: "#808799", grout: "rgba(148,236,255,0.20)",
      waterBase: "#161c36", waterDeep: "#090c1c", doorGlow: "#c8f6ff", ambient: "rgba(166, 206, 255, 0.09)",
    },
    whisper: "FLOOR 24 // THE MOON\nCheckpoint saved! Low-gravity lunar craters stretch indoors. Watch your footing.",
  },
  25: {
    name: "THE QUARTER HUB",
    theme: THEME_FAMILIES.ARCADE,
    rule: LEVEL_RULES.NEON_OVERDRIVE,
    whimsy: "neon_sparks",
    layoutArchetype: "scifi_corridor",
    siloStyle: "whimsy_climb",
    siloLayout: "grand_atrium",
    entities: ["skitter", "faceling", "smiler"],
    paletteOverride: {
      outerBg: "#0b0516", wallTop: "#9e38a8", wallFace: "#662070", wallTrim: "#42f6ff", wallDark: "#290a30",
      floorA: "#2b1640", floorB: "#211033", floorC: "#381d52", grout: "rgba(255,72,214,0.34)",
      doorGlow: "#72f8ff", ambient: "rgba(232, 72, 255, 0.11)", furnitureStyle: "arcade",
    },
    whisper: "FLOOR 25 // THE QUARTER HUB\nEndless neon arcade cabinets and synth overdrive. Move fast!",
  },
  27: {
    name: "BUNKER SPRINGS",
    theme: THEME_FAMILIES.POOLROOMS,
    rule: LEVEL_RULES.SUBLIME_WATERS,
    whimsy: "bubbles",
    whisper: "level 27 // bunker springs\nwarm mineral pools steam softly through tile arches",
  },
  33: {
    name: "THE INFINITE MALL",
    theme: THEME_FAMILIES.COURTYARD,
    rule: LEVEL_RULES.NEON_OVERDRIVE,
    whimsy: "neon_sparks",
    whisper: "level 33 // the infinite mall\npastel skylights hum over empty terrazzo food courts",
  },
  37: {
    name: "SUBLIMITY (POOLS)",
    theme: THEME_FAMILIES.POOLROOMS,
    rule: LEVEL_RULES.SUBLIME_WATERS,
    whimsy: "bubbles",
    whisper: "level 37 // sublimity (the poolrooms)\nlukewarm turquoise water calms your mind as you wade",
  },
  39: {
    name: "ENCHANTED FOREST",
    theme: THEME_FAMILIES.MEADOW,
    rule: LEVEL_RULES.SUNLIT_CALM,
    whimsy: "fireflies",
    whisper: "level 39 // glowing glade\ngolden fireflies drift above moss & stepping stones",
  },
  40: {
    name: "ROLLER ROCKIN' PIZZA",
    theme: THEME_FAMILIES.ARCADE,
    rule: LEVEL_RULES.NEON_OVERDRIVE,
    whimsy: "neon_sparks",
    whisper: "level 40 // roller rockin' pizza!\n80s blacklight arcade carpet glows under neon cabinets",
  },
  46: {
    name: "ARABIAN NIGHTS",
    theme: THEME_FAMILIES.MOONLIT,
    rule: LEVEL_RULES.DEEP_WATER,
    whimsy: "gold_motes",
    whisper: "level 46 // arabian nights\nwarm lantern arches float over star-filled ink water",
  },
  52: {
    name: "DESTINATION REACHED",
    theme: THEME_FAMILIES.OFFICE,
    rule: LEVEL_RULES.QUIET_SANCTUARY,
    whimsy: "dust_motes",
    whisper: "level 52 // destination reached\nchalk arrows point through echoing station tunnels",
  },
  58: {
    name: "MUD SLIDE BASIN",
    theme: THEME_FAMILIES.POOLROOMS,
    rule: LEVEL_RULES.SUBLIME_WATERS,
    whimsy: "bubbles",
    siloHeavy: true,
    whisper: "level 58 // waterpark slides\ngreen slide pipes & ladders weave over warm tile pools",
  },
  64: {
    name: "LURKING DARKNESS",
    theme: THEME_FAMILIES.LIGHTS_OUT,
    rule: LEVEL_RULES.TOTAL_BLACKOUT,
    whimsy: "void_embers",
    whisper: "level 64 // lurking darkness\nthe floor crumbles behind you — dash across the void",
  },
  66: {
    name: "CHECKERED ATRIUM",
    theme: THEME_FAMILIES.COURTYARD,
    rule: LEVEL_RULES.MEMORY_SCALE,
    whimsy: "petals",
    whisper: "level 66 // checkered atrium\npink & mint checkerboard stretches past uplighted palms",
  },
  72: {
    name: "BOILER LABYRINTH",
    theme: THEME_FAMILIES.PIPES,
    rule: LEVEL_RULES.STEAM_VENTS,
    whimsy: "steam_wisps",
    siloHeavy: true,
    whisper: "level 72 // boiler labyrinth\npressure gauges tick like footsteps along steel catwalks",
  },
  77: {
    name: "UNDERGROUND TRAIN",
    theme: THEME_FAMILIES.HOTEL,
    rule: LEVEL_RULES.SHIFTING_HOTEL,
    whimsy: "gold_motes",
    whisper: "level 77 // midnight express\nvelvet train benches glide as vintage lanterns sway",
  },
  81: {
    name: "ZOO OF STATIC",
    theme: THEME_FAMILIES.PLAYPLACE,
    rule: LEVEL_RULES.MEMORY_SCALE,
    whimsy: "crayon_stars",
    whisper: "level 81 // zoo of static\nwax-crayon doodles came alive off the tape",
  },
  88: {
    name: "CORRIDOR OF DOORS",
    theme: THEME_FAMILIES.HOTEL,
    rule: LEVEL_RULES.SHIFTING_HOTEL,
    whimsy: "gold_motes",
    whisper: "level 88 // hallway of doors\nevery numbered brass door hums with another memory",
  },
  92: {
    name: "CRIMSON GLOW",
    theme: THEME_FAMILIES.GLITCH_VOID,
    rule: LEVEL_RULES.SIGNAL_COLLAPSE,
    whimsy: "void_embers",
    whisper: "level 92 // crimson glow\ntracking error on channel ext3 — reality tilts sideways",
  },
  94: {
    name: "MOTION",
    theme: THEME_FAMILIES.PLAYPLACE,
    rule: LEVEL_RULES.MOTION_CYCLE,
    whimsy: "crayon_stars",
    whisper: "level 94 // motion\na 1930s stop-motion town — beware when night silences the music!",
  },
  97: {
    name: "THE LIGHTHOUSE",
    theme: THEME_FAMILIES.MOONLIT,
    rule: LEVEL_RULES.LIGHTHOUSE_BEAM,
    whimsy: "fireflies",
    whisper: "level 97 // the lighthouse\na sweeping golden beam cuts across the midnight ocean",
  },
  99: {
    name: "THE FINAL THRESHOLD",
    theme: THEME_FAMILIES.GLITCH_VOID,
    rule: LEVEL_RULES.SIGNAL_COLLAPSE,
    whimsy: "neon_sparks",
    whisper: "level 99 // end of the tape\nplug in the final 3 vhs tapes to wake up",
  },
};

const PREFIXES = [
  "LIMINAL", "ECHO", "DAMP", "STATIC", "HOLLOW", "VELVET", "SUNKEN", "DRIFTING",
  "MIRROR", "FLUORESCENT", "PASTEL", "RUSTED", "NOCTURNAL", "SHIFTING", "FORGOTTEN",
  "WHISPERING", "CERAMIC", "GOLDEN", "DREAM", "PAPER",
];
const NOUNS = [
  "GALLERY", "BASIN", "CORRIDOR", "ATRIUM", "ANNEX", "VESTIBULE", "CONCOURSE",
  "WARREN", "BASEMENT", "LOUNGE", "RESERVOIR", "PASSAGE", "TERMINAL", "ROTUNDA",
  "ORCHARD", "ARCADE", "SOLARIUM", "ARCHIVE",
];

const THEME_LIST = [
  THEME_FAMILIES.POOLROOMS,
  THEME_FAMILIES.LOBBY,
  THEME_FAMILIES.COURTYARD,
  THEME_FAMILIES.MOONLIT,
  THEME_FAMILIES.PIPES,
  THEME_FAMILIES.HOTEL,
  THEME_FAMILIES.OFFICE,
  THEME_FAMILIES.PLAYPLACE,
  THEME_FAMILIES.ARCADE,
  THEME_FAMILIES.LIGHTS_OUT,
  THEME_FAMILIES.SUBURBS,
  THEME_FAMILIES.MEADOW,
  THEME_FAMILIES.GLITCH_VOID,
];

const THEME_DEFAULT_RULE = {
  [THEME_FAMILIES.LOBBY]: LEVEL_RULES.DRIFT,
  [THEME_FAMILIES.POOLROOMS]: LEVEL_RULES.SUBLIME_WATERS,
  [THEME_FAMILIES.COURTYARD]: LEVEL_RULES.SUNLIT_CALM,
  [THEME_FAMILIES.MOONLIT]: LEVEL_RULES.DEEP_WATER,
  [THEME_FAMILIES.PIPES]: LEVEL_RULES.STEAM_VENTS,
  [THEME_FAMILIES.HOTEL]: LEVEL_RULES.SHIFTING_HOTEL,
  [THEME_FAMILIES.LIGHTS_OUT]: LEVEL_RULES.TOTAL_BLACKOUT,
  [THEME_FAMILIES.OFFICE]: LEVEL_RULES.QUIET_SANCTUARY,
  [THEME_FAMILIES.PLAYPLACE]: LEVEL_RULES.MEMORY_SCALE,
  [THEME_FAMILIES.ARCADE]: LEVEL_RULES.NEON_OVERDRIVE,
  [THEME_FAMILIES.SUBURBS]: LEVEL_RULES.SUPPLY_DROPS,
  [THEME_FAMILIES.MEADOW]: LEVEL_RULES.SUNLIT_CALM,
  [THEME_FAMILIES.GLITCH_VOID]: LEVEL_RULES.SIGNAL_COLLAPSE,
};

const THEME_DEFAULT_WHIMSY = {
  [THEME_FAMILIES.LOBBY]: "dust_sunbeams",
  [THEME_FAMILIES.POOLROOMS]: "bubbles",
  [THEME_FAMILIES.COURTYARD]: "petals",
  [THEME_FAMILIES.MOONLIT]: "fireflies",
  [THEME_FAMILIES.PIPES]: "steam_wisps",
  [THEME_FAMILIES.HOTEL]: "gold_motes",
  [THEME_FAMILIES.LIGHTS_OUT]: "void_embers",
  [THEME_FAMILIES.OFFICE]: "rain_shimmer",
  [THEME_FAMILIES.PLAYPLACE]: "crayon_stars",
  [THEME_FAMILIES.ARCADE]: "neon_sparks",
  [THEME_FAMILIES.SUBURBS]: "fireflies",
  [THEME_FAMILIES.MEADOW]: "wheat_pollen",
  [THEME_FAMILIES.GLITCH_VOID]: "neon_sparks",
};

function hashNum(n) {
  let x = (n * 2654435761) >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 2246822519) >>> 0;
  x ^= x >>> 13;
  return x >>> 0;
}

function shiftHex(hex, dr, dg, db) {
  const v = parseInt(hex.slice(1), 16);
  const r = Math.max(8, Math.min(250, ((v >> 16) & 255) + dr));
  const g = Math.max(8, Math.min(250, ((v >> 8) & 255) + dg));
  const b = Math.max(8, Math.min(250, (v & 255) + db));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export const BASE_PALETTES = {
  [THEME_FAMILIES.LOBBY]: {
    outerBg: "#171408",
    wallTop: "#e3d790",
    wallFace: "#ccbe6e",
    wallTrim: "#87713d",
    wallDark: "#574720",
    floorA: "#baa95a",
    floorB: "#ae9d4e",
    floorC: "#c7b767",
    grout: "rgba(86, 70, 26, 0.25)",
    waterBase: "#7a8552",
    waterDeep: "#4f5932",
    caustic: "rgba(232, 238, 168, 0.34)",
    doorGlow: "#fff5b2",
    doorInner: "#181409",
    ambient: "rgba(255, 242, 160, 0.08)",
    darkness: 0.0,
    furnitureStyle: "desk",
  },
  [THEME_FAMILIES.POOLROOMS]: {
    outerBg: "#10141e",
    wallTop: "#f5ccd8",
    wallFace: "#e6aabe",
    wallTrim: "#8ee0ca",
    wallDark: "#825b72",
    floorA: "#ebd0d9",
    floorB: "#dcf0f4",
    floorC: "#b4ecdc",
    grout: "rgba(96, 108, 124, 0.28)",
    waterBase: "#2ba8be",
    waterDeep: "#187a94",
    caustic: "rgba(198, 255, 252, 0.54)",
    doorGlow: "#ffe69e",
    doorInner: "#14182a",
    ambient: "rgba(210, 255, 248, 0.07)",
    darkness: 0.0,
    furnitureStyle: "pool_tube",
  },
  [THEME_FAMILIES.COURTYARD]: {
    outerBg: "#0d0b14",
    wallTop: "#f4bfb8",
    wallFace: "#df7f8b",
    wallTrim: "#faeee2",
    wallDark: "#6a3a4d",
    floorA: "#e58291",
    floorB: "#f5eae0",
    floorC: "#8ed0be",
    grout: "rgba(74, 42, 58, 0.28)",
    waterBase: "#329ea8",
    waterDeep: "#1b6b78",
    caustic: "rgba(220, 255, 240, 0.44)",
    doorGlow: "#ffd97d",
    doorInner: "#140d1d",
    ambient: "rgba(255, 214, 184, 0.08)",
    darkness: 0.0,
    furnitureStyle: "pool_tube",
  },
  [THEME_FAMILIES.MOONLIT]: {
    outerBg: "#050918",
    wallTop: "#203d6e",
    wallFace: "#162c54",
    wallTrim: "#38d0f0",
    wallDark: "#081229",
    floorA: "#2c3f62",
    floorB: "#233454",
    floorC: "#1e3050",
    grout: "rgba(12, 24, 48, 0.45)",
    waterBase: "#10456e",
    waterDeep: "#082647",
    caustic: "rgba(108, 248, 255, 0.54)",
    doorGlow: "#ffc458",
    doorInner: "#070b1a",
    ambient: "rgba(46, 152, 255, 0.11)",
    darkness: 0.16,
    furnitureStyle: "crate",
  },
  [THEME_FAMILIES.PIPES]: {
    outerBg: "#120c0a",
    wallTop: "#8b807a",
    wallFace: "#695f5b",
    wallTrim: "#d2743e",
    wallDark: "#332c2a",
    floorA: "#5f5957",
    floorB: "#524c4a",
    floorC: "#725f54",
    grout: "rgba(25, 20, 18, 0.42)",
    waterBase: "#3a726b",
    waterDeep: "#1f4440",
    caustic: "rgba(170, 232, 206, 0.36)",
    doorGlow: "#ffa348",
    doorInner: "#140b08",
    ambient: "rgba(255, 148, 72, 0.08)",
    darkness: 0.12,
    furnitureStyle: "crate",
  },
  [THEME_FAMILIES.HOTEL]: {
    outerBg: "#16070c",
    wallTop: "#bd926c",
    wallFace: "#914d52",
    wallTrim: "#e8c574",
    wallDark: "#451c24",
    floorA: "#822a3b",
    floorB: "#6e2030",
    floorC: "#9e404a",
    grout: "rgba(42, 10, 18, 0.36)",
    waterBase: "#344e6b",
    waterDeep: "#1c2d42",
    caustic: "rgba(242, 208, 136, 0.36)",
    doorGlow: "#ffd474",
    doorInner: "#14060a",
    ambient: "rgba(255, 194, 108, 0.09)",
    darkness: 0.12,
    furnitureStyle: "armchair",
  },
  [THEME_FAMILIES.LIGHTS_OUT]: {
    outerBg: "#040408",
    wallTop: "#303342",
    wallFace: "#20222f",
    wallTrim: "#5d6987",
    wallDark: "#0d0e14",
    floorA: "#262936",
    floorB: "#1e202c",
    floorC: "#2e3142",
    grout: "rgba(6, 7, 12, 0.55)",
    waterBase: "#142e42",
    waterDeep: "#091826",
    caustic: "rgba(116, 214, 255, 0.44)",
    doorGlow: "#ffe296",
    doorInner: "#030306",
    ambient: "rgba(100, 140, 220, 0.05)",
    darkness: 0.62,
    furnitureStyle: "crate",
  },
  [THEME_FAMILIES.OFFICE]: {
    outerBg: "#0f1215",
    wallTop: "#dce8db",
    wallFace: "#b8ccc0",
    wallTrim: "#7594aa",
    wallDark: "#536360",
    floorA: "#9eaca9",
    floorB: "#91a09e",
    floorC: "#b1bfbd",
    grout: "rgba(50, 62, 64, 0.28)",
    waterBase: "#3b8896",
    waterDeep: "#215863",
    caustic: "rgba(198, 250, 240, 0.36)",
    doorGlow: "#fff4bd",
    doorInner: "#0f1517",
    ambient: "rgba(220, 250, 232, 0.07)",
    darkness: 0.0,
    furnitureStyle: "desk",
  },
  [THEME_FAMILIES.PLAYPLACE]: {
    outerBg: "#120c1c",
    wallTop: "#ffe680",
    wallFace: "#92d8ff",
    wallTrim: "#ff6e8e",
    wallDark: "#4b5a96",
    floorA: "#ff90a2",
    floorB: "#86e4cc",
    floorC: "#ffe47c",
    grout: "rgba(68, 52, 108, 0.24)",
    waterBase: "#36b8ea",
    waterDeep: "#1e7fb5",
    caustic: "rgba(255, 252, 178, 0.48)",
    doorGlow: "#ffe866",
    doorInner: "#18102b",
    ambient: "rgba(255, 238, 180, 0.07)",
    darkness: 0.0,
    furnitureStyle: "block",
  },
  [THEME_FAMILIES.ARCADE]: {
    outerBg: "#0a0617",
    wallTop: "#472673",
    wallFace: "#2e1650",
    wallTrim: "#ff3cbe",
    wallDark: "#150929",
    floorA: "#26144a",
    floorB: "#1e0f3c",
    floorC: "#311a5e",
    grout: "rgba(64, 232, 255, 0.24)",
    waterBase: "#1d3d82",
    waterDeep: "#10214f",
    caustic: "rgba(255, 76, 212, 0.50)",
    doorGlow: "#48f2ff",
    doorInner: "#090414",
    ambient: "rgba(164, 56, 255, 0.11)",
    darkness: 0.16,
    furnitureStyle: "arcade",
  },
  [THEME_FAMILIES.SUBURBS]: {
    outerBg: "#090d14",
    wallTop: "#56687e",
    wallFace: "#3a495c",
    wallTrim: "#ffd67c",
    wallDark: "#1d2633",
    floorA: "#3f4a58",
    floorB: "#35404e",
    floorC: "#4a5956",
    grout: "rgba(16, 22, 30, 0.42)",
    waterBase: "#1c4a6b",
    waterDeep: "#102d45",
    caustic: "rgba(182, 224, 255, 0.38)",
    doorGlow: "#ffd472",
    doorInner: "#0b101a",
    ambient: "rgba(130, 170, 220, 0.08)",
    darkness: 0.20,
    furnitureStyle: "pool_tube",
  },
  [THEME_FAMILIES.MEADOW]: {
    outerBg: "#121a0c",
    wallTop: "#a4d478",
    wallFace: "#6fa652",
    wallTrim: "#f5d478",
    wallDark: "#3a5a2c",
    floorA: "#c8b25c",
    floorB: "#bca24d",
    floorC: "#8cc464",
    grout: "rgba(88, 72, 26, 0.24)",
    waterBase: "#3aa6b8",
    waterDeep: "#1f6e80",
    caustic: "rgba(240, 255, 198, 0.48)",
    doorGlow: "#fff4a8",
    doorInner: "#18220e",
    ambient: "rgba(255, 240, 168, 0.09)",
    darkness: 0.0,
    furnitureStyle: "crate",
  },
  [THEME_FAMILIES.GLITCH_VOID]: {
    outerBg: "#0d040c",
    wallTop: "#84244c",
    wallFace: "#4f1333",
    wallTrim: "#3cf4ff",
    wallDark: "#1e0717",
    floorA: "#2f122c",
    floorB: "#210d24",
    floorC: "#401737",
    grout: "rgba(255, 72, 168, 0.34)",
    waterBase: "#3f1960",
    waterDeep: "#1e0a36",
    caustic: "rgba(84, 255, 220, 0.54)",
    doorGlow: "#ff6642",
    doorInner: "#0a020a",
    ambient: "rgba(255, 58, 128, 0.11)",
    darkness: 0.18,
    furnitureStyle: "arcade",
  },
};

export function getLevelConfig(levelNum) {
  const num = Math.max(0, Math.min(99, Math.floor(levelNum)));
  const h = hashNum(num * 7919 + 1337);
  const iconic = ICONIC_LEVELS[num];

  const theme = iconic ? iconic.theme : THEME_LIST[h % THEME_LIST.length];
  const name = iconic
    ? iconic.name
    : `${PREFIXES[h % PREFIXES.length]} ${NOUNS[(h >>> 5) % NOUNS.length]}`;
  const rule = (iconic && iconic.rule) || THEME_DEFAULT_RULE[theme] || LEVEL_RULES.DRIFT;
  const whimsy = (iconic && iconic.whimsy) || THEME_DEFAULT_WHIMSY[theme] || "dust_motes";
  const whisper = iconic
    ? iconic.whisper
    : `level ${String(num).padStart(2, "0")} // ${name.toLowerCase()}\n${rule.desc.toLowerCase()}`;

  const base = {
    ...BASE_PALETTES[theme],
    ...(iconic && iconic.paletteOverride ? iconic.paletteOverride : {}),
  };
  const dr = iconic ? 0 : (((h >>> 8) % 27) - 13);
  const dg = iconic ? 0 : (((h >>> 13) % 27) - 13);
  const db = iconic ? 0 : (((h >>> 18) % 27) - 13);
  const palette = {
    ...base,
    wallTop: shiftHex(base.wallTop, dr, dg, db),
    wallFace: shiftHex(base.wallFace, dr, dg, db),
    floorA: shiftHex(base.floorA, dr, dg, db),
    floorB: shiftHex(base.floorB, dr, dg, db),
    floorC: shiftHex(base.floorC, dr, dg, db),
  };

  const SILO_STYLES_BY_THEME = {
    [THEME_FAMILIES.LOBBY]: "warehouse_racks",
    [THEME_FAMILIES.OFFICE]: "warehouse_racks",
    [THEME_FAMILIES.PIPES]: "pipe_silo",
    [THEME_FAMILIES.HOTEL]: "hotel_atrium",
    [THEME_FAMILIES.POOLROOMS]: "aquatic_tower",
    [THEME_FAMILIES.MOONLIT]: "aquatic_tower",
    [THEME_FAMILIES.COURTYARD]: "aquatic_tower",
    [THEME_FAMILIES.LIGHTS_OUT]: "cavern_shaft",
    [THEME_FAMILIES.GLITCH_VOID]: "cavern_shaft",
    [THEME_FAMILIES.SUBURBS]: "whimsy_climb",
    [THEME_FAMILIES.MEADOW]: "whimsy_climb",
    [THEME_FAMILIES.PLAYPLACE]: "whimsy_climb",
    [THEME_FAMILIES.ARCADE]: "whimsy_climb",
  };
  const SILO_LAYOUTS = ["twin_silo", "zigzag_racks", "grand_atrium", "split_towers"];
  const siloStyle = (iconic && iconic.siloStyle) || SILO_STYLES_BY_THEME[theme] || "pipe_silo";
  const siloLayout = (iconic && iconic.siloLayout) || SILO_LAYOUTS[(num + (h >>> 3)) % SILO_LAYOUTS.length];
  const layoutArchetype = (iconic && iconic.layoutArchetype) || theme;
  const DEFAULT_ENTITIES = [
    ["duller", "skitter", "smudge"],
    ["hound", "skitter", "faceling"],
    ["smiler", "phantom", "wretch"],
    ["hound", "duller", "smiler"],
  ];
  const entities = (iconic && iconic.entities) || DEFAULT_ENTITIES[(num + (h >>> 6)) % DEFAULT_ENTITIES.length];

  // Assign each level's signature towering unkillable Big Bad!
  // LV00-02: The Bacteria • LV03 Debut: THE MIMIC (movie-inspired!) • LV05+: Partygoer (=) & Void Stalker!
  const BIG_BAD_BY_LEVEL = {
    0: "bacteria", 1: "bacteria", 2: "bacteria",
    3: "mimic",    4: "bacteria", 5: "partyhost",
    6: "voidwarden", 7: "mimic",  8: "voidwarden",
    9: "mimic",    10: "partyhost", 11: "mimic",
    12: "voidwarden", 13: "mimic", 14: "partyhost",
    15: "voidwarden", 16: "voidwarden", 17: "bacteria",
    18: "partyhost", 19: "mimic",
  };
  const BIG_BAD_POOL = ["bacteria", "mimic", "partyhost", "voidwarden"];
  const bigBad = BIG_BAD_BY_LEVEL[num] || BIG_BAD_POOL[(num + (h >>> 4)) % BIG_BAD_POOL.length];
  // Deeper levels (LV12+ every 4th floor) even prowl with a SECOND distinct Big Bad!
  const secondBigBad = (num >= 12 && num % 4 === 0)
    ? BIG_BAD_POOL[(BIG_BAD_POOL.indexOf(bigBad) + 1) % BIG_BAD_POOL.length]
    : null;

  // Floor & wall bespoke material styles for rich visual variety across LV00..LV25!
  const FLOOR_STYLE_BY_LEVEL = {
    0: "carpet",      1: "concrete",    2: "steel_grate",  3: "voltage_tile",
    4: "tremors_desert", 5: "waterpark_tile", 6: "indoor_lawn", 7: "sky_carpet",
    8: "dead_mall", 9: "mist_wavepool", 10: "pastel_suburb", 11: "cosmic_arcade",
    12: "playplace_puzzle", 13: "pastel_river", 14: "pink_cascade", 15: "yellow_rapids",
    16: "rocky_cave", 17: "carrier_steel", 18: "playmat",  19: "cedar_attic",
    20: "concrete",   21: "hotel_plush", 22: "rocky_cave", 23: "wheat_dirt",
    24: "moon_crater", 25: "neon_city",
  };
  const floorStyle = FLOOR_STYLE_BY_LEVEL[num] || (
    theme === THEME_FAMILIES.POOLROOMS ? "marble" :
    theme === THEME_FAMILIES.HOTEL ? "hotel_plush" :
    theme === THEME_FAMILIES.PIPES ? "steel_grate" :
    theme === THEME_FAMILIES.MEADOW ? "wheat_dirt" :
    theme === THEME_FAMILIES.LIGHTS_OUT ? "rocky_cave" : "carpet"
  );

  // Handcrafted level-specific optional novelty interaction for EVERY floor 00..25!
  const LEVEL_NOVELTIES = {
    0:  { icon: "thermostat", label: "THERMOSTAT", reward: "sanity", text: "* Beige hallway thermostat locked at 71°F. Masking tape warns: 'HANDS OFF — GARY.'\n  You click it to 72° out of pure spite. (+18 Sanity)" },
    1:  { icon: "horn", label: "FORKLIFT HORN", reward: "battery", text: "* BWWAAAH! The air horn ricochets through the wet concrete bay for nine full seconds.\n  Somewhere out in the rain, a Hound looks deeply offended. (Light +50%)" },
    2:  { icon: "valve", label: "STEAM VALVE", reward: "sanity", text: "* You wrench the red brass wheel. Pressurized steam plays three crystal-clear notes\n  from an old prime-time network chime. (+18 Sanity)" },
    3:  { icon: "breaker", label: "BREAKER #9", reward: "battery", text: "* CLACK! Throw breaker #9—every fluorescent tube on the floor blinks once in unison\n  and your dynamo surges straight to 100%." },
    4:  { icon: "valve", label: "BURT'S SEISMOGRAPH", reward: "sanity", text: "* A rattling seismic needle scrawls wild red spikes across paper tape. Sticky note reads: 'BROKE INTO THE WRONG GODDAMN REC ROOM! — BURT.' (+25 Sanity)" },
    5:  { icon: "buoy", label: "PINK POOL RING", reward: "heal", text: "* Polka-dot vinyl warm with indoor chlorine air. Red lettering on the pillar behind it repeats: 'DO NOT GO PAST HERE ALONE.' (+1 Heart & +25 Sanity)" },
    6:  { icon: "terrarium", label: "INDOOR FERNS", reward: "sanity", text: "* Dew-damp emerald turf inside a windowless concrete gallery. Somehow smells like freshly cut grass in July. (+25 Sanity)" },
    7:  { icon: "telescope", label: "SKY BALCONY", reward: "battery", text: "* You squint across the fog abyss—a distant skyscraper wears a ring of red lights and zero windows. Your lamp buzzes full. (100% Light)" },
    7:  { icon: "phone", label: "MALL DIRECTORY", reward: "sanity", text: "* Glowing kiosk map from 1994: 'YOU ARE HERE.' Every single store is listed as 'COMING SOON.' (+22 Sanity)" },
    8:  { icon: "horn", label: "WAVE ALARM", reward: "battery", text: "* BWOOONG! The foggy pool's wave siren echoes off tile walls you can't even see through the mist. (100% Light)" },
    9:  { icon: "mailbox", label: "PASTEL MAILBOX", reward: "treat", text: "* Mint-green mailbox brimming with pink cotton-candy clouds—and one inexplicably dry peanut-butter bone." },
    10: { icon: "claw", label: "2:17 AM CLAW", reward: "battery", text: "* Golden prize cabinet humming at 2:17 AM on Oct 14, 1999. The crane drops a fresh D-cell without asking for a token. (100% Light)" },
    11: { icon: "chair", label: "STACKED CHAIR", reward: "sanity", text: "* Four lime-green plastic chairs balanced upside-down on a table over jigsaw carpet. Nobody's here, yet one seat is warm. (+22 Sanity)" },
    12: { icon: "fountain", label: "PLASTIC PALM", reward: "heal", text: "* Glossy molded palm tree beside the lazy river. Cold clear water splashes your visor clean. (+1 Heart & +22 Sanity)" },
    13: { icon: "bell", label: "LIFEGUARD WHISTLE", reward: "sanity", text: "* Pink marble echoing with three roaring turquoise waterfall chutes. Through the mist sits a silent rollercoaster silhouette. (+24 Sanity)" },
    14: { icon: "switch", label: "TUNNEL SIGNAL", reward: "battery", text: "* CLACK! You flip the damp concrete signal box to GREEN—your crimson raft surges and your dynamo tops to 100%." },
    15: { icon: "console", label: "SHIP CONSOLE", reward: "battery", text: "* Phosphor monitor calmly reports: 'HULL INTEGRITY: PROBABLY.'\n  Deeply comforting. (100% Light)" },
    16: { icon: "compass", label: "ODD COMPASS", reward: "sanity", text: "* The brass needle whips like a ceiling fan, locks dead,\n  and points straight up through the drywall. (+20 Sanity)" },
    17: { icon: "radio", label: "DECK RADIO", reward: "battery", text: "* Maritime band crackles: 'Below decks, one hundred percent chance of wet socks.'\n  Crank battery tops straight to 100%." },
    18: { icon: "register", label: "TOY REGISTER", reward: "treat", text: "* KA-CHING! Plastic drawer springs open with three play quarters and a real dog treat." },
    19: { icon: "trunk", label: "CEDAR TRUNK", reward: "heal", text: "* Stuffed with home tapes labeled 'XMAS 1993'—every reel is just empty yellow halls.\n  One unopened Almond Water sits cold at the bottom. (+1 Heart)" },
    20: { icon: "clipboard", label: "MANIFEST", reward: "treat", text: "* Freight Slip #404: 2,000 bottles of Almond Water. Destination: 'Further Down.'\n  Somebody paper-clipped a dog bone to the back." },
    21: { icon: "keys", label: "KEY RACK", reward: "sanity", text: "* Seventeen tarnished brass keys all stamped 'ROOM 21'. Not two share the same teeth.\n  (+20 Sanity)" },
    22: { icon: "bench", label: "MOSS BENCH", reward: "heal", text: "* Someone carved 'DON'T STOP HERE' into the mossy concrete with a house key.\n  (+1 Heart & +20 Sanity)" },
    23: { icon: "terrarium", label: "TERRARIUM", reward: "sanity", text: "* Tiny damp ferns thriving beneath a buzzing shop tube.\n  Smells like a real backyard after rain. (+25 Sanity)" },
    24: { icon: "telescope", label: "TELESCOPE", reward: "sanity", text: "* You squint through the cold brass eyepiece. From lunar orbit, you can\n  plainly see the damp yellow carpet of Floor 00. (+25 Sanity)" },
    25: { icon: "claw", label: "CLAW MACHINE", reward: "battery", text: "* The neon gantry wakes up on its own, snags a fresh battery pack,\n  and drops it cleanly down the chute without even asking for a quarter. (100% Light)" },
  };
  const novelty = LEVEL_NOVELTIES[num] || LEVEL_NOVELTIES[num % 26];
  const electricWater = false; // LV07 is now Dead Mall // 2AM (custom reference level!)
  const lowGravity = num === 24;   // Level 24 The Moon: floaty low-gravity jumps & dashes!
  const isCheckpoint = num >= 3 && (num % 3 === 0 || num === 7); // LV03, LV06, LV07, LV09, LV12...

  const depth = num / 99;
  const hazardProfile = {
    monsterRate: 0.52 + depth * 0.35,
    pitfallRate: (theme === THEME_FAMILIES.LIGHTS_OUT || theme === THEME_FAMILIES.GLITCH_VOID || theme === THEME_FAMILIES.PIPES)
      ? 0.65
      : 0.30 + depth * 0.34,
    furnitureRate: (theme === THEME_FAMILIES.HOTEL || theme === THEME_FAMILIES.OFFICE || theme === THEME_FAMILIES.ARCADE || theme === THEME_FAMILIES.PLAYPLACE || theme === THEME_FAMILIES.LOBBY)
      ? 0.65
      : 0.35 + depth * 0.25,
    darkRoomRate: (theme === THEME_FAMILIES.LIGHTS_OUT) ? 0.92 : (0.28 + depth * 0.22),
    waterRate: (theme === THEME_FAMILIES.POOLROOMS || theme === THEME_FAMILIES.MOONLIT) ? 0.85 : 0.24,
  };

  const roomCount = num === 0 ? 7 : num === 1 ? 8 : 10 + Math.min(6, Math.floor(num / 14));
  const defaultSeed = ((num + 1) * 982451653 + 424242) >>> 0;

  return {
    num,
    code: `LV${String(num).padStart(2, "0")}`,
    name,
    theme,
    rule,
    whimsy,
    floorStyle,
    novelty,
    electricWater,
    lowGravity,
    isCheckpoint,
    siloHeavy: Boolean(iconic && iconic.siloHeavy) || (num > 0 && num % 9 === 2),
    siloStyle,
    siloLayout,
    layoutArchetype,
    entities,
    bigBad,
    secondBigBad,
    whisper,
    palette,
    hazardProfile,
    roomCount,
    defaultSeed,
    musicPitchShift: 1 + (((h >>> 22) % 9) - 4) * 0.015,
  };
}
