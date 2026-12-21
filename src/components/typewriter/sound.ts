// The typewriter's sounds, made here with Web Audio: no sound files. The audio starts with the first
// key, as browsers ask, and the visitor's choice to mute it is kept.

const STORAGE_KEY = 'typewriter-sound';
const VOLUME = 0.4;

let audio: { ctx: AudioContext; out: GainNode; noise: AudioBuffer } | undefined;

export function soundIsOn(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setSound(on: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
  } catch {
    // Private mode or blocked storage: the choice lasts until the page closes.
  }
  if (audio) audio.out.gain.value = on ? VOLUME : 0;
}

function start() {
  if (!audio) {
    const ctx = new AudioContext();
    const out = ctx.createGain();
    out.gain.value = VOLUME;
    out.connect(ctx.destination);
    const noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    audio = { ctx, out, noise };
  }
  // Phones suspend the audio when the page goes to the background.
  if (audio.ctx.state !== 'running') void audio.ctx.resume();
  return audio;
}

type Engine = NonNullable<typeof audio>;

/** A gain that jumps to a level and dies away. */
function fade({ ctx, out }: Engine, at: number, level: number, length: number) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(level, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  gain.connect(out);
  return gain;
}

/** A short burst of noise around a pitch: metal on paper. */
function tick(a: Engine, at: number, pitch: number, level: number, length: number, q = 1.2) {
  const source = a.ctx.createBufferSource();
  source.buffer = a.noise;
  const filter = a.ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = pitch;
  filter.Q.value = q;
  source.connect(filter).connect(fade(a, at, level, length));
  source.start(at, Math.random() * 0.4, length);
}

/** A falling low tone: the weight of the key. */
function thud(a: Engine, at: number, from: number, to: number, level: number, length: number) {
  const tone = a.ctx.createOscillator();
  tone.frequency.setValueAtTime(from, at);
  tone.frequency.exponentialRampToValueAtTime(to, at + length);
  tone.connect(fade(a, at, level, length));
  tone.start(at);
  tone.stop(at + length);
}

const vary = (n: number) => n * (0.9 + Math.random() * 0.2);

const sounds = {
  letter(a: Engine, t: number) {
    tick(a, t, vary(3400), 0.9, 0.028);
    tick(a, t + 0.012, vary(1500), 0.6, 0.05);
    thud(a, t, vary(210), 80, 0.45, 0.06);
  },
  space(a: Engine, t: number) {
    tick(a, t, vary(900), 0.55, 0.05);
    thud(a, t, vary(150), 55, 0.7, 0.1);
  },
  /** Shift, language, delete: lighter, no paper. */
  lever(a: Engine, t: number) {
    tick(a, t, vary(2100), 0.4, 0.03);
    thud(a, t, vary(260), 130, 0.2, 0.04);
  },
  /** The carriage going back over its teeth, to a stop. */
  back(a: Engine, t: number) {
    for (let i = 0; i < 9; i++) tick(a, t + i * 0.03, vary(2600), 0.3, 0.018, 4);
    tick(a, t + 0.29, 1100, 0.8, 0.06);
    thud(a, t + 0.29, 170, 60, 0.7, 0.09);
  },
  bell(a: Engine, t: number) {
    // A small bell is not in tune with itself: that is what makes it a bell.
    for (const [ratio, level, length] of [[1, 0.35, 1.3], [2.76, 0.16, 0.7], [5.4, 0.08, 0.35]]) {
      const tone = a.ctx.createOscillator();
      tone.frequency.value = 2093 * ratio;
      tone.connect(fade(a, t, level, length));
      tone.start(t);
      tone.stop(t + length);
    }
  },
  /** Paper through the roller, out or in. */
  paper(a: Engine, t: number) {
    for (let i = 0; i < 16; i++) tick(a, t + i * 0.042, vary(3000), 0.6, 0.018, 5);
    tick(a, t, 5200, 0.22, 0.45, 0.6);
  },
};

export function play(name: keyof typeof sounds) {
  if (!soundIsOn()) return;
  try {
    const a = start();
    sounds[name](a, a.ctx.currentTime + 0.002);
  } catch {
    // No audio here: the typewriter works without it.
  }
}

/** The sound of a drawn or real key. */
export function playKey(id: string) {
  play(id === 'space' ? 'space' : id === 'enter' ? 'back' : id === 'back' || id === 'shift' || id === 'lang' ? 'lever' : 'letter');
}
