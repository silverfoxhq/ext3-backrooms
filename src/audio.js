// EXT3 // BACKROOMS 99 — "GRIMY JOHN WILLIAMS PUNK × HAUNTED 1994 VHS" AUDIO ENGINE (100% Offline Web Audio DSP)
// Signature Sonic Identity:
// - Analog VHS Tape Saturation & Fuzz Amp Bus (WaveShaper asymmetric warmth + horn-bell brass formant!)
// - Heroic-Eerie John Williams Chromatic-Mediant Brass Leitmotifs married to driving Grimy Garage-Punk Power Chords!
// - Unheard-Before Backrooms Percussion: Timpani + Snare Crack + VCR Solenoid Click-Hats + Hollow Pipe Clangs + Bowed-Glass Ghost Tails!
// - Dynamic Theme-Matched Floor Remixes (3/4 Hotel Punk-Waltz, Surf-Brass Poolrooms, Half-Time Blackout Stealth, Imperial-Punk Boss Overdrive!)
// - Cohesive Orchestral-Punk × VHS Hardware SFX Suite across every combat hit, tape pickup, dash, and fanfare!

import { THEME_FAMILIES } from "./levels.js";

// Per-theme "Grimy John Williams Punk" musical profiles:
// Each floor remixes the EXT3 signature leitmotif with its own tempo, meter, fuzz grit, brass melody & Backrooms percussion!
const MUSIC_PROFILES = {
  [THEME_FAMILIES.LOBBY]: {
    // Signature EXT3 Theme: Urgent 132 BPM Grimy John Williams Punk March (Am -> Fm -> G -> E7) + 60Hz fluorescent buzz!
    chords: [
      [110.0, 164.81, 220.0, 261.63],   // Am (power + m3)
      [87.31, 130.81, 174.61, 207.65],  // Fm (iconic John Williams chromatic mediant!)
      [98.0, 146.83, 196.0, 246.94],    // G5
      [82.41, 123.47, 164.81, 207.65],  // E7 (heroic turnaround)
    ],
    // Heroic-weird 5th + b6 Williams brass scale (A4, B4, C5, D5, E5, F5, G#5, A5)
    scale: [440.0, 493.88, 523.25, 587.33, 659.25, 698.46, 830.61, 880.0],
    // 16-step iconic EXT3 brass leitmotif (leaping 5th A->E->F->E->C->B->A!)
    pattern: [0, -1, 4, -1, 5, 4, 2, -1, 0, -1, 7, -1, 6, 4, 1, -1],
    punkGroove: "march",
    leadWave: "sawtooth",
    padWave: "sawtooth",
    stepMs: 228,
    filterHz: 1450,
    detune: 12,
    grit: 0.72,
    leadGain: 0.088,
    padGain: 0.068,
    reverbWet: 0.38,
    ambientType: "fluorescent",
  },
  [THEME_FAMILIES.POOLROOMS]: {
    // Cavernous Surf-Brass Punk: Lush wet reverb heroic brass + driving surf bass + dripping water sonar!
    chords: [
      [110.0, 164.81, 220.0, 277.18],   // A maj
      [98.0, 146.83, 196.0, 246.94],    // G maj
      [73.42, 110.0, 146.83, 185.0],    // D maj
      [82.41, 123.47, 164.81, 207.65],  // E maj
    ],
    scale: [440.0, 493.88, 554.37, 659.25, 739.99, 880.0, 987.77],
    pattern: [0, -1, 3, -1, 4, 3, 2, -1, 5, -1, 3, -1, 4, 2, 0, -1],
    punkGroove: "surf",
    leadWave: "triangle",
    padWave: "sine",
    stepMs: 242,
    filterHz: 1750,
    detune: 8,
    grit: 0.42,
    leadGain: 0.082,
    padGain: 0.075,
    reverbWet: 0.64,
    ambientType: "water_pools",
  },
  [THEME_FAMILIES.COURTYARD]: {
    // Sunlit 1994 Spielberg-Punk Anthem: Bright brass fanfares + bouncy surf-punk chug!
    chords: [
      [98.0, 146.83, 196.0, 246.94],    // G
      [82.41, 123.47, 164.81, 196.0],   // Em
      [130.81, 196.0, 261.63, 329.63],  // C
      [73.42, 110.0, 146.83, 185.0],    // D
    ],
    scale: [392.0, 440.0, 493.88, 587.33, 659.25, 783.99],
    pattern: [0, 3, 5, -1, 4, 3, 2, -1, 0, 2, 4, -1, 3, 1, 0, -1],
    punkGroove: "surf",
    leadWave: "sawtooth",
    padWave: "triangle",
    stepMs: 222,
    filterHz: 1620,
    detune: 11,
    grit: 0.56,
    leadGain: 0.08,
    padGain: 0.07,
    reverbWet: 0.50,
    ambientType: "water_pools",
  },
  [THEME_FAMILIES.MOONLIT]: {
    // Deep Oceanic Post-Punk Brass: Cavernous low horns + sonar chimes + surging tide bass!
    chords: [
      [65.41, 98.0, 130.81, 155.56],    // Cm
      [103.83, 155.56, 207.65, 246.94], // Ab
      [116.54, 174.61, 233.08, 293.66], // Bb
      [98.0, 146.83, 196.0, 233.08],    // Gm
    ],
    scale: [392.0, 466.16, 523.25, 587.33, 698.46, 783.99],
    pattern: [0, -1, -1, 2, 3, -1, 5, -1, 4, -1, 2, -1, 1, 0, -1, -1],
    punkGroove: "halftime",
    leadWave: "triangle",
    padWave: "sine",
    stepMs: 268,
    filterHz: 1320,
    detune: 9,
    grit: 0.48,
    leadGain: 0.08,
    padGain: 0.08,
    reverbWet: 0.62,
    ambientType: "ocean",
  },
  [THEME_FAMILIES.PIPES]: {
    // Drop-D Industrial Brass-Punk: Grinding fuzz bass + copper pipe clangs + Imperial brass stabs!
    chords: [
      [73.42, 110.0, 146.83, 174.61],   // Dm
      [65.41, 98.0, 130.81, 155.56],    // Cm
      [77.78, 116.54, 155.56, 185.0],   // Ebm (grimy tritone tension!)
      [69.30, 103.83, 138.59, 174.61],  // C#dim / A7 feel
    ],
    scale: [293.66, 329.63, 349.23, 415.30, 440.0, 523.25, 587.33],
    pattern: [0, 0, 4, -1, 3, 2, 0, -1, 0, 4, 6, -1, 5, 3, 2, -1],
    punkGroove: "industrial",
    leadWave: "sawtooth",
    padWave: "sawtooth",
    stepMs: 214,
    filterHz: 1220,
    detune: 16,
    grit: 0.92,
    leadGain: 0.086,
    padGain: 0.068,
    reverbWet: 0.46,
    ambientType: "industrial",
  },
  [THEME_FAMILIES.HOTEL]: {
    // 1929 Haunted Punk-Waltz (3/4 Imperial Ballroom!): BOOM-CHACK-CHACK timpani + warped brass + vinyl crackle!
    chords: [
      [87.31, 130.81, 174.61, 207.65],  // Fm
      [77.78, 116.54, 155.56, 196.0],   // Eb
      [69.30, 103.83, 138.59, 174.61],  // Db
      [65.41, 98.0, 130.81, 164.81],    // C7
    ],
    scale: [349.23, 392.0, 415.30, 466.16, 523.25, 622.25, 698.46],
    pattern: [0, -1, 4, 3, 2, -1, 0, -1, 6, 5, 4, -1],
    punkGroove: "waltz",
    leadWave: "sawtooth",
    padWave: "triangle",
    stepMs: 224,
    filterHz: 1280,
    detune: 22,
    grit: 0.68,
    leadGain: 0.084,
    padGain: 0.072,
    reverbWet: 0.56,
    ambientType: "vinyl",
  },
  [THEME_FAMILIES.LIGHTS_OUT]: {
    // Half-Time Blackout Stealth: Deep timpani pulse + eerie bowed-glass theremin + muted punk chugs!
    chords: [
      [73.42, 110.0, 146.83, 174.61],
      [69.30, 103.83, 138.59, 164.81],
    ],
    scale: [220.0, 233.08, 293.66, 329.63, 440.0, 466.16],
    pattern: [0, -1, -1, 1, -1, -1, 4, -1, 3, -1, -1, 2, -1, -1, 5, -1],
    punkGroove: "stealth",
    leadWave: "sine",
    padWave: "triangle",
    stepMs: 278,
    filterHz: 860,
    detune: 14,
    grit: 0.54,
    leadGain: 0.076,
    padGain: 0.072,
    reverbWet: 0.68,
    ambientType: "void",
  },
  [THEME_FAMILIES.OFFICE]: {
    // Rainy Midnight Post-Punk Brass: Moody driving 8ths + wistful French horn melody + window rain!
    chords: [
      [98.0, 146.83, 196.0, 246.94],
      [73.42, 110.0, 146.83, 185.0],
      [82.41, 123.47, 164.81, 196.0],
      [65.41, 98.0, 130.81, 164.81],
    ],
    scale: [392.0, 440.0, 493.88, 587.33, 659.25, 783.99],
    pattern: [0, -1, 3, -1, 2, -1, 4, 3, 1, -1, 2, -1, 0, -1, 5, -1],
    punkGroove: "march",
    leadWave: "triangle",
    padWave: "sine",
    stepMs: 246,
    filterHz: 1320,
    detune: 10,
    grit: 0.58,
    leadGain: 0.078,
    padGain: 0.068,
    reverbWet: 0.44,
    ambientType: "rain_office",
  },
  [THEME_FAMILIES.PLAYPLACE]: {
    // Warped Toy-Orchestra Pop-Punk: Glockenspiel + bouncy fuzz brass + playful off-kilter VHS wobble!
    chords: [
      [130.81, 196.0, 261.63, 329.63],
      [110.0, 164.81, 220.0, 261.63],
      [87.31, 130.81, 174.61, 220.0],
      [98.0, 146.83, 196.0, 246.94],
    ],
    scale: [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5],
    pattern: [0, 2, 4, -1, 5, 4, 3, -1, 2, 3, 4, -1, 3, 1, 0, -1],
    punkGroove: "surf",
    leadWave: "triangle",
    padWave: "triangle",
    stepMs: 212,
    filterHz: 1850,
    detune: 14,
    grit: 0.52,
    leadGain: 0.082,
    padGain: 0.066,
    reverbWet: 0.46,
    ambientType: "wind_meadow",
  },
  [THEME_FAMILIES.ARCADE]: {
    // Hyper 1994 Synth-Punk Brass Overdrive!
    chords: [
      [73.42, 110.0, 146.83, 174.61],
      [116.54, 174.61, 233.08, 293.66],
      [130.81, 196.0, 261.63, 329.63],
      [110.0, 164.81, 220.0, 261.63],
    ],
    scale: [293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 698.46],
    pattern: [0, 3, 5, -1, 4, 3, 6, -1, 5, 4, 3, 1, 2, 4, 0, -1],
    punkGroove: "march",
    leadWave: "sawtooth",
    padWave: "sawtooth",
    stepMs: 192,
    filterHz: 1680,
    detune: 12,
    grit: 0.85,
    leadGain: 0.082,
    padGain: 0.068,
    reverbWet: 0.40,
    ambientType: "arcade",
  },
  [THEME_FAMILIES.SUBURBS]: {
    // Midnight Suburban Nostalgic Punk-Brass (1994 cul-de-sac streetlights + warm overdrive!)
    chords: [
      [82.41, 123.47, 164.81, 196.0],
      [130.81, 196.0, 261.63, 329.63],
      [73.42, 110.0, 146.83, 185.0],
      [123.47, 185.0, 246.94, 293.66],
    ],
    scale: [329.63, 392.0, 440.0, 493.88, 587.33, 659.25],
    pattern: [0, -1, 3, -1, 4, 3, 1, -1, 5, -1, 3, -1, 2, 0, -1, -1],
    punkGroove: "halftime",
    leadWave: "triangle",
    padWave: "sine",
    stepMs: 248,
    filterHz: 1320,
    detune: 11,
    grit: 0.54,
    leadGain: 0.078,
    padGain: 0.072,
    reverbWet: 0.50,
    ambientType: "wind_meadow",
  },
  [THEME_FAMILIES.MEADOW]: {
    // Golden Sunset Spielberg-Punk Finale (soaring French horns + sunlit surf-punk rhythm!)
    chords: [
      [98.0, 146.83, 196.0, 246.94],
      [130.81, 196.0, 261.63, 329.63],
      [82.41, 123.47, 164.81, 196.0],
      [73.42, 110.0, 146.83, 185.0],
    ],
    scale: [392.0, 440.0, 493.88, 587.33, 659.25, 783.99],
    pattern: [0, -1, 3, 5, -1, 4, 3, -1, 2, 3, 5, -1, 4, 2, 0, -1],
    punkGroove: "surf",
    leadWave: "sawtooth",
    padWave: "triangle",
    stepMs: 224,
    filterHz: 1720,
    detune: 8,
    grit: 0.55,
    leadGain: 0.086,
    padGain: 0.074,
    reverbWet: 0.48,
    ambientType: "wind_meadow",
  },
  [THEME_FAMILIES.GLITCH_VOID]: {
    // Final Threshold: Screaming Grimy Imperial-Punk Brass + Chromatic Tape Meltdown!
    chords: [
      [61.74, 92.50, 123.47, 146.83],
      [55.0, 82.41, 110.0, 130.81],
      [49.0, 73.42, 98.0, 116.54],
      [51.91, 77.78, 103.83, 123.47],
    ],
    scale: [246.94, 277.18, 329.63, 369.99, 466.16, 523.25],
    pattern: [0, 3, -1, 1, 4, 3, 2, -1, 5, 4, 1, -1, 3, 2, 0, -1],
    punkGroove: "industrial",
    leadWave: "sawtooth",
    padWave: "sawtooth",
    stepMs: 196,
    filterHz: 1380,
    detune: 26,
    grit: 0.96,
    leadGain: 0.088,
    padGain: 0.074,
    reverbWet: 0.56,
    ambientType: "void",
  },
};

