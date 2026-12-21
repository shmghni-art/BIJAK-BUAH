export interface AudioSettings {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  voiceEnabled: boolean;
  bgmVolume: number; // 0.0 to 1.0
  sfxVolume: number; // 0.0 to 1.0
  voiceVolume: number; // 0.0 to 1.0
}

export type SfxKind = "correct" | "wrong" | "click" | "complete";

type SettingsListener = (settings: AudioSettings) => void;
type SpeakingListener = (speaking: boolean) => void;

const STORAGE_KEY = "kebun-buah-audio-settings-v1";

// Balanced volume ceiling: lively cheerful BGM + crisp SFX + clear Bahasa Melayu Malaysia voice.
const BGM_MAX_GAIN = 0.25;
const BGM_DUCK_FACTOR = 0.32;
const SFX_MAX_GAIN = 0.52;
const VOICE_MAX_GAIN = 1.0;
const VOICE_BUFFER_CACHE_LIMIT = 40;

const DEFAULT_SETTINGS: AudioSettings = {
  bgmEnabled: true,
  sfxEnabled: true,
  voiceEnabled: true,
  bgmVolume: 0.7,
  sfxVolume: 0.85,
  voiceVolume: 0.95,
};

function clampUnit(value: unknown, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(1, Math.round(num * 100) / 100));
}

function loadStoredSettings(): AudioSettings {
  if (typeof window === "undefined") {
    return { ...DEFAULT_SETTINGS };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_SETTINGS };
    }
    const parsed = JSON.parse(raw) as Partial<AudioSettings>;
    return {
      bgmEnabled: parsed.bgmEnabled !== false,
      sfxEnabled: parsed.sfxEnabled !== false,
      voiceEnabled: parsed.voiceEnabled !== false,
      bgmVolume: clampUnit(parsed.bgmVolume, DEFAULT_SETTINGS.bgmVolume),
      sfxVolume: clampUnit(parsed.sfxVolume, DEFAULT_SETTINGS.sfxVolume),
      voiceVolume: clampUnit(parsed.voiceVolume, DEFAULT_SETTINGS.voiceVolume),
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveStoredSettings(settings: AudioSettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota / private mode issues
  }
}

function getAudioContextCtor(): typeof AudioContext | null {
  if (typeof window === "undefined") return null;
  return (
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext ||
    null
  );
}

function getOfflineAudioContextCtor(): typeof OfflineAudioContext | null {
  if (typeof window === "undefined") return null;
  return (
    window.OfflineAudioContext ||
    (
      window as unknown as {
        webkitOfflineAudioContext?: typeof OfflineAudioContext;
      }
    ).webkitOfflineAudioContext ||
    null
  );
}

/**
 * Prevents digital clipping (> 1.0) in rendered AudioBuffers and optionally applies
 * a short micro-fade at both ends so looping BGM wraps with zero audible clicks.
 */
function finalizeAudioBuffer(
  buffer: AudioBuffer,
  maxPeak: number,
  edgeFadeSeconds = 0
): AudioBuffer {
  let peak = 0;
  for (let ch = 0; ch < buffer.numberOfChannels; ch += 1) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < data.length; i += 1) {
      const abs = Math.abs(data[i]);
      if (abs > peak) peak = abs;
    }
  }

  const scale = peak > maxPeak && peak > 0 ? maxPeak / peak : 1;
  const fadeSamples =
    edgeFadeSeconds > 0
      ? Math.min(
          Math.floor(buffer.sampleRate * edgeFadeSeconds),
          Math.floor(buffer.length / 4)
        )
      : 0;

  if (scale < 1 || fadeSamples > 0) {
    for (let ch = 0; ch < buffer.numberOfChannels; ch += 1) {
      const data = buffer.getChannelData(ch);
      if (scale < 1) {
        for (let i = 0; i < data.length; i += 1) {
          data[i] *= scale;
        }
      }
      if (fadeSamples > 0) {
        const len = data.length;
        for (let i = 0; i < fadeSamples; i += 1) {
          const factor = i / fadeSamples;
          data[i] *= factor;
          data[len - 1 - i] *= factor;
        }
      }
    }
  }

  return buffer;
}

/**
 * Generates a single reusable, super-cheerful, lively Malaysian tropical storybook instrumental loop:
 * 16 bars (64 beats) in sparkling G Major at 122 BPM (~31.48s seamless zero-click loop) featuring:
 * - Bright bouncy Rosewood Xylophone / Marimba melody (A-B-A'-C joyful phrasing)
 * - Twinkling Toy Glockenspiel / Celesta sparkles & ascending phrase-end flourishes
 * - Sunny rolled island Ukulele upbeat off-beat chords
 * - Bouncy acoustic plucked Bass with happy walking pickups
 * - Playful wooden toneblock ("tok-tik-tok"), soft upbeat clap-tap & brushed tropical shaker
 * 100% pure Web Audio synthesis (zero speech, zero external copyrighted files, 100% offline).
 */
