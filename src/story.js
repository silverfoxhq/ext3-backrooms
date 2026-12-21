// Narrative & Dialogue Bank — "CHANNEL EXT3"
// Dry, specific, slightly uncanny indie-game writing (Deltarune x Portal x found-footage VHS).

export const ARCHIVE_TRANSITIONS = [
  // After Level 00
  "VHS TRACK 01 [AUTO-PLAY]\n\"If you're watching this, the basement TV is still on Channel EXT3.\nDon't touch the tracking knob. Just keep feeding it tapes.\"",
  // After Level 01
  "VHS TRACK 02 [HANDWRITTEN LABEL: 'DO NOT ERASE']\n\"Weird thing about Floor 1: somebody put up exit signs,\nbut none of them agree on which way 'out' is.\"",
  // After Level 02
  "VHS TRACK 03 [STATIC BREAK]\n\"Gary from Facilities left his spring boots down here last Tuesday.\nIf you find them, keep them. He transferred to Level 4.\"",
  // After Level 03
  "VHS TRACK 04 [YOUR OWN VOICE?]\n\"Wait. That's my handwriting on the tape spine.\nI don't remember owning a yellow hazmat suit.\"",
  // Mid-game twist
  "VHS TRACK 05 [TIME STAMP: 1994-11-08 02:14 AM]\n\"Every time you plug in three tapes, the signal clears up a little.\nThat's the sound of the living room on the other side of the glass.\"",
  // Deeper reveal
  "VHS TRACK 06 [LOW BATTERY]\n\"Whatever is pacing the next hall isn't a person.\nIt learned our voices off the rewound tapes. Don't answer it.\"",
  // Late-game turn
  "VHS TRACK 07 [EJECT LIGHT BLINKING]\n\"Almost at the end of the reel.\nHold onto your light. Hold onto your friend. Don't stop running.\"",
];

export const TERMINAL_LOGS = [
  "* MAINTENANCE NOTE (GARY): Three VHS tapes go in the Exit TV.\n  Please stop trying to jam sandwiches into the VCR slot.",
  "* HALLWAY RULES: No running. No shouting. No leaving the building.\n  (You break two of those rules immediately.)",
  "* STICKY NOTE ON THE MONITOR:\n  \"Flashlight right in their eyes works. They hate it. Crank hard.\"",
  "* FACILITIES MEMO #41: Whoever put the rubber duck in the drainage\n  basin, do not remove it. It is holding morale together.",
  "* CLIPBOARD LOG: \"Checked the carpet again. Still damp.\n  Still smells like a library that flooded in 1989.\"",
  "* VENDING MACHINE DISPLAY: Out of Almond Water.\n  Available selections: 'Warm Fog' ($1.50) and 'Loud Buzz' ($2.00).",
  "* SCRIBBLED IN SHARPIE ON THE WALL:\n  \"Can't reach the high ledge? Come back with better shoes.\"",
  "* POST-IT NOTE: \"The chairs only move when you aren't looking.\n  A quick pulse knocks them right back into line.\"",
  "* INTERCOM STATIC: \"...reminder that Floor 3 has a working\n  Checkpoint Terminal. Please save before poking the dark rooms.\"",
  "* HANDWRITTEN TAPE LABEL:\n  \"Do not listen to voices from the next room. Nobody else is down here.\"",
];

export const POODLE_RESCUE_STORY =
  "* A tiny black-and-white miniature poodle bolts straight into your arms.\n* He immediately starts sniffing your hazmat pockets. Oh. THAT'S what those treats are for. [T]";

export const MYSTERIOUS_TREAT_LINES = [
  "* You found a Mysterious Dog Treat.\n  Oddly high-end. You pocket it anyway.",
  "* Another Mysterious Dog Treat.\n  You briefly consider trying one, then remember you have dignity.",
  "* Mysterious Dog Treat acquired.\n  Your hazmat pocket now rattles like a very specific maraca.",
  "* Mysterious Dog Treat.\n  Whoever dropped these left a whole trail down here.",
];

export function getTransitionStory(completedLevel) {
  if (completedLevel >= 99) {
    return "TAPE EJECTED // CHANNEL EXT3 OFF\nThe living room floor feels dry under your sneakers again.";
  }
  const idx = completedLevel < ARCHIVE_TRANSITIONS.length
    ? completedLevel
    : (completedLevel % ARCHIVE_TRANSITIONS.length);
  return ARCHIVE_TRANSITIONS[idx];
}

export function getTerminalStory(levelNum, roomIndex) {
  const idx = (levelNum * 3 + roomIndex) % TERMINAL_LOGS.length;
  return TERMINAL_LOGS[idx];
}
