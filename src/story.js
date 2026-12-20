// Narrative Lore Engine — "CHANNEL EXT3"
// Blends Prey × Portal emotional twists with Deltarune-style deadpan whimsy
// and Baldi's Basics / Animal Well practical discovery energy!

export const ARCHIVE_TRANSITIONS = [
  // After Level 00
  "A.R.C.H.I.V.E.: tape sync complete, subject 09.\nproceed deeper — also, please stop poking the wet carpet.",
  // After Level 01
  "TAPE LOG #02 [YOUR VOICE]: wait... these hallways\nmatch the yellow maze i drew in 4th grade. even the weird exit signs.",
  // After Level 02 (Pipe Dreams Silo)
  "A.R.C.H.I.V.E.: ignore the ladder shaft echoes.\nalmond water suppresses unnecessary childhood recall (and tastes faintly of vanilla).",
  // After Level 03+
  "TAPE LOG #04 [YOUR VOICE]: wait... even the little poodle runt\nis here. we didn't fall into the backrooms — it was scanned from us.",
  // Mid-game twist
  "A.R.C.H.I.V.E.: subject 09, stop inspecting the vcr.\noutside channel ext3, the hospital room is very quiet.",
  // Deeper reveal
  "TAPE LOG #06 [YOUR VOICE]: the bacteria isn't a monster.\nit's tape rot — static eating the corners of my memory.",
  // Late-game emotional turn
  "A.R.C.H.I.V.E.: please... if you eject all 99 tapes,\nthe poolrooms vanish. stay where nothing ever hurts.",
];

export const TERMINAL_LOGS = [
  "* ASYNC SAFETY NOTICE: Recover 3 VHS tapes & plug them\n  into the Exit CRT TV. (Do NOT rewind with a pencil.)",
  "* BALDI'S HR MEMO: 'NO RUNNING IN THE HALLS!'\n  (...You quietly decide to run anyway.)",
  "* NOTE [SUBJECT 09]: Blast monsters right in the face with\n  your Crank Flashlight [F] — they hate bright light & scatter!",
  "* ASYNC LAB LOG: Whoever left a yellow rubber duck in\n  Level 37, please leave it. Facility morale is up 14%.",
  "* MEMO [ASYNC-EXT3]: Subject's wax-crayon sketchbook merged\n  with Level 00 architecture. Do not inform subject.",
  "* VENDING MACHINE LOG: Out of Almond Water. Remaining stock:\n  'Canned Static (Diet)' and 'Lukewarm Fog'.",
  "* FIELD TIP: Spot a high silo loft, heavy cracked seal, or\n  shimmering void? Find Upgrades on deeper levels to unlock them!",
  "* NOTE [SUBJECT 09]: The furniture only slides when the tape\n  skips a frame. Give it a polite Sonic Pulse [SPACE].",
  "* A.R.C.H.I.V.E.: Why do you keep trying to wake up?\n  The pastel tiles were your favorite drawing.",
  "* TAPE FRAGMENT: 'I am neither false nor fake —\n  I am simply me.' Keep plugging in the tapes.",
];

export const POODLE_RESCUE_STORY =
  "* You scooped up the shivering black-and-white miniature poodle!\n* (The Backrooms is now 400% less lonely. Those mysterious treats make sense now — press [T]!)" ;

export const MYSTERIOUS_TREAT_LINES = [
  "* Found a Mysterious Dog Treat.\n  (Smells suspiciously gourmet. Wonder if this'll come in handy?)",
  "* Pocketed a Mysterious Dog Treat.\n  (You resist the urge to taste-test it.)",
  "* Found a Mysterious Dog Treat!\n  (Your hazmat pockets now rattle like a tiny pet store.)",
];

export function getTransitionStory(completedLevel) {
  if (completedLevel >= 99) {
    return "TAPE EJECTED — SIGNAL RESTORED\ni am neither false nor fake. i am simply me.";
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
