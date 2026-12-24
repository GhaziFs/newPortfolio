import type { Box, Look } from './engine/field';
import type { GrainOptions } from './engine/grains';
import ghazi from '../assets/sticker/ghazi-sticker-960.webp';
import makkah from '../assets/sticker/makkah-sticker-960.webp';
import keycap from '../assets/particles/keycap.webp';
import typewriter from '../assets/particles/typewriter.webp';
import knowledgeX from '../assets/particles/knowledgex.webp';
import darAlrahmah from '../assets/particles/dar-alrahmah.webp';
import kerneltics from '../assets/particles/kerneltics.webp';
import discoverMakkah from '../assets/particles/discover-makkah.webp';
import jathwah from '../assets/particles/jathwah.webp';
import quote from '../assets/particles/quote.webp';

export type Layout = 'wide' | 'tall' | 'short';
export type SectionId = 'about' | 'makkah' | 'projects' | 'testimonials' | 'contact';
export type Side = 'right' | 'left';

/** Everything is measured in units (--u). The same rule is in the inline script of index.html, which
 *  runs before the first paint: keep both in sync. */
export function frame(width: number, height: number): { layout: Layout; u: number } {
  if (width < 1.05 * height) return { layout: 'tall', u: Math.min(width / 384, height / 838, 1.7) };
  if (height < 520) return { layout: 'short', u: height / 600 };
  return { layout: 'wide', u: Math.min(width / 1434, height / 894) };
}

export const SECTIONS: { id: SectionId; side: Side }[] = [
  { id: 'about', side: 'right' },
  { id: 'makkah', side: 'left' },
  { id: 'projects', side: 'right' },
  { id: 'testimonials', side: 'left' },
  { id: 'contact', side: 'right' },
];

type Steps = [number, number][];

/** The block's three steps, in units: width from its side, height from the bottom. */
export function steps(id: SectionId, layout: Layout, stageWidth: number): Steps {
  if (layout === 'wide') {
    const foot = { about: [760, 112], makkah: [900, 119], projects: [789, 112], testimonials: [640, 64], contact: [872, 119] }[id];
    return [[292, 354], [540, 281], foot as [number, number]];
  }
  if (layout === 'short') return [[210, 218], [id === 'contact' ? 560 : 500, 166], [id === 'testimonials' ? 560 : 760, 76]];
  if (id === 'about') return [[150, 306], [300, 242], [stageWidth, 92]];
  const foot = { makkah: 92, projects: 78, testimonials: 22, contact: 84 }[id];
  const line = { makkah: 296, projects: 290, testimonials: 306, contact: 352 }[id];
  return [[142, foot + 106], [line, foot + 62], [stageWidth, foot]];
}

type ObjectSpec = {
  src: string;
  /** Width over height. */
  aspect: number;
  /** Grains on a computer, and on a phone. */
  count: [number, number];
  grains?: Omit<GrainOptions, 'count'>;
  look: Look;
};

const logo = (src: string, aspect: number, haze: Look['haze'] = [240, 224, 214]): ObjectSpec => ({
  src, aspect, count: [90_000, 36_000], look: { haze, up: true },
});

export const OBJECTS = {
  ghazi: {
    src: ghazi, aspect: 960 / 1048, count: [250_000, 80_000],
    grains: { fadeRight: 0.12, fadeTop: 0.1, base: [13, 13, 15] },
    look: { haze: [255, 138, 96], sparkle: 1 },
  },
  makkah: {
    src: makkah, aspect: 960 / 1048, count: [260_000, 80_000],
    grains: { fadeRight: 0.12, fadeTop: 0.1, dropOrange: true, base: [13, 13, 15] },
    look: { haze: [255, 232, 214], up: true, sparkle: 1 },
  },
  knowledgeX: logo(knowledgeX, 617 / 760),
  darAlrahmah: logo(darAlrahmah, 760 / 484),
  kerneltics: logo(kerneltics, 703 / 760),
  discoverMakkah: logo(discoverMakkah, 760 / 446),
  jathwah: logo(jathwah, 760 / 458),
  quote: logo(quote, 760 / 513),
  keycap: {
    src: keycap, aspect: 597 / 580, count: [230_000, 76_000],
    grains: { base: [247, 246, 243] },
    look: { haze: [255, 240, 230] },
  },
  typewriter: {
    src: typewriter, aspect: 939 / 1200, count: [230_000, 80_000],
    grains: { fadeTop: 0.1 },
    look: { haze: [247, 240, 220], up: true, foot: 0.5 },
  },
} satisfies Record<string, ObjectSpec>;

export type ObjectId = keyof typeof OBJECTS;

/** The largest box an object may fill: middle and size, in units. Tall screens use the room left
 *  above the text instead, which the director measures. */
export function room(id: SectionId, layout: Layout, W: number, H: number): [cx: number, cy: number, w: number, h: number] {
  if (layout === 'short') {
    const w = 0.4 * W;
    const right = SECTIONS.find((s) => s.id === id)!.side === 'left';
    return [right ? W - 0.24 * W : 0.24 * W, 320, w, 440];
  }
  switch (id) {
    case 'about': return [0.29 * W, H / 2 + 22, 860, H - 90];
    case 'makkah': return [W - 390 - 0.12 * (W - 1434), H / 2 + 22, 800, H - 136];
    case 'projects': return [0.33 * W, (H - 270) / 2 + 40, 600, H - 440];
    case 'testimonials': return [W - 300 - 0.15 * (W - 1434), H / 2 + 10, 520, 560];
    case 'contact': return [0.235 * W, H / 2 + 12, 600, H - 176];
  }
}

/** Fits an object in a room given in px. */
export function fit(object: ObjectId, cx: number, cy: number, w: number, h: number): Box {
  const { aspect } = OBJECTS[object];
  const width = Math.min(w, h * aspect);
  const height = width / aspect;
  return { x: cx - width / 2, y: cy - height / 2, width, height };
}