export class LiminalAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.started = false;
    this.master = null;
    this.musicBus = null;
    this.musicBaseGain = 0.28; // Lush, vibey ambient mix — never drowns out SFX!
    this.currentFloor = 0;
    this.reverb = null;
    this.reverbGain = null;
    this.siloEchoBus = null;
    this.waterEchoBus = null;
    this.musicFuzzBus = null;
    this.musicBrassBus = null;
    this.pinkBuf = null;
    this.brownBuf = null;

    this.ambientSrc = null;
    this.ambientFilter = null;
    this.ambientGain = null;
    this.ambientLfo = null;
    this.ambientLfoGain = null;
    this.humOsc = null;
    this.humGain = null;

    this.musicTimer = null;
    this.ambientEventTimer = null;
    this.stepIdx = 0;
    this.chordIdx = 0;
    this.currentTheme = THEME_FAMILIES.LOBBY;
    this.pitchShift = 1.0;
    this.apexDanger = false;
    this.activeBigBad = null;
    this.motionSilence = false;
    this.evaChiptune = false;
    this.inSilo = false;
    this.lastApexStepAt = 0;
    this.lastLandAt = 0;

    this.lastStepAt = 0;
    this.lastScrapeAt = 0;
  }

  unlock() {
    // Allow iOS Safari 17+ to play game audio even when the physical side ringer switch is silent!
    try {
      if (navigator.audioSession && navigator.audioSession.type !== "playback") {
        navigator.audioSession.type = "playback";
      }
    } catch {}

    const pokeIOSAudio = (ctx) => {
      try {
        if (ctx.state !== "running") {
          ctx.resume().catch(() => {});
        }
        // Playing a 1-sample silent buffer synchronously inside a gesture reliably unlocks iOS WebKit!
        const b = ctx.createBuffer(1, 1, 22050);
        const s = ctx.createBufferSource();
        s.buffer = b;
        s.connect(ctx.destination);
        s.start(0);
      } catch {}
    };

    if (this.started) {
      if (this.ctx && this.ctx.state !== "running") {
        pokeIOSAudio(this.ctx);
      }
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    pokeIOSAudio(this.ctx);

    // Master bus with gentle limiter compressor so layered music + Foley never clips!
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 4;
    comp.connect(this.ctx.destination);

    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.62;
    this.master.connect(comp);

    this.ctx.onstatechange = () => {
      if (this.ctx && this.ctx.state === "running" && this.master) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.62, this.ctx.currentTime, 0.03);
      }
    };

    // Dedicated music bus (sits ~7dB under SFX so footsteps, cranking, Ducky squeaks & hits always cut through!)
    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = this.musicBaseGain;
    this.musicBus.connect(this.master);

    // Build shared Stereo Convolver Reverb, Acoustic Echo Buses (Silo shaft + Water puddle), Fuzz-Amp & Brass Buses!
    this.reverb = this._createReverb(2.5, 2.4);
    this.reverbGain = this.ctx.createGain();
    this.reverbGain.gain.value = 0.44;
    this.reverb.connect(this.reverbGain);
    this.reverbGain.connect(this.master);

    this.siloEchoBus = this._createEchoBus(0.145, 0.225, 0.34, 1350, 1.0, 0.42);
    this.waterEchoBus = this._createEchoBus(0.105, 0.168, 0.30, 1850, 1.1, 0.40);

    // SFX buses -> full master; Music buses -> musicBus (so soundtrack never drowns out SFX!)
    this.fuzzBus = this._createFuzzAmpBus(this.master, 0.22);
    this.brassBus = this._createBrassHornBus(this.master, 0.52);
    this.musicFuzzBus = this._createFuzzAmpBus(this.musicBus, 0.12);
    this.musicBrassBus = this._createBrassHornBus(this.musicBus, 0.24);

    this.pinkBuf = this._createNoiseBuffer("pink", 3.0);
    this.brownBuf = this._createNoiseBuffer("brown", 3.0);

    this.started = true;
    this._startAmbientEngine();
    this._restartSequencer();
  }

  _makeSaturationCurve(amount = 28) {
    const n = 2048;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      // Asymmetric warm 1994 tube/tape fuzz curve (rich even + odd harmonics, never harsh digital buzz!)
      const shaped = Math.tanh((x + 0.08 * x * x) * amount * 0.14);
      curve[i] = shaped;
    }
    return curve;
  }

  _duckMusic(dipRatio = 0.62, holdSec = 0.24) {
    if (!this.ctx || !this.musicBus || this.muted) return;
    const now = this.ctx.currentTime;
    const target = this.musicBaseGain * dipRatio;
    try {
      this.musicBus.gain.cancelScheduledValues(now);
      this.musicBus.gain.setTargetAtTime(target, now, 0.02);
      this.musicBus.gain.setTargetAtTime(this.musicBaseGain, now + holdSec, 0.16);
    } catch {}
  }

  _createEchoBus(delayA = 0.14, delayB = 0.21, feedback = 0.32, filterHz = 1500, filterQ = 1.0, wetGain = 0.4) {
    // Dual-tap architectural slapback echo (hollow metallic Silo shaft & shimmering wet puddle echoes!)
    const input = this.ctx.createGain();
    input.gain.value = 1.0;

    const d1 = this.ctx.createDelay(1.0);
    d1.delayTime.value = delayA;
    const d2 = this.ctx.createDelay(1.0);
    d2.delayTime.value = delayB;

    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = filterHz;
    bp.Q.value = filterQ;

    const fb = this.ctx.createGain();
    fb.gain.value = feedback;

    const wet = this.ctx.createGain();
    wet.gain.value = wetGain;
    const revSend = this.ctx.createGain();
    revSend.gain.value = 0.38;

    input.connect(d1);
    d1.connect(bp);
    bp.connect(wet);
    bp.connect(d2);
    d2.connect(wet);
    d2.connect(fb);
    fb.connect(d1);

    wet.connect(this.master);
    wet.connect(revSend);
    revSend.connect(this.reverb);
    return input;
  }

  _createFuzzAmpBus(destNode = this.master, revAmt = 0.22) {
    // Grimy punk guitar/bass cabinet: asymmetric tape-fuzz WaveShaper -> warm cab lowpass -> mid punch -> dest + reverb!
    const input = this.ctx.createGain();
    input.gain.value = 1.0;
    const shaper = this.ctx.createWaveShaper();
    shaper.curve = this._makeSaturationCurve(34);
    shaper.oversample = "2x";
    const cabLP = this.ctx.createBiquadFilter();
    cabLP.type = "lowpass";
    cabLP.frequency.value = 2150;
    cabLP.Q.value = 1.3;
    const midBump = this.ctx.createBiquadFilter();
    midBump.type = "peaking";
    midBump.frequency.value = 640;
    midBump.Q.value = 1.1;
    midBump.gain.value = 4.5;
    const out = this.ctx.createGain();
    out.gain.value = 0.72;
    const revSend = this.ctx.createGain();
    revSend.gain.value = revAmt;
    input.connect(shaper);
    shaper.connect(cabLP);
    cabLP.connect(midBump);
    midBump.connect(out);
    out.connect(destNode);
    out.connect(revSend);
    revSend.connect(this.reverb);
    return input;
  }

  _createBrassHornBus(destNode = this.master, revAmt = 0.5) {
    // Grimy John Williams cinematic brass section: subtle tape warmth + French horn formant peak + hall reverb!
    const input = this.ctx.createGain();
    input.gain.value = 1.0;
    const warm = this.ctx.createWaveShaper();
    warm.curve = this._makeSaturationCurve(14);
    const formant = this.ctx.createBiquadFilter();
    formant.type = "peaking";
    formant.frequency.value = 820;
    formant.Q.value = 1.4;
    formant.gain.value = 5.0;
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 2900;
    const out = this.ctx.createGain();
    out.gain.value = 0.82;
    const revSend = this.ctx.createGain();
    revSend.gain.value = revAmt;
    input.connect(warm);
    warm.connect(formant);
    formant.connect(lp);
    lp.connect(out);
    out.connect(destNode);
    out.connect(revSend);
    revSend.connect(this.reverb);
    return input;
  }

  _createReverb(duration = 2.4, decay = 2.2) {
    const rate = this.ctx.sampleRate;
    const len = Math.floor(rate * duration);
    const impulse = this.ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        const white = Math.random() * 2 - 1;
        lp = lp * 0.72 + white * 0.28; // warm architectural damping
        data[i] = lp * env * 0.85;
      }
    }
    const conv = this.ctx.createConvolver();
    conv.buffer = impulse;
    return conv;
  }

  _createNoiseBuffer(type = "pink", seconds = 3.0) {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const out = buf.getChannelData(0);
    if (type === "brown") {
      let last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        last = (last + 0.025 * w) / 1.025;
        out[i] = Math.max(-1, Math.min(1, last * 3.4));
      }
    } else {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.96900 * b2 + w * 0.1538520;
        b3 = 0.86650 * b3 + w * 0.3104856;
        b4 = 0.55000 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.0168980;
        out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.08;
        b6 = w * 0.115926;
      }
    }
    return buf;
  }

  setMuted(m) {
    this.muted = m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0 : 0.62, this.ctx.currentTime, 0.04);
    }
  }

  setTheme(themeFamily, pitchShift = 1.0) {
    this.currentTheme = MUSIC_PROFILES[themeFamily] ? themeFamily : THEME_FAMILIES.LOBBY;
    this.pitchShift = pitchShift;
    if (!this.started) return;
    this._applyAmbientProfile();
    this._restartSequencer();
  }

  setFloor(floorNum = 0) {
    const next = Math.max(0, Math.floor(floorNum || 0));
    const prevSuite = Math.floor((this.currentFloor || 0) / 2) % 6;
    const nextSuite = Math.floor(next / 2) % 6;
    this.currentFloor = next;
    if (this.started && prevSuite !== nextSuite) {
      this._restartSequencer();
    }
  }

  _getKhBioshockSuite() {
    // 6 Vibey Kingdom Hearts (Yoko Shimomura piano/Rhodes/celesta) × BioShock (Rapture strings/1940s art-deco jazz waltz)
    // suites that shift organically every 2 floors so the atmosphere constantly evolves without ever getting obnoxious!
    const idx = Math.floor((this.currentFloor || 0) / 2) % 6;
    const SUITES = [
      {
        // Floors 00–01: "Traverse Lobby (1994)" — Wistful Dearly Beloved Maj7->Min9 Rhodes arpeggios + warm cello!
        name: "traverse_lobby",
        stepMs: 410,
        meter: 8,
        chords: [
          [174.61, 220.0, 261.63, 329.63],   // Fmaj7
          [164.81, 196.0, 246.94, 293.66],   // Em7
          [146.83, 174.61, 220.0, 261.63],   // Dm7
          [130.81, 196.0, 246.94, 293.66],   // Cmaj9
        ],
        melody: [523.25, 659.25, 783.99, 659.25, 587.33, -1, 523.25, 493.88, 440.0, -1, 523.25, 587.33, 659.25, -1, 493.88, -1],
        celesta: [1046.5, -1, -1, -1, 987.77, -1, -1, -1, 880.0, -1, -1, -1, 783.99, -1, -1, -1],
        rhodesVol: 0.082,
        stringVol: 0.056,
      },
      {
        // Floors 02–03: "Rapture Conduit" — Haunted BioShock underwater bowed cello + echoing glass celesta drops!
        name: "rapture_conduit",
        stepMs: 455,
        meter: 8,
        chords: [
          [146.83, 174.61, 220.0, 261.63],   // Dm7
          [116.54, 146.83, 174.61, 220.0],   // Bbmaj7
          [130.81, 155.56, 196.0, 233.08],   // Cm7
          [110.0, 138.59, 164.81, 196.0],    // A7 (haunted BioShock resolution!)
        ],
        melody: [440.0, -1, 523.25, 466.16, 440.0, -1, 349.23, -1, 392.0, -1, 466.16, 440.0, 329.63, -1, -1, -1],
        celesta: [-1, -1, 880.0, -1, -1, -1, 698.46, -1, -1, -1, 932.33, -1, -1, -1, 659.25, -1],
        rhodesVol: 0.072,
        stringVol: 0.068,
      },
      {
        // Floors 04–05: "Velvet Rain Ballroom (3/4 Waltz)" — BioShock 1940s haunted art-deco waltz + wistful piano!
        name: "velvet_waltz",
        stepMs: 395,
        meter: 6,
        chords: [
          [130.81, 155.56, 196.0, 246.94],   // Cm(maj7) — signature noir BioShock chord!
          [103.83, 130.81, 155.56, 196.0],   // Abmaj7
          [116.54, 146.83, 174.61, 207.65],  // Bb7
          [98.0, 123.47, 146.83, 185.0],     // G7b9 color
        ],
        melody: [523.25, 493.88, 392.0, 466.16, -1, 392.0, 622.25, 587.33, 466.16, 523.25, -1, -1],
        celesta: [783.99, -1, -1, 932.33, -1, -1, 1046.5, -1, -1, 987.77, -1, -1],
        rhodesVol: 0.078,
        stringVol: 0.064,
      },
      {
        // Floors 06–07: "Sunken Sublimity" — Ethereal floating Kingdom Hearts aquatic piano + lush shimmer!
        name: "sunken_sublimity",
        stepMs: 445,
        meter: 8,
        chords: [
          [196.0, 246.94, 293.66, 369.99],   // Gmaj7
          [164.81, 196.0, 246.94, 329.63],   // Em9
          [130.81, 164.81, 196.0, 246.94],   // Cmaj7
          [146.83, 185.0, 220.0, 293.66],    // Dadd9
        ],
        melody: [587.33, 739.99, 783.99, -1, 659.25, 587.33, 493.88, -1, 523.25, 659.25, 739.99, -1, 587.33, -1, -1, -1],
        celesta: [1174.66, -1, -1, 987.77, -1, -1, 783.99, -1, 1046.5, -1, -1, 880.0, -1, -1, -1, -1],
        rhodesVol: 0.078,
        stringVol: 0.062,
      },
      {
        // Floors 08–09: "Twilight Cul-de-Sac" — Cozy melancholy Traverse Town sunset Rhodes + soft chime echo!
        name: "twilight_culdesac",
        stepMs: 415,
        meter: 8,
        chords: [
          [164.81, 207.65, 246.94, 311.13],  // Emaj7
          [138.59, 164.81, 207.65, 246.94],  // C#m7
          [110.0, 138.59, 164.81, 207.65],   // Amaj7
          [123.47, 146.83, 185.0, 220.0],    // Bm7
        ],
        melody: [493.88, 622.25, 659.25, 493.88, 440.0, -1, 415.30, 329.63, 440.0, 493.88, 554.37, -1, 493.88, -1, -1, -1],
        celesta: [-1, 987.77, -1, -1, 830.61, -1, -1, -1, -1, 880.0, -1, -1, 739.99, -1, -1, -1],
        rhodesVol: 0.078,
        stringVol: 0.056,
      },
      {
        // Floors 10+ (cycles every 2 floors): "Golden Reverie" — Sweeping bittersweet Shimomura × Rapture finale!
        name: "golden_reverie",
        stepMs: 430,
        meter: 8,
        chords: [
          [146.83, 185.0, 220.0, 277.18],    // Dmaj7
          [123.47, 146.83, 185.0, 220.0],    // Bm7
          [196.0, 246.94, 293.66, 369.99],   // Gmaj7
          [164.81, 196.0, 246.94, 277.18],   // Em6 (classic Shimomura bittersweet turn!)
        ],
        melody: [587.33, 659.25, 739.99, 880.0, 739.99, -1, 659.25, 587.33, 493.88, 587.33, 659.25, -1, 554.37, -1, -1, -1],
        celesta: [1174.66, -1, -1, -1, 987.77, -1, -1, -1, 880.0, -1, -1, -1, 1108.73, -1, -1, -1],
        rhodesVol: 0.080,
        stringVol: 0.062,
      },
    ];
    return SUITES[idx];
  }

  _playKhRhodes(freq, now, dur = 1.25, vol = 0.078) {
    // Warm Yoko Shimomura / Traverse Town electric piano (pure Rhodes fundamental + crystalline bell tine!)
    if (!this.ctx || !this.musicBus) return;
    const f = freq * this.pitchShift;
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    const tineG = this.ctx.createGain();

    o1.type = "sine";
    o2.type = "triangle";
    o1.frequency.setValueAtTime(f, now);
    o2.frequency.setValueAtTime(f * 2.0, now);
    o2.detune.setValueAtTime((Math.random() - 0.5) * 8, now); // gentle analog Rhodes warmth

    lp.type = "lowpass";
    lp.frequency.setValueAtTime(Math.min(2800, f * 4.5), now);
    lp.frequency.exponentialRampToValueAtTime(Math.max(380, f * 1.3), now + dur);

    g.gain.setValueAtTime(0.0008, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0006, now + dur);

    tineG.gain.setValueAtTime(0.28, now);
    tineG.gain.exponentialRampToValueAtTime(0.02, now + Math.min(0.24, dur * 0.4));

    o1.connect(lp);
    o2.connect(tineG);
    tineG.connect(lp);
    lp.connect(g);
    g.connect(this.musicBus);
    const revS = this.ctx.createGain();
    revS.gain.value = 0.52;
    g.connect(revS);
    revS.connect(this.reverb);

    o1.start(now); o2.start(now);
    o1.stop(now + dur + 0.05); o2.stop(now + dur + 0.05);
  }

  _playBioshockStrings(chord, now, dur = 3.2, vol = 0.058) {
    // Haunted Garry Schyman / Rapture bowed cello & muted ballroom strings swell!
    if (!this.ctx || !this.musicBus || !chord || !chord.length) return;
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(920, now);
    lp.frequency.linearRampToValueAtTime(1380, now + dur * 0.45);
    lp.frequency.exponentialRampToValueAtTime(620, now + dur);

    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(0.0006, now);
    bus.gain.linearRampToValueAtTime(vol, now + dur * 0.32);
    bus.gain.setValueAtTime(vol * 0.85, now + dur * 0.72);
    bus.gain.exponentialRampToValueAtTime(0.0006, now + dur);

    lp.connect(bus);
    bus.connect(this.musicBus);
    const revS = this.ctx.createGain();
    revS.gain.value = 0.62;
    bus.connect(revS);
    revS.connect(this.reverb);

    chord.forEach((hz, idx) => {
      const o = this.ctx.createOscillator();
      o.type = idx === 0 ? "triangle" : "sawtooth";
      const mult = idx === 0 ? 0.5 : 1.0; // deep mournful Rapture cello bass
      o.frequency.setValueAtTime(hz * mult * this.pitchShift, now);
      o.detune.setValueAtTime((idx % 2 === 0 ? 1 : -1) * (8 + idx * 2.5), now);
      const vg = this.ctx.createGain();
      vg.gain.value = idx === 0 ? 0.55 : 0.24;
      o.connect(vg); vg.connect(lp);
      o.start(now); o.stop(now + dur + 0.08);
    });
  }

  _playCelestaDrop(freq, now, vol = 0.038) {
    // Delicate Dearly Beloved / Rapture music-box glass shimmer note!
    if (!this.ctx || !this.musicBus) return;
    const f = freq * this.pitchShift;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(f, now);
    g.gain.setValueAtTime(0.0006, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0005, now + 1.45);
    o.connect(g);
    g.connect(this.musicBus);
    const revS = this.ctx.createGain();
    revS.gain.value = 0.68;
    g.connect(revS);
    revS.connect(this.reverb);
    o.start(now);
    o.stop(now + 1.5);
  }

  setDynamicState(apexDanger = false, motionSilence = false, bigBadKind = null) {
    const prevDanger = this.apexDanger;
    const prevKind = this.activeBigBad;
    this.apexDanger = apexDanger;
    this.activeBigBad = apexDanger ? (bigBadKind || "bacteria") : null;
    this.motionSilence = motionSilence;
    // Dynamically shift music tempo & horror chase arrangement the instant a Big Bad shares the room!
    if (this.started && (prevDanger !== this.apexDanger || prevKind !== this.activeBigBad)) {
      this._restartSequencer();
    }
  }

  setEvaChiptune(active = false, forceRestart = false) {
    const next = Boolean(active);
    const changed = this.evaChiptune !== next;
    this.evaChiptune = next;
    if (!this.started) return;
    if (changed || forceRestart) {
      this._applyAmbientProfile();
      this._restartSequencer();
    }
  }

  setSiloAmbience(active = false) {
    const next = Boolean(active);
    if (this.inSilo === next) return;
    this.inSilo = next;
    if (!this.started) return;
    this._applyAmbientProfile();
  }

  _startAmbientEngine() {
    const ctx = this.ctx;
    // Continuous filtered pink/brown noise environmental bed
    this.ambientSrc = ctx.createBufferSource();
    this.ambientSrc.buffer = this.pinkBuf;
    this.ambientSrc.loop = true;

    this.ambientFilter = ctx.createBiquadFilter();
    this.ambientFilter.type = "bandpass";
    this.ambientFilter.frequency.value = 320;
    this.ambientFilter.Q.value = 1.2;

    this.ambientGain = ctx.createGain();
    this.ambientGain.gain.value = 0.07;

    // Gentle LFO breathing modulation on the ambient filter (waves, wind, HVAC airflow!)
    this.ambientLfo = ctx.createOscillator();
    this.ambientLfo.type = "sine";
    this.ambientLfo.frequency.value = 0.16;
    this.ambientLfoGain = ctx.createGain();
    this.ambientLfoGain.gain.value = 110;
    this.ambientLfo.connect(this.ambientLfoGain);
    this.ambientLfoGain.connect(this.ambientFilter.frequency);
    this.ambientLfo.start();

    this.ambientSrc.connect(this.ambientFilter);
    this.ambientFilter.connect(this.ambientGain);
    this.ambientGain.connect(this.master);

    // Dedicated continuous Exit CRT TV Snow / White-Noise channel (ramps up in Exit TV rooms until tapes are inserted!)
    this.tvStaticSrc = ctx.createBufferSource();
    this.tvStaticSrc.buffer = this.pinkBuf;
    this.tvStaticSrc.loop = true;
    this.tvStaticHp = ctx.createBiquadFilter();
    this.tvStaticHp.type = "bandpass";
    this.tvStaticHp.frequency.value = 2650;
    this.tvStaticHp.Q.value = 0.65;
    this.tvStaticGain = ctx.createGain();
    this.tvStaticGain.gain.value = 0.0001;
    this.tvStaticSrc.connect(this.tvStaticHp);
    this.tvStaticHp.connect(this.tvStaticGain);
    this.tvStaticGain.connect(this.master);
    this.tvStaticSrc.start();
    this.ambientGain.connect(this.reverb);
    this.ambientSrc.start();

    // Subtle 60Hz/120Hz fluorescent electrical ballast hum (active in Lobby/Office/Pipes)
    this.humOsc = ctx.createOscillator();
    this.humOsc.type = "sawtooth";
    this.humOsc.frequency.value = 60;
    const humLP = ctx.createBiquadFilter();
    humLP.type = "lowpass";
    humLP.frequency.value = 195;
    this.humGain = ctx.createGain();
    this.humGain.gain.value = 0.025;
    this.humOsc.connect(humLP);
    humLP.connect(this.humGain);
    this.humGain.connect(this.master);
    this.humOsc.start();

    this._applyAmbientProfile();

    // Periodic live ambient foley events (water droplets, steam puffs, distant chimes, vinyl pops!)
    if (this.ambientEventTimer) clearInterval(this.ambientEventTimer);
    this.ambientEventTimer = setInterval(() => this._triggerAmbientFoley(), 2300);
  }

  _applyAmbientProfile() {
    if (!this.ctx || !this.ambientFilter) return;
    const prof = MUSIC_PROFILES[this.currentTheme] || MUSIC_PROFILES[THEME_FAMILIES.LOBBY];
    const now = this.ctx.currentTime;
    if (this.evaChiptune) {
      // Crisp arcade/console dry presence for 8-bit Evangelion chiptune!
      this.reverbGain.gain.setTargetAtTime(0.18, now, 0.2);
      this.ambientGain.gain.setTargetAtTime(0.015, now, 0.2);
      this.humGain.gain.setTargetAtTime(0.002, now, 0.2);
      return;
    }
    if (this.inSilo) {
      // Subtle vertical-shaft industrial ventilation hum + echoing cavernous reverb!
      this.reverbGain.gain.setTargetAtTime(Math.max(prof.reverbWet, 0.64), now, 0.25);
      this.ambientFilter.type = "bandpass";
      this.ambientFilter.frequency.setTargetAtTime(240, now, 0.25);
      this.ambientFilter.Q.setTargetAtTime(1.1, now, 0.25);
      this.ambientGain.gain.setTargetAtTime(0.088, now, 0.25);
      this.ambientLfo.frequency.setTargetAtTime(0.24, now, 0.25);
      this.ambientLfoGain.gain.setTargetAtTime(55, now, 0.25);
      this.humGain.gain.setTargetAtTime(0.026, now, 0.25);
      return;
    }
    this.reverbGain.gain.setTargetAtTime(prof.reverbWet, now, 0.35);

    const a = (this.currentFloor === 1 || this.currentFloor === 4) ? "rain_office" : prof.ambientType;
    if (a === "fluorescent") {
      this.ambientFilter.type = "bandpass";
      this.ambientFilter.frequency.setTargetAtTime(420, now, 0.3);
      this.ambientFilter.Q.setTargetAtTime(0.8, now, 0.3);
      this.ambientGain.gain.setTargetAtTime(0.065, now, 0.3);
      this.ambientLfo.frequency.setTargetAtTime(0.12, now, 0.3);
      this.ambientLfoGain.gain.setTargetAtTime(45, now, 0.3);
      this.humGain.gain.setTargetAtTime(0.032, now, 0.3);
    } else if (a === "water_pools" || a === "ocean") {
      this.ambientFilter.type = "bandpass";
      this.ambientFilter.frequency.setTargetAtTime(a === "ocean" ? 280 : 520, now, 0.3);
      this.ambientFilter.Q.setTargetAtTime(1.4, now, 0.3);
      this.ambientGain.gain.setTargetAtTime(0.095, now, 0.3);
      this.ambientLfo.frequency.setTargetAtTime(0.22, now, 0.3);
      this.ambientLfoGain.gain.setTargetAtTime(180, now, 0.3);
      this.humGain.gain.setTargetAtTime(0.004, now, 0.3);
    } else if (a === "industrial") {
      this.ambientFilter.type = "lowpass";
      this.ambientFilter.frequency.setTargetAtTime(260, now, 0.3);
      this.ambientGain.gain.setTargetAtTime(0.11, now, 0.3);
      this.ambientLfo.frequency.setTargetAtTime(0.35, now, 0.3);
      this.ambientLfoGain.gain.setTargetAtTime(75, now, 0.3);
      this.humGain.gain.setTargetAtTime(0.042, now, 0.3);
    } else if (a === "rain_office") {
      this.ambientFilter.type = "highpass";
      this.ambientFilter.frequency.setTargetAtTime(950, now, 0.3);
      this.ambientGain.gain.setTargetAtTime(0.055, now, 0.3);
      this.ambientLfoGain.gain.setTargetAtTime(140, now, 0.3);
      this.humGain.gain.setTargetAtTime(0.014, now, 0.3);
    } else if (a === "wind_meadow") {
      this.ambientFilter.type = "bandpass";
      this.ambientFilter.frequency.setTargetAtTime(640, now, 0.3);
      this.ambientFilter.Q.setTargetAtTime(1.8, now, 0.3);
      this.ambientGain.gain.setTargetAtTime(0.085, now, 0.3);
      this.ambientLfo.frequency.setTargetAtTime(0.18, now, 0.3);
      this.ambientLfoGain.gain.setTargetAtTime(280, now, 0.3);
      this.humGain.gain.setTargetAtTime(0.002, now, 0.3);
    } else {
      this.ambientFilter.type = "lowpass";
      this.ambientFilter.frequency.setTargetAtTime(360, now, 0.3);
      this.ambientGain.gain.setTargetAtTime(0.075, now, 0.3);
      this.humGain.gain.setTargetAtTime(0.012, now, 0.3);
    }
  }

  _triggerAmbientFoley() {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running" || this.evaChiptune) return;
    const prof = MUSIC_PROFILES[this.currentTheme] || MUSIC_PROFILES[THEME_FAMILIES.LOBBY];
    const now = this.ctx.currentTime;

    // Subtle echoing Silo vertical-shaft ambience (distant pipe clink, soft water drip, gentle vent gust!)
    if (this.inSilo) {
      const r = Math.random();
      if (r < 0.44) {
        // Distant hollow metallic pipe ping echoing up the shaft
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const hz = [440, 523.25, 622.25, 740][Math.floor(Math.random() * 4)];
        o.type = "triangle";
        o.frequency.setValueAtTime(hz, now);
        o.frequency.exponentialRampToValueAtTime(hz * 0.92, now + 0.24);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.022, now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0005, now + 0.28);
        o.connect(g);
        g.connect(this.reverb);
        o.start(now);
        o.stop(now + 0.3);
      } else if (r < 0.78) {
        // Soft echoing silo water droplet
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const b = 760 + Math.random() * 520;
        o.type = "sine";
        o.frequency.setValueAtTime(b, now);
        o.frequency.exponentialRampToValueAtTime(b * 1.55, now + 0.055);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.026, now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0005, now + 0.12);
        o.connect(g);
        g.connect(this.reverb);
        o.start(now);
        o.stop(now + 0.14);
      } else {
        // Soft distant HVAC air sigh
        const src = this.ctx.createBufferSource();
        src.buffer = this.pinkBuf;
        const bp = this.ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = 920;
        bp.Q.value = 1.6;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.024, now + 0.18);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 0.75);
        src.connect(bp); bp.connect(g); g.connect(this.reverb);
        src.start(now, Math.random() * 1.5, 0.8);
      }
      return;
    }

    const a = (this.currentFloor === 1 || this.currentFloor === 4) ? "rain_office" : prof.ambientType;

    if ((a === "water_pools" || a === "ocean") && Math.random() < 0.72) {
      // Cavernous echoing water droplet!
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const base = 680 + Math.random() * 620;
      osc.type = "sine";
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.65, now + 0.065);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.14);
      osc.connect(gain);
      gain.connect(this.reverb);
      osc.start(now);
      osc.stop(now + 0.16);
    } else if (a === "industrial" && Math.random() < 0.65) {
      // Pressurized steam pipe hiss burst!
      const src = this.ctx.createBufferSource();
      src.buffer = this.pinkBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "highpass";
      bp.frequency.value = 1800;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.06, now + 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.reverb);
      src.start(now, Math.random() * 1.5, 0.9);
    } else if (a === "wind_meadow" && Math.random() < 0.55) {
      // Whimsical distant sunlit windchime shimmer!
      const notes = [880, 1046.5, 1174.66, 1318.5];
      const f = notes[Math.floor(Math.random() * notes.length)];
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.028, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0006, now + 0.9);
      osc.connect(g);
      g.connect(this.reverb);
      osc.start(now);
      osc.stop(now + 0.95);
    } else if (a === "vinyl" && Math.random() < 0.8) {
      // Subtle 1920s vinyl dust crackle
      const src = this.ctx.createBufferSource();
      src.buffer = this.pinkBuf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = "bandpass";
      hp.frequency.value = 3400;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.03, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      src.connect(hp);
      hp.connect(g);
      g.connect(this.master);
      src.start(now, Math.random() * 2, 0.045);
    }
  }

  _restartSequencer() {
    if (this.musicTimer) clearInterval(this.musicTimer);
    const prof = MUSIC_PROFILES[this.currentTheme] || MUSIC_PROFILES[THEME_FAMILIES.LOBBY];
    this.stepIdx = 0;
    this.chordIdx = 0;
    if (this.evaChiptune) {
      // Energetic 8-bit NES chiptune tempo for the Secret Anime / EVA-01 Den!
      this.musicTimer = setInterval(() => this._playEvaChiptuneStep(), 168);
      this._playEvaChiptuneStep();
      return;
    }
    const suite = this._getKhBioshockSuite();
    const chaseStepMs = this.apexDanger
      ? (this.activeBigBad === "voidwarden" ? 245 : 220)
      : suite.stepMs;
    this._playBioshockStrings(suite.chords[0], this.ctx.currentTime, (suite.stepMs / 1000) * (suite.meter + 1.5), suite.stringVol);
    this.musicTimer = setInterval(() => this._playMusicStep(), chaseStepMs);
  }

  _playEvaChiptuneStep() {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    // Iconic 8-bit chiptune arrangement of "A Cruel Angel's Thesis" (C minor, 64-step NES loop!)
    const C5 = 523.25, Eb5 = 622.25, F5 = 698.46, G5 = 783.99, Ab5 = 830.61, Bb5 = 932.33, C6 = 1046.50;
    const D5 = 587.33, Bb4 = 466.16;
    const lead = [
      // Phrase 1: "Zankoku na tenshi no you ni..."
      C5,  0,   Eb5, 0,   F5,  0,   Eb5, F5,
      F5,  F5,  Bb5, Ab5, G5,  F5,  G5,  0,
      // Phrase 2: "Shounen yo shinwa ni nare..."
      G5,  0,   Bb5, 0,   C6,  0,   F5,  Eb5,
      Bb5, Bb5, G5,  Bb5, Bb5, C6,  0,   0,
      // Phrase 3: Soaring answer riff
      C5,  0,   Eb5, 0,   F5,  0,   Eb5, F5,
      F5,  F5,  Bb5, Ab5, G5,  F5,  G5,  0,
      // Phrase 4: Dramatic turnaround into loop!
      Eb5, 0,   F5,  0,   G5,  Ab5, G5,  F5,
      Eb5, D5,  C5,  Bb4, C5,  0,   0,   0,
    ];
    // Driving 8-bit triangle bassline (Cm -> Fm -> Bb -> Eb -> Ab -> Fm -> G -> Cm)
    const C3 = 130.81, F3 = 174.61, Bb2 = 116.54, Eb3 = 155.56, Ab2 = 103.83, G2 = 98.00;
    const bassRoots = [C3, F3, Bb2, Eb3, Ab2, F3, G2, C3];

    const i = this.stepIdx % lead.length;
    this.stepIdx++;

    // 1. NES Square Lead + Harmony Sparkle
    const note = lead[i];
    if (note > 0) {
      const o = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      o.type = "square";
      o.frequency.setValueAtTime(note, now);
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(2800, now);
      const isHeld = lead[(i + 1) % lead.length] === 0;
      const dur = isHeld ? 0.27 : 0.14;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.038, now + 0.008);
      g.gain.setValueAtTime(0.032, now + dur * 0.65);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      o.connect(lp); lp.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now); o.stop(now + dur + 0.02);

      // Subtle octave-down pulse harmony on strong beats
      if (i % 4 === 0) {
        const h = this.ctx.createOscillator();
        const hg = this.ctx.createGain();
        h.type = "square";
        h.frequency.setValueAtTime(note * 0.5, now);
        hg.gain.setValueAtTime(0.014, now);
        hg.gain.exponentialRampToValueAtTime(0.0008, now + 0.15);
        h.connect(lp); // share warm NES filter
        h.connect(hg); hg.connect(this.master);
        h.start(now); h.stop(now + 0.16);
      }
    }

    // 2. Bouncy 8-bit Octaved Triangle Bass (softened so Anime Den sits comfortably!)
    const root = bassRoots[Math.floor(i / 8) % bassRoots.length];
    const bFreq = i % 2 === 0 ? root : root * 2.0;
    const bo = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    bo.type = "triangle";
    bo.frequency.setValueAtTime(bFreq, now);
    bg.gain.setValueAtTime(0.056, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    bo.connect(bg); bg.connect(this.master);
    bo.start(now); bo.stop(now + 0.14);

    // 3. Soft 8-bit Kick & Light Hi-Hat/Snare
    if (i % 4 === 0) {
      const k = this.ctx.createOscillator();
      const kg = this.ctx.createGain();
      k.type = "sine";
      k.frequency.setValueAtTime(135, now);
      k.frequency.exponentialRampToValueAtTime(42, now + 0.07);
      kg.gain.setValueAtTime(0.068, now);
      kg.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      k.connect(kg); kg.connect(this.master);
      k.start(now); k.stop(now + 0.09);
    } else if (i % 4 === 2 && this.pinkBuf) {
      const s = this.ctx.createBufferSource();
      s.buffer = this.pinkBuf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = "highpass"; hp.frequency.value = 1800;
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.032, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      s.connect(hp); hp.connect(sg); sg.connect(this.master);
      s.start(now, Math.random() * 1.5, 0.08);
    } else if (i % 2 === 1 && this.pinkBuf) {
      const hh = this.ctx.createBufferSource();
      hh.buffer = this.pinkBuf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = "highpass"; hp.frequency.value = 5200;
      const hg = this.ctx.createGain();
      hg.gain.setValueAtTime(0.015, now);
      hg.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      hh.connect(hp); hp.connect(hg); hg.connect(this.master);
      hh.start(now, Math.random() * 1.5, 0.035);
    }
  }

  playEvaFanfare() {
    // Explosive 8-bit Evangelion sync chord burst when inspecting the EVA-01 Standee!
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 622.25, 698.46, 932.33, 1046.5];
    notes.forEach((hz, idx) => {
      const t = now + idx * 0.055;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "square";
      o.frequency.setValueAtTime(hz, t);
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(t); o.stop(t + 0.26);
    });
  }

  _playPadChord() {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running" || this.motionSilence) return;
    const prof = MUSIC_PROFILES[this.currentTheme] || MUSIC_PROFILES[THEME_FAMILIES.LOBBY];
    const chord = prof.chords[this.chordIdx % prof.chords.length];
    const now = this.ctx.currentTime;
    const dur = (prof.stepMs / 1000) * 8.4;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(this.apexDanger ? 420 : prof.filterHz * 0.72, now);

    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(0.0008, now);
    bus.gain.linearRampToValueAtTime(prof.padGain, now + 0.65);
    bus.gain.setValueAtTime(prof.padGain * 0.9, now + dur * 0.68);
    bus.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    filter.connect(bus);
    bus.connect(this.musicBus || this.master);
    const padRev = this.ctx.createGain();
    padRev.gain.value = 0.42;
    bus.connect(padRev);
    padRev.connect(this.reverb);

    // Rich 3-voice warm chord + deep sub-bass root!
    chord.forEach((hz, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = idx === 0 ? "sine" : prof.padWave;
      const mult = idx === 0 ? 0.5 : 1.0; // sub-octave warm bass on root!
      osc.frequency.setValueAtTime(hz * mult * this.pitchShift, now);
      osc.detune.setValueAtTime((idx % 2 === 0 ? 1 : -1) * (this.apexDanger ? 22 : prof.detune * 0.6), now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + dur + 0.08);
    });
  }

  // --- GRIMY JOHN WILLIAMS PUNK × HAUNTED VHS INSTRUMENT VOICES ---
  _playWilliamsBrass(freq, now, dur = 0.45, vol = 0.085, grit = 0.65, isMusic = false) {
    const dest = isMusic ? (this.musicBrassBus || this.brassBus) : this.brassBus;
    if (!this.ctx || !dest) return;
    const flutter = (Math.random() - 0.5) * 14; // organic 1994 VHS tape wobble
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const flt = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o1.type = "sawtooth";
    o2.type = "sawtooth";
    o1.frequency.setValueAtTime(freq, now);
    o2.frequency.setValueAtTime(freq * 0.5, now); // low trombone octave reinforcement!
    o1.detune.setValueAtTime(6 + flutter, now);
    o2.detune.setValueAtTime(-7 - flutter, now);

    // Classic John Williams brass bell flare (quick bloom from muffled -> blazing -> warm sustain!)
    flt.type = "lowpass";
    flt.Q.value = 2.2;
    flt.frequency.setValueAtTime(Math.max(320, freq * 0.8), now);
    flt.frequency.exponentialRampToValueAtTime(Math.min(3400, freq * (3.2 + grit * 1.4)), now + 0.055);
    flt.frequency.exponentialRampToValueAtTime(Math.max(460, freq * 1.6), now + dur);

    g.gain.setValueAtTime(0.0008, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.032);
    g.gain.setValueAtTime(vol * 0.82, now + dur * 0.62);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    const subG = this.ctx.createGain();
    subG.gain.value = 0.45;
    o1.connect(flt);
    o2.connect(subG);
    subG.connect(flt);
    flt.connect(g);
    g.connect(dest);

    o1.start(now); o2.start(now);
    o1.stop(now + dur + 0.04); o2.stop(now + dur + 0.04);
  }

  _playPunkPowerChord(rootHz, now, dur = 0.19, vol = 0.085, palmMute = false, isMusic = false) {
    const dest = isMusic ? (this.musicFuzzBus || this.fuzzBus) : this.fuzzBus;
    if (!this.ctx || !dest) return;
    // Grimy root + power 5th + sub bass through asymmetric garage-tape Fuzz Amp!
    const freqs = [rootHz, rootHz * 1.498, rootHz * 2.0];
    const flt = this.ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.setValueAtTime(palmMute ? 680 : 1850, now);
    flt.frequency.exponentialRampToValueAtTime(palmMute ? 280 : 620, now + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    flt.connect(g);
    g.connect(dest);
    freqs.forEach((hz, idx) => {
      const o = this.ctx.createOscillator();
      o.type = idx === 0 ? "sawtooth" : "square";
      o.frequency.setValueAtTime(hz, now);
      o.detune.setValueAtTime((idx - 1) * 9 + (Math.random() - 0.5) * 6, now);
      const og = this.ctx.createGain();
      og.gain.value = idx === 0 ? 0.52 : idx === 1 ? 0.34 : 0.20;
      o.connect(og); og.connect(flt);
      o.start(now); o.stop(now + dur + 0.03);
    });
  }

  _playPunkBackroomsDrum(kind, now, accent = 1.0, isMusic = false) {
    if (!this.ctx) return;
    const outBus = isMusic ? (this.musicBus || this.master) : this.master;
    const fBus = isMusic ? (this.musicFuzzBus || this.musicBus || this.master) : (this.fuzzBus || this.master);
    const revGainScale = isMusic ? 0.42 : 0.9;
    if (kind === "kick" || kind === "timpani") {
      // Orchestral Timpani × Garage Punk Kick hybrid!
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(kind === "timpani" ? 132 : 118, now);
      o.frequency.exponentialRampToValueAtTime(kind === "timpani" ? 56 : 42, now + (kind === "timpani" ? 0.16 : 0.09));
      g.gain.setValueAtTime(0.18 * accent, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + (kind === "timpani" ? 0.24 : 0.12));
      o.connect(g); g.connect(outBus);
      if (kind === "timpani") {
        const rs = this.ctx.createGain(); rs.gain.value = revGainScale;
        g.connect(rs); rs.connect(this.reverb);
      }
      o.start(now); o.stop(now + 0.26);
    } else if (kind === "snare" && this.pinkBuf) {
      // Grimy lo-fi garage punk snare crack (overdriven pink burst + 190Hz woody shell!)
      const src = this.ctx.createBufferSource();
      src.buffer = this.pinkBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass"; bp.frequency.value = 1850; bp.Q.value = 0.8;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.13 * accent, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.13);
      src.connect(bp); bp.connect(g);
      g.connect(fBus);
      src.start(now, Math.random() * 1.5, 0.14);

      const body = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      body.type = "triangle";
      body.frequency.setValueAtTime(195, now);
      body.frequency.exponentialRampToValueAtTime(115, now + 0.06);
      bg.gain.setValueAtTime(0.08 * accent, now);
      bg.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      body.connect(bg); bg.connect(outBus);
      body.start(now); body.stop(now + 0.08);
    } else if (kind === "solenoid_hat" && this.pinkBuf) {
      // Unique EXT3 signature: crisp VCR Solenoid Click × Trashy Punk Hi-Hat!
      const src = this.ctx.createBufferSource();
      src.buffer = this.pinkBuf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = "highpass"; hp.frequency.value = 5400;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.042 * accent, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.045);
      src.connect(hp); hp.connect(g); g.connect(outBus);
      src.start(now, Math.random() * 1.8, 0.05);
    } else if (kind === "pipe_clang") {
      // Unheard-before Backrooms metallic boiler-pipe percussion accent!
      [412, 628, 1086].forEach((hz, i) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = i === 0 ? "triangle" : "sine";
        o.frequency.setValueAtTime(hz, now);
        g.gain.setValueAtTime((i === 0 ? 0.045 : 0.022) * accent * (isMusic ? 0.55 : 1.0), now);
        g.gain.exponentialRampToValueAtTime(0.0006, now + 0.22);
        o.connect(g); g.connect(this.reverb);
        o.start(now); o.stop(now + 0.24);
      });
    } else if (kind === "ghost_glass") {
      // Haunted VHS bowed-glass / theremin overtone floating behind the punk brass!
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "sine";
      const base = 987.77 * this.pitchShift;
      o.frequency.setValueAtTime(base, now);
      o.frequency.linearRampToValueAtTime(base * 1.03, now + 0.55);
      g.gain.setValueAtTime(0.0006, now);
      g.gain.linearRampToValueAtTime(0.020 * accent * (isMusic ? 0.58 : 1.0), now + 0.18);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.72);
      o.connect(g); g.connect(this.reverb);
      o.start(now); o.stop(now + 0.75);
    }
  }

  _playMusicStep() {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const suite = this._getKhBioshockSuite();

    // CINEMATIC BIOSHOCK × KINGDOM HEARTS BOSS TENSION (tense low-string ostinato + urgent staccato piano — never harsh!)
    if (this.apexDanger) {
      const s = this.stepIdx;
      const ostinato = [146.83, 174.61, 155.56, 174.61, 146.83, 207.65, 196.0, 174.61];
      const note = ostinato[s % ostinato.length];
      this._playKhRhodes(note * 2.0, now, 0.24, 0.072);
      if (s % 4 === 0) {
        this._playBioshockStrings([note * 0.5, note, note * 1.189], now, 0.95, 0.068);
        this._playPunkBackroomsDrum("timpani", now, 0.62, true);
      }
      if (s % 8 === 6) {
        this._playCelestaDrop(note * 4.0, now, 0.042);
      }
      this.stepIdx++;
      return;
    }

    // Level 94 (Motion) authentic lore: night silences the music!
    if (this.motionSilence) {
      this.stepIdx++;
      return;
    }

    const meter = suite.meter || 8;
    const stepInBar = this.stepIdx % meter;
    if (this.stepIdx > 0 && stepInBar === 0) {
      this.chordIdx++;
      const ch = suite.chords[this.chordIdx % suite.chords.length];
      this._playBioshockStrings(ch, now, (suite.stepMs / 1000) * (meter + 1.8), suite.stringVol);
    }

    const chord = suite.chords[this.chordIdx % suite.chords.length];

    // 1) Gentle Kingdom Hearts arpeggiated Rhodes accompaniment (soft harmonic breathing!)
    if (stepInBar === 0) {
      this._playKhRhodes(chord[0] * 1.0, now, 1.5, suite.rhodesVol * 0.82);
    } else if (stepInBar === 2) {
      this._playKhRhodes(chord[1] * 1.0, now, 1.15, suite.rhodesVol * 0.62);
    } else if (stepInBar === 4 && chord[2]) {
      this._playKhRhodes(chord[2] * 1.0, now, 1.1, suite.rhodesVol * 0.58);
    } else if (meter === 8 && stepInBar === 6 && chord[3]) {
      this._playKhRhodes(chord[3] * 1.0, now, 1.0, suite.rhodesVol * 0.54);
    }

    // 2) Wistful Shimomura / BioShock Rhodes melody voice!
    const mel = suite.melody[this.stepIdx % suite.melody.length];
    if (mel > 0) {
      this._playKhRhodes(mel, now, (suite.stepMs / 1000) * 2.4, suite.rhodesVol);
    }

    // 3) Floating music-box celesta drop + rare subtle haunted room shimmer!
    const cel = suite.celesta[this.stepIdx % suite.celesta.length];
    if (cel > 0) {
      this._playCelestaDrop(cel, now + 0.04, 0.036);
    }

    this.stepIdx++;
  }

  // --- Rich Layered Foley SFX ---

  playStep(inWater = false, scalePitch = 1.0) {
    if (!this.started || this.muted) return;
    const now = this.ctx.currentTime;
    if (now - this.lastStepAt < 0.21) return;
    this.lastStepAt = now;

    if (inWater) {
      // Rich layered water wading splash + liquid slosh + rising droplet pop + tiled-room echo!
      const src = this.ctx.createBufferSource();
      src.buffer = this.pinkBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(920 + Math.random() * 480, now);
      bp.frequency.exponentialRampToValueAtTime(1950, now + 0.12);
      bp.Q.value = 1.25;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.19, now + 0.018);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(this.master);
      ng.connect(this.reverb);
      if (this.waterEchoBus) ng.connect(this.waterEchoBus);
      if (this.inSilo && this.siloEchoBus) ng.connect(this.siloEchoBus);
      src.start(now, Math.random() * 2, 0.22);

      // Secondary water droplet slosh + bubble plink
      for (let b = 0; b < 2; b++) {
        const off = b * 0.055;
        const pop = this.ctx.createOscillator();
        const pg = this.ctx.createGain();
        pop.type = "sine";
        const bf = (310 + b * 140 + Math.random() * 160) * scalePitch;
        pop.frequency.setValueAtTime(bf, now + off);
        pop.frequency.exponentialRampToValueAtTime(bf * 2.15, now + off + 0.07);
        pg.gain.setValueAtTime(b === 0 ? 0.075 : 0.045, now + off);
        pg.gain.exponentialRampToValueAtTime(0.001, now + off + 0.085);
        pop.connect(pg);
        pg.connect(this.master);
        pg.connect(this.reverb);
        if (this.waterEchoBus) pg.connect(this.waterEchoBus);
        pop.start(now + off);
        pop.stop(now + off + 0.09);
      }
    } else {
      // Tactile shoe-on-carpet / stone foley (soft brown-noise brush + muffled sole thud; echoes in Silo shafts!)
      const src = this.ctx.createBufferSource();
      src.buffer = this.brownBuf;
      const lp = this.ctx.createBiquadFilter();
      lp.type = "bandpass";
      lp.frequency.setValueAtTime((480 + Math.random() * 180) * scalePitch, now);
      lp.Q.value = 1.2;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.095, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      src.connect(lp);
      lp.connect(ng);
      ng.connect(this.master);
      if (this.inSilo && this.siloEchoBus) ng.connect(this.siloEchoBus);
      src.start(now, Math.random() * 2, 0.085);

      const thud = this.ctx.createOscillator();
      const tg = this.ctx.createGain();
      thud.type = "sine";
      thud.frequency.setValueAtTime(115 * scalePitch, now);
      thud.frequency.exponentialRampToValueAtTime(48 * scalePitch, now + 0.05);
      tg.gain.setValueAtTime(0.055, now);
      tg.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      thud.connect(tg);
      tg.connect(this.master);
      if (this.inSilo && this.siloEchoBus) tg.connect(this.siloEchoBus);
      thud.start(now);
      thud.stop(now + 0.06);
    }
  }

  playCrack() {
    if (!this.started || this.muted) return;
    const now = this.ctx.currentTime;
    // Crisp snapping stone/tile fracture noise + low crack
    const src = this.ctx.createBufferSource();
    src.buffer = this.pinkBuf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = "bandpass";
    hp.frequency.setValueAtTime(1600, now);
    hp.Q.value = 2.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.master);
    g.connect(this.reverb);
    src.start(now, Math.random() * 2, 0.12);
  }

  playPitfall() {
    if (!this.started || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.pinkBuf;
    const lp = this.ctx.createBiquadFilter();
    lp.type = "bandpass";
    lp.frequency.setValueAtTime(900, now);
    lp.frequency.exponentialRampToValueAtTime(140, now + 0.45);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    src.connect(lp);
    lp.connect(g);
    g.connect(this.master);
    g.connect(this.reverb);
    src.start(now, Math.random() * 1.5, 0.5);
  }

  playFurnitureScrape() {
    if (!this.started || this.muted) return;
    const now = this.ctx.currentTime;
    if (now - this.lastScrapeAt < 0.35) return;
    this.lastScrapeAt = now;

    const src = this.ctx.createBufferSource();
    src.buffer = this.brownBuf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(220 + Math.random() * 120, now);
    bp.Q.value = 4.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    g.connect(this.reverb);
    src.start(now, Math.random() * 2, 0.3);
  }

  playPulse() {
    if (!this.started || this.muted) return;
    const now = this.ctx.currentTime;
    this._duckMusic(0.68, 0.18);
    // Grimy Punk Power-Chord CHUG + Orchestral Timpani Thump + CRT Magnetic Zap!
    this._playPunkBackroomsDrum("timpani", now, 1.15);
    this._playPunkPowerChord(110.0 * this.pitchShift, now, 0.20, 0.11, false);

    [330, 495, 660].forEach((f, i) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = i === 0 ? "sawtooth" : "triangle";
      o.frequency.setValueAtTime(f, now);
      o.frequency.exponentialRampToValueAtTime(f * 1.48, now + 0.055);
      o.frequency.exponentialRampToValueAtTime(f * 0.72, now + 0.24);
      g.gain.setValueAtTime(0.055, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      o.connect(g);
      g.connect(this.fuzzBus || this.master);
      if (this.inSilo && this.siloEchoBus) g.connect(this.siloEchoBus);
      o.start(now);
      o.stop(now + 0.28);
    });
  }

  playDash() {
    if (!this.started || this.muted) return;
    const now = this.ctx.currentTime;
    // VHS Fast-Forward ZWWIP + Grimy Punk Guitar Pick-Slide!
    const src = this.ctx.createBufferSource();
    src.buffer = this.pinkBuf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2200, now);
    bp.frequency.exponentialRampToValueAtTime(420, now + 0.15);
    bp.Q.value = 1.8;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    src.connect(bp); bp.connect(g); g.connect(this.fuzzBus || this.master);
    src.start(now, Math.random() * 2, 0.17);

    // Quick fuzz guitar pick-slide downstroke
    const ps = this.ctx.createOscillator();
    const pg = this.ctx.createGain();
    ps.type = "sawtooth";
    ps.frequency.setValueAtTime(640, now);
    ps.frequency.exponentialRampToValueAtTime(140, now + 0.12);
    pg.gain.setValueAtTime(0.065, now);
    pg.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    ps.connect(pg); pg.connect(this.fuzzBus || this.master);
    ps.start(now); ps.stop(now + 0.14);
  }

  playDrink() {
    if (!this.started || this.muted) return;
    const now = this.ctx.currentTime;
    // Realistic double-glug liquid swallow + warm crystalline relief chord
    [0, 0.13].forEach((off) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(240, now + off);
      o.frequency.exponentialRampToValueAtTime(520, now + off + 0.08);
      g.gain.setValueAtTime(0.11, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.1);
      o.connect(g);
      g.connect(this.master);
      o.start(now + off);
      o.stop(now + off + 0.11);
    });
    [523.25, 659.25, 783.99, 987.77].forEach((f, i) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(f, now + 0.18 + i * 0.045);
      g.gain.setValueAtTime(0.06, now + 0.18 + i * 0.045);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.72 + i * 0.045);
      o.connect(g);
      g.connect(this.reverb);
      o.start(now + 0.18 + i * 0.045);
      o.stop(now + 0.78 + i * 0.045);
    });
  }

  playCrank(sustained = false) {
    if (this.muted) return;
    if (!this.started) this.unlock();
    if (!this.ctx) return;
    if (this.ctx.state === "suspended") {
      try { this.ctx.resume(); } catch {}
    }
    const now = this.ctx.currentTime;
    // Crisp tactile multi-tooth mechanical hand-crank ratchet + dynamo coil whir (audible on phone speakers too!)
    const vol = sustained ? 0.52 : 1.0;
    const clicks = sustained ? [0, 0.06] : [0, 0.042, 0.084];
    clicks.forEach((off, i) => {
      if (this.pinkBuf) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.pinkBuf;
        const bp = this.ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(1950 + i * 340, now + off);
        bp.Q.value = 2.6;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.24 * vol, now + off);
        g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.036);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.master);
        src.start(now + off, Math.random() * 1.8, 0.04);
      }
      // Mechanical gear tooth tick oscillator (cuts cleanly through phone speakers!)
      const tick = this.ctx.createOscillator();
      const tg = this.ctx.createGain();
      tick.type = "square";
      tick.frequency.setValueAtTime(920 + i * 190, now + off);
      tick.frequency.exponentialRampToValueAtTime(340, now + off + 0.022);
      tg.gain.setValueAtTime(0.075 * vol, now + off);
      tg.gain.exponentialRampToValueAtTime(0.001, now + off + 0.025);
      tick.connect(tg);
      tg.connect(this.master);
      tick.start(now + off);
      tick.stop(now + off + 0.028);
    });
    const whir = this.ctx.createOscillator();
    const wg = this.ctx.createGain();
    whir.type = "sawtooth";
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 980;
    whir.frequency.setValueAtTime(sustained ? 410 : 250, now);
    whir.frequency.linearRampToValueAtTime(sustained ? 450 : 490, now + 0.14);
    wg.gain.setValueAtTime(0.08 * vol, now);
    wg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    whir.connect(lp);
    lp.connect(wg);
    wg.connect(this.master);
    whir.start(now);
    whir.stop(now + 0.17);
  }

  playApexDread(kind = "bacteria") {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;

    if (kind === "mimic") {
      // BACKROOMS MOVIE MIMIC: Eerie warped human speech-formant vocal mimicry + static drop!
      const syllables = [
        { t: 0.00, dur: 0.22, pitch0: 145, pitch1: 185, f1: 540, f2: 1480 },
        { t: 0.26, dur: 0.28, pitch0: 175, pitch1: 112, f1: 720, f2: 1120 },
        { t: 0.58, dur: 0.34, pitch0: 132, pitch1: 86,  f1: 420, f2: 960 },
      ];
      for (const s of syllables) {
        const osc = this.ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(s.pitch0, now + s.t);
        osc.frequency.exponentialRampToValueAtTime(s.pitch1, now + s.t + s.dur);
        const bp1 = this.ctx.createBiquadFilter();
        bp1.type = "bandpass"; bp1.frequency.value = s.f1; bp1.Q.value = 5.5;
        const bp2 = this.ctx.createBiquadFilter();
        bp2.type = "bandpass"; bp2.frequency.value = s.f2; bp2.Q.value = 6.5;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, now + s.t);
        g.gain.linearRampToValueAtTime(0.26, now + s.t + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, now + s.t + s.dur);
        osc.connect(bp1); osc.connect(bp2);
        bp1.connect(g); bp2.connect(g);
        g.connect(this.master); g.connect(this.reverb);
        osc.start(now + s.t);
        osc.stop(now + s.t + s.dur + 0.04);
      }
      return;
    }

    if (kind === "partyhost") {
      // THE PARTYGOER (=): Creepy warped birthday party-horn + balloon squeal!
      const notes = [440, 440, 494, 428]; // slightly off-key "happy birthday" warp!
      notes.forEach((hz, i) => {
        const o = this.ctx.createOscillator();
        const f = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        o.type = "sawtooth";
        o.frequency.setValueAtTime(hz, now + i * 0.14);
        o.frequency.linearRampToValueAtTime(hz * 0.88, now + i * 0.14 + 0.13);
        f.type = "bandpass"; f.frequency.value = 1100; f.Q.value = 2.8;
        g.gain.setValueAtTime(0.16, now + i * 0.14);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.15);
        o.connect(f); f.connect(g); g.connect(this.master); g.connect(this.reverb);
        o.start(now + i * 0.14);
        o.stop(now + i * 0.14 + 0.17);
      });
      return;
    }

    if (kind === "voidwarden") {
      // THE VOID STALKER: Colossal subterranean deep brass foghorn groan + static shatter!
      [55, 58.27].forEach((hz) => {
        const o = this.ctx.createOscillator();
        const lp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        o.type = "sawtooth";
        o.frequency.setValueAtTime(hz, now);
        o.frequency.exponentialRampToValueAtTime(hz * 0.72, now + 1.05);
        lp.type = "lowpass"; lp.frequency.value = 290;
        g.gain.setValueAtTime(0.20, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
        o.connect(lp); lp.connect(g); g.connect(this.master); g.connect(this.reverb);
        o.start(now); o.stop(now + 1.15);
      });
      return;
    }

    // THE BACTERIA: Kane Parsons metallic static shriek + sub-drop!
    const sub = this.ctx.createOscillator();
    const subG = this.ctx.createGain();
    sub.type = "sawtooth";
    sub.frequency.setValueAtTime(110, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.85);
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 260;
    subG.gain.setValueAtTime(0.28, now);
    subG.gain.exponentialRampToValueAtTime(0.001, now + 0.92);
    sub.connect(lp);
    lp.connect(subG);
    subG.connect(this.master);
    subG.connect(this.reverb);
    sub.start(now);
    sub.stop(now + 0.95);

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const bp = this.ctx.createBiquadFilter();
    osc.type = "square";
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(980, now);
    bp.Q.value = 3.2;
    const steps = [480, 620, 390, 560, 290, 440, 220, 310, 145];
    steps.forEach((hz, i) => osc.frequency.setValueAtTime(hz, now + i * 0.065));
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    osc.connect(bp);
    bp.connect(gain);
    gain.connect(this.master);
    gain.connect(this.reverb);
    osc.start(now);
    osc.stop(now + 0.75);
  }

  playBigBadStep(kind = "bacteria") {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    if (now - this.lastApexStepAt < 0.34) return;
    this.lastApexStepAt = now;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    if (kind === "partyhost") {
      // Rubbery heavy squeak-stomp
      o.type = "triangle";
      o.frequency.setValueAtTime(160, now);
      o.frequency.exponentialRampToValueAtTime(52, now + 0.11);
      g.gain.setValueAtTime(0.12, now);
    } else if (kind === "mimic") {
      // Heavy wet hollow thump
      o.type = "sine";
      o.frequency.setValueAtTime(98, now);
      o.frequency.exponentialRampToValueAtTime(38, now + 0.13);
      g.gain.setValueAtTime(0.16, now);
    } else if (kind === "voidwarden") {
      // Sub-bass quake pulse
      o.type = "sine";
      o.frequency.setValueAtTime(64, now);
      o.frequency.exponentialRampToValueAtTime(28, now + 0.18);
      g.gain.setValueAtTime(0.18, now);
    } else {
      // Bacteria wire-clatter stomp
      o.type = "sawtooth";
      o.frequency.setValueAtTime(135, now);
      o.frequency.exponentialRampToValueAtTime(42, now + 0.09);
      g.gain.setValueAtTime(0.12, now);
    }
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    o.connect(g); g.connect(this.master); g.connect(this.reverb);
    o.start(now); o.stop(now + 0.2);
  }

  playMimicLure() {
    // Distant echoing movie-style warped voice lure from an adjacent room!
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const bp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(170, now);
    o.frequency.linearRampToValueAtTime(132, now + 0.36);
    bp.type = "bandpass"; bp.frequency.value = 680; bp.Q.value = 6.0;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    o.connect(bp); bp.connect(g); g.connect(this.reverb);
    o.start(now); o.stop(now + 0.45);
  }

  playPickup(isTape = false) {
    if (!this.started || this.muted) return;
    const now = this.ctx.currentTime;
    // Music-theory complementary warm Rhodes / felt-celesta voicing (Dmin9 / Fmaj7 harmony matching the KH × BioShock soundtrack!)
    if (isTape) {
      this._duckMusic(0.74, 0.45);
      // Warm lower-register D4 -> F4 -> A4 -> E5 (Dm9) lush felt-piano / celesta chime (zero loud horn!)
      const notes = [293.66, 349.23, 440.0, 659.25];
      notes.forEach((f, idx) => {
        const t = now + idx * 0.068;
        const o = this.ctx.createOscillator();
        const o2 = this.ctx.createOscillator();
        const lp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        o.type = "triangle";
        o2.type = "sine";
        o.frequency.setValueAtTime(f, t);
        o2.frequency.setValueAtTime(f * 2, t);
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(1650, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(idx === 3 ? 0.085 : 0.062, t + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0008, t + (idx === 3 ? 0.68 : 0.34));
        o.connect(lp); o2.connect(lp); lp.connect(g);
        g.connect(this.master); g.connect(this.reverb);
        o.start(t); o2.start(t);
        o.stop(t + 0.72); o2.stop(t + 0.72);
      });
      return;
    }
    // Soft complementary warm Rhodes minor-9th dyad (A3 -> C4 -> E4 -> G4, gentle & pleasing!)
    const notes = [220.0, 329.63, 392.0];
    notes.forEach((f, idx) => {
      const t = now + idx * 0.042;
      const osc = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, t);
      lp.type = "lowpass";
      lp.frequency.value = 1400;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.056, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.28);
      osc.connect(lp); lp.connect(gain);
      gain.connect(this.master);
      gain.connect(this.reverb);
      osc.start(t);
      osc.stop(t + 0.30);
    });
  }

  playEasterEgg(kind = "chime") {
    if (!this.started || this.muted) return;
    const now = this.ctx.currentTime;
    if (kind === "quack") {
      // Adorable squeaky rubber-duck / plush-toy QUACK!
      [0, 0.14].forEach((off, i) => {
        const osc = this.ctx.createOscillator();
        const f = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = "sawtooth";
        f.type = "bandpass";
        f.Q.value = 5.5;
        f.frequency.setValueAtTime(i === 0 ? 1150 : 1380, now + off);
        f.frequency.exponentialRampToValueAtTime(720, now + off + 0.1);
        osc.frequency.setValueAtTime(i === 0 ? 390 : 460, now + off);
        osc.frequency.exponentialRampToValueAtTime(290, now + off + 0.1);
        g.gain.setValueAtTime(0.14, now + off);
        g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.11);
        osc.connect(f);
        f.connect(g);
        g.connect(this.master);
        g.connect(this.reverb);
        osc.start(now + off);
        osc.stop(now + off + 0.12);
      });
    } else if (kind === "waltz") {
      // Ghostly 1920s gramophone music-box flourish!
      [523.25, 622.25, 783.99, 932.33, 1046.5].forEach((hz, i) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(hz, now + i * 0.09);
        o.detune.setValueAtTime((i % 2 ? 14 : -14), now + i * 0.09);
        g.gain.setValueAtTime(0.085, now + i * 0.09);
        g.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.09 + 0.65);
        o.connect(g);
        g.connect(this.reverb);
        o.start(now + i * 0.09);
        o.stop(now + i * 0.09 + 0.7);
      });
    } else {
      // Sparkling secret celesta discovery arpeggio!
      [587.33, 739.99, 880, 1174.66, 1479.98].forEach((hz, i) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(hz, now + i * 0.055);
        g.gain.setValueAtTime(0.085, now + i * 0.055);
        g.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.055 + 0.52);
        o.connect(g);
        g.connect(this.reverb);
        o.start(now + i * 0.055);
        o.stop(now + i * 0.055 + 0.56);
      });
    }
  }

  playPerspectiveWarp() {
    if (!this.started || this.muted) return;
    const now = this.ctx.currentTime;
    [220, 330, 554.37].forEach((f, i) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(f * 0.75, now);
      o.frequency.exponentialRampToValueAtTime(f * 1.5, now + 0.32);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.085, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.45);
      o.connect(g);
      g.connect(this.reverb);
      o.start(now + i * 0.03);
      o.stop(now + 0.48);
    });
  }

  playTransition() {
    if (!this.started || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.pinkBuf;
    const f = this.ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.setValueAtTime(700, now);
    f.frequency.exponentialRampToValueAtTime(1600, now + 0.14);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    src.connect(f);
    f.connect(g);
    g.connect(this.master);
    src.start(now, Math.random() * 2, 0.2);
  }

  playJump(isDouble = false, fromLadder = false) {
    if (!this.started || this.muted) return;
    const now = this.ctx.currentTime;
    // 1. Punchy boot launch / spring synth sweep
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = isDouble ? "sine" : "triangle";
    osc.frequency.setValueAtTime(isDouble ? 260 : (fromLadder ? 215 : 175), now);
    osc.frequency.exponentialRampToValueAtTime(isDouble ? 740 : 450, now + (isDouble ? 0.16 : 0.11));
    gain.gain.setValueAtTime(isDouble ? 0.15 : 0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (isDouble ? 0.19 : 0.13));
    osc.connect(gain);
    gain.connect(this.master);
    gain.connect(this.reverb);
    if (this.inSilo && this.siloEchoBus) gain.connect(this.siloEchoBus);
    osc.start(now);
    osc.stop(now + 0.2);

    // 2. Crisp air-whoosh / catwalk push-off foley!
    if (this.pinkBuf) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.pinkBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(isDouble ? 1600 : 880, now);
      bp.frequency.exponentialRampToValueAtTime(isDouble ? 3000 : 1700, now + 0.09);
      bp.Q.value = 1.6;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(isDouble ? 0.09 : 0.065, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      src.connect(bp); bp.connect(ng); ng.connect(this.master);
      src.start(now, Math.random() * 1.5, 0.11);
    }
    if (isDouble) {
      // Spring Boots bright harmonic double-jump chime!
      const ch = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      ch.type = "triangle";
      ch.frequency.setValueAtTime(880, now + 0.03);
      ch.frequency.exponentialRampToValueAtTime(1320, now + 0.14);
      cg.gain.setValueAtTime(0.065, now + 0.03);
      cg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      ch.connect(cg); cg.connect(this.master); cg.connect(this.reverb);
      ch.start(now + 0.03); ch.stop(now + 0.17);
    }
  }

  playMetalStep(inWater = false) {
    if (!this.started || this.muted) return;
    if (inWater) {
      this.playStep(true, 1.0);
      return;
    }
    const now = this.ctx.currentTime;
    if (now - this.lastStepAt < 0.19) return;
    this.lastStepAt = now;
    // Layer 1: Crisp metallic steel grating ping (resonant dual harmonics!)
    const base = 1080 + Math.random() * 240;
    [base, base * 1.47].forEach((hz, idx) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = idx === 0 ? "triangle" : "sine";
      o.frequency.setValueAtTime(hz, now);
      o.frequency.exponentialRampToValueAtTime(hz * 0.72, now + 0.055);
      g.gain.setValueAtTime(idx === 0 ? 0.055 : 0.028, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.068);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      if (this.siloEchoBus) g.connect(this.siloEchoBus);
      o.start(now); o.stop(now + 0.075);
    });
    // Layer 2: Soft rubber-boot impact on catwalk plate
    if (this.brownBuf) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.brownBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(520 + Math.random() * 140, now);
      bp.Q.value = 1.8;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.085, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      src.connect(bp); bp.connect(ng); ng.connect(this.master);
      src.start(now, Math.random() * 1.5, 0.065);
    }
  }

  playMetalLand(impactSpeed = 160, inWater = false) {
    if (!this.started || this.muted) return;
    const now = this.ctx.currentTime;
    if (now - this.lastLandAt < 0.12) return;
    this.lastLandAt = now;
    if (inWater) {
      this.playStep(true, 0.85);
      return;
    }
    const power = Math.max(0.45, Math.min(1.25, impactSpeed / 220));
    // Deep metallic catwalk thud + subtle echoing grate rattle!
    const thud = this.ctx.createOscillator();
    const tg = this.ctx.createGain();
    thud.type = "sine";
    thud.frequency.setValueAtTime(145, now);
    thud.frequency.exponentialRampToValueAtTime(52, now + 0.09);
    tg.gain.setValueAtTime(0.16 * power, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    thud.connect(tg); tg.connect(this.master); tg.connect(this.reverb);
    if (this.siloEchoBus) tg.connect(this.siloEchoBus);
    thud.start(now); thud.stop(now + 0.12);

    const clank = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    clank.type = "triangle";
    clank.frequency.setValueAtTime(840 + Math.random() * 180, now);
    clank.frequency.exponentialRampToValueAtTime(340, now + 0.085);
    cg.gain.setValueAtTime(0.075 * power, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    clank.connect(cg); cg.connect(this.master); cg.connect(this.reverb);
    if (this.siloEchoBus) cg.connect(this.siloEchoBus);
    clank.start(now); clank.stop(now + 0.11);
  }

  playLadderStep(dir = 0) {
    if (!this.started || this.muted) return;
    const now = this.ctx.currentTime;
    if (now - this.lastStepAt < 0.15) return;
    this.lastStepAt = now;
    // Crisp hollow metallic ladder rung clack + steel resonance!
    const pitchBoost = dir < 0 ? 1.08 : dir > 0 ? 0.94 : 1.0;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime((580 + Math.random() * 90) * pitchBoost, now);
    osc.frequency.exponentialRampToValueAtTime(250 * pitchBoost, now + 0.055);
    gain.gain.setValueAtTime(0.085, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.068);
    osc.connect(gain);
    gain.connect(this.master);
    gain.connect(this.reverb);
    if (this.siloEchoBus) gain.connect(this.siloEchoBus);
    osc.start(now);
    osc.stop(now + 0.075);

    // Subtle metallic overtone ping
    const ping = this.ctx.createOscillator();
    const pg = this.ctx.createGain();
    ping.type = "sine";
    ping.frequency.setValueAtTime((1420 + Math.random() * 180) * pitchBoost, now);
    pg.gain.setValueAtTime(0.032, now);
    pg.gain.exponentialRampToValueAtTime(0.0008, now + 0.045);
    ping.connect(pg); pg.connect(this.reverb);
    if (this.siloEchoBus) pg.connect(this.siloEchoBus);
    ping.start(now); ping.stop(now + 0.05);
  }

  playPuzzleSwitch(step = 1, total = 2) {
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const base = 392 * Math.pow(1.18, Math.min(4, step - 1));
    [base, base * 1.25, base * 1.5].forEach((hz, idx) => {
      const t = now + idx * 0.065;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(hz, t);
      g.gain.setValueAtTime(0.095, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(t); o.stop(t + 0.26);
    });
  }

  playPuzzleSolved() {
    // Classic Animal Well / Zelda secret-solved ascending chime cascade!
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const seq = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    seq.forEach((hz, idx) => {
      const t = now + idx * 0.075;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = idx === seq.length - 1 ? "sine" : "triangle";
      o.frequency.setValueAtTime(hz, t);
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + (idx === seq.length - 1 ? 0.65 : 0.25));
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(t); o.stop(t + 0.68);
    });
  }

  playVHSInsert(slotNum = 1) {
    if (!this.started || this.muted) return;
    const now = this.ctx.currentTime;
    // 1) Heavy mechanical VCR plastic cassette door ka-CHUNK (filtered impact + thud)
    const src = this.ctx.createBufferSource();
    src.buffer = this.brownBuf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 340;
    const cg = this.ctx.createGain();
    cg.gain.setValueAtTime(0.28, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    src.connect(bp);
    bp.connect(cg);
    cg.connect(this.master);
    src.start(now, 0.2, 0.1);

    // 2) VCR tape-loader motor whir + magnetic drum spin-up
    const motor = this.ctx.createOscillator();
    const motorG = this.ctx.createGain();
    motor.type = "sawtooth";
    motor.frequency.setValueAtTime(105, now + 0.09);
    motor.frequency.linearRampToValueAtTime(230 + slotNum * 45, now + 0.36);
    const mf = this.ctx.createBiquadFilter();
    mf.type = "bandpass";
    mf.frequency.value = 540;
    motorG.gain.setValueAtTime(0.001, now + 0.09);
    motorG.gain.linearRampToValueAtTime(0.11, now + 0.14);
    motorG.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    motor.connect(mf);
    mf.connect(motorG);
    motorG.connect(this.master);
    motor.start(now + 0.09);
    motor.stop(now + 0.42);

    // 3) Warm ascending analog CRT sync chord!
    const root = [392, 493.88, 587.33][Math.min(2, Math.max(0, slotNum - 1))];
    [root, root * 1.5].forEach((hz) => {
      const chime = this.ctx.createOscillator();
      const chimeG = this.ctx.createGain();
      chime.type = "triangle";
      chime.frequency.setValueAtTime(hz, now + 0.28);
      chimeG.gain.setValueAtTime(0.11, now + 0.28);
      chimeG.gain.exponentialRampToValueAtTime(0.0008, now + 0.72);
      chime.connect(chimeG);
      chimeG.connect(this.master);
      chimeG.connect(this.reverb);
      chime.start(now + 0.28);
      chime.stop(now + 0.75);
    });
  }

  playTVWarp() {
    if (!this.started || this.muted) return;
    const now = this.ctx.currentTime;
    // Iconic Trinitron degauss "BWONG!" + warm luminous phosphor swell
    [92, 184, 276, 460].forEach((hz, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = i === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(hz, now);
      osc.frequency.exponentialRampToValueAtTime(hz * 2.6, now + 0.95);
      gain.gain.setValueAtTime(0.13 / (i * 0.4 + 1), now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.15);
      osc.connect(gain);
      gain.connect(this.master);
      gain.connect(this.reverb);
      osc.start(now);
      osc.stop(now + 1.2);
    });
  }

  playHit(isEnemy = true) {
    if (!this.started || this.muted) return;
    const now = this.ctx.currentTime;
    if (isEnemy) {
      // Grimy Punk Snare Rimshot + Short Muted Brass Power-Hit!
      this._playPunkBackroomsDrum("snare", now, 1.15);
      this._playWilliamsBrass(220.0, now, 0.14, 0.08, 0.9);
    } else {
      // Heavy VHS Tape-Drag Sub Drop + Distorted Low Brass Growl on Player Damage!
      this._playPunkBackroomsDrum("timpani", now, 1.3);
      const osc = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(135, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.22);
      og.gain.setValueAtTime(0.18, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(og);
      og.connect(this.fuzzBus || this.master);
      osc.start(now);
      osc.stop(now + 0.26);
    }
  }

  playDogBark(happy = true) {
    if (!this.started || this.muted) return;
    const now = this.ctx.currentTime;
    const yips = happy ? [0, 0.12] : [0];
    yips.forEach((offset, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      const base = happy ? (idx === 0 ? 520 : 640) : 420;
      osc.frequency.setValueAtTime(base, now + offset);
      osc.frequency.exponentialRampToValueAtTime(base * 1.48, now + offset + 0.045);
      osc.frequency.exponentialRampToValueAtTime(base * 0.72, now + offset + 0.1);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.15, now + offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);
      osc.connect(gain);
      gain.connect(this.master);
      gain.connect(this.reverb);
      osc.start(now + offset);
      osc.stop(now + offset + 0.12);
    });
  }

  playDogWhimper() {
    if (!this.started || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.28);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.085, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(this.reverb);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  playDogGrowl() {
    if (!this.started || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const f = this.ctx.createBiquadFilter();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.linearRampToValueAtTime(92, now + 0.26);
    f.type = "lowpass";
    f.frequency.value = 300;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(f);
    f.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playElectricZap() {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sawtooth";
    [1200, 320, 1480, 260, 940].forEach((hz, i) => osc.frequency.setValueAtTime(hz, now + i * 0.032));
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g); g.connect(this.master); g.connect(this.reverb);
    osc.start(now); osc.stop(now + 0.24);
  }

  playGoatBleat() {
    // Hilarious synthesized tremolo goat "BAAAAH!" for Bright Oaks Boulevard!
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    [0, 0.26].forEach((off, idx) => {
      const o = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoG = this.ctx.createGain();
      const bp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      o.type = "sawtooth";
      const base = idx === 0 ? 290 : 340;
      o.frequency.setValueAtTime(base, now + off);
      o.frequency.linearRampToValueAtTime(base * 0.82, now + off + 0.22);
      lfo.frequency.value = 24;
      lfoG.gain.value = 28;
      lfo.connect(lfoG); lfoG.connect(o.frequency);
      bp.type = "bandpass"; bp.frequency.value = 980; bp.Q.value = 3.2;
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(0.16, now + off + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.24);
      o.connect(bp); bp.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + off); lfo.start(now + off);
      o.stop(now + off + 0.26); lfo.stop(now + off + 0.26);
    });
  }

  playBarkShockwave() {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    [0, 0.12].forEach((off, i) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(i === 0 ? 460 : 540, now + off);
      o.frequency.exponentialRampToValueAtTime(160, now + off + 0.11);
      g.gain.setValueAtTime(0.24, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.14);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + off); o.stop(now + off + 0.16);
    });
  }

  playKidChatter(isBump = false) {
    // Playful high-pitched little kid voices / giggles / "hey!" chirps for Bright Oaks Blvd!
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const count = isBump ? 1 : 2;
    for (let i = 0; i < count; i++) {
      const off = i * 0.085;
      const o = this.ctx.createOscillator();
      const bp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      const pitch = 520 + Math.random() * 340;
      o.type = "triangle";
      o.frequency.setValueAtTime(pitch, now + off);
      o.frequency.exponentialRampToValueAtTime(pitch * (isBump ? 1.32 : 0.85 + Math.random() * 0.45), now + off + 0.075);
      bp.type = "bandpass";
      bp.frequency.value = 1450 + Math.random() * 550;
      bp.Q.value = 3.0;
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(isBump ? 0.12 : 0.085, now + off + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.09);
      o.connect(bp); bp.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + off); o.stop(now + off + 0.1);
    }
  }

  playComboChime(streak = 1) {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5, 1567.98];
    const freq = scale[Math.min(scale.length - 1, Math.max(0, streak - 1))];
    [freq, freq * 1.5].forEach((f, i) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = i === 0 ? "triangle" : "sine";
      o.frequency.setValueAtTime(f, now + i * 0.032);
      g.gain.setValueAtTime(0.001, now + i * 0.032);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.16 : 0.09, now + i * 0.032 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.032 + 0.24);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + i * 0.032); o.stop(now + i * 0.032 + 0.26);
    });
  }

  playBowlingStrike() {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    // Percussive pin clatter + bright victory chord!
    [0, 0.045, 0.09, 0.14].forEach((off, i) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "triangle";
      const notes = [330, 523.25, 659.25, 1046.5];
      o.frequency.setValueAtTime(notes[i], now + off);
      o.frequency.exponentialRampToValueAtTime(notes[i] * 1.12, now + off + 0.14);
      g.gain.setValueAtTime(0.18, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.2);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + off); o.stop(now + off + 0.22);
    });
  }

  playPhoneRing() {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    // Authentic retro dual-tone rotary bell ring
    [440, 480].forEach((f) => {
      const o = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoG = this.ctx.createGain();
      const g = this.ctx.createGain();
      o.type = "triangle";
      o.frequency.value = f;
      lfo.frequency.value = 20;
      lfoG.gain.value = 0.045;
      g.gain.setValueAtTime(0.055, now);
      g.gain.setValueAtTime(0.055, now + 0.36);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      lfo.connect(lfoG); lfoG.connect(g.gain);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now); lfo.start(now);
      o.stop(now + 0.45); lfo.stop(now + 0.45);
    });
  }

  playVendingClunk() {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    // Coin clink -> mechanical thud -> fizzy pop!
    const coin = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    coin.type = "sine";
    coin.frequency.setValueAtTime(1680, now);
    coin.frequency.exponentialRampToValueAtTime(2240, now + 0.06);
    cg.gain.setValueAtTime(0.12, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    coin.connect(cg); cg.connect(this.master);
    coin.start(now); coin.stop(now + 0.13);

    const thud = this.ctx.createOscillator();
    const tg = this.ctx.createGain();
    thud.type = "sawtooth";
    thud.frequency.setValueAtTime(145, now + 0.14);
    thud.frequency.exponentialRampToValueAtTime(52, now + 0.28);
    tg.gain.setValueAtTime(0.2, now + 0.14);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    thud.connect(tg); tg.connect(this.master);
    thud.start(now + 0.14); thud.stop(now + 0.32);

    [587.33, 880, 1174.66].forEach((f, i) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "triangle";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.11, now + 0.32 + i * 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.56 + i * 0.05);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + 0.32 + i * 0.05); o.stop(now + 0.58 + i * 0.05);
    });
  }

  playRubberDuck(variant = "squeak") {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    if (variant !== "idle") this._duckMusic(0.76, 0.14);
    // Tiny, delicate, quiet rubber-ducky squeaks ("squeak", "bounce", "idle", "pop")!
    const jitter = 0.94 + Math.random() * 0.12;
    const cfg = variant === "idle"
      ? { notes: [[1240, 1540, 1320, 0.055, 0.028]], air: 0.010 }
      : variant === "bounce"
        ? { notes: [[1380, 1780, 1460, 0.062, 0.040]], air: 0.014 }
        : variant === "pop"
          ? { notes: [[1480, 2120, 960, 0.075, 0.052]], air: 0.024 }
          : { notes: [[1180, 1680, 1340, 0.068, 0.058], [1340, 1860, 1420, 0.052, 0.038]], air: 0.018 };

    cfg.notes.forEach(([f0, fPeak, fEnd, dur, vol], idx) => {
      const t0 = now + idx * 0.068;
      const o = this.ctx.createOscillator();
      const bp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(f0 * jitter, t0);
      o.frequency.exponentialRampToValueAtTime(fPeak * jitter, t0 + dur * 0.42);
      o.frequency.exponentialRampToValueAtTime(fEnd * jitter, t0 + dur);
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1650 * jitter, t0);
      bp.Q.value = 3.2;
      g.gain.setValueAtTime(0.0008, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.010);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur + 0.015);
      o.connect(bp); bp.connect(g);
      g.connect(this.master);
      if (this.inSilo && this.siloEchoBus) g.connect(this.siloEchoBus);
      o.start(t0); o.stop(t0 + dur + 0.025);
    });

    // Tiny breathy rubber air-valve puff!
    if (this.pinkBuf) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.pinkBuf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = "bandpass";
      hp.frequency.setValueAtTime(2800, now);
      hp.Q.value = 2.4;
      const ag = this.ctx.createGain();
      ag.gain.setValueAtTime(cfg.air, now);
      ag.gain.exponentialRampToValueAtTime(0.0006, now + 0.055);
      src.connect(hp); hp.connect(ag); ag.connect(this.master);
      src.start(now, Math.random() * 1.5, 0.065);
    }
  }

  playGhostReveal() {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      const off = i * 0.055;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(f, now + off);
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(0.14, now + off + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, now + off + 0.36);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + off); o.stop(now + off + 0.38);
    });
  }

  playBouncePad() {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(190, now);
    o.frequency.exponentialRampToValueAtTime(680, now + 0.14);
    o.frequency.exponentialRampToValueAtTime(420, now + 0.24);
    g.gain.setValueAtTime(0.2, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    o.connect(g); g.connect(this.master); g.connect(this.reverb);
    o.start(now); o.stop(now + 0.28);
  }

  playTapeSplice() {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    // Crisp VCR cassette lock + lush chord swell!
    [392, 493.88, 587.33, 783.99, 987.77].forEach((f, i) => {
      const off = i * 0.05;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = i % 2 === 0 ? "triangle" : "sine";
      o.frequency.setValueAtTime(f, now + off);
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(0.13, now + off + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, now + off + 0.48);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + off); o.stop(now + off + 0.5);
    });
  }

  playRewindZip() {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(280, now);
    o.frequency.exponentialRampToValueAtTime(1800, now + 0.26);
    g.gain.setValueAtTime(0.15, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    o.connect(g); g.connect(this.master); g.connect(this.reverb);
    o.start(now); o.stop(now + 0.3);
  }

  playDogHappy() {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    [560, 740].forEach((f, i) => {
      const off = i * 0.085;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(f, now + off);
      o.frequency.exponentialRampToValueAtTime(f * 1.28, now + off + 0.065);
      g.gain.setValueAtTime(0.13, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.09);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + off); o.stop(now + off + 0.1);
    });
  }

  playSlotTick() {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "square";
    o.frequency.setValueAtTime(980 + Math.random() * 260, now);
    g.gain.setValueAtTime(0.075, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
    o.connect(g); g.connect(this.master);
    o.start(now); o.stop(now + 0.036);
  }

  playJackpot() {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0];
    fanfare.forEach((f, i) => {
      const off = i * 0.055;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = i % 2 === 0 ? "triangle" : "sine";
      o.frequency.setValueAtTime(f, now + off);
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(0.16, now + off + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, now + off + 0.42);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + off); o.stop(now + off + 0.45);
    });
  }

  playFeverIgnite() {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => {
      const off = i * 0.04;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "sawtooth";
      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 2400;
      o.frequency.setValueAtTime(f, now + off);
      o.frequency.exponentialRampToValueAtTime(f * 1.06, now + off + 0.25);
      g.gain.setValueAtTime(0.095, now + off);
      g.gain.exponentialRampToValueAtTime(0.0008, now + off + 0.36);
      o.connect(lp); lp.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + off); o.stop(now + off + 0.38);
    });
  }

  playImpGiggle() {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    [880, 1080, 960, 1240].forEach((f, i) => {
      const off = i * 0.065;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(f, now + off);
      o.frequency.exponentialRampToValueAtTime(f * 1.18, now + off + 0.05);
      g.gain.setValueAtTime(0.11, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.065);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + off); o.stop(now + off + 0.07);
    });
  }

  playDareComplete() {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    [587.33, 739.99, 880, 1174.66].forEach((f, i) => {
      const off = i * 0.065;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(f, now + off);
      g.gain.setValueAtTime(0.16, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.32);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + off); o.stop(now + off + 0.34);
    });
  }

  playShopBuy() {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    [987.77, 1318.5, 1975.5].forEach((f, i) => {
      const off = i * 0.05;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(f, now + off);
      g.gain.setValueAtTime(0.15, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.24);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + off); o.stop(now + off + 0.26);
    });
  }

  playBikeBell(bikeIdx = 0) {
    // Warm melodic pentatonic kalimba/chime notes (each of the 5 bikes plays its own pleasant musical key!)
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0]; // C5, D5, E5, G5, A5 warm pentatonic!
    const root = notes[Math.abs(bikeIdx) % notes.length];
    [root, root * 1.5].forEach((f, j) => {
      const off = j * 0.045;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = j === 0 ? "triangle" : "sine";
      o.frequency.setValueAtTime(f, now + off);
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(j === 0 ? 0.16 : 0.08, now + off + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, now + off + 0.34);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + off); o.stop(now + off + 0.36);
    });
  }

  playKidCry() {
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    // Comical cartoon kid crying warble ("waaa-haaa!")
    for (let i = 0; i < 2; i++) {
      const off = i * 0.14;
      const o = this.ctx.createOscillator();
      const bp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      const base = 760 + Math.random() * 240;
      o.type = "triangle";
      o.frequency.setValueAtTime(base, now + off);
      o.frequency.exponentialRampToValueAtTime(base * 0.62, now + off + 0.13);
      bp.type = "bandpass";
      bp.frequency.value = 1550;
      bp.Q.value = 3.4;
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(0.11, now + off + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.14);
      o.connect(bp); bp.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + off); o.stop(now + off + 0.15);
    }
  }

  playKnifeShing() {
    // Crisp comedic metallic blade "SHING!"
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    [1850, 2940, 4120].forEach((f, i) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = i === 0 ? "sawtooth" : "sine";
      o.frequency.setValueAtTime(f * 0.78, now);
      o.frequency.exponentialRampToValueAtTime(f * 1.18, now + 0.08);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.09 : 0.06, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now); o.stop(now + 0.3);
    });
  }

  playJollyHey() {
    // Warm booming 3-beat "Hey! Hey! Hey!" bass triad!
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    [165, 208, 247].forEach((f, i) => {
      const off = i * 0.15;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(f, now + off);
      o.frequency.exponentialRampToValueAtTime(f * 1.12, now + off + 0.09);
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(0.18, now + off + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.14);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + off); o.stop(now + off + 0.16);
    });
  }

  playGreenLantern() {
    // Soaring emerald power-ring shimmer & heroic levitation chord!
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    [261.63, 329.63, 392.0, 523.25, 659.25, 783.99].forEach((f, i) => {
      const off = i * 0.06;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = i < 2 ? "sawtooth" : "sine";
      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(900, now + off);
      lp.frequency.exponentialRampToValueAtTime(3400, now + off + 0.45);
      o.frequency.setValueAtTime(f * 0.94, now + off);
      o.frequency.exponentialRampToValueAtTime(f, now + off + 0.25);
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(i < 2 ? 0.07 : 0.11, now + off + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0008, now + off + 0.85);
      o.connect(lp); lp.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + off); o.stop(now + off + 0.9);
    });
  }

  playDuelSlam() {
    // Anime Duel Disk lock-in zip + dramatic Yu-Gi-Oh card slam impact boom!
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    // Duel disk mechanical zip
    const zip = this.ctx.createOscillator();
    const zg = this.ctx.createGain();
    zip.type = "sawtooth";
    zip.frequency.setValueAtTime(340, now);
    zip.frequency.exponentialRampToValueAtTime(1650, now + 0.14);
    zg.gain.setValueAtTime(0.11, now);
    zg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    zip.connect(zg); zg.connect(this.master);
    zip.start(now); zip.stop(now + 0.17);
    // Massive card-slam bass impact + dramatic chord at +0.18s!
    const boom = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    boom.type = "sine";
    boom.frequency.setValueAtTime(165, now + 0.17);
    boom.frequency.exponentialRampToValueAtTime(36, now + 0.48);
    bg.gain.setValueAtTime(0.32, now + 0.17);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
    boom.connect(bg); bg.connect(this.master); bg.connect(this.reverb);
    boom.start(now + 0.17); boom.stop(now + 0.54);
    [440, 523.25, 659.25, 880].forEach((f, i) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "triangle";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.1, now + 0.18 + i * 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + 0.18 + i * 0.02); o.stop(now + 0.58);
    });
  }

  playDoorStep() {
    // Cozy suburban door click + cereal bowl clink!
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    [220, 155, 1180].forEach((f, i) => {
      const off = i * 0.09;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = i === 2 ? "sine" : "triangle";
      o.frequency.setValueAtTime(f, now + off);
      g.gain.setValueAtTime(0.13, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.11);
      o.connect(g); g.connect(this.master);
      o.start(now + off); o.stop(now + off + 0.13);
    });
  }

  playWisdomChord() {
    // Thoughtful warm "PhD in life" Rhodes chord!
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    [293.66, 369.99, 440, 554.37].forEach((f, i) => {
      const off = i * 0.045;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(0.11, now + off + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, now + off + 0.65);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + off); o.stop(now + off + 0.68);
    });
  }

  playGuitarRiff() {
    // Rooftop rock/acoustic guitar strum & melody riff!
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const riff = [
      { t: 0.0, f: 196.0 }, { t: 0.03, f: 246.94 }, { t: 0.06, f: 293.66 }, { t: 0.09, f: 392.0 },
      { t: 0.28, f: 329.63 }, { t: 0.44, f: 392.0 }, { t: 0.62, f: 440.0 },
      { t: 0.80, f: 493.88 }, { t: 0.98, f: 392.0 }, { t: 1.18, f: 587.33 },
      { t: 1.40, f: 523.25 }, { t: 1.62, f: 493.88 }, { t: 1.85, f: 392.0 },
    ];
    riff.forEach((n) => {
      const o = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(n.f, now + n.t);
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(2200, now + n.t);
      lp.frequency.exponentialRampToValueAtTime(680, now + n.t + 0.28);
      g.gain.setValueAtTime(0.001, now + n.t);
      g.gain.linearRampToValueAtTime(0.11, now + n.t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, now + n.t + 0.34);
      o.connect(lp); lp.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + n.t); o.stop(now + n.t + 0.36);
    });
  }

  playNeighborVoice(kind = "monotone", textOrCount = 6) {
    // 10x richer, unmistakable Deltarune-style character talk voices timed to each phrase!
    if (!this.started) this.unlock();
    if (this.muted || !this.ctx) return;
    if (this.ctx.state !== "running") {
      try { this.ctx.resume(); } catch {}
    }
    const now = this.ctx.currentTime + 0.015;

    // Build natural word-syllable timing schedule from actual spoken text!
    const slots = [];
    if (typeof textOrCount === "string") {
      const words = textOrCount.replace(/[^a-zA-Z0-9'?!.,\s]/g, "").trim().split(/\s+/).filter(Boolean);
      let t = 0;
      for (const w of words) {
        const syls = Math.max(1, Math.min(3, Math.ceil(w.length / 3.4)));
        for (let s = 0; s < syls; s++) {
          const isEnd = s === syls - 1;
          const emph = w.includes("!") || (isEnd && w.includes("?"));
          slots.push({ t, emph, question: isEnd && w.includes("?"), wordStart: s === 0 });
          t += kind === "monotone" ? 0.068 : kind === "deep" ? 0.098 : kind === "twangy" ? 0.092 : 0.062;
        }
        t += w.endsWith(",") || w.endsWith(".") ? 0.09 : 0.042;
      }
    } else {
      const count = Math.max(3, Math.min(12, textOrCount || 6));
      for (let i = 0; i < count; i++) {
        slots.push({ t: i * 0.08, emph: i === count - 1, question: false, wordStart: i % 2 === 0 });
      }
    }
    // Cap total speech duration cleanly at ~1.35s so it stays punchy & snappy
    const trimmed = slots.slice(0, 14);

    if (kind === "deep") {
      // BIG BLACK GUY: Loud, unmistakable booming deep cartoon baritone (audible on phone & laptop speakers!)
      trimmed.forEach((sl, i) => {
        const start = now + sl.t;
        const base = (sl.emph ? 132 : 116) + (i % 3) * 8 + (sl.question ? 16 : 0);
        const dur = sl.emph ? 0.12 : 0.092;

        const osc = this.ctx.createOscillator();
        const body = this.ctx.createOscillator();
        const lp = this.ctx.createBiquadFilter();
        const bump = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();

        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(base * 1.06, start);
        osc.frequency.exponentialRampToValueAtTime(base * 0.85, start + dur);

        body.type = "square";
        body.frequency.setValueAtTime(base, start);
        body.frequency.exponentialRampToValueAtTime(base * 0.88, start + dur);

        // Keep rich baritone vocal harmonics up to 1050Hz so it booms clearly even on tiny iPhone speakers!
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(1050, start);
        lp.Q.value = 2.0;

        bump.type = "peaking";
        bump.frequency.value = 240;
        bump.gain.value = 8;

        g.gain.setValueAtTime(0.001, start);
        g.gain.linearRampToValueAtTime(sl.emph ? 0.44 : 0.36, start + 0.01);
        g.gain.setValueAtTime(sl.emph ? 0.38 : 0.30, start + dur * 0.68);
        g.gain.exponentialRampToValueAtTime(0.001, start + dur);

        osc.connect(lp); body.connect(lp);
        lp.connect(bump); bump.connect(g);
        g.connect(this.master);
        osc.start(start); body.start(start);
        osc.stop(start + dur + 0.01); body.stop(start + dur + 0.01);
      });
    } else if (kind === "monotone") {
      // SHORT HOODIE KID: Bright, crisp, classic Deltarune flat monotone bleeps (540Hz — clearly kid-pitched, NOT deep!)
      trimmed.forEach((sl) => {
        const start = now + sl.t;
        const dur = 0.052;
        const osc = this.ctx.createOscillator();
        const lp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();

        osc.type = "square";
        osc.frequency.setValueAtTime(540, start); // bright, deadpan flat Deltarune bleep!

        lp.type = "lowpass";
        lp.frequency.value = 2400;

        g.gain.setValueAtTime(0.001, start);
        g.gain.linearRampToValueAtTime(0.24, start + 0.004);
        g.gain.setValueAtTime(0.20, start + dur * 0.72);
        g.gain.exponentialRampToValueAtTime(0.001, start + dur);

        osc.connect(lp); lp.connect(g); g.connect(this.master);
        osc.start(start); osc.stop(start + dur + 0.01);
      });
    } else if (kind === "twangy") {
      // BUBBA: Loud, cheeky Southern nasal twang with dramatic pitch scoop + bright banjo-twang snap!
      trimmed.forEach((sl, i) => {
        const start = now + sl.t;
        const dur = sl.emph ? 0.115 : 0.088;
        const base = 275 + (i % 3) * 28;

        const osc = this.ctx.createOscillator();
        const lp = this.ctx.createBiquadFilter();
        const nasalPeak = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();

        osc.type = "sawtooth";
        // Unmistakable country drawl pitch scoop: dip -> twangy jump -> nasal slide!
        osc.frequency.setValueAtTime(base * 0.80, start);
        osc.frequency.exponentialRampToValueAtTime(base * (sl.question ? 1.56 : 1.44), start + dur * 0.42);
        osc.frequency.exponentialRampToValueAtTime(base * (sl.question ? 1.38 : 0.94), start + dur);

        // Open lowpass + strong nasal formant peaking (stays FULL volume, never muffled!)
        lp.type = "lowpass";
        lp.frequency.value = 2800;

        nasalPeak.type = "peaking";
        nasalPeak.frequency.setValueAtTime(1450, start);
        nasalPeak.Q.value = 3.2;
        nasalPeak.gain.value = 10.5;

        g.gain.setValueAtTime(0.001, start);
        g.gain.linearRampToValueAtTime(sl.emph ? 0.38 : 0.32, start + 0.01);
        g.gain.setValueAtTime(sl.emph ? 0.30 : 0.25, start + dur * 0.68);
        g.gain.exponentialRampToValueAtTime(0.001, start + dur);

        osc.connect(lp); lp.connect(nasalPeak); nasalPeak.connect(g);
        g.connect(this.master);
        osc.start(start); osc.stop(start + dur + 0.01);

        // Bright plucked country banjo-twang transient on every word start!
        if (sl.wordStart) {
          const pl = this.ctx.createOscillator();
          const pg = this.ctx.createGain();
          pl.type = "triangle";
          pl.frequency.setValueAtTime(base * 2.0, start);
          pl.frequency.exponentialRampToValueAtTime(base * 2.55, start + 0.04);
          pg.gain.setValueAtTime(0.22, start);
          pg.gain.exponentialRampToValueAtTime(0.001, start + 0.055);
          pl.connect(pg); pg.connect(this.master);
          pl.start(start); pl.stop(start + 0.06);
        }
      });
    } else if (kind === "glitch") {
      // WHITE-STREAK GUY: Loud, unmistakable stuttering haunted-VHS glitching talk audio!
      trimmed.forEach((sl, i) => {
        const start = now + sl.t;
        const repeats = i % 3 === 1 ? 2 : 1;
        for (let r = 0; r < repeats; r++) {
          const st = start + r * 0.032;
          const dur = 0.05;
          const osc = this.ctx.createOscillator();
          const osc2 = this.ctx.createOscillator();
          const lp = this.ctx.createBiquadFilter();
          const g = this.ctx.createGain();

          const f1 = 210 + ((i * 271 + r * 193) % 740);
          const f2 = 160 + ((i * 419 + r * 317) % 1200);
          osc.type = "square";
          osc.frequency.setValueAtTime(f1, st);
          osc.frequency.setValueAtTime(f2, st + 0.016);
          osc.frequency.setValueAtTime(f1 * 0.6, st + 0.032);

          osc2.type = "sawtooth";
          osc2.frequency.setValueAtTime(f2 * 1.48, st);

          lp.type = "lowpass";
          lp.frequency.value = 3200;

          g.gain.setValueAtTime(0.28, st);
          g.gain.setValueAtTime(0.09, st + 0.018);
          g.gain.setValueAtTime(0.25, st + 0.025);
          g.gain.exponentialRampToValueAtTime(0.001, st + dur);

          osc.connect(lp); osc2.connect(lp); lp.connect(g); g.connect(this.master);
          osc.start(st); osc2.start(st);
          osc.stop(st + dur + 0.01); osc2.stop(st + dur + 0.01);
        }
        if (this.pinkBuf && i % 2 === 0) {
          const ns = this.ctx.createBufferSource();
          ns.buffer = this.pinkBuf;
          const hp = this.ctx.createBiquadFilter();
          hp.type = "highpass";
          hp.frequency.value = 2400;
          const ng = this.ctx.createGain();
          ng.gain.setValueAtTime(0.14, start);
          ng.gain.exponentialRampToValueAtTime(0.001, start + 0.028);
          ns.connect(hp); hp.connect(ng); ng.connect(this.master);
          ns.start(start, Math.random() * 1.5, 0.032);
        }
      });
    }
  }

  playPeeStream() {
    // Gentle filtered water-trickle sound for the grass gag!
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running" || !this.pinkBuf) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.pinkBuf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2200, now);
    bp.frequency.linearRampToValueAtTime(2600, now + 0.35);
    bp.Q.value = 3.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.065, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    src.connect(bp); bp.connect(g); g.connect(this.master);
    src.start(now, Math.random() * 1.5, 0.44);
  }

  playExclamation() {
    // Sharp iconic "!" reveal alert sting!
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    [987.77, 1479.98].forEach((f, i) => {
      const off = i * 0.04;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "square";
      o.frequency.setValueAtTime(f, now + off);
      g.gain.setValueAtTime(0.11, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.22);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + off); o.stop(now + off + 0.24);
    });
  }

  playAnimeSparkle() {
    // Dramatic anime synth-brass + sparkling idol chime arpeggio!
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 987.77, 1318.5, 1567.98, 2093.0];
    notes.forEach((f, i) => {
      const off = i * 0.048;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = i < 3 ? "sawtooth" : "sine";
      o.frequency.setValueAtTime(f, now + off);
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(i < 3 ? 0.1 : 0.14, now + off + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, now + off + 0.38);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + off); o.stop(now + off + 0.4);
    });
  }

  playBearFart(variant = 0) {
    // 3 super distinct, hilarious pet-bear fart synths (tuned to cut clearly through phone & laptop speakers!)
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const v = ((variant % 3) + 3) % 3;

    if (v === 0) {
      // VARIANT 0: Classic Wet Brass Ripper ("BRAAAP!!")
      const dur = 0.42;
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoG = this.ctx.createGain();
      const flt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(148, now);
      osc.frequency.exponentialRampToValueAtTime(76, now + dur);
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(28, now);
      lfo.frequency.linearRampToValueAtTime(19, now + dur);
      lfoG.gain.value = 42;
      lfo.connect(lfoG); lfoG.connect(osc.frequency);
      flt.type = "lowpass";
      flt.frequency.setValueAtTime(980, now);
      flt.frequency.exponentialRampToValueAtTime(420, now + dur);
      flt.Q.value = 3.2;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.28, now + 0.025);
      g.gain.setValueAtTime(0.24, now + dur * 0.65);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(flt); flt.connect(g); g.connect(this.master);
      osc.start(now); lfo.start(now);
      osc.stop(now + dur + 0.03); lfo.stop(now + dur + 0.03);

      if (this.pinkBuf) {
        const ns = this.ctx.createBufferSource();
        ns.buffer = this.pinkBuf;
        const bp = this.ctx.createBiquadFilter();
        bp.type = "bandpass"; bp.frequency.value = 620; bp.Q.value = 1.6;
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.18, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.9);
        ns.connect(bp); bp.connect(ng); ng.connect(this.master);
        ns.start(now, Math.random() * 1.5, dur);
      }
    } else if (v === 1) {
      // VARIANT 1: Tight High Pinchy Balloon Squeaker ("*pffft-eee!*")
      const dur = 0.28;
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoG = this.ctx.createGain();
      const pk = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(560, now + 0.11);
      osc.frequency.exponentialRampToValueAtTime(220, now + dur);
      lfo.type = "triangle";
      lfo.frequency.value = 42;
      lfoG.gain.value = 54;
      lfo.connect(lfoG); lfoG.connect(osc.frequency);
      pk.type = "bandpass";
      pk.frequency.setValueAtTime(920, now);
      pk.Q.value = 2.4;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.24, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(pk); pk.connect(g); g.connect(this.master);
      osc.start(now); lfo.start(now);
      osc.stop(now + dur + 0.03); lfo.stop(now + dur + 0.03);
    } else {
      // VARIANT 2: Deep Sputtering Tuba Thunder-Rip + Wet Bubble Pop ("PFFFRRRBT!!")
      const dur = 0.56;
      [96, 144].forEach((baseHz, idx) => {
        const osc = this.ctx.createOscillator();
        const lfo = this.ctx.createOscillator();
        const lfoG = this.ctx.createGain();
        const lp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(baseHz, now);
        osc.frequency.linearRampToValueAtTime(baseHz * 0.72, now + 0.25);
        osc.frequency.exponentialRampToValueAtTime(baseHz * 0.54, now + dur);
        lfo.type = "square";
        lfo.frequency.setValueAtTime(22, now);
        lfo.frequency.linearRampToValueAtTime(13, now + dur);
        lfoG.gain.value = idx === 0 ? 28 : 38;
        lfo.connect(lfoG); lfoG.connect(osc.frequency);
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(760, now);
        lp.frequency.exponentialRampToValueAtTime(320, now + dur);
        lp.Q.value = 2.8;
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.24 : 0.16, now + 0.03);
        g.gain.setValueAtTime(idx === 0 ? 0.21 : 0.13, now + dur * 0.7);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(lp); lp.connect(g); g.connect(this.master);
        osc.start(now); lfo.start(now);
        osc.stop(now + dur + 0.03); lfo.stop(now + dur + 0.03);
      });
      // Comical little wet bubble pop right at the tail!
      const pop = this.ctx.createOscillator();
      const pg = this.ctx.createGain();
      pop.type = "sine";
      pop.frequency.setValueAtTime(210, now + 0.44);
      pop.frequency.exponentialRampToValueAtTime(480, now + 0.53);
      pg.gain.setValueAtTime(0.18, now + 0.44);
      pg.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
      pop.connect(pg); pg.connect(this.master);
      pop.start(now + 0.44); pop.stop(now + 0.58);
    }
  }

  playIntroBlip() {
    // Soft nostalgic Undertale-style typewriter tick!
    this.playVoiceBlip("hazmat");
  }

  playVoiceBlip(speaker = "hazmat") {
    // Expressive, clearly audible per-character Undertale/Animal-Crossing style voice blips!
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const profiles = {
      broadcaster: { type: "sawtooth", base: 162, jitter: 36, gain: 0.088, dur: 0.052, slide: -24, lp: 1100 },
      milo:        { type: "triangle", base: 410, jitter: 52, gain: 0.095, dur: 0.042, slide: 22,  lp: 2200 },
      poodle:      { type: "sine",     base: 720, jitter: 95, gain: 0.085, dur: 0.036, slide: 90,  lp: 2600 },
      gary:        { type: "sawtooth", base: 205, jitter: 26, gain: 0.098, dur: 0.052, slide: -14, lp: 780  },
      tape:        { type: "triangle", base: 480, jitter: 28, gain: 0.072, dur: 0.032, slide: 0,   lp: 1800 },
      bacteria:    { type: "sawtooth", base: 108, jitter: 34, gain: 0.085, dur: 0.058, slide: -20, lp: 650  },
      eva01:       { type: "square",   base: 540, jitter: 45, gain: 0.048, dur: 0.034, slide: 24,  lp: 1900 },
      hazmat:      { type: "triangle", base: 330, jitter: 32, gain: 0.082, dur: 0.038, slide: 6,   lp: 1600 },
    };
    const p = profiles[speaker] || profiles.hazmat;
    const o = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = p.type;
    const f = p.base + (Math.random() - 0.5) * p.jitter;
    o.frequency.setValueAtTime(f, now);
    if (p.slide) o.frequency.linearRampToValueAtTime(Math.max(65, f + p.slide), now + p.dur);
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(p.lp || 1600, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(p.gain, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.001, now + p.dur);
    o.connect(lp); lp.connect(g); g.connect(this.master);
    o.start(now); o.stop(now + p.dur + 0.008);
  }

  playSignalHijack() {
    // Dramatic crimson VHS rewind screech + power-down drop for Broadcaster twists & LV05 tragedy!
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(640, now);
    o.frequency.exponentialRampToValueAtTime(72, now + 0.55);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    o.connect(g); g.connect(this.master);
    o.start(now); o.stop(now + 0.6);
  }

  playUiDenied() {
    // Tactile double hollow buzz-clunk so clicking/using an unusable or out-of-range prop ALWAYS gives crisp feedback!
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    [0, 0.085].forEach((off, idx) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(idx === 0 ? 185 : 138, now + off);
      o.frequency.exponentialRampToValueAtTime(92, now + off + 0.07);
      g.gain.setValueAtTime(0.14, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.075);
      o.connect(g); g.connect(this.master);
      o.start(now + off); o.stop(now + off + 0.08);
    });
  }

  playIntroChord(slideIdx = 0) {
    // Sweeping Grimy John Williams Punk × Haunted VHS Cinematic Chapter Swells!
    if (!this.started || this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const motifs = [
      [220.0, 329.63, 440.0, 392.0],       // Ch I: Twilight Bright Oaks (Am heroic 5th)
      [174.61, 207.65, 261.63, 246.94],    // Ch II: The Broadcaster Rises (ominous chromatic mediant!)
      [146.83, 220.0, 293.66, 329.63],     // Ch III: 99 Floors Below
      [261.63, 392.0, 523.25, 659.25],     // Ch IV: Stay In The Light
      [220.0, 329.63, 440.0, 659.25],      // Ch V: Title Slam!
    ];
    const notes = motifs[slideIdx % motifs.length];
    this._playPunkBackroomsDrum("timpani", now, 1.0);
    this._playPunkPowerChord(notes[0] * 0.5, now, 0.65, 0.08, false);
    notes.forEach((hz, i) => {
      this._playWilliamsBrass(hz, now + i * 0.14, 0.72, 0.09, slideIdx === 1 ? 0.92 : 0.68);
    });
    this._playPunkBackroomsDrum("ghost_glass", now + 0.25, 0.85);
  }

  // --- GOLDEN FIVE (LV00–LV05) CUSTOM FOLEY SFX ---

  playCrateSmash() {
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Crisp wooden/box crack + hollow thump + bright loot sparkle!
    if (this.brownBuf) {
      const s = this.ctx.createBufferSource();
      s.buffer = this.brownBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass"; bp.frequency.value = 640; bp.Q.value = 1.4;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      s.connect(bp); bp.connect(g); g.connect(this.master);
      s.start(now, Math.random() * 1.4, 0.1);
    }
    const pop = this.ctx.createOscillator();
    const pg = this.ctx.createGain();
    pop.type = "triangle";
    pop.frequency.setValueAtTime(220, now);
    pop.frequency.exponentialRampToValueAtTime(78, now + 0.08);
    pg.gain.setValueAtTime(0.16, now);
    pg.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    pop.connect(pg); pg.connect(this.master);
    pop.start(now); pop.stop(now + 0.1);

    const ch = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    ch.type = "sine";
    ch.frequency.setValueAtTime(1046.5, now + 0.03);
    ch.frequency.exponentialRampToValueAtTime(1568, now + 0.11);
    cg.gain.setValueAtTime(0.055, now + 0.03);
    cg.gain.exponentialRampToValueAtTime(0.0008, now + 0.14);
    ch.connect(cg); cg.connect(this.master); cg.connect(this.reverb);
    ch.start(now + 0.03); ch.stop(now + 0.15);
  }

  playSteamBlast() {
    if (!this.started || this.muted || !this.ctx || !this.pinkBuf) return;
    const now = this.ctx.currentTime;
    const s = this.ctx.createBufferSource();
    s.buffer = this.pinkBuf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = "bandpass";
    hp.frequency.setValueAtTime(2400, now);
    hp.frequency.exponentialRampToValueAtTime(980, now + 0.55);
    hp.Q.value = 0.9;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.28, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
    s.connect(hp); hp.connect(g); g.connect(this.master); g.connect(this.reverb);
    s.start(now, Math.random() * 1.2, 0.65);
  }

  playTeslaZap() {
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // High-voltage crackling arc whip!
    [320, 640, 1280].forEach((hz, i) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(hz, now + i * 0.02);
      o.frequency.exponentialRampToValueAtTime(hz * 2.4, now + 0.12 + i * 0.02);
      o.frequency.exponentialRampToValueAtTime(hz * 0.45, now + 0.34);
      g.gain.setValueAtTime(0.09, now + i * 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.36);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + i * 0.02); o.stop(now + 0.38);
    });
  }

  playCopierScan() {
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Retro 90s photocopier scanner motor sweep + cheerful receipt chime!
    const o = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(140, now);
    o.frequency.linearRampToValueAtTime(290, now + 0.36);
    o.frequency.linearRampToValueAtTime(160, now + 0.56);
    lp.type = "bandpass"; lp.frequency.value = 620; lp.Q.value = 2.0;
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    o.connect(lp); lp.connect(g); g.connect(this.master);
    o.start(now); o.stop(now + 0.6);

    [659.25, 987.77].forEach((hz, idx) => {
      const ch = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      ch.type = "triangle";
      ch.frequency.setValueAtTime(hz, now + 0.44 + idx * 0.07);
      cg.gain.setValueAtTime(0.085, now + 0.44 + idx * 0.07);
      cg.gain.exponentialRampToValueAtTime(0.0008, now + 0.72 + idx * 0.07);
      ch.connect(cg); cg.connect(this.master); cg.connect(this.reverb);
      ch.start(now + 0.44 + idx * 0.07); ch.stop(now + 0.74 + idx * 0.07);
    });
  }

  playVcrRewind() {
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // 1) Mechanical VCR solenoid CLUNK!
    const clunk = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    clunk.type = "triangle";
    clunk.frequency.setValueAtTime(165, now);
    clunk.frequency.exponentialRampToValueAtTime(48, now + 0.065);
    cg.gain.setValueAtTime(0.24, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    clunk.connect(cg); cg.connect(this.master);
    clunk.start(now); clunk.stop(now + 0.08);

    // 2) High-speed reverse tape motor whirr + pitch-up squeal
    const motor = this.ctx.createOscillator();
    const bp = this.ctx.createBiquadFilter();
    const mg = this.ctx.createGain();
    motor.type = "sawtooth";
    motor.frequency.setValueAtTime(260, now + 0.03);
    motor.frequency.exponentialRampToValueAtTime(1180, now + 0.24);
    motor.frequency.exponentialRampToValueAtTime(740, now + 0.40);
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(920, now + 0.03);
    bp.frequency.exponentialRampToValueAtTime(2400, now + 0.25);
    bp.Q.value = 3.2;
    mg.gain.setValueAtTime(0.001, now + 0.02);
    mg.gain.linearRampToValueAtTime(0.14, now + 0.09);
    mg.gain.exponentialRampToValueAtTime(0.001, now + 0.43);
    motor.connect(bp); bp.connect(mg); mg.connect(this.master);
    motor.start(now + 0.02); motor.stop(now + 0.45);

    // 3) Rapid reverse cassette counter reel ticks + end snap!
    for (let i = 0; i < 6; i++) {
      const t = now + 0.06 + i * 0.055;
      const tk = this.ctx.createOscillator();
      const tg = this.ctx.createGain();
      tk.type = "square";
      tk.frequency.setValueAtTime(1400 - i * 95, t);
      tg.gain.setValueAtTime(0.045, t);
      tg.gain.exponentialRampToValueAtTime(0.0008, t + 0.022);
      tk.connect(tg); tg.connect(this.master);
      tk.start(t); tk.stop(t + 0.025);
    }
    const endClunk = this.ctx.createOscillator();
    const ecg = this.ctx.createGain();
    endClunk.type = "triangle";
    endClunk.frequency.setValueAtTime(140, now + 0.39);
    endClunk.frequency.exponentialRampToValueAtTime(52, now + 0.46);
    ecg.gain.setValueAtTime(0.20, now + 0.39);
    ecg.gain.exponentialRampToValueAtTime(0.001, now + 0.47);
    endClunk.connect(ecg); ecg.connect(this.master);
    endClunk.start(now + 0.39); endClunk.stop(now + 0.48);
  }

  playDegauss() {
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Authentic 1994 Sony Trinitron relay K-TUNK! + resonant 60Hz/120Hz electromagnetic BWOOOONG!
    const relay = this.ctx.createOscillator();
    const rg = this.ctx.createGain();
    relay.type = "square";
    relay.frequency.setValueAtTime(240, now);
    relay.frequency.exponentialRampToValueAtTime(62, now + 0.032);
    rg.gain.setValueAtTime(0.22, now);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    relay.connect(rg); rg.connect(this.master);
    relay.start(now); relay.stop(now + 0.045);

    // Dual detuned 60Hz & 120Hz coil swell with metallic thermistor decay
    [60, 120.8, 181.5, 302].forEach((hz, idx) => {
      const o = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      o.type = idx < 2 ? "sawtooth" : "triangle";
      o.frequency.setValueAtTime(hz * 1.18, now + 0.015);
      o.frequency.exponentialRampToValueAtTime(hz, now + 0.22);
      o.frequency.linearRampToValueAtTime(hz * 0.96, now + 1.05);
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(980, now + 0.015);
      lp.frequency.exponentialRampToValueAtTime(190, now + 1.05);
      const peak = idx === 0 ? 0.19 : idx === 1 ? 0.14 : 0.055;
      g.gain.setValueAtTime(0.001, now + 0.015);
      g.gain.linearRampToValueAtTime(peak, now + 0.09);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 1.08);
      o.connect(lp); lp.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + 0.015); o.stop(now + 1.12);
    });
  }

  playPhantomTune() {
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Ethereal 1994 UHF analog dial lock-on chord!
    [523.25, 659.25, 783.99, 1046.5].forEach((hz, idx) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(hz * 0.94, now + idx * 0.045);
      o.frequency.exponentialRampToValueAtTime(hz, now + idx * 0.045 + 0.12);
      g.gain.setValueAtTime(0.001, now + idx * 0.045);
      g.gain.linearRampToValueAtTime(0.085, now + idx * 0.045 + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.045 + 0.72);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + idx * 0.045); o.stop(now + idx * 0.045 + 0.76);
    });
  }

  // ===== TACTILE 1994 VHS CASSETTE & VCR DECK MECHANICAL FOLEY =====

  _plasticTick(offsetSec = 0, freq = 920, gainAmt = 0.14, dur = 0.028) {
    if (!this.started || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime + offsetSec;
    // Hollow ABS plastic resonance body
    const o = this.ctx.createOscillator();
    const bp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * 0.36, t + dur);
    bp.type = "bandpass";
    bp.frequency.value = freq * 1.4;
    bp.Q.value = 2.4;
    g.gain.setValueAtTime(gainAmt, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(bp); bp.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.006);

    // Crisp transient click burst
    if (this.pinkBuf) {
      const s = this.ctx.createBufferSource();
      s.buffer = this.pinkBuf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = "bandpass";
      hp.frequency.value = freq * 2.2;
      hp.Q.value = 1.6;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(gainAmt * 0.75, t);
      ng.gain.exponentialRampToValueAtTime(0.0008, t + Math.min(0.022, dur));
      s.connect(hp); hp.connect(ng); ng.connect(this.master);
      s.start(t, Math.random() * 0.8, 0.03);
    }
  }

  playVhsDeckClick() {
    if (!this.started || this.muted || !this.ctx) return;
    // Crisp hollow 1994 VCR faceplate push-button TICK-CLACK (organic pitch jitter!)
    const jit = 0.94 + Math.random() * 0.12;
    this._plasticTick(0, 1180 * jit, 0.14, 0.022);
    this._plasticTick(0.022, 620 * jit, 0.12, 0.032);
  }

  playVhsTapeClack() {
    if (!this.started || this.muted || !this.ctx) return;
    // Tactile VHS cassette plastic shell double-clack (advancing dialogue / switching cards)
    const jit = 0.95 + Math.random() * 0.10;
    this._plasticTick(0, 860 * jit, 0.12, 0.024);
    this._plasticTick(0.038, 1340 * jit, 0.09, 0.018);
  }

  playVhsPauseIn() {
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Heavy VCR PAUSE mechanical key clack + tape pinch-roller brake K-CHUNK!
    this._plasticTick(0, 960, 0.18, 0.026);
    this._plasticTick(0.035, 310, 0.22, 0.055);
    // Brief downward capstan brake whine
    const o = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(240, now + 0.02);
    o.frequency.exponentialRampToValueAtTime(72, now + 0.15);
    lp.type = "lowpass"; lp.frequency.value = 540;
    g.gain.setValueAtTime(0.08, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
    o.connect(lp); lp.connect(g); g.connect(this.master);
    o.start(now + 0.02); o.stop(now + 0.17);
  }

  playVhsPlayResume() {
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // VCR PLAY engage: plastic key click + solenoid latch + brisk motor spin-up!
    this._plasticTick(0, 1080, 0.16, 0.024);
    this._plasticTick(0.045, 480, 0.18, 0.042);
    const o = this.ctx.createOscillator();
    const bp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(110, now + 0.04);
    o.frequency.exponentialRampToValueAtTime(310, now + 0.17);
    bp.type = "bandpass"; bp.frequency.value = 620; bp.Q.value = 1.8;
    g.gain.setValueAtTime(0.001, now + 0.04);
    g.gain.linearRampToValueAtTime(0.085, now + 0.09);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.19);
    o.connect(bp); bp.connect(g); g.connect(this.master);
    o.start(now + 0.04); o.stop(now + 0.20);
  }

  playVhsInsert() {
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Authentic VHS CASSETTE INSERT: flap click -> motorized tray vrrr -> solid KACHUNK!
    this._plasticTick(0, 1240, 0.15, 0.022);
    this._plasticTick(0.04, 720, 0.14, 0.028);
    // Motorized elevator carriage whirr
    const m = this.ctx.createOscillator();
    const bp = this.ctx.createBiquadFilter();
    const mg = this.ctx.createGain();
    m.type = "sawtooth";
    m.frequency.setValueAtTime(145, now + 0.05);
    m.frequency.linearRampToValueAtTime(225, now + 0.19);
    m.frequency.linearRampToValueAtTime(175, now + 0.25);
    bp.type = "bandpass"; bp.frequency.value = 540; bp.Q.value = 2.2;
    mg.gain.setValueAtTime(0.001, now + 0.05);
    mg.gain.linearRampToValueAtTime(0.095, now + 0.10);
    mg.gain.exponentialRampToValueAtTime(0.0008, now + 0.26);
    m.connect(bp); bp.connect(mg); mg.connect(this.master);
    m.start(now + 0.05); m.stop(now + 0.27);
    // Final heavy tape-seated KACHUNK!
    this._plasticTick(0.22, 240, 0.24, 0.06);
    this._plasticTick(0.245, 880, 0.12, 0.024);
  }

  playVhsEject() {
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Authentic VHS CASSETTE EJECT: latch release -> reverse tray zrrr -> spring POP!
    this._plasticTick(0, 420, 0.20, 0.036);
    const m = this.ctx.createOscillator();
    const bp = this.ctx.createBiquadFilter();
    const mg = this.ctx.createGain();
    m.type = "sawtooth";
    m.frequency.setValueAtTime(240, now + 0.03);
    m.frequency.exponentialRampToValueAtTime(135, now + 0.20);
    bp.type = "bandpass"; bp.frequency.value = 640; bp.Q.value = 2.0;
    mg.gain.setValueAtTime(0.001, now + 0.03);
    mg.gain.linearRampToValueAtTime(0.09, now + 0.07);
    mg.gain.exponentialRampToValueAtTime(0.0008, now + 0.21);
    m.connect(bp); bp.connect(mg); mg.connect(this.master);
    m.start(now + 0.03); m.stop(now + 0.22);
    // Spring door POP-CLACK!
    this._plasticTick(0.18, 1320, 0.16, 0.024);
    this._plasticTick(0.21, 560, 0.15, 0.038);
  }

  playGrazeSpark() {
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Crisp high-voltage CRT phosphor close-call chime!
    [880, 1318.5, 1760].forEach((hz, i) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(hz, now + i * 0.025);
      o.frequency.exponentialRampToValueAtTime(hz * 1.18, now + i * 0.025 + 0.11);
      g.gain.setValueAtTime(0.085, now + i * 0.025);
      g.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.025 + 0.15);
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now + i * 0.025); o.stop(now + i * 0.025 + 0.16);
    });
  }

  playCameraShutter() {
    if (!this.started || this.muted || !this.ctx) return;
    // Authentic 1994 Polaroid / VHS Camcorder mechanical shutter K-CHIK + brief motor zip!
    this._plasticTick(0, 1680, 0.22, 0.018);
    this._plasticTick(0.045, 740, 0.18, 0.028);
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(220, now + 0.06);
    o.frequency.exponentialRampToValueAtTime(420, now + 0.18);
    g.gain.setValueAtTime(0.055, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.20);
    o.connect(g); g.connect(this.master);
    o.start(now + 0.06); o.stop(now + 0.21);
  }

  playChainChime(step = 1) {
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Ascending heroic brass-bell × punk harmonic streak chime!
    const scale = [440.0, 493.88, 523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5, 1318.5];
    const hz = scale[Math.min(scale.length - 1, Math.max(0, step - 1))];
    this._playWilliamsBrass(hz, now, 0.16, 0.068, 0.55);
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(hz * 2, now);
    g.gain.setValueAtTime(0.045, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);
    o.connect(g); g.connect(this.reverb);
    o.start(now); o.stop(now + 0.13);
  }

  playDominoCrunch(isStrike = false) {
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Heavy Garage Punk Snare-Timpani Slam + Grimy Brass Power Hit!
    this._playPunkBackroomsDrum("snare", now, isStrike ? 1.35 : 1.0);
    this._playPunkBackroomsDrum("pipe_clang", now, isStrike ? 1.2 : 0.75);
    this._playPunkPowerChord(isStrike ? 146.83 : 110.0, now, 0.22, 0.10, false);
    if (isStrike) {
      this._playWilliamsBrass(587.33, now + 0.03, 0.28, 0.095, 0.85);
    }
  }

  playRoomClearFanfare() {
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    this._duckMusic(0.72, 0.42);
    // Warm lower-register complementary Rhodes/celesta cadence (D3-A3-E4-F4, zero honking brass!)
    [293.66, 349.23, 440.0, 523.25].forEach((hz, idx) => {
      const t = now + idx * 0.068;
      const o = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(hz, t);
      lp.type = "lowpass"; lp.frequency.value = 1500;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(idx === 3 ? 0.08 : 0.055, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, t + (idx === 3 ? 0.56 : 0.26));
      o.connect(lp); lp.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(t); o.stop(t + 0.60);
    });
  }

  playPrimeTimeHype() {
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    this._duckMusic(0.68, 0.45);
    // Warm resonant lower-register synth-bell swell (no harsh honking horns!)
    [220.0, 293.66, 329.63, 440.0].forEach((hz, idx) => {
      const t = now + idx * 0.05;
      const o = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(hz, t);
      lp.type = "lowpass"; lp.frequency.value = 1650;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.068, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.52);
      o.connect(lp); lp.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(t); o.stop(t + 0.55);
    });
  }

  setExitTvStatic(level = 0) {
    // Authentic louder white-noise CRT TV snow hiss while inside an Exit TV room with missing tapes!
    if (!this.started || !this.ctx || !this.tvStaticGain) return;
    const now = this.ctx.currentTime;
    const target = this.muted ? 0.0001 : Math.max(0.0001, Math.min(0.14, level * 0.13));
    this.tvStaticGain.gain.setTargetAtTime(target, now, 0.14);
  }

  playVentClang() {
    // Deep, hollow echoing sheet-metal vent crawl clang (replaces high-pitched squeak!)
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (now - this.lastStepAt < 0.24) return;
    this.lastStepAt = now;
    const base = 112 + Math.random() * 26;
    [base, base * 1.62, base * 2.38].forEach((hz, i) => {
      const o = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      o.type = i === 0 ? "triangle" : "sine";
      o.frequency.setValueAtTime(hz, now);
      o.frequency.exponentialRampToValueAtTime(hz * 0.78, now + 0.16);
      lp.type = "lowpass"; lp.frequency.value = 480;
      g.gain.setValueAtTime(i === 0 ? 0.14 : 0.055 / i, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);
      o.connect(lp); lp.connect(g);
      g.connect(this.master); g.connect(this.reverb);
      if (this.siloEchoBus) g.connect(this.siloEchoBus);
      o.start(now); o.stop(now + 0.24);
    });
    if (this.brownBuf) {
      const s = this.ctx.createBufferSource();
      s.buffer = this.brownBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass"; bp.frequency.value = 210; bp.Q.value = 1.4;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.15, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      s.connect(bp); bp.connect(ng); ng.connect(this.master);
      if (this.siloEchoBus) ng.connect(this.siloEchoBus);
      s.start(now, Math.random() * 1.5, 0.13);
    }
  }

  playElectricShock() {
    // Visceral crackling high-voltage electric zap when hitting a live vent conduit!
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // 60Hz sawtooth buzz + high-voltage crackling noise bursts
    const bz = this.ctx.createOscillator();
    const bzg = this.ctx.createGain();
    bz.type = "sawtooth";
    bz.frequency.setValueAtTime(120, now);
    bz.frequency.setValueAtTime(180, now + 0.06);
    bz.frequency.setValueAtTime(95, now + 0.14);
    bzg.gain.setValueAtTime(0.16, now);
    bzg.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    bz.connect(bzg); bzg.connect(this.master);
    bz.start(now); bz.stop(now + 0.36);

    if (this.pinkBuf) {
      for (let k = 0; k < 4; k++) {
        const off = k * 0.055;
        const src = this.ctx.createBufferSource();
        src.buffer = this.pinkBuf;
        const hp = this.ctx.createBiquadFilter();
        hp.type = "bandpass"; hp.frequency.value = 2800 + k * 550; hp.Q.value = 2.4;
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.20, now + off);
        ng.gain.exponentialRampToValueAtTime(0.001, now + off + 0.048);
        src.connect(hp); hp.connect(ng); ng.connect(this.master); ng.connect(this.reverb);
        src.start(now + off, Math.random() * 1.5, 0.055);
      }
    }
  }

  playTrafficHorn() {
    // Authentic dual-tone 1994 highway traffic horn (F4 + A4 car/truck double honk for Route 399!)
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.24].forEach((off, idx) => {
      const dur = idx === 0 ? 0.17 : 0.34;
      [349.23, 440.0].forEach((hz) => {
        const o = this.ctx.createOscillator();
        const bp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        o.type = "sawtooth";
        o.frequency.setValueAtTime(hz, now + off);
        o.frequency.linearRampToValueAtTime(hz * 0.985, now + off + dur);
        bp.type = "bandpass"; bp.frequency.value = 920; bp.Q.value = 1.6;
        g.gain.setValueAtTime(0.001, now + off);
        g.gain.linearRampToValueAtTime(0.095, now + off + 0.015);
        g.gain.setValueAtTime(0.082, now + off + dur * 0.72);
        g.gain.exponentialRampToValueAtTime(0.001, now + off + dur);
        o.connect(bp); bp.connect(g); g.connect(this.master); g.connect(this.reverb);
        o.start(now + off); o.stop(now + off + dur + 0.02);
      });
    });
  }

  playSaveChime() {
    // Kingdom Hearts-inspired shimmering crystal Save Point chime (ascending Cmaj9 harp/celesta glissando + airy glass sparkle!)
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    this._duckMusic(0.65, 1.0);
    const gliss = [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51, 1567.98, 2093.0];
    gliss.forEach((hz, i) => {
      const t = now + i * 0.062;
      const o = this.ctx.createOscillator();
      const o2 = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "sine";
      o2.type = "triangle";
      o.frequency.setValueAtTime(hz, t);
      o2.frequency.setValueAtTime(hz * 2, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(i === gliss.length - 1 ? 0.095 : 0.068, t + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0006, t + (i === gliss.length - 1 ? 1.35 : 0.72));
      o.connect(g);
      const g2 = this.ctx.createGain(); g2.gain.value = 0.25;
      o2.connect(g2); g2.connect(g);
      g.connect(this.master); g.connect(this.reverb);
      o.start(t); o2.start(t);
      o.stop(t + 1.4); o2.stop(t + 1.4);
    });
  }

  playRufflesMotif() {
    // Original enchanting Ruffles character leitmotif (celesta + warm pizzicato, magical & tender — Hedwig's Theme spirit, 100% original!)
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    this._duckMusic(0.45, 2.6);
    // Delicate waltz-time motif in G major / E minor: B4 -> E5 -> G5 -> F#5 -> E5 -> B5 -> A5 -> G5 -> F#5 -> G5!
    const seq = [
      [493.88, 0.00, 0.28], [659.25, 0.24, 0.38], [783.99, 0.56, 0.22],
      [739.99, 0.76, 0.34], [659.25, 1.04, 0.42], [987.77, 1.38, 0.36],
      [880.00, 1.70, 0.34], [783.99, 2.00, 0.55], [739.99, 2.34, 0.26],
      [783.99, 2.56, 0.95],
    ];
    seq.forEach(([hz, off, dur], idx) => {
      const t = now + off;
      const o = this.ctx.createOscillator();
      const ov = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "sine";
      ov.type = "triangle";
      o.frequency.setValueAtTime(hz, t);
      ov.frequency.setValueAtTime(hz * 2, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(idx === seq.length - 1 ? 0.092 : 0.072, t + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0007, t + dur);
      o.connect(g);
      const ovg = this.ctx.createGain(); ovg.gain.value = 0.22;
      ov.connect(ovg); ovg.connect(g);
      g.connect(this.master); g.connect(this.reverb);
      o.start(t); ov.start(t);
      o.stop(t + dur + 0.05); ov.stop(t + dur + 0.05);
    });
  }

  playTremorsRumble() {
    // Deep subterranean Graboid earth-rumble!
    if (!this.started || this.muted || !this.ctx || !this.brownBuf) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.brownBuf;
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.setValueAtTime(115, now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.14);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    src.connect(lp); lp.connect(g); g.connect(this.master);
    src.start(now, Math.random() * 1.2, 0.75);
  }

  playBombExplosion() {
    // Huge movie-grade Tremors dynamite blast!
    if (!this.started || this.muted || !this.ctx || !this.brownBuf) return;
    const now = this.ctx.currentTime;
    this._duckMusic(0.35, 1.2);
    const src = this.ctx.createBufferSource();
    src.buffer = this.brownBuf;
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.setValueAtTime(620, now);
    lp.frequency.exponentialRampToValueAtTime(65, now + 1.1);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.38, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
    src.connect(lp); lp.connect(g); g.connect(this.master); g.connect(this.reverb);
    src.start(now, 0.1, 1.3);

    const sub = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(95, now);
    sub.frequency.exponentialRampToValueAtTime(24, now + 0.65);
    sg.gain.setValueAtTime(0.32, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    sub.connect(sg); sg.connect(this.master);
    sub.start(now); sub.stop(now + 0.72);
  }

  playDistantThunder() {
    if (!this.started || this.muted || !this.ctx || !this.brownBuf) return;
    const now = this.ctx.currentTime;
    // Deep, muffled rolling distant thunderstorm rumble (layered lowpass brown-noise swells through hall reverb!)
    [0, 0.38, 0.92].forEach((off, idx) => {
      const src = this.ctx.createBufferSource();
      src.buffer = this.brownBuf;
      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(idx === 0 ? 155 : idx === 1 ? 115 : 88, now + off);
      lp.frequency.exponentialRampToValueAtTime(42, now + off + 1.85);
      lp.Q.value = 1.4;
      const g = this.ctx.createGain();
      const peak = idx === 0 ? 0.16 : idx === 1 ? 0.11 : 0.075;
      g.gain.setValueAtTime(0.0008, now + off);
      g.gain.linearRampToValueAtTime(peak, now + off + 0.18);
      g.gain.exponentialRampToValueAtTime(0.0008, now + off + 2.15);
      src.connect(lp); lp.connect(g);
      g.connect(this.master);
      g.connect(this.reverb);
      src.start(now + off, Math.random() * 1.2, 2.25);
    });
  }

  playHotelBell() {
    if (!this.started || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Shimmering 1920s brass concierge desk bell DING!!
    const partials = [1318.5, 2637, 3520, 4186];
    partials.forEach((hz, idx) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(hz, now);
      const amp = idx === 0 ? 0.14 : idx === 1 ? 0.07 : 0.032;
      g.gain.setValueAtTime(amp, now);
      g.gain.exponentialRampToValueAtTime(0.0005, now + (idx === 0 ? 1.45 : 0.75));
      o.connect(g); g.connect(this.master); g.connect(this.reverb);
      o.start(now); o.stop(now + 1.5);
    });
  }
}