async function renderCheerfulBgmLoop(
  sampleRate: number
): Promise<AudioBuffer | null> {
  const OfflineCtor = getOfflineAudioContextCtor();
  if (!OfflineCtor) return null;

  const bpm = 122;
  const beatDur = 60 / bpm; // ~0.4918s
  const totalBeats = 64; // 16 bars of 4/4 (~31.48s seamless loop)
  const duration = totalBeats * beatDur;
  const frameCount = Math.round(duration * sampleRate);

  const offline = new OfflineCtor(2, frameCount, sampleRate);
  const supportsStereoPanner =
    typeof offline.createStereoPanner === "function";

  // Bright, sunny warm master bus (no voice-ducking dip; crisp sparkles without harshness)
  const airBoost = offline.createBiquadFilter();
  airBoost.type = "highshelf";
  airBoost.frequency.value = 2600;
  airBoost.gain.value = 2.2;

  const masterFilter = offline.createBiquadFilter();
  masterFilter.type = "lowpass";
  masterFilter.frequency.value = 5400;
  masterFilter.Q.value = 0.55;

  const masterGain = offline.createGain();
  masterGain.gain.value = 0.84;

  airBoost.connect(masterFilter);
  masterFilter.connect(masterGain);
  masterGain.connect(offline.destination);

  const midiToFreq = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

  const routeToMaster = (node: AudioNode, panValue: number) => {
    if (supportsStereoPanner && panValue !== 0) {
      const pan = offline.createStereoPanner();
      pan.pan.value = panValue;
      node.connect(pan);
      pan.connect(airBoost);
    } else {
      node.connect(airBoost);
    }
  };

  // Bright bouncy Xylophone / Rosewood Marimba lead
  const scheduleMarimba = (
    beat: number,
    midi: number,
    lengthBeats: number,
    gainPeak: number,
    panValue: number
  ) => {
    const start = beat * beatDur;
    const dur = Math.min(lengthBeats * beatDur, duration - start - 0.012);
    if (dur <= 0.025) return;

    const freq = midiToFreq(midi);
    const osc = offline.createOscillator();
    const harmonic2 = offline.createOscillator();
    const overtone = offline.createOscillator();
    const env = offline.createGain();
    const h2Gain = offline.createGain();
    const overtoneGain = offline.createGain();

    osc.type = "triangle";
    osc.frequency.value = freq;

    // Warm bright 2nd harmonic for cheerful toy xylophone sheen
    harmonic2.type = "sine";
    harmonic2.frequency.value = freq * 2;
    h2Gain.gain.setValueAtTime(0.0001, start);
    h2Gain.gain.linearRampToValueAtTime(gainPeak * 0.24, start + 0.007);
    h2Gain.gain.exponentialRampToValueAtTime(
      0.0001,
      start + Math.min(0.18, dur * 0.8)
    );

    // Crisp wooden mallet 4th harmonic attack
    overtone.type = "sine";
    overtone.frequency.value = freq * 4;
    overtoneGain.gain.setValueAtTime(0.0001, start);
    overtoneGain.gain.linearRampToValueAtTime(gainPeak * 0.16, start + 0.004);
    overtoneGain.gain.exponentialRampToValueAtTime(
      0.0001,
      start + Math.min(0.075, dur * 0.45)
    );

    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(gainPeak, start + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(env);
    harmonic2.connect(h2Gain);
    h2Gain.connect(env);
    overtone.connect(overtoneGain);
    overtoneGain.connect(env);
    routeToMaster(env, panValue);

    osc.start(start);
    harmonic2.start(start);
    overtone.start(start);
    osc.stop(start + dur + 0.02);
    harmonic2.stop(start + dur + 0.02);
    overtone.stop(start + Math.min(0.095, dur + 0.02));
  };

  // Twinkling bright Glockenspiel / Celesta sparkle
  const scheduleBell = (
    beat: number,
    midi: number,
    lengthBeats: number,
    gainPeak: number,
    panValue: number
  ) => {
    const start = beat * beatDur;
    const dur = Math.min(lengthBeats * beatDur, duration - start - 0.015);
    if (dur <= 0.03) return;

    const freq = midiToFreq(midi);
    const osc = offline.createOscillator();
    const shimmer = offline.createOscillator();
    const env = offline.createGain();
    const shimmerGain = offline.createGain();

    osc.type = "sine";
    osc.frequency.value = freq;
    shimmer.type = "sine";
    shimmer.frequency.value = freq * 2;
    shimmerGain.gain.value = 0.16;

    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(gainPeak, start + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(env);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(env);
    routeToMaster(env, panValue);

    osc.start(start);
    shimmer.start(start);
    osc.stop(start + dur + 0.02);
    shimmer.stop(start + dur + 0.02);
  };

  // Sunny island Ukulele rolled chord strum
  const scheduleUkuleleStrum = (
    beat: number,
    notes: number[],
    gainPeak: number,
    panValue: number,
    upstroke = false
  ) => {
    const ordered = upstroke ? [...notes].reverse() : notes;
    ordered.forEach((midi, idx) => {
      const start = beat * beatDur + idx * 0.014;
      const dur = Math.min(beatDur * 0.56, duration - start - 0.015);
      if (dur <= 0.025) return;

      const osc = offline.createOscillator();
      const body = offline.createOscillator();
      const env = offline.createGain();
      const bodyGain = offline.createGain();

      osc.type = "triangle";
      osc.frequency.value = midiToFreq(midi);
      body.type = "sine";
      body.frequency.value = midiToFreq(midi) * 2;
      bodyGain.gain.value = 0.18;

      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(gainPeak, start + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(env);
      body.connect(bodyGain);
      bodyGain.connect(env);
      routeToMaster(env, panValue);

      osc.start(start);
      body.start(start);
      osc.stop(start + dur + 0.02);
      body.stop(start + dur + 0.02);
    });
  };

  // Bouncy plucked acoustic bass
  const scheduleBass = (
    beat: number,
    midi: number,
    lengthBeats: number,
    gainPeak: number
  ) => {
    const start = beat * beatDur;
    const dur = Math.min(lengthBeats * beatDur, duration - start - 0.012);
    if (dur <= 0.025) return;

    const osc = offline.createOscillator();
    const sub = offline.createOscillator();
    const env = offline.createGain();
    const subGain = offline.createGain();

    osc.type = "sine";
    osc.frequency.value = midiToFreq(midi);
    sub.type = "triangle";
    sub.frequency.value = midiToFreq(midi) * 2;
    subGain.gain.value = 0.15;

    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(gainPeak, start + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(env);
    sub.connect(subGain);
    subGain.connect(env);
    env.connect(airBoost);

    osc.start(start);
    sub.start(start);
    osc.stop(start + dur + 0.02);
    sub.stop(start + dur + 0.02);
  };

  // Hollow wooden toneblock ("tok-tik") for joyful storybook skip
  const scheduleWoodblock = (beat: number, high: boolean, volume: number) => {
    const start = beat * beatDur;
    if (start + 0.08 >= duration) return;
    const osc = offline.createOscillator();
    const env = offline.createGain();
    osc.type = "sine";
    const base = high ? 1040 : 760;
    osc.frequency.setValueAtTime(base * 1.1, start);
    osc.frequency.exponentialRampToValueAtTime(base, start + 0.028);

    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(volume, start + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, start + 0.055);

    osc.connect(env);
    routeToMaster(env, high ? 0.3 : -0.26);
    osc.start(start);
    osc.stop(start + 0.065);
  };

  // Crisp brushed tropical shaker buffer (deterministic PRNG)
  const noiseLen = Math.floor(sampleRate * 0.038);
  const noiseBuf = offline.createBuffer(1, noiseLen, sampleRate);
  const noiseData = noiseBuf.getChannelData(0);
  let seed = 2026;
  for (let i = 0; i < noiseLen; i++) {
    seed = (seed * 16807) % 2147483647;
    const rand = (seed / 2147483647) * 2 - 1;
    const env = Math.sin((i / noiseLen) * Math.PI);
    noiseData[i] = rand * env * 0.25;
  }

  const scheduleShaker = (beat: number, volume: number) => {
    const start = beat * beatDur;
    if (start + 0.05 >= duration) return;
    const src = offline.createBufferSource();
    src.buffer = noiseBuf;
    const bp = offline.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 4600;
    bp.Q.value = 1.4;
    const g = offline.createGain();
    g.gain.value = volume;
    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(start);
  };

  // 16-bar sparkling G Major progression (A - A' - B - C: ultra sunny & uplifting!)
  const bars: Array<{ bass: number; fifth: number; chord: number[] }> = [
    // Bars 1–4 (Section A: Happy Morning Orchard)
    { bass: 43, fifth: 50, chord: [67, 71, 74] }, // G
    { bass: 50, fifth: 45, chord: [66, 69, 74] }, // D
    { bass: 52, fifth: 47, chord: [64, 67, 71] }, // Em
    { bass: 48, fifth: 43, chord: [64, 67, 72] }, // C
    // Bars 5–8 (Section A Answer)
    { bass: 43, fifth: 50, chord: [67, 71, 74] }, // G
    { bass: 48, fifth: 43, chord: [64, 67, 72] }, // C
    { bass: 50, fifth: 45, chord: [66, 69, 72] }, // D7
    { bass: 43, fifth: 50, chord: [67, 71, 74] }, // G
    // Bars 9–12 (Section B: Playful Bouncy Chorus!)
    { bass: 48, fifth: 55, chord: [67, 72, 76] }, // C
    { bass: 43, fifth: 50, chord: [67, 71, 74] }, // G
    { bass: 45, fifth: 52, chord: [64, 69, 72] }, // Am
    { bass: 50, fifth: 45, chord: [66, 69, 74] }, // D
    // Bars 13–16 (Section C: Joyful Sing-Along Finale Back to Loop)
    { bass: 52, fifth: 47, chord: [67, 71, 76] }, // Em
    { bass: 48, fifth: 43, chord: [64, 67, 72] }, // C
    { bass: 50, fifth: 45, chord: [66, 69, 72] }, // D7
    { bass: 43, fifth: 50, chord: [67, 71, 74] }, // G
  ];

  bars.forEach((bar, barIdx) => {
    const b = barIdx * 4;
    // Bouncy upbeat bassline with playful eighth-note pickups
    scheduleBass(b + 0, bar.bass, 1.2, 0.24);
    scheduleBass(b + 1.5, bar.bass + 7, 0.45, 0.11);
    scheduleBass(b + 2, bar.fifth, 1.05, 0.19);
    scheduleBass(b + 3.5, bar.bass + 2, 0.45, 0.13);

    // Crisp sunny ukulele strum groove on every offbeat + joyful double-upstroke
    scheduleUkuleleStrum(b + 0.5, bar.chord, 0.068, -0.34, false);
    scheduleUkuleleStrum(b + 1.5, bar.chord, 0.056, -0.26, true);
    scheduleUkuleleStrum(b + 2.5, bar.chord, 0.07, -0.34, false);
    scheduleUkuleleStrum(b + 3.5, bar.chord, 0.054, -0.24, true);

    // Lively tropical shaker groove
    scheduleShaker(b + 0.5, 0.032);
    scheduleShaker(b + 1.0, 0.054);
    scheduleShaker(b + 2.5, 0.032);
    scheduleShaker(b + 3.0, 0.058);

    // Bouncy woodblock "tok - tik - tik!" rhythm
    scheduleWoodblock(b + 1.0, false, 0.048);
    scheduleWoodblock(b + 2.5, true, 0.036);
    if (barIdx % 2 === 1) {
      scheduleWoodblock(b + 3.0, false, 0.04);
      scheduleWoodblock(b + 3.5, true, 0.042);
    }
  });

  // Catchy, bouncy, super-cheerful G Major Xylophone/Marimba melody
  // Format: [beat, midi, durationBeats]
  const melody: Array<[number, number, number]> = [
    // Bars 1–4: Sunny skipping theme
    [0, 79, 0.65], [0.5, 83, 0.45], [1.0, 86, 0.75], [2.0, 83, 0.55], [2.5, 86, 0.45], [3.0, 88, 0.7],
    [4, 86, 0.65], [4.75, 83, 0.45], [5.5, 81, 0.75], [6.5, 86, 1.15],
    [8, 83, 0.65], [8.5, 86, 0.45], [9.0, 88, 0.75], [10.0, 86, 0.65], [10.75, 83, 0.45], [11.5, 81, 0.45],
    [12, 84, 0.75], [13, 83, 0.65], [14, 81, 1.35],

    // Bars 5–8: Playful rising answer
    [16, 79, 0.65], [16.5, 81, 0.45], [17.0, 83, 0.75], [18.0, 86, 0.65], [19.0, 83, 0.75],
    [20, 84, 0.7], [20.75, 88, 0.5], [21.5, 91, 0.85], [22.5, 88, 0.7], [23.25, 84, 0.65],
    [24, 86, 0.7], [24.75, 83, 0.45], [25.5, 81, 0.75], [26.5, 86, 1.15],
    [28, 79, 1.2], [29.5, 83, 0.5], [30.0, 86, 0.8], [31.0, 83, 0.7],

    // Bars 9–12: Joyful uplifting chorus!
    [32, 88, 0.65], [32.5, 91, 0.45], [33.0, 88, 0.7], [34.0, 84, 0.65], [34.75, 88, 0.5], [35.5, 91, 0.45],
    [36, 86, 0.85], [37, 83, 0.65], [38, 79, 1.2], [39.5, 83, 0.45],
    [40, 84, 0.65], [40.75, 83, 0.45], [41.5, 81, 0.75], [42.5, 83, 0.65], [43.25, 84, 0.55],
    [44, 86, 1.35], [45.5, 83, 0.5], [46.0, 86, 0.85], [47.0, 81, 0.7],

    // Bars 13–16: Festive happy finale leading seamlessly back to bar 1
    [48, 88, 0.65], [48.75, 86, 0.45], [49.5, 83, 0.75], [50.5, 79, 0.75], [51.5, 83, 0.45],
    [52, 84, 0.65], [52.75, 83, 0.45], [53.5, 81, 0.75], [54.5, 79, 0.75], [55.5, 81, 0.45],
    [56, 83, 0.65], [57, 86, 0.65], [58, 88, 0.75], [59, 86, 0.7],
    [60, 79, 1.3], [61.5, 83, 0.45], [62.0, 86, 0.75], [63.0, 83, 0.75],
  ];

  for (const [beat, midi, len] of melody) {
    scheduleMarimba(beat, midi, len, 0.175, 0.12);
  }

  // Sparkling Glockenspiel chimes & happy ascending twinkle flourishes
  const bells: Array<[number, number, number]> = [
    [1.0, 98, 1.1],
    [3.0, 100, 1.0],
    [6.5, 98, 1.2],
    [14.0, 93, 1.3],
    [15.0, 95, 0.45],
    [15.5, 98, 0.45],
    [21.5, 103, 1.1],
    [28.0, 91, 1.3],
    [30.0, 98, 1.0],
    [32.0, 100, 1.0],
    [35.5, 103, 0.8],
    [36.0, 98, 1.2],
    [44.0, 98, 1.4],
    [48.0, 100, 1.1],
    [58.0, 100, 1.0],
    [60.0, 91, 1.5],
    [62.0, 98, 1.1],
    [63.0, 103, 0.9],
  ];

  for (const [beat, midi, len] of bells) {
    scheduleBell(beat, midi, len, 0.062, 0.34);
  }

  const rendered = await offline.startRendering();
  // Peak-limit to 0.86 & apply 8ms edge micro-fades for a guaranteed click-free seamless loop
  return finalizeAudioBuffer(rendered, 0.86, 0.008);
}

/**
 * Generates four crisp, cheerful, kid-friendly sound-effect AudioBuffers (correct, wrong, click, complete).
 */
async function renderSfxBuffers(
  sampleRate: number
): Promise<Record<SfxKind, AudioBuffer> | null> {
  const OfflineCtor = getOfflineAudioContextCtor();
  if (!OfflineCtor) return null;

  const renderToneSequence = async (
    totalDuration: number,
    tones: Array<{
      start: number;
      dur: number;
      freqStart: number;
      freqEnd?: number;
      type: OscillatorType;
      gain: number;
      harmonic?: number;
    }>
  ): Promise<AudioBuffer> => {
    const offline = new OfflineCtor(
      1,
      Math.ceil(totalDuration * sampleRate),
      sampleRate
    );

    for (const tone of tones) {
      const osc = offline.createOscillator();
      const env = offline.createGain();
      osc.type = tone.type;
      osc.frequency.setValueAtTime(tone.freqStart, tone.start);
      if (tone.freqEnd) {
        osc.frequency.exponentialRampToValueAtTime(
          tone.freqEnd,
          tone.start + tone.dur
        );
      }

      env.gain.setValueAtTime(0.0001, tone.start);
      env.gain.linearRampToValueAtTime(tone.gain, tone.start + 0.009);
      env.gain.exponentialRampToValueAtTime(0.0001, tone.start + tone.dur);

      osc.connect(env);
      env.connect(offline.destination);
      osc.start(tone.start);
      osc.stop(tone.start + tone.dur + 0.02);

      if (tone.harmonic) {
        const hOsc = offline.createOscillator();
        const hEnv = offline.createGain();
        hOsc.type = "sine";
        hOsc.frequency.setValueAtTime(
          tone.freqStart * tone.harmonic,
          tone.start
        );
        hEnv.gain.setValueAtTime(0.0001, tone.start);
        hEnv.gain.linearRampToValueAtTime(tone.gain * 0.28, tone.start + 0.008);
        hEnv.gain.exponentialRampToValueAtTime(
          0.0001,
          tone.start + tone.dur * 0.78
        );
        hOsc.connect(hEnv);
        hEnv.connect(offline.destination);
        hOsc.start(tone.start);
        hOsc.stop(tone.start + tone.dur + 0.02);
      }
    }

    const rendered = await offline.startRendering();
    // Peak-limit every SFX cleanly to 0.88 so overlapping chords/harmonics never clip
    return finalizeAudioBuffer(rendered, 0.88, 0.003);
  };

  const [correct, wrong, click, complete] = await Promise.all([
    // Sparkling joyful 3-note ascending chime ("ting-ting-TING!")
    renderToneSequence(0.55, [
      {
        start: 0.0,
        dur: 0.15,
        freqStart: 783.99, // G5
        type: "triangle",
        gain: 0.42,
        harmonic: 2,
      },
      {
        start: 0.08,
        dur: 0.18,
        freqStart: 987.77, // B5
        type: "triangle",
        gain: 0.46,
        harmonic: 2,
      },
      {
        start: 0.16,
        dur: 0.34,
        freqStart: 1567.98, // G6
        type: "sine",
        gain: 0.54,
        harmonic: 2,
      },
    ]),

    // Short, very soft gentle wooden marimba tap — non-scary, zero buzzer
    renderToneSequence(0.22, [
      {
        start: 0.0,
        dur: 0.16,
        freqStart: 320,
        freqEnd: 245,
        type: "sine",
        gain: 0.3,
      },
    ]),

    // Super-cheerful bubbly rising toy-pop + sparkle bell on every button press!
    renderToneSequence(0.16, [
      {
        start: 0.0,
        dur: 0.07,
        freqStart: 587.33, // D5
        freqEnd: 783.99, // glides up to G5 (playful pop!)
        type: "triangle",
        gain: 0.34,
        harmonic: 2,
      },
      {
        start: 0.045,
        dur: 0.1,
        freqStart: 1174.66, // D6 cheerful bell sparkle
        type: "sine",
        gain: 0.28,
        harmonic: 2,
      },
    ]),

    // Extra-festive celebratory glockenspiel fanfare for round completion!
    renderToneSequence(1.45, [
      {
        start: 0.0,
        dur: 0.2,
        freqStart: 587.33, // D5
        type: "triangle",
        gain: 0.36,
        harmonic: 2,
      },
      {
        start: 0.1,
        dur: 0.2,
        freqStart: 783.99, // G5
        type: "triangle",
        gain: 0.4,
        harmonic: 2,
      },
      {
        start: 0.2,
        dur: 0.22,
        freqStart: 987.77, // B5
        type: "triangle",
        gain: 0.44,
        harmonic: 2,
      },
      {
        start: 0.32,
        dur: 0.95,
        freqStart: 1174.66, // D6
        type: "sine",
        gain: 0.46,
        harmonic: 2,
      },
      {
        start: 0.42,
        dur: 0.95,
        freqStart: 1567.98, // G6 sparkle crown
        type: "sine",
        gain: 0.5,
        harmonic: 2,
      },
      {
        start: 0.42,
        dur: 0.9,
        freqStart: 783.99,
        type: "triangle",
        gain: 0.24,
      },
    ]),
  ]);

  return { correct, wrong, click, complete };
}

class GameAudioEngine {
  private ctx: AudioContext | null = null;
  private masterLimiter: DynamicsCompressorNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private voiceGain: GainNode | null = null;

  private bgmBuffer: AudioBuffer | null = null;
  private bgmSource: AudioBufferSourceNode | null = null;
  private bgmRenderPromise: Promise<AudioBuffer | null> | null = null;

  private sfxBuffers: Record<SfxKind, AudioBuffer> | null = null;
  private sfxRenderPromise: Promise<Record<SfxKind, AudioBuffer> | null> | null =
    null;

  // Single-channel Bahasa Melayu voice playback (zero overlapping voices)
  private voiceBufferCache = new Map<string, AudioBuffer>();
  private voiceDecodeInFlight = new Map<string, Promise<AudioBuffer | null>>();
  private activeVoiceSource: AudioBufferSourceNode | null = null;
  private activeVoiceHtmlAudio: HTMLAudioElement | null = null;
  private voiceSpeakToken = 0;
  private voiceEndResolver: (() => void) | null = null;
  private isVoiceDucking = false;
  private isSpeaking = false;
  private speakingListeners = new Set<SpeakingListener>();

  private bgmShouldPlay = false;
  private bgmStartToken = 0;
  private bgmStopTimer: number | null = null;
  private visibilityBound = false;
  private lastSfxTimeMs: Partial<Record<SfxKind, number>> = {};

  private settings: AudioSettings = loadStoredSettings();
  private settingsListeners = new Set<SettingsListener>();

  public getSettings(): AudioSettings {
    return { ...this.settings };
  }

  public getIsSpeaking(): boolean {
    return this.isSpeaking;
  }

  public subscribeSettings(listener: SettingsListener): () => void {
    this.settingsListeners.add(listener);
    listener(this.getSettings());
    return () => {
      this.settingsListeners.delete(listener);
    };
  }

  public subscribeSpeaking(listener: SpeakingListener): () => void {
    this.speakingListeners.add(listener);
    listener(this.isSpeaking);
    return () => {
      this.speakingListeners.delete(listener);
    };
  }

  private setSpeakingState(speaking: boolean): void {
    if (this.isSpeaking === speaking) return;
    this.isSpeaking = speaking;
    this.speakingListeners.forEach((fn) => fn(speaking));
    this.updateBgmDucking(speaking);
  }

  private updateBgmDucking(duck: boolean): void {
    if (this.isVoiceDucking === duck) return;
    this.isVoiceDucking = duck;
    if (this.bgmSource && this.settings.bgmEnabled && this.settings.bgmVolume > 0) {
      this.rampBgmGain(this.getEffectiveBgmGain(), duck ? 0.12 : 0.32);
    }
  }

  private emitSettings(): void {
    const snap = this.getSettings();
    saveStoredSettings(snap);
    this.settingsListeners.forEach((fn) => fn(snap));
  }

  private getEffectiveBgmGain(): number {
    if (!this.settings.bgmEnabled) return 0;
    const base = this.settings.bgmVolume * BGM_MAX_GAIN;
    return this.isVoiceDucking ? base * BGM_DUCK_FACTOR : base;
  }

  private getEffectiveSfxGain(): number {
    return this.settings.sfxEnabled ? this.settings.sfxVolume * SFX_MAX_GAIN : 0;
  }

  private getEffectiveVoiceGain(): number {
    return this.settings.voiceEnabled
      ? this.settings.voiceVolume * VOICE_MAX_GAIN
      : 0;
  }

  private isContextRunning(ctx: AudioContext): boolean {
    return ctx.state === "running";
  }

  private async resumeContextIfNeeded(ctx: AudioContext): Promise<boolean> {
    if (this.isContextRunning(ctx)) return true;
    try {
      await ctx.resume();
      return this.isContextRunning(ctx);
    } catch {
      return false;
    }
  }

  private cancelPendingBgmStop(): void {
    if (this.bgmStopTimer !== null && typeof window !== "undefined") {
      window.clearTimeout(this.bgmStopTimer);
      this.bgmStopTimer = null;
    }
  }

  private disposeBgmSourceNow(): void {
    if (this.bgmSource) {
      try {
        this.bgmSource.stop();
        this.bgmSource.disconnect();
      } catch {
        // Ignore already-stopped source
      }
      this.bgmSource = null;
    }
  }

  private bindVisibilityHandler(): void {
    if (this.visibilityBound || typeof document === "undefined") return;
    this.visibilityBound = true;

    const resumeIfActive = () => {
      if (!this.ctx) return;
      if (
        !this.isContextRunning(this.ctx) &&
        (this.bgmShouldPlay || this.settings.sfxEnabled)
      ) {
        void this.ctx.resume().catch(() => {});
      }
    };

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        this.stopVoice();
        if (this.ctx && this.isContextRunning(this.ctx)) {
          void this.ctx.suspend().catch(() => {});
        }
      } else if (document.visibilityState === "visible") {
        resumeIfActive();
      }
    });

    if (typeof window !== "undefined") {
      window.addEventListener("pageshow", resumeIfActive);
      window.addEventListener("focus", resumeIfActive);
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    const Ctor = getAudioContextCtor();
    if (!Ctor) return null;

    const ctx = new Ctor();
    this.ctx = ctx;

    // Gentle master dynamics limiter prevents speaker distortion when BGM + rapid SFX overlap
    let destinationNode: AudioNode = ctx.destination;
    if (typeof ctx.createDynamicsCompressor === "function") {
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -6;
      limiter.knee.value = 12;
      limiter.ratio.value = 4;
      limiter.attack.value = 0.004;
      limiter.release.value = 0.12;
      limiter.connect(ctx.destination);
      this.masterLimiter = limiter;
      destinationNode = limiter;
    }

    this.bgmGain = ctx.createGain();
    this.bgmGain.gain.value = 0;
    this.bgmGain.connect(destinationNode);

    this.sfxGain = ctx.createGain();
    this.sfxGain.gain.value = this.getEffectiveSfxGain();
    this.sfxGain.connect(destinationNode);

    this.voiceGain = ctx.createGain();
    this.voiceGain.gain.value = this.getEffectiveVoiceGain();
    this.voiceGain.connect(destinationNode);

    this.bindVisibilityHandler();
    return ctx;
  }

  /**
   * Call synchronously inside any user click/tap handler to unlock Web Audio on
   * iOS Safari (including "interrupted" state), Android Chrome, tablets, and desktop browsers.
   */
  public async unlock(): Promise<void> {
    const ctx = this.ensureContext();
    if (!ctx) return;

    let resumePromise: Promise<boolean> | null = null;
    if (!this.isContextRunning(ctx)) {
      resumePromise = this.resumeContextIfNeeded(ctx);
    }

    try {
      const silent = ctx.createBuffer(1, 1, ctx.sampleRate);
      const src = ctx.createBufferSource();
      src.buffer = silent;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      // Ignore if context still locked
    }

    void this.prepareSfxBuffers();
    void this.prepareBgmBuffer();

    if (resumePromise) {
      await resumePromise;
    }
  }

  /**
   * Consistently starts cheerful BGM on the player's first interactive tap
   * whenever Muzik Latar is enabled.
   */
  public ensureBgmIfEnabled(): void {
    if (
      this.settings.bgmEnabled &&
      this.settings.bgmVolume > 0 &&
      !this.bgmSource
    ) {
      void this.startBgm();
    }
  }

  private prepareSfxBuffers(): Promise<Record<SfxKind, AudioBuffer> | null> {
    if (this.sfxBuffers) return Promise.resolve(this.sfxBuffers);
    const ctx = this.ensureContext();
    if (!ctx) return Promise.resolve(null);

    if (!this.sfxRenderPromise) {
      this.sfxRenderPromise = renderSfxBuffers(ctx.sampleRate)
        .then((bufs) => {
          this.sfxBuffers = bufs;
          return bufs;
        })
        .catch(() => {
          this.sfxRenderPromise = null;
          return null;
        });
    }
    return this.sfxRenderPromise;
  }

  private prepareBgmBuffer(): Promise<AudioBuffer | null> {
    if (this.bgmBuffer) return Promise.resolve(this.bgmBuffer);
    const ctx = this.ensureContext();
    if (!ctx) return Promise.resolve(null);

    if (!this.bgmRenderPromise) {
      this.bgmRenderPromise = renderCheerfulBgmLoop(ctx.sampleRate)
        .then((buf) => {
          this.bgmBuffer = buf;
          return buf;
        })
        .catch(() => {
          this.bgmRenderPromise = null;
          return null;
        });
    }
    return this.bgmRenderPromise;
  }

  public async startBgm(): Promise<void> {
    if (!this.settings.bgmEnabled || this.settings.bgmVolume <= 0) return;

    this.cancelPendingBgmStop();
    this.bgmShouldPlay = true;
    const token = ++this.bgmStartToken;

    const ctx = this.ensureContext();
    if (!ctx || !this.bgmGain) return;

    if (!this.isContextRunning(ctx)) {
      const resumed = await this.resumeContextIfNeeded(ctx);
      if (!resumed) return;
    }

    if (token !== this.bgmStartToken || !this.bgmShouldPlay) return;

    const buffer = await this.prepareBgmBuffer();
    if (
      !buffer ||
      token !== this.bgmStartToken ||
      !this.bgmShouldPlay ||
      !this.settings.bgmEnabled ||
      this.settings.bgmVolume <= 0
    ) {
      return;
    }

    if (this.bgmSource) {
      this.rampBgmGain(this.getEffectiveBgmGain(), 0.2);
      return;
    }

    // Start from near-zero gain and fade in smoothly to avoid any initial click
    const now = ctx.currentTime;
    this.bgmGain.gain.cancelScheduledValues(now);
    this.bgmGain.gain.setValueAtTime(0.0001, now);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(this.bgmGain);
    source.start(0);
    this.bgmSource = source;

    this.rampBgmGain(this.getEffectiveBgmGain(), 0.32);
  }

  public stopBgm(fadeSeconds = 0): void {
    this.bgmShouldPlay = false;
    this.bgmStartToken += 1;
    this.cancelPendingBgmStop();

    if (!this.bgmSource) return;

    if (
      fadeSeconds > 0 &&
      this.ctx &&
      this.bgmGain &&
      typeof window !== "undefined"
    ) {
      this.rampBgmGain(0.0001, fadeSeconds);
      this.bgmStopTimer = window.setTimeout(() => {
        this.bgmStopTimer = null;
        if (!this.bgmShouldPlay) {
          this.disposeBgmSourceNow();
        }
      }, Math.round(fadeSeconds * 1000) + 25);
    } else {
      this.disposeBgmSourceNow();
    }
  }

  private rampBgmGain(target: number, seconds: number): void {
    if (!this.ctx || !this.bgmGain) return;
    const now = this.ctx.currentTime;
    const param = this.bgmGain.gain;
    const paramWithHold = param as AudioParam & {
      cancelAndHoldAtTime?: (time: number) => AudioParam;
    };
    if (typeof paramWithHold.cancelAndHoldAtTime === "function") {
      paramWithHold.cancelAndHoldAtTime(now);
    } else {
      param.cancelScheduledValues(now);
      param.setValueAtTime(param.value, now);
    }
    param.linearRampToValueAtTime(Math.max(0, target), now + seconds);
  }

  public setBgmEnabled(enabled: boolean): void {
    this.settings.bgmEnabled = enabled;
    if (enabled && this.settings.bgmVolume === 0) {
      this.settings.bgmVolume = DEFAULT_SETTINGS.bgmVolume;
    }
    this.emitSettings();

    if (enabled) {
      void this.startBgm();
    } else {
      this.stopBgm(0.15);
    }
  }

  public setBgmVolume(volume: number): void {
    const clamped = clampUnit(volume, DEFAULT_SETTINGS.bgmVolume);
    this.settings.bgmVolume = clamped;
    this.settings.bgmEnabled = clamped > 0;
    this.emitSettings();

    if (clamped > 0) {
      if (this.bgmSource) {
        this.cancelPendingBgmStop();
        this.bgmShouldPlay = true;
        this.rampBgmGain(this.getEffectiveBgmGain(), 0.08);
      } else {
        void this.startBgm();
      }
    } else {
      this.stopBgm(0.1);
    }
  }

  public setSfxEnabled(enabled: boolean): void {
    this.settings.sfxEnabled = enabled;
    if (enabled && this.settings.sfxVolume === 0) {
      this.settings.sfxVolume = DEFAULT_SETTINGS.sfxVolume;
    }
    this.emitSettings();

    if (this.ctx && this.sfxGain) {
      const now = this.ctx.currentTime;
      this.sfxGain.gain.setValueAtTime(this.getEffectiveSfxGain(), now);
    }
  }

  public setSfxVolume(volume: number): void {
    const clamped = clampUnit(volume, DEFAULT_SETTINGS.sfxVolume);
    this.settings.sfxVolume = clamped;
    this.settings.sfxEnabled = clamped > 0;
    this.emitSettings();

    if (this.ctx && this.sfxGain) {
      const now = this.ctx.currentTime;
      this.sfxGain.gain.setValueAtTime(this.getEffectiveSfxGain(), now);
    }
  }

  public setVoiceEnabled(enabled: boolean): void {
    this.settings.voiceEnabled = enabled;
    if (enabled && this.settings.voiceVolume === 0) {
      this.settings.voiceVolume = DEFAULT_SETTINGS.voiceVolume;
    }
    this.emitSettings();

    if (this.ctx && this.voiceGain) {
      const now = this.ctx.currentTime;
      this.voiceGain.gain.setValueAtTime(this.getEffectiveVoiceGain(), now);
    }
    if (!enabled) {
      this.stopVoice();
    }
  }

  public setVoiceVolume(volume: number): void {
    const clamped = clampUnit(volume, DEFAULT_SETTINGS.voiceVolume);
    this.settings.voiceVolume = clamped;
    this.settings.voiceEnabled = clamped > 0;
    this.emitSettings();

    if (this.ctx && this.voiceGain) {
      const now = this.ctx.currentTime;
      this.voiceGain.gain.setValueAtTime(this.getEffectiveVoiceGain(), now);
    }
    if (this.activeVoiceHtmlAudio) {
      this.activeVoiceHtmlAudio.volume = Math.max(0, Math.min(1, clamped));
    }
    if (clamped <= 0) {
      this.stopVoice();
    }
  }

  public setAllMuted(muted: boolean): void {
    this.setBgmEnabled(!muted);
    this.setSfxEnabled(!muted);
    this.setVoiceEnabled(!muted);
  }

  public stopVoice(): void {
    this.voiceSpeakToken += 1;

    if (this.activeVoiceSource) {
      const src = this.activeVoiceSource;
      this.activeVoiceSource = null;
      src.onended = null;
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Ignore already-stopped source
      }
    }

    if (this.activeVoiceHtmlAudio) {
      const audio = this.activeVoiceHtmlAudio;
      this.activeVoiceHtmlAudio = null;
      audio.onended = null;
      audio.onerror = null;
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch {
        // Ignore
      }
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch {
        // Ignore
      }
    }

    this.setSpeakingState(false);

    if (this.voiceEndResolver) {
      const resolve = this.voiceEndResolver;
      this.voiceEndResolver = null;
      resolve();
    }
  }

  private rememberVoiceBuffer(url: string, buffer: AudioBuffer): void {
    if (this.voiceBufferCache.has(url)) {
      this.voiceBufferCache.delete(url);
    }
    this.voiceBufferCache.set(url, buffer);
    if (this.voiceBufferCache.size > VOICE_BUFFER_CACHE_LIMIT) {
      const oldestKey = this.voiceBufferCache.keys().next().value;
      if (oldestKey) {
        this.voiceBufferCache.delete(oldestKey);
      }
    }
  }

  private async loadVoiceBuffer(url: string): Promise<AudioBuffer | null> {
    const cached = this.voiceBufferCache.get(url);
    if (cached) return cached;

    const existing = this.voiceDecodeInFlight.get(url);
    if (existing) return existing;

    const ctx = this.ensureContext();
    if (!ctx) return null;

    const promise = (async (): Promise<AudioBuffer | null> => {
      try {
        const res = await fetch(url);
        if (!res.ok) return null;
        const arrayBuf = await res.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
        this.rememberVoiceBuffer(url, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        this.voiceDecodeInFlight.delete(url);
      }
    })();

    this.voiceDecodeInFlight.set(url, promise);
    return promise;
  }

  /**
   * Quietly pre-decodes upcoming Bahasa Melayu voice clips into memory so
   * transitions between quiz questions have zero audio latency.
   */
  public preloadVoice(urls: string[]): void {
    if (!this.settings.voiceEnabled || typeof window === "undefined") return;
    for (const url of urls) {
      if (!url || this.voiceBufferCache.has(url)) continue;
      void this.loadVoiceBuffer(url);
    }
  }

  private playHtmlAudioFallback(
    url: string,
    token: number
  ): Promise<boolean> {
    if (typeof Audio === "undefined") return Promise.resolve(false);

    return new Promise<boolean>((resolve) => {
      try {
        const audio = new Audio(url);
        audio.preload = "auto";
        audio.volume = Math.max(0, Math.min(1, this.settings.voiceVolume));
        this.activeVoiceHtmlAudio = audio;

        let settled = false;
        const finish = (ok: boolean) => {
          if (settled) return;
          settled = true;
          if (this.activeVoiceHtmlAudio === audio) {
            this.activeVoiceHtmlAudio = null;
          }
          if (token === this.voiceSpeakToken) {
            this.setSpeakingState(false);
          }
          resolve(ok);
        };

        audio.onended = () => finish(true);
        audio.onerror = () => finish(false);

        this.setSpeakingState(true);
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => finish(false));
        }
      } catch {
        resolve(false);
      }
    });
  }

  private speakBrowserMalayFallback(
    text: string,
    token: number
  ): Promise<void> {
    if (
      typeof window === "undefined" ||
      !("speechSynthesis" in window) ||
      typeof SpeechSynthesisUtterance === "undefined"
    ) {
      return Promise.resolve();
    }

    return new Promise<void>((resolve) => {
      try {
        const voices = window.speechSynthesis.getVoices();
        // Strictly pick a Malay (ms-MY / ms) voice only — never fall back to an English accent
        const malayVoice =
          voices.find((v) => v.lang.toLowerCase() === "ms-my") ||
          voices.find((v) => v.lang.toLowerCase().startsWith("ms"));
        if (!malayVoice) {
          resolve();
          return;
        }

        const utter = new SpeechSynthesisUtterance(text);
        utter.voice = malayVoice;
        utter.lang = "ms-MY";
        utter.rate = 0.92;
        utter.pitch = 1.05;
        utter.volume = Math.max(0, Math.min(1, this.settings.voiceVolume));

        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          if (token === this.voiceSpeakToken) {
            this.setSpeakingState(false);
          }
          resolve();
        };

        utter.onend = finish;
        utter.onerror = finish;

        this.setSpeakingState(true);
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utter);
      } catch {
        resolve();
      }
    });
  }

  /**
   * Plays a consistent bundled Bahasa Melayu Malaysia voice clip (ms-MY-YasminNeural).
   * Cancels any previous clip cleanly so voices never overlap, and gently ducks BGM while speaking.
   */
  public async speakClip(url: string, fallbackText?: string): Promise<void> {
    if (!this.settings.voiceEnabled || this.settings.voiceVolume <= 0) {
      return;
    }

    this.stopVoice();
    const token = this.voiceSpeakToken;

    const ctx = this.ensureContext();
    if (ctx && this.voiceGain) {
      if (!this.isContextRunning(ctx)) {
        await this.resumeContextIfNeeded(ctx);
      }
      if (token !== this.voiceSpeakToken || !this.settings.voiceEnabled) return;

      const buffer = await this.loadVoiceBuffer(url);
      if (token !== this.voiceSpeakToken || !this.settings.voiceEnabled) return;

      if (buffer && this.isContextRunning(ctx) && this.voiceGain) {
        await new Promise<void>((resolve) => {
          this.voiceEndResolver = resolve;
          const src = ctx.createBufferSource();
          src.buffer = buffer;
          src.connect(this.voiceGain!);
          this.activeVoiceSource = src;
          this.setSpeakingState(true);

          const finish = () => {
            if (this.activeVoiceSource === src) {
              this.activeVoiceSource = null;
            }
            try {
              src.disconnect();
            } catch {
              // Ignore
            }
            if (token === this.voiceSpeakToken) {
              this.setSpeakingState(false);
            }
            if (this.voiceEndResolver === resolve) {
              this.voiceEndResolver = null;
            }
            resolve();
          };

          src.onended = finish;
          try {
            src.start(0);
          } catch {
            finish();
          }
        });
        return;
      }
    }

    if (token !== this.voiceSpeakToken || !this.settings.voiceEnabled) return;

    // Fallback 1: HTMLAudioElement for the same bundled ms-MY clip
    const htmlPlayed = await this.playHtmlAudioFallback(url, token);
    if (htmlPlayed || token !== this.voiceSpeakToken) return;

    // Fallback 2: Device ms-MY SpeechSynthesis only if a true Malay voice exists
    if (fallbackText) {
      await this.speakBrowserMalayFallback(fallbackText, token);
    }
  }

  public async playSfx(kind: SfxKind): Promise<void> {
    if (!this.settings.sfxEnabled || this.settings.sfxVolume <= 0) return;

    // Gentle rapid-tap debounce for kids tapping repeatedly so clicks never stack harshly
    const minIntervalMs = kind === "click" ? 45 : kind === "wrong" ? 70 : 0;
    if (minIntervalMs > 0) {
      const nowMs = Date.now();
      const prevMs = this.lastSfxTimeMs[kind] ?? 0;
      if (nowMs - prevMs < minIntervalMs) return;
      this.lastSfxTimeMs[kind] = nowMs;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    if (!this.isContextRunning(ctx)) {
      const resumed = await this.resumeContextIfNeeded(ctx);
      if (!resumed) return;
    }

    const buffers = await this.prepareSfxBuffers();
    if (!buffers || !this.settings.sfxEnabled) return;

    const buf = buffers[kind];
    if (!buf) return;

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(this.sfxGain);
    src.onended = () => {
      try {
        src.disconnect();
      } catch {
        // Ignore
      }
    };
    src.start(0);
  }
}

export const audioEngine = new GameAudioEngine();
