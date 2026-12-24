// Turns a picture into grains: where each one sits, its color, and four random values. Runs in a
// worker (worker.ts), or on the page where workers cannot read pictures.

export type GrainOptions = {
  count: number;
  /** Parts of the width and height, at the right and top, where a straight cut dissolves into dust. */
  fadeRight?: number;
  fadeTop?: number;
  /** Leave out orange areas: the clock tower's sky and edge, where the stage shows instead. */
  dropOrange?: boolean;
  /** For a halftone picture: the ink it is printed on (or the paper), laid first as large grains.
   *  Then every other pixel, the dots themselves, gets fine grains of its own, so they stay crisp. */
  base?: readonly [number, number, number];
};

export type Grains = {
  /** x and y inside the picture, 0 to 1. */
  position: Float32Array;
  /** r, g, b, and the kind: 0 for a fine grain, 128 for the base under it, 255 for a loose one. */
  color: Uint8Array;
  random: Uint8Array;
  /** How many grains are fine or base, and the part of the box each kind covers. Sets their sizes. */
  fine: { count: number; area: number };
  base: { count: number; area: number };
};

const BASE_SHARE = 0.36;

/** Seeded, so an object is the same on every visit. */
function randomFrom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smooth = (t: number) => {
  t = Math.min(1, Math.max(0, t));
  return t * t * (3 - 2 * t);
};

export function makeGrains({ data, width, height }: ImageData, options: GrainOptions): Grains {
  const { count, fadeRight = 0, fadeTop = 0, dropOrange = false, base } = options;
  const random = randomFrom(20261224);
  const alphaAt = (x: number, y: number) =>
    x < 0 || y < 0 || x >= width || y >= height ? 0 : data[(y * width + x) * 4 + 3];

  // Slow noise in place of a straight line where a cut edge dissolves.
  const cells = Array.from({ length: 24 }, random);
  const noise = (v: number) => {
    const i = Math.floor(v);
    return cells[i % 24] + (cells[(i + 1) % 24] - cells[i % 24]) * smooth(v - i);
  };

  // The chance of each pixel for each kind of grain, once, so that picking is only a lookup.
  const chances = [new Float32Array(base ? width * height : 0), new Float32Array(width * height)];
  const covered = [0, 0];
  for (let i = 0, y = 0; y < height; y++) {
    for (let x = 0; x < width; x++, i++) {
      const a = data[i * 4 + 3] / 255;
      if (a < 0.45) continue;
      const r = data[i * 4];
      const g = data[i * 4 + 1];
      const b = data[i * 4 + 2];
      if (dropOrange && r - b > 70 && r > 120) continue;
      let c = a * a;
      // The cut edges end raggedly.
      if (fadeRight) c *= smooth((1 - x / width - 0.07 * noise(y / 23) - 0.05 * noise(y / 61)) / fadeRight);
      if (fadeTop) c *= smooth((y / height - 0.07 * noise(x / 23) - 0.05 * noise(x / 61)) / fadeTop);
      if (base) {
        chances[0][i] = c;
        covered[0] += c;
        // How far the pixel is from the base: none for the base itself.
        c *= smooth((Math.max(Math.abs(r - base[0]), Math.abs(g - base[1]), Math.abs(b - base[2])) - 24) / 100);
      }
      chances[1][i] = c;
      covered[1] += c;
    }
  }

  const share = base ? Math.round(count * BASE_SHARE) : 0;
  const picked = [share, count - share].map((wanted, kind) => {
    const list = new Uint32Array(wanted);
    const chance = chances[kind];
    let n = 0;
    for (let tries = 0; n < wanted && tries < wanted * 60; tries++) {
      const i = (random() * chance.length) | 0;
      if (random() < chance[i]) list[n++] = i;
    }
    return list.subarray(0, n);
  });

  const total = picked[0].length + picked[1].length;
  const position = new Float32Array(total * 2);
  const color = new Uint8Array(total * 4);
  const rnd = new Uint8Array(total * 4);
  const reach = Math.max(3, Math.round(width / 200));
  let k = 0;
  for (const [kind, list] of picked.entries()) {
    for (const i of list) {
      const x = i % width;
      const y = (i / width) | 0;
      const outline =
        (base ? chances[0] : chances[1])[i] < 0.5 ||
        alphaAt(x - reach, y) < 60 || alphaAt(x + reach, y) < 60 || alphaAt(x, y - reach) < 60 || alphaAt(x, y + reach) < 60;
      const loose = outline && random() < 0.16;
      const angle = random() * Math.PI * 2;
      // Offsets are made for a picture 1000px wide.
      const far = ((loose ? 2 + 34 * random() ** 2.2 : (kind || !base ? 0.5 : 1.5) * random()) * width) / 1000;
      position[k * 2] = (x + random() + Math.cos(angle) * far) / width;
      position[k * 2 + 1] = (y + random() + Math.sin(angle) * far) / height;
      const under = base && !kind;
      for (let c = 0; c < 3; c++) color[k * 4 + c] = under ? base[c] : data[i * 4 + c];
      color[k * 4 + 3] = loose ? 255 : under ? 128 : 0;
      for (let c = 0; c < 4; c++) rnd[k * 4 + c] = random() * 256;
      k++;
    }
  }
  const part = (kind: number) => ({ count: picked[kind].length, area: covered[kind] / (width * height) });
  return { position, color, random: rnd, base: part(0), fine: part(1) };
}
