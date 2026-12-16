import React from 'react';
import { content } from '../../content';
import { MARK_PATH, MARK_VIEWBOX } from './markPath';

// The main logo: a keycap seen from above, drawn as a halftone (dots whose size carries the shade),
// like the keycap-light/dark PNGs in src/assets/brand. Everything is drawn in two tokens only:
// paper for the key and ink for the dots and the mark. They swap in dark mode, so the key turns
// black with light dots, exactly like keycap-dark.png.
//
// Geometry is in a 100x100 box. The key's face sits at the top-left, and its sides (the "skirt")
// show on the right and the bottom. Pressing moves the face down and right over the skirt, so the
// visible side shrinks like a real key going down. This is a physical direction, not a reading one,
// so it stays the same in RTL.

type Box = { x: number; y: number; w: number; h: number; r: number };

const BODY: Box = { x: 4.5, y: 3, w: 91, h: 93.5, r: 9 };
const FACE: Box = { x: 5, y: 3.4, w: 74, h: 75.6, r: 9 };
const FACE_RIGHT = FACE.x + FACE.w;
const FACE_BOTTOM = FACE.y + FACE.h;

function inside(b: Box, px: number, py: number, inset = 0): boolean {
  const x0 = b.x + inset, y0 = b.y + inset, x1 = b.x + b.w - inset, y1 = b.y + b.h - inset;
  if (px < x0 || px > x1 || py < y0 || py > y1) return false;
  const r = Math.max(0, b.r - inset);
  const cx = Math.min(Math.max(px, x0 + r), x1 - r);
  const cy = Math.min(Math.max(py, y0 + r), y1 - r);
  return (px - cx) ** 2 + (py - cy) ** 2 <= r * r;
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** How dark the key's side is at a point, from 0 (no dot) to 1 (dots touching). */
function skirtShade(x: number, y: number): number {
  const right = BODY.x + BODY.w, bottom = BODY.y + BODY.h;
  if (x < FACE_RIGHT && y < FACE_BOTTOM) return 0.14; // rim under the face: shows only when pressed
  if (y >= FACE_BOTTOM) {
    const t = (y - FACE_BOTTOM) / (bottom - FACE_BOTTOM);
    const fadeStart = clamp((x - BODY.x) / 16);
    const shade = x >= FACE_RIGHT ? 0.82 - 0.2 * t : 0.92 - 0.3 * t;
    return shade * (0.5 + 0.5 * fadeStart);
  }
  const t = (y - BODY.y) / (FACE_BOTTOM - BODY.y);
  const edge = x > right - 3.5 ? 0.12 : 0;
  return 0.32 + 0.38 * t - edge;
}

const circle = (cx: number, cy: number, r: number) =>
  `M${(cx - r).toFixed(2)} ${cy.toFixed(2)}a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(2 * r).toFixed(2)} 0a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(-2 * r).toFixed(2)} 0`;

/** Classic halftone: a grid with every other row shifted, dot area proportional to the shade. */
function skirtDots(): string {
  const g = 1.7;
  let d = '';
  for (let row = 0, y = BODY.y + g / 2; y < BODY.y + BODY.h; row++, y += g * 0.866) {
    for (let x = BODY.x + (row % 2 ? g : g / 2); x < BODY.x + BODY.w; x += g) {
      if (!inside(BODY, x, y, 0.4)) continue;
      const r = Math.min(g * 0.52, (g / 2) * Math.sqrt(skirtShade(x, y)) * 1.15);
      if (r > 0.12) d += circle(x, y, r);
    }
  }
  return d;
}

/** Small seeded random generator, so the face speckle is the same on every render. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

/** The face is a shallow dish: a light scatter of fine dots, thicker near its edges. */
function faceSpeckle(): string {
  const rand = seeded(7);
  const g = 1.1;
  let d = '';
  for (let y = FACE.y + 1; y < FACE_BOTTOM - 1; y += g) {
    for (let x = FACE.x + 1; x < FACE_RIGHT - 1; x += g) {
      if (!inside(FACE, x, y, 1)) continue;
      const edge =
        0.9 * clamp(1 - (x - FACE.x) / 18) +
        0.5 * clamp(1 - (y - FACE.y) / 10) +
        0.35 * clamp(1 - (FACE_RIGHT - x) / 6) +
        0.45 * clamp(1 - (FACE_BOTTOM - y) / 7);
      const p = Math.min(0.5, 0.012 + edge * 0.4);
      const jx = (rand() - 0.5) * g, jy = (rand() - 0.5) * g;
      if (rand() < p) d += circle(x + jx, y + jy, 0.17 + 0.13 * rand());
    }
  }
  return d;
}

const SKIRT = skirtDots();
const SPECKLE = faceSpeckle();

// The mark is centered on the face at 62% of its width.
const markScale = (FACE.w * 0.62) / MARK_VIEWBOX.width;
const markX = FACE.x + FACE.w / 2 - (MARK_VIEWBOX.width * markScale) / 2 - MARK_VIEWBOX.x * markScale;
const markY = FACE.y + FACE.h / 2 - (MARK_VIEWBOX.height * markScale) / 2 - MARK_VIEWBOX.y * markScale;

/**
 * The main logo. It presses on hover and on click (styles in src/index.css, `.keycap`),
 * and stays still when the visitor prefers reduced motion.
 */
export default function Keycap({ className = 'size-32' }: { className?: string }) {
  return (
    <span className={`keycap inline-block ${className}`} role="img" aria-label={content.brand.logoLabel}>
      <svg viewBox="0 0 100 100" className="block size-full" aria-hidden="true">
        <rect x={BODY.x} y={BODY.y} width={BODY.w} height={BODY.h} rx={BODY.r} fill="var(--color-paper)" />
        <path d={SKIRT} fill="var(--color-ink)" />
        <g className="keycap-face">
          <rect x={FACE.x} y={FACE.y} width={FACE.w} height={FACE.h} rx={FACE.r} fill="var(--color-paper)" />
          <path d={SPECKLE} fill="var(--color-ink)" />
          <path
            d={MARK_PATH}
            fill="var(--color-ink)"
            transform={`translate(${markX.toFixed(3)} ${markY.toFixed(3)}) scale(${markScale.toFixed(5)})`}
          />
        </g>
      </svg>
    </span>
  );
}
